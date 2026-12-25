/* EGTPH — محرك الحساب التقني (ميل، مناسيب، مقطع طولي، جريان، ضغط، مضخات، خزانات، صرف، فحص جدار).
   دوال صافية: لا تلمس الصفحة ولا الشبكة. الوحدات الداخلية: متر، م³/ث، كغ، نيوتن.
   كل دالة لها حساب ثانٍ مستقل في .github/mufattish/twin.mjs. */
(function (root) {
"use strict";
var g = 9.81, RHO = 1000, BAR = 1e5 / (RHO * g); // 1 bar = 10,194 م عمود ماء (g = 9,81)
function F(x) { return typeof x === "number" && isFinite(x); }
function need(o, ks) { ks.forEach(function (k) { if (!F(o[k])) throw new Error("ناقص: " + k); }); }
function pos(o, ks) { need(o, ks); ks.forEach(function (k) { if (!(o[k] > 0)) throw new Error("يجب أن تكون القيمة أكبر من صفر: " + k); }); }
function bis(f, a, b, n) { var fa = f(a), i, m, fm; for (i = 0; i < (n || 100); i++) { m = (a + b) / 2; fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } return (a + b) / 2; }

/* ───── 1. الميل والمناسيب ───── */
// ثلاثة معلومة تكفي لحساب الرابع: za, zb (م)، L (م أفقي)، i (م/م، موجب = نازل من A إلى B)
function pente(o) {
  var za = o.za, zb = o.zb, L = o.L, i = o.i, k = [za, zb, L, i].filter(F).length;
  if (k < 3) throw new Error("أدخل 3 قيم على الأقل من: منسوب البداية، منسوب النهاية، المسافة، الميل");
  if (F(L) && L <= 0) throw new Error("المسافة يجب أن تكون أكبر من صفر");
  if (!F(i)) i = (za - zb) / L; else if (!F(zb)) zb = za - i * L; else if (!F(za)) za = zb + i * L; else if (!F(L)) { if (!i) throw new Error("الميل صفر: لا يمكن حساب المسافة"); L = (za - zb) / i; if (L <= 0) throw new Error("اتجاه الميل عكس فرق المنسوبين"); }
  else { var i2 = (za - zb) / L; if (Math.abs(i2 - i) > 1e-6) throw new Error("القيم الأربع متناقضة: الميل المحسوب من المنسوبين " + (i2 * 100).toFixed(3) + " %"); }
  return { za: za, zb: zb, L: L, i: i, dz: za - zb, pct: i * 100, mille: i * 1000, cmm: i * 100, deg: Math.atan(i) * 180 / Math.PI, un: i ? 1 / Math.abs(i) : Infinity, Ls: Math.sqrt(L * L + (za - zb) * (za - zb)) };
}
function cotes(za, i, L, pas) { // مناسيب كل «pas» متر + النهاية
  if (!(pas > 0) || !(L > 0)) throw new Error("المسافة والخطوة أكبر من صفر"); if (L / pas > 5000) throw new Error("الخطوة صغيرة جداً");
  var o = [], n = Math.floor(L / pas + 1e-9), k; for (k = 0; k <= n; k++) o.push({ x: k * pas, z: za - i * k * pas }); if (L - n * pas > 1e-6) o.push({ x: L, z: za - i * L }); return o;
}
// قراءة الميرة لكل أنبوب: مستوى الجهاز = منسوب نقطة معلومة + القراءة عليها
function mire(o) { need(o, ["zr", "lr", "fe", "i", "L", "pas"]); var hi = o.zr + o.lr, up = o.up || 0; return { hi: hi, rows: cotes(o.fe, o.i, o.L, o.pas).map(function (p) { return { x: p.x, z: p.z, lect: hi - (p.z + up) }; }) }; }
// تسوية بطريقة مستوى الجهاز: صفوف {pt, ar, int, av}
function nivellement(z0, rows, zfin) {
  var hi = null, z = z0, out = [], sar = 0, sav = 0, n = 0; if (!F(z0)) throw new Error("أدخل منسوب نقطة البداية");
  rows.forEach(function (r, k) {
    var zz = null;
    if (F(r.av)) { if (hi === null) throw new Error("السطر " + (k + 1) + ": قراءة أمامية قبل أي قراءة خلفية"); z = hi - r.av; zz = z; sav += r.av; }
    else if (F(r.int)) { if (hi === null) throw new Error("السطر " + (k + 1) + ": قراءة وسطى قبل أي قراءة خلفية"); zz = hi - r.int; }
    else if (k === 0) zz = z0;
    if (F(r.ar)) { if (k > 0 && !F(r.av)) throw new Error("السطر " + (k + 1) + ": قراءة خلفية جديدة تحتاج قراءة أمامية على نفس النقطة"); hi = z + r.ar; sar += r.ar; n++; }
    out.push({ pt: r.pt, ar: r.ar, int: r.int, av: r.av, hi: F(r.ar) ? hi : null, z: zz, st: n });
  });
  var res = { rows: out, sar: sar, sav: sav, zcalc: z, stations: n, check: Math.abs((sar - sav) - (z - z0)) < 1e-9 };
  if (F(zfin)) { res.ferm = z - zfin; var last = 0; out.forEach(function (r) { if (r.z !== null) { r.zc = r.z - res.ferm * (F(r.av) ? (last = r.st) : r.st || last) / n; } }); }
  return res;
}

/* ───── 2. خندق الأنبوب والمقطع الطولي ───── */
// العرض الأدنى للخندق حسب NF EN 1610 (جدار عمودي): حسب القطر، ثم حسب العمق، والأكبر منهما
function largeurTranchee(dn, od, h) { var a = dn <= 0.225 ? .4 : dn <= .35 ? .5 : dn <= .7 ? .7 : dn <= 1.2 ? .85 : 1, b = h < 1 ? 0 : h <= 1.75 ? .8 : h <= 4 ? .9 : 1; return Math.max(od + a, b); }
function section(b, m, h) { return b * h + m * h * h; } // m: ميل الجدار أفقي/عمودي
// profil: regs [{nom,x,tn}] بالترتيب، reach [{i,dn(m int),od(m ext),chute}] بين كل اثنين
function profil(o) {
  var R = o.regs, T = o.tr, n = R.length, lit = F(o.lit) ? o.lit : .1, enr = F(o.enr) ? o.enr : .1, m = o.fruit || 0, fois = F(o.fois) ? o.fois : 1.25;
  if (n < 2) throw new Error("أدخل مشعبين على الأقل"); if (T.length !== n - 1) throw new Error("عدد المقاطع يجب أن يساوي عدد المشاعب ناقص واحد"); if (!F(o.fe0)) throw new Error("أدخل منسوب fil d'eau عند البداية");
  var fe = o.fe0, reg = [], tr = [], sum = { L: 0, deb: 0, sable: 0, tuyau: 0, remb: 0, exces: 0, evac: 0 }, k;
  for (k = 0; k < n; k++) { if (!F(R[k].x) || !F(R[k].tn)) throw new Error("المشعب " + (k + 1) + ": المسافة أو منسوب الأرض ناقص"); if (k && !(R[k].x > R[k - 1].x)) throw new Error("المشعب " + (k + 1) + ": المسافة المتراكمة يجب أن تكون أكبر من السابقة"); }
  reg.push({ nom: R[0].nom, x: R[0].x, tn: R[0].tn, fea: null, fed: fe });
  for (k = 0; k < n - 1; k++) {
    var t = T[k], L = R[k + 1].x - R[k].x, ch = R[k + 1].chute || 0, fa = fe, fb = fe - t.i * L; if (!F(t.i)) throw new Error("المقطع " + (k + 1) + ": الميل ناقص"); pos(t, ["dn", "od"]);
    var ep = (t.od - t.dn) / 2, h1 = R[k].tn - fa + ep + lit, h2 = R[k + 1].tn - fb + ep + lit, hm = (h1 + h2) / 2;
    if (Math.min(h1, h2) < t.od + lit) throw new Error("المقطع " + (k + 1) + ": الأنبوب فوق الأرض الطبيعية أو يلامسها");
    var b = F(o.largeur) && o.largeur > 0 ? o.largeur : largeurTranchee(t.dn, t.od, Math.max(h1, h2)); if (b < t.od) throw new Error("عرض الخندق أصغر من القطر الخارجي للأنبوب");
    var hs = lit + t.od + enr, deb = L / 6 * (section(b, m, h1) + 4 * section(b, m, hm) + section(b, m, h2)), tu = Math.PI / 4 * t.od * t.od * L, sab, x;
    // الرمل لا يتجاوز سطح الأرض
    if (Math.min(h1, h2) >= hs) sab = section(b, m, hs) * L - tu; else { sab = 0; for (x = 0; x < 200; x++) { var h = h1 + (h2 - h1) * (x + .5) / 200; sab += section(b, m, Math.min(h, hs)) * L / 200; } sab -= tu; }
    var re = deb - sab - tu; if (re < 1e-9) re = 0;
    tr.push({ de: R[k].nom, a: R[k + 1].nom, L: L, i: t.i, dn: t.dn, od: t.od, b: b, h1: h1, h2: h2, couv: Math.min(h1, h2) - lit - t.od, deb: deb, sable: sab, tuyau: tu, remb: re, exces: deb - re, evac: (deb - re) * fois, fe1: fa, fe2: fb });
    sum.L += L; sum.deb += deb; sum.sable += sab; sum.tuyau += tu; sum.remb += re; sum.exces += deb - re; sum.evac += (deb - re) * fois;
    fe = fb - ch; reg.push({ nom: R[k + 1].nom, x: R[k + 1].x, tn: R[k + 1].tn, fea: fb, fed: k < n - 2 ? fe : null, chute: ch });
  }
  reg.forEach(function (r) { r.fe = r.fed === null ? r.fea : r.fea === null ? r.fed : Math.min(r.fea, r.fed); r.prof = r.tn - r.fe; });
  return { regs: reg, tr: tr, sum: sum };
}

/* ───── 3. الجريان الحر (Manning-Strickler) ───── */
function manning(K, A, P, i) { return K * A * Math.pow(A / P, 2 / 3) * Math.sqrt(i); }
function circ(D, h) { if (h >= D) return { A: Math.PI * D * D / 4, P: Math.PI * D, B: 0 }; var th = 2 * Math.acos(1 - 2 * h / D); return { A: D * D / 8 * (th - Math.sin(th)), P: D * th / 2, B: D * Math.sin(th / 2) }; }
function pleine(D, i, K) { pos({ D: D, i: i, K: K }, ["D", "i", "K"]); var c = circ(D, D), q = manning(K, c.A, c.P, i); return { Q: q, V: q / c.A }; }
var HMAX = .9381; // الارتفاع النسبي الذي يعطي أكبر تدفق في أنبوب دائري
function ecoul(D, i, K, Q) { // ارتفاع الماء والسرعة لتدفق معلوم
  var p = pleine(D, i, K); if (!(Q > 0)) throw new Error("التدفق أكبر من صفر"); var f = function (h) { var c = circ(D, h); return manning(K, c.A, c.P, i); }, qm = f(HMAX * D);
  if (Q > qm) return { Qps: p.Q, Vps: p.V, Qmax: qm, charge: true, ratio: Q / p.Q };
  var h = bis(function (x) { return f(x) - Q; }, 1e-9 * D, HMAX * D), c = circ(D, h), V = Q / c.A;
  var h10 = bis(function (x) { return f(x) - p.Q / 10; }, 1e-9 * D, HMAX * D), v10 = p.Q / 10 / circ(D, h10).A;
  return { h: h, taux: h / D, V: V, A: c.A, Qps: p.Q, Vps: p.V, Qmax: qm, V10: v10, charge: false, ratio: Q / p.Q, Fr: c.B > 0 ? V / Math.sqrt(g * c.A / c.B) : null };
}
var DN_AS = [.2, .25, .315, .4, .5, .6, .8, 1, 1.2, 1.5, 2];
function choixDN(Q, i, K, taux, liste) { pos({ Q: Q, i: i, K: K }, ["Q", "i", "K"]); taux = taux || .8; var L = liste || DN_AS, k; for (k = 0; k < L.length; k++) { var c = circ(L[k], Math.min(taux, HMAX) * L[k]); if (manning(K, c.A, c.P, i) >= Q) return L[k]; } return null; }
function penteMin(D, K, V, taux) { var c = circ(D, taux * D); return Math.pow(V / (K * Math.pow(c.A / c.P, 2 / 3)), 2); }
function canal(o) { // قناة شبه منحرفة b, m (ميل الجوانب)، i, K ← Q أو h
  pos(o, ["i", "K"]); var b = o.b || 0, m = o.m || 0; if (b <= 0 && m <= 0) throw new Error("أدخل عرض القاع أو ميل الجوانب");
  var S = function (h) { return { A: b * h + m * h * h, P: b + 2 * h * Math.sqrt(1 + m * m), B: b + 2 * m * h }; }, q = function (h) { var s = S(h); return manning(o.K, s.A, s.P, o.i); }, h = o.h;
  if (!F(h)) { pos(o, ["Q"]); var hi = 1; while (q(hi) < o.Q && hi < 1e4) hi *= 2; h = bis(function (x) { return q(x) - o.Q; }, 1e-9, hi); } else if (!(h > 0)) throw new Error("الارتفاع أكبر من صفر");
  var s = S(h), Q = q(h), V = Q / s.A; return { h: h, Q: Q, V: V, A: s.A, P: s.P, R: s.A / s.P, Fr: V / Math.sqrt(g * s.A / s.B) };
}

/* ───── 4. الضغط وضياع الحمولة ───── */
function nu(T) { return 1.792e-6 / (1 + .0337 * T + .000221 * T * T); } // لزوجة الماء (Poiseuille)، م²/ث
function lambda(Re, rr) { if (Re < 2000) return 64 / Re; var x = .25 / Math.pow(Math.log(rr / 3.7 + 5.74 / Math.pow(Re, .9)) / Math.LN10, 2), k, y; for (k = 0; k < 60; k++) { y = 1 / Math.pow(-2 * Math.log(rr / 3.71 + 2.51 / (Re * Math.sqrt(x))) / Math.LN10, 2); if (Math.abs(y - x) < 1e-12) break; x = y; } return y; }
function pdc(o) { // Q, D, L, k(م) ← ضياع الحمولة الخطي والموضعي
  pos(o, ["Q", "D", "L"]); var A = Math.PI * o.D * o.D / 4, V = o.Q / A, n = o.nu || nu(F(o.T) ? o.T : 15), Re = V * o.D / n, l = lambda(Re, (o.k || 0) / o.D), J = l * V * V / (2 * g * o.D), lin = J * o.L, sing = (o.sing || 0) * lin + (o.zeta || 0) * V * V / (2 * g);
  return { V: V, Re: Re, lambda: l, J: J, lin: lin, sing: sing, tot: lin + sing, A: A };
}
function hazen(o) { pos(o, ["Q", "D", "L", "C"]); return 10.67 * o.L * Math.pow(o.Q / o.C, 1.852) / Math.pow(o.D, 4.8704); }
function statique(h) { return h / BAR; } // م ← bar
// h1: منسوب الماء (أو الضغط الهيدروليكي بالمتر) في البداية، z2: منسوب نقطة الوصول
function aval(o) { need(o, ["h1", "z2"]); var p = pdc(o), hp = o.h1 - p.tot, m = hp - o.z2; return Object.assign(p, { piezo: hp, m: m, bar: m / BAR, stat: (o.h1 - o.z2) / BAR }); }
function debitMax(o) { need(o, ["h1", "z2"]); pos(o, ["D", "L"]); var H = o.h1 - o.z2 - (o.pmin || 0) * BAR; if (H <= 0) return 0; return bis(function (Q) { return pdc(Object.assign({}, o, { Q: Q })).tot - H; }, 1e-9, 50 * Math.PI * o.D * o.D / 4, 120); }
// سماكات PE100 (مم) حسب EN 12201-2: SDR17 = PN10، SDR11 = PN16
var PE = { 32: [2, 3], 40: [2.4, 3.7], 50: [3, 4.6], 63: [3.8, 5.8], 75: [4.5, 6.8], 90: [5.4, 8.2], 110: [6.6, 10], 125: [7.4, 11.4], 140: [8.3, 12.7], 160: [9.5, 14.6], 180: [10.7, 16.4], 200: [11.9, 18.2], 225: [13.4, 20.5], 250: [14.8, 22.7], 280: [16.6, 25.4], 315: [18.7, 28.6], 355: [21.1, 32.2], 400: [23.7, 36.3], 450: [26.7, 40.9], 500: [29.7, 45.4], 560: [33.2, 50.8], 630: [37.4, 57.2] };
function peInt(dn, pn) { var e = PE[dn]; if (!e) throw new Error("قطر PEHD غير موجود في الجدول: " + dn); return (dn - 2 * e[pn >= 16 ? 1 : 0]) / 1000; }
// أنابيب الصرف (مم): [القطر الاسمي، الداخلي، الخارجي]. PVC CR8 حسب EN 1401 ؛ PEHD annelé DN/OD: أصغر قطر داخلي حسب EN 13476-3 ؛ الخرسانة: الاسمي = الداخلي، والسماكة تقريبية (DN/12 + 25 مم)
var CAT = {
  pvc: [[110, 3.2], [125, 3.7], [160, 4.7], [200, 5.9], [250, 7.3], [315, 9.2], [400, 11.7], [500, 14.6], [630, 18.4]].map(function (x) { return [x[0], +(x[0] - 2 * x[1]).toFixed(1), x[0]]; }),
  annele: [[160, 134], [200, 167], [250, 209], [315, 263], [400, 335], [500, 418], [630, 527], [800, 669], [1000, 837]].map(function (x) { return [x[0], x[1], x[0]]; }),
  beton: [300, 400, 500, 600, 800, 1000, 1200, 1500].map(function (d) { return [d, d, d + 2 * Math.round(d / 12 + 25)]; }),
  pe10: Object.keys(PE).map(function (d) { return [+d, +(d - 2 * PE[d][0]).toFixed(1), +d]; }),
  pe16: Object.keys(PE).map(function (d) { return [+d, +(d - 2 * PE[d][1]).toFixed(1), +d]; }),
  fonte: [[60, 77], [80, 98], [100, 118], [125, 144], [150, 170], [200, 222], [250, 274], [300, 326], [350, 378], [400, 429], [500, 532], [600, 635]].map(function (x) { return [x[0], x[0], x[1]]; })
};
function tube(mat, dn) { var r = (CAT[mat] || []).filter(function (x) { return x[0] === +dn; })[0]; if (!r) throw new Error("القطر غير موجود في هذا النوع"); return { dn: r[0], D: r[1] / 1000, od: r[2] / 1000, e: (r[2] - r[1]) / 2000 }; }
function choixPression(o) { // أصغر قطر PEHD يحترم السرعة والضغط المطلوب
  pos(o, ["Q", "L"]); need(o, ["h1", "z2"]); var pn = o.pn || 10, out = [], best = null; Object.keys(PE).map(Number).sort(function (a, b) { return a - b; }).forEach(function (dn) { var D = peInt(dn, pn), r = aval(Object.assign({}, o, { D: D })), ok = r.V <= (o.vmax || 1.5) && r.bar >= (o.pmin || 0); if (ok && !best) best = dn; out.push({ dn: dn, D: D, V: r.V, dh: r.tot, bar: r.bar, ok: ok }); });
  var i = out.findIndex(function (x) { return x.dn === best; }); return { best: best, table: best ? out.slice(Math.max(0, i - 2), i + 3) : out.slice(-4), stat: (o.h1 - o.z2) / BAR };
}

/* ───── 5. المضخة والضربة المائية ───── */
function pompe(o) { // Q, hg (فرق المنسوب), D, L, k, sing, pres(bar عند الوصول), eta (0-1)
  need(o, ["hg"]); pos(o, ["Q", "eta"]); if (o.eta > 1) throw new Error("المردود بين 0 و1"); var p = pdc(o), H = o.hg + p.tot + (o.pres || 0) * BAR, Ph = RHO * g * o.Q * H, Pa = Ph / o.eta, h = o.heures || 0;
  return Object.assign(p, { hmt: H, ph: Ph / 1000, pa: Pa / 1000, cv: Pa / 735.499, kwh: Pa / 1000 * h, m3j: o.Q * 3600 * h, bresse: 1.5 * Math.sqrt(o.Q), bonnin: Math.sqrt(o.Q) });
}
function npsh(o) { need(o, ["ha", "dha"]); var T = F(o.T) ? o.T : 20, pa = 101325 * Math.pow(1 - 2.25577e-5 * (o.alt || 0), 5.25588), pv = 610.94 * Math.exp(17.625 * T / (T + 243.04)); return { patm: pa / (RHO * g), pv: pv / (RHO * g), dispo: (pa - pv) / (RHO * g) - o.ha - o.dha }; }
var KAL = { acier: .5, fonte: 1, beton: 5, pvc: 33, pehd: 111 }; // K = 10^10/E: فولاذ 0,5، زهر 1، PVC 33 (Allievi)، PEHD بمعامل مرونة 900 MPa
function belier(o) { // D داخلي، e سماكة (نفس الوحدة)، K، V، L، tf (زمن الإغلاق ث)، stat (م)
  pos(o, ["D", "e", "V", "L"]); need(o, ["K"]); var a = 9900 / Math.sqrt(48.3 + o.K * o.D / o.e), tr = 2 * o.L / a, tf = o.tf || 0, brut = tf <= tr, dh = brut ? a * o.V / g : 2 * o.L * o.V / (g * tf), st = o.stat || 0;
  return { a: a, tr: tr, brusque: brut, dh: dh, dbar: dh / BAR, max: (st + dh) / BAR, min: (st - dh) / BAR, tfmin: tr };
}

/* ───── 6. الخزان والحوض ───── */
function reservoir(o) { // S مساحة م²، h1←h2، d قطر الفتحة، mu ؛ Q تدفق
  pos(o, ["S", "h1"]); var r = { V: o.S * o.h1 }, h2 = o.h2 || 0; if (h2 > o.h1) throw new Error("الارتفاع النهائي أكبر من الابتدائي");
  if (F(o.d) && o.d > 0) { var s = Math.PI * o.d * o.d / 4, mu = o.mu || .6; r.q0 = mu * s * Math.sqrt(2 * g * o.h1); r.tv = 2 * o.S / (mu * s * Math.sqrt(2 * g)) * (Math.sqrt(o.h1) - Math.sqrt(h2)); }
  if (F(o.Q) && o.Q > 0) r.tr = r.V / o.Q; if (F(o.Qj) && o.Qj > 0) r.auto = r.V / o.Qj * 24; return r;
}
function decant(o) { pos(o, ["Q", "L", "l", "h"]); var V = o.L * o.l * o.h; return { V: V, S: o.L * o.l, ts: V / o.Q, vs: o.Q / (o.L * o.l), vh: o.Q / (o.l * o.h) }; }
function flottaison(o) { // خزان فارغ في ماء جوفي: وزن خرسانة m³، أبعاد خارجية، ارتفاع الماء فوق أسفل القاع، وزن تراب فوقه
  pos(o, ["vb", "S"]); need(o, ["hw"]); var P = o.vb * (o.gb || 25) + (o.sol || 0), U = o.S * Math.max(0, o.hw) * g; return { P: P, U: U, fs: U > 0 ? P / U : Infinity, manque: Math.max(0, (o.fs || 1.1) * U - P) };
}

/* ───── 7. تدفقات الصرف ───── */
function usees(o) { pos(o, ["pop", "dot"]); var kr = F(o.rejet) ? o.rejet : .8, qm = o.pop * o.dot * kr / 86400, cp = qm < 2.8 ? 3 : 1.5 + 2.5 / Math.sqrt(qm); return { qm: qm, cp: cp, qp: qm * cp, m3j: qm * 86.4 }; } // ل/ث
function pluie(o) { pos(o, ["C", "i", "A"]); if (o.C > 1) throw new Error("معامل السيلان بين 0 و1"); var q = o.C * o.i * o.A / 360; return { q: q, ls: q * 1000 }; } // i مم/سا، A هكتار
function kirpich(L, i) { pos({ L: L, i: i }, ["L", "i"]); return .0195 * Math.pow(L, .77) * Math.pow(i, -.385); }

/* ───── 8. فحص أولي لجدار خرسانة (ELS، مقطع متشقق، n = 15) ───── */
function elsSection(M, As, d) { // M kN.م/م، As سم²/م، d سم، b = 100 سم
  var n = 15, a = 50, b = n * As, c = -n * As * d, y = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a), I = 100 * y * y * y / 3 + n * As * (d - y) * (d - y), m = M * 1e5; // 1 kN.م = 1e5 N.سم ؛ N/سم² ÷ 100 = MPa
  return { y: y, ss: n * m * (d - y) / I / 100, sb: m * y / I / 100 };
}
function aire(d, t) { return Math.PI * d * d / 400 * 100 / t; } // Ø مم كل t سم ← سم²/م
function mur(o) { // H ارتفاع الماء/التراب (م)، e سم، enr سم، Ø/تباعد عمودي وأفقي، L أكبر ضلع داخلي (م)، type: eau|terre، nap: 1 (وسط الجدار) أو 2
  pos(o, ["H", "e", "dv", "tv", "dh", "th", "L"]); var fe = o.fe || 400, fc = o.fc || 25, ft = .6 + .06 * fc, eta = 1.6, sl = Math.min(.5 * fe, 90 * Math.sqrt(eta * ft)), bl = .6 * fc, c = F(o.enr) ? o.enr : 3;
  var K0 = .5, gs = 18, q = o.q || 0, p, Mv; if (o.type === "terre") { p = K0 * (gs * o.H + q); Mv = K0 * (gs * Math.pow(o.H, 3) / 6 + q * o.H * o.H / 2); } else { p = g * o.H; Mv = g * Math.pow(o.H, 3) / 6; }
  var Mh = p * o.L * o.L / 12, un = +o.nap === 1, dV = un ? o.e / 2 : o.e - c - o.dv / 20, dH = un ? o.e / 2 : o.e - c - o.dv / 10 - o.dh / 20; if (dH <= 0) throw new Error("السماكة أصغر من التغطية والأسياخ");
  var f = function (M, As, d) { var s = elsSection(M, As, d); return { M: M, As: As, d: d, ss: s.ss, sb: s.sb, ok: s.ss <= sl && s.sb <= bl, req: bis(function (a) { return elsSection(M, a, d).ss - sl; }, 1e-4, 2000, 80) }; };
  var V = f(Mv, aire(o.dv, o.tv), dV), Hh = f(Mh, aire(o.dh, o.th), dH); return { p: p, sl: sl, bl: bl, v: V, h: Hh, amin: .23 * ft / fe * 100 * dV };
}
function cerce(o) { pos(o, ["H", "R", "d", "t"]); var fe = o.fe || 400, ft = .6 + .06 * (o.fc || 25), sl = Math.min(.5 * fe, 90 * Math.sqrt(1.6 * ft)), T = g * o.H * o.R, As = aire(o.d, o.t) * (o.nap || 1); return { T: T, As: As, req: T * 10 / sl, ss: T * 10 / As, sl: sl, ok: T * 10 / As <= sl }; }

/* ───── 9. التحويلات ───── */
var U = { pression: { bar: 1e5, "mCE": RHO * g, kPa: 1e3, MPa: 1e6, PSI: 6894.757, "kg/cm²": 98066.5, atm: 101325 }, debit: { "l/s": 1e-3, "m³/h": 1 / 3600, "m³/s": 1, "m³/j": 1 / 86400, "l/min": 1e-3 / 60 }, longueur: { m: 1, cm: .01, mm: .001, km: 1000, pouce: .0254, pied: .3048 }, volume: { "m³": 1, l: .001 }, surface: { "m²": 1, ha: 1e4, "km²": 1e6 }, puissance: { kW: 1000, W: 1, CV: 735.499, HP: 745.7 } };
function conv(v, a, b) { for (var k in U) if (U[k][a] && U[k][b]) return v * U[k][a] / U[k][b]; throw new Error("وحدتان مختلفتان في النوع: " + a + " و" + b); }

/* ───── 10. القياس من صورة: مستطيل مرجعي معلوم ← مسافات في نفس المستوي ───── */
function homog(src, dst) { // 4 نقاط ← مصفوفة 3×3 (h33 = 1)
  var M = [], i, j, k; for (i = 0; i < 4; i++) { var x = src[i][0], y = src[i][1], X = dst[i][0], Y = dst[i][1]; M.push([x, y, 1, 0, 0, 0, -X * x, -X * y, X], [0, 0, 0, x, y, 1, -Y * x, -Y * y, Y]); }
  for (i = 0; i < 8; i++) { var p = i; for (j = i + 1; j < 8; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; if (Math.abs(M[p][i]) < 1e-12) throw new Error("النقاط الأربع غير صالحة: لا تضعها على خط واحد"); k = M[i]; M[i] = M[p]; M[p] = k; for (j = 0; j < 8; j++) if (j !== i) { var f = M[j][i] / M[i][i]; for (k = i; k < 9; k++) M[j][k] -= f * M[i][k]; } }
  var h = M.map(function (r, i) { return r[8] / r[i]; }); h.push(1); return h;
}
function proj(h, p) { var w = h[6] * p[0] + h[7] * p[1] + h[8]; return [(h[0] * p[0] + h[1] * p[1] + h[2]) / w, (h[3] * p[0] + h[4] * p[1] + h[5]) / w]; }
function ordre(P) { var c = P.reduce(function (a, p) { return [a[0] + p[0] / 4, a[1] + p[1] / 4]; }, [0, 0]); var s = P.slice().sort(function (a, b) { return Math.atan2(a[1] - c[1], a[0] - c[0]) - Math.atan2(b[1] - c[1], b[0] - c[0]); }), k = 0, m = 1e18; s.forEach(function (p, i) { if (p[0] + p[1] < m) { m = p[0] + p[1]; k = i; } }); return s.slice(k).concat(s.slice(0, k)); }
function photo(coins, w, h) { var o = ordre(coins), H = homog(o, [[0, 0], [w, 0], [w, h], [0, h]]); return function (a, b) { var p = proj(H, a), q = proj(H, b); return Math.sqrt(Math.pow(p[0] - q[0], 2) + Math.pow(p[1] - q[1], 2)); }; }

var TK = { g: g, BAR: BAR, pente: pente, cotes: cotes, mire: mire, nivellement: nivellement, largeurTranchee: largeurTranchee, profil: profil, circ: circ, pleine: pleine, ecoul: ecoul, choixDN: choixDN, DN_AS: DN_AS, penteMin: penteMin, canal: canal, nu: nu, lambda: lambda, pdc: pdc, hazen: hazen, statique: statique, aval: aval, debitMax: debitMax, PE: PE, peInt: peInt, CAT: CAT, tube: tube, choixPression: choixPression, pompe: pompe, npsh: npsh, KAL: KAL, belier: belier, reservoir: reservoir, decant: decant, flottaison: flottaison, usees: usees, pluie: pluie, kirpich: kirpich, elsSection: elsSection, aire: aire, mur: mur, cerce: cerce, U: U, conv: conv, homog: homog, proj: proj, photo: photo };
root.TK = TK; if (typeof module !== "undefined" && module.exports) module.exports = TK;
})(typeof window !== "undefined" ? window : globalThis);
