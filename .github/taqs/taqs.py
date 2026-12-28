"""طقس الورشات: ينزّل توقعات الأرصاد الألمانية (ICON-EU) والمركز الأوروبي (ECMWF 0.1°)، يقارنهما، ويكتب taqs.json.
بيانات عامة فقط: كل بلديات places.json، لا اسم مشروع ولا مبلغ. أي قيمة غير معقولة توقف المهمة ويبقى الملف السابق.
المصدران برخصة CC BY 4.0: Deutscher Wetterdienst و ECMWF (بيانات محوّلة: قيم مستخرجة ومستوفاة على نقاط)."""
import re, sys, json, time, threading, urllib.request as U
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from urllib.parse import unquote
import numpy as np

DWD = "https://opendata.dwd.de/weather/nwp/v1/m/icon-eu/p/"
ECM = "https://data.ecmwf.int/forecasts/"
TZ = 1  # الجزائر UTC+1 طول السنة
LOCK = threading.Lock()

def raw(u, r=None, tries=3):
    h = {"User-Agent": "egtph-abdi.github.io"}
    if r: h["Range"] = "bytes=%d-%d" % r
    for i in range(tries):
        try:
            b = U.urlopen(U.Request(u, headers=h), timeout=90).read()
            if r and len(b) != r[1] - r[0] + 1: raise IOError("حجم ناقص")
            return b
        except Exception:
            if i == tries - 1: raise
            time.sleep(4 * (i + 1))

def ls(u): return sorted(set(re.findall(r'href="([^"?#]+)"', raw(u).decode())))

def grid(b):
    import eccodes as e
    with LOCK:
        m = e.codes_new_from_message(b)
        try:
            v = e.codes_get_values(m)
            meta = {k: e.codes_get(m, k) for k in ("dataDate", "dataTime", "endStep", "units")}
            meta["bmp"] = e.codes_get(m, "bitmapPresent") and e.codes_get(m, "missingValue")
            return v, meta
        finally: e.codes_release(m)

def dist(la, lo, A, O):
    k = np.pi / 180; d = np.sin((A - la) * k / 2) ** 2 + np.cos(la * k) * np.cos(A * k) * np.sin((O - lo) * k / 2) ** 2
    return 12742 * np.arcsin(np.sqrt(d))

def weights(P, A, O, land, far):
    """أقرب 4 نقاط برية لكل بلدية، بوزن عكس المسافة"""
    I, W = [], []
    for la, lo in P:
        d = dist(la, lo, A, O); d = np.where(land > .5, d, d + 1e4); i = np.argsort(d)[:4]
        if d[i[0]] > far: raise ValueError("نقطة بعيدة عن البلدية: %.1f كم" % d[i[0]])
        w = 1 / np.maximum(d[i], .5) ** 2; w[d[i] > 1e3] = 0; I.append(i); W.append(w / w.sum())
    return np.array(I), np.array(W)

