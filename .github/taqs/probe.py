import re,urllib.request as U,json,time,eccodes as e
from urllib.parse import unquote
def raw(u,r=None):
    h={"User-Agent":"egtph-abdi.github.io"}
    if r:h["Range"]="bytes=%d-%d"%r
    return U.urlopen(U.Request(u,headers=h),timeout=90).read()
def ls(u): return [x for x in re.findall(r'href="([^"?#]+)"',raw(u).decode()) if not re.search(r"bootstrap|favicon|datatables|^\.\./|^/$|github|logout",x)]
P=json.load(open(".github/taqs/places.json"))
def show(n,b):
    m=e.codes_new_from_message(b);g=lambda k:(e.codes_get(m,k) if e.codes_is_defined(m,k) else None)
    print("##",n,len(b)//1024,"KB",{k:g(k) for k in ("gridType","shortName","units","stepRange","dataDate","dataTime","Ni","Nj","latitudeOfFirstGridPointInDegrees","latitudeOfLastGridPointInDegrees","longitudeOfFirstGridPointInDegrees","longitudeOfLastGridPointInDegrees","iDirectionIncrementInDegrees","numberOfDataPoints","packingType")})
    if g("gridType")=="regular_ll":
        o={}
        for k,(la,lo) in P.items():
            q=e.codes_grib_find_nearest(m,la,lo)[0];o[k]=(round(q.value,2),round(q.distance,1))
        print("##   ",o)
D="https://opendata.dwd.de/weather/nwp/v1/m/icon-eu/p/";ps=ls(D);print("## params",ps)
for p in ("T_2M/","TOT_PREC/","VMAX_10M/","WW/","RELHUM_2M/","CLCT/"):
    try:
        rs=sorted(set(ls(D+p+"r/")));r=[x for x in rs if re.search(r"T(00|06|12|18)",x)][-1];s=sorted(set(ls(D+p+"r/"+r+"s/")));print("##",p,len(rs),r,len(s),s[-1]);show(p,raw(D+p+"r/"+r+"s/"+[x for x in s if "PT012H" in x][0]))
    except Exception as x:print("##",p,"ERR",repr(x)[:200])
B="https://data.ecmwf.int/forecasts/20261227/12z/ifs/0p1/oper/20261227120000-12h-oper-fc-sfc"
try:
    for q in raw(B+".index").decode().split("\n"):
        if q and json.loads(q)["param"] in ("2t","tp","10fg"):
            j=json.loads(q);show("ec "+j["param"],raw(B+".grib2",(j["_offset"],j["_offset"]+j["_length"]-1)))
except Exception as x:print("## ec",repr(x)[:300])
