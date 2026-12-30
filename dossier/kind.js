/* EGTPH — ما هذه الوثيقة؟ وأين مكانها في ملف المؤسسة؟ (30/12/2026، المسير: «وما قلته لك عن القراءة والفرز في ملف المؤسسة»)
   النوع يُعرف من عنوان الورقة نفسها، لا من كلمة داخلها: بطاقة NIF فيها «registre de commerce»، وشهادة العمل فيها رقم CNAS.
   القراءة من قواعد مكتب الأمانة (../amana/rules.js: العنوان، الرسالة، التواريخ، وثائق المركبات)، وهنا ما ينقصها فقط. ما لا يُعرف يقيناً يبقى «غير مؤكد». */
(function (G) {
  "use strict";
  var R = function () { return G.AMRules; }, glue = function (r) { return new RegExp(r.source.replace(/\\s\+/g, "\\s*"), "g"); };
  /* عنوان كل نوع، على نص مطبّع بـ AMRules.norm (ة←ه، أ←ا، ئ←ي، بلا حركات ولا accents) */
  /* أخطاء قراءة تتكرر في الخط العربي: شبادة، شمادة، الحوية، غابة، الانتاء */
  function clean(t) { return R().norm(t).replace(/(^|[\s:(])ش[بمتنيهث]{1,2}ا?د?[اه]?ده?(?=\s)/gm, "$1شهاده").replace(/كشف\s+(حول\s+)?ال\S{0,2}و[يب]ه/g, "كشف الهويه").replace(/غا[بنت]ه/g, "غايه").replace(/انت\S{0,3}اء(?=\s|:|$)/g, "انتهاء").replace(/mise\s+\S{0,4}\s*jour/g, "mise a jour"); }
  var T = {
    registre_commerce: /مستخرج\s+(?:من\s+)?(?:ال)?سجل\s+(?:ال)?تجاري|extrait\s+d[eu]\s+registre\s+d[eu]\s+commerce/,
    nif: /بطاقه\s+(?:رقم\s+)?(?:ال)?تعريف\s+(?:ال)?جبايي|(?:carte|certificat|attestation)\s+d'?\s*(?:immatriculation|identification)\s+fiscale/,
    nis: /(?:بطاقه|اشعار|اعلام)\s+(?:ب|رقم\s+)?(?:ال)?تعريف\s+(?:ال)?احصايي|(?:avis|carte|attestation)\s+d'?\s*identification\s+statistique/,
    extrait_role: /مستخرج\s+(?:من\s+)?(?:ال)?(?:جداول|جدول|ضرايب)|extrait\s+d[eu]s?\s+roles?/,
    maj: /attestation\s+de\s+mise\s+a\s+jour|شهاده\s+(?:ال)?(?:تحيين|استيفاء|اداء\s+(?:ال)?(?:مستحقات|اشتراكات))/,
    qualification: /شهاده\s+(?:ال)?تاهيل\s+و?\s*(?:ال)?تصنيف|certificat\s+de\s+qualification/,
    bilan: /bilan\s*\(?\s*(?:actif|passif|comptable|financier|fiscal)|(?:tableau\s+d[eu]s?\s+)?comptes?\s+de\s+resultats?|(?:ال)?ميزانيه\s+(?:ال)?(?:خت|مال|محاسب|اصول|خصوم)|(?:ال)?حصيله\s+(?:ال)?ماليه/,
    rib: /releve\s+d'?\s*identite\s+bancaire|كشف\s+(?:حول\s+)?(?:ال)?هويه\s+(?:ال)?(?:بنكيه|مصرفيه)/,
    affiliation: /attestation\s+d'?\s*affiliation|شهاده\s+(?:ال)?انتساب/,
    das: /declaration\s+annuelle\s+des\s+salaires|تصريح\s+(?:ال)?سنوي\s+(?:ب|بال)?(?:ال)?اجور/,
    diplome: /شهاده\s+(?:ال)?(?:ليسان|ماستر|دكتوراه|مهندس|تقني|نجاح|كفاء|تكوين|دراسات|بكالوريا)|(?:^|\s)diplome\s+(?:d|de|national)|attestation\s+provisoire\s+de\s+succes|attestation\s+de\s+formation/,
    attestation_travail: /(?:attestation|certificat)\s+de\s+travail|شهاده\s+(?:ال)?عمل(?!\S)/,
    experience: /attestation\s+d'?\s*experience|شهاده\s+(?:ال)?خبره/,
    cni: /بطاقه\s+(?:ال)?تعريف\s+(?:ال)?وطني|carte\s+nationale\s+d'?\s*identite/,
    carte_grise: /certificat\s+d'?\s*immatriculation(?!\s*fiscale)|بطاقه\s+(?:ال)?ترقيم|carte\s+grise/,
    assurance: /attestation\s+d'?\s*assurance|شهاده\s+(?:ال)?تامين/,
    controle_technique: /محضر\s+(?:ال)?مراقبه\s+(?:ال)?تقنيه|(?:proces[\s-]*verbal\s+de\s+)?controle\s+technique/,
    pv: /محضر\s+(?:ال)?(?:معاينه|خبره|اثبات)|proces[\s-]*verbal\s+(?:d'?\s*expertise|de\s+constat)|constat\s+d'?\s*huissier/,
    facture: /(?:^|\s)فاتوره(?!\S)|(?:^|\s)facture\s*(?:n|:|\d|pro|$)/,
    bonne_execution: /ش\S{2,4}\s+(?:\S{1,3}\s+)?(?:ال)?حسن\s+(?:ال)?(?:تنفيذ|انجاز)|attestation\s+de\s+bonne\s+execution/
  };
  Object.keys(T).forEach(function (k) { T[k] = glue(T[k]); });
  var NAME = { registre_commerce: "السجل التجاري", nif: "بطاقة NIF", nis: "بطاقة NIS", extrait_role: "مستخرج الجداول", cnas: "شهادة CNAS", casnos: "شهادة CASNOS", cacobatph: "شهادة CACOBATPH", qualification: "شهادة التأهيل والتصنيف", bilan: "الحصيلة المالية", rib: "كشف الهوية البنكية", affiliation: "انتساب عامل", das: "التصريح السنوي بالأجور", diplome: "شهادة دراسية", attestation_travail: "شهادة عمل", experience: "شهادة خبرة", cni: "بطاقة تعريف", carte_grise: "بطاقة رمادية", assurance: "تأمين", controle_technique: "مراقبة تقنية", pv: "محضر خبرة أو معاينة", facture: "فاتورة", bonne_execution: "شهادة حسن التنفيذ" };
  /* CNAS وCASNOS وCACOBATPH لها العنوان نفسه: الصندوق المكتوب يحسم */
  function fund(x) { return /c\.?\s?a\.?\s?s\.?\s?n\.?\s?o\.?\s?s|غير\s*(?:ال)?اجراء|non[\s-]*salaries/.test(x) ? "casnos" : /cacobat|عطل\s*(?:ال)?مدفوعه|conges\s*payes/.test(x) ? "cacobatph" : /cnas|assurances\s*sociales|(?:ال)?تامينات\s*(?:ال)?اجتماعيه/.test(x) ? "cnas" : ""; }
  /* ← [{t, s, pos, title: سطر قصير في أعلى الورقة}] الأقوى أولاً */
  function titles(x) {
    var o = []; Object.keys(T).forEach(function (k) { var m, best = null; T[k].lastIndex = 0;
      while ((m = T[k].exec(x))) { if (!m[0]) { T[k].lastIndex++; continue; } var p = m.index + /^\s*/.exec(m[0])[0].length, a = x.lastIndexOf("\n", p - 1) + 1, b = x.indexOf("\n", m.index + m[0].trimEnd().length); if (b < 0) b = x.length;
        var line = x.slice(a, b).trim(), pre = x.slice(a, p).replace(/[^\p{L}]/gu, ""), short = line.length <= m[0].trim().length + 34 && pre.length <= 22 && !/(?:مرفق|نسخ[هة]|طلب|بناء|وفقا|ملف|اضاف)/.test(x.slice(a, p)), s = 10 * (1 + 1.5 * Math.exp(-p / 420)) * (short ? 1.7 : .45);
        if (!best || s > best.s) best = { s: s, pos: p, title: short && p < Math.max(520, x.length * .6) }; }
      if (best) o.push(Object.assign({ t: k }, best)); });
    o.forEach(function (z) { if (z.t === "maj") { z.t = fund(x) || "cnas"; if (!fund(x)) z.title = false; } }); return o.sort(function (p, q) { return q.s - p.s; }); }
  /* ← {type, sure, title: عُرف من عنوانه، other: اسم ورقة لا مكان لها في ملف المؤسسة}. base: القرار القديم (الكلمات وما تعلّمه البرنامج) لورقة ضاع عنوانها */
  function of(text, base) {
    var A = R(), t = String(text || ""), b = base || { type: null, sure: false }; if (!A || !t.trim()) return b; var x = clean(t), L = titles(x), f = L[0], g = L[1], lt = A.letter(t);
    if (lt && !(f && f.title && f.pos < lt.a)) return { type: null, sure: true, title: true, other: "رسالة أو طلب" };
    if (f && f.title) { var near = L.filter(function (z) { return z !== f && z.title && z.s > f.s * .8; }); return { type: f.t, sure: !near.length, title: true, by: "العنوان", alt: near.map(function (z) { return z.t; }) }; }
    var v = A.vehType(x); if (v) return { type: { cg: "carte_grise", vas: "assurance", ct: "controle_technique" }[v.t], sure: v.n >= 5, by: "الخانات" };
    var c = A.classify(t); if (c.sure && /^(?:rprov|rdef|dprov|ddef|main|stop|repr|ods|avn|irs|att|dec|sit|caut|dmain|anc|aao|ouv|res|idh|mar|decl|rel|tec|plan|bpu|dqe)$/.test(c.t)) return { type: null, sure: true, title: true, other: A.T[c.t][0] };
    var fu = fund(x); if ((fu === "casnos" || fu === "cacobatph") && /valable|صالحه|a\s*jour/.test(x)) return { type: fu, sure: false, by: "اسم الصندوق" };
    if (f && (!g || f.s > g.s * 1.5)) return { type: f.t, sure: false, by: "ذُكر فيها" };
    return Object.assign({}, b, { sure: false }); }

  /* ---------- التاريخ ونهاية الصلاحية ---------- */
  var D = "(\\d{1,2}\\s?[\\/.\\-]\\s?\\d{1,2}\\s?[\\/.\\-]\\s?20\\d\\d|20\\d\\d\\s?[\\/.\\-]\\s?\\d{1,2}\\s?[\\/.\\-]\\s?\\d{1,2})", LAST = new RegExp("(?:valable[^.]{0,40}?jusqu\\S*\\s*(?:a|au|le)?|expire\\s*(?:le)?|date\\s*d'?\\s*expiration|صالحه?\\s*(?:لغايه|ال[يى]\\s*[^\\s\\d:]{0,6}|حتي)|(?:تاريخ\\s*)?(?:ال)?انتهاء(?:\\s*(?:ال)?صلاحيه)?|(?:ال)?صلاحيه\\s*ال[يى])\\s*:?\\s*" + D, "g");
  /* نهاية الصلاحية المكتوبة صراحة. تاريخان مختلفان ← q (غير مؤكد) */
  function last(text) { var A = R(); if (!A) return { d: "" }; var x = clean(text).replace(/\s+/g, " "), m, o = []; LAST.lastIndex = 0; while ((m = LAST.exec(x))) { var d = (A.dates(m[1])[0] || {}).d; if (d && o.indexOf(d) < 0) o.push(d); } if (o.length > 1) return { d: "", q: true };
    if (o[0]) return { d: o[0] }; var i = x.search(/صلاحيه\s*من|(?:valable|validite)\s*du/); if (i >= 0) { var P = A.dates(x.slice(Math.max(0, i - 24), i + 70)).map(function (z) { return z.d; }).sort(); if (P.length === 2 && P[0] < P[1]) return { d: P[1], from: P[0] }; } return { d: "" }; }
  /* تاريخ إصدار الوثيقة: آخر تاريخ مضى، ويؤكده أن يُكتب قبله «حرر في» أو «Fait le»، أو أن يتفق معه مكتب الأمانة */
  var AM = { extrait_role: "role", cnas: "cnas", casnos: "casnos", cacobatph: "cacob", qualification: "qual", registre_commerce: "rc", nif: "nif", nis: "nis", facture: "fac", pv: "pv", bonne_execution: "bex" };
  var NOT = /(?:a\s*jour|naissance|(?:^|\s)nee?\s*le|ميلاد|مولود|recrut\S*|clos|depuis|منذ|cotisations|اشتراكات\S*|بدايه|exercice)[^\d]{0,46}$/; // تاريخ حدث داخل الورقة، لا تاريخها
  function date(type, text, today, fin) { var A = R(); if (!A) return { d: "" }; var x = A.norm(text), L = A.dates(text).filter(function (z) { return z.d <= today && z.d !== fin && !NOT.test(x.slice(Math.max(0, z.i - 70), z.i).replace(/\n/g, " ")); }), d = L.map(function (z) { return z.d; }).sort().pop() || ""; if (!d && G.EGTPHDoc) { d = G.EGTPHDoc.datesIn(A.nd(text)).filter(function (z) { return z <= today && z !== fin; }).pop() || ""; return { d: d, sure: false }; } if (!d) return { d: "" };
    var lab = L.some(function (z) { return z.d === d && /(?:fait|delivre\S*|etabli\S*|date|(?:^|[^\p{L}])le|(?:^|[^\p{L}])du|حرر|سلم\S*|اصدار|(?:^|[^\p{L}])في|بتاريخ)[^\d\n]{0,34}$/u.test(x.slice(Math.max(0, z.i - 60), z.i)); });
    return { d: d, sure: lab || AM[type] && A.pickDate(AM[type], text, [], today).d === d || false }; }

  /* ---------- لمن هي؟ أرقام المؤسسة المحفوظة في الهاتف (EGTPHCompany) تُقارن هنا، ولا تُكتب في أي مكان ---------- */
  function far(a, b) { if (Math.abs(a.length - b.length) > 1) return 9; var i, j, p = [], q; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { q = [i]; for (j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
  /* ← "ours" رقم المؤسسة فيها، "other" فيها رقم جبائي آخر وحده، "" لا يُعرف */
  function owner(text, co) { var A = R(), x = A ? A.nd(text) : String(text), dg = function (s) { return String(s || "").replace(/\D/g, ""); }, n = dg((co || {}).nif), N = (x.replace(/(\d) (?=\d)/g, "$1").match(/(?<!\d)\d{15}(?!\d)/g) || []), all = dg(x); if (n.length !== 15) return "";
    if (N.some(function (v) { return far(v, n) <= 1; }) || [co.nis, co.cnas, co.rc].map(dg).some(function (v) { return v.length >= 8 && all.indexOf(v) >= 0; })) return "ours"; return N.length && N.every(function (v) { return far(v, n) > 4; }) ? "other" : ""; }

  /* ---------- نفس الورقة مرتين؟ بصمة من أرقامها وتواريخها، مخلوطة فلا تُقرأ منها الأرقام ---------- */
  function mix(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function print(text) { var A = R(); if (!A) return null; var x = A.nd(text), n = {}, d = {}; (x.replace(/(\d)[ .](?=\d{3}(?!\d))/g, "$1").match(/\d{4,}/g) || []).forEach(function (v) { if (!/^(?:19|20)\d\d$/.test(v)) n[mix(v)] = 1; }); A.dates(text).forEach(function (z) { d[z.d] = 1; }); var l = {}; (x.replace(/(\d)[ \-](?=\d)/g, "$1").match(/\d{12,}/g) || []).forEach(function (v) { l[mix(v)] = 1; }); return { n: Object.keys(n).sort(), d: Object.keys(d).sort(), l: Object.keys(l) }; }
  function same(a, b) { if (!a || !b || a.n.length < 2 || b.n.length < 2 || !a.d.length || a.d.join() !== b.d.join()) return false; var h = a.n.filter(function (v) { return b.n.indexOf(v) >= 0; }).length; return h / (a.n.length + b.n.length - h) >= .8; }

  /* قراءتان للورقة نفسها: العنوان من التي قرأته، والتاريخ المؤكد هو المتفق عليه. اختلافهما ← غير مؤكد */
  function two(t1, t2, base, today) {
    var a = of(t1, base), b = t2 ? of(t2, base) : null, k = !b ? a : a.title && b.title ? (a.type === b.type ? Object.assign({}, a, { sure: a.sure || b.sure }) : Object.assign({}, a, { sure: false, alt: [b.type] })) : b.title && !a.title ? (a.sure && a.type !== b.type ? Object.assign({}, b, { sure: false }) : b) : a;
    var f1 = last(t1), f2 = t2 ? last(t2) : { d: "" }, f = f1.d && f2.d && f1.d !== f2.d ? { d: "", q: true, seen: [f1.d, f2.d] } : f1.d ? f1 : f2.d ? f2 : { d: "", q: f1.q || f2.q }, d1 = date(k.type, t1, today, f.d), d2 = t2 ? date(k.type, t2, today, f.d) : { d: "" };
    f = Object.assign({}, f, { twice: !!(f1.d && f1.d === f2.d) }); var d = d1.d && d2.d ? (d1.d === d2.d ? { d: d1.d, sure: true } : d1.sure !== d2.sure ? { d: (d1.sure ? d1 : d2).d, sure: false } : { d: d1.d, sure: false }) : d1.d ? d1 : d2;
    return { k: k, fin: f, date: d }; }

  /* قسم كل نوع في ملف المؤسسة. ما ليس هنا لا يُحكم عليه */
  var CAT = { registre_commerce: "jur", nif: "jur", nis: "jur", extrait_role: "fis", casnos: "para", qualification: "qual", rib: "rib", bilan: "bilan", das: "das", pv: "matdoc", facture: "matfact" }, OUT = { cnas: "العمال", cacobatph: "العمال", affiliation: "العمال" };
  /* ماء أو تطهير، من اسم المشروع نفسه. الاثنان معاً أو لا شيء ← "" */
  function works(s) { var A = R(), x = A ? A.norm(s || "") : String(s || ""), w = /(?:ال|لل)شرب|eau\s*potable|(?:^|\W)aep(?:\W|$)/.test(x), a = /تطهير|صرف\s*(?:ال)?صحي|مياه\s*(?:ال)?(?:قذره|مستعمله)|assainissement/.test(x); return w === a ? "" : w ? "abe_aep" : "abe_ass"; }
  G.EGTPHKind = { of: of, two: two, titles: titles, last: last, date: date, owner: owner, print: print, same: same, works: works, CAT: CAT, OUT: OUT, NAME: NAME };
})(window);
