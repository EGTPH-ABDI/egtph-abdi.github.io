/* EGTPH — الحديد: الهيكل ثلاثي الأبعاد، أشكال التشكيل (façonnage)، والتحقق التقني.
   كل سيخ يُرسم من نفس مواقع الحساب (barPos, epGrid, chPos) ويحمل مفتاح سطره في النتائج (row.key):
   عدد الأسياخ المرسومة وطولها = السطر، وlogic.mjs يتحقق من ذلك في كل الهياكل. الوحدة: سم. */
(function () {
"use strict";
var L = function (a) { return CUR_LANG === "fr" ? a[1] : a[0]; };
var FN = { reg: "doCalcReg", tamp: "doCalcTamp", boit: "doCalcBoit", resR: "doCalcResR", resC: "doCalcResC", dall: "doCalcDall", cham: "doCalcCham", bsn: "doCalcBsn", dtamp: "doCalcDT", seml: "doCalcSeml", poteau: "doCalcPoteau", puis: "doCalcPuis" };

/* ───── 1. هندسة الأسياخ ───── */
function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
// طرف السيخ: اتجاه الخروج u، وجهة الخطاف n. avail: أقصى ما يدخل عمودياً في بلاطة رقيقة، والباقي يُمال على طول t
function hook(p, u, n, d, type, avail, tilt) {
  var h = hookLen(d, type) * 100; if (!h) return [];
  if (type === "135") return [add(p, [(n[0] - u[0]) / Math.SQRT2, (n[1] - u[1]) / Math.SQRT2, (n[2] - u[2]) / Math.SQRT2], h)];
  if (type === "180") { var w = Math.min(h / 2, 6 * d / 10), q = add(p, n, w); return [q, add(q, u, -(h - w))]; }
  if (avail != null && h > avail) { var v = Math.max(0, avail), s = Math.sqrt(h * h - v * v); return [add(add(p, n, v), tilt, s)]; }
  return [add(p, n, h)];
}
function droite(a, b, n, d, t1, t2, avail, tilt) { // من a إلى b مع خطاف في كل طرف مطلوب
  var x = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], m = Math.hypot(x[0], x[1], x[2]) || 1, u = [x[0] / m, x[1] / m, x[2] / m], v = [-u[0], -u[1], -u[2]];
  return (t1 ? hook(a, v, n, d, t1, avail, tilt) : []).reverse().concat([a, b], t2 ? hook(b, u, n, d, t2, avail, tilt) : []);
}
function snapped(dim, g) { return CalcDXF.epPos(dim, g); }
// جدار: P(طول, ارتفاع, عمق من الوجه الخارجي) ← نقطة، in: نحو الداخل، dim: طول الجدار، ext: امتداد الأفقي
function mur(o, k, g, P, dir, inn, dim, ext, dy, bas, haut) {
  var c = g.c, rv = g.dv / 20, rh = g.dh / 20, T = S.hookType, up = [0, 1, 0], e = g.we || g.e;
  var F = g.nap === 2 ? [[c + rh, c + 2 * rh + rv], [e - c - rh, e - c - 2 * rh - rv]] : [[e / 2 - rv, e / 2 + rh]];
  var V = o[k + ".v"] = [], Hz = o[k + ".h"] = [], ra = retAngle(g.dh) * 100;
  F.forEach(function (f) {
    barPos(dim, c, g.tv).forEach(function (u) { V.push(droite(P(u - dim / 2, bas, f[1]), P(u - dim / 2, haut, f[1]), inn, g.dv, T, g.es && !g.sep ? T : null)); });
    barPos(g.H, c, g.th).forEach(function (y) { var a = P(-(ext / 2 - c), g.y0 + y + dy, f[0]), b = P(ext / 2 - c, g.y0 + y + dy, f[0]); Hz.push(ra ? [add(a, inn, ra), a, b, add(b, inn, ra)] : [a, b]); });
  });
  if (g.nap === 2) { var h = hookLen(g.ep.d, "135") * 100, s = h / Math.SQRT2; o[k + ".ep"] = snapped(dim, g).map(function (q) { var a = P(q[0] - dim / 2, g.y0 + q[1], c), b = P(q[0] - dim / 2, g.y0 + q[1], e - c); return [add(add(a, inn, s), up, -s), a, b, add(add(b, inn, -s), up, -s)]; }); }
}
function tilts(p) { return Math.abs(p) < 1 ? 1 : p > 0 ? -1 : 1; }
// بلاطة L×l بين y0 وy0+e، op فتحة (من الركن)، sp: أسماء القطع المقسومة
function dalle(o, k, q) {
  var c = q.c, L0 = q.L, l0 = q.l, rx = q.dx / 20, ry = q.dy / 20, T = S.hookType, X = o[k + ".x"] = [], Y = o[k + ".y"] = [], op = q.op, av = q.e - 2 * c;
  var levels = [[q.y0 + c + rx, q.y0 + c + 2 * rx + ry, 1]]; if (q.n === 2) levels.push([q.y0 + q.e - c - rx, q.y0 + q.e - c - 2 * rx - ry, -1]);
  var pt = function (x, y, z) { return [x - L0 / 2, y, z - l0 / 2]; }, put = function (key, b) { (o[k + key] = o[k + key] || []).push(b); }, sp = q.sp || [".xi", ".xi", ".yi", ".yi"];
  levels.forEach(function (v) {
    var n = [0, v[2], 0];
    barPos(l0, c, q.tx).forEach(function (z) {
      var one = function (a, b) { return droite(pt(a, v[0], z), pt(b, v[0], z), n, q.dx, T, T, av, [0, 0, tilts(z - l0 / 2)]); };
      if (op && Math.abs(z - op.y) < op.h / 2) { var a = Math.max(0, op.x - op.w / 2 - 2 * c), b = Math.max(0, L0 - op.x - op.w / 2 - 2 * c); put(sp[0], one(c, c + a)); put(sp[1], one(L0 - c - b, L0 - c)); } else X.push(one(c, L0 - c));
    });
    barPos(L0, c, q.ty).forEach(function (x) {
      var one = function (a, b) { return droite(pt(x, v[1], a), pt(x, v[1], b), n, q.dy, T, T, av, [tilts(x - L0 / 2), 0, 0]); };
      if (op && Math.abs(x - op.x) < op.w / 2) { var a = Math.max(0, op.y - op.h / 2 - 2 * c), b = Math.max(0, l0 - op.y - op.h / 2 - 2 * c); put(sp[2], one(c, c + a)); put(sp[3], one(l0 - c - b, l0 - c)); } else Y.push(one(c, l0 - c));
    });
    // أسياخ التقوية حول الفتحة: نصفها في كل جهة
    if (op && q.rn) for (var i = 0; i < q.rn; i++) {
      var sd = i % 2 ? 1 : -1, off = c + Math.floor(i / 2) * 5, lim = function (w, x, dim) { var g1 = Math.max(0, x - w / 2 - c), g2 = Math.max(0, dim - x - w / 2 - c); return [x - w / 2 - Math.min(q.ext, g1), x + w / 2 + Math.min(q.ext, g2), g1 + 1e-9 < q.ext, g2 + 1e-9 < q.ext]; };
      var A = lim(op.w, op.x, L0), B = lim(op.h, op.y, l0), z = op.y + sd * (op.h / 2 + off), x = op.x + sd * (op.w / 2 + off), yr = v[1] + v[2] * (ry + q.dr / 20);
      put(".rx", droite(pt(A[0], yr, z), pt(A[1], yr, z), n, q.dr, A[2] ? T : null, A[3] ? T : null, av, [0, 0, -sd])); put(".ry", droite(pt(x, yr, B[0]), pt(x, yr, B[1]), n, q.dr, B[2] ? T : null, B[3] ? T : null, av, [-sd, 0, 0]));
    }
  });
  if (q.n === 2) chaises(o, k, q, q.ch || chPos(L0, l0, op), L0 / 2, l0 / 2);
}
function chaises(o, k, q, P, mx, my) {
  var h = chH(q.e, q.c, q.dx, q.dy), y = q.y0 + q.c + (q.dx + q.dy) / 10;
  o[k + ".ch"] = P.map(function (p) { var x = p[0] - mx, z = p[1] - my, a = CH_TOP / 2; return [[x - a, y, z - CH_PIED], [x - a, y, z], [x - a, y + h, z], [x + a, y + h, z], [x + a, y, z], [x + a, y, z + CH_PIED]]; });
}
function cadre(a, b, x, d) { // إطار مغلق a×b في مستوى عمودي على المحور، مركزه 0
  var h = hookLen(d, "135") * 100 / Math.SQRT2, p = [[-a / 2, b / 2], [a / 2, b / 2], [a / 2, -b / 2], [-a / 2, -b / 2], [-a / 2, b / 2]];
  return [[-a / 2 + h, b / 2 - h]].concat(p, [[-a / 2 + h, b / 2 - h]]).map(function (q) { return x(q[0], q[1]); });
}
function cercle(R, y, n) { var o = []; for (var i = 0; i <= n; i++) { var a = 2 * Math.PI * i / n; o.push([R * Math.cos(a), y, R * Math.sin(a)]); } return o; }
// {bars:{مفتاح:[خطوط]}, beton:[[x,y,z,w,h,d]…], cyl}
function cage(sec) {
  var o = {}, c = S.cover / 10, B = [], g, r = { bars: o, beton: B };
  if (sec === "seml") {
    var Ls = gv("seml-L") * 100, b = gv("seml-B"), H = gv("seml-H"), n = gi("seml-ln"), nt = gi("seml-chn"), ld = gi("seml-ld"), cd = gi("seml-cd"), td = gi("seml-chd");
    var lit = function (N, d, y, up) { var q = c + cd / 10 + d / 20, w = b - 2 * q, a = []; for (var i = 0; i < N; i++) { var z = N > 1 ? -w / 2 + i * w / (N - 1) : 0; a.push(droite([-Ls / 2 + c, y, z], [Ls / 2 - c, y, z], [0, up, 0], d, S.hookType, S.hookType, H - 2 * c, [0, 0, tilts(z)])); } return a; };
    o["s.l"] = lit(n, ld, c + cd / 10 + ld / 20, 1); if (nt > 0) o["s.t"] = lit(nt, td, H - c - cd / 10 - td / 20, -1);
    o["s.c"] = barPos(Ls, c, gv("seml-cs")).map(function (x) { return cadre(b - 2 * c, H - 2 * c, function (u, v) { return [x - Ls / 2, H / 2 + v, u]; }, cd); }); B.push([0, H / 2, 0, Ls, H, b]); return r;
  }
  if (sec === "poteau") {
    var ci = S.potShape === "circ", Bp = gv("pot-B"), H2 = S.potShape === "rect" ? gv("pot-H2") : Bp, Hl = gv("pot-Hl") * 100, l1 = gi("pot-ld"), c1 = gi("pot-cd");
    o["p.l"] = potBars(Bp, H2, c + c1 / 10 + l1 / 20, gi("pot-ln"), ci).map(function (p) { var x = p[0] - Bp / 2, z = p[1] - H2 / 2, m = Math.hypot(x, z) || 1; return droite([x, c, z], [x, Hl - c, z], [x / m, 0, z / m], l1, S.hookType, null); });
    o["p.c"] = barPos(Hl, c, gv("pot-cs")).map(function (y) { return ci ? cercle(Bp / 2 - c, y, 28) : cadre(Bp - 2 * c, H2 - 2 * c, function (u, v) { return [u, y, v]; }, c1); });
    if (ci) r.cyl = [Bp / 2, Hl, 0]; else B.push([0, Hl / 2, 0, Bp, Hl, H2]); return r;
  }
  if (sec === "resC") {
    var D = gv("resC-D") * 100, Hc = gv("resC-H") * 100, e = gv("resC-e"), ef = gv("resC-ef"), R = D / 2 + e, np = (S.layers.resC || {}).m || 1, hd = gi("resC-hd"), vd = gi("resC-vd"), rd = gi("resC-rd"), rs = gv("resC-rs"), ep = epOf("resC"), rh = hd / 20, rv = vd / 20;
    var f = np === 2 ? [[c + rh, c + 2 * rh + rv], [e - c - rh, e - c - 2 * rh - rv]] : [[e / 2 - rv, e / 2 + rh]], nV = Math.ceil(2 * Math.PI * R / gv("resC-vs")); o["c.h"] = []; o["c.v"] = [];
    f.forEach(function (q) { barPos(Hc, c, gv("resC-hs")).forEach(function (y) { o["c.h"].push(cercle(R - q[0], ef + y, 48)); }); for (var i = 0; i < nV; i++) { var a = 2 * Math.PI * i / nV, C = Math.cos(a), Z = Math.sin(a); o["c.v"].push(droite([(R - q[1]) * C, c, (R - q[1]) * Z], [(R - q[1]) * C, ef + Hc - c, (R - q[1]) * Z], [-C, 0, -Z], vd, S.hookType, null)); } });
    if (np === 2) { var G = epGrid(2 * Math.PI * (R - e / 2), Hc, ep.n), h = hookLen(ep.d, "135") * 100 / Math.SQRT2; o["c.ep"] = []; for (var i = 0; i < G.r; i++) for (var k = 0; k < G.c; k++) { var a = 2 * Math.PI * (k + .5) / G.c, C = Math.cos(a), Z = Math.sin(a), y = ef + (i + .5) * Hc / G.r, P = function (x, w) { return [x * C, w, x * Z]; }; o["c.ep"].push([P(R - c - h, y - h), P(R - c, y), P(R - e + c, y), P(R - e + c + h, y - h)]); } }
    var Rn = R - c, nq = Math.floor(2 * Rn / rs + 1e-9) + 1; o["rad.q"] = [];
    (np === 2 ? [[c + rd / 20, 1], [ef - c - rd / 20, -1]] : [[c + rd / 20, 1]]).forEach(function (v) { for (var i = 0; i < nq; i++) { var p = -(nq - 1) * rs / 2 + i * rs, w = Math.sqrt(Math.max(0, Rn * Rn - p * p)); if (2 * w / 100 < .2) continue; o["rad.q"].push(droite([-w, v[0], p], [w, v[0], p], [0, v[1], 0], rd, S.hookType, S.hookType, ef - 2 * c, [0, 0, tilts(p)]), droite([p, v[0] + v[1] * rd / 10, -w], [p, v[0] + v[1] * rd / 10, w], [0, v[1], 0], rd, S.hookType, S.hookType, ef - 2 * c, [tilts(p), 0, 0])); } });
    if (np === 2) chaises(o, "rad", { e: ef, c: c, dx: rd, dy: rd, y0: 0 }, chRond(R), R, R);
    r.cyl = [R, Hc, ef, D / 2]; return r;
  }
  if (sec === "tamp") { var et = gv("tamp-e"); g = { kind: "box", L: gv("tamp-L") - 2 * et, l: gv("tamp-l") - 2 * et, H: gv("tamp-H"), e: et, ef: 0, es: 0, c: c, nap: (S.layers.tamp || {}).m || 1, dv: gi("tamp-yd"), tv: gv("tamp-ys"), dh: gi("tamp-xd"), th: gv("tamp-xs"), ep: epOf("tamp") }; }
  else g = CalcDXF.geo(sec);
  if (g.kind === "nappe") {
    var q = { L: g.L, l: g.l, e: g.e, c: c, y0: 0, dx: g.dx, tx: g.tx, dy: g.dy, ty: g.ty, n: g.nap };
    if (g.tp) { q.op = { x: g.L / 2 + g.tp.x, y: g.l / 2 + g.tp.y, w: g.tp.w, h: g.tp.h }; q.sp = [".xl", ".xr", ".yl", ".yr"]; if (S.dtRen) { q.dr = gi("dt-rend"); q.rn = gi("dt-rennb"); q.ext = Math.max(30, lappLen(q.dr, S.lappZone) * 100); } if (g.nap === 2) q.ch = dtCh(g.L, g.l, c, gv("dt-chs") || 50, q.op); r.trou = [q.op, g.tp.circ, g.e]; }
    dalle(o, "dal", q); if (g.tp) trou(B, g.L, g.l, 0, g.e, q.op); else B.push([0, g.e / 2, 0, g.L, g.e, g.l]); return r;
  }
  var Lo = g.L + 2 * g.e, lo = g.l + 2 * g.e, es = g.es || 0, T0 = c, top = g.ef + g.H + (es && !g.sep ? es - c : -c); g.y0 = g.ef;
  o["mL.v"] = []; var W = {};
  [1, -1].forEach(function (s) { // جداران طويلان ثم قصيران
    var t = {}; mur(t, "mL", g, function (u, y, z) { return [u, y, s * (lo / 2 - z)]; }, 0, [0, 0, -s], Lo, Lo, 0, T0, top); mur(t, "mC", g, function (u, y, z) { return [s * (Lo / 2 - z), y, u]; }, 1, [-s, 0, 0], g.l, lo, g.dh / 10, T0, top);
    Object.keys(t).forEach(function (k) { W[k] = (W[k] || []).concat(t[k]); });
  }); Object.assign(o, W);
  B.push([0, g.ef + g.H / 2, lo / 2 - g.e / 2, Lo, g.H, g.e], [0, g.ef + g.H / 2, -(lo / 2 - g.e / 2), Lo, g.H, g.e], [Lo / 2 - g.e / 2, g.ef + g.H / 2, 0, g.e, g.H, g.l], [-(Lo / 2 - g.e / 2), g.ef + g.H / 2, 0, g.e, g.H, g.l]);
  if (g.ef) { dalle(o, "rad", { L: Lo, l: lo, e: g.ef, c: c, y0: 0, dx: g.rx || (sec === "puis" ? g.dh : g.dv), tx: g.rxt || (sec === "puis" ? g.th : g.tv), dy: sec === "puis" ? g.dv : g.rd, ty: sec === "puis" ? g.tv : g.rt, n: g.rn }); B.push([0, g.ef / 2, 0, Lo, g.ef, lo, "ef"]); }
  (g.iw || []).forEach(function (w, i) { // جدران الحوض الداخلية
    var gi_ = Object.assign({}, g, { H: g.H - w.o, we: w.e, y0: g.ef + w.o }), dim = w.t ? g.l : g.L, p = w.t ? -g.L / 2 + w.p * g.L : -g.l / 2 + w.p * g.l;
    mur(o, "iw" + (i + 1), gi_, w.t ? function (u, y, z) { return [p + w.e / 2 - z, y, u]; } : function (u, y, z) { return [u, y, p + w.e / 2 - z]; }, 0, w.t ? [-1, 0, 0] : [0, 0, -1], dim, dim + 2 * g.e, 0, w.o > 0 ? g.ef + w.o + c : c, top);
    B.push(w.t ? [p, g.ef + w.o + (g.H - w.o) / 2, 0, w.e, g.H - w.o, g.l] : [0, g.ef + w.o + (g.H - w.o) / 2, p, g.L, g.H - w.o, w.e]);
  });
  if (es) {
    var rg = sec === "reg", d = { L: Lo, l: lo, e: es, c: c, y0: g.ef + g.H, dx: rg ? g.dd : g.dv, tx: rg ? g.ds : g.tv, dy: rg ? gi("reg-ddr") : g.dh, ty: rg ? gv("reg-dsr") : g.th, n: rg ? (S.layers.reg || {}).dall || 1 : g.nap };
    if (g.tp) { d.op = { x: Lo / 2 + g.tp.x, y: lo / 2 + g.tp.y, w: g.tp.w, h: g.tp.w }; d.rn = 4; d.ext = 30; d.dr = d.dx; trou(B, Lo, lo, d.y0, es, d.op); } else B.push([0, d.y0 + es / 2, 0, Lo, es, lo, "es"]);
    dalle(o, "dal", d);
  }
  var np_ = sec === "reg" ? S.regHands : sec === "tamp" ? S.hands : 0;
  if (np_ > 0) { var ph = gi(sec + "-phd") || 12, u = hookLen(ph, "180") * 100, yt = g.ef + g.H + (es ? -c : 8), yb = yt - g.H / 2, w = 6 * ph / 10; o.poi = [[0, lo / 2 - g.e / 2, 1], [0, -(lo / 2 - g.e / 2), 1], [Lo / 2 - g.e / 2, 0, 0], [-(Lo / 2 - g.e / 2), 0, 0]].slice(0, np_).map(function (p) { var P = function (a, y) { return p[2] ? [p[0] + a, y, p[1]] : [p[0], y, p[1] + a]; }; return [P(-20 + w, yb + u - w), P(-20 + w, yb), P(-20, yb), P(-20, yt), P(20, yt), P(20, yb), P(20 - w, yb), P(20 - w, yb + u - w)]; }); }
  return r;
}
function trou(B, Lo, lo, y, e, op) { // الخرسانة حول الفتحة: أربع قطع
  var x1 = op.x - op.w / 2, x2 = op.x + op.w / 2, z1 = op.y - op.h / 2, z2 = op.y + op.h / 2, m = y + e / 2;
  B.push([x1 / 2 - Lo / 2, m, 0, x1, e, lo, "es"], [(x2 + Lo) / 2 - Lo / 2, m, 0, Lo - x2, e, lo, "es"], [(x1 + x2) / 2 - Lo / 2, m, z1 / 2 - lo / 2, op.w, e, z1, "es"], [(x1 + x2) / 2 - Lo / 2, m, (z2 + lo) / 2 - lo / 2, op.w, e, lo - z2, "es"]);
}

/* ───── 2. عائلات الحديد: حرف ولون واحد في الخانة والرسم والنتائج ومخطط القص ───── */
var FAM = { A: ["#c62828", "الحديد العمودي", "Verticales"], B: ["#1565c0", "الحديد الأفقي", "Horizontales"], C: ["#2e7d32", "مشابك الربط", "Épingles"], D: ["#b45309", "القاعدة، اتجاه L", "Radier sens L"], E: ["#6a1b9a", "القاعدة، اتجاه l", "Radier sens l"], F: ["#00707a", "البلاطة، رئيسي", "Dalle, principal"], G: ["#7a5c00", "البلاطة، توزيع", "Dalle, répartition"], H: ["#455a64", "كراسي", "Chaises"], R: ["#ad1457", "تقوية الفتحة", "Renfort"], P: ["#3e2723", "المقابض", "Poignées"] };
var SPE = { seml: { A: ["الأسياخ الطولية", "Longitudinales"], B: ["الكادرات", "Cadres"], F: ["الحديد العلوي", "Chapeaux"] }, poteau: { A: ["الأسياخ الطولية", "Longitudinales"], B: ["الكادرات", "Cadres"] }, resC: { B: ["الحلقات", "Cerces"], D: ["شبكة القاعدة", "Radier"] } };
var CODE = { "rad.x": "D", "rad.y": "E", "rad.q": "D", "rad.ch": "H1", "dal.x": "F1", "dal.xi": "F2", "dal.xl": "F2", "dal.xr": "F3", "dal.y": "G1", "dal.yi": "G2", "dal.yl": "G2", "dal.yr": "G3", "dal.rx": "R1", "dal.ry": "R2", "dal.ch": "H2", poi: "P", "c.v": "A", "c.h": "B", "c.ep": "C", "s.l": "A", "s.c": "B", "s.t": "F", "p.l": "A", "p.c": "B" };
function code(k) { if (CODE[k]) return CODE[k]; var m = /^(mL|mC|iw(\d+))\.(v|h|ep)$/.exec(k || ""); return m ? { v: "A", h: "B", ep: "C" }[m[3]] + (m[1] === "mL" ? 1 : m[1] === "mC" ? 2 : 2 + +m[2]) : "?"; }
function coul(c) { return (FAM[String(c)[0]] || ["#333"])[0]; }
function puce(c) { return '<b class="rep" style="--c:' + coul(c) + '">' + c + "</b>"; }
function nomF(f, sec) { var x = (SPE[sec] || {})[f]; return L(x || [FAM[f][1], FAM[f][2]]); }
// كل خانة ← حروف الحديد الذي تغيّره
var CH = {
  reg: { mvd: "A", mvs: "A", mhd: "B", mhs: "B", cd: "C", ep: "C", rxd: "D", rxs: "D", ryd: "E", rys: "E", dd: "FR", ds: "F", ddr: "G", dsr: "G", phd: "P" }, tamp: { yd: "A", ys: "A", xd: "B", xs: "B", cd: "C", ep: "C", phd: "P" },
  boit: { vd: "AD", vs: "AD", hd: "BE", hs: "BE", cd: "C", ep: "C" }, puis: { vd: "AEFR", vs: "AEF", hd: "BDG", hs: "BDG", cd: "C", ep: "C" }, resC: { vd: "A", vs: "A", hd: "B", hs: "B", rd: "D", rs: "D", cd: "C", ep: "C" },
  dall: { xd: "F", xs: "F", yd: "G", ys: "G" }, dtamp: { md: "F", ms: "F", rd: "G", rs: "G", rend: "R", rennb: "R", chd: "H", chs: "H" }, seml: { ld: "A", ln: "A", cd: "B", cs: "B", chd: "F", chn: "F" }, poteau: { ld: "A", ln: "A", cd: "B", cs: "B" }
};
["resR", "cham", "bsn"].forEach(function (k) { CH[k] = { mvd: "ADF", mvs: "ADF", mhd: "BEG", mhs: "BEG", cd: "C", ep: "C" }; });
var PRE = { dtamp: "dt", poteau: "pot" };
function decore() { Object.keys(CH).forEach(function (sec) { Object.keys(CH[sec]).forEach(function (f) { var el = document.getElementById((PRE[sec] || sec) + "-" + f), lb = el && el.closest(".fg").querySelector(".fl"); if (!lb || lb.querySelector(".rep")) return; el.dataset.fam = CH[sec][f]; lb.insertAdjacentHTML("afterbegin", '<span class="reps">' + CH[sec][f].split("").map(puce).join("") + "</span>"); }); }); }
function champ(el) { // الخانة ← ما يُبرز في الرسم: عائلات الحديد أو بُعد أو أنبوب
  if (!el || !el.id) return null; if (el.dataset.fam) return el.dataset.fam; var f = el.id.replace(/^[a-zA-Z]+-/, ""), m = /^h(\d)[wdh]$/.exec(f); if (m) return "@h" + m[1];
  f = { ed: "es", B: "l", H2: "l", Hl: "H", D: "L" }[f] || f; if (el.id === "pot-B") f = "L"; if (el.id === "resC-e") f = "e"; return /^(L|l|H|e|ef|es)$/.test(f) ? "@" + f : null;
}

/* ───── 3. العرض الحي ───── */
var CID = "acier-3d", off = {}, bet = true, cur = null, host = null, hl = null, avant = null, tq = null, tb = null;
function boxEl() {
  if (host) return host; host = document.createElement("div"); host.className = "card vif";
  host.innerHTML = '<div class="vst" aria-live="polite"></div><div class="c3d a3d" id="' + CID + '"></div><div class="fams"></div><div class="avue"></div><div class="aleg"></div><p class="sub"></p>';
  host.addEventListener("click", function (e) {
    var b = e.target.closest("button"), v; if (!b) return; e.stopPropagation();
    if (b.dataset.v) { v = { "3d": [.75, .95], h: [Math.PI / 2, .08], f: [Math.PI / 2, 1.5], c: [0, 1.5] }[b.dataset.v]; S.view[CID](v[0], v[1]); }
    else if (b.dataset.b) { bet = !bet; vis(); }
    else if (b.dataset.a) { v = !Object.keys(off).some(function (k) { return off[k]; }); RES[cur].data.rows.forEach(function (r) { off[r.key] = v; }); vis(); }
    else if (b.dataset.k) { off[b.dataset.k] = !off[b.dataset.k]; vis(); }
    else if (b.dataset.f) vers(b.dataset.f);
  }); return host;
}
function vers(f) { // حرف ← خانته
  hl = hl === f ? null : f; vis(); if (!hl) return;
  var el = [].filter.call(document.querySelectorAll("#" + cur + "-inp [data-fam]"), function (x) { return x.dataset.fam.indexOf(f) >= 0 && x.offsetParent; })[0]; if (!el) return;
  var g = el.closest(".fg"); g.classList.remove("ici"); void g.offsetWidth; g.classList.add("ici"); g.scrollIntoView({ block: "center", behavior: "smooth" });
}
function vis() {
  var sc = S.scenes[CID]; if (!sc || !host) return; var dim = hl && hl[0] === "@" ? hl.slice(1) : null, fam = hl && !dim ? hl : null;
  sc.children.forEach(function (m) {
    var u = m.userData;
    if (u.k) { var on = !fam || fam.indexOf(code(u.k)[0]) >= 0, o = dim ? .3 : on ? 1 : .1; m.visible = !off[u.k]; m.material.opacity = o; m.material.transparent = o < 1; m.material.depthWrite = o === 1; m.material.needsUpdate = true; }
    if (u.bet) { m.visible = bet || !!(dim && u.p === dim); if (m.isMesh) { var p = dim && u.p === dim; m.material.color.setHex(p ? 0xf59e0b : 0x9aa0a6); m.material.opacity = p ? .5 : .16; } }
    if (u.cote) { m.visible = u.cote === dim || (!u.sec && !fam); if (u.lbl) { if (u.vif !== (u.cote === dim)) { u.vif = u.cote === dim; etiq(m, u.txt, u.vif); } } else m.material.color.setHex(u.cote === dim ? 0xb3261e : 0x333333); }
    if (u.tuy) m.material.color.setHex(u.tuy === dim ? 0xf59e0b : 0x3a9bd5);
  }); draw3D(CID);
  host.querySelectorAll("[data-k]").forEach(function (b) { b.setAttribute("aria-pressed", String(!off[b.dataset.k])); }); host.querySelectorAll("[data-f]").forEach(function (b) { b.setAttribute("aria-pressed", String(!!fam && fam.indexOf(b.dataset.f) >= 0)); });
  host.querySelector("[data-b]").setAttribute("aria-pressed", String(bet));
}
function etiq(m, txt, vif) { // بطاقة القياس
  var c = document.createElement("canvas"); c.width = 512; c.height = 112; var x = c.getContext("2d"); x.font = "600 50px 'Plex Ar',Arial,sans-serif"; var w = Math.min(500, x.measureText(txt).width + 40), l = 256 - w / 2;
  x.fillStyle = vif ? "#b3261e" : "rgba(255,255,255,.92)"; x.fillRect(l, 16, w, 80); x.strokeStyle = vif ? "#b3261e" : "#777"; x.lineWidth = 3; x.strokeRect(l, 16, w, 80); x.fillStyle = vif ? "#fff" : "#111"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(txt, 256, 58);
  if (m.material.map) m.material.map.dispose(); m.material.map = new THREE.CanvasTexture(c); m.material.needsUpdate = true;
}
function cote(sc, key, a, b, txt, sec, R, k) {
  var P = function (p) { return new THREE.Vector3(p[0] * k, p[1] * k, p[2] * k); }, A = P(a), B = P(b), ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([A, B]), new THREE.LineBasicMaterial({ color: 0x333333 }));
  ln.userData = { rm: true, cote: key, sec: sec }; sc.add(ln); [A, B].forEach(function (q) { var s = new THREE.Mesh(new THREE.SphereGeometry(R * .012 * k, 8, 8), new THREE.MeshBasicMaterial({ color: 0x333333 })); s.position.copy(q); s.userData = { rm: true, cote: key, sec: sec }; sc.add(s); });
  var sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false })); sp.scale.set(R * .62 * k, R * .136 * k, 1); sp.position.copy(A.add(B).multiplyScalar(.5)); sp.renderOrder = 5; sp.userData = { rm: true, cote: key, sec: sec, lbl: true, txt: txt, vif: false }; etiq(sp, txt, false); sc.add(sp);
}
function dims(sec, g, R) { // [مفتاح، من، إلى، نص، ثانوي: يظهر عند الكتابة فيه فقط]
  var o = [], d = R * .16, u = L([" سم", " cm"]), f = function (n, x) { return n + " " + (+x.toFixed(1)).toString().replace(".", ",") + u; };
  if (sec === "resC") { var D = gv("resC-D") * 100, H = gv("resC-H") * 100, e = gv("resC-e"), ef = gv("resC-ef"), Re = D / 2 + e, y = ef + H + d; return [["L", [-D / 2, y, 0], [D / 2, y, 0], f("D", D)], ["H", [Re + d, ef, 0], [Re + d, ef + H, 0], f("H", H)], ["e", [D / 2, y, 0], [Re, y, 0], f("e", e), 1], ["ef", [Re + d, 0, 0], [Re + d, ef, 0], f("ef", ef), 1]]; }
  if (sec === "seml" || sec === "poteau" || sec === "dall" || sec === "dtamp") {
    var a, b, h, n; if (sec === "seml") { a = gv("seml-L") * 100; h = gv("seml-H"); b = gv("seml-B"); n = ["L", "H", "B"]; } else if (sec === "poteau") { a = gv("pot-B"); b = S.potShape === "rect" ? gv("pot-H2") : a; h = gv("pot-Hl") * 100; n = [S.potShape === "circ" ? "D" : "B", "Hl", "H"]; } else { var q = CalcDXF.geo(sec); a = q.L; b = q.l; h = q.e; n = ["L", "e", "l"]; if (sec === "dall" && gv("dall-L") > gv("dall-l")) n = ["l", "e", "L"]; }
    var kL = sec === "dall" ? n[0] : "L", kl = sec === "dall" ? n[2] : "l", kh = sec === "dall" || sec === "dtamp" ? "e" : "H"; o.push([kL, [-a / 2, h + d * .6, b / 2], [a / 2, h + d * .6, b / 2], f(n[0], a)], [kh, [a / 2 + d, 0, b / 2], [a / 2 + d, h, b / 2], f(n[1], h)]); if (!(sec === "poteau" && S.potShape !== "rect")) o.push([kl, [a / 2 + d * .6, h + d * .6, -b / 2], [a / 2 + d * .6, h + d * .6, b / 2], f(n[2], b)]); return o;
  }
  var t = sec === "tamp", G = t ? { L: gv("tamp-L") - 2 * gv("tamp-e"), l: gv("tamp-l") - 2 * gv("tamp-e"), H: gv("tamp-H"), e: gv("tamp-e"), ef: 0, es: 0 } : CalcDXF.geo(sec), Lo = G.L + 2 * G.e, lo = G.l + 2 * G.e, es = G.es || 0, T = G.ef + G.H + es, l1 = t ? Lo : G.L, l2 = t ? lo : G.l;
  o.push(["L", [-l1 / 2, T + d * .7, lo / 2], [l1 / 2, T + d * .7, lo / 2], f("L", l1)], ["l", [Lo / 2 + d * .5, T + d * .7, -l2 / 2], [Lo / 2 + d * .5, T + d * .7, l2 / 2], f("l", l2)], ["H", [-(Lo / 2 + d), G.ef, lo / 2], [-(Lo / 2 + d), G.ef + G.H, lo / 2], f("H", G.H)], ["e", [Lo / 2 - G.e, G.ef + G.H / 2, lo / 2 + d * .5], [Lo / 2, G.ef + G.H / 2, lo / 2 + d * .5], f("e", G.e), 1]);
  if (G.ef) o.push(["ef", [Lo / 2 + d, 0, lo / 2], [Lo / 2 + d, G.ef, lo / 2], f("ef", G.ef), 1]); if (es) o.push(["es", [Lo / 2 + d, G.ef + G.H, lo / 2], [Lo / 2 + d, T, lo / 2], f(sec === "reg" ? "ed" : "es", es), 1]); return o;
}
function tuyaux(sec, sc) { // الأنابيب والأغطية الحديدية
  var n = S.holes[sec] || 0, N = ["F", "B", "R", "L"], G, i; if (sec === "tamp") { plate3D(CID, false, .85, .85, 0, gv("tamp-H") / 100 + .014, 0); return; } if (/^(resC|seml|poteau|dall)$/.test(sec)) return; G = CalcDXF.geo(sec);
  if (G.kind === "nappe") { if (G.tp) plate3D(CID, G.tp.circ, G.tp.w / 100, G.tp.h / 100, G.tp.x / 100, G.e / 100 + .014, G.tp.y / 100); if (S.dtLev >= 2) { var a = G.L / 200 - .06, b = G.l / 200 - .06; [[-a, -b], [a, b], [a, -b], [-a, b]].slice(0, S.dtLev).forEach(function (p) { var m = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, G.e / 100 + .02, 12), new THREE.MeshBasicMaterial({ color: 0x555555 })); m.position.set(p[0], G.e / 200, p[1]); m.userData.rm = true; sc.add(m); }); } return; }
  var Lo = (G.L + 2 * G.e) / 100, lo = (G.l + 2 * G.e) / 100, T = (G.ef + G.H + (G.es || 0)) / 100 + .014; if (G.tp) plate3D(CID, G.tp.circ, G.tp.w / 100, G.tp.w / 100, G.tp.x / 100, T, G.tp.y / 100); (G.tps || []).forEach(function (q) { plate3D(CID, false, .85, .85, q[0] / 100 - Lo / 2, T, q[1] / 100 - lo / 2); });
  for (i = 1; i <= n; i++) { var w = document.getElementById(sec + "-h" + i + "w"), d = document.getElementById(sec + "-h" + i + "d"), h = document.getElementById(sec + "-h" + i + "h"); if (!w) continue; var x = w.selectedIndex, hp = sec === "bsn" ? (x < 2 ? G.L : G.l) / 400 * (i % 2 ? -1 : 1) : 0, c0 = sc.children.length; addPipHole3D(CID, N[x], hp, parseInt(d.value.replace("DN", "")) || 200, parseFloat(h.value) || 0, Lo, lo, G.H / 100, G.e / 100, G.ef / 100); sc.children.slice(c0).forEach(function (m) { if (m.isSprite) m.userData.etq = 1; else m.userData.tuy = "h" + i; }); }
}
function show(sec) {
  var on = document.getElementById(sec + "-acier").classList.contains("on"), el = document.getElementById(sec + (on ? "-acier" : "-live")), rows = RES[sec] && RES[sec].data.rows; if (!el || !rows) return;
  var neuf = cur !== sec, h = boxEl(); if (neuf) { off = {}; bet = true; hl = null; avant = null; cur = sec; } if (h.parentElement !== el) el.appendChild(h); h.classList.toggle("grand", on);
  var fams = []; rows.forEach(function (r) { var f = code(r.key)[0]; if (fams.indexOf(f) < 0) fams.push(f); }); fams.sort();
  h.querySelector(".fams").innerHTML = fams.map(function (f) { return '<button type="button" data-f="' + f + '">' + puce(f) + "<span>" + nomF(f, sec) + "</span></button>"; }).join("");
  h.querySelector(".avue").innerHTML = [["v", "3d", ["مائل", "3D"]], ["v", "h", ["من الأعلى", "Dessus"]], ["v", "f", ["من الأمام", "Face"]], ["v", "c", ["من الجانب", "Côté"]], ["b", "1", ["الخرسانة", "Béton"]], ["a", "1", ["الكل / لا شيء", "Tout / rien"]]].map(function (x) { return '<button type="button" data-' + x[0] + '="' + x[1] + '">' + L(x[2]) + "</button>"; }).join("");
  h.querySelector(".aleg").innerHTML = rows.map(function (r) { return '<button type="button" data-k="' + r.key + '">' + rep(r.key) + "<bdi>" + esc(tr(r.elem)) + '</bdi><small dir="ltr">' + r.nb + " × " + r.len.toFixed(2).replace(".", ",") + " m</small></button>"; }).join("");
  h.querySelector(".sub").textContent = L(["اسحب للتدوير، وقرّب بإصبعين. اضغط على سطر لإخفاء حديده أو إظهاره. وصلات التراكب محسوبة ولا تظهر في الرسم.", "Glisser pour tourner, pincer pour zoomer. Toucher une ligne pour masquer ou afficher ses barres. Les recouvrements sont comptés mais non dessinés."]);
  if (!init3D(CID, 4)) return;
  clrObjs(CID); var sc = S.scenes[CID], g = cage(sec), R = 0, k = .01;
  g.beton.forEach(function (b) { R = Math.max(R, Math.hypot(b[0], b[1], b[2]) + Math.hypot(b[3], b[4], b[5]) / 2); }); if (g.cyl) R = Math.hypot(g.cyl[0], g.cyl[1]);
  rows.forEach(function (r) { var B = g.bars[r.key]; if (B && B.length) tubes(sc, B, Math.max(r.d / 20, R * .0016) * k, coul(code(r.key)), r.key, k); });
  var put = function (geo, x, y, z, p) { var m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: 0x9aa0a6, transparent: true, opacity: .16, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x * k, y * k, z * k); m.userData = { rm: true, bet: true, p: p }; m.renderOrder = 2; sc.add(m); var E = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: 0x555555, transparent: true, opacity: .45 })); E.position.copy(m.position); E.userData = { rm: true, bet: true, p: p }; sc.add(E); };
  g.beton.forEach(function (b) { if (b[3] > 0 && b[5] > 0) put(new THREE.BoxGeometry(b[3] * k, b[4] * k, b[5] * k), b[0], b[1], b[2], b[6] || "e"); });
  if (g.cyl) { var C = g.cyl; put(new THREE.CylinderGeometry(C[0] * k, C[0] * k, C[1] * k, 48, 1, !!C[3]), 0, C[2] + C[1] / 2, 0, "e"); if (C[3]) { put(new THREE.CylinderGeometry(C[3] * k, C[3] * k, C[1] * k, 48, 1, true), 0, C[2] + C[1] / 2, 0, "e"); put(new THREE.CylinderGeometry(C[0] * k, C[0] * k, C[2] * k, 48), 0, C[2] / 2, 0, "ef"); } }
  var bx = new THREE.Box3(); sc.children.forEach(function (m) { if (m.userData.bet) bx.expandByObject(m); }); var D = bx.getSize(new THREE.Vector3()).length();
  tuyaux(sec, sc); sc.children.forEach(function (m) { if (m.userData.etq) m.scale.set(D * .3, D * .06, 1); }); dims(sec, g, D / k / 2).forEach(function (q) { cote(sc, q[0], q[1], q[2], q[3], !!q[4], D / k / 2, k); });
  if (neuf) S.view[CID](.75, .95, true); S.fit[CID]((bx.min.y + bx.max.y) / 2, D * 1.5 / Math.min(1, el.clientWidth ? document.getElementById(CID).clientWidth / document.getElementById(CID).clientHeight : 1)); vis();
}
function rep(key) { return puce(code(key)); }
// حساب مباشر: نفس دالة الصفحة، بلا رسائل ولا تغيير تبويب
function direct(sec) {
  var f = window[FN[sec]], old = RES[sec], st = document.getElementById(sec + "-inp"); if (!f) return; S.err = null; LIVE = true; st.querySelectorAll(".bad").forEach(function (x) { x.classList.remove("bad"); });
  delete RES[sec]; try { f(); } catch (e) { S.err = S.err || e.message; } finally { LIVE = false; } var ok = !!RES[sec]; if (!ok && old) RES[sec] = old;
  if (ok || (cur !== sec && old)) show(sec); else if (!old) return; var v = host.querySelector(".vst"), d = RES[sec].data, n = function (x, k) { return x.toFixed(k).replace(".", ","); };
  if (!ok) { v.innerHTML = '<span class="ko">' + esc(S.err || L(["راجع القيم", "Vérifier les valeurs"])) + "</span>"; return; }
  var dl = avant && avant.sec === sec ? d.steel - avant.st : 0; if (Math.abs(dl) >= .05) { avant.dl = dl; } var w = (RES[sec].verif || []).filter(function (x) { return x[0] === "w"; });
  v.innerHTML = "<span>" + L(["الحديد", "Acier"]) + " <b><bdi>" + n(d.steel, 1) + "</bdi> " + L(["كغ", "kg"]) + "</b>" + (Math.abs(dl) >= .05 ? ' <em><bdi dir="ltr">' + (dl > 0 ? "+" : "−") + n(Math.abs(dl), 1) + "</bdi></em>" : "") + "</span><span>" + L(["الخرسانة", "Béton"]) + " <b><bdi>" + n(d.conc, 2) + "</bdi> " + L(["م³", "m³"]) + "</b></span>" + (w.length ? '<span class="ko">' + esc(L(w[0][2] || w[0][1])) + "</span>" : ""); avant = { sec: sec, st: d.steel };
}
function ouverte() { var e = document.querySelector(".sec.on"), k = e ? e.id.slice(4) : ""; return FN[k] ? k : null; }
function file(sec) { if (ouverte() !== sec || !READY) return; clearTimeout(tq); tq = setTimeout(function () { if (ouverte() === sec) direct(sec); }, 60); }
function dans(e) { var s = ouverte(); return s && e.target.closest && e.target.closest("#" + s + "-inp") && !(host && host.contains(e.target)) ? s : null; }
document.addEventListener("DOMContentLoaded", function () {
  var M = document.querySelector(".main"); decore();
  ["input", "change"].forEach(function (t) { M.addEventListener(t, function (e) { var s = dans(e); if (s) { var c = champ(e.target); if (c) hl = c; file(s); } }); });
  M.addEventListener("click", function (e) { var s = dans(e); if (s && e.target.closest(".tb")) file(s); });
  M.addEventListener("focusin", function (e) { var s = dans(e), c = s && champ(e.target); if (!c) return; clearTimeout(tb); hl = c; if (host) host.classList.add("mini"); vis(); });
  M.addEventListener("focusout", function (e) { if (!dans(e)) return; clearTimeout(tb); tb = setTimeout(function () { hl = null; if (host) host.classList.remove("mini"); vis(); }, 400); });
});
function tubes(sc, B, r, col, key, k) { // كل القطع المستقيمة لسطر واحد في شبكة واحدة سريعة
  var n = 0; B.forEach(function (b) { n += b.length - 1; });
  var m = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, n > 4000 ? 5 : 8), new THREE.MeshPhongMaterial({ color: col, shininess: 30 }), n), j = 0, up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), M = new THREE.Matrix4(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Vector3();
  B.forEach(function (p) { for (var i = 1; i < p.length; i++) { a.fromArray(p[i - 1]).multiplyScalar(k); b.fromArray(p[i]).multiplyScalar(k); d.subVectors(b, a); var len = d.length(); q.setFromUnitVectors(up, len ? d.divideScalar(len) : up); s.set(r, len + r, r); M.compose(a.add(b).multiplyScalar(.5), q, s); m.setMatrixAt(j++, M); } });
  m.frustumCulled = false; m.userData = { rm: true, k: key }; sc.add(m);
}

