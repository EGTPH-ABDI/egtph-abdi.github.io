/* EGTPH — «أين الأحدث؟» لكل البرامج (29/12/2026، المسير: «ملف المؤسسة يحدث من parc و rh والعكس صحيح، أين يجدون الأحدث يحدث»).
   لكل وثيقة مكان واحد: وثائق المركبات في العتاد، وشهادات CNAS وCACOBATPH ووثائق العمال في العمال، والباقي في ملف المؤسسة. من يضيف وثيقة يكتبها في مكانها، والبقية تقرأها منه.
   هذا الملف فيه شيئان مشتركان: قاعدة «أيهما أحدث»، وقراءة مكتب الأمانة (بجلسة اللوحة، قراءة فقط). لا يكتب شيئاً. */
(function (G) {
  "use strict";
  var DESK = "https://egtph-apps-default-rtdb.europe-west1.firebasedatabase.app/egtph-apps", docs = null;
  var iso = function (s) { return /^\d{4}-\d\d-\d\d$/.test(s || "") ? s : ""; };
  /* نسختان من نفس الوثيقة: 1 الأولى أحدث، -1 الثانية، 0 لا يمكن الحكم. تاريخ الوثيقة نفسها يحسم، لا وقت رفعها، والمقروء يغلب غير المقروء */
  function cmp(a, b) {
    var af = iso(a && a.fin), bf = iso(b && b.fin), ad = iso(a && a.date), bd = iso(b && b.date), s = function (x, y) { return x === y ? 0 : x > y ? 1 : -1; };
    if (af && bf && af !== bf) return s(af, bf);
    if (ad && bd && ad !== bd) return s(ad, bd);
    if (af && bf) return 0;
    if (af || bf) return af ? (bd && bd > af ? -1 : 1) : (ad && ad > bf ? 1 : -1);
    return ad && bd ? 0 : ad ? 1 : bd ? -1 : 0;
  }
  /* هل n أحدث من الموجودة c؟ أشد من cmp: عند تناقض التاريخين لا تُستبدل الموجودة وحدها */
  function newer(c, n) {
    if (!c.has) return true;
    if (n.date && c.date && n.date < c.date) return false;
    if (n.fin && c.fin) return n.fin > c.fin;
    if (n.date && c.date) return n.date > c.date;
    return !!(n.date && c.fin && n.date > c.fin);
  }
  function out() { try { if ((JSON.parse(localStorage.getItem("egtph_apps_lock_v1")) || {}).face) return false; var a = Number(localStorage.getItem("egtph_apps_login_at")); return !!a && Date.now() - a > 864e6; } catch (e) { return false; } }
  async function tok() { if (out()) return ""; for (var w = G; w; w = w === w.parent ? null : w.parent) { try { var f = w.firebase, a = f && f.apps.filter(function (x) { return x.options.projectId === "egtph-apps"; })[0], u = a && a.auth().currentUser; if (u) return await u.getIdToken(); } catch (e) {} } return ""; }
  async function get(p, q) { var k = await tok(); if (!k) throw new Error("desk"); var r = await fetch(DESK + p + ".json?auth=" + encodeURIComponent(k) + (q || ""), Object.assign({ cache: "no-store" }, G.AbortSignal && AbortSignal.timeout ? { signal: AbortSignal.timeout(20000) } : {})); if (!r.ok) throw new Error("desk " + r.status); return r.json(); }
  /* قائمة وثائق مكتب الأمانة. all: من جديد، وإلا الجديدة وحدها */
  async function list(all) {
    var g = API.get; if (all || !docs) { docs = await g("/_amana/docs") || {}; return docs; }
    var ks = Object.keys(await g("/_amana/docs", "&shallow=true") || {}), add = ks.filter(function (k) { return !docs[k]; }); if (add.length > 20) { docs = await g("/_amana/docs") || {}; return docs; }
    for (var i = 0; i < add.length; i++) docs[add[i]] = await g("/_amana/docs/" + add[i]); Object.keys(docs).forEach(function (k) { if (ks.indexOf(k) < 0) delete docs[k]; }); return docs;
  }
  /* الوثائق الصالحة للأخذ من نوع t، الأحدث أولاً */
  function of(t) { return Object.keys(docs || {}).map(function (k) { return Object.assign({ k: k }, docs[k]); }).filter(function (d) { return d.t === t && d.f && !d.del && /pdf|^image\//.test(d.mime || ""); }).sort(function (a, b) { return cmp(b, a) || (b.at || 0) - (a.at || 0); }); }
  async function file(d) {
    var o = await API.get("/_amana_files/" + d.f), m = o && o.m; if (!m) throw new Error("الملف لم يصل بعد من الهاتف الذي صُوّر به");
    var s = (Array.isArray(o.c) ? o.c : Object.keys(o.c || {}).sort(function (a, b) { return a - b; }).map(function (k) { return o.c[k]; })).join(""); if (m.len && s.length !== m.len) throw new Error("الملف في مكتب الأمانة غير كامل");
    var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < u.length; i++) u[i] = b.charCodeAt(i); var pdf = /pdf/.test(m.mime || d.mime); return new File([u], "amana." + (pdf ? "pdf" : "jpg"), { type: pdf ? "application/pdf" : "image/jpeg" });
  }
  /* مركبة الوثيقة: ما اختاره المسير (pins من ملف المؤسسة، أو veh من مكتب الأمانة)، وإلا ما عُرف يقيناً من نصها، وإلا "" */
  var VM = {}; function veh(d, kind, list, pins) { var p = (pins || {})[d.k] || d.veh; if (p) return String(p); var key = d.k + "|" + list.length; if (!(key in VM)) { VM[key] = ""; try { var r = G.EGTPHDoc.vehiclePick([d.name, d.txt].filter(Boolean).join("\n"), list, kind); if (r.sure) VM[key] = String(r.best.e.id); } catch (e) {} } return VM[key]; }
  async function pins() { try { var k = G.EGTPHAuth && G.EGTPHAuth.getToken("dossier"); if (!k) return {}; var r = await fetch("https://egtph-dossier-default-rtdb.europe-west1.firebasedatabase.app/egtph/dossier/choices/deskVeh.json?auth=" + encodeURIComponent(k), { cache: "no-store" }); return r.ok ? await r.json() || {} : {}; } catch (e) { return {}; } }
  /* الوجه والظهر في صورة واحدة، كما يحفظها العتاد */
  function sheet(L) { var w = Math.max.apply(0, L.map(function (v) { return v.width; })), h = L.reduce(function (s, v) { return s + v.height * w / v.width; }, 0), s = Math.min(1, 1800 / Math.max(w, L.length > 1 ? h / 2 : h)), o = document.createElement("canvas"), x, y = 0; o.width = Math.round(w * s); o.height = Math.round(h * s); x = o.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, o.width, o.height); L.forEach(function (v) { var z = v.height * w / v.width * s; x.drawImage(v, 0, y, o.width, z); y += z; }); return o.toDataURL("image/jpeg", 0.78); }
  async function jpeg(f, pdfjs) {
    var L = [], c, x; if (/pdf/.test(f.type)) { var pj = await pdfjs.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise; for (var i = 1; i <= Math.min(2, pj.numPages); i++) { var g = await pj.getPage(i), v = g.getViewport({ scale: 1 }); v = g.getViewport({ scale: 2300 / Math.max(v.width, v.height) }); c = document.createElement("canvas"); c.width = Math.round(v.width); c.height = Math.round(v.height); x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); await g.render({ canvasContext: x, viewport: v }).promise; L.push(c); } }
    else { var u = URL.createObjectURL(f), im = new Image(); await new Promise(function (y, n) { im.onload = y; im.onerror = function () { n(new Error("image")); }; im.src = u; }); URL.revokeObjectURL(u); c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext("2d").drawImage(im, 0, 0); L.push(c); }
    return sheet(L); }
  var API = G.EGTPHLatest = { veh: veh, pins: pins, sheet: sheet, jpeg: jpeg, cmp: cmp, newer: newer, tok: tok, get: get, list: list, of: of, file: file, docs: function () { return docs; } };
})(window);
