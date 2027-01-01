/* EGTPH — شهادات حسن التنفيذ في ملف المؤسسة (30/12/2026، المسير: «شهادات ليس بها ختم إنما فقط مسودات، والقراءة لا تعمل جيداً، وهناك شهادات مزدوجة»).
   ثلاثة أشياء فقط: هل عليها ختم أو إمضاء؟ ماذا تقول؟ وهل هما نفس الشهادة؟ القاعدة: ما لا يُعرف يقيناً يُقال إنه غير مؤكد، والمبلغ لا يُكتب إلا إذا اتفقت قراءتان، لأنه يدخل في المناقصات. */
(function (G) {
  "use strict";
  var DN = [63, 75, 90, 110, 125, 160, 200, 250, 300, 315, 350, 400, 500, 600, 630, 700, 800, 900, 1000, 1200, 1400, 1500];
  var lat = function (s) { return String(s || "").replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); }).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ""); };
  var ar = function (s) { return lat(s).replace(/[\u064b-\u0652ـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\u0621-\u064aa-z0-9]+/gi, " ").trim(); };
  function cv(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function size(src, k) { var c = cv(src.width * k, src.height * k), x = c.getContext("2d", { willReadFrequently: true }); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, c.width, c.height); return c; }

  /* ---------- الختم والإمضاء: حبر أزرق أو بنفسجي أو أحمر في أسفل الورقة ----------
     ink رأيته، none الصورة ملونة وليس فيها حبر ملون، bw الصورة بلا ألوان فلا يُعرف */
  function ink(src) {
    var c = size(src, Math.min(1, 900 / Math.max(src.width, src.height))), W = c.width, H = c.height, d = c.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, H).data, n = W * H, br = [], bg = [], col = 0, i, j;
    for (i = 0; i < n; i += 7) { j = i * 4; if (d[j] + d[j + 1] + d[j + 2] > 330) { br.push(d[j + 2] - d[j]); bg.push(d[j + 2] - d[j + 1]); } }
    var med = function (L) { L.sort(function (a, b) { return a - b; }); return L.length ? L[L.length >> 1] : 0; }, mr = med(br), mg = med(bg), cols = new Uint32Array(W), rows = new Uint32Array(H), k = 0;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      j = (y * W + x) * 4; var R = d[j], g = d[j + 1], B = d[j + 2]; if (Math.max(R, g, B) - Math.min(R, g, B) > 18) col++;
      if (y < H * .4 || y > H * .985 || x < W * .02 || x > W * .98) continue; var u = B - R - mr, v = B - g - mg, w = R - g - (mg - mr);
      if ((u > 30 && v > 12) || (w > 50 && u < -30)) { k++; cols[x]++; rows[y]++; }
    }
    var span = function (L, m) { var a = -1, b = -1, t = 0; for (var q = 0; q < L.length; q++) t += L[q]; var s = 0; for (q = 0; q < L.length; q++) { s += L[q]; if (a < 0 && s > t * .05) a = q; if (b < 0 && s >= t * .95) b = q; } return (b - a) / m; };
    if (k >= n * .0005 && span(cols, W) > .04 && span(rows, H) > .02) return "ink";
    return col < n * .0004 ? "bw" : "none";
  }

  /* ---------- القراءة ---------- */
  var js = {}; function load(u, ok) { return ok() ? Promise.resolve() : js[u] || (js[u] = new Promise(function (y, n) { var s = document.createElement("script"); s.src = u; s.onload = y; s.onerror = function () { delete js[u]; n(new Error("تعذر تحميل أداة القراءة")); }; document.head.appendChild(s); })); }
  async function ocr(c, lang) { try { var r = await G.EGTPHOcr.recognize(c, lang, { ai: false, fast: true, paddle: false, noRotate: true }); return r && r.data && r.data.text || ""; } catch (e) { return ""; } }
  /* تعديل الورقة كما يفعل مكتب الأمانة: تدويرها وقص ما حولها وتقويم ميلها */
  /* اتجاه الورقة: كم كلمة معروفة تُقرأ في وسطها. صورة أصغر وبمحرك واحد: كانت هذه الخطوة تأخذ وقت قراءة كاملة، مرتين */
  var KW = /(?:^|[^a-z0-9\u0621-\u064a])(?:de|du|des|la|le|les|et|en|au|pour|avec|dans|date|nom|numero|travaux|commune|marche|montant|total|projet|attestation|certificat|من|في|الي|علي|رقم|تاريخ|بلديه|ولايه|المشروع|مشروع|الصفقه|اشغال|الاشغال|شهاده|الجمهوريه|الوطني|مع|مبلغ)(?=[^a-z0-9\u0621-\u064a]|$)/g;
  async function words(q) { try { var h = q.height * .45, t = cv(q.width, h); t.getContext("2d").drawImage(q, 0, q.height * .2, q.width, h, 0, 0, q.width, t.height); t = size(t, Math.min(1, 1500 / Math.max(t.width, t.height))); var w = await G.EGTPHOcr.worker("ara+fra"); await w.setParameters({ tessedit_pageseg_mode: "3" }); var r = await w.recognize(t, {}, { text: true }); return (ar(String(r && r.data && r.data.text || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase()).match(KW) || []).length; } catch (e) { return 0; } }
  function page() { return load("../amana/page.js", function () { return G.AMPage; }); }
  var mem = new WeakMap(); // الورقة نفسها لا تُقوَّم مرتين
  function straight(c, go) { var p = mem.get(c); if (!p) { p = page().then(function () { return G.AMPage.fix(c, words, 2300, null, function (q, t) { if (go) go(t); }); }).then(function (r) { if (r && r.c) r.c._turn = r.turn || 0; return r && r.c || c; }).catch(function () { return c; }); mem.set(c, p); } return p; }
  var money = function (t) { return (lat(t).match(/(?:^|[^\d.,\/])\d{1,3}(?:[.\s]\d{3})+,\d{2}(?!\d)/g) || []).map(function (s) { return Number(s.replace(/[^\d,]/g, "").replace(/^,+/, "").replace(",", ".")); }).filter(function (v) { return v >= 10000; }); };
  var uniq = function (L) { return L.filter(function (v, i) { return L.indexOf(v) === i; }); };
  /* الأكثر اتفاقاً. n عدد القراءات المتفقة، other: قراءة أخرى مخالفة */
  function vote(L, id) { var m = {}; L.forEach(function (v) { if (v == null || v === "") return; var k = id ? id(v) : String(v); (m[k] = m[k] || { v: v, n: 0 }).n++; }); var o = Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.n - a.n; }); return o.length ? { v: o[0].v, n: o[0].n, other: o.length > 1 && o[1].n === o[0].n } : { v: null, n: 0 }; }
  var ints = function (l) { return (lat(l).match(/(?:^|[^\d.,\/\-])\d{2,5}(?![\d\/\-]|[.,]\d)/g) || []).map(function (s) { return Number(s.replace(/\D/g, "")); }); };
  /* الأطوال: كل قناة قرأتها قراءتان بقطرها وطولها، ولا يوجد سطر آخر فيه قطر وطول لم يدخل. وإلا لا شيء */
  function pipes(X, T) {
    var L = X.map(function (x) { return x.pipes || []; }).sort(function (a, b) { return b.length - a.length; })[0] || []; var rows = T.map(function (t) { return lat(t).split("\n").map(ints).filter(function (z) { return z.length >= 2; }); });
    var ok = L.every(function (p) { return p.dn && rows.filter(function (R) { return R.some(function (z) { return z.indexOf(p.dn) >= 0 && z.indexOf(p.len) >= 0 && p.dn !== p.len; }); }).length >= 2; });
    var miss = rows.some(function (R) { return R.some(function (z) { return z.some(function (v) { return DN.indexOf(v) >= 0; }) && z.some(function (v) { return v >= 20 && DN.indexOf(v) < 0 && !(v > 1990 && v < 2100); }) && !z.some(function (v) { return L.some(function (p) { return p.len === v; }); }); }); });
    if (!L.length) return { v: null, q: miss || T.some(function (t) { return /قنا[ةه]|قنوات|[أا]نابيب|شبك|لشرب|مط(?:\s|$)/.test(t); }) };
    return ok && !miss ? { v: L } : { v: null, q: true };
  }
  /* first: نص القراءة الأولى (وقد تكون من الذكاء). extract: قارئ حقول الشهادة. ← {a: الحقول المؤكدة, q: أسماء ما لم يتأكد, amounts} */
  async function read(c, first, extract) {
    var w = await straight(c), s = size(w, 1700 / Math.max(w.width, w.height)), two = async function (l) { return [await ocr(w, l), await ocr(s, l)]; }, R = await Promise.all([two("ara"), two("fra")]); /* لكل لغة محركها: يعملان معاً */ return merge([first || ""].concat(R[0]), R[1], extract);
  }
  function merge(T, F, extract) {
    var X = T.filter(Boolean).map(function (t) { return extract(t); }), a = {}, q = [], all = T.concat(F).filter(Boolean), junk = function (s) { return (String(s).match(/[^\u0600-\u06ff\s\d.,:()\/\-]/g) || []).length; };
    var word = function (k) { var v = vote(X.map(function (x) { return x[k]; }), ar); if (v.n >= 2) return v.v; return X.map(function (x) { return x[k]; }).filter(Boolean).sort(function (x, y) { return junk(x) - junk(y); })[0] || ""; };
    a.proj_ar = word("proj_ar"); a.owner_ar = word("owner_ar");
    var k = vote(X.map(function (x) { return x.contract_date ? x.contract : ""; })), kx = X.filter(function (x) { return x.contract; });
    if (k.n >= 2 && !k.other) { var z = X.filter(function (x) { return x.contract === k.v; })[0]; a.contract = z.contract; a.contract_date = z.contract_date; a.contract_kind = z.contract_kind; } else if (kx.length) q.push("رقم الصفقة وتاريخها");
    /* المبلغ: نفس الرقم في قراءتين، ولا مبلغ آخر معه إلا إذا قال النص أيهما مبلغ الصفقة */
    var M = {}, near = X.map(function (x) { return x.amount; }).filter(Boolean); T.concat(F).forEach(function (t, i) { uniq(money(t).concat(i < T.length && t ? [extract(t).amount].filter(Boolean) : [])).forEach(function (v) { M[v] = (M[v] || 0) + 1; }); });
    var am = Object.keys(M).map(Number), sure = am.filter(function (v) { return M[v] >= 2; }), pick = sure.length === 1 && am.length === 1 ? sure[0] : 0; if (!pick) { var y = uniq(near).filter(function (v) { return sure.indexOf(v) >= 0; }); if (y.length === 1 && uniq(near).length === 1) pick = y[0]; }
    if (!pick && sure.length === 1 && am.every(function (v) { return v === sure[0] || M[v] === 1 && M[sure[0]] >= 3; })) pick = sure[0];
    if (pick) a.amount = pick; else q.push("المبلغ");
    var r = vote(X.map(function (x) { return x.reception; })); if (r.v && !r.other && (r.n >= 2 || X.length < 2)) a.reception = r.v; else if (r.v || T.some(function (t) { return /استلام/.test(t); })) q.push("تاريخ الاستلام");
    var d = vote(X.map(function (x) { return x.delay_n ? x.delay_n + (x.delay_u || "") : ""; })); if (d.n >= 2 && !d.other) { var e = X.filter(function (x) { return x.delay_n + (x.delay_u || "") === d.v; })[0]; a.delay_n = e.delay_n; a.delay_u = e.delay_u; }
    var p = pipes(X, all); if (p.v) { a.pipes = p.v; a.length = p.v.reduce(function (s, x) { return s + x.len; }, 0); } else if (p.q) q.push("الأطوال");
    a.final = X.some(function (x) { return x.final; }); a.aep = X.some(function (x) { return x.aep; }); a.date = vote(X.map(function (x) { return x.date; })).v || "";
    return { a: a, q: q, amounts: am };
  }

  /* ---------- نفس الشهادة؟ ---------- */
  /* رقم الصفقة وتاريخها من أي كتابة: «07 du 03/02/2025»، «09/2026» مع تاريخ */
  function key(ref, date) { var s = lat(ref), m = /(\d{4})-(\d\d)-(\d\d)/.exec(date || "") || /(20\d\d)[\/.\-](\d{1,2})[\/.\-](\d{1,2})(?!\d)/.exec(s), x = !m && /(\d{1,2})[\/.\-](\d{1,2})[\/.\-](20\d\d)/.exec(s), p = function (v) { return ("0" + v).slice(-2); }, d = m ? m[1] + "-" + p(m[2]) + "-" + p(m[3]) : x ? x[3] + "-" + p(x[2]) + "-" + p(x[1]) : "", n = /\d+/.exec(s), y = d ? d.slice(0, 4) : (/20\d\d/.exec(s) || [""])[0]; return n && y ? { n: Number(n[0]), d: d, y: y } : null; }
  var NUM = { "الاول": 1, "الاولي": 1, "الثاني": 2, "الثانيه": 2, "الثالث": 3, "الثالثه": 3, "الرابع": 4, "الرابعه": 4 };
  function part(s) { var m = /(?:شطر|شريحه|حصه|lot|tranche)\s*(?:رقم)?\s*(\d+|الاولي|الاول|الثانيه|الثاني|الثالثه|الثالث|الرابعه|الرابع)/i.exec(ar(s)); return m ? NUM[m[1]] || Number(m[1]) : 0; }
  function like(a, b) { var g = function (s) { s = ar(s).replace(/(^| )(?:مشروع|انجاز|شهاده|حسن|التنفيذ|بلديه)(?= |$)/g, " ").replace(/\s+/g, " "); var o = {}, i; for (i = 0; i < s.length - 2; i++) o[s.slice(i, i + 3)] = 1; return Object.keys(o); }, x = g(a), y = g(b); if (x.length < 8 || y.length < 8) return 0; var h = x.filter(function (t) { return y.indexOf(t) >= 0; }).length; return h / Math.min(x.length, y.length); }
  /* 1 نفس الصفقة، 0 صفقتان، -1 لا يُعرف. الرقم وحده يتكرر بين البلديات، فالسنة لا تكفي بلا اسم المشروع */
  function deal(a, b) { if (!a.key || !b.key) return -1; if (a.key.n !== b.key.n || a.key.y !== b.key.y) return 0; if (a.key.d && b.key.d) return a.key.d === b.key.d ? 1 : like(a.title, b.title) >= .5 ? -1 : 0; return like(a.title, b.title) >= .5 ? 1 : -1; }
  /* وثيقتان من مكتب الأمانة. a,b: {f,url,pid,no,date,key,amount,title} ← 1 نفس الشهادة، 0 شهادتان، -1 لا يُعرف. التاريخ وحده لا يكفي أبداً */
  function same(a, b) {
    if (a.f && a.f === b.f || a.url && a.url === b.url) return 1; var k = deal(a, b), n = function (s) { return lat(s).replace(/[^\d\/]/g, "").replace(/^0+/, "").replace(/\/20\d\d$/, ""); };
    if (k === 0) return 0; var no = a.no && b.no ? n(a.no) === n(b.no) : null, d = a.date && b.date ? a.date === b.date : null, m = a.amount && b.amount ? Math.abs(a.amount - b.amount) < 1 : null;
    if (no === false || m === false || d === false) return 0; var one = k === 1 || a.pid && a.pid === b.pid; return one && (no && d !== false || d && m) ? 1 : one || no && d ? -1 : 0;
  }
  /* الشهادة موجودة في الملف؟ p: {contract,amount,title} ← 1 نعم، 0 لا، -1 ربما */
  function has(a, p) {
    var b = { key: key(p.contract, p.contract_date), title: p.title }, k = deal(a, b), m = a.amount && p.amount ? Math.abs(a.amount - p.amount) < 1 : a.pamt && p.amount && Math.abs(a.pamt - p.amount) < 1 ? true : null, t = like(a.title, p.title), x = part(a.title), y = part(p.title);
    if (k === 0) return 0; if (k === 1) return m === false && a.sure ? -1 : 1; if (m) return 1; if (x && y && x !== y) return 0; return t >= .7 ? -1 : 0;
  }
  G.EGTPHCert = { ink: ink, read: read, merge: merge, straight: straight, warm: page, key: key, deal: deal, same: same, has: has, like: like, part: part, money: money };
})(window);