/* ───── 4. أشكال التشكيل (سم) ───── */
function nb1(x) { return (Math.round(x * 10) / 10).toString().replace(".", ","); }
function forme(sh) {
  var s = "", T = function (x, y, v, a) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + (a || "middle") + '" font-size="13" fill="#111">' + nb1(v) + "</text>"; }, W = function (d) { return '<path d="' + d + '" fill="none" stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>'; }, k = sh[0], h9 = S.hookType;
  var bout = function (x, dir, v, ty) { if (!v) return ""; if (ty === "135") return W("M" + x + " 80l" + dir * 16 + " -16") + T(x + dir * 14, 54, v); if (ty === "180") return W("M" + x + " 80c" + -dir * 14 + " 0 " + -dir * 14 + " -16 0 -16h" + dir * 16) + T(x + dir * 10, 54, v); return W("M" + x + " 80v-34") + T(x + dir * 6, 62, v, dir > 0 ? "start" : "end"); };
  if (k === "L") s = W("M30 80H230") + bout(30, 1, sh[1], h9) + T(140, 99, sh[2]);
  else if (k === "U" || k === "R") s = W("M30 80H230") + bout(30, 1, sh[1], k === "R" ? "90" : h9) + bout(230, -1, sh[3], k === "R" ? "90" : h9) + T(130, 99, sh[2]);
  else if (k === "ep") s = W("M60 80H200") + bout(60, 1, sh[1], "135") + bout(200, -1, sh[3], "135") + T(130, 99, sh[2]);
  else if (k === "ch") s = W("M40 88H70V32H190V88H220") + T(130, 26, sh[3]) + T(64, 64, sh[2], "end") + T(55, 105, sh[1]) + T(205, 105, sh[5]);
  else if (k === "po") s = W("M106 70V92H90V24H170V92H154V70") + T(130, 18, sh[3]) + T(84, 62, sh[2], "end") + T(130, 106, sh[1]);
  else if (k === "C") s = W("M75 26H185V88H75V26l18 18M75 26l22 12") + T(130, 106, sh[1]) + T(192, 62, sh[2], "start") + T(118, 54, sh[3]);
  else if (k === "O") s = '<circle cx="130" cy="56" r="42" fill="none" stroke="#111" stroke-width="3"/>' + '<text x="130" y="61" text-anchor="middle" font-size="13" fill="#111">D ' + nb1(sh[1]) + "</text>";
  return '<svg viewBox="0 0 260 112" style="direction:ltr" aria-hidden="true">' + s + "</svg>";
}
function faconnage(rows) {
  return '<div class="card"><div class="ct">' + L(["شكل كل سيخ", "Façonnage des barres"]) + '</div><p class="sub">' + L(["القياسات بالسنتيمتر. طول الخطاف هو الطول الممدود قبل الثني.", "Cotes en cm. La longueur du crochet est développée, avant pliage."]) + '</p><div class="fac">' + rows.map(function (r, i) {
    if (!r.sh) return ""; var P = r.parts && r.sh2 ? r.parts : null, brut = r.sh.slice(1).reduce(function (a, b) { return a + b; }, 0), rec = "OC".indexOf(r.sh[0]) < 0 && !r.parts && r.len * 100 > brut + .5 ? Math.round((r.len * 100 - brut) / (lappLen(r.d, S.lappZone) * 100)) : 0;
    return '<div style="--c:' + coul(code(r.key)) + '"><div class="l1">' + rep(r.key) + '<bdi dir="ltr">Ø' + r.d + " · " + r.nb + " × " + (r.key === "rad.q" ? "≈ " : "") + (P ? P.map(function (p) { return p.len.toFixed(2).replace(".", ","); }).join(" / ") : r.len.toFixed(2).replace(".", ",")) + " m</bdi></div>" + forme(r.sh) + (r.sh2 ? forme(r.sh2) : "") + '<div class="l2"><bdi>' + esc(tr(r.elem)) + "</bdi>" + (rec > 0 ? "<br>" + L(["مع ", "avec "]) + rec + L([" تراكب", " recouvrement(s)"]) : "") + (r.key === "rad.q" ? "<br>" + L(["أطوال متغيرة، هذا هو المتوسط", "longueurs variables, moyenne indiquée"]) : "") + "</div></div>";
  }).join("") + "</div></div>";
}