def epoch(d, t): return int(datetime(d // 10000, d // 100 % 100, d % 100, t // 100, tzinfo=timezone.utc).timestamp()) // 3600

# ───── الأرصاد الألمانية
def dwd_run():
    ok = None
    for r in ls(DWD + "VMAX_10M/r/"):
        if not re.search(r"T(00|06|12|18)(%3A|:)00/$", r): continue
        if all(any("PT120H00M" in x for x in ls(DWD + p + "/r/" + r + "s/")) for p in ("T_2M", "TOT_PREC", "VMAX_10M", "WW")): ok = r
    if not ok: raise IOError("لا دورة ألمانية كاملة")
    return ok

def leaf(u):
    for _ in range(6):
        h = [x for x in ls(u) if not x.startswith((".", "/", "http"))]
        g = [x for x in h if x.endswith(".grib2")]
        if g: return u + g[0]
        u += [x for x in h if x.endswith("/")][-1]
    raise IOError(u)

def dwd(P, run):
    A, O, L = (grid(raw(leaf(DWD + p + "/")))[0] for p in ("CLAT", "CLON", "FR_LAND"))
    if abs(A).max() < 2: A, O = np.degrees(A), np.degrees(O)
    I, W = weights(P, A, O, L, 8)
    H = list(range(1, 79)) + list(range(81, 121, 3)); V = list(range(1, 121))
    m = re.match(r"(\d{4})-(\d\d)-(\d\d)T(\d\d)", unquote(run)); t0 = epoch(int(m[1] + m[2] + m[3]), int(m[4]) * 100)
    def one(a):
        p, h = a; v, g = grid(raw(DWD + p + "/r/" + run + "s/PT%03dH00M.grib2" % h))
        if epoch(g["dataDate"], g["dataTime"]) != t0 or int(g["endStep"]) != h or len(v) != len(A): raise ValueError("ملف ألماني غير مطابق %s %d" % a)
        return v[I[:, 0]] if p == "WW" else (v[I] * W).sum(1)
    with ThreadPoolExecutor(6) as x:
        get = lambda p, hs: np.array(list(x.map(one, [(p, h) for h in hs])))
        T, R, G, C = get("T_2M", H) - 273.15, get("TOT_PREC", H), get("VMAX_10M", V) * 3.6, get("WW", H)
    return dict(t0=t0, H=H, T=T, R=R, G=G, C=C)

# ───── المركز الأوروبي
def ec_run(upto):
    """أحدث دورة تصل ملفاتها إلى ساعة upto"""
    days = sorted({m for x in ls(ECM) for m in re.findall(r"/?(\d{8})/$", x)})
    for d in days[::-1][:3]:
        for z in (18, 12, 6, 0):
            u = "%s%s/%02dz/ifs/0p1/oper/" % (ECM, d, z)
            try: f = {int(m[1]): x.rsplit("/", 1)[-1] for x in ls(u) for m in [re.search(r"-(\d+)h-\w+-fc-sfc\.index$", x)] if m}
            except Exception: continue
            t0 = epoch(int(d), z * 100); need = [h for h in f if t0 + h <= upto and h]
            if need and t0 + max(f) >= upto - 6: return u, t0, {h: f[h] for h in sorted(f) if h <= max(need) + 3}
    raise IOError("لا دورة أوروبية كاملة")

def ec(P, u, t0, files):
    def msg(h, p):
        for q in raw(u + files[h]).decode().split("\n"):
            j = json.loads(q) if q else {}
            if j.get("param") in p: yield j["param"], raw(u + files[h][:-6] + ".grib2", (j["_offset"], j["_offset"] + j["_length"] - 1))
    H = [h for h in files if h]
    L = grid(dict(msg(H[0], ("lsm",)))["lsm"])[0]
    A = np.repeat(np.linspace(90, -90, 1801), 3600); O = np.tile((180 + np.arange(3600) * .1 + 180) % 360 - 180, 1801)
    if len(L) != len(A): raise ValueError("شبكة أوروبية غير متوقعة")
    box = np.where((A > 30) & (A < 40) & (O > -6) & (O < 10))[0]; I, W = weights(P, A[box], O[box], L[box], 12); I = box[I]
    def one(h):
        o = {}
        for p, b in msg(h, ("2t", "tp", "10fg", "10fg3")):
            v, g = grid(b)
            if epoch(g["dataDate"], g["dataTime"]) != t0 or int(g["endStep"]) != h: raise ValueError("ملف أوروبي غير مطابق %d" % h)
            if p == "10fg3": o["w"] = 3; p = "10fg"  # أقوى هبة في 3 ساعات بدل ساعة
            o[p] = (v[I] * W).sum(1) * (1000 if p == "tp" and g["units"] == "m" else 1)
        return o
    with ThreadPoolExecutor(4) as x: r = list(x.map(one, H))
    return dict(t0=t0, H=H, T=np.array([q["2t"] for q in r]) - 273.15, R=np.array([q["tp"] for q in r]), G=np.array([q["10fg"] for q in r]) * 3.6, w=[q.get("w", 1) for q in r])

def sane(n, s):
    for k, a, b in (("T", -25, 55), ("R", -.01, 600), ("G", 0, 220)):
        v = s[k]
        if not np.isfinite(v).all() or v.min() < a or v.max() > b: raise ValueError("%s: قيمة غير معقولة في %s (%.1f إلى %.1f)" % (n, k, v.min(), v.max()))
    if (np.diff(s["R"], axis=0) < -.2).any(): raise ValueError(n + ": المطر المتراكم ينقص")

# ───── المقارنة يوماً بيوم (00 إلى 24 توقيت غرينتش، أي من 1 إلى 1 بتوقيت الجزائر)
RAIN, DT, DG = 1.0, 3.0, 15.0
def agree(a, b, i):
    """لكل يوم: المطر (نعم/لا عند 1 مم)، الحرارة العليا (فرق 3°)، الهبات (فرق 15 كم/سا) في الساعات المشتركة فقط"""
    ta = {a["t0"] + h: n for n, h in enumerate(a["H"])}; ga = {a["t0"] + h: h - 1 for h in range(1, 121)}; tb = {b["t0"] + h: n for n, h in enumerate(b["H"])}
    C = sorted(set(ta) & set(tb)); out = {}
    for d in sorted({(t - 1) // 24 for t in C}):
        c = [t for t in C if (t - 1) // 24 == d]
        if len(c) < 3: continue
        s = d * 24 if d * 24 in C else c[0]; e = c[-1]
        ra, rb = a["R"][ta[e], i] - a["R"][ta[s], i], b["R"][tb[e], i] - b["R"][tb[s], i]
        xa, xb = max(a["T"][ta[t], i] for t in c), max(b["T"][tb[t], i] for t in c)
        fa, fb = max(a["G"][ga[t - k], i] for t in c for k in range(b["w"][tb[t]]) if t - k in ga), max(b["G"][tb[t], i] for t in c)
        bad = [n for n, x in (("r", (ra >= RAIN) != (rb >= RAIN) and abs(ra - rb) > .5), ("t", abs(xa - xb) > DT), ("g", abs(fa - fb) > DG)) if x]
        out[str(d)] = [bad, [round(float(x), 1) for x in (ra, rb, xa, xb, fa, fb)]]
    return out

def build(P, a, b):
    n = lambda v, k=0: [int(round(float(x))) if not k else round(float(x), k) for x in v]
    H = a["H"]; o = {}
    for i, name in enumerate(P):
        R = np.maximum(np.diff(np.concatenate([[0], a["R"][:, i]])), 0)
        G = [a["G"][(H[j - 1] if j else 0):h, i].max() for j, h in enumerate(H)]
        o[name] = dict(T=n(a["T"][:, i]), R=n(R, 1), G=n(G), W=n(a["C"][:, i]), ok=agree(a, b, i) if b else {})
    return dict(v=1, made=int(time.time()), de=a["t0"], ec=b["t0"] if b else None, h=H, places=o)

if __name__ == "__main__":
    P = json.load(open(".github/taqs/places.json", encoding="utf8")); old = {}
    try: old = json.load(open(sys.argv[2], encoding="utf8"))
    except Exception: pass
    run = dwd_run(); m = re.match(r"(\d{4})-(\d\d)-(\d\d)T(\d\d)", unquote(run)); t0 = epoch(int(m[1] + m[2] + m[3]), int(m[4]) * 100)
    e = None
    try: e = ec_run(t0 + 120)
    except Exception as x: print("::warning::المركز الأوروبي:", x)
    if old.get("v") == 1 and old.get("de") == t0 and (not e or old.get("ec") == e[1]) and list(old.get("places", {})) == list(P): print("لا جديد"); sys.exit(0)
    pts = list(P.values()); a = dwd(pts, run); sane("ألمانيا", a); b = None
    if e:
        try: b = ec(pts, *e); sane("أوروبا", b)
        except Exception as x: b = None; print("::warning::المركز الأوروبي:", x)
    out = build(P, a, b); json.dump(out, open(sys.argv[1], "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    al = [v[0] for p in out["places"].values() for v in p["ok"].values()]
    print("تم: ألمانيا", t0, "أوروبا", out["ec"], "بلديات", len(P), "| أيام مؤكدة", sum(not x for x in al), "من", len(al), "| رموز", sorted({w for p in out["places"].values() for w in p["W"]}))
