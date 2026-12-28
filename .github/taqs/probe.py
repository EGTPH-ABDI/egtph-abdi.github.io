import re,urllib.request as U,json
def get(u):
    return U.urlopen(U.Request(u,headers={"User-Agent":"egtph-abdi.github.io"}),timeout=60).read().decode()
def ls(u):
    try:
        t=get(u);h=[x for x in re.findall(r'href="([^"?#]+)"',t) if not re.search("bootstrap|favicon|datatables",x)];return len(h),h[:12],h[-3:]
    except Exception as e:return u,repr(e)[:90]
W="https://opendata.dwd.de/weather/nwp/"
for p in ("","icon-eu/","icon-eu/grib/","icon-eu/grib/00/","icon-eu/grib/00/t_2m/","icon-eu/grib/12/tot_prec/","icon-eu/grib/00/ww/"): print("## dwd",p,ls(W+p))
E="https://data.ecmwf.int/forecasts/20261226/00z/ifs/0p1/"
for p in ("","oper/"): print("## ec",p,ls(E+p))
try:
    f=[x for x in re.findall(r'href="([^"]+)"',get(E+"oper/")) if x.endswith("-24h-oper-fc.index")];u="https://data.ecmwf.int"+f[0] if f[0][0]=="/" else E+"oper/"+f[0]
    L=[json.loads(q) for q in get(u).split("\n") if q];print("## ec24",u,len(L),{q["param"]:q["_length"]//1000 for q in L if q["levtype"]=="sfc"})
except Exception as e:print("## ec24",repr(e))
