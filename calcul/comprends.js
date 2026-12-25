/* EGTPH — فهم السؤال دون إنترنت (عربية، دارجة، فرنسية).
   دوال صافية: لا تلمس الصفحة. القاعدة: كل رقم في السؤال يجب أن يُعرف دوره، وإلا لا جواب (يُترك للذكاء أو يُسأل السائل).
   جواب ناقص أفضل من جواب خاطئ. */
(function (root) {
"use strict";
var T = root.TK || require("./tech-core.js");

/* ───── 1. توحيد النص ───── */
var MOTS = [[/مترين ونصف/g, "2.5 متر"], [/متر ونصف/g, "1.5 متر"], [/نصف متر/g, "0.5 متر"], [/مترين/g, "2 متر"], [/(?:متر|م) (?:علي|في) (?:متر|م)(?=\s|,|$|و)/g, "1 متر × 1 متر"], [/ثانيتين/g, "2 ثانيه"], [/ساعتين/g, "2 ساعه"], [/هكتارين/g, "2 هكتار"], [/مشعبين/g, "2 مشعب"], [/خزانين/g, "2 خزان"]];
function nz(q) {
  var s = String(q || "").replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[−–]/g, "-").replace(/٫/g, ".").replace(/٬/g, "").replace(/٪/g, "%").replace(/(\d{1,3}(?:\.\d{3})+),(\d)/g, function (_, a, b) { return a.replace(/\./g, "") + "." + b; }).replace(/(\d)،(\d)/g, "$1.$2").replace(/(\d),(\d)/g, "$1.$2").toLowerCase();
  s = s.replace(/[\u064b-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").replace(/[أإآ]/g, "ا").replace(/[؟?!]/g, " ").replace(/[،;:]/g, " , ").replace(/،/g, " , ").replace(/[’`]/g, "'").replace(/\s+/g, " ").trim();
  MOTS.forEach(function (m) { s = s.replace(m[0], m[1]); }); return s;
}

/* ───── 2. الأرقام: قيمة، وحدة، وما كُتب قبلها وبعدها ───── */
var UN = [["pct", "%|‰|بالميه|في الميه|بالمئه|بالمائه|في المئه|في المائه|pour cent|pourcent"], ["mil", "بالالف|في الالف|pour mille"], ["cmm", "cm\\/m|سم\\/م|سم في المتر|سم لكل متر|سنتيم في المتر"], ["lpj", "l\\/j(?:\\/hab)?|ل\\/يوم|لتر في اليوم|لتر\\/يوم|لتر يوميا"], ["lps", "l\\/s|ل\\/ث|لتر\\/ث|لتر في الثانيه|لتر\\/ثانيه|litres? par seconde"], ["mch", "m3\\/h|m³\\/h|م3\\/سا|م³\\/سا|م3\\/س|م3\\/ساعه|متر مكعب في الساعه"], ["m3j", "m3\\/j|m³\\/j|م3\\/يوم|م3 في اليوم|متر مكعب في اليوم"], ["mmh", "mm\\/h|مم\\/سا|مم\\/ساعه|مم في الساعه|ملم في الساعه"], ["ms", "m\\/s|م\\/ث|متر في الثانيه|م في الثانيه"], ["m3", "m3|m³|م3|م³|متر مكعب|امتار مكعبه"], ["m2", "m2|m²|م2|م²|متر مربع"], ["bar", "bars?|بار"], ["mce", "mce|متر ماء|م ماء"], ["mm", "mm|مم|ملم"], ["cm", "cm|سم|سنتيم(?:تر)?"], ["km", "km|كلم|كم|كيلومتر"], ["ha", "ha|هكتار(?:ات)?"], ["hab", "hab\\w*|نسمه|ساكن|شخص|سكان|اشخاص|افراد"], ["log", "سكن|مسكن|مساكن|logements?|شقه|منزل|دار|ديار"], ["kg", "kg|كغ|كيلو(?:غرام)?"], ["min", "min(?:utes?)?|دقيقه|دقائق"], ["h", "h(?:eures?)?|ساعه|ساعات|سوايع"], ["s", "s(?:ec\\w*)?|ث|ثانيه|ثواني"], ["da", "da|دج|دينار"], ["m", "ml|metres?|m|متر|امتار|م"]];
var URX = new RegExp("(^|[^a-z0-9.])(-?\\d+(?:\\.\\d+)?)\\s*(?:" + UN.map(function (u) { return "(" + u[1] + ")"; }).join("|") + ")?(?![a-z\\u0600-\\u06ff0-9.])", "g");
// الدور من أقرب كلمة قبل الرقم
var ROLE = { dist: /طول|مساف|distance|longueur|longue?\b|علي\s*$|\bsur\s*$|\bl ?= ?$/g, rep: /مرجع|معلوم|repere|\brn\b/g, lect: /قرات|قراءه|اقرا|lecture/g, fe: /fil d.?eau|\bfe\b|فيل دو/g, cote: /منسوب|مناسيب|cotes?\b|niveau|الارض|\btn\b/g, prof: /عمق|profond/g, haut: /ارتفاع|علو|اعلي|ترفع|رفع|طلع|hauteur|haut\b|\bh ?= ?$/g, larg: /عرض|largeur/g, ep: /سماك|سمك|epaisseur|\bep\b|\be ?= ?$/g, diam: /قطر|diametre|ø/g, vit: /سرعه|vitesse/g, dz: /نازل|ينزل|هبوط|نزول|فرق|denivel/g, cap: /سعه|capacite/g, prix: /سعر|ثمن|prix/g, dot: /حصه|dotation|استهلاك/g, vanne: /فتحه|تفريغ|vidange/g, coef: /معامل|سيلان|\bc ?= ?$/g };
var FIN = /نهايه|وصول|aval|اسفل|الي\s*$|\bb\b/, DEB = /بدايه|amont|اول|خزان|reservoir|\ba\b/;
function lire(q) {
  var o = { s: nz(q), n: [], dn: null, d: null, pn: null, nap: null, fer: [], dims: [] }, s = o.s;
  if (/شبكتين|double nappe|2 nappes|2 شبك/.test(s)) o.nap = 2; else if (/شبكه واحده|simple nappe|une nappe|1 nappe/.test(s)) o.nap = 1; s = s.replace(/[12] (?:nappes?|شبك\S*)/g, " ");
  // «10 كل 15»: قطر وتباعد، مع الاتجاه المكتوب قبله أو بعده
  var FR = /(?:ø|ha|t|⌀)?\s?(\d{1,2})\s*(?:مم|mm)?\s*(?:كل|e ?= ?|esp\w* ?)\s*(\d{1,2}(?:\.\d+)?)\s*(?:سم|cm)?/g, m, fin = 0, F = [];
  while ((m = FR.exec(s))) { if (m.index && /[a-z0-9.]/.test(s[m.index - 1]) && /\d/.test(m[0][0])) continue; F.push({ d: +m[1], t: +m[2], a: m.index, b: FR.lastIndex, av: s.slice(fin, m.index) }); fin = FR.lastIndex; }
  F.forEach(function (f, i) { var ap = s.slice(f.b, i + 1 < F.length ? F[i + 1].a : f.b + 26).split(",")[0], av = f.av.split(",").pop(), dir = function (x) { return (/عمودي|vertic/.test(x) ? "v" : "") + (/افقي|horizon|حلقات|cerces/.test(x) ? "h" : ""); }, x = dir(av) || dir(ap.split(/ و(?=\S)/)[0]) || ""; if (!dir(av) && dir(ap) === "vh" && F.length === 1) x = "vh"; o.fer.push({ d: f.d, t: f.t, s: x || (F.length === 1 ? "vh" : i === 0 ? "v" : "h"), sur: !!x || F.length === 1 }); });
  for (var i = F.length - 1; i >= 0; i--) s = s.slice(0, F[i].a) + " " + s.slice(F[i].b);
  s = s.replace(/\bpn\s*(\d+)/g, function (_, x) { o.pn = +x; return " "; }).replace(/\bdn\s*(\d{2,4})(?![.\d])/g, function (_, x) { o.dn = +x; return " "; }).replace(/(?:ø|⌀|\bha\s?(?=\d))\s*(\d{1,2})(?![.\d])/g, function (_, x) { o.d = +x; return " "; });
  s = s.replace(/((?:قطر(?:ه|ها)?|انبوب|انابيب|قناه|بوز|حلزوني|pvc|pehd|tuyaux?|conduite|buses?|annele)\s*(?:داخلي\s*)?)(\d{2,4})(?!\s*(?:(?:م|m|متر|ml|l|لتر|ل|امتار|سم|cm)(?![a-z\u0600-\u06ff])|l\/|ل\/|%|m3|م3)|\.|\d)(?:\s*mm|\s*مم)?(?![a-z\u0600-\u06ff])/g, function (z, a, x) { if (o.dn === null && +x >= 32) { o.dn = +x; return a + " "; } return z; });
  // الأبعاد a × b (× c)
  var DX = /(\d+(?:\.\d+)?)\s*(م|متر|m|سم|cm|mm|مم)?\s*(?:x|×|\*)\s*(\d+(?:\.\d+)?)\s*(م|متر|m|سم|cm|mm|مم)?(?:\s*(?:x|×|\*)\s*(\d+(?:\.\d+)?)\s*(م|متر|m|سم|cm|mm|مم)?)?(?![a-z\u0600-\u06ff\d])/g;
  o.dims = []; s = s.replace(DX, function (z, a, ua, b, ub, c, uc, at) { var u = ub || ua || uc || "", f = function (x, w) { if (x === undefined) return null; w = w || u; x = +x; return /^(م|متر|m)$/.test(w) ? x * 100 : /^(mm|مم)$/.test(w) ? x / 10 : w ? x : x < 12 ? x * 100 : x; }; o.dims.push({ m: u ? null : [a, b, c].filter(Boolean).map(Number), v: [f(a, ua), f(b, ub), f(c, uc)].filter(function (x) { return x !== null; }).map(function (x) { return +x.toFixed(3); }), at: at, fin: at + z.length }); return z.replace(/[\d.]/g, "_"); });
  var last = 0; URX.lastIndex = 0;
  while ((m = URX.exec(s))) { var u = null, st = m.index + m[1].length, v = +m[2]; for (i = 0; i < UN.length; i++) if (m[i + 3]) u = UN[i][0]; if (u === "pct" && /‰/.test(m[0])) v /= 10; if (u === "mil") { v /= 10; u = "pct"; } if (u === "cmm") u = "pct"; if (u === "mch") { v = v / 3.6; u = "lps"; } o.n.push({ v: +v.toFixed(6), brut: +m[2], u: u, b: s.slice(last, st), fin: URX.lastIndex }); last = URX.lastIndex; }
  o.n.forEach(function (n) { n.a = s.slice(n.fin, n.fin + 26); });
  o.n.forEach(function (n, k) { // «في البداية» بعد الرقم تخصه هو، لا الرقم التالي
    var ap = n.a.match(/^\s*(?:متر )?(?:في|عند|en|a l'?)\s*(?:ال)?(بدايه|نهايه|وصول|اسفل|اول|amont|aval)/); if (ap && o.n[k + 1]) o.n[k + 1].b = o.n[k + 1].b.replace(ap[0].replace(/^\s+/, ""), " ");
    n.r = role(n.b); if (!n.r && k && /^\s*(?:و|et|ثم|,)?\s*$/.test(n.b)) { n.r = o.n[k - 1].r; if (n.r === "dist") n.r = ""; } n.e = ap ? (FIN.test(ap[1]) ? "fin" : "deb") : FIN.test(n.b) ? "fin" : DEB.test(n.b) ? "deb" : ""; });
  o.t = s; return o;
}
function role(b) { var r = "", at = -1; Object.keys(ROLE).forEach(function (k) { var R = ROLE[k], m; R.lastIndex = 0; while ((m = R.exec(b))) { if (m.index > at) { at = m.index; r = k; } if (!m[0]) R.lastIndex++; } }); return r; }

/* ───── 3. الأنبوب والهيكل ───── */
var DIT = /pvc|pehd|annel|حلزوني|خرسان|beton|buse|زهر|fonte/;
function a(c, dn) { return T.CAT[c].some(function (x) { return x[0] === dn; }); }
function matiere(o, press) { // ← {mat,dn} أو null ؛ sup: افتُرض النوع
  if (o.dn === null) return null; var s = o.s, L = press ? (/زهر|fonte/.test(s) ? ["fonte"] : o.pn === 16 ? ["pe16"] : ["pe10"]) : /pvc/.test(s) ? ["pvc"] : /زهر|fonte/.test(s) ? ["fonte"] : /خرسان|beton|buse/.test(s) ? ["beton"] : /حلزوني|annel|pehd/.test(s) ? ["annele"] : ["annele", "pvc", "beton"], i;
  for (i = 0; i < L.length; i++) if (a(L[i], o.dn)) return { mat: L[i], dn: o.dn }; return null;
}
var SEC = [["resC", /خزان\S* (?:\S+ )?دائري|خزان دائري|reservoir circulaire/], ["reg", /مشعب|مشاع?يب|مشاعب|regards?\b|غرف\S* (?:ال)?تفتيش/], ["boit", /صندوق|صناديق|boites?\b/], ["resR", /خزان|reservoirs?\b/], ["bsn", /حوض|احواض|bassins?\b/], ["puis", /puisards?\b|بالوع/], ["cham", /غرف|chambres?\b/], ["dall", /بلاط|dalles?\b/]];
function ouvrage(s) { for (var i = 0; i < SEC.length; i++) if (SEC[i][1].test(s)) return SEC[i][0]; return null; }
var NB = /(\d+)\s*(?=(?:مشعب|مشاعب|مشاعيب|regards?|خزان|صندوق|صناديق|احواض|حوض|غرف|بلاط|boites?|reservoirs?|chambres?|dalles?))/;

/* ───── 4. خانات الأدوات: الوحدة والدور ───── */
// u: الوحدات المقبولة ومعاملها ؛ r: الأدوار المقبولة ("" = بلا كلمة تدل عليه) ؛ seul: يكفي أن تكون الوحدة وحيدة
var SLOT = {
  ecoul: { tube: "g", i: { u: { pct: 1 } }, Q: { u: { lps: 1 } } },
  dn: { i: { u: { pct: 1 } }, Q: { u: { lps: 1 } } },
  eu: { pop: { u: { hab: 1 } }, dot: { u: { lpj: 1 } }, rejet: { u: { pct: 1 } } },
  ep: { A: { u: { ha: 1, m2: 1e-4, km: null } }, i: { u: { mmh: 1 } }, C: { r: ["coef"] }, Lb: { u: { m: 1, km: 1000 } }, ib: { u: { pct: 1 } } },
  aval: { tube: "p", Q: { u: { lps: 1 } }, L: { u: { m: 1, km: 1000 }, r: ["dist"] }, h1: { u: { m: 1 }, r: ["cote", "haut", ""], e: "deb" }, z2: { u: { m: 1 }, r: ["cote", "haut", ""], e: "fin" } },
  pompe: { tube: "p", Q: { u: { lps: 1 } }, L: { u: { m: 1, km: 1000 }, r: ["dist"] }, hg: { u: { m: 1 }, r: ["haut", "dz", "cote", "prof"], un: 1 }, pres: { u: { bar: 1 } }, heures: { u: { h: 1 } }, eta: { u: { pct: 1 } }, prix: { u: { da: 1 } } },
  belier: { tube: "p", V: { u: { ms: 1 }, r: ["vit"] }, L: { u: { m: 1, km: 1000 }, r: ["dist", ""] }, tf: { u: { s: 1, min: 60 } }, stat: { u: { bar: 1 } } },
  toupie: { V: { u: { m3: 1 } }, cap: { u: { m3: 1 }, r: ["cap"] }, pt: { u: { pct: 1 } }, prix: { u: { da: 1 } } },
  tranchee: { tube: "g", L: { u: { m: 1, km: 1000 }, r: ["dist"] }, larg: { u: { m: 1, cm: .01 }, r: ["larg"] }, p1: { u: { m: 1, cm: .01 }, r: ["prof"] }, p2: { u: { m: 1, cm: .01 }, r: ["prof"] } },
  mire: { zr: { u: { m: 1 }, r: ["rep", "cote"] }, lr: { u: { m: 1 }, r: ["lect"] }, fe: { u: { m: 1 }, r: ["fe"] }, i: { u: { pct: 1 } }, L: { u: { m: 1 }, r: ["dist"] } },
  resv: { S: { u: { m2: 1 } }, h1: { u: { m: 1 }, r: ["haut", "prof"] }, Q: { u: { lps: 1 } }, Qj: { u: { m3j: 1 } }, d: { u: { mm: 1 }, r: ["vanne", "diam"] } },
  decant: { Q: { u: { lps: 1 } }, La: { u: { m: 1 }, r: ["dist"] }, l: { u: { m: 1 }, r: ["larg"] }, h: { u: { m: 1 }, r: ["haut", "prof"] } },
  mur: { H: { u: { m: 1 }, r: ["haut", "prof"] }, L: { u: { m: 1 }, r: ["dist", "larg"] }, e: { u: { cm: 1, m: 100 }, r: ["ep"], nu: function (v) { return v < 1 ? v * 100 : v; } }, fer: 1 },
  ouvrage: { D: { u: { m: 100, cm: 1 }, r: ["diam"] }, L: { u: { m: 100, cm: 1 }, r: ["dist"] }, l: { u: { m: 100, cm: 1 }, r: ["larg"] }, H: { u: { m: 100, cm: 1 }, r: ["haut", "prof"] }, e: { u: { cm: 1, m: 100, mm: .1 }, r: ["ep"] }, fer: 1 }
};
var REQ = { ecoul: ["tube", "i"], dn: ["Q", "i"], eu: ["pop"], ep: ["A", "i"], aval: ["tube", "Q", "L", "h1", "z2"], pompe: ["Q", "hg", "L", "tube"], belier: ["tube", "V", "L"], toupie: ["V"], tranchee: ["tube", "L", "p1"], mire: ["zr", "lr", "fe", "i", "L"], resv: ["S", "h1"], decant: ["Q", "La", "l", "h"], mur: ["H", "L", "e"] };
var TRIG = [["mire", /ميره|\bmire\b/], ["belier", /ضربه|belier|مطرق/], ["pompe", /مضخ|pomp|hmt/], ["toupie", /شاحن|toupie|malaxeur|توبي|كاميون|(?:صب|نصب)\S* \S*\d/], ["ep", /مطر|امطار|pluie|pluvia/], ["eu", /ساكن|نسمه|سكان|شخص|اشخاص|\bhab|سكن|logement/], ["tranchee", /خندق|حفر|tranchee|fouille|deblai/], ["decant", /ترسيب|decant/], ["resv", /يمتل|ملء|يعمر|يفرغ|تفريغ|vidange|rempli/], ["mur", /(?:جدار|حيط|voile|\bmur\b).*(?:يكفي|يتحمل|كاف|فحص|suffi|tient)|(?:يكفي|يتحمل|suffi).*(?:جدار|voile)/], ["aval", /ضغط.*(?:نهايه|وصول|طرف)|pression.*(?:aval|arrivee|bout)/]];
function remplit(tool, o, prev) { // ← {args, reste} : كل رقم لخانة واحدة
  var S = SLOT[tool], g = {}, reste = [], K = Object.keys(S).filter(function (k) { return S[k].u || S[k].r; });
  if (S.tube) { var t = matiere(o, S.tube === "p"); if (t) g.tube = t; else if (o.dn !== null) reste.push("DN" + o.dn); } else if (o.dn !== null) reste.push("DN" + o.dn);
  if (S.fer) o.fer.forEach(function (f) { if (/v/.test(f.s)) { g.dv = f.d; g.tv = f.t; } if (/h/.test(f.s)) { g.dh = f.d; g.th = f.t; } }); else if (o.fer.length) reste.push("Ø"); if (S.fer && o.nap) g.nap = o.nap;
  o.n.forEach(function (n) {
    var c = K.filter(function (k) { return g[k] === undefined; }).map(function (k) { var x = S[k], f, p = 0; if (n.u) { f = x.u && x.u[n.u]; if (f == null) return null; p += 2; } else { if (!x.r || x.r.indexOf(n.r) < 0 || !n.r) return null; f = 1; } if (x.r) { if (n.r && x.r.indexOf(n.r) >= 0) p += 3; else if (!n.r && (x.r.indexOf("") >= 0 || x.un && /رفع/.test(o.s) && o.n.filter(function (y) { return y.u === "m"; }).length === 1)) p += 1; else if (!(prev && n.u)) return null; } if (x.e) p += x.e === n.e ? 2 : n.e ? -9 : 0; return p < 0 ? null : { k: k, f: f, p: p }; }).filter(Boolean).sort(function (x, y) { return y.p - x.p; });
    if (!c.length || (c.length > 1 && c[0].p === c[1].p && !/^p[12]$/.test(c[0].k))) { reste.push(n.brut); return; }
    var x = c[0], v = n.v * x.f; if (!n.u && tool === "ouvrage") v = x.k === "e" ? (v < 1 ? v * 100 : v) : v < 12 ? v * 100 : v; if (!n.u && S[x.k].nu) v = S[x.k].nu(v); g[x.k] = +v.toFixed(6);
  });
  return { args: g, reste: reste };
}

/* ───── 5. الميل: منسوبان، مسافة، ميل ───── */
var MIEL = /ميل|انحدار|pente|slope|منحدر|ينحدر/, COTE = /منسوب|مناسيب|\bcotes?\b|niveau|نازل|ينزل|هبوط|نزول|denivel|الارض/;
function pente(o) {
  var s = o.s, P = o.n.filter(function (n) { return n.u === "pct"; }), N = o.n.filter(function (n) { return n.u !== "pct"; }), i = P.length ? P[0].v : null, dem = /(?:كم|شحال|ما هي?|احسب|quelle?)\s*(?:هي\s*)?(?:ال)?(?:مساف|طول|distance|longueur)/.test(s);
  if (P.length > 1 || o.fer.length || o.dn !== null || o.dims.length || N.some(function (n) { return ["m", null, "cm", "mm", "km"].indexOf(n.u) < 0; })) return null;
  var km = function (n) { return n.u === "km" ? n.v * 1000 : n.v; }, di = N.filter(function (n) { return n.r === "dist" || n.u === "km"; }); if (di.length > 1) return null; di = di[0]; var R = N.filter(function (n) { return n !== di; }), dz = R.filter(function (n) { return n.u === "cm" || n.u === "mm" || n.r === "dz" && R.length === 1; });
  if (dz.length === 1 && R.length === 1 && di && i === null) return { za: +(dz[0].v / (dz[0].u === "cm" ? 100 : dz[0].u === "mm" ? 1000 : 1)).toFixed(6), zb: 0, L: km(di), i: null, dz: 1 };
  if (dz.length === 1 && R.length === 1 && di && i !== null || dz.some(function (n) { return n.u; })) return null;
  if (R.length === 1 && !di && i !== null && !dem && R[0].r !== "cote" && !R[0].e) return { za: +(i * km(R[0]) / 100).toFixed(6), zb: 0, L: km(R[0]), i: null, dz: 1 };
  if (R.length === 0 && di && i !== null) return { za: +(i * km(di) / 100).toFixed(6), zb: 0, L: km(di), i: null, dz: 1 };
  if (R.length === 2) { var A = R[0].v, B = R[1].v; if (R[0].e === "fin" && R[1].e === "deb") { A = R[1].v; B = R[0].v; } if (di) return { za: A, zb: B, L: km(di), i: i }; if (i !== null && dem) return { za: A, zb: B, L: null, i: i }; return null; }
  if (R.length === 1 && di && i !== null) return R[0].e === "fin" ? { za: null, zb: R[0].v, L: km(di), i: i } : { za: R[0].v, zb: null, L: km(di), i: i };
  return null;
}

/* ───── 6. السؤال ← أداة وقيمها ───── */
var DEMANDE = /كم|شحال|حول|تحويل|يساوي|تعطي|يعطي|convert|combien|\ben\b/, CU = { bar: "bar", mce: "mCE", lps: "l/s", m3j: "m³/j", ha: "ha", km: "km" }, DIA = [6, 8, 10, 12, 14, 16, 20, 25, 32, 40];
function local(q) {
  var o = lire(q), s = o.s, sec = ouvrage(s), i, t = null, hyp = [];
  for (i = 0; i < TRIG.length; i++) if (TRIG[i][1].test(s)) { t = TRIG[i][0]; break; }
  // هياكل بأبعادها: واحد أو عدة، مع العدد
  if (sec && o.dims.length && !/ضغط|pression|يكفي|يتحمل|\bbar\b|بار(?![\u0600-\u06ff])/.test(s) && (!t || t === "decant" || t === "resv" && !o.n.some(function (n) { return n.u === "lps"; }))) {
    var ok = true, fin = 0, prec = sec, L = o.dims.map(function (d) { var av = o.t.slice(fin, d.at), x = ouvrage(av) || prec, m = av.match(NB); prec = x; fin = d.fin; if (d.v.length === 2 && x !== "dall" && x !== "resC" && o.dims.length === 1) return { sec: x, n: m ? +m[1] : 1, dims: d.v, h: 1 }; if (d.v.length < (x === "dall" ? 2 : 3)) ok = false; return { sec: x, n: m ? +m[1] : 1, dims: d.v }; });
    var ex = remplit("ouvrage", Object.assign({}, o, { n: o.n.filter(function (n) { return !NB.test(n.brut + n.a) && !/^\s*(?:مشعب|مشاع|regard|خزان|صندوق|صنادي|حوض|احواض|غرف|بلاط)/.test(n.a); }) })); if (!ok || ex.reste.length) return null; if (L[0].h) { if (ex.args.H === undefined) return { sec: L[0].sec, v: Object.assign({ L: L[0].dims[0], l: L[0].dims[1] }, ex.args), manque: ["H"] }; L[0].dims = L[0].dims.concat(ex.args.H); delete L[0].h; } else if (ex.args.H !== undefined || ex.args.L !== undefined || ex.args.l !== undefined) return null; delete ex.args.L; delete ex.args.l; delete ex.args.H;
    return L.length === 1 && L[0].n === 1 ? { sec: L[0].sec, dims: L[0].dims, plus: ex.args } : { liste: L, plus: ex.args };
  }
  if (o.dims.length === 1 && o.dims[0].v.length === 3 && !o.n.length && !o.fer.length && /حجم|volume|خرسان|صب|beton|حفر|خندق/.test(s)) return { vol: o.dims[0].m && o.dims[0].m.some(function (x) { return x < 12; }) ? o.dims[0].m : o.dims[0].v.map(function (x) { return +(x / 100).toFixed(5); }) };
  if (o.dims.length) return null;
  // حديد: وزن سيخ
  if (/سيخ|اسياخ|barres?\b|قضيب|قضبان|حديد|تشابك|recouv|خطاف|crochet/.test(s) + (o.d !== null && /وزن|poids/.test(s)) && !sec && !t) {
    var D = o.d, nb = null, Lg = null, X = o.n.filter(function (n) { if (/^\s*(?:سيخ|اسياخ|barres?|قضيب|قضبان)/.test(n.a) && !n.u) { nb = n.v; return false; } if (n.u === "m") { Lg = n.v; return false; } if (D === null && (!n.u || n.u === "mm") && DIA.indexOf(n.v) >= 0) { D = n.v; return false; } return true; }); if (o.dn !== null && D === null && DIA.indexOf(o.dn) >= 0) { D = o.dn; o.dn = null; }
    if (D && !X.length && !o.fer.length && o.dn === null) return { acier: D, L: Lg, n: nb };
  }
  if (t === "eu") { var lg = o.n.filter(function (n) { return n.u === "log"; }), hb = o.n.filter(function (n) { return n.u === "hab"; }); if (lg.length) { if (lg.length === 1 && hb.length === 1 && o.n.length === 2) return { tool: "eu", args: { pop: lg[0].v * hb[0].v }, hyp: [lg[0].v + " × " + hb[0].v] }; return { tool: "eu", args: {}, manque: ["pop"] }; } if (!hb.length) t = null; }
  // هيكل بالكلمات: طول وعرض وعمق
  if (sec && !t && !o.n.some(function (n) { return n.u === "pct"; }) && !/ضغط|pression|يكفي|يتحمل|\bbar\b|بار(?![\u0600-\u06ff])/.test(s)) {
    var w = remplit("ouvrage", o), g = w.args; if (w.reste.length || !o.n.length) return null; if (g.D !== undefined && (sec === "resR" || sec === "resC")) sec = "resC"; var ne = sec === "resC" ? ["D", "H"] : sec === "dall" ? ["L", "l"] : ["L", "l", "H"], mq = ne.filter(function (k) { return g[k] === undefined; }); if (mq.length === ne.length || g.H > 1500 || g.e > 100) return null; return mq.length ? { sec: sec, v: g, manque: mq } : { sec: sec, v: g };
  }
  if (t) {
    var r = remplit(t, o); if (r.reste.length) return null; g = r.args; if (t === "mur" && !o.fer.length) return null;
    if (t === "tranchee" && g.p1 !== undefined && g.p2 === undefined) { g.p2 = g.p1; hyp.push("p2=p1"); } if (t === "tranchee" && g.tube && !DIT.test(s)) hyp.push("mat"); if (t === "pompe" && g.tube && o.pn === null && g.tube.mat === "pe10") hyp.push("pn10");
    if (!o.n.length && !g.tube) return null; mq = (REQ[t] || []).filter(function (k) { return g[k] === undefined; }); return mq.length ? { tool: t, args: g, manque: mq, hyp: hyp } : { tool: t, args: g, hyp: hyp };
  }
  var pc = o.n.filter(function (n) { return n.u === "pct"; }), Q = o.n.filter(function (n) { return n.u === "lps"; }), ms = o.n.filter(function (n) { return n.u === "m" || n.u === "km"; });
  if (o.fer.length) return null;
  if (o.dn !== null && pc.length) { r = remplit("ecoul", o); if (r.reste.length || !r.args.tube) return null; return { tool: "ecoul", args: Object.assign({ Q: null }, r.args), hyp: DIT.test(s) ? [] : ["mat"] }; }
  if (o.dn === null && Q.length === 1 && pc.length === 1 && o.n.length === 2) return { tool: "dn", args: { Q: Q[0].v, i: pc[0].v, mat: /pvc/.test(s) ? "pvc" : /خرسان|beton|buse/.test(s) ? "beton" : "annele" }, hyp: DIT.test(s) ? [] : ["mat"] };
  if (o.dn !== null && Q.length === 1 && ms.length === 1 && o.n.length === 2 && T.PE[o.dn]) return { pdc: { Q: Q[0].v, dn: o.dn, pn: o.pn === 16 ? 16 : 10, L: ms[0].u === "km" ? ms[0].v * 1000 : ms[0].v } };
  if (o.dn === null && o.n.length === 1) { var n0 = o.n[0]; if ((n0.u === "m" || n0.u === null) && /ضغط|pression|بار|\bbar\b/.test(s) && !MIEL.test(s)) return { tool: "conv", args: { v: n0.v, un: "mCE" } }; if (CU[n0.u] && DEMANDE.test(s)) return { tool: "conv", args: n0.u === "lps" && n0.brut !== n0.v ? { v: n0.brut, un: "m³/h" } : { v: n0.v, un: CU[n0.u] } }; }
  if (MIEL.test(s) || COTE.test(s) || /بدايه/.test(s) && /نهايه/.test(s)) { var p = pente(o); if (p) { var dz = p.dz; delete p.dz; return { tool: "pente", args: dz ? Object.assign(p, { pas: null }) : p, dz: dz }; } }
  return null;
}

/* ───── 7. سؤال متابعة: «وإذا كان الميل 2%؟» ───── */
var SUIV = /^(?:و ?)?(?:اذا|لو|لوكان|ماذا لو|كون|وب|بدل|غير|طيب|et si|et avec|et pour|si on|avec)\b|^و(?:اذا|لو|ب|مع)|^(?:اذا|لو|بدل|غير|طيب)/;
function suite(q, prev) { // prev: {tool,args} أو {sec,v} ← نفس الشكل بالقيمة الجديدة
  if (!prev) return null; var o = lire(q); if (!SUIV.test(o.s) || !(o.n.length || o.dn !== null || o.fer.length || DIT.test(o.s) || o.pn !== null) || o.dims.length) return null;
  if (prev.sec) { var w = remplit("ouvrage", o, true); if (w.reste.length || !Object.keys(w.args).length) return null; return { sec: prev.sec, v: Object.assign({}, prev.v, w.args), chg: Object.keys(w.args) }; }
  if (prev.tool === "pente") { var P = {}, bad = false; o.n.forEach(function (n) { if (n.u === "pct" && P.i === undefined) P.i = n.v; else if ((n.r === "dist" || n.u === "km") && P.L === undefined) P.L = n.u === "km" ? n.v * 1000 : n.v; else if (n.u === "m" || n.u === null) { if (n.e === "fin" && P.zb === undefined) P.zb = n.v; else if (n.e === "deb" && P.za === undefined) P.za = n.v; else bad = true; } else bad = true; }); if (bad || o.dn !== null || !Object.keys(P).length) return null; var g = Object.assign({}, prev.args, P), four = ["za", "zb", "L", "i"].filter(function (k) { return g[k] != null; }); if (four.length > 3) { var drop = ["i", "zb", "L", "za"].filter(function (k) { return P[k] === undefined; })[0]; g[drop] = null; } return { tool: "pente", args: g, chg: Object.keys(P) }; }
  if (!SLOT[prev.tool]) return null; var S = SLOT[prev.tool], r = remplit(prev.tool, Object.assign({}, o, S.tube && o.dn === null && prev.args.tube && (DIT.test(o.s) || o.pn !== null) ? { dn: prev.args.tube.dn } : {}), true);
  if (S.tube && r.args.tube && !DIT.test(o.s) && o.pn === null && prev.args.tube && a(prev.args.tube.mat, r.args.tube.dn)) r.args.tube.mat = prev.args.tube.mat; if (prev.tool === "dn" && DIT.test(o.s)) r.args.mat = /pvc/.test(o.s) ? "pvc" : /خرسان|beton|buse/.test(o.s) ? "beton" : "annele";
  if (r.reste.length || !Object.keys(r.args).length) return null; return { tool: prev.tool, args: Object.assign({}, prev.args, r.args), chg: Object.keys(r.args) };
}

var NLU = { matiere: function (txt) { return matiere(lire(txt), false); }, nz: nz, lire: lire, local: local, suite: suite, ouvrage: ouvrage, REQ: REQ };
root.NLU = NLU; if (typeof module !== "undefined" && module.exports) module.exports = NLU;
})(typeof window !== "undefined" ? window : globalThis);
