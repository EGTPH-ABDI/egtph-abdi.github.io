/* EGTPH — قواعد مكتب الأمانة (بلا شاشة، تُختبر وحدها): نوع الوثيقة، التاريخ، المشروع، فصل صفحات PDF، حساب الوضعيات والملاحق، رقم الإرسال. */
(function (G) {
  "use strict";
  /* ---------- النص ---------- */
  function nd(s) { return String(s == null ? "" : s).replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[\u06f0-\u06f9]/g, function (c) { return c.charCodeAt(0) - 1776; }); }
  function norm(s) { return nd(s).toLowerCase().normalize("NFKC").normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640\u200e\u200f\u202a-\u202e]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[’`´]/g, "'").replace(/œ/g, "oe"); }
  /* ---------- أنواع الوثائق: [الاسم، صادر/وارد، القوة، العبارات] ---------- */
  var T = {
    rprov: ["محضر الاستلام المؤقت", "in", 12, /\S{0,2}ضر\s+(?:معاينه\s+و?\s*)?(?:ال)?(?:ا?ستلام|تسليم)\s+(?:ال)?(?:اشغال\s+)?(?:ال)?موقت|(?:p\.?\s?v\.?|proces[\s-]*verbal)\s+(?:de\s+)?(?:la\s+)?reception\s+provisoire/],
    rdef: ["محضر الاستلام النهائي", "in", 12, /\S{0,2}ضر\s+(?:معاينه\s+و?\s*)?(?:ال)?(?:ا?ستلام|تسليم)\s+(?:ال)?(?:اشغال\s+)?(?:ال)?نها[يء]+ي|(?:p\.?\s?v\.?|proces[\s-]*verbal)\s+(?:de\s+)?(?:la\s+)?reception\s+definitive/],
    dprov: ["طلب الاستلام المؤقت", "out", 11, /طلب\s+(?:ال|اجراء\s+ال|اجراء\s+)?استلام\s+(?:ال)?(?:اشغال\s+)?(?:ال)?موقت|demande\s+(?:de\s+)?(?:la\s+)?reception\s+provisoire/],
    ddef: ["طلب الاستلام النهائي", "out", 11, /طلب\s+(?:ال|اجراء\s+ال|اجراء\s+)?استلام\s+(?:ال)?(?:اشغال\s+)?(?:ال)?نها[يء]+ي|demande\s+(?:de\s+)?(?:la\s+)?reception\s+definitive/],
    main: ["رفع اليد عن الكفالة", "in", 11, /رفع[\s|]*ا?ليد|main[\s-]*levee/],
    stop: ["أمر بتوقيف الأشغال", "in", 12, /امر\s+(?:ب|بال)?(?:خدمه\s+)?(?:رقم\s*\S+\s+)?(?:ب|بال|ل)?(?:توقيف|توقف|ايقاف)|خدمه\s+رقم\s*\S{1,3}\s+(?:ب|ل)?(?:توقيف|ايقاف)|ordre\s+(?:de\s+service\s+)?(?:d'|de\s+)?arret|ods\s+d'arret/],
    repr: ["أمر باستئناف الأشغال", "in", 12, /امر\s+(?:ب|بال)?(?:خدمه\s+)?(?:رقم\s*\S+\s+)?(?:ب|بال|ل)?(?:است\S{1,3}ناف)|خدمه\s+رقم\s*\S{1,3}\s+(?:ب|ل)?است\S{1,3}ناف|ordre\s+(?:de\s+service\s+)?de\s+reprise|ods\s+de\s+reprise/],
    ods: ["أمر بالخدمة", "in", 10, /امر\s+(?:ب|بال|ال)(?:خدمه|عمل)(?=\s|$)|(?:^|\s)بالخدمه\s+رقم|(?:^|\s)(?:ال)?اذن\s+بالعمل|امر\s+(?:ب|بال|ال)?(?:انطلاق|بدايه|بدء|شروع|مباشره)|ordre\s+de\s+service/],
    avn: ["ملحق الصفقة", "in", 10, /(?:^|\s)(?:ال)?ملحق\s+(?:رقم|(?:ال)?صفقه|ل?لصفقه|(?:ال)?ختامي)|avenant\s*(?:n|de|au|\d)/],
    irs: ["جدول إرسال", "out", 11, /جدول\s+(?:ال)?ارسال|bordereau\s+d'?\s*envoi/],
    att: ["جدول الأشغال المنجزة", "in", 9, /جدول\s+(?:ال)?اشغال\s+(?:ال)?منجزه|attachement/],
    dec: ["كشف الحساب المؤقت", "out", 9, /كشف\s+(?:ال)?حساب\s+(?:ال)?موقت|decompte\s+provisoire/],
    sit: ["وضعية الأشغال", "out", 8, /وضعيه\s+(?:ال)?اشغال|situation\s+(?:des?\s+)?(?:la\s+)?travaux/],
    caut: ["كفالة بنكية", "in", 8, /كفاله\s+(?:ال)?(?:حسن|ضمان|بنكيه|تعهد|استرجاع)|رقم\s+(?:ال)?كفاله|تشكيلنا\s+كفيل|(?:ال)?كفاله\s+ل?(?:حسن|ضمان)|caution\s+(?:de\s+)?(?:bonne|garantie|definitive|bancaire|de\s+restitution)|nous\s+(?:nous\s+)?(?:portons|constituons)\s+caution/],
    dmain: ["طلب رفع اليد", "out", 12, /طلب\s+(?:ال)?(?:رفع\s+(?:ال)?يد|تحرير\s+(?:ال)?كفاله|استرجاع\s+(?:ال)?كفاله)|demande\s+(?:de\s+)?(?:la\s+)?main[\s-]*levee/],
    anc: ["إعلان المنح المؤقت", "in", 14, /اعلان\s+(?:عن\s+)?(?:ال)?من[حج]|(?:ال)?من[حج]\s+(?:ال)?م\S{1,2}ق[تن]|اعلان\s+عن\s+\S{2,8}\s+(?:ال)?موق[تن]|avis\s+d'?\s*attribution|attribu\S*\s+provisoire/],
    aao: ["إعلان طلب العروض", "in", 7, /اعلان\s+(?:عن\s+)?(?:ال)?(?:طلب\s+(?:ال)?عروض|مناقصه|استشاره)|avis\s+d'?\s*appel\s+d'?\s*offres?/],
    ouv: ["ورقة فتح الأظرفة", "in", 13, /(?:محضر|جلسه|ورقه)\s+(?:ال)?فتح\s+(?:ال)?(?:اظرفه|عروض)|proces[\s-]*verbal\s+d'?\s*ouverture\s+des\s+plis/],
    ass: ["وثيقة تأمين", "in", 11, /tous\s+risques?\s+chantier|attestation\s+d'?\s*assurance|police\s+(?:d'?\s*assurance|n\s?[°ºo])|(?:عقد|وثيقه|شهاده)\s+(?:ال)?تامين/],
    res: ["مقرر فسخ", "in", 12, /(?:مقرر|قرار)\s+(?:ال)?فسخ|(?:decision|resolution|resiliation)\s+(?:de\s+|du\s+)?(?:resiliation|marche)/],
    ftec: ["بطاقة تقنية أو شهادة مطابقة", "in", 9, /fiche\s+technique|certificat\s+de\s+conformite|بطاقه\s+(?:ال)?تقنيه|شهاده\s+(?:ال)?مطابقه/],
    idh: ["إعذار", "in", 11, /(?:^|\s)(?:ال)?اعذار|mise\s+en\s+demeure/],
    bex: ["شهادة حسن التنفيذ", "in", 11, /ش\S{2,4}\s+(?:\S{1,3}\s+)?(?:ال)?حسن\s+(?:ال)?(?:تنفيذ|انجاز)|attestation\s+de\s+bonne\s+execution/],
    conv: ["استدعاء", "in", 9, /(?:^|\s)استدعاء|convocation/],
    pv: ["محضر", "in", 6, /محضر\s+(?:ال)?(?:ورشه|معاينه|اجتماع|زياره|اثبات|تنصيب)|(?:p\.?v\.?|proces[\s-]*verbal)\s+(?:de\s+)?(?:chantier|constat|visite|reunion|installation)/],
    mar: ["الصفقة", "in", 5, /(?:^|\n)\s*(?:صفقه\s+(?:عموميه|رقم)|اتفاقيه\s+رقم|marche\s+(?:public|n)|convention\s+n)/],
    fac: ["فاتورة", "in", 6, /(?:^|\s)فاتوره|(?:^|\s)facture\s*(?:n|:|\d|pro)/],
    role: ["مستخرج الجداول", "in", 12, /مستخرج\s+(?:من\s+)?(?:ال)?(?:جداول|جدول|ضرايب)|extrait\s+d[eu]s?\s+roles?/],
    cnas: ["شهادة CNAS", "in", 12, /attestation\s+de\s+mise\s+a\s+jour|شهاده\s+(?:ال)?(?:تحيين|استيفاء|اداء\s+(?:ال)?(?:مستحقات|اشتراكات))/],
    casnos: ["شهادة CASNOS", "in", 12, /(?!)/], cacob: ["شهادة CACOBATPH", "in", 12, /(?!)/],
    qual: ["شهادة التأهيل والتصنيف", "in", 12, /شهاده\s+(?:ال)?تاهيل\s+و?\s*(?:ال)?تصنيف|certificat\s+de\s+qualification/],
    rc: ["السجل التجاري", "in", 11, /مستخرج\s+(?:ال)?سجل\s+(?:ال)?تجاري|extrait\s+du\s+registre\s+d[eu]\s+commerce/],
    nif: ["بطاقة NIF", "in", 11, /بطاقه\s+(?:رقم\s+)?(?:ال)?تعريف\s+(?:ال)?جبايي|(?:carte|certificat)\s+d'?\s*immatriculation\s+fiscale/],
    nis: ["بطاقة NIS", "in", 11, /بطاقه\s+(?:رقم\s+)?(?:ال)?تعريف\s+(?:ال)?احصايي|(?:avis|carte)\s+d'?\s*identification\s+statistique/],
    decl: ["تصريح جبائي", "out", 9, /serie\s+g\s*,?\s*n\s?[°ºo]?\s*50|(?:^|\s)g\s?n?\s?[°ºo]?\s?50(?!\d)|تصريح\s+(?:شهري|سنوي)/],
    rel: ["كشف حساب بنكي", "in", 9, /releve\s+(?:de\s+|du\s+)?compte|كشف\s+(?:ال)?حساب\s+(?:ال)?بنكي/],
    tec: ["مذكرة تقنية", "out", 9, /مذكره\s+تقنيه|memoire\s+technique/],
    plan: ["مخطط الإنجاز", "out", 8, /(?:ال)?مخطط\s+(?:ال)?(?:انجاز|زمني)|planning\s+(?:des\s+)?travaux/],
    dqe: ["كشف كمي وتقديري", "in", 6, /(?:كشف|تفصيل)\s+(?:ال)?كمي\s+و?\s*(?:ال)?تقديري|devis\s+quantitatif/],
    off: ["العرض المالي أو رسالة التعهد", "out", 0, /(?!)/],
    let: ["رسالة", "in", 0, /(?!)/]
  };
  /* أقسام ملف المشروع بترتيبها */
  var SEC = [["العرض والمناقصة", "aao tec plan off ouv anc"], ["الصفقة والملاحق", "mar avn dqe"], ["أوامر الخدمة", "ods stop repr res"], ["الوضعيات وجداول الإرسال", "sit dec irs att fac"], ["المراسلات", "let idh conv pv"], ["الكفالات والتأمين", "caut ass dmain main"], ["الاستلام وحسن التنفيذ", "dprov rprov ddef rdef bex"], ["وثائق أخرى", "ftec"]].map(function (x) { return [x[0], x[1].split(" ")]; });
  function secOf(t) { for (var i = 0; i < SEC.length - 1; i++) if (SEC[i][1].indexOf(t) >= 0) return i; return SEC.length - 1; }
  /* ختم «البريد الوارد» على رسالتنا وتاريخه، إن قُرئ */
  function stampOf(text) { var x = norm(text), m = /بريد\s+(?:ال)?وارد/.exec(x); if (!m) return null; var d = dates(x.slice(m.index, m.index + 160))[0]; return { d: d ? d.d : "" }; }
  /* ---------- الهيئات: ملف لكل جهة خارج المشاريع. [الاسم، ما يدل عليها في رأس الرسالة أو في المرسل إليه] ---------- */
  var ORG = {
    impots: ["الضرائب", /مدير(?:يه)?\s*(?:ال)?عامه?\s*لل?ضرايب|مدير(?:يه)?\s*(?:ال)?ضرايب|(?:مركز|مفتشيه|قباضه)\s*(?:ال)?(?:جواري\s*)?(?:لل|ال)?ضرايب|direction\s*(?:generale\s*)?des\s*impots|recette\s*des\s*impots|centre\s*(?:de\s*proximite\s*)?des\s*impots|(?:^|\s)(?:cdi|cpi|dgi)(?=\s|$)/g],
    banque: ["البنك", /gulf\s*bank|(?:^|\s)agb(?=\s|$)|(?:^|\s)bna(?=\s|$)|(?:^|\s)badr(?=\s|$)|بنك\s*(?:ال)?(?:خليج|وطني|سلام|بركه|فلاحه)|البنك\s*الوطني|al\s*salam\s*bank|وكاله\s*(?:ال)?بنك|مدير\s*(?:ال)?بنك/g],
    cnas: ["CNAS", /(?:^|\s)cnas(?=\s|$)|تامينات\s*(?:ال)?اجتماعيه\s*لل?عمال\s*(?:ال)?اجراء|assurances\s*sociales\s*des\s*travailleurs\s*salaries/g],
    casnos: ["CASNOS", /casnos|لغير\s*(?:ال)?اجراء|غير\s*(?:ال)?اجراء|non[\s-]*salaries/g],
    cacob: ["CACOBATPH", /cacobat|عطل\s*(?:ال)?مدفوعه|conges\s*payes/g],
    assur: ["التأمين", /شركه\s*(?:ال)?(?:جزايريه\s*لل?)?تامين|cash\s*assurances?|(?:^|\s)(?:saa|caat|caar|crma)(?=\s|$)|compagnie\s*d'?\s*assurances?/g],
    cnrc: ["السجل التجاري", /مركز\s*(?:ال)?وطني\s*لل?سجل|(?:^|\s)cnrc(?=\s|$)|centre\s*national\s*du\s*registre/g],
    khaz: ["الخزينة", /خزينه\s*(?:ال)?(?:ولايه|عموميه|ما\s*بين|بلديه)|امين\s*(?:ال)?خزينه|tresor\s*public|tresorier/g],
    dre: ["مديرية الري", /(?:مديريه|مدير)\s*(?:ال)?(?:ري|موارد\s*(?:ال)?مائيه|موارد\s*(?:ال)?ماييه)(?=\s|$)|direction\s*de\s*l'?\s*hydraulique|ressources\s*en\s*eau/g],
    naql: ["مديرية النقل", /(?:مديريه|مدير)\s*(?:ال)?نقل|direction\s*des\s*transports/g],
    wali: ["الولاية", /(?:السيد|سيده?)\s*:?\s*(?:ال)?والي|والي\s*ولايه|(?:ال)?امين(?:ه)?\s*(?:ال)?عامه?\s*لل?ولايه/g],
    mufat: ["المفتشية العامة للولاية", /(?:ال)?مفتش(?:ه|يه)?\s*(?:ال)?عامه?/g],
    wasit: ["وسيط الجمهورية", /وسيط\s*(?:ال)?جمهوريه|mediateur\s*de\s*la\s*republique/g],
    soc: ["وثائق المؤسسة", /(?!)/g]
  }, TORG = { role: "impots", nif: "impots", decl: "impots", cnas: "cnas", casnos: "casnos", cacob: "cacob", rc: "cnrc", nis: "soc", qual: "soc", rel: "banque" };
  /* المرسل إليه كما كُتب في الرسالة: السطر الذي يبدأ بـ «إلى السيد» وحده، لا ما يُذكر داخل النص */
  function toOf(text) { var L = nd(text).replace(/[\u200e\u200f\u202a-\u202e]/g, "").split("\n").map(function (l) { return l.replace(/\s+/g, " ").trim(); }), i, m, n = 0;
    for (i = 0; i < L.length && n < 26; i++) { if (!L[i]) continue; n++; m = /^[^\p{L}\p{N}]*(?:إلى|الى|إلي|الي)(?=[\s:]|$)\s*:?\s*(?:(?:ال)?سيد(?:ة|ه)?(?=[\s:]|$)|(?:ال)?سادة(?=[\s:]|$))?\s*[:ـ]?\s*(.*)$/u.exec(L[i]) || /^[^\p{L}\p{N}]*(?:[AÀ]\s*)?(?:l'attention\s*de\s*)?(?:Monsieur|Madame|M\.)\s*(?:le|la|l')\s*(.+)$/iu.exec(L[i]); if (!m) continue; var v = m[1].trim(); if (v.length < 4) v = (v + " " + (L.slice(i + 1).filter(Boolean)[0] || "")).trim(); if (/^(?:غايه|غاية|حين|أن|ان)\s/.test(v)) continue; return v.replace(/\s*المحترم[ةه]?/g, "").replace(/[\s,،.:؛*]+$/, "").slice(0, 120); } return ""; }
  /* الهيئة من اسم صاحب المنصب: رئيس دائرة بوقادير ← دائرة بوقادير، مدير النقل ← مديرية النقل، وزير الري ← وزارة الري */
  function hid(n) { var h = 5381, x = norm(n).replace(/[^\p{L}\p{N}]/gu, "").replace(/(^|\s)ال/g, "$1"); for (var i = 0; i < x.length; i++) h = (h * 33 + x.charCodeAt(i)) >>> 0; return "org_x" + h.toString(36); }
  function named(to) { var x = to.replace(/\s+/g, " ").replace(/^(?:ال)?سيدة?\s*:?\s+/, "").trim(), cut = function (v) { return v.replace(/\s*(?:لولاية|لوالية|لبلدية|بولاية|ولاية|لدى|المحترم|[،,:(\/–-]).*$/, "").replace(/\s+(?:ب|ل)?(?:ال)?شلف$/, "").trim(); }, m; if (/رئاسة\s+الجمهورية/.test(x)) return "رئاسة الجمهورية"; if (/^الوزير\s+الأول/.test(x)) return "الوزارة الأولى";
    if ((m = /رئيس(?:ة)?\s+(?:ال)?دائرة\s+(.+)/.exec(x)) || (m = /^دائرة\s+(.+)/.exec(x))) return "دائرة " + cut(m[1]);
    if ((m = /(?:رئيس(?:ة)?\s+(?:المجلس\s+الشعبي\s+البلدي|م\s?\.\s?ش\s?\.?\s?(?:ال)?بلدي)|المكلف\s+بتسيير\s+شؤون)\s*(?:ل?بلدية)?\s*(.*)/.exec(x)) || (m = /رئيس\s+بلدية\s+(.+)/.exec(x)) || (m = /^بلدية\s+(.+)/.exec(x))) return cut(m[1]) ? "بلدية " + cut(m[1]) : "";
    if ((m = /^وزير(?:ة)?\s+(.+)/.exec(x)) || (m = /^وزارة\s+(.+)/.exec(x))) return "وزارة " + cut(m[1]).replace(/\s+و(?:ال)?\S.*$/, "");
    if ((m = /^(?:ال)?مدير(?:ة)?\s+(?:الولائي\s+)?(?:مديرية\s+)?(.+)/.exec(x)) || (m = /^مديرية\s+(.+)/.exec(x))) { m = cut(m[1]); return /^(?:العام|الوكالة|وكالة|البنك|بنك)/.test(m) || m.length < 3 ? "" : "مديرية " + m.replace(/^لل/, "ال"); }
    if (/لجنة\s+الصفقات/.test(x)) return "لجنة الصفقات العمومية"; return ""; }
  function orgTo(to) { var n = named(to), h = norm(to), b = null, i = 0; if (/^(?:دائرة|بلدية|وزارة|لجنة|رئاسة|الوزارة)/.test(n)) return { id: hid(n), name: n, sure: true }; Object.keys(ORG).forEach(function (k) { var m = (h.match(ORG[k][1]) || []).length; if (m > i) { i = m; b = k; } }); return b ? { id: "org_" + b, sure: true } : n ? { id: hid(n), name: n, sure: true } : null; }
  function orgOf(t, text) { // ← {id، name، sure}: نوع الشهادة يكفي. الرسالة: المرسل إليه، وما وصلنا: ترويسته
    if (TORG[t]) return { id: "org_" + TORG[t], sure: true }; if (!/^(?:let|conv|pv|idh|caut|irs|ass)$/.test(t)) return null;
    var to = dirOf(t, text) === "out" ? toOf(text) : "", x = norm(text), h = x.slice(0, 700), best = null, bs = 0, n0; if (to) { n0 = orgTo(to); if (n0) { if (t === "caut") n0.sure = false; return n0; } }
    Object.keys(ORG).forEach(function (k) { var s = (h.match(ORG[k][1]) || []).length; if (s > bs) { bs = s; best = k; } }); if (best) return { id: "org_" + best, sure: bs >= 2 && t !== "caut" };
    if (to) return null; var hd = nd(text).split("\n").slice(0, 14).map(function (l) { return l.replace(/\s+/g, " ").trim(); }).filter(function (l) { return /^(?:دائرة|مديرية)\s+\S/.test(l); }), md = hd.filter(function (l) { return /^مديرية/.test(l); })[0] || (/(?:^|\n)\s*بلديه/.test(x.slice(0, 400)) ? "" : hd[0]); n0 = md ? named(md) : ""; return n0 ? { id: hid(n0), name: n0, sure: false } : null; }
  /* صلاحية الشهادة كما هي مكتوبة فيها، وإلا فارغة */
  function finOf(text) { var x = norm(text).replace(/\s+/g, " "), D = "(\\d{1,2}\\s?[\\/.\\-]\\s?\\d{1,2}\\s?[\\/.\\-]\\s?20\\d\\d|20\\d\\d\\s?[\\/.\\-]\\s?\\d{1,2}\\s?[\\/.\\-]\\s?\\d{1,2})", m = new RegExp("(?:valable[^.]{0,30}?jusqu|jusqu'?\\s?au|validite[^.]{0,30}?|صالحه?[^.]{0,30}?|صلاحيه?[^.]{0,30}?|الي غايه|لغايه|تاريخ الانتهاء)\\s*:?\\s*(?:au\\s*)?" + D).exec(x); return m ? (dates(m[1])[0] || { d: "" }).d : ""; }
  Object.keys(T).forEach(function (k) { T[k][3] = new RegExp(T[k][3].source.replace(/\\s\+/g, "\\s*")); }); // القراءة من صورة تلصق الكلمات أحياناً: «الاستلامالمؤقت»
  /* ما يوجد داخل ملف الصفقة: ورقة فيها هذا لا تبدأ وثيقة جديدة */
  var IN = [/(?:^|\n|\s)(?:ال)?ماده\s*(?:\d|ال)|article\s*\d/, /دفتر\s*(?:ال)?(?:تعليمات|شروط|بنود|احكام|مواصفات)|cahier\s*des/, /(?:ال)?تصريح\s*(?:ب|بال|لل?)?\s*(?:نزاهه|ترشح|اكتتاب|شرف)|declaration\s*(?:de|a|d')/, /رساله\s*(?:ال)?(?:تعهد|عرض)|lettre\s*de\s*soumission/, /(?:جدول|كشف|سلم)\s*(?:ال)?اسعار|bordereau\s*des\s*prix/, /(?:كشف|تفصيل)\s*(?:ال)?(?:كمي|تقديري)|devis\s*(?:quantitatif|estimatif)/, /(?:^|\n)\s*(?:ال)?فهرس/, /حوصله\s*(?:ال)?عامه|recapitulatif/, /مخطط\s*(?:ال)?(?:انجاز|اشغال|عمل)|رزنامه|planning/, /(?:المتعامل|المصلحه)\s*المتعاقده?[^\n]{0,60}(?:يلتزم|ملزم|تحتفظ|يجب)/, /بطاقه\s*(?:ال)?تحليليه|وصف\s*(?:ال)?اشغال|مبلغ\s*(?:ال)?صفقه\s*ب(?:ال)?حروف/];
  function inner(x) { return IN.reduce(function (n, r) { return n + (r.test(x) ? 1 : 0); }, 0); }
  var COVER = /(?:^|\n)\W*(?:ال)?صف\s?ق\s?ه\W*(?=\n|$)|(?:^|\n)\W*(?:marche\s+public|convention|(?:ال)?اتفاقيه)\W*(?=\n|$)|(?:^|\n)\W*(?:(?:ال)?صفقه|marche)?\s*(?:رقم|n\s?[°ºo])\s*[:.]?\s*\d{1,3}(?:\s*\/\s*20\d\d)?\s*(?:ال)?مورخه\s*(?:في|ب)/;
  var GARDE = /الجمهوريه\s*الجزاي?ريه|republique\s*algerienne/;
  /* الرسالة: لها «الموضوع» ومرسل إليه أو ترويسة أو عبارة افتتاح. نوعها من موضوعها، لا من كلمة مذكورة داخل نصها */
  var SUBJ = /(?:^|\n)[^\p{L}\n]*(?:(?:ال)?موضوع|obj[ea]?t)(?![\p{L}])\s*(?:في\s*\/\s*ي)?\s*[:.\/ـ-]*[ \t]*([^\n]*)/u;
  function letter(text) { var x = norm(text), m = SUBJ.exec(x); if (!m || m.index > .6 * x.length + 200) return null; if (!toOf(text) && !/يشرفن|تحيه\s+طيبه|بعد\s+(?:اداء\s+)?(?:واجب\s+)?(?:ال)?تحيه|nous\s+avons\s+l'?honneur|veuillez\s+agreer|j'ai\s+l'?honneur|(?:madame|monsieur)/.test(x)) return null; return { a: m.index, e: m.index + m[0].length, out: dirOf("let", text) === "out" }; }
  /* الموضوع كما كُتب، مع السطر الذي يكمله إن انقطع */
  function subject(text) { var L = nd(text).replace(/[\u0640\u200e\u200f\u202a-\u202e]/g, "").split("\n").map(function (l) { return l.replace(/\s+/g, " ").trim(); }), i, m; for (i = 0; i < L.length; i++) { m = /^[^\p{L}]*(?:(?:ال)?موضوع|obj[eé]?t)(?!\p{L})\s*(?:في\s*\/\s*ي)?\s*[:.\/-]*\s*(.*)$/iu.exec(L[i]); if (!m) continue; var v = m[1].replace(/\s*\(\s*/g, " (").replace(/\s*\)/g, ")").trim(); if (v.length < 4) v = (v + " " + (L.slice(i + 1).filter(Boolean)[0] || "")).trim(); v = v.replace(/^[\s:.\-–*"«]+|[\s:.,،؛\-–*"»]+$/g, ""); if (v.length > 78) v = v.slice(0, 78).replace(/\s+\S*$/, ""); return /\p{L}{3}/u.test(v) ? v : ""; } return ""; }
  var OURS = /^(?:ods|stop|repr|rprov|rdef|main|idh|bex|mar|avn|res|anc|aao|ouv|caut|ass|pv|conv|ftec|fac|rel)$/; // ما لا تكتبه المؤسسة نفسها في رسالة
  function classify(text) { // ← {t, s, all, pos}: النوع الأقوى؛ العنوان القريب من الأعلى وحده في سطر قصير أقوى من ذكر داخل الفقرة
    var x = norm(text), out = [], lt = letter(text);
    Object.keys(T).forEach(function (k) {
      var re = new RegExp(T[k][3].source, "g"), m, best = 0, at = 0; if (k === "let") return;
      while ((m = re.exec(x))) { if (!m[0]) { re.lastIndex++; continue; } var a = x.lastIndexOf("\n", m.index + (m[0].charAt(0) === "\n" ? 0 : -1)) + 1, b = x.indexOf("\n", m.index + m[0].length); if (b < 0) b = x.length; var line = x.slice(a, b).trim(), p = m.index + (m[0].match(/^\s*/)[0].length);
        var v = T[k][2] * (1 + 1.6 * Math.exp(-p / 320)) * (line.length < m[0].trim().length + 26 ? 1.5 : 1) * (/^(?:ال)?(?:موضوع|objet)\b|^(?:ال)?موضوع/.test(line) ? 1.35 : 1) * (/(?:المرجع|reference|بناء\s+علي|وفقا|vu\s|tبعا|تبعا)/.test(line) ? .45 : 1);
        if (lt) { if (p >= lt.e) v *= .28; else if (p >= lt.a) v = Math.max(v, T[k][2] * 1.9); if (lt.out && p >= lt.a && OURS.test(k)) v = 0; }
        if (v > best) { best = v; at = p; } }
      if (best) out.push({ t: k, s: best, pos: at });
    });
    if (out.some(function (o) { return o.t === "stop" || o.t === "repr"; })) out = out.filter(function (o) { return o.t !== "ods" || !out.some(function (q) { return (q.t === "stop" || q.t === "repr") && Math.abs(q.pos - o.pos) < 50; }); }); // «أمر بالخدمة رقم 02 بتوقيف» نوعه توقيف
    var cn = out.filter(function (o) { return o.t === "cnas"; })[0]; if (cn) { cn.t = /casnos|غير\s*(?:ال)?اجراء|non[\s-]*salaries/.test(x) ? "casnos" : /cacobat|عطل\s*(?:ال)?مدفوعه|conges\s*payes/.test(x) ? "cacob" : "cnas"; if (cn.t === "cnas" && !/cnas|(?:ال)?تامينات|assurances\s*sociales/.test(x)) cn.s = Math.min(cn.s, 13); }
    var av = out.filter(function (o) { return o.t === "avn" && o.pos < 700; })[0]; if (!av && inner(x) >= 3) { var f = out.filter(function (o) { return o.t !== "mar"; }).sort(function (a, b) { return b.s - a.s; })[0]; out = out.filter(function (o) { return o.t !== "mar"; }); out.push({ t: "mar", s: Math.max(24, f ? 1.3 * f.s : 0), pos: 0 }); } // ملف صفقة كامل: مواد وتصاريح وأسعار معاً
    if (!lt && /soumissionnaire/.test(x) && /classement|delai|montant/.test(x) && /ma[iî]tre\s+d'?\s*ouvrage|remarque|projec?t/.test(x) && !/attribution|decret/.test(x)) out.push({ t: "ouv", s: 26, pos: 0 }); // ورقة المؤسسة لتسجيل العروض يوم الفتح
    if (out.some(function (o) { return o.t === "anc"; })) out = out.filter(function (o) { return o.t !== "aao" && o.t !== "pv" && o.t !== "ouv"; }); // إعلان المنح يذكر دائماً طلب العروض ومحضر اللجنة
    var cg = out.filter(function (o) { return o.t === "caut"; })[0]; if (cg && !lt && /تشكيلنا\s*كفيل|رقم\s*(?:ال)?كفاله|كفيل\S*\s*متضامن|هذه\s*(?:ال)?كفاله/.test(x)) { cg.s = Math.max(cg.s, 26); out = out.filter(function (o) { return !/^(?:main|dmain|rprov|bex|mar)$/.test(o.t); }); } // نص الكفالة نفسه يذكر رفع اليد والاستلام
    out.sort(function (a, b) { return b.s - a.s; }); var w = out[0], n = out[1]; if (lt && (!w || w.s < 12)) return { t: "let", s: 20, pos: lt.a, all: out, sure: true };
    if (!w) return { t: "let", s: 0, all: [], sure: false };
    return { t: w.t, s: w.s, pos: w.pos, all: out, sure: w.s >= 14 && (!n || w.s > 1.2 * n.s) };
  }
  /* ---------- التواريخ ---------- */
  var MO = [["جانفي", "يناير", "janvier"], ["فيفري", "فبراير", "fevrier"], ["مارس", "mars"], ["افريل", "ابريل", "avril"], ["ماي", "مايو", "mai"], ["جوان", "يونيو", "juin"], ["جويليه", "يوليو", "juillet"], ["اوت", "اغسطس", "aout"], ["سبتمبر", "septembre"], ["اكتوبر", "octobre"], ["نوفمبر", "novembre"], ["ديسمبر", "decembre"]], MI = {};
  MO.forEach(function (a, i) { a.forEach(function (n) { MI[n] = i + 1; }); });
  function iso(y, m, d) { y = +y; m = +m; d = +d; if (y < 100) y += 2000; if (y < 2015 || y > 2045 || m < 1 || m > 12 || d < 1 || d > new Date(y, m, 0).getDate()) return ""; return y + "-" + ("0" + m).slice(-2) + "-" + ("0" + d).slice(-2); }
  function dates(text) { // [{d: ISO, i: الموضع}] بترتيب الظهور
    var x = norm(text), o = [], m, re = /(?<!\d)(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(20\d\d)(?!\d)|(?<!\d)(20\d\d)\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})(?!\d)/g;
    while ((m = re.exec(x))) { var d = m[3] ? iso(m[3], m[2], m[1]) : iso(m[4], m[5], m[6]); if (d) o.push({ d: d, i: m.index, e: m.index + m[0].length }); }
    re = new RegExp("(?<!\\d)(\\d{1,2})(?:er)?\\s*(?:من\\s+)?(?:شهر\\s+)?(" + Object.keys(MI).join("|") + ")\\s*(?:من\\s+)?(?:سنه\\s+|عام\\s+)?(20\\d\\d)", "g");
    while ((m = re.exec(x))) { var e = iso(m[3], MI[m[2]], m[1]); if (e) o.push({ d: e, i: m.index, e: m.index + m[0].length }); }
    re = /(?:^|\s)(?:في|le|date|بتاريخ|يوم)\s*:?\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d\d)(?![\d\/\-.])/g; while ((m = re.exec(x))) { var q = iso(m[3], m[2], m[1]); if (q) o.push({ d: q, i: m.index + m[0].search(/\d/), e: m.index + m[0].length }); } // سنة برقمين، بعد «في» أو Le فقط
    return o.sort(function (a, b) { return a.i - b.i; });
  }
  var LAW = /(?:مرسوم|قانون|(?:ال)?امر\s*رقم|قرار|(?:ال)?ماده|decret|ordon\S{0,4}nce|(?:^|\s)loi|arrete|presidentiel\S*)[^\n]{0,60}$|(?:n\s?[°ºo]|رقم)?\s*:?\s*(?:15\s*[\/.-]\s*247|247\s*[\/.-]\s*15)\s*[^\d]{0,24}$/;
  function pickDate(t, text, known, today) { // known: تواريخ معروفة للمشروع (الصفقة، أمر الخدمة) لا تُؤخذ تاريخاً للوثيقة
    var x = norm(text), D = dates(text).filter(function (a) { return a.d <= today; }), lt = letter(text), K = known || [], best = null, bs = -9; if (!D.length) return { d: "", sure: false, all: [] };
    D.forEach(function (a) { var b = x.slice(Math.max(0, a.i - 60), a.i).replace(/\n/g, " "), s = LAW.test(x.slice(Math.max(0, a.i - 90), a.i).replace(/\n/g, " ")) ? -6 : 1, rec = /^(?:rprov|rdef)$/.test(t); if (K.indexOf(a.d) >= 0) s -= 2.5; if (/(?:صفقه|marche|convention|اتفاقيه|كفاله|امر|ods|ordre)[^\n]{0,45}$/.test(x.slice(Math.max(0, a.i - 60), a.i))) s -= 1.5;
      if (/(?:مورخ|مورخه|en\s+date\s+du|date\s+du)\s*(?:في|ب)?\s*:?\s*$/.test(b)) s -= 2; else if (rec && /(?:حرر|fait\s+a)[^:]{0,40}:?\s*$/.test(b)) s -= .5; else { if (/(?:حرر|في\s*:?|fait\s+a[^\n]*|le\s*:?|بتاريخ\s*:?)\s*$/.test(b)) s += 1; if (rec && /(?:يوم|بتاريخ|تاريخ\s+(?:ال)?استلام|l'an|en\s+date\s+du|date\s+de\s+(?:la\s+)?reception|le\s+jour|استلام[^\d]{0,30})[^\d]{0,40}$/.test(b)) s += 2; if (/^(?:ods|stop|repr)$/.test(t) && /(?:اب\S{1,2}داء|يسري|a\s+compter|a\s+partir)[^\d]{0,30}$/.test(b)) s += 3; }
      if (/^\s*,?\s*(?:\d{1,2}:\d\d)/.test(x.slice(a.e, a.e + 8))) s -= 4; // ساعة بجانبه: ختم طباعة الصفحة لا تاريخ الوثيقة
      if (lt) { if (a.i < lt.a) s += /(?:في|le)\s*[:\/]?\s*$/.test(b) ? 1.5 : .5; else if (a.i > lt.e && !/\n\s*(?:في|le)?\s*:?\s*$/.test(x.slice(Math.max(0, a.i - 14), a.i)) && !/(?:حرر|fait\s+a|(?:ال)?شلف\s+في|chlef\s*,?\s*le)[^\d]{0,12}$/.test(b)) s -= 2; }
      if (t === "caut") { if (/(?:صفقه|اتفاقيه|marche)[^\d]{0,14}\d{0,4}[^\d]{0,14}$/.test(b)) s -= 3; if (/(?:حرر|في|le)\s*:?\s*$/.test(b)) s += 1; }
      if (/^(?:anc|aao)$/.test(t) && /(?:جريد|journa|bomop|نشر|بتاريخ|en\s+date|قيم|تقييم)/.test(b)) s -= 2;
      if (s > bs) { bs = s; best = a; } });
    return { d: bs > 0 ? best.d : "", sure: bs >= (/^(?:rprov|rdef)$/.test(t) ? 3 : /^(?:ods|stop|repr)$/.test(t) ? 4 : 2), all: D.map(function (a) { return a.d; }).filter(function (d, i, L) { return L.indexOf(d) === i; }) };
  }
  /* ---------- المشروع ---------- */
  var COM = "الشلف|chlef;تنس|tenes;بنايريه|benairia;الكريميه|el karimia|karimia;تاجنه|tadjena;تاوقريت|taougrit;بني حواء|beni haoua;الصبحه|sobha;حرشون|harchoun;اولاد فارس|ouled fares;سيدي عكاشه|sidi akkacha;بوقادير|boukadir|boukader;بني راشد|beni rached;تلعصه|talassa;الهرانفه|harenfa|herenfa|harrenfa;وادي قوسين|oued goussine;الظهره|dahra;اولاد عباس|ouled abbes;سنجاس|sendjas|sandjas;الزبوجه|zeboudja;وادي سلي|واد سلي|oued sly;ابو الحسن|abou el hassan;المرسي|el marsa;الشطيه|chettia;سيدي عبد الرحمن|sidi abderrahmane;مصدق|moussadek;الحجاج|el hadjadj;الابيض مجاجه|labiod medjadja|abiodh medjadja;وادي الفضه|oued fodda;اولاد بن عبد القادر|ouled ben abdelkader;بوزغايه|bouzeghaia;عين مران|ain merane;ام الدروع|ام دروع|oum drou|oum drouh;بريره|breira;بني بوعتاب|beni bouateb;الجلفه|djelfa".split(";").map(function (s) { return s.split("|"); });
  var STOP = /^(?:ال|ل|ب|و)?(?:مشروع|صفقه|انجاز|شبكه|قنوات|قناه|صرف|صحي|تطهير|تجديد|تاهيل|اشغال|مياه|عبر|رقم|بلديه|ولايه|حصه|شطر|شريحه|بقعه|حي|رييسيه|توزيع|توسيع|اعاده|معالجه|مقاول|جزء|مستوي|اقليم|طريق|ولايي|مجمع|تصريف|شتويه|شرب|صالح|ماء|تنقيه|تنظيف|تنازل|فسخ|قريه|برنامج|عروض|طلب|كافه|شعب|شعبي|شعبيه|سكان|تمديد|خاص|خاصه|مدرسه|مدارس|اولاد|يوسف|احمد|محمد|قادر|رحمن|عبدي|اسلام|موسسه|كبري|عموميه|realisation|reseau|assainissement|commune|tranche|projet|travaux|marche|bocaat|cite|lot|dans|avec|pour)$/;
  function comKeys(s) { s = norm(s); var h = COM.filter(function (c) { return c.some(function (n) { return s.indexOf(n) >= 0; }); }); return h.sort(function (a, b) { return Math.max.apply(0, b.map(len)) - Math.max.apply(0, a.map(len)); })[0] || null; }
  function len(x) { return x.length; }
  /* الاسم نفسه بالعربية أو بالفرنسية: هيكل الحروف الساكنة. بن جلول = BENDJELOUL، المرابطين = MERABTINE */
  function bone(w) { w = norm(w).replace(/^(?:وال|بال|لل|ال|el[\s-]?)(?=\S{3})/, ""); if (/[\u0621-\u064a]/.test(w)) w = w.replace(/[اويءعه]/g, "").replace(/ب|پ/g, "b").replace(/[تطث]/g, "t").replace(/ج/g, "k").replace(/[حخ]/g, "h").replace(/[دذضظ]/g, "d").replace(/ر/g, "r").replace(/ز/g, "z").replace(/[سص]/g, "s").replace(/ش/g, "x").replace(/[غقك]/g, "k").replace(/ف/g, "f").replace(/ل/g, "l").replace(/م/g, "m").replace(/ن/g, "n"); else w = w.replace(/tch|ch/g, "x").replace(/dj/g, "k").replace(/kh/g, "H").replace(/gh|gu|[jgqck]/g, "k").replace(/[tds]h/g, function (c) { return c.charAt(0); }).replace(/h$/, "").replace(/ph|v/g, "f").replace(/p/g, "b").replace(/H/g, "h").replace(/[aeiouyw'-]/g, ""); return w.replace(/[^a-z]/g, "").replace(/(.)\1+/g, "$1"); }
  function near(a, b) { if (a === b) return true; var n = a.length, m = b.length; if (n < 6 || m < 6 || Math.abs(n - m) > 1) return false; var i = 0, j = 0, k = 0; while (i < n && j < m) { if (a[i] === b[j]) { i++; j++; continue; } if (++k > 1) return false; if (n > m) i++; else if (m > n) j++; else { i++; j++; } } return k + (n - i) + (m - j) <= 1; } // حرف واحد أخطأه القارئ
  /* عنوان المؤسسة في ترويستها ليس مكان المشروع */
  var HOME = /(?:حي\s*)?(?:ال)?سعاده\s*(?:رقم\s*\d*\s*)?[^\n]{0,8}?(?:بلديه\s*)?واد\S?\s*سلي(?:\s*(?:ولايه\s*)?(?:ال)?شلف)?|(?:ال)?ساكن[^\n]{0,24}\n?\s*واد\S?\s*سلي|(?:cite|hay)\s*es?\s*saada[^\n]{0,24}oued\s*sly/g;
  /* الدائرة والولاية في الترويسة ليستا بلدية المشروع */
  var UP = new RegExp("(?:دايره|daira\\s+d[e'’]?|ولايه|wilaya\\s+d[e'’]?)\\s*:?\\s*(?:" + [].concat.apply([], COM).sort(function (a, b) { return b.length - a.length; }).join("|") + ")", "g");
  /* اسم من كلمتين: «بن جلول» و«أولاد عباس» و«Oued Bendjeloul» */
  function pairs(s) { var o = {}; norm(s).replace(/[^a-z0-9\u0621-\u064a]+/g, " ").replace(/(?:^|\s)(?=((?:ال)?(?:ouled|beni|ben|bou|bir|ain|sidi|اولاد|بني|بن|بو|عين|سيدي))\s+(\S{3,}))/g, function (m, a, b) { var h = bone(a.replace(/^ال/, "") + b); if (h.length > 3) o[h] = 1; return m; }); return Object.keys(o); }
  function words(s) { return norm(s).split(/[^a-z0-9\u0621-\u064a]+/).filter(function (w) { return w.length > 3 && !/^\d+$/.test(w) && !STOP.test(w); }); }
  /* كلمات تتكرر في وثائق مشروع واحد ولا توجد في وثائق غيره (اسم مهندس، بقعة، مقر). تكفي وثيقة واحدة إذا صحّح المسير مشروعها بيده */
  function learn(D) { var A = {}, n = {}, o = {}; D.forEach(function (d) { if (!d.pid || !d.txt) return; var u = {}; words(d.txt.slice(0, 1200)).forEach(function (w) { w = w.replace(/^(?:وال|بال|لل|ال)(?=...)/, ""); if (w.length > 4 && !/\d/.test(w)) u[w] = 1; }); var a = A[d.pid] = A[d.pid] || {}; Object.keys(u).forEach(function (w) { a[w] = (a[w] || 0) + (d.fix ? 2 : 1); }); }); Object.keys(A).forEach(function (p) { Object.keys(A[p]).forEach(function (w) { n[w] = (n[w] || 0) + 1; }); }); Object.keys(A).forEach(function (p) { o[p] = Object.keys(A[p]).filter(function (w) { return n[w] === 1 && A[p][w] > 1; }).sort(function (x, y) { return A[p][y] - A[p][x]; }).slice(0, 40); }); return o; }
  function dmy(s) { return s ? s.split("-").reverse().join("/") : ""; }
  function matchProject(text, list, now) { // list: [{id, name, commune, owner, ref, mdate, mref, objet, lot, contractor}] ← مرتبة بالأقوى
    var x = " " + norm(text).replace(HOME, " ").replace(UP, " ").replace(/[^a-z0-9\u0621-\u064a\/]+/g, " ") + " ", TK = {}, BN = {}; x.split(" ").forEach(function (w) { if (w.length < 4 || /^\d/.test(w)) return; var z = w.replace(/^(?:وال|بال|لل|ال)(?=...)/, ""); TK[z] = 1; var h = bone(w); if (h.length > 2) BN[h] = 1; }); var TL = Object.keys(TK); pairs(x).forEach(function (h) { BN[h] = 1; });
    function has1(w) { if (TK[w] || (w.length > 4 && x.indexOf(w) >= 0) || (w.length < 5 && x.indexOf(" " + w + " ") >= 0)) return 1; if (w.length > 5 && TL.some(function (z) { return near(z, w); })) return .8; var h = bone(w); return h.length > 3 && BN[h] ? .9 : 0; }
    var CN = COM.filter(function (c) { return c.some(function (n) { return x.indexOf(n) >= 0; }); }), one = CN.length > 5 ? (/بلديه\s+(\S+(?:\s\S+){0,3})/.exec(x) || [])[1] || "" : ""; // رسالة موزعة على كل البلديات: بلدية المرسل وحدها
    var D = dates(text).map(function (a) { return a.d; }), df = {};
    function bare(w) { return w.replace(/^(?:وال|بال|لل|ال)(?=...)/, ""); }
    var W = list.map(function (p) { var u = {}, cm = words(p.commune || "").map(bare); words([p.objet, p.lot].join(" ")).forEach(function (w) { u[bare(w)] = 1.6; }); words(p.name || "").forEach(function (w) { u[bare(w)] = 2.6; }); cm.forEach(function (w) { delete u[w]; }); pairs([p.name, p.objet].join(" ")).forEach(function (h) { if (pairs(p.commune || "").indexOf(h) < 0) u["=" + h] = 2.6; }); Object.keys(u).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); return u; }); // اسم البلدية محسوب وحده
    var cm = {}, r = list.map(function (p, i) { var s = 0, why = [], c = comKeys(p.commune || p.owner || p.name); if (c && c.some(function (n) { return (one || x).indexOf(n) >= 0; })) { s += 3; cm[p.id] = 1; why.push("البلدية"); }
      if (p.mdate && D.indexOf(p.mdate) >= 0) { s += 5; why.push("تاريخ الصفقة"); var n = parseInt(p.mref, 10); if (n && new RegExp("(?:صفقه|marche|اتفاقيه|convention)[^\\n]{0,24}(?<!\\d)0*" + n + "(?!\\d)").test(norm(text))) { s += 2; why.push("رقم الصفقة"); } }
      var k = 0; Object.keys(W[i]).forEach(function (w) { var g = w.charAt(0) === "=" ? (BN[w.slice(1)] ? 1 : 0) : has1(w); if (g) k += W[i][w] * g / df[w]; }); if (k) { s += Math.min(6, k); why.push("اسم المشروع"); } var lw = p.lw ? p.lw.filter(function (w) { return TK[w]; }).length : 0; if (lw) { s += Math.min(3, 1.2 * lw); if (lw > 1) k = k || .1; why.push("وثائق سابقة"); } if (p.contractor && x.indexOf(norm(p.contractor)) >= 0) s += 2;
      if (p.old && s < 8 && k < 2.5) s -= 1.2; if (p.mdate && now && s < 9) { var gap = (Date.parse(now) - Date.parse(p.mdate)) / 864e5; if (gap < -500 || gap > 2200) s -= 1.5; else if (p.old && s < 8 && k < 2.5) s += 1; } return { id: p.id, s: s, k: k, why: why }; }).sort(function (a, b) { return b.s - a.s; });
    var a = r[0], b = r[1]; if (a && !a.k && a.s < 5 && b && !b.k && a.s - b.s < 1) return { id: null, sure: false, all: r }; // البلدية وحدها وفيها أكثر من مشروع: لا يُختار أحدها بالتخمين
    if (a && !a.k && cm[a.id] && Object.keys(cm).length === 1) a.s = Math.max(a.s, 2.4); return { id: a && a.s >= 2.4 ? a.id : null, sure: !!(a && a.s >= 5 && (!b || a.s - b.s >= 2)), all: r };
  }
  function refOf(t, text) { // رقم الوثيقة: «الرقم : 0141 / 2026» أو «N° : 0138 / 2026» أو «رقم 03»
    var x = norm(text), m; if (t === "caut") { m = /(?:رقم\s*(?:ال)?كفاله|كفاله\s*رقم|caution\s*n\s?[°ºo])\s*[:.]?\s*(?:(\d{3,6})\s*\/\s*(20\d\d)|(20\d\d)\s*\/\s*(\d{3,6}))/.exec(x); return m ? (m[1] || m[4]) + "/" + (m[2] || m[3]) : ""; } if (t === "irs" || t === "let" || t === "idh") { m = /(?:^|\n)[^\n]{0,60}?(?:الرقم|ا?رقم|n\s?[°ºo]|ref)\s*[:.]*\s*(?:(\d{1,5})\s*[\/-]\s*20\d\d|20\d\d\s*[\/-]\s*(\d{1,5}))(?!\d)/.exec(x); if (m) m[1] = m[1] || m[2]; if (m) return ("000" + m[1]).slice(-Math.max(4, m[1].length)); return ""; }
    if ((t === "stop" || t === "repr") && (m = /خدمه\s*رقم\s*(\d{1,3})|ordre\s+de\s+service\s*n\s?[°ºo]\s*(\d{1,3})/.exec(x))) return ("0" + (m[1] || m[2])).slice(-2);
    if (/^(?:sit|dec|att|avn|ods|stop|repr)$/.test(t)) { m = new RegExp("(?:" + T[t][3].source + ")[^\\n]{0,40}?(?:رقم|n\\s?[°ºo]|للوضعيه رقم)?\\s*[:.°º]*\\s*(\\d{1,3})(?![\\d\\/.])").exec(x); if (m) { var v = m[m.length - 1]; return ("0" + v).slice(-Math.max(2, v.length)); } } return ""; }
  function dirOf(t, text) { var d = T[t][1], h = norm(text).slice(0, 420); if (t === "let") { if (/موسسه\s+(?:ال)?اشغال|entreprise\s+des\s+grands\s+travaux|etgph|egtph/.test(h.slice(0, 260)) && !/بلديه\s+\S+\s*\n[\s\S]{0,60}(?:الامانه|المصلحه)/.test(h)) return "out"; return "in"; } return d; }
  function title(t, ref, text) { if (t === "let" && text) { var sj = subject(text); if (sj) return sj; } if (t === "caut" && text && /حسن\s*(?:ال)?تنفيذ|bonne\s*execution/.test(norm(text))) return "كفالة حسن التنفيذ" + (ref ? " رقم " + ref : ""); return T[t][0] + (ref ? (/^(?:sit|dec|att|avn|ods|stop|repr)$/.test(t) ? " رقم " : " ") + ref : ""); }
  function analyse(text, list, today) { // كل ما يُقترح عن وثيقة
    var c = classify(text), d0 = pickDate(c.t, text, [], today), p = matchProject(text, list, d0.d), pr = list.filter(function (q) { return q.id === p.id; })[0], ref = refOf(c.t, text), d = pickDate(c.t, text, pr ? [pr.mdate, c.t === "ods" ? "" : pr.ods].filter(Boolean) : [], today);
    var og = p.sure || (TORG[c.t] ? 0 : p.id && c.t !== "let") ? null : orgOf(c.t, text), fin = TORG[c.t] ? finOf(text) : ""; if (og && (TORG[c.t] || !p.id || (og.sure && p.all[0].s < 5))) p = { id: og.id, sure: og.sure, orgN: og.name || "", all: [{ why: ["الهيئة"] }] }; if (fin && d.d === fin) d.d = (d.all || []).filter(function (z) { return z < fin; }).sort().pop() || ""; if (c.t === "mar") { var hd = dates(norm(text).slice(0, 1500))[0]; d.d = p.sure && pr && pr.mdate || (hd ? hd.d : ""); d.sure = !!(pr && pr.mdate && p.sure); } // تاريخ الصفقة من غلافها، لا من مرسوم مذكور داخلها
    return { to: dirOf(c.t, text) === "out" ? toOf(text) : "", orgN: p.orgN || "", fin: fin, t: c.t, sureT: c.sure, pid: p.id, sureP: p.sure, whyP: p.all[0] ? p.all[0].why : [], ref: ref, date: d.d, sureD: d.sure && !/^(?:anc|aao|ouv)$/.test(c.t), dates: d.all || [], dir: dirOf(c.t, text), name: title(c.t, ref, text) }; }
  /* ---------- فصل صفحات PDF: أين تبدأ وثيقة جديدة ---------- */
  /* صفحات صُوّرت بغير ترتيبها: «2/3، 1/3، 3/3» متتالية ومن نفس المجموع تُعاد إلى ترتيبها. غير ذلك لا يُمس. ← {ord، hold: أول مجموعة لم تكتمل} */
  function order(pages) { var P = pages.map(function (t) { var m = /(?:صفحه|page)\s*:?\s*(\d{1,2})\s*(?:\/|من|sur|de)\s*(\d{1,2})(?!\d)/.exec(norm(t)); return m && +m[1] >= 1 && +m[1] <= +m[2] && +m[2] > 1 && +m[2] < 21 ? [+m[1], +m[2]] : null; }), o = pages.map(function (t, i) { return i; }), hold = -1, i = 0; while (i < P.length) { var a = P[i]; if (!a) { i++; continue; } var n = a[1], g = [], h = {}; while (g.length < n && P[i + g.length] && P[i + g.length][1] === n && !h[P[i + g.length][0]]) { h[P[i + g.length][0]] = 1; g.push(i + g.length); } if (g.length === n) { g.slice().sort(function (x, y) { return P[x][0] - P[y][0]; }).forEach(function (v, k) { o[i + k] = v; }); i += n; } else { if (i + g.length === P.length && hold < 0) hold = i; i += Math.max(1, g.length); } } return { ord: o, hold: hold }; }
  function split(pages) { var O = order(pages).ord; return split0(O.map(function (i) { return pages[i]; })).map(function (g) { return g.map(function (i) { return O[i]; }); }); }
  function split0(pages) { // pages: [نص] ← [[0,1],[2],...]
    var G0 = []; pages.forEach(function (t, i) { var x = norm(t).trim(), c = classify(t), top = c.t !== "let" && c.pos < Math.max(420, .4 * x.length) && c.s >= 11, g = GARDE.test(x.slice(0, 260)), pg = /(?:صفحه|page)\s*(\d+)\s*(?:\/|من|sur|de)\s*(\d+)/.exec(x), prev = G0[G0.length - 1], nw = !prev, n = inner(x), cov = COVER.test(x.slice(0, 700)) && x.length < 1100 && !/^(?:ods|stop|repr|rprov|rdef|irs|sit|dec|att|bex|main|avn|caut)$/.test(top ? c.t : "");
      if (prev) { var r = refOf(c.t, t), big = prev.t === "mar" || prev.t === "avn"; if (pg && +pg[1] > 1) nw = false; else if (pg && +pg[1] === 1) nw = true; else if (cov && !big) nw = true; else if (top && (c.t !== prev.t || (r && prev.r && r !== prev.r) || g)) nw = true; else if (g && x.length > 120) nw = true;
        if (nw && !g && !top && !cov) nw = false; if (nw && prev.t === "sit" && /(?:partie\s+maitre|صاحب\s+المشروع|جزء\s+الهييه)/.test(x.slice(0, 200))) nw = false;
        if (big) nw = nw && !n && !cov && top && c.s >= 16 && /^(?:ods|stop|repr|rprov|rdef|irs|sit|bex|main|avn|idh)$/.test(c.t) && c.t !== prev.t && (g || c.s >= 22); // داخل الصفقة: لا تبدأ وثيقة إلا بعنوان رسمي واضح
        else if (n && !cov && !(top && c.t !== "mar" && c.s >= 16)) { if (/^(?:let|mar|conv|pv|fac)$/.test(prev.t)) { nw = false; prev.t = "mar"; } else if (n >= 2 || g) { nw = true; c = { t: "mar" }; } } }
      if (nw) G0.push({ t: cov ? "mar" : c.t, r: cov ? "" : refOf(c.t, t), p: [i] }); else prev.p.push(i); });
    return G0.map(function (g) { return g.p; }); }
  /* ---------- الحساب: نفس دوال لوحة البرامج ---------- */
  function r2(n) { n = Number(n) || 0; return Math.sign(n) * Math.round(Number((Math.abs(n) * 100).toPrecision(15))) / 100; }
  function mny(n) { n = r2(n); var s = Math.abs(n).toFixed(2).split("."); return (n < 0 ? "-" : "") + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + s[1]; }
  function qty(n) { n = Math.round((Number(n) || 0) * 1000) / 1000; return String(n).replace(".", ","); } // كما في النماذج: 3600 و12,5، بلا نقطة آلاف حتى لا تلتبس بالفاصلة
  function num(v) { v = nd(v).replace(/\s/g, "").replace("٫", "."); if (v === "" || v === "-") return v === "-" ? 0 : NaN; if (v.indexOf(",") >= 0) v = v.replace(/\./g, "").replace(",", "."); else if (/^-?\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ""); return /^-?\d+(\.\d+)?$/.test(v) ? parseFloat(v) : NaN; }
  var A = function (x) { return Array.isArray(x) ? x.filter(Boolean) : x ? Object.keys(x).map(function (k) { return x[k]; }) : []; };
  function sits(d) { var S = d && d.sits || {}; return Object.keys(S).map(function (k) { var s = Object.assign({}, S[k]); s.key = k; return s; }).sort(function (a, b) { return a.no - b.no; }); }
  function avOf(av, no) { return A(av).filter(function (a) { return a.from <= no; }).sort(function (a, b) { return b.no - a.no; })[0] || null; } // الملحق الساري على الوضعية رقم no
  function boq(d, av, no) { // الكميات السارية: الملحق يحل محل الصفقة ابتداءً من وضعيته، والوضعيات القديمة لا تُمس
    var a = avOf(av, no), b = A(d && d.boq).map(function (i) { return { k: i.k, d: i.d, u: i.u, q0: Number(i.q) || 0, q: a && a.q && a.q[i.k] != null ? Number(a.q[i.k]) : Number(i.q) || 0, p: Number(i.p) || 0 }; });
    if (a) A(a.nw).forEach(function (i) { if (!b.some(function (x) { return x.k === i.k; })) b.push({ k: i.k, d: i.d, u: i.u, q0: 0, q: Number(a.q && a.q[i.k]) || 0, p: Number(i.p) || 0 }); }); return b; }
  function before(d, k, no) { return Math.round(sits(d).reduce(function (t, s) { return s.no < no ? t + (Number(s.q && s.q[k]) || 0) : t; }, 0) * 1e6) / 1e6; }
  function ht(b, f) { return r2(b.reduce(function (t, i) { return t + r2(f(i) * i.p); }, 0)); }
  function ttc(h, t) { return r2(h + r2(h * t / 100)); }
  function nextNo(d) { var s = sits(d); return (s.length ? s[s.length - 1].no : 0) + 1; }
  function compute(d, av, no, q) { // q: كميات الشهر ← كل أرقام الوضعية، مع الفحوص
    var t = d.tva != null ? Number(d.tva) : 19, b = boq(d, av, no), err = [], S = sits(d), miss = S.filter(function (s) { return s.no < no && !s.q; }).map(function (s) { return s.no; });
    var R = b.map(function (i, n) { var pv = before(d, i.k, no), m = Number(q[i.k]) || 0, c = Math.round((pv + m) * 1e6) / 1e6, w = []; if (m < 0) w.push("كمية سالبة"); if (c > i.q + 1e-6) w.push(m > 0 ? "المجموع " + qty(c) + " يتجاوز " + qty(i.q) : "المنجز سابقاً " + qty(pv) + " أكثر من كمية الملحق " + qty(i.q)); return { k: i.k, n: n + 1, d: i.d, u: i.u, q: i.q, q0: i.q0, p: i.p, pv: pv, mo: m, cu: c, w: w }; });
    var H = ht(R, function (r) { return r.mo; }), P = ht(R, function (r) { return r.pv; }), C = ht(R, function (r) { return r.cu; }), M = ht(R, function (r) { return r.q; });
    var o = { no: no, tva: t, rows: R, ht: H, ttc: ttc(H, t), pht: P, cht: C, cttc: ttc(C, t), mttc: ttc(M, t), av: avOf(av, no), miss: miss }; var tol = .006 * b.length * (S.length + 1) + .01 * (S.length + 1); o.pttc = r2(S.reduce(function (a, s) { return s.no < no ? a + (Number(s.ttc) || 0) : a; }, 0)); if (!miss.length && Math.abs(ttc(P, t) - o.pttc) > tol) err.push("مجموع الوضعيات السابقة المسجّل " + mny(o.pttc) + " لا يساوي كمياتها " + mny(ttc(P, t)));
    if (Math.abs(r2(o.pttc + o.ttc) - o.cttc) > tol && !miss.length) err.push("السابق + الشهر لا يساوي المتراكم"); if (!miss.length) o.cttc = r2(o.pttc + o.ttc); o.err = err; return o; }
  function avTotals(d, q, nw) { var up = 0, dn = 0, m = 0, a = 0; A(d.boq).forEach(function (i) { var x = q[i.k] != null ? Number(q[i.k]) : Number(i.q), y = r2(i.q * i.p), z = r2(x * i.p); m += y; a += z; if (z > y) up += z - y; else dn += y - z; }); A(nw).forEach(function (i) { var z = r2((Number(q[i.k]) || 0) * i.p); a += z; up += z; }); return { up: r2(up), dn: r2(dn), ht0: r2(m), ht: r2(a), df: r2(a - m), pc: m ? r2((a - m) / m * 100) : 0 }; }
  function nextIrsal(refs, year) { // refs: كل أرقام الإرسال المعروفة [«0141» أو «0141/2026»]؛ ← آخر رقم + 1
    var mx = 0, y = 0; refs.forEach(function (r) { var m = /(\d{1,5})(?:\s*\/\s*(20\d\d))?/.exec(nd(r.n || r)); if (!m) return; var yy = Number(m[2] || r.y || 0); if (yy > y) { y = yy; mx = 0; } if (yy === y && +m[1] > mx) mx = +m[1]; }); return { n: ("000" + (mx + 1)).slice(-Math.max(4, String(mx + 1).length)), last: mx, y: y, newYear: !!(y && year > y) }; }
  function yearOf(p) { var m = /^(20\d\d)/.exec(p.mdate || p.ods || "") || /(20\d\d)/.exec(p.ref || ""); return m ? +m[1] : 0; }
  function parseRef(ref) { var d = dates(ref)[0], m = /(\d{1,4}(?:\s*\/\s*20\d\d)?)/.exec(nd(ref || "").replace(d ? /\d{1,2}\s*[\/\-.]\s*\d{1,2}\s*[\/\-.]\s*20\d\d|20\d\d\s*[\/\-.]\s*\d{1,2}\s*[\/\-.]\s*\d{1,2}/ : /$^/, "")); return { mref: m ? m[1].replace(/\s/g, "") : "", mdate: d ? d.d : "" }; }
  function textTable(it) { // جدول من PDF رقمي: items [{s,x,y}] ← [[كمية، سابق، شهر، مجموع]] بلا أي قراءة صورة
    var two = it.filter(function (i) { return /^\d\d$/.test(i.s); }), best = []; two.filter(function (i) { return i.s === "01"; }).forEach(function (a) { var col = two.filter(function (i) { return Math.abs(i.x - a.x) < 6 && i.y <= a.y; }).sort(function (p, q) { return q.y - p.y; }), run = []; col.forEach(function (c) { if (+c.s === run.length + 1) run.push(c); }); if (run.length > best.length) best = run; });
    if (best.length < 3) return []; var N = /^(\d+(?:[.,]\d+)?|\d{1,3}(?:\.\d{3})+(?:,\d+)?|-)$/, rtl = !it.some(function (i) { return i.x > best[0].x + 5 && Math.abs(i.y - best[0].y) < 2; });
    return best.map(function (r) { return it.filter(function (i) { return i !== r && N.test(i.s) && Math.abs(i.y - r.y) < 2; }).sort(function (a, b) { return rtl ? b.x - a.x : a.x - b.x; }).slice(-4).map(function (i) { return num(i.s); }); }); }
  G.AMRules = { order: order, learn: learn, letter: letter, subject: subject, T: T, SEC: SEC, secOf: secOf, stampOf: stampOf, toOf: toOf, orgTo: orgTo, named: named, hid: hid, ORG: ORG, TORG: TORG, orgOf: orgOf, finOf: finOf, inner: inner, norm: norm, nd: nd, classify: classify, dates: dates, pickDate: pickDate, matchProject: matchProject, comKeys: comKeys, refOf: refOf, dirOf: dirOf, title: title, analyse: analyse, split: split, r2: r2, mny: mny, qty: qty, num: num, sits: sits, avOf: avOf, boq: boq, before: before, ttc: ttc, nextNo: nextNo, compute: compute, avTotals: avTotals, nextIrsal: nextIrsal, yearOf: yearOf, parseRef: parseRef, dmy: dmy, textTable: textTable, A: A };
})(typeof globalThis !== "undefined" ? globalThis : self);
