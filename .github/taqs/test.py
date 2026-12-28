"""اختبارات بلا شبكة: التجميع والمقارنة والرفض."""
import numpy as np, taqs as t
H = list(range(1, 79)) + list(range(81, 121, 3)); d0 = 20000 * 24
def de(rain=0, T=20, G=30):
    g = np.full((120, 1), float(G)); return dict(t0=d0, H=H, T=np.full((len(H), 1), float(T)), R=np.array([[rain * h / 24] for h in H]), G=g, C=np.zeros((len(H), 1)))
def eu(rain=0, T=20, G=30, w=1):
    h = list(range(3, 121, 3)); return dict(t0=d0, H=h, T=np.full((40, 1), float(T)), R=np.array([[rain * x / 24] for x in h]), G=np.full((40, 1), float(G)), w=[w] * 40)
ok = lambda a, b: [x[0] for x in t.agree(a, b, 0).values()]
assert ok(de(), eu()) == [[]] * 5
assert ok(de(5), eu(0))[1] == ["r"] and ok(de(5), eu(4))[1] == [] and ok(de(1.1), eu(.9))[1] == []
assert ok(de(T=24), eu(T=20))[0] == ["t"] and ok(de(G=60), eu(G=30))[0] == ["g"]
a = de(); a["G"][30] = 90  # هبة عند الساعة 31 وحدها، بين خطوتي الأوروبي 30 و33
assert ok(a, eu())[1] == [] and ok(a, eu(w=3))[1] == ["g"]
o = t.build(["x"], de(24), eu(24)); p = o["places"]["x"]
assert abs(sum(p["R"]) - 120) < .5 and p["R"][0] == 1 and p["R"][-1] == 3 and len(p["T"]) == len(o["h"])
for k, v in (("T", 80), ("G", 400), ("R", -5), ("T", float("nan"))):
    b = de(); b[k][3] = v
    try: t.sane("x", b); raise SystemExit("لم تُرفض " + k)
    except ValueError: pass
A, O = np.array([36., 36.05, 36.1]), np.array([1., 1., 1.]); I, W = t.weights([(36.0, 1.0)], np.r_[A, 40, 41], np.r_[O, 1, 1], np.array([0, 1, 1, 1, 1]), 8)
assert W[0][0] > .7 and 0 not in I[0][W[0] > 0]  # نقطة البحر لا تُستعمل
try: t.weights([(30., 1.)], np.r_[A, 40], np.r_[O, 1], np.ones(4), 8); raise SystemExit("بلدية خارج الشبكة قُبلت")
except ValueError: pass
print("✓ اختبارات الطقس")
