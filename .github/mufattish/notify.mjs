// مفتش EGTPH — التبليغ. لا يغيّر أي كود ولا أي حساب.
//  المستودع العام (بلا مفتاح): Issue واحدة في GitHub تصل بالبريد، وتُغلق وحدها بعد الإصلاح. لا يصلها أي شيء من الحسابات الحقيقية.
//  المستودع الخاص (EGTPH_PUSH وNO_ISSUE=1): تنبيه على أيقونة البرنامج والهاتف، وصفحة «المفتش» في لوحة البرامج (egtph-apps/_inspector).
import fs from "node:fs";
const rd = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean) : null), rj = (f) => { try { return JSON.parse(fs.readFileSync(f, "utf8")); } catch (e) { return null; } };
const NAME = { gestion: "التسيير", facture: "الفواتير", caution: "الكفالات والاستلام", commande: "أوامر الشراء", rh: "الموارد البشرية", lapayeparmois: "سجل الأجور", semaine: "الأسبوع", parc_document: "العتاد والمناقصات", dossier: "ملف المؤسسة", service: "صيانة الأسطول", compta: "المحاسبة والجباية", qanun: "المستشار القانوني", amana: "مكتب الأمانة", calcul: "الحاسبة التقنية", dashboard: "لوحة البرامج" };
const by = {}, sure = []; const add = (a, m) => { by[a] = by[a] || []; if (!by[a].includes(m)) { by[a].push(m); sure.push([a, m]); } };
[["findings-logic.txt", "اختبارات الحساب"], ["findings-twin.txt", "الحاسبة الثانية"], ["findings-pages.txt", "فتح الصفحات"]].forEach(([f, n]) => { const p = rd(f); if (p === null) add("dashboard", `المفتش نفسه لم يكمل ${n} — يحتاج مراجعة`); else p.forEach((l) => add(...l.split("\t"))); });
const H = rj("findings-history.json"), X = rj("findings-exam.json"), SC = rj("findings-scan.json") || [], LR = rj("results-logic.json") || [], PR = rj("results-pages.json");
if (process.env.EGTPH_PUSH) try {
  const S = JSON.parse(process.env.EGTPH_PUSH), KEY = "AIzaSyC-jLXkEWlwjQpeg1Yk4TMraXeWYOe6PBA", R = "https://egtph-apps-default-rtdb.europe-west1.firebasedatabase.app/egtph-apps/", AL = "apps_v1_GCLD9MRi4O6r2pYcyw5K6DR2tqb4tsH5WvmjvUdz/alerts";
  const lg = await (await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: S.email, password: S.password, returnSecureToken: true }) })).json();
  if (!lg.idToken) throw new Error("فشل الدخول");
  const u = (p) => `${R}${p}.json?auth=${lg.idToken}`, get = async (p) => { const r = await fetch(u(p)); if (!r.ok) throw new Error("قراءة " + p.split("/").pop() + " HTTP " + r.status); return r.json(); };
  // لا كتابة إلا في مكانين: تنبيهات المفتش (insp_* / hist_*) وصفحته
  const put = async (p, v) => { if (p !== "_inspector" && !new RegExp("^" + AL + "/(insp|hist)_").test(p)) throw new Error("كتابة ممنوعة"); const r = await fetch(u(p), { method: "PUT", body: JSON.stringify(v) }); if (!r.ok) throw new Error("كتابة " + p.split("/").pop().replace(/hist_abs_.*/, "hist_abs") + " HTTP " + r.status + " " + (await r.text()).slice(0, 160)); };
  const cur = (await get(AL)) || {}, t = Date.now(), day = new Date(t + 36e5).toISOString().slice(0, 10);
  const alert = (id, a, severity, title, message) => { const c = cur[id]; if (c && c.status !== "resolved" && c.title === title && c.message === message) return; return put(`${AL}/${id}`, { id, source: "المفتش", app: a === "dashboard" ? "" : a, severity, title, message: message.slice(0, 420), dueAt: "", createdAt: (c && c.status !== "resolved" && c.createdAt) || t, updatedAt: t, read: false, status: "open" }); };
  for (const [a, f] of Object.entries(by)) await alert("insp_" + a, a, "critical", `المفتش: ${f.length === 1 ? "خطأ" : f.length + " أخطاء"} في ${NAME[a] || a}`, f[0].slice(0, 300) + (f.length > 1 ? ` (+${f.length - 1})` : ""));
  for (const [id, c] of Object.entries(cur)) if (id.startsWith("insp_") && !by[id.slice(5)] && c && c.status !== "resolved" && c.severity === "critical") await put(`${AL}/${id}`, Object.assign({}, c, { status: "resolved", updatedAt: t }));
  // الحسابات الحقيقية: هذه التنبيهات لا تُغلق وحدها، تبقى حتى يقرأها المسير
  if (H) { const G = (L) => L.reduce((o, x) => ((o[x.app] = o[x.app] || []).push(x.text), o), {}), few = (L) => L.slice(0, 4).join(" · ") + (L.length > 4 ? ` · و${L.length - 4} أخرى` : "");
    for (const [a, L] of Object.entries(G(H.code))) await alert(`hist_code_${a}_${day}`, a, "critical", `المفتش: تعديل برمجي غيّر ${L.length} حساب قديم في ${NAME[a]}`, few(L) + " — أرسل هذا إلى Claude قبل أي دفع.");
    for (const [a, L] of Object.entries(G(H.edit))) await alert(`hist_edit_${a}_${day}`, a, "warning", `المفتش: ${L.length} مبلغ قديم تغيّر منذ أمس في ${NAME[a]}`, few(L) + " — إن كنت أنت من عدّله فلا تفعل شيئاً.");
    for (const [a, L] of Object.entries(G(H.cross))) await alert(`hist_cross_${a}`, a, "critical", `المفتش: ${L.length} سجل لا يتساوى بين التسيير والفواتير`, few(L));
    for (const [a, L] of Object.entries(G(H.self || []))) await alert(`hist_self_${a}`, a, "warning", `المفتش: ${L.length} وثيقة محفوظة لا تساوي أسطرها في ${NAME[a]}`, few(L));
    // المسير 02/01/2027: «لا يجب أن نفتح البرنامج»: نقص كل عامل قُسّم غيابه يصل تنبيهاً إلى الهاتف، مرة واحدة ولو أُغلق
    if (H.cuts && H.checked.lapayeparmois) { const W = {}, F2 = (x) => x.toFixed(2).replace(".", ","), once = (id, sv, ti, m) => (cur[id] && cur[id].message === m.slice(0, 420) ? null : alert(id, "lapayeparmois", sv, ti, m)); for (const x of H.cuts) (W[x.wid] = W[x.wid] || []).push(x);
      for (const [i, L] of Object.entries(W)) { const q = L.reduce((s, x) => s + x.lack, 0); await once("hist_abs_" + i.replace(/[^\w-]/g, "_"), "warning", q ? `الأجور: ${L[0].name} قد ينقصه ${F2(q)}` : `الأجور: غياب ${L[0].name} خُصم على دفعتين، بلا نقص`, L.map((x) => x.text).join(" ")); }
      const N = Object.values(W).filter((L) => L.some((x) => x.lack)); await once("hist_abs_sum", "critical", `الأجور: فحص الغياب المقسّم، ${N.length} عامل`, N.length ? "قد ينقصهم مبلغ: " + N.map((L) => L[0].name + " " + F2(L.reduce((s, x) => s + x.lack, 0))).join("، ") : "لا يوجد أي عامل قُسّم خصم غيابه بنقص."); }
    for (const a in H.checked) { const c = cur["hist_self_" + a]; if (c && c.status !== "resolved" && !(H.self || []).some((x) => x.app === a)) await put(`${AL}/hist_self_${a}`, Object.assign({}, c, { status: "resolved", updatedAt: t })); }
    if (H.checked.cross && !H.cross.length && cur.hist_cross_facture && cur.hist_cross_facture.status !== "resolved") await put(`${AL}/hist_cross_facture`, Object.assign({}, cur.hist_cross_facture, { status: "resolved", updatedAt: t })); }
  // صفحة المفتش
  const old = (await get("_inspector")) || {}, T = {}; for (const r of LR) (T[r.app] = T[r.app] || []).push({ n: r.name.slice(0, 200), ok: r.ok });
  const run = { at: t, bad: sure.length, tests: LR.length, real: H ? H.code.length + H.edit.length + H.cross.length + (H.self || []).length : -1 };
  await put("_inspector", { at: t, tests: T, pages: PR || null, findings: sure.map(([a, m]) => ({ app: a, text: m.slice(0, 400) })), history: H ? { at: t, checked: H.checked, code: H.code.slice(0, 40), edit: H.edit.slice(0, 40), cross: H.cross.slice(0, 40), self: (H.self || []).slice(0, 60), errors: H.errors } : old.history || null, exam: X ? { at: t, list: X } : old.exam || null, scan: SC.slice(0, 30), runs: [run].concat(Object.values(old.runs || {})).slice(0, 30) });
  console.log(`لوحة البرامج: كُتبت صفحة المفتش — تنبيهات الكود: ${Object.keys(by).length}`);
} catch (e) { console.log("::error::تعذّر التبليغ في لوحة البرامج: " + e.message); process.exit(1); }
if (process.env.NO_ISSUE) { console.log(`مؤكد: ${sure.length}`); process.exit(0); }
// ── GitHub Issue (بريد)
const TK = process.env.GITHUB_TOKEN, R = process.env.GITHUB_REPOSITORY, own = R.split("/")[0], run = `${process.env.GITHUB_SERVER_URL}/${R}/actions/runs/${process.env.GITHUB_RUN_ID}`;
const api = async (p, o) => { const r = await fetch(`https://api.github.com/repos/${R}${p}`, { ...o, headers: { Authorization: "Bearer " + TK, Accept: "application/vnd.github+json", "Content-Type": "application/json" } }); if (!r.ok && r.status !== 422) console.log("::warning::GitHub " + p + " " + r.status); return r.json().catch(() => ({})); };
const js = (method, b) => ({ method, body: JSON.stringify(b) });
await api("/labels", js("POST", { name: "mufattish", color: "b60205", description: "مفتش EGTPH" }));
const open = (await api("/issues?state=open&labels=mufattish&per_page=1"))[0];
if (sure.length) {
  const txt = Object.entries(by).map(([a, f]) => `### ${NAME[a] || a}\n` + f.map((x) => "- ❌ " + x).join("\n")).join("\n\n"), title = `المفتش: ${sure.length} خطأ مؤكد`;
  const body = `@${own}\n\n${txt}\n\nالتفاصيل: ${run}\n\n> المفتش لا يغيّر أي كود. لإصلاحها اكتب لـ Claude: «أصلح ما وجده المفتش».`;
  if (!open) { const i = await api("/issues", js("POST", { title, body, labels: ["mufattish"], assignees: [own] })); console.log("Issue #" + i.number); }
  else if (open.body.split("التفاصيل:")[0] !== body.split("التفاصيل:")[0]) { await api("/issues/" + open.number, js("PATCH", { title, body })); await api(`/issues/${open.number}/comments`, js("POST", { body: `@${own} تغيّرت النتيجة: ${title}. القائمة في الأعلى محدّثة.` })); }
} else if (open) { await api(`/issues/${open.number}/comments`, js("POST", { body: "✅ أُصلحت كل الأخطاء، والاختبارات سليمة." })); await api("/issues/" + open.number, js("PATCH", { state: "closed" })); }
console.log(`مؤكد: ${sure.length}`); process.exit(sure.length ? 1 : 0);
