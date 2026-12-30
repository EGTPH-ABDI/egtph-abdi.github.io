/* مركز المراقبة: تحديث الوثائق بين البرامج الأربعة (ملف المؤسسة، العتاد، العمال، مكتب الأمانة).
   أي برنامج تحدّث، بأي وثيقة، متى، ومن أين جاءت النسخة، وما ينتظر أو لم ينجح (طلب المسير 29/12/2026).
   قراءة فقط: لا يكتب شيئاً في أي قاعدة، ولا يحمّل صورة وثيقة. يقرأ اسمها وتاريخها ووقت حفظها ومن حفظها (by)، ويبقى ذلك على الشاشة ولا يدخل السجل.
   برنامج لم تنجح قراءته يُكتب «لم يُقرأ»، ولا يُحسب سليماً. قاعدة «أيهما أحدث» من egtph-latest.js وحده. */
(function (G) {
  "use strict";
  var U = function (p) { return "https://egtph-" + p + "-default-rtdb.europe-west1.firebasedatabase.app"; };
  var BASE = { dossier: U("dossier") + "/egtph/dossier", parc_document: U("parc") + "/egtph/EGTPH-mat-2026-CnucIO2DZnBAHqMitxm1Y86k", rh: U("rh") + "/egtph-rh/rh_v3_MBInR2bhdTMRnHOL1ts1g187pZhstcz1VwtcHtjz8" };
  var APPS = ["dossier", "parc_document", "rh", "amana"], CO = { maj_company: ["cnas", "شهادة CNAS للمؤسسة", "Attestation CNAS"], cac_company: ["cacob", "شهادة CACOBATPH", "Attestation CACOBATPH"] };
  var PIECE = { casnos: ["casnos", "شهادة CASNOS", "Attestation CASNOS"], qualif: ["qual", "شهادة التأهيل", "Qualification"], rc: ["rc", "السجل التجاري", "Registre de commerce"], nif: ["nif", "بطاقة NIF", "Carte NIF"], nis: ["nis", "بطاقة NIS", "Carte NIS"], role: ["role", "مستخرج الجداول", "Extrait de rôle"] };
  var VEH = { cg: ["cg", "البطاقة الرمادية", "Carte grise"], as: ["vas", "التأمين", "Assurance"], ct: ["ct", "المراقبة التقنية", "Contrôle technique"] };
  var KIND = { af: ["انتساب CNAS", "Affiliation CNAS"], dip: ["شهادة عامل", "Diplôme"], att: ["شهادة عمل", "Attestation de travail"], exp: ["شهادة خبرة", "Attestation d’expérience"], cni: ["بطاقة تعريف", "Pièce d’identité"] };
  var WAIT = "egtph_mk_wait", LATE = 24e5, T0 = Date.now(), DAY = 864e5;
  function iso(s) { return /^\d{4}-\d\d-\d\d$/.test(s || "") ? s : ""; }
  function vals(x) { return x ? Object.keys(x).map(function (k) { return x[k]; }).filter(Boolean) : []; }
  function ls(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function todayIso() { var d = new Date(), p = function (n) { return ("0" + n).slice(-2); }; return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }
  /* اسم الوثيقة كما كُتب، بلا أي رقم طويل (تعريف، بنك، ضمان، جباية) */
  function clean(s) { return String(s || "").replace(/\d(?:[ .\-]?\d){8,}/g, "•••").replace(/\s+/g, " ").trim().slice(0, 90); }

  G.egtphDocs = function (H) { /* H: token(id)، t(ar, fr)، get؟ (للاختبار) */
    var t = H.t, RHC = {}, NM = {}, EQ = null, AF = {}, AFK = [], S = { at: 0, busy: false, ev: [], need: [], wait: [], err: {}, last: {}, exp: {}, af: 0 };
    function call(app, path, q) {
      return H.token(app).then(function (k) {
        if (!k) throw new Error("token"); var c = G.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (c) c.abort(); }, 15000);
        return fetch(BASE[app] + path + ".json?auth=" + encodeURIComponent(k) + (q ? "&" + q : ""), { cache: "no-store", signal: c ? c.signal : undefined }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }).then(function (v) { clearTimeout(tm); return v; }, function (e) { clearTimeout(tm); throw e; });
      });
    }
    var get = H.get || call, one = function (app, path) { return get(app, path, "shallow=true"); }; /* قيمة واحدة: shallow يضمن ألا تُحمَّل صورة أبداً */
    function pool(L, n, f) { var i = 0, o = []; function go() { if (i >= L.length) return Promise.resolve(); var j = i++; return Promise.resolve(f(L[j])).then(function (v) { o[j] = v; return go(); }); } return Promise.all(Array.apply(null, Array(Math.min(n, L.length || 1))).map(go)).then(function () { return o; }); }

    function readDossier() { return Promise.all([get("dossier", "/pieces"), get("dossier", "/choices")]).then(function (a) { return { p: a[0] || {}, ch: a[1] || {} }; }); }
    function readParc() {
      return Promise.all([one("parc_document", "/_mod"), get("parc_document", "_imgv"), one("parc_document", "_img")]).then(function (a) {
        var m = String(a[0] || 0), eq = EQ && EQ.m === m ? Promise.resolve(EQ) : Promise.all([get("parc_document", "/equipment"), get("parc_document", "/deletedIds")]).then(function (b) { var no = vals(b[1]).map(function (d) { return String(d.id != null ? d.id : d); }); return (EQ = { m: m, L: vals(b[0]).filter(function (e) { return e.veh && e.id != null && no.indexOf(String(e.id)) < 0; }) }); });
        return eq.then(function (E) { return { L: E.L, v: a[1] || {}, im: a[2] || {} }; });
      });
    }
    /* من حفظ آخر صورة: القديمة تدخل الأرشيف في نفس اللحظة ومعها اسم البرنامج الذي استبدلها */
    function whoParc(k, at) { return one("parc_document", "_img_hist/" + k).then(function (h) { var b = Object.keys(h || {}).map(Number).filter(function (x) { return x <= at + 2000 && at - x < 18e4; }).sort(function (x, y) { return y - x; })[0]; return b ? one("parc_document", "_img_hist/" + k + "/" + b + "/by") : ""; }).catch(function () { return ""; }); }
    function readRh() {
      return one("rh", "/files").then(function (x) {
        AFK = Object.keys(x || {}).filter(function (k) { return /^af_/.test(k); });
        return pool(Object.keys(x || {}), 10, function (k) { return one("rh", "/files/" + k + "/updatedAtMs").then(function (ms) { return { k: k, ms: Number(ms) || 0 }; }); });
      }).then(function (L) {
        L.sort(function (a, b) { return b.ms - a.ms; });
        return pool(L.filter(function (x, i) { return i < 14 || CO[x.k]; }), 6, function (x) {
          if (RHC[x.k] && RHC[x.k].ms === x.ms) return RHC[x.k]; var f = "/files/" + x.k + "/";
          return Promise.all(["by", "deleted", "meta/validUntil", "meta/issued", "meta/source"].map(function (p) { return one("rh", f + p); })).then(function (v) { return (RHC[x.k] = { k: x.k, ms: x.ms, by: String(v[0] || ""), del: !!v[1], fin: iso(v[2]), date: iso(v[3]), src: String(v[4] || "") }); });
        });
      });
    }
    function worker(id) { if (NM[id]) return Promise.resolve(NM[id]); return Promise.all([one("rh", "/records/workers/" + id + "/data/N"), one("rh", "/records/workers/" + id + "/data/P")]).then(function (a) { return (NM[id] = [a[0], a[1]].filter(function (x) { return typeof x === "string"; }).join(" ")); }).catch(function () { return ""; }); }
    function js(src, ok) { return ok() ? Promise.resolve() : new Promise(function (y, n) { var s = document.createElement("script"); s.src = src; s.onload = y; s.onerror = n; document.head.appendChild(s); }); }
    function readDesk() { return js("egtph-latest.js", function () { return !!G.EGTPHLatest; }).then(function () { return js("egtph-doc.js", function () { return !!G.EGTPHDoc; }); }).then(function () { return G.EGTPHLatest.list(); }); }

    function build(R, wk) {
      var ev = [], need = [], wait = [], exp = {}, D = R.dossier, P = R.parc_document, W = R.rh, A = R.amana, L = G.EGTPHLatest, td = todayIso(), pins = (D && D.ch && D.ch.deskVeh) || {}, cars = P ? P.L : [];
      var vname = function (e) { var m = String(e.matricule || "").replace(/[^\w \-.\u0600-\u06ff]/g, "").slice(0, 20); return [clean(e.name), m && "\u2066" + m.replace(/-/g, "\u2011") + "\u2069"].filter(Boolean).join(" "); };
      /* نفس النسخة في مكتب الأمانة: نفس النوع والتاريخين، وحُفظت هناك قبلها */
      function desk(ty, fin, date, at, vid, vk) { return !!A && (fin || date) && L.of(ty).some(function (d) { return (d.fin || "") === (fin || "") && (d.date || "") === (date || "") && (d.at || 0) <= at + 6e4 && (!vid || L.veh(d, vk, cars, pins) === vid); }); }
      function add(app, k, name, o) { if (o.at > 0) ev.push(Object.assign({ app: app, k: k, name: name, src: "", fin: "", see: false }, o)); }
      /* آجال الوثائق السارية: نفس الوثائق التي تنبّه إليها مهمة الهاتف (egtph-archive-2026، send.mjs)، كل وثيقة في برنامجها وحده. النسخ القديمة في مكتب الأمانة أرشيف، لا تُحسب */
      if (D) { exp.dossier = []; if (P) exp.parc_document = []; } if (W) exp.rh = [];
      if (D) Object.keys(D.p).forEach(function (id) {
        var p = D.p[id] || {}, q = PIECE[id], nm = clean(t(p.ar || (q && q[1]) || p.fr, p.fr || (q && q[2]) || p.ar)) || t("وثيقة", "Document");
        add("dossier", id, nm, { at: +p.t || 0, fin: iso(p.fin), del: !!p.deleted, src: p.by === "amana" || (q && desk(q[0], p.fin, p.date, +p.t || 0)) ? "amana" : p.by === "app" ? "self" : "" });
        if (!p.deleted && iso(p.fin) && !/^abe/.test(p.cat || "")) exp.dossier.push({ name: nm, fin: p.fin });
        if (!p.deleted && !p.nofin && !p.fin && /^(casnos|qualif)$/.test(id)) need.push({ k: "fin:" + id, y: "fin", app: "dossier", name: nm });
      });
      if (P) {
        var ch = (D && D.ch) || {}, inFile = function (e) { return !(ch.vehNo || {})[e.id] && ((ch.veh || {})[e.id] === true || (P.im[e.id + "_cg"] && P.im[e.id + "_as"] && (!e.needsCT || P.im[e.id + "_ct"]))); };
        cars.forEach(function (e) { Object.keys(VEH).forEach(function (vk) {
          var k = e.id + "_" + vk, o = (vk === "as" ? e.assurance : vk === "ct" ? e.ct : null) || {}, at = +P.v[k] || 0, by = (R.by || {})[k + at], nm = t(VEH[vk][1], VEH[vk][2]) + " · " + vname(e); if (D && vk !== "cg" && (vk === "as" || e.needsCT) && iso(o.fin) && inFile(e)) exp.parc_document.push({ name: nm, fin: o.fin }); if (!P.im[k]) return;
          add("parc_document", k, nm, { at: at, fin: iso(o.fin), see: true, src: by === "amana" || desk(VEH[vk][0], iso(o.fin), iso(o.deb), at, String(e.id), vk) ? "amana" : by === "dossier" ? "dossier" : by === "parc" ? "self" : "" });
          if (vk !== "cg" && !(vk === "ct" && !e.needsCT) && !iso(o.fin) && D && inFile(e)) need.push({ k: "fin:" + k, y: "fin", app: "dossier", name: nm });
        }); });
      }
      if (W) W.forEach(function (f) {
        var j = f.k.indexOf("_"), kd = KIND[f.k.slice(0, j).replace(/\d$/, "")], c = CO[f.k], nm = c ? t(c[1], c[2]) : (kd ? t(kd[0], kd[1]) : t("وثيقة عامل", "Document salarié")) + (wk[f.k.slice(j + 1)] ? " · " + clean(wk[f.k.slice(j + 1)]) : "");
        add("rh", f.k, nm, { at: f.ms, fin: f.fin, del: f.del, see: !!c || /^af/.test(f.k), src: f.by === "amana" || f.src === "amana" || (c && desk(c[0], f.fin, f.date, f.ms)) ? "amana" : f.by === "dossier" ? "dossier" : f.by ? "self" : "" });
        if (c && !f.del && f.fin) exp.rh.push({ name: nm, fin: f.fin });
        if (c && !f.del && !f.fin) need.push({ k: "fin:" + f.k, y: "fin", app: "dossier", name: nm });
      });
      if (A) {
        Object.keys(A).forEach(function (k) { var d = A[k]; if (d && !d.del) add("amana", k, clean(d.name) || t("وثيقة", "Document"), { at: +d.at || 0, fin: iso(d.fin), src: "self" }); });
        /* نسخة أحدث في مكتب الأمانة لم تدخل مكانها بعد: نفس شروط الجلب التلقائي في ملف المؤسسة (autoPull) */
        var behind = function (ty, c, nm, k, vid, vk) { var d = L.of(ty).filter(function (x) { return !vid || L.veh(x, vk, cars, pins) === vid; })[0]; if (!d || c.del || !L.newer(c, d) || (c.has && c.at >= (d.at || 0)) || (!c.has && d.fin && d.fin < td)) return; wait.push({ k: "new:" + k + ":" + d.k, y: "new", app: vid ? "parc_document" : CO[k] ? "rh" : "dossier", name: nm, at: +d.at || 0, fin: iso(d.fin) }); };
        if (D) Object.keys(PIECE).forEach(function (id) { var p = D.p[id] || {}; behind(PIECE[id][0], { has: !!p.id && !p.deleted, del: !!p.deleted, fin: p.fin || "", date: p.date || "", at: +p.t || 0 }, t(PIECE[id][1], PIECE[id][2]), id); });
        if (W) Object.keys(CO).forEach(function (k) { var f = W.filter(function (x) { return x.k === k; })[0] || {}; behind(CO[k][0], { has: !!f.k && !f.del, del: !!f.del, fin: f.fin || "", date: f.date || "", at: f.ms || 0 }, t(CO[k][1], CO[k][2]), k); });
        if (P && D) {
          cars.forEach(function (e) { Object.keys(VEH).forEach(function (vk) { if (vk === "ct" && !e.needsCT) return; var k = e.id + "_" + vk, o = (vk === "as" ? e.assurance : vk === "ct" ? e.ct : null) || {}, has = !!P.im[k]; behind(VEH[vk][0], { has: has, fin: has ? o.fin || "" : "", date: has ? o.deb || "" : "", at: +P.v[k] || 0 }, t(VEH[vk][1], VEH[vk][2]) + " · " + vname(e), k, String(e.id), vk); }); });
          /* وثيقة سارية لم تُعرف مركبتها: يختارها المسير في ملف المؤسسة (نفس deskAsk) */
          ["as", "ct"].forEach(function (vk) { L.of(VEH[vk][0]).forEach(function (d) { if (!d.fin || d.fin < td || L.veh(d, vk, cars, pins)) return; if (cars.some(function (e) { var o = (vk === "as" ? e.assurance : e.ct) || {}; return P.im[e.id + "_" + vk] && o.fin === d.fin && (!d.date || o.deb === d.date); })) return; need.push({ k: "veh:" + d.k, y: "veh", app: "dossier", at: +d.at || 0, fin: iso(d.fin), name: t(VEH[vk][1], VEH[vk][2]) + (d.name ? " · " + clean(d.name) : "") }); }); });
        }
      }
      ev.sort(function (a, b) { return b.at - a.at; }); return { ev: ev, need: need, wait: wait, exp: exp };
    }
    /* ما بقي في هذا الهاتف ولم يصل إلى القاعدة */
    function phone() {
      var o = [], n = function (k) { return Object.keys(ls(k)).length; }, p = n("egtph_parc_imgwait"), r = n("egtph_rh_wait");
      if (p) o.push({ k: "tel:parc", y: "tel", app: "parc_document", n: p }); if (r) o.push({ k: "tel:rh", y: "tel", app: "rh", n: r });
      return Promise.resolve(G.EGBG && G.EGBG.desk ? G.EGBG.desk() : 0).catch(function () { return 0; }).then(function (a) { if (a) o.push({ k: "tel:amana", y: "tel", app: "amana", n: a }); return o; });
    }
    /* ينتظر منذ أكثر من 40 دقيقة واللوحة أخذت وقتها لتجلبه: «لم ينجح» */
    function age(L) { var o = ls(WAIT), z = {}, now = Date.now(); L.forEach(function (x) { z[x.k] = o[x.k] || now; x.since = z[x.k]; x.late = now - x.since > LATE && now - T0 > 4e5; }); try { localStorage.setItem(WAIT, JSON.stringify(z)); } catch (e) {} return L; }

    function load() {
      if (S.busy) return Promise.resolve(S); S.busy = true; var R = {}, err = {}, safe = function (k, f) { return Promise.resolve().then(f).then(function (v) { R[k] = v; }, function (e) { err[k] = String((e && e.message) || "شبكة").slice(0, 40); }); };
      return Promise.all([safe("dossier", readDossier), safe("parc_document", readParc), safe("rh", readRh), safe("amana", H.desk || readDesk)]).then(function () {
        var P = R.parc_document, B = {}, top = P ? Object.keys(P.v).filter(function (k) { return P.im[k]; }).sort(function (a, b) { return P.v[b] - P.v[a]; }).slice(0, 10) : [], ids = (R.rh || []).map(function (f) { var j = f.k.indexOf("_"); return CO[f.k] ? "" : f.k.slice(j + 1); }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }), wk = {};
        return Promise.all([pool(top, 5, function (k) { return whoParc(k, +P.v[k]).then(function (b) { B[k + (+P.v[k])] = b; }); }), pool(ids, 5, function (i) { return worker(i).then(function (n) { wk[i] = n; }); }), phone()]).then(function (a) {
          R.by = B; var x = build(R, wk); S.ev = x.ev; S.need = x.need; S.exp = x.exp; S.wait = age(a[2].concat(x.wait)); S.err = err; S.at = Date.now();
          APPS.forEach(function (i) { S.last[i] = err[i] ? S.last[i] || 0 : S.at; });
        });
      }).catch(function (e) { S.err.all = String((e && e.message) || "خطأ").slice(0, 40); }).then(function () { S.busy = false; return S; });
    }
    /* انتساب كل عامل نشط: آخر صلاحيته. يُقرأ بعد ظهور الباقي، ويُحفظ في الذاكرة نصف ساعة */
    function more() {
      if (S.err.rh || S.err.all || !S.at) return Promise.resolve(S);
      return pool(AFK, 8, function (k) { var c = AF[k], id = k.slice(3), w = "/records/workers/" + id + "/data/"; if (c && Date.now() - c.at < 18e5) return c; return Promise.all([one("rh", "/files/" + k + "/meta/validUntil"), one("rh", "/files/" + k + "/deleted"), one("rh", w + "st"), one("rh", w + "deleted"), worker(id)]).then(function (v) { return (AF[k] = { at: Date.now(), fin: v[1] || v[3] || v[2] === "INACTIF" || !v[4] ? "" : iso(v[0]), name: v[4] }); }); }).then(function () { S.af = Date.now(); return S; }, function () { S.af = 0; return S; });
    }
    /* bad انتهت · soon تنتهي خلال 30 يوماً · read هل قُرئت كلها */
    function expiry(app) {
      var td = todayIso(), z = new Date(); z.setDate(z.getDate() + 30); var p = function (n) { return ("0" + n).slice(-2); }, in30 = z.getFullYear() + "-" + p(z.getMonth() + 1) + "-" + p(z.getDate()), L = S.exp[app], by = function (a, b) { return a.fin > b.fin ? 1 : -1; };
      if (!L || S.err[app] || S.err.all) return { bad: [], soon: [], read: false };
      if (app === "rh") L = L.concat(AFK.filter(function (k) { return AF[k] && AF[k].fin; }).map(function (k) { return { name: t(KIND.af[0], KIND.af[1]) + " · " + clean(AF[k].name), fin: AF[k].fin }; }));
      return { bad: L.filter(function (x) { return x.fin < td; }).sort(by), soon: L.filter(function (x) { return x.fin >= td && x.fin <= in30; }).sort(by), read: app !== "rh" || !!S.af };
    }
    /* الخطوط بين البرامج: من أين إلى أين، وما مرّ على كل خط هذا الأسبوع أو ينتظر عليه. لا خط بلا تحديث مسجّل بمصدره.
       ok وصلت · read يقرؤها ملف المؤسسة من مكانها (لا يُسجَّل وصول) · ask تنتظر اختيار المركبة · wait تنتظر · late لم تنجح */
    function links(z1, z2) { /* z1 وz2: مدة أخرى (إعادة اليوم) */
      var z = z1 || Date.now() - 7 * DAY, M = {}, add = function (a, b, x) { if (z2 && (x.at < z || x.at > z2)) return; var k = a + ">" + b; (M[k] = M[k] || { k: k, from: a, to: b, L: [] }).L.push(x); };
      S.ev.forEach(function (e) {
        if (e.at < z || e.app === "amana") return; var x = { name: e.name, at: e.at, fin: e.fin, del: e.del, st: "ok" };
        if (e.src === "amana") add("amana", e.app, x); else if (e.src === "dossier" && e.app !== "dossier") add("dossier", e.app, x);
        if (e.see && e.src !== "dossier") add(e.app, "dossier", { name: e.name, at: e.at, fin: e.fin, del: e.del, st: "read" });
      });
      S.wait.forEach(function (w) { if (w.y === "new") add("amana", w.app, { name: w.name, at: w.at, fin: w.fin, st: w.late ? "late" : "wait" }); });
      S.need.forEach(function (n) { if (n.y === "veh") add("amana", "parc_document", { name: n.name, at: n.at, fin: n.fin, st: "ask" }); });
      var R = { late: 4, ask: 3, wait: 2, ok: 1, read: 0 };
      return Object.keys(M).map(function (k) { var l = M[k]; l.L.sort(function (a, b) { return R[b.st] - R[a.st] > 0 && R[b.st] > 1 ? 1 : R[a.st] > 1 && R[a.st] > R[b.st] ? -1 : b.at - a.at; }); l.st = l.L.reduce(function (m, x) { return R[x.st] > R[m] ? x.st : m; }, "read"); l.at = Math.max.apply(0, l.L.map(function (x) { return x.at; })); return l; }).sort(function (a, b) { return b.at - a.at; });
    }
    return { load: load, more: more, expiry: expiry, links: links, S: S, APPS: APPS, clean: clean,
      of: function (app) { return S.ev.filter(function (e) { return e.app === app || (app === "dossier" && e.see); }); }, /* ملف المؤسسة يقرأ وثائق المركبات وشهادات CNAS من مكانها مباشرة */
      week: function (app) { var z = Date.now() - 7 * DAY; return S.ev.filter(function (e) { return e.app === app && e.at > z; }).length; } };
  };
})(window);
