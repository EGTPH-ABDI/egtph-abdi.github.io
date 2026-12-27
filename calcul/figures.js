/* EGTPH — صور إرشادية للأدوات والشروح. المقاطع الثلاثية الأبعاد مبنية ومُخرجة ببرنامج Blender في fig/ (مشاهد من عمل EGTPH)،
   والقياسات تُرسم فوقها بنفس إسقاط الكاميرا، فتقع كل كوطة على موضعها في المقطع.
   FIG.svg(اسم) ← صورة بلغة الصفحة ؛ FIG.has(اسم) */
(function () {
"use strict";
var fr = function () { return typeof CUR_LANG !== "undefined" && CUR_LANG === "fr"; }, L = function (a) { return typeof a === "string" ? a : a[fr() ? 1 : 0]; };
// الكاميرا: مركز x، مركز z، العرض بالمتر، ارتفاع الصورة، زاوية النزول، زاوية الجانب
var V = {"pente":[3,0.2,8.8,200,20,0],
  "mire":[4,1.15,10.4,190,14,0],
  "niv":[4,1.15,10.4,200,14,0],
  "profil":[4.5,0.35,11.4,200,20,0],
  "prf":[4,0.25,10.4,200,20,0],
  "tranchee":[0.1,0.75,5.6,220,22,-16],
  "ecoul":[0.35,0.15,3.9,210,16,-26],
  "dn":[0.45,0.25,6.9,190,14,-18],
  "limp":[3.8,0,8.8,140,12,0],
  "canal":[0,0.4,5.4,200,22,0],
  "eu":[4,1.2,10.6,210,16,0],
  "ep":[3.9,1.7,9.4,220,18,0],
  "aval":[4.1,2.1,11.4,220,14,0],
  "pompe":[3.9,1.85,11,220,14,0],
  "belier":[0.3,0.4,7.2,170,16,0],
  "npsh":[1.2,0.1,8,220,14,0],
  "resv":[0,1.35,7.2,200,20,0],
  "decant":[0,0.85,9,150,20,0],
  "flott":[0,0.45,6.9,190,20,0],
  "mur":[-0.5,1.3,5.8,220,18,28],
  "cerce":[0.85,0.7,6,200,38,0],
  "conv":[-0.4,1.5,6.2,220,6,0],
  "toupie":[0.3,1.75,10.8,170,12,16],
  "net":[0,1.2,9.4,210,36,0],
  "fe":[1.1,0.95,5.2,220,18,0],
  "chute":[1,0.55,7.2,220,18,0],
  "forte":[3.5,1.05,9,190,18,0],
  "faible":[0,0.3,6,140,18,0],
  "auto":[0,0.35,6,150,18,0],
  "blind":[0.2,1.45,6.2,230,20,0],
  "essai":[3.5,0.75,9.8,200,18,0],
  "foison":[0.85,1.05,5.6,190,24,0]};
var K = "#14181c", RG = "#a3211a", VR = "#17632f", BL = "#0f4f7d", cam;
function p(x, z, y) { y = y || 0; var e = cam[4] * Math.PI / 180, a = cam[5] * Math.PI / 180, s = 360 / cam[2], X = x - cam[0], Z = z - cam[1]; return [+(180 + (X * Math.cos(a) + y * Math.sin(a)) * s).toFixed(1), +(cam[3] / 2 - (Z * Math.cos(e) + (y * Math.cos(a) - X * Math.sin(a)) * Math.sin(e)) * s).toFixed(1)]; }
function E(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function li(a, b, c, w, d) { var q = '<path d="M' + a + "L" + b + '" fill="none" stroke-linecap="butt" stroke="'; return q + '#fff" stroke-opacity=".85" stroke-width="' + (w + 2.2) + '"/>' + q + c + '" stroke-width="' + w + '"' + (d ? ' stroke-dasharray="' + d + '"' : "") + "/>"; }
function po(b, a, c, k) { var t = Math.atan2(b[1] - a[1], b[0] - a[0]), q = function (d) { return (b[0] + k * Math.cos(t + d)).toFixed(1) + " " + (b[1] + k * Math.sin(t + d)).toFixed(1); }; return '<path d="M' + b + "L" + q(2.85) + "L" + q(-2.85) + 'Z" fill="' + c + '" stroke="#fff" stroke-width=".7"/>'; }
function et(q, s, c) { // بطاقة نص
  s = L(s); var ar = /[\u0600-\u06ff]/.test(s), w = Math.max(20, s.length * (ar ? 6.3 : 6.3) + 12); q = [Math.min(358 - w / 2, Math.max(2 + w / 2, q[0])), Math.min(cam[3] - 11.5, Math.max(11.5, q[1]))]; return '<g><rect x="' + (q[0] - w / 2).toFixed(1) + '" y="' + (q[1] - 9.5) + '" width="' + w.toFixed(1) + '" height="19" rx="3" fill="#fff" stroke="' + (c || K) + '" stroke-width=".9"/><text' + (ar ? ' direction="rtl"' : "") + ' x="' + q[0] + '" y="' + (q[1] + 4) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="' + (c || K) + '">' + E(s) + "</text></g>"; }
function ax(a, b) { return li(a, b, K, 1, "6 4"); }                                        // خط مرجعي متقطع
function rp(a, b) { return li(a, b, K, .6); }                                              // خط تمديد الكوطة
function fl(a, b, c, w) { return li(a, b, c || BL, w || 2) + po(b, a, c || BL, 9); }        // سهم
function co(a, b, s, k, c) { k = k === undefined ? .5 : k; return li(a, b, c || K, 1.2) + po(a, b, c || K, 7) + po(b, a, c || K, 7) + (s ? et([+(a[0] + (b[0] - a[0]) * k).toFixed(1), +(a[1] + (b[1] - a[1]) * k).toFixed(1)], s, c) : ""); } // كوطة
function re(q, t, s, c) { return li(q, t, c || K, 1) + '<circle cx="' + t[0] + '" cy="' + t[1] + '" r="2.4" fill="' + (c || K) + '" stroke="#fff" stroke-width=".8"/>' + et(q, s, c); } // بطاقة مع خط إشارة

var FG = {
  pente: function () { return ax(p(0, 0), p(6.5, 0)) + co(p(6, 0), p(6, -.6)) + re([326, 164], p(6, -.3), "ΔH") + rp(p(0, 0), p(0, -1.95)) + rp(p(6, -.6), p(6, -1.95)) + co(p(0, -1.8), p(6, -1.8), "L") + fl(p(2, .28), p(3.6, .12)) + et([52, 12], "A") + et([297, 40], "B") + et([176, 148], "i = ΔH / L") + et([176, 14], ["\u206610 ‰\u2069 = 1 سم في المتر", "10 ‰ = 1 cm par mètre"]); },
  mire: function () { var z = 1.91; return ax(p(-.6, z, .5), p(8.6, z, .5)) + co(p(.35, z, .5), p(.35, .5, .5)) + co(p(7.65, z, .5), p(7.65, -.08, .5)) + et([92, 84], ["القراءة 1", "Lecture 1"]) + et([262, 90], ["القراءة 2", "Lecture 2"]) + re([46, 158], p(0, .5, .5), ["نقطة معلومة", "Repère"]) + re([304, 166], p(8, -.08, .5), ["النقطة المطلوبة", "Point cherché"]) + et([178, 32], ["خط الجهاز أفقي", "Visée horizontale"]); },
  niv: function () { var z = 2.01; return ax(p(-.6, z, .5), p(8.8, z, .5)) + co(p(.3, z, .5), p(.3, .02, .5)) + co(p(2.5, z, .5), p(2.5, .15, .5)) + co(p(7.9, z, .5), p(7.9, .67, .5)) + et([72, 92], ["خلفية", "AR"]) + et([146, 96], ["وسطى", "Int"]) + et([286, 82], ["أمامية", "AV"]) + et([180, 162], ["منسوب الجهاز = المعلوم + القراءة الخلفية", "Plan de visée = repère + lecture AR"]) + et([180, 186], ["منسوب النقطة = منسوب الجهاز − قراءتها", "Cote = plan de visée − lecture"]); },
  profil: function () { return et([38, 28], "R1") + et([180, 40], "R2") + et([322, 50], "R3") + co(p(9, 1), p(9, -.94)) + re([262, 80], p(9, .2), ["العمق", "Profondeur"]) + rp(p(4.2, -.28), p(5.1, -.28)) + rp(p(4.2, -.66), p(5.1, -.66)) + co(p(4.95, -.28), p(4.95, -.66)) + re([224, 152], p(4.95, -.5), ["سقوط", "Chute"]) + fl(p(1.3, .32), p(2.9, .2)) + et([108, 82], ["ميل", "Pente"]) + rp(p(0, -1.7), p(0, -2.3)) + rp(p(4.5, -1.7), p(4.5, -2.3)) + rp(p(9, -1.7), p(9, -2.3)) + co(p(0, -2.15), p(4.5, -2.15), "L1") + co(p(4.5, -2.15), p(9, -2.15), "L2"); },
  prf: function () { var s = ""; [2, 4, 6].forEach(function (x, i) { var f = -.02 - .1 * (x - .3); s += co(p(x, 1.5), p(x, f)) + et(p(x, .78), "?") + et([p(x, 1.5)[0], 34], (i + 1) * 5 + " m"); }); return co(p(0, 1.5), p(0, 0)) + co(p(8, 1.5), p(8, -.79)) + et([42, 34], "R1") + et([318, 34], "R2") + s + et([p(0, 0)[0], 134], ["معلوم", "Connu"]) + et([p(8, 0)[0], 160], ["معلوم", "Connu"]) + et([180, 187], ["من العمقين والمسافة: عمق كل نقطة بينهما", "2 profondeurs + distance : tous les points"]); },
  tranchee: function () { return co(p(-.55, 1.62), p(.55, 1.62), ["العرض", "Largeur"]) + co(p(.75, 1.5), p(.75, -.2), ["العمق", "Prof."], .35) + rp(p(.55, -.2), p(.95, -.2)) + re([64, 92], p(-.3, 1.0, 1.15), ["ردم", "Remblai"]) + re([64, 134], p(-.42, .5, .45), ["رمل التغليف", "Enrobage"]) + re([64, 188], p(-.42, -.12), ["فرشة رمل", "Lit de pose"]) + re([302, 196], p(.2, .2, -.25), ["الأنبوب", "Tube"]); },
  ecoul: function () { return co(p(-.8, .0), p(.8, 0)) + et([292, 34], ["القطر الداخلي", "Ø intérieur"]) + li([292, 44], p(.45, 0), K, 1) + co(p(0, -.8), p(0, -.24), "h") + re([302, 168], p(.45, -.24, .5), ["سطح الماء", "Surface libre"]) + fl(p(-.45, -.24, 1.5), p(-.45, -.24, .2)) + re([62, 188], p(-.45, -.24, .5), ["السرعة", "Vitesse"], BL); },
  dn: function () { return et([180, 14], ["نفس التدفق في ثلاثة أقطار", "Même débit, trois diamètres"]) + et([56, 172], ["صغير: يفيض", "Trop petit"], RG) + et([152, 172], ["مناسب", "Bon choix"], VR) + et([276, 172], ["كبير: ماء قليل بطيء", "Trop grand : lent"], RG); },
  limp: function () { return et([180, 14], ["نفس الأنبوب، ثلاثة أميال", "Même tube, trois pentes"]) + et([64, 124], ["ضعيف: ترسب", "Faible : dépôts"], RG) + et([180, 124], ["مناسب: ينظف نفسه", "Correcte"], VR) + et([296, 124], ["قوي: تآكل", "Forte : érosion"], RG); },
  canal: function () { return co(p(-.6, -.25), p(.6, -.25)) + re([180, 186], p(0, -.25), ["عرض القاع b", "Largeur au fond b"]) + co(p(0, 0), p(0, .7), "h") + rp(p(1.047, .7), p(1.7, .7)) + re([316, 138], p(.86, .4), ["m : 1 ميل الجانب", "Talus m : 1"]) + re([58, 34], p(-.7, .7, 1.2), ["سطح الماء", "Surface libre"]); },
  eu: function () { return et([164, 14], ["عدد السكان × حصة الفرد × نسبة الرجوع", "Population × dotation × rejet"]) + fl(p(1.4, .28), p(2.7, .2)) + fl(p(4, .12), p(5.3, .05)) + re([142, 194], p(4.5, -.0), ["تدفق الذروة", "Débit de pointe"], BL) + re([314, 194], p(8, -.2), ["مشعب", "Regard"]); },
  ep: function () { return re([312, 34], p(7.6, 3.2, 1), ["شدة المطر i", "Intensité i"], BL) + re([96, 176], p(2.4, 1.52, .5), ["المساحة A", "Surface A"]) + fl(p(3, 1.5, .5), p(4.7, 1.33, .5)) + re([206, 200], p(5.4, 1.25, .5), ["الجزء الذي يجري C", "Part ruisselée C"], BL); },
  aval: function () { var a = p(0, 4.42, 1), e = p(9.5, 4.42, 1), h = p(8.2, 3.35, 1); return ax(a, e) + li(p(.85, 4.42, 1), h, RG, 1.6, "7 4") + co([h[0], a[1]], h, null, .5, RG) + co(h, p(8.2, .47), null, .5, VR) + re([196, 86], p(5.2, 3.77, 1), ["ضياع الحمولة", "Perte de charge"], RG) + re([236, 116], [h[0], 84], ["الضغط الباقي", "Pression"], VR) + et([164, 14], ["مستوى الماء واقفاً", "Niveau statique"]) + re([112, 200], p(3.2, .66), ["طول الأنبوب L", "Longueur L"]); },
  pompe: function () { var t = p(8, 4.15, 1)[1], b = p(0, -.1)[1]; return ax([8, t], p(8, 4.15, 1)) + co([16, t], [16, b]) + rp([10, b], p(-.9, -.1)) + et([54, 78], ["فرق المنسوب", "H géom."]) + et([134, 14], ["HMT = فرق المنسوب + ضياع الحمولة", "HMT = H géom. + pertes"]) + re([206, 204], p(4.6, 1.55, .6), ["أنبوب الدفع L", "Refoulement L"]) + re([126, 204], p(1.9, 1, .6), ["مضخة", "Pompe"]); },
  belier: function () { return fl(p(-2.5, 0), p(-1.4, 0), "#fff", 2.6) + [.95, .55, .15].map(function (x, i) { var a = p(x, -.33), b = p(x, .33); return '<path d="M' + a + "Q" + (a[0] - 9) + " " + (a[1] + b[1]) / 2 + " " + b + '" fill="none" stroke="#fff" stroke-width="' + (5 - i) + '"/><path d="M' + a + "Q" + (a[0] - 9) + " " + (a[1] + b[1]) / 2 + " " + b + '" fill="none" stroke="' + RG + '" stroke-width="' + (3.2 - i * .7) + '"/>'; }).join("") + fl([222, 130], [120, 130], RG, 2.4) + et([170, 148], ["موجة ضغط ترجع", "Onde de surpression"], RG) + re([300, 148], p(1.7, -.3), ["صمام أُغلق فجأة", "Vanne fermée"]) + et([92, 30], ["أغلق ببطء", "Fermer lentement"], VR); },
  npsh: function () { return rp(p(-.3, -1, .6), p(1.75, -1, .6)) + ax(p(.6, .95, .6), p(2.3, .95, .6)) + co(p(1.55, .95, .6), p(1.55, -1, .6), "ha", .6) + re([286, 142], p(2.4, .95, .3), ["فقاعات: تكهف", "Bulles : cavitation"], RG) + et([286, 176], ["قرّب المضخة من الماء", "Rapprocher la pompe"], VR) + fl(p(-.3, -.6, .6), p(-.3, .3, .6), "#fff", 2.4) + re([62, 26], p(-.3, .7, .6), ["أنبوب السحب", "Aspiration"]); },
  resv: function () { return co(p(.4, 0), p(.4, 1.55), "h") + re([42, 62], p(-2.6, 2.75, .8), ["الدخول Q", "Entrée Q"], BL) + re([318, 188], p(2.9, .1), ["التفريغ", "Vidange"], BL) + et([290, 40], ["الحجم = S × h", "Volume = S × h"]) + re([290, 74], p(.9, 1.55, 1.2), ["المساحة S", "Surface S"]); },
  decant: function () { return co(p(-3.2, -.45), p(3.2, -.45), ["الطول", "Longueur"]) + fl(p(-4.3, 1.62), p(-3.5, 1.62)) + fl(p(3.6, 1.55), p(4.4, 1.52)) + et([180, 14], ["الماء بطيء، فينزل الرمل", "Eau lente : le sable se dépose"]) + re([112, 72], p(-2, .22), ["رمل مترسب", "Sable déposé"]); },
  flott: function () { return fl(p(0, .75), p(0, -.3), K, 3) + et(p(0, .95), ["الوزن", "Poids"]) + [-1, 0, 1].map(function (x) { return fl(p(x, -1.42), p(x, -.82), RG, 3); }).join("") + re([304, 172], p(1, -1.2), ["دفع الماء", "Poussée"], RG) + re([44, 110], p(-2.6, .75), ["ماء جوفي", "Nappe"], BL) + et([180, 14], ["الوزن ≥ 1,10 × الدفع", "Poids ≥ 1,10 × poussée"]); },
  mur: function () { return [[2, .35], [1.45, .75], [.9, 1.15], [.35, 1.55]].map(function (q) { return fl(p(-.25 - q[1], q[0]), p(-.22, q[0]), RG, 2.2); }).join("") + re([64, 200], p(-1.4, .35), ["الضغط يكبر مع العمق", "Pression croissante"], RG) + re([306, 24], p(.12, 2.3, .3), ["حديد عمودي", "Aciers verticaux"]) + re([306, 176], p(.15, .66, .1), ["حديد أفقي", "Aciers horizontaux"]); },
  cerce: function () { var s = ""; for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4; s += fl(p(.55 * Math.cos(a), 1.2, .55 * Math.sin(a)), p(1.38 * Math.cos(a), 1.2, 1.38 * Math.sin(a)), "#fff", 2.2); } return s + re([298, 44], p(.9, 1.2, .3), ["الماء يدفع", "L'eau pousse"], BL) + re([298, 112], p(1.35, .9, -.92), ["حلقات تشد الجدار", "Cerces en traction"]) + et([298, 156], "F = p × R"); },
  conv: function () { return co(p(-1.1, 0), p(-1.1, 3), "10,2 m") + re([p(.9, 1)[0], 24], p(.9 + .62 * Math.cos(2.7489), 1.6 + .62 * Math.sin(2.7489), -.2), "1 bar", RG) + [0, 1, 2, 3, 4].map(function (n) { var a = (225 - n * 67.5) * Math.PI / 180, q = p(.9 + .54 * Math.cos(a), 1.6 + .54 * Math.sin(a), -.2); return '<text x="' + q[0] + '" y="' + (q[1] + 4) + '" text-anchor="middle" font-size="10" font-weight="600" fill="#14181c">' + n + "</text>"; }).join("") + et([300, 206], ["\u20661 bar\u2069 = 10,2 م ماء", "1 bar = 10,2 m d'eau"]); },
  toupie: function () { return re([44, 24], p(-.3, 3.1, .3), "8 m³") + et([180, 158], ["(الحجم + الضياع) ÷ سعة الشاحنة", "(Volume + pertes) ÷ capacité"]); },
  net: function () { var q = [[-1.3, .6, "N1"], [-1, 3.2, "N2"], [2.9, 3, "N3"], [2.6, .1, "N4"]]; return q.map(function (n) { var a = p(n[0], .47, n[1]); return et([a[0], a[1] - 16], n[2]); }).join("") + re([50, 190], p(-3.3, 1.6, .75), ["خزان", "Réservoir"]) + re([180, 190], p(.7, .27, .35), ["حلقة: الماء يصل من جهتين", "Maille : deux arrivées"]) + fl(p(-2.9, .5, 1.3), p(-1.9, .5, .85), BL); },
  fe: function () { return rp(p(.0, 0), p(1.05, 0)) + co(p(0, 2.1), p(0, 0), ["العمق", "Prof."], .42) + re([222, 18], p(.6, 2.1), ["سطح الأرض TN", "Terrain naturel TN"]) + re([92, 206], p(.42, 0), ["Fil d'eau: أسفل داخل الأنبوب", "Fil d'eau : bas intérieur"], BL) + fl(p(1.8, .42), p(2.8, .36)); },
  chute: function () { return rp(p(-.35, .45), p(.95, .45)) + co(p(.8, .45), p(.8, -.98)) + re([266, 110], p(.8, -.2), ["سقوط داخل المشعب", "Chute dans le regard"]) + re([272, 22], p(2.4, 1.13, .6), ["أرض شديدة الانحدار", "Terrain très pentu"]) + re([274, 204], p(2.6, -1.0), ["أنبوب بميل مقبول", "Tube à pente admise"], VR); },
  forte: function () { return fl(p(.8, 1.35), p(2.6, .72), RG, 2.6) + et([210, 14], ["سرعة فوق 4 م/ث", "Vitesse > 4 m/s"], RG) + re([84, 176], p(2.2, .26), ["تآكل القاع والوصلات", "Érosion, joints"], RG) + re([286, 176], p(5.3, -.38), ["قفزة مائية", "Ressaut"]); },
  faible: function () { return fl(p(-2.4, .38), p(-1.7, .375), "#fff", 2.2) + et([180, 13], ["أقل من 0,60 م/ث", "Moins de 0,60 m/s"], RG) + re([180, 126], p(-.5, .1), ["ترسب ثم انسداد", "Dépôts, puis obstruction"], RG); },
  auto: function () { return fl(p(-2.3, .27), p(-.9, .17), "#fff", 2.6) + fl(p(.5, .08), p(1.9, -.02), "#fff", 2.6) + et([180, 13], ["0,60 م/ث على الأقل", "0,60 m/s au moins"], VR) + re([180, 136], p(.0, .0), ["الماء يحمل الرواسب", "L'eau emporte les dépôts"], VR); },
  blind: function () { return co(p(-1.15, 2.2), p(-1.15, 0), "> 1,30 m", .5, RG) + rp(p(-.7, 0), p(-1.3, 0)) + re([292, 118], p(.35, 1.7, .25), ["دعامات", "Étais"]) + re([292, 150], p(.68, 1.1), ["ألواح التدعيم", "Blindage"]) + re([292, 182], p(.1, .5, .84), ["سلّم للخروج", "Échelle"]) + re([300, 16], p(2, 2.75, 1.5), ["أبعد التراب", "Déblai éloigné"]); },
  essai: function () { return re([92, 178], p(.42, .15), ["سدادة", "Obturateur"]) + re([276, 178], p(6.58, -.1), ["سدادة", "Obturateur"]) + re([254, 26], p(3.75, 2.3), ["قياس الضغط", "Mesure"]) + re([184, 178], p(3.5, -.05), ["مملوء ماء", "Rempli"], BL) + re([60, 24], p(0, 1.68), ["مشعب", "Regard"]); },
  foison: function () { return et(p(-.5, .5), "1 m³") + et(p(2.1, 1.32, .6), "1,25 m³") + re([110, 176], p(-.5, .1), ["حفرة", "Fouille"]) + re([264, 176], p(2.3, 1.05, .3), ["نفس التراب بعد الحفر", "Même terre foisonnée"]); }
};
var AL = { qmax: "aval", dnp: "aval", stat: "conv" }, R = "5b8f4bf";
window.FIG = { has: function (k) { return Object.prototype.hasOwnProperty.call(FG, AL[k] || k); },
  svg: function (k) { k = AL[k] || k; if (!this.has(k)) return ""; cam = V[k]; return '<svg class="figs" viewBox="0 0 360 ' + cam[3] + '" role="img" direction="ltr" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="' + cam[3] + '" fill="#f3f6f8"/><image href="fig/' + k + ".webp?r=" + R + '" width="360" height="' + cam[3] + '"/>' + FG[k]() + "</svg>"; },
  noms: Object.keys(FG).concat(Object.keys(AL)) };
})();
