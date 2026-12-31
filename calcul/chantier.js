/* EGTPH — من الحساب إلى الورشة: مقاومة المشعب، ورقة الحدّاد، طلبية الحديد إلى «أوامر الشراء»، والتكلفة.
   الأرقام كلها من tech-core.js (TK.regardR, TK.devis, TK.terrasse) ومن نتائج الصفحة (RES). */
(function () {
"use strict";
var L = function (a) { return CUR_LANG === "fr" ? a[1] : a[0]; }, el = function (i) { return document.getElementById(i); }, C = function () { return window.CALC; };
var nf = function (x, d) { return C().nf(x, d); }, num = function (i) { var v = C().num((el(i) || {}).value); return typeof v === "number" && isFinite(v) ? v : null; };
var titre = function (s) { return LANG[CUR_LANG][({ poteau: "pot" }[s] || s) + "_title"] || tr(RES[s].data.label); }, fx = function (x, k) { return (Math.round(x * Math.pow(10, k) + 1e-6) / Math.pow(10, k)).toFixed(k).replace(".", ","); };
var bd = function (x) { return '<bdi dir="ltr">' + x + "</bdi>"; };

var qte = function (x) { return fx(x, 3).replace(/(,\d\d)0$/, "$1"); }, UM = function () { return L([" م", " m"]); }; // الكمية كما حُسبت، حتى يعطي ضربها في السعر نفس المبلغ

/* ───── 1. مقاومة المشعب ───── */
function lire() {
  var cv = gc("reg-cov") || "tampon", y = S.layers.reg || {}, o = regOff();
  return { L: gv("reg-L") / 100, l: gv("reg-l") / 100, H: gv("reg-H") / 100, e: gv("reg-e"), ef: gv("reg-ef"), ed: cv === "open" ? 0 : gv("reg-ed"), c: S.cover / 10, nap: y.mur || 1, napr: y.rad || y.mur || 1,
    dv: gi("reg-mvd"), tv: gv("reg-mvs"), dh: gi("reg-mhd"), th: gv("reg-mhs"), rxd: gi("reg-rxd"), rxs: gv("reg-rxs"), ryd: gi("reg-ryd"), rys: gv("reg-rys"), dd: gi("reg-dd"), ds: gv("reg-ds"), ddr: gi("reg-ddr"), dsr: gv("reg-dsr"),
    cov: cv, op: tampOpen(gc("reg-ttype")).w, opA: tampOpen(gc("reg-ttype")).area / 1e4, ox: o.x, oy: o.y, sol: gc("rf-sol"), tr: gc("rf-tr"), zw: num("rf-zw"), fc: gi("rf-fc"), fe: gi("rf-fe"), ret: S.corner };
}
var ETAT = { ok: ["كافٍ", "suffisant"], w: ["يتحمل، لكن قد يتشقق", "résiste, mais risque de fissures"], e: ["ناقص", "insuffisant"] }, ORD = { ok: 0, w: 1, e: 2 };
function pire(a) { return a.reduce(function (x, y) { return ORD[y] > ORD[x] ? y : x; }, "ok"); }
function besoin(q) { var a = q.reqU, b = q.reqS; return a == null || b == null ? null : Math.max(a, b); }
function phrase(nom, q, u) { var b = besoin(q); return [q.st, L(nom) + L([": ", " : "]) + L(ETAT[q.st]) + ". " + L(["الموجود ", "En place "]) + nf(q.As, 2) + " " + u + (b == null ? L(["، والمقطع نفسه صغير: زد السمك.", ", section trop mince : épaissir."]) : L(["، واللازم ", ", nécessaire "]) + nf(b, 2) + " " + u + ".")]; }
function bilan(o) { // كل البنود: [الحالة، الجملة] + الاقتراح
  var r = TK.regardR(o), c = [], U = "cm²/m", qa = num("rf-q"), sg = [], h, D;
  c.push(phrase(["الحديد الأفقي للجدران", "Acier horizontal des murs"], r.murs.h, U)); c.push(phrase(["الحديد العمودي للجدران", "Acier vertical des murs"], r.murs.v, U));
  var amin = Math.min(r.murs.h.As / r.amin.h, r.murs.v.As / r.amin.v); if (amin < 1) c.push(["w", L(["حديد الجدران أقل من الأدنى الذي يمنع الكسر المفاجئ.", "Acier des murs sous le minimum de non-fragilité."])]);
  if (r.angle === "e") c.push(["e", L(["زوايا الجدران بلا رجوع: الحديد الأفقي لا يعمل في الزاوية. اختر رجوعاً 50Ø في الإعدادات.", "Angles sans retour : l'acier horizontal n'y travaille pas. Choisir un retour 50Ø dans les réglages."])]);
  else if (r.angle === "w") c.push(["i", L(["رجوع الزاوية 15Ø قصير. الأفضل 50Ø، لأن أكبر جهد في الزاوية.", "Retour d'angle 15Ø court ; 50Ø préférable, l'effort maximal est dans l'angle."])]);
  var dal = null;
  if (o.cov !== "open") {
    if (r.dalle.length) { dal = r.dalle.reduce(function (a, b) { return ORD[b.st] > ORD[a.st] || b.st === a.st && b.ss / b.sl > a.ss / a.sl ? b : a; }); c.push(phrase(["بلاطة الغطاء تحت العجلة", "Dalle de couverture sous la roue"], dal, o.cov === "tampon" ? L(["cm² في الشريط الأضعف", "cm² (bande la plus faible)"]) : U)); }
    else c.push(["ok", L(["بلاطة الغطاء: الفتحة تصل إلى الجدران، والحمل ينزل عليها مباشرة.", "Dalle : l'ouverture arrive au droit des murs, charge transmise directement."])]);
  }
  var rs = pire([r.rad.x.st, r.rad.y.st]); c.push(phrase(["حديد القاعدة", "Acier du radier"], r.rad.x.As / (besoin(r.rad.x) || 1e9) < r.rad.y.As / (besoin(r.rad.y) || 1e9) ? r.rad.x : r.rad.y, U));
  if (!r.rad.betOk) c.push(["w", L(["وسط القاعدة: شبكة واحدة في الأسفل لا تكفي. ضع شبكتين أو زد سمك القاعدة.", "Milieu du radier : une nappe basse ne suffit pas. Mettre 2 nappes ou épaissir."])]);
  var bar = r.rad.sol / 100; if (qa > 0) c.push([bar <= qa ? "ok" : "e", L(["الضغط على الأرض ", "Pression sur le sol "]) + nf(bar, 2) + " bar " + (bar <= qa ? "≤ " : "> ") + nf(qa, 2) + (bar <= qa ? "" : L([". وسّع القاعدة أو حسّن الأرض.", ". Élargir le radier ou améliorer le sol."]))]);
  if (r.rad.hw > 0) c.push([r.rad.fl.fs >= 1.1 ? "ok" : "e", r.rad.fl.fs >= 1.1 ? L(["لا يطفو وهو فارغ: وزنه أكبر من دفع الماء بـ ", "Pas de soulèvement à vide : poids / poussée = "]) + nf(r.rad.fl.fs, 2) + L([" مرة", ""]) : L(["قد يرفعه الماء وهو فارغ: ينقصه ", "Risque de soulèvement à vide : il manque "]) + nf(r.rad.fl.manque, 1) + " kN" + L([" من الوزن. زد سمك القاعدة.", ". Épaissir le radier."])]);
  var st = pire(c.map(function (x) { return x[0] === "i" ? "ok" : x[0]; })), wm = pire([r.murs.h.st, r.murs.v.st]), ap = null;
  if (wm !== "ok") { h = TK.conseil(o); if (h) { ap = ap || {}; if (h.dh !== o.dh) ap["reg-mhd"] = h.dh; if (h.dv !== o.dv) ap["reg-mvd"] = h.dv; if (h.nap !== o.nap) ap.nap = h.nap; if (h.e !== o.e) ap["reg-e"] = h.e; sg.push(L(["الجدران: ", "Murs : "]) + [h.e !== o.e ? L(["السمك ", "épaisseur "]) + h.e + " cm" : "", h.nap !== o.nap ? L(["شبكتان", "2 nappes"]) : "", L(["أفقي ", "horizontal "]) + "Ø" + h.dh, L(["عمودي ", "vertical "]) + "Ø" + h.dv].filter(Boolean).join(L(["، ", ", "]))); } }
  if (dal && dal.st !== "ok") { D = TK.conseilDalle(o); if (D) { ap = ap || {}; if (D.dd !== o.dd) ap["reg-dd"] = D.dd; if (D.ddr !== o.ddr) ap["reg-ddr"] = D.ddr; if (D.ed !== o.ed) ap["reg-ed"] = D.ed; sg.push(L(["البلاطة: ", "Dalle : "]) + [D.ed !== o.ed ? L(["السمك ", "épaisseur "]) + D.ed + " cm" : "", L(["رئيسي ", "principal "]) + "Ø" + D.dd, L(["توزيع ", "répartition "]) + "Ø" + D.ddr].filter(Boolean).join(L(["، ", ", "]))); } }
  return { r: r, c: c, st: st, sg: sg, ap: ap, hmax: TK.profMax(o), wm: wm };
}
var VER = { ok: ["الحديد كافٍ مبدئياً", "Ferraillage suffisant a priori"], w: ["يتحمل، لكن فيه ما يُحسَّن", "Résiste, avec des points à améliorer"], e: ["ناقص: لا تنفذ هكذا", "Insuffisant : ne pas exécuter ainsi"] }, AP = null;
function diagramme(o, r) { // مقطع الجدار مع مخطط الضغط، بالمقياس
  var W = 420, H = 250, y0 = 34, hb = (o.ed ? o.ed / 100 : 0) + o.H, tot = hb + o.ef / 100, k = 186 / tot, Y = function (z) { return y0 + z * k; }, xw = 292, ew = Math.max(9, Math.min(26, o.e / 100 * k)), P = [], Q = [], i, pm = 0;
  for (i = 0; i <= 40; i++) { var z = hb * i / 40, p = TK.pression(o, z); P.push([z, p[0]]); Q.push([z, p[0] + p[1]]); pm = Math.max(pm, p[0] + p[1]); }
  var sx = 175 / pm, X = function (p) { return xw - 6 - p * sx; }, poly = function (a) { return "M" + (xw - 6) + " " + Y(0).toFixed(1) + a.map(function (q) { return "L" + X(q[1]).toFixed(1) + " " + Y(q[0]).toFixed(1); }).join("") + "L" + (xw - 6) + " " + Y(hb).toFixed(1) + "Z"; }, T = function (x, y, s, a, w) { return '<text x="' + x + '" y="' + y + '" font-size="13" text-anchor="' + (a || "middle") + '"' + (w ? ' font-weight="600"' : "") + ' fill="#151515">' + s + "</text>"; };
  var bot = TK.pression(o, hb), s = '<defs><pattern id="rfh" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="#8a8a86" stroke-width="1.500"/></pattern></defs>';
  s += '<path d="M20 ' + Y(0) + "H" + (W - 14) + '" stroke="#6b5636" stroke-width="2"/>' + '<path d="' + poly(Q) + '" fill="#e9e2d3" stroke="#6b5636" stroke-width="1.200" stroke-dasharray="5 3"/>' + '<path d="' + poly(P) + '" fill="#cdbb95" stroke="#6b5636" stroke-width="1.500"/>';
  if (o.zw != null && o.zw < hb) s += '<path d="M20 ' + Y(Math.max(0, o.zw)).toFixed(1) + "H" + (xw - 6) + '" stroke="#2f7fc1" stroke-width="2" stroke-dasharray="9 4"/>' + T(24, (Y(Math.max(0, o.zw)) - 6).toFixed(1), L(["الماء", "Nappe"]), "start");
  s += '<rect x="' + xw + '" y="' + Y(o.ed / 100 || 0).toFixed(1) + '" width="' + ew.toFixed(1) + '" height="' + (o.H * k).toFixed(1) + '" fill="url(#rfh)" stroke="#111" stroke-width="1.500"/><rect x="' + xw + '" y="' + Y(hb).toFixed(1) + '" width="' + (W - 14 - xw) + '" height="' + (o.ef / 100 * k).toFixed(1) + '" fill="url(#rfh)" stroke="#111" stroke-width="1.500"/>' + (o.ed ? '<rect x="' + xw + '" y="' + Y(0) + '" width="' + (W - 60 - xw) + '" height="' + (o.ed / 100 * k).toFixed(1) + '" fill="url(#rfh)" stroke="#111" stroke-width="1.500"/>' : "");
  s += T(X(bot[0] + bot[1]).toFixed(1), (Y(hb) + 17).toFixed(1), nf(bot[0] + bot[1], 1) + " kN/m²", "middle", 1) + T(xw + ew + 12, Y(hb * .55).toFixed(1), nf(hb, 2) + " m", "start") + T(20, 20, L(["الضغط على الجدار", "Pression sur le mur"]), "start", 1);
  return '<svg class="tsvg" viewBox="0 0 ' + W + " " + H + '" role="img" direction="ltr">' + s + '</svg><p class="sub">' + L(["الغامق: التراب والماء. الفاتح: وزن الشاحنة.", "Foncé : terre et eau. Clair : camion."]) + "</p>";
}
function force() { // يُستدعى بعد كل حساب للمشعب وكل تغيير في هذه الصفحة
  var out = el("rf-o"); if (!out) return null; var o = lire(), b; el("rf-svg").innerHTML = "";
  try { b = bilan(o); } catch (e) { out.innerHTML = '<div class="card">' + C().chks([["e", e.message]]) + "</div>"; return null; }
  AP = b.ap; var h = b.hmax, hd = b.wm === "ok" ? L(["حديد الجدران هذا يكفي حتى ارتفاع داخلي ", "Ce ferraillage des murs convient jusqu'à une hauteur intérieure de "]) + (h >= 10 ? L(["أكثر من 10 م", "plus de 10 m"]) : nf(h, 2) + UM()) : h > 0 ? L(["حديد الجدران هذا يكفي فقط حتى ارتفاع داخلي ", "Ce ferraillage des murs ne convient que jusqu'à "]) + nf(h, 2) + UM() : L(["حديد الجدران هذا لا يكفي لهذا العرض حتى في عمق قليل.", "Ce ferraillage des murs ne convient pas à cette largeur, même à faible profondeur."]);
  var q = b.r.murs, row = function (n, x) { return [L(n), nf(x.Mu, 1), nf(x.MR, 1), nf(x.ss, 0), nf(x.sl, 0)]; }, rows = [row(["الجدار، أفقي", "Mur horizontal"], q.h), row(["الجدار، عمودي", "Mur vertical"], q.v)].concat(b.r.dalle.map(function (d) { return row(["البلاطة، اتجاه " + d.sens, "Dalle sens " + d.sens], d); }), [row(["القاعدة L", "Radier L"], b.r.rad.x), row(["القاعدة l", "Radier l"], b.r.rad.y)]).filter(function (x, i, a) { return !i || x.join() !== a[i - 1].join(); });
  out.innerHTML = '<div class="card"><div class="ct rfv rfv-' + b.st + '">' + L(VER[b.st]) + "</div>" + C().chks(b.c.concat([["i", hd]])) + (b.sg.length ? '<div class="gbox"><b>' + L(["اقتراح بنفس التباعد الذي كتبته", "Proposition, sans changer vos espacements"]) + "</b><br>" + b.sg.map(function (x) { return esc(x).replace(/Ø\d+|\d+ cm/g, bd("$&")); }).join("<br>") + '<div class="bbar"><button type="button" class="btn bs" onclick="CHANTIER.applique()">' + L(["ضعه في الإدخال", "Reporter dans la saisie"]) + "</button></div></div>" : "") +
    '<details class="fml"><summary>' + L(["الأرقام المستعملة", "Valeurs et règles"]) + '</summary><div class="tw"><table class="rt"><thead><tr><th></th><th>' + L(["العزم kN.m", "Mu kN.m"]) + "</th><th>" + L(["المقاوم", "Mr"]) + "</th><th>σs MPa</th><th>" + L(["الحد", "Limite"]) + "</th></tr></thead><tbody>" + rows.map(function (r) { return "<tr>" + r.map(function (c, i) { return i ? "<td>" + bd(c) + "</td>" : '<td style="text-align:start">' + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" +
    ["CBA 93 : ELU 1,35 G + 1,6 Q ; ELS G + 1,2 Q ; n = 15", L(["الجدران: تشقق ضار جداً", "Murs : fissuration très préjudiciable"]) + ", σs ≤ min(fe/2 ; 90√(1,6·ft28))", L(["البلاطة: تشقق ضار", "Dalle : fissuration préjudiciable"]) + ", σs ≤ min(2fe/3 ; 110√(1,6·ft28))", "RCPR : Bc 60 kN 25×25 cm, Br 100 kN, δ = 1 + 0,4/(1+0,2L) + 0,6/(1+4G/S)", L(["ضغط التراب", "Poussée au repos"]) + " K0 = " + nf({ sable: .43, terre: .5, argile: .66 }[o.sol], 2) + L(["، والحمل فوق الردم 10 kN/m² على الأقل", ", surcharge ≥ 10 kN/m²"])].map(function (x) { return "<div>" + esc(x) + "</div>"; }).join("") + "</details>" +
    '<p class="sub">' + L(["فحص أولي محافظ: لا يحسب الزلزال ولا الهبوط، ولا ينقص الحديد. مكتب الدراسات هو من يقرر.", "Contrôle préliminaire prudent, hors séisme et tassements. Le bureau d'études décide."]) + "</p></div>";
  el("rf-svg").innerHTML = diagramme(o, b.r); virg(out); virg("rf-svg"); return b;
}
function resume() { // سطر في أعلى نتائج المشعب
  var b; try { b = bilan(lire()); } catch (e) { return ""; }
  return '<div class="card"><div class="ct">' + L(["المقاومة", "Résistance"]) + "</div>" + C().chks([[b.st, L(VER[b.st])]]) + '<div class="bbar"><button type="button" class="btn bs" onclick="ACIER.va(\'reg\',\'force\')">' + L(["التفاصيل", "Détails"]) + "</button></div></div>";
}
function applique() { if (!AP) return; var a = AP; Object.keys(a).forEach(function (k) { if (k === "nap") { S.layers.reg = Object.assign({}, S.layers.reg, { mur: a.nap }); } else { var x = el(k); if (x) x.value = a[k]; } }); syncToggles(); ACIER.direct("reg"); force(); autoSave(); showToast(L(["وُضع الاقتراح في الإدخال، والكميات تغيرت معه", "Proposition reportée, quantités mises à jour"])); }

/* ───── 2. ورقة الحدّاد ───── */
var FS = null;
function feuille(sec) { if (!RES[sec]) return; FS = { sec: sec, n: (FS && FS.sec === sec && FS.n) || 1 }; var d = el("feuille"); if (!d) { d = document.createElement("div"); d.id = "feuille"; document.body.appendChild(d); } document.body.classList.add("pf"); dessine(); scrollTo(0, 0); }
function dims(sec) { var t = function (x) { return String(x).replace(".", ","); }, i = document.querySelectorAll("#" + sec + "-inp .card:first-child .fg"), o = []; [].forEach.call(i, function (f) { var x = f.querySelector("input[type=number]"), l = f.querySelector(".fl"); if (!x || !l || /-(ds|dsr|ox|oy|ms|rs)$/.test(x.id)) return; if (isHid(x, el(sec + "-inp"))) return; var c = l.cloneNode(true); c.querySelectorAll(".rep,.reps").forEach(function (r) { r.remove(); }); if (o.length < 7) o.push(esc(c.textContent.trim()) + ": <b>" + bd(t(x.value)) + "</b>"); }); return o; }
function tronc(len) { var o = [], r = +len; while (r > S.barLen + 1e-6) { o.push(S.barLen); r -= S.barLen; } o.push(r); return o; } // قطعة أطول من السيخ: أسياخ كاملة + الباقي، والتراكب داخل الطول
function liste(sec, n) { // أسطر الورقة: الأعداد مضروبة في عدد الهياكل. القطع = نفس قطع مخطط القص
  var rows = RES[sec].data.rows.map(function (r) { return { key: r.key, code: ACIER.code(r.key), d: r.d, nb: r.nb * n, len: r.len, parts: r.parts ? r.parts.map(function (p) { return { len: p.len, qty: p.qty * n }; }) : null, kg: r.kg * n, elem: r.elem, r: r }; }), byD = {};
  rows.forEach(function (x) { (byD[x.d] = byD[x.d] || []).push(x); });
  var cut = Object.keys(byD).map(Number).sort(function (a, b) { return a - b; }).map(function (d) {
    var P = [], rep = {}; byD[d].forEach(function (x) { (x.parts || [{ len: x.len, qty: x.nb }]).forEach(function (p) { P.push(p); tronc(p.len).forEach(function (l) { var k = l.toFixed(3); (rep[k] = rep[k] || []).indexOf(x.code) < 0 && rep[k].push(x.code); }); }); });
    var o = optimCut(P, S.barLen), G = {}; o.bars.forEach(function (b) { var k = b.cuts.map(function (c) { return c.toFixed(3); }).join("+"); (G[k] = G[k] || { n: 0, b: b }).n++; });
    return { d: d, bars: o.total, waste: o.waste, kg: o.total * S.barLen * RW[d], q: o.total / getBar(d), net: o.totLen * RW[d], g: Object.keys(G).map(function (k) { return G[k]; }), rep: rep };
  });
  return { rows: rows, cut: cut };
}
function dessine() {
  var s = FS.sec, n = FS.n, D = RES[s].data, A = liste(s, n), v = fx, nm = el("proj-name").value.trim(), T = titre(s);
  var bout = '<div class="fbar"><label>' + L(["عدد الهياكل", "Nombre d'ouvrages"]) + ' <input class="fi" id="fn" type="text" inputmode="numeric" value="' + n + '"></label><button type="button" class="btn bp" onclick="window.print()">' + L(["طباعة", "Imprimer"]) + '</button><button type="button" class="btn bs" onclick="CHANTIER.commande(\'feuille\')">' + L(["إلى أوامر الشراء", "Vers bon de commande"]) + '</button><button type="button" class="btn bs" onclick="CHANTIER.ferme()">' + L(["رجوع", "Retour"]) + "</button></div>";
  var h = '<div class="fh"><div><b class="ft">' + L(["ورقة الحدّاد", "Fiche de façonnage"]) + "</b><div>" + esc(T) + (nm ? "، " + esc(nm) : "") + '</div></div><div class="fr">EGTPH<br>' + bd(jourLocal().split("-").reverse().join("/")) + "</div></div>" +
    '<div class="fd">' + dims(s).concat([L(["العدد", "Nombre"]) + ": <b>" + bd(n) + "</b>", L(["التغطية", "Enrobage"]) + ": <b>" + bd(v(S.cover / 10, S.cover % 10 ? 1 : 0)) + " " + L(["سم", "cm"]) + "</b>", L(["الخرسانة", "Béton"]) + ": <b>" + bd(v(D.conc * n, 3)) + " " + L(["م³", "m³"]) + "</b>"]).map(function (x) { return "<span>" + x + "</span>"; }).join("") + "</div>";
  h += '<div class="fg2">' + A.rows.map(function (x) {
    var r = x.r, two = r.parts && r.sh2, one = function (sh, nb, len) { return '<div class="fb">' + ACIER.forme(sh) + "<div><b>" + bd("Ø" + x.d) + "</b><br><b>" + bd(nb) + "</b> " + L(["قطعة", "pièces"]) + "<br>" + (x.key === "rad.q" ? "≈ " : "") + "<b>" + bd(v(len * 100, 0)) + "</b> " + L(["سم", "cm"]) + (len > S.barLen + 1e-6 ? "<br>" + L(["من ", "en "]) + bd(tronc(len).map(function (l) { return v(l * 100, 0); }).join(" + ")) : "") + "</div></div>"; };
    return '<div class="fc"><div class="fl1"><b class="fk">' + x.code + "</b> " + esc(tr(x.elem)) + "</div>" + (two ? one(r.sh, x.parts[0].qty, x.parts[0].len) + one(r.sh2, x.parts[1].qty, x.parts[1].len) : one(r.sh || ["R", 0, r.len * 100, 0], x.nb, x.len)) + "</div>";
  }).join("") + "</div>";
  h += '<div class="fcut"><b>' + L(["التقطيع من أسياخ ", "Débit dans des barres de "]) + bd(v(S.barLen, S.barLen % 1 ? 1 : 0)) + L([" م (الأطوال بالمتر)", " m (longueurs en m)"]) + "</b>" + A.cut.map(function (c) {
    return '<div class="fz"><b>' + bd("Ø" + c.d) + "</b> — <b>" + bd(c.bars) + "</b> " + L(["سيخ", "barres"]) + "، " + bd(v(c.kg, 1)) + " " + L(["كغ", "kg"]) + "، " + bd(v(c.q, 2)) + " " + t("res_quintal") + '<div class="fgr" dir="ltr">' + c.g.slice(0, 14).map(function (g) {
      var q = []; g.b.cuts.forEach(function (x) { var k = x.toFixed(3), l = q[q.length - 1]; if (l && l.k === k) l.n++; else q.push({ k: k, n: 1, x: x }); });
      return "<span><b>" + g.n + " ×</b> [" + q.map(function (l) { return (l.n > 1 ? l.n + "×" : "") + v(l.x, 2) + (c.rep[l.k] ? "<i>" + c.rep[l.k].slice(0, 3).join("/") + "</i>" : ""); }).join(" + ") + "]</span>";
    }).join("") + (c.g.length > 14 ? "<span>+ " + c.g.slice(14).reduce(function (a, g) { return a + g.n; }, 0) + " …</span>" : "") + "</div></div>";
  }).join("") + "</div>" + '<div class="fft">' + L(["طول الخطاف محسوب قبل الثني. القياسات من المخطط المعتمد هي المرجع.", "Longueurs développées avant pliage. Les plans approuvés font foi."]) + "</div>";
  el("feuille").innerHTML = bout + '<div class="fp">' + h + "</div>";
  el("fn").addEventListener("change", function () { var k = Math.round(C().num(this.value)); FS.n = k > 0 && k < 1000 ? k : 1; dessine(); });
}
function ferme() { document.body.classList.remove("pf"); }

/* ───── 3. طلبية الحديد إلى «أوامر الشراء» ───── */
function lignes(cut) { return cut.filter(function (c) { return c.bars > 0; }).map(function (c) { return { des: "Rond à béton HA Ø" + c.d + ", barres de " + S.barLen.toString().replace(".", ",") + " m (" + c.bars + (c.bars > 1 ? " barres" : " barre") + " = " + c.kg.toFixed(1).replace(".", ",") + " kg)", qty: c.q.toFixed(2).replace(".", ","), unit: "Qx" }; }); }
function commande(src) {
  var R, t; if (src === "feuille") { R = lignes(liste(FS.sec, FS.n).cut); t = titre(FS.sec) + (FS.n > 1 ? L([" عدد ", " × "]) + FS.n : ""); } else { R = lignes(achatAcier().rows); t = el("proj-name").value.trim() || L(["ملخص المشروع", "Récapitulatif"]); }
  if (!R.length) { showToast(t_("لا حديد في الملخص", "Aucun acier")); return; }
  try { localStorage.setItem("egtph_calc_cmd", JSON.stringify({ t: Date.now(), nom: t, rows: R })); } catch (e) { showToast(e.message); return; }
  try { if (parent !== window) { parent.postMessage({ type: "egtph-open", app: "commande" }, location.origin); return; } } catch (x) {} location.href = "../commande/";
}
function t_(a, f) { return L([a, f]); }

/* ───── 4. التكلفة ───── */
var SRC = null;
function achatUn(n) { // وزن الشراء للوحدة عندما تُقطَّع n وحدة معاً
  var by = {}; RES[SRC].data.rows.forEach(function (r) { (by[r.d] = by[r.d] || []).push.apply(by[r.d], pcs(r).map(function (p) { return { len: p.len, qty: p.qty * n }; })); });
  return Object.keys(by).reduce(function (a, d) { var b = optimCut(by[d], S.barLen).total / n; a.kg += b * S.barLen * RW[d]; a.q += b / getBar(+d); return a; }, { kg: 0, q: 0 });
}
// الوزن الحقيقي، ووزن قنطار الورشة المتوسط حسب أقطار هذا الهيكل. السعر = سعر القنطار بعدد الأسياخ
function metAcier(n) { var a = achatUn(n); el("prix-steel").value = a.kg ? fx(a.kg, 1) : "0"; el("prix-qkg").value = fx(a.q ? a.kg / a.q : 100, 2); }
window.fillPrixFromLastCalc = function () {
  if (!LAST_CALC || !RES[LAST_CALC.sec]) { showToast(t("m_need")); return; } SRC = LAST_CALC.sec; var put = function (i, v, d) { el(i).value = v ? fx(v, d) : "0"; }, n = Math.max(1, Math.round(num("prix-n") || 1)), g = /^(reg|boit|puis)$/.test(SRC) ? CalcDXF.geo(SRC) : null, T = g && TK.terrasse({ L: g.L / 100, l: g.l / 100, H: g.H / 100, e: g.e, ef: g.ef, ed: g.es || 0, op: SRC === "reg" && gc("reg-cov") === "tampon" ? tampOpen(gc("reg-ttype")).w : 0, opA: SRC === "reg" && gc("reg-cov") === "tampon" ? tampOpen(gc("reg-ttype")).area / 1e4 : 0, s: .5, fois: 1.25 });
  put("prix-vol", LAST_CALC.conc, 3); metAcier(n); put("prix-qcof", T ? T.coffrage : 0, 2); put("prix-qf", T ? T.fouille : 0, 2); put("prix-qr", T ? T.remblai : 0, 2); put("prix-qe", T ? T.evac : 0, 2); put("prix-qt", SRC === "reg" && gc("reg-cov") === "tampon" || SRC === "boit" ? 1 : 0, 0);
  el("prix-src").textContent = L(["من: ", "Source : "]) + titre(SRC) + (T ? L(["، مع حفر بجدران عمودية و50 سم للعمل حوله، وانتفاش التراب 1,25.", ", fouille à parois verticales, surlargeur 50 cm, foisonnement 1,25."]) : L(["، اكتب الحفر والقالب باليد.", ", saisir fouille et coffrage."])); showToast(t("m_import") + titre(SRC)); calcPrix();
};
window.calcPrix = function () {
  var m = gc("prix-mode") === "site" ? "site" : "bpe", R = el("prix-res"), q = function (i) { return Math.max(0, num(i) || 0); }; document.querySelectorAll("[data-pm]").forEach(function (x) { x.style.display = x.dataset.pm === m ? "" : "none"; });
  var n = Math.max(1, Math.round(num("prix-n") || 1)); if (SRC && RES[SRC] && document.activeElement === el("prix-n")) metAcier(n);
  var V = q("prix-vol") * n, k = q("prix-steel") * n; if (!V && !k) { R.innerHTML = '<div class="wbox">' + t("px_qty") + "</div>"; return; }
  var l = m === "bpe" ? [{ k: L(["خرسانة جاهزة 350 كغ/م³", "Béton prêt à l'emploi 350 kg/m³"]), u: "m³", q: V, p: num("prix-bpe") }] : [{ k: t("px_cem"), u: t("px_sac"), q: V * 7, p: num("prix-ciment") }, { k: t("px_sab"), u: "m³", q: V * .4, p: num("prix-sable") }, { k: t("px_gra"), u: "m³", q: V * .8, p: num("prix-gravier") }];
  l.push({ k: t("px_ac"), u: t("res_quintal"), q: k / (num("prix-qkg") > 0 ? num("prix-qkg") : 100), p: num("prix-acier") }, { k: t("px_mo"), u: "m³", q: V, p: num("prix-main") }, { k: L(["القالب", "Coffrage"]), u: L(["م²", "m²"]), q: q("prix-qcof") * n, p: num("prix-cof") }, { k: L(["الحفر", "Fouille"]), u: "m³", q: q("prix-qf") * n, p: num("prix-fou") }, { k: L(["الردم", "Remblai"]), u: "m³", q: q("prix-qr") * n, p: num("prix-rem") }, { k: L(["نقل التراب", "Évacuation"]), u: "m³", q: q("prix-qe") * n, p: num("prix-eva") }, { k: L(["الغطاء الحديدي", "Tampon fonte"]), u: L(["وحدة", "U"]), q: q("prix-qt") * n, p: num("prix-tam") });
  if (num("prix-aut") > 0) l.push({ k: L(["مصاريف أخرى", "Autres frais"]), u: L(["وحدة", "U"]), q: n, p: num("prix-aut") });
  var mg = q("prix-marge"), tv = q("prix-tva"), D = TK.devis({ l: l, marge: mg, tva: tv, n: n }), da = function (x) { return bd(x.toFixed(2).replace(".", ",")) + " " + t("cur"); }, plein = !D.manque.length;
  var pied = function (k, v) { return "<tr><td>" + k + "</td><td>" + da(v) + "</td></tr>"; }, pc = function (x) { return bd(String(x).replace(".", ",") + "%"); };
  R.innerHTML = '<table class="rt rprix"><thead><tr><th>' + t("px_item") + "</th><th>" + t("px_v") + "</th></tr></thead><tbody>" + D.l.map(function (x) { return "<tr><td>" + x.k + '<div class="sub">' + bd(qte(x.q)) + " " + x.u + " × " + (x.p == null ? L(["بلا سعر", "sans prix"]) : da(x.p)) + '</div></td><td class="hi">' + (x.v == null ? "—" : da(x.v)) + "</td></tr>"; }).join("") + "</tbody><tfoot>" + pied(L(["المجموع", "Sous-total"]), D.st) + pied(L(["الهامش ", "Marge "]) + pc(mg), D.marge) + pied(L(["المجموع خارج الرسم", "Total HT"]), D.ht) + pied(L(["الرسم ", "TVA "]) + pc(tv), D.tva) + pied(L(["المجموع بكل الرسوم", "Total TTC"]), D.ttc) + "</tfoot></table>" +
    C().chks([plein ? ["ok", L(["سعر الوحدة خارج الرسم: ", "Prix unitaire HT : "]) + D.un.toFixed(2).replace(".", ",") + " " + t("cur")] : ["w", L(["المجموع ناقص، اكتب سعر: ", "Total incomplet, prix manquants : "]) + D.manque.join(L(["، ", ", "]))]]);
  virg(R); autoSave();
};

/* ───── الترجمة والربط ───── */
Object.assign(FR_TX, {
  "المقاومة": "Résistance", "ما يضغط على المشعب": "Actions sur le regard", "نوع التراب حوله": "Sol autour", "تراب عادي": "Terre ordinaire", "رمل أو حصى مدموك": "Sable ou gravier compacté", "طين": "Argile", "عمق الماء الجوفي (م)": "Profondeur de la nappe (m)", "فارغ = لا ماء": "vide = pas de nappe", "ماذا يمر فوقه": "Circulation", "شاحنات عادية": "Camions courants", "شاحنات ثقيلة": "Camions lourds", "لا سيارات": "Sans véhicules", "تحمّل الأرض (بار)": "Portance du sol (bar)", "مقاومة الخرسانة (ميغاباسكال)": "Béton fc28 (MPa)", "نوع الحديد": "Nuance d'acier", "المقاسات والأقطار والتباعد تؤخذ من صفحة الإدخال. الغطاء في مستوى الأرض. عجلة الشاحنة العادية 6 أطنان، والثقيلة 10 أطنان.": "Dimensions, diamètres et espacements repris de la saisie. Tampon au niveau du sol. Roue de 6 t (courants) ou 10 t (lourds).",
  "خرسانة وحديد وحفر وغطاء ويد عاملة، بالأسعار التي تكتبها أنت": "Béton, acier, fouille, tampon et main d'œuvre, avec vos prix", "الكميات للوحدة الواحدة": "Quantités pour une unité", "خذ آخر حساب": "Reprendre le dernier calcul", "وزن الحديد مع البقايا (كغ)": "Acier acheté, chutes comprises (kg)", "وزن القنطار الحقيقي (كغ)": "Poids réel du quintal (kg)", "القالب (م²)": "Coffrage (m²)", "الحفر (م³)": "Fouille (m³)", "الردم (م³)": "Remblai (m³)", "نقل التراب الزائد (م³)": "Évacuation (m³)", "الأغطية الحديدية": "Tampons fonte", "الأسعار خارج الرسم (دج)": "Prix HT (DA)", "الخرسانة": "Béton", "جاهزة 350 كغ/م³": "Prêt à l'emploi 350 kg/m³", "مخلوطة في الورشة": "Malaxé sur chantier", "الخرسانة الجاهزة (دج/م³)": "Béton prêt à l'emploi (DA/m³)", "القالب (دج/م²)": "Coffrage (DA/m²)", "الحفر (دج/م³)": "Fouille (DA/m³)", "الردم (دج/م³)": "Remblai (DA/m³)", "نقل التراب (دج/م³)": "Évacuation (DA/m³)", "الغطاء الحديدي (دج/وحدة)": "Tampon fonte (DA/u)", "مصاريف أخرى (دج/وحدة)": "Autres frais (DA/u)", "هامش الربح والاحتياط (%)": "Marge et aléas (%)", "الرسم على القيمة المضافة (%)": "TVA (%)", "النتيجة": "Résultat", "خذ آخر حساب، ثم اكتب أسعارك": "Reprendre un calcul, puis saisir vos prix", "اكتب سعرك": "votre prix", "اختياري": "facultatif", "التكلفة": "Coût"
});
document.addEventListener("DOMContentLoaded", function () { var p = el("reg-force"); if (p) ["input", "change"].forEach(function (e) { p.addEventListener(e, function (x) { if (/^rf-/.test(x.target.id)) { force(); autoSave(); } }); }); document.querySelectorAll('[data-pm="site"]').forEach(function (x) { x.style.display = "none"; }); });
window.CHANTIER = { titre: titre, force: force, resume: resume, applique: applique, bilan: bilan, lire: lire, feuille: feuille, liste: liste, ferme: ferme, commande: commande, ouverte: function () { return el("reg-force").classList.contains("on"); }, redessine: function () { if (FS && document.body.classList.contains("pf")) dessine(); } };
})();
