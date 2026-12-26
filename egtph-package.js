/* EGTPH — إدخال حزمة وثائق (26/12/2026، طلب المسير: الوثيقة نفسها داخل برنامجها، لا معلوماتها فقط).
   ملف واحد فيه وثائق جاهزة، يُفتح من اللوحة (⋮ ← إدخال حزمة وثائق). كل وثيقة تذهب إلى Firebase برنامجها بجلسة المسير نفسها:
   rh ← وثائق العامل (egtph-rh)، parc ← وثائق المركبة (parc_document)، dossier ← ملف المؤسسة.
   لا يُكتب شيء قبل الزر. القديم يبقى في الأرشيف. العامل أو المركبة غير المسجلة: لا تُنشأ، والوثيقة تنتظر. نفس الحزمة تُفتح مرتين بلا تكرار. */
(function (G) {
  "use strict";
  var U = function (p) { return "https://" + p + "-default-rtdb.europe-west1.firebasedatabase.app"; };
  var DB = { rh: { id: "rh", url: U("egtph-rh"), base: "/egtph-rh/rh_v3_MBInR2bhdTMRnHOL1ts1g187pZhstcz1VwtcHtjz8", ar: "العمال", fr: "RH" }, parc: { id: "parc_document", url: U("egtph-parc"), base: "/egtph/EGTPH-mat-2026-CnucIO2DZnBAHqMitxm1Y86k", ar: "العتاد", fr: "Matériel" }, dossier: { id: "dossier", url: U("egtph-dossier"), base: "/egtph/dossier", ar: "ملف المؤسسة", fr: "Dossier entreprise" } };
  var KIND = { permis: "رخصة السياقة", capac: "شهادة الكفاءة المهنية", contrat: "عقد العمل", cni: "بطاقة التعريف", dip: "الشهادة", exp: "شهادة الخبرة", att: "شهادة العمل", cg: "البطاقة الرمادية", as: "التأمين", ct: "المراقبة التقنية", pm: "رخصة السير" };
  var FULL = 900 * 1048576; // حد القاعدة المجانية 1 جيغا: نتوقف قبله
  var up = function (s) { return String(s || "").toUpperCase().normalize("NFKD").replace(/[^A-Z]/g, ""); }, dig = function (s) { return String(s || "").replace(/\D/g, ""); }, list = function (o) { return Array.isArray(o) ? o : Object.values(o || {}); };
  function call(app, path, val, q) { var c = DB[app], a = G.EGPKHost.apps.find(function (x) { return x.id === c.id; }); return G.EGPKHost.token(a).then(function (tk) { if (!tk) throw new Error("سجّل الخروج ثم ادخل بكلمة السر مرة واحدة: لا جلسة في برنامج " + c.ar); return fetch(c.url + c.base + path + ".json?auth=" + encodeURIComponent(tk) + (q || ""), val === undefined ? { cache: "no-store" } : { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(val) }); }).then(function (r) { if (!r.ok) throw new Error(c.ar + " " + r.status); return r.json(); }); }
  function check(p) { if (!p || p.kind !== "egtph-package" || p.v !== 1 || !Array.isArray(p.items) || !p.items.length) throw new Error("هذا الملف ليس حزمة وثائق EGTPH"); p.items.forEach(function (x) { var ok = DB[x.app] && (x.app === "rh" ? /^(permis|capac|contrat|cni|dip|exp|att)$/.test(x.k) && x.who && x.b64 && /^(image\/jpeg|application\/pdf)$/.test(x.type) : x.app === "parc" ? /^(cg|as|ct|pm)$/.test(x.k) && x.mat && /^data:image\/jpeg;base64,/.test(x.img) : /^[a-z][a-z0-9_]{1,40}$/.test(x.id) && Array.isArray(x.pages) && x.pages.length && x.pages.every(function (g) { return /^data:image\/jpeg;base64,/.test(g.src); })); if (!ok) throw new Error("وثيقة غير صالحة في الحزمة"); }); return p; }
  /* من هو العامل؟ الاسم واللقب معاً، وتاريخ الميلاد إن كان مكتوباً في الجهتين. أكثر من واحد = لا أحد */
  function worker(ws, w) { var h = ws.filter(function (x) { return up(x.N) === up(w.N) && up(x.P) === up(w.P) && (!x.dd || !w.dd || String(x.dd).slice(0, 10) === w.dd); }); return h.length === 1 ? h[0] : null; }
  function vehicle(es, mat) { var h = es.filter(function (e) { return e && dig(e.matricule) && dig(e.matricule) === dig(mat); }); return h.length === 1 ? h[0] : null; }
  /* ← s: add جديدة، rep تستبدل والقديمة في الأرشيف، same موجودة، who صاحبها غير مسجل */
  async function plan(p, C) {
    C = C || route; var out = [], ws = null, pa = null, taken = {}; // taken: مكان أخذته وثيقة سابقة من نفس الحزمة
    for (var i = 0; i < p.items.length; i++) { var x = p.items[i], r = { x: x };
      if (x.app === "rh") { ws = ws || list(await C("rh", "/records/workers")).map(function (z) { return z && z.data; }).filter(function (z) { return z && z.id && !z.deleted; }); var w = worker(ws, x.who); if (!w) { r.s = "who"; out.push(r); continue; } r.wid = w.id; var free = null, first = null, same = false;
        for (var n = 1; n < 10; n++) { var sl = x.k + (n > 1 ? n : ""), o; if (taken[sl + "_" + w.id]) continue; o = await C("rh", "/files/" + sl + "_" + w.id); if (!o || o.deleted) { free = free || sl; if (!o) break; continue; } if (o.b64 === x.b64) { same = true; break; } first = first || { sl: sl, o: o }; }
        if (same) r.s = "same"; else if (x.add || !first) { r.s = free ? "add" : "full"; r.sl = free; } else { r.s = "rep"; r.sl = first.sl; r.old = first.o; } if (r.sl) taken[r.sl + "_" + w.id] = 1; }
      else if (x.app === "parc") { pa = pa || { eq: await C("parc", "/equipment"), del: list(await C("parc", "/deletedIds")).map(function (d) { return String(d && d.id != null ? d.id : d); }) }; var e = vehicle(list(pa.eq).filter(function (z) { return z && pa.del.indexOf(String(z.id)) < 0; }), x.mat); if (!e) { r.s = "who"; out.push(r); continue; } r.eid = e.id; r.key = e.id + "_" + x.k; var im = await C("parc:_img", "/" + r.key); r.old = im; r.s = im === x.img ? "same" : im ? "rep" : "add"; }
      else { var pc = await C("dossier", "/pieces/" + x.id); r.old = pc; r.s = pc && !pc.deleted ? (pc.sha === x.sha ? "same" : "rep") : "add"; }
      out.push(r); }
    return out;
  }
  /* مسارات صور العتاد خارج عقدة البيانات: _img و_imgv و_img_hist */
  function route(app, path, val, q) { var m = /^parc:(_img|_imgv|_img_hist)$/.exec(app); if (!m) return call(app, path, val, q); var b = DB.parc.base; DB["parc" + m[1]] = DB["parc" + m[1]] || { id: "parc_document", url: DB.parc.url, base: b + m[1], ar: DB.parc.ar }; return call("parc" + m[1], path, val, q); }
  async function run(rows, C, step) {
    C = C || route; var now = Date.now(), done = 0;
    for (var i = 0; i < rows.length; i++) { var r = rows[i], x = r.x; if (r.s !== "add" && r.s !== "rep") continue; if (step) step(i, rows.length); now++;
      try {
        if (x.app === "rh") { var f = r.sl + "_" + r.wid, nw = await C("rh", "/files/" + f); if (r.s === "add" && nw && !nw.deleted) throw new Error("وصلت وثيقة أخرى في نفس المكان، افتح الحزمة من جديد"); if (r.s === "rep") await C("rh", "/files_hist/" + f + "/" + now, r.old); await C("rh", "/files/" + f, { kind: r.sl, wid: r.wid, name: x.name, label: x.label || "", fin: x.fin || "", type: x.type, size: Math.floor(x.b64.length * 3 / 4), updatedAtMs: now, ocrText: "", b64: x.b64 }); }
        else if (x.app === "parc") { if (r.s === "rep") await C("parc:_img_hist", "/" + r.key + "/" + now, { img: r.old, t: now, by: "package" }); await C("parc:_img", "/" + r.key, x.img); await C("parc:_imgv", "/" + r.key, now); var eq = await C("parc", "/equipment"), ix = Object.keys(eq || {}).find(function (k) { return eq[k] && String(eq[k].id) === String(r.eid); }); if (ix != null) { await C("parc", "/equipment/" + ix + "/_mod", now); await C("parc", "/_mod", now); await C("parc", "/savedAt", new Date(now).toISOString()); } }
        else { var used = list(await C("dossier", "/pieces")).reduce(function (s, q) { return s + list(q && q.pages).reduce(function (a, g) { return a + (g.b ? 0 : (g.n || 0) * 1.37); }, 0); }, 0); if (used > FULL) throw new Error("قاعدة ملف المؤسسة قاربت حدها المجاني"); var v = r.old ? (r.old.v || 1) + 1 : 1, refs = [];
          for (var j = 0; j < x.pages.length; j++) { var g = x.pages[j], k = x.id + "_v" + v + "_p" + j; await C("dossier", "/pages/" + k, g.src); refs.push({ k: k, b: 0, w: g.w, h: g.h, n: Math.round(g.src.length * .75) }); }
          if (r.old) await C("dossier", "/piecesHist/" + x.id + "/v" + (r.old.v || 1), r.old);
          await C("dossier", "/pieces/" + x.id, Object.assign({ ord: now % 100000, layout: "single", bank: "" }, r.old || {}, { id: x.id, cat: x.cat, ar: x.ar, fr: x.fr, title: x.title || "", date: x.date || "", fin: x.fin || "", duplex: x.pages.length > 1, opt: !!x.opt, sha: x.sha, v: v, gv: 1, t: now, by: "package", deleted: null, pages: refs })); }
        r.s = "ok"; done++;
      } catch (e) { r.s = "err"; r.e = e.message; }
    }
    return done;
  }
  /* ── الشاشة ── */
  var T = { add: ["جديدة", "#0b6b3a"], rep: ["تستبدل القديمة (تبقى في الأرشيف)", "#8a4b00"], same: ["موجودة من قبل", "#555"], who: ["صاحبها غير مسجل في البرنامج، لن تُدخل", "#b42318"], full: ["لا مكان: 9 وثائق من هذا النوع", "#b42318"], ok: ["دخلت ✓", "#0b6b3a"], err: ["لم تدخل", "#b42318"] };
  var name = function (x) { return x.app === "rh" ? x.who.ar || x.who.N + " " + x.who.P : x.app === "parc" ? x.car + " " + x.mat : x.ar; }, dmy = function (f) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(f || ""); return m ? m[3] + "/" + m[2] + "/" + m[1] : ""; };
  var src = function (x) { return x.app === "rh" ? (x.type === "image/jpeg" ? "data:image/jpeg;base64," + x.b64 : x.thumb || "") : x.app === "parc" ? x.img : x.pages[0].src; };
  function row(r) { var x = r.x, s = T[r.s]; return '<div style="display:flex;gap:10px;align-items:center;padding:10px 0;border-top:1px solid rgba(128,128,128,.3)">' + (src(x) ? '<img alt="" src="' + src(x) + '" style="width:64px;height:64px;object-fit:cover;border-radius:8px;background:#fff;flex:none">' : "") + '<div style="flex:1;min-width:0;line-height:1.6"><b>' + G.EGPKHost.esc(name(x)) + "</b><br>" + G.EGPKHost.esc((x.app === "dossier" ? "" : KIND[x.k] + (x.label && x.app === "rh" ? " (" + x.label + ")" : "") + "، ") + "برنامج " + DB[x.app].ar) + (x.fin ? "، إلى " + dmy(x.fin) : "") + '<br><span style="background:#fff;color:' + s[1] + ';border-radius:6px;padding:1px 8px;font-weight:700;display:inline-block">' + G.EGPKHost.esc(s[0] + (r.e ? ": " + r.e : "")) + "</span></div></div>"; }
  function show(rows, foot) { G.EGPKHost.modal("إدخال حزمة وثائق", '<div dir="rtl" id="egpk"><div style="max-height:58vh;overflow:auto">' + rows.map(row).join("") + '</div><div id="egpkF" style="padding-top:12px">' + foot + "</div></div>"); }
  async function load(file) {
    G.EGPKHost.modal("إدخال حزمة وثائق", '<p dir="rtl" id="egpk">جارٍ قراءة الحزمة ومقارنتها بالبرامج…</p>'); var rows;
    try { rows = await plan(check(JSON.parse(await file.text())), route); } catch (e) { G.EGPKHost.modal("إدخال حزمة وثائق", '<p dir="rtl">' + G.EGPKHost.esc(e instanceof SyntaxError ? "الملف غير كامل أو ليس حزمة وثائق" : e.message) + "</p>"); return; }
    var n = rows.filter(function (r) { return r.s === "add" || r.s === "rep"; }).length; show(rows, n ? '<button id="egpkGo" type="button" style="width:100%;min-height:50px;font-size:17px;font-weight:700;border:0;border-radius:12px;background:#f2a900;color:#111">إدخال الوثائق (' + n + ")</button>" : "كل ما في الحزمة موجود من قبل أو ينتظر تسجيل صاحبه.");
    var b = document.getElementById("egpkGo"); if (b) b.onclick = async function () { b.disabled = true; var d = await run(rows, route, function (i, m) { b.textContent = "جارٍ الإدخال " + (i + 1) + " / " + m; }), bad = rows.filter(function (r) { return r.s === "err"; }).length; show(rows, "<b>الوثائق التي دخلت: " + d + "." + (bad ? " لم تدخل: " + bad + ". افتح الحزمة مرة أخرى لإعادة المحاولة." : " افتح كل برنامج مرة واحدة والإنترنت موجود، ثم تبقى الوثائق في الهاتف.") + "</b>"); };
  }
  function pick() { var i = document.createElement("input"); i.type = "file"; i.onchange = function () { if (i.files[0]) load(i.files[0]); }; i.click(); }
  G.EGPK = { open: pick, load: load, plan: plan, run: run, check: check, worker: worker, vehicle: vehicle };
})(self);
