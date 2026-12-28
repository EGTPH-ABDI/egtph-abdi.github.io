import re,urllib.request as U,json
def get(u):
    return U.urlopen(U.Request(u,headers={"User-Agent":"egtph-abdi.github.io"}),timeout=40).read()
def tryp(n,f):
    try:print("##",n,f())
    except Exception as e:print("##",n,"ERR",repr(e)[:200])
D="https://opendata.dwd.de/weather/nwp/icon-eu/grib/"
def dwd():
    o={}
    for h in ("00","06","12","18"):
        d=re.findall(r'href="([a-z0-9_]+)/"',get(D+h+"/").decode());f=re.findall(r'href="([^"]+)"[^\n]*?(\d\d-\w{3}-\d{4} \d\d:\d\d)\s+(\d+)',get(D+h+"/t_2m/").decode());o[h]=(len(d),len(f),f[0],f[-1][0])
    p=[x for x in d if re.search("prec|vmax|ww|t_2m|relhum_2m|u_10|clct",x)];return o,p,{x:sum(int(z) for z in re.findall(r"\s(\d+)\r?\n",get(D+"00/"+x+"/").decode()))//1000000 for x in ("t_2m","tot_prec","vmax_10m","ww","relhum_2m")}
def ec():
    B="https://data.ecmwf.int/forecasts/";d=re.findall(r'href="[^"]*?(\d{8})/"',get(B).decode());d.sort();o=[d];x=B+d[-2]+"/00z/ifs/";o.append(re.findall(r'href="([^"]+)"',get(x).decode()))
    for r in ("0p25","0p1","0p10"):
        try:
            L=[json.loads(q) for q in get(x+r+"/oper/"+d[-2]+"000000-24h-oper-fc.index").decode().split("\n") if q];o.append((r,len(L),{q["param"]:q["_length"]//1000 for q in L if q["levtype"]=="sfc"}))
        except Exception as e:o.append((r,repr(e)[:80]))
    return o
tryp("dwd",dwd);tryp("ecmwf",ec)
