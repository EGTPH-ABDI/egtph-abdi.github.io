import re,urllib.request as U,json
def get(u):
    return U.urlopen(U.Request(u,headers={"User-Agent":"egtph-abdi.github.io"}),timeout=60).read().decode()
def ls(u):
    return [x for x in re.findall(r'href="([^"?#]+)"',get(u)) if not re.search(r"bootstrap|favicon|datatables|^\.\./|^/$|github|logout",x)]
W="https://opendata.dwd.de/weather/nwp/v1/";u=W
def walk(u,n=0):
    try:h=ls(u)
    except Exception as e:print("##",u,repr(e)[:80]);return
    print("##"," "*n,u[len(W):],len(h),h if len(h)<90 and n<5 else h[:4]+h[-2:])
    if n>=8:return
    ds=[x for x in h if x.endswith("/")]
    pick=[x for x in ds if re.search(r"icon-eu|icon_eu",x,re.I)] or [x for x in ds if re.match(r"(?i)(t_2m|00|r00|grib|m)/?$",x)] or ds[-1:]
    for x in pick[:3]:walk(u+x,n+1)
walk(W)
E="https://data.ecmwf.int/forecasts/20261226/00z/ifs/0p1/oper/20261226000000-"
for s in ("24h-oper-fc-sfc.index","1h-oper-fc-sfc.index"):
    try:
        L=[json.loads(q) for q in get(E+s).split("\n") if q];print("## ec",s,len(L),{q["param"]:q["_length"]//1000 for q in L})
    except Exception as e:print("## ec",s,repr(e))
h=[int(x) for x in re.findall(r"-(\d+)h-oper-fc-sfc\.index",get(E[:E.rindex('/')+1]))];print("## steps",sorted(set(h)))
for r in ("06","12","18"):
    try:print("##",r,len(ls(E[:-20-len("ifs/0p1/oper/")+4].split("/00z")[0]+"/"+r+"z/ifs/0p1/")),ls("https://data.ecmwf.int/forecasts/20261226/"+r+"z/ifs/0p1/"))
    except Exception as e:print("##",r,repr(e))