/* ───── 5. التحقق التقني ───── */
// RPA 2024 (DTR BC 2.48، 7.7.4، المعادلة 7.32)، مُصادق عليه في 24/06/2024 ويلغي RPA 99/2003. جدران التدعيم: التباعد ≤ 1,5e و25 سم، القطر ≤ e/10، النسبة ≥ 0,15%، 4 épingles/م² على الأقل
function verif(sec) {
  var g; if (sec === "tamp") g = { e: gv("tamp-e"), nap: (S.layers.tamp || {}).m || 1, dv: gi("tamp-yd"), tv: gv("tamp-ys"), dh: gi("tamp-xd"), th: gv("tamp-xs"), c: S.cover / 10, ep: epOf("tamp") }; else { if (!FN[sec] || /^(seml|poteau|dall|dtamp|resC)$/.test(sec)) return []; g = CalcDXF.geo(sec); }
  var o = [], sm = Math.min(1.5 * g.e, 25), f = function (x, k) { return x.toFixed(k == null ? 1 : k).replace(".", ","); }, r = function (d, t) { return g.nap * Math.PI * d * d / 400 / (t * g.e) * 100; }, t = Math.max(g.tv, g.th), dm = Math.max(g.dv, g.dh), a = r(g.dv, g.tv), b = r(g.dh, g.th);
  o.push([t <= sm + 1e-9 ? "ok" : "w", ["تباعد الجدار " + f(t) + " سم، والأقصى " + f(sm) + " سم", "Espacement " + f(t) + " cm, maximum " + f(sm) + " cm"]]);
  o.push([dm <= g.e + 1e-9 ? "ok" : "w", ["القطر Ø" + dm + "، والأقصى عُشر السمك: " + f(g.e) + " مم", "Diamètre Ø" + dm + ", maximum e/10 = " + f(g.e) + " mm"]]);
  o.push([Math.min(a, b) >= .15 - 1e-9 ? "ok" : "w", ["نسبة الحديد: عمودي " + f(a, 2) + "%، أفقي " + f(b, 2) + "%، والأدنى 0,15%", "Taux d'acier : vertical " + f(a, 2) + " %, horizontal " + f(b, 2) + " %, minimum 0,15 %"]]);
  if (g.nap === 2) { var v = g.e - 2 * g.c - 2 * (g.dv + g.dh) / 10; o.push([g.ep.n >= 4 ? "ok" : "w", ["مشابك الربط: " + f(g.ep.n) + " في م²، والأدنى 4", "Épingles : " + f(g.ep.n) + "/m², minimum 4"]]); o.push([v >= 5 ? "ok" : "w", v >= 5 ? ["الفراغ بين الشبكتين " + f(v) + " سم", "Vide entre nappes " + f(v) + " cm"] : ["الفراغ بين الشبكتين " + f(v) + " سم فقط: صعب على الخرسانة والهزاز (قاعدة عملية: 5 سم). زد السمك أو استعمل شبكة واحدة.", "Vide entre nappes " + f(v) + " cm seulement : bétonnage et vibration difficiles (règle pratique : 5 cm). Épaissir ou passer à 1 nappe."], v >= 5 ? null : ["الفراغ بين الشبكتين " + f(v) + " سم: ضيق", "Vide entre nappes " + f(v) + " cm : serré"]]); }
  return o;
}
function apres(sec) { // أعلى النتائج: الأزرار والتحقق
  var v = (RES[sec] && RES[sec].verif) || [], b = function (p, x) { return '<button type="button" class="btn bs" onclick="ACIER.va(\'' + sec + "','" + p + "')\">" + L(x) + "</button>"; };
  return '<div class="bbar">' + b("acier", ["الحديد 3D", "Acier 3D"]) + b("coup", ["مخطط القص", "Plan de coupe"]) + b("ferr", ["المقطع والمسقط", "Coupe et plan"]) + '<button type="button" class="btn bs" onclick="CHANTIER.feuille(\'' + sec + '\')">' + L(["ورقة الحدّاد", "Fiche de façonnage"]) + "</button></div>" + (sec === "reg" && window.CHANTIER ? CHANTIER.resume() : "") + (v.length ? '<div class="card"><div class="ct">' + L(["التحقق التقني للجدران", "Vérification technique des murs"]) + "</div>" + CALC.chks(v.map(function (x) { return [x[0], L(x[1])]; })) + '<p class="sub">' + L(["الحدود من RPA 2024، القسم 7.⁠7.⁠4. وُضعت لجدران المباني المقاومة للزلازل، ونستعملها هنا للاسترشاد. لا تعوّض حساب مكتب الدراسات.", "Limites du RPA 2024, § 7.⁠7.⁠4, prévues pour les voiles de contreventement et utilisées ici à titre indicatif. Ne remplace pas la note de calcul du bureau d'études."]) + "</p></div>" : "");
}
function onglet(sec, pan) { if (!FN[sec]) return; if (pan === "acier" || pan === "inp" || pan === "force" || !RES[sec]) direct(sec); if (pan === "force" && window.CHANTIER) CHANTIER.force(); }
window.ACIER = { cage: cage, verif: verif, apres: apres, faconnage: faconnage, forme: forme, onglet: onglet, file: file, direct: direct, FN: FN, code: code, coul: coul, rep: rep, champ: champ, CH: CH, PRE: PRE, etat: function () { return { hl: hl, sec: cur, vst: host && host.querySelector(".vst").textContent }; }, va: function (sec, pan) { swTabByName(sec, pan); onglet(sec, pan); scrollTo(0, 0); }, lang: function () { var o = ouverte(); Object.keys(RES).forEach(function (k) { if (FN[k] && k !== o) { LIVE = true; try { window[FN[k]](); } finally { LIVE = false; } } }); if (o) direct(o); } };
})();
