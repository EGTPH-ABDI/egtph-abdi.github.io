// مفتش EGTPH — يبلّغ المسير بما حدث:
//  • تنبيه في لوحة البرامج: رقم أحمر على أيقونة البرنامج + الجرس، وإشعار على الهاتف (يرسله egtph-push خلال 20 دقيقة) إن كان الخطأ مؤكداً — من المستودع الخاص egtph-archive-2026 لأن المفتاح EGTPH_PUSH هناك
//  • Issue واحدة في GitHub مسندة إلى المسير (تصل بالبريد). عندما يُصلح الخطأ: يُغلق التنبيه والـ Issue وحدهما.
import fs from "node:fs";
const rd = (f) => (fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean) : null);
const parts = [rd("findings-logic.txt"), rd("findings-pages.txt")], sure = [], maybe = (rd("findings-ai.txt") || []).map((l) => l.split("\t"));
parts.forEach((p, i) => { if (p === null) sure.push(["dashboard", "المفتش نفسه لم يكمل " + (i ? "فتح الصفحات" : "اختبارات الحساب") + " — يحتاج مراجعة"]); else p.forEach((l) => sure.push(l.split("\t"))); });
const NAME = { gestion: "التسيير", facture: "الفواتير", caution: "الكفالات والاستلام", commande: "أوامر الشراء", rh: "الموارد البشرية", lapayeparmois: "سجل الأجور", semaine: "الأسبوع", parc_document: "العتاد والمناقصات", dossier: "ملف المؤسسة", service: "صيانة الأسطول", compta: "المحاسبة والجباية", qanun: "المستشار القانوني", dashboard: "لوحة البرامج" };
const by = {}; for (const [k, L] of [["sure", sure], ["maybe", maybe]]) for (const [a, m] of L) { by[a] = by[a] || { sure: [], maybe: [] }; if (!by[a][k].includes(m)) by[a][k].push(m); }
// ── التنبيه داخل البرامج والهاتف
if (process.env.EGTPH_PUSH) try {
  const S = JSON.parse(process.env.EGTPH_PUSH), KEY = "AIzaSyC-jLXkEWlwjQpeg1Yk4TMraXeWYOe6PBA", DB = "https://egtph-apps-default-rtdb.europe-west1.firebasedatabase.app/egtph-apps/apps_v1_GCLD9MRi4O6r2pYcyw5K6DR2tqb4tsH5WvmjvUdz/alerts";
  const lg = await (await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${KEY}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: S.email, password: S.password, returnSecureToken: true }) })).json();
  if (!lg.idToken) throw new Error("فشل الدخول");
  const u = (id) => `${DB}${id ? "/" + id : ""}.json?auth=${lg.idToken}`, cur = (await (await fetch(u(""))).json()) || {}, t = Date.now(), put = (id, v) => fetch(u(id), { method: "PUT", body: JSON.stringify(v) }).then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); });
  for (const [a, f] of Object.entries(by)) { const id = "insp_" + a, c = cur[id], n = f.sure.length, first = (f.sure[0] || f.maybe[0]).replace(/`[^`]*`/g, "").replace(/ — $/, "");
    const title = n ? `المفتش: ${n === 1 ? "خطأ" : n + " أخطاء"} في ${NAME[a] || a}` : `المفتش: احتمال خطأ في ${NAME[a] || a}`, message = first.slice(0, 260) + (n > 1 ? ` (+${n - 1})` : "");
    if (c && c.status !== "resolved" && c.title === title && c.message === message) continue;
    await put(id, { id, source: "المفتش", app: a === "dashboard" ? "" : a, severity: n ? "critical" : "warning", title, message, dueAt: "", createdAt: (c && c.status !== "resolved" && c.createdAt) || t, updatedAt: t, read: false, status: "open" }); }
  // ما أُصلح يُغلق. الاحتمالات تبقى حتى يراجعها Claude (لأن مراجعة الذكاء لا تعيد فحص كل البرامج كل مرة)
  for (const [id, c] of Object.entries(cur)) if (id.startsWith("insp_") && !by[id.slice(5)] && c && c.status !== "resolved" && c.severity === "critical") await put(id, Object.assign({}, c, { status: "resolved", updatedAt: t }));
  console.log("تنبيهات البرامج:", Object.keys(by).length);
} catch (e) { console.log("::warning::تعذّر إرسال التنبيه إلى البرامج: " + e.message); if (process.env.NO_ISSUE) process.exit(1); }
if (process.env.NO_ISSUE) { console.log(`مؤكد: ${sure.length} — احتمال: ${maybe.length}`); process.exit(0); } // المستودع الخاص: التنبيه فقط، والبلاغ يفتحه المستودع العام
// ── GitHub Issue (بريد)
const T = process.env.GITHUB_TOKEN, R = process.env.GITHUB_REPOSITORY, own = R.split("/")[0], run = `${process.env.GITHUB_SERVER_URL}/${R}/actions/runs/${process.env.GITHUB_RUN_ID}`;
const api = async (p, o) => { const r = await fetch(`https://api.github.com/repos/${R}${p}`, { ...o, headers: { Authorization: "Bearer " + T, Accept: "application/vnd.github+json", "Content-Type": "application/json" } }); if (!r.ok && r.status !== 422) console.log("::warning::GitHub " + p + " " + r.status); return r.json().catch(() => ({})); };
const js = (method, b) => ({ method, body: JSON.stringify(b) });
await api("/labels", js("POST", { name: "mufattish", color: "b60205", description: "مفتش EGTPH" }));
const open = (await api("/issues?state=open&labels=mufattish&per_page=1"))[0];
if (Object.keys(by).length) {
  const txt = Object.entries(by).map(([a, f]) => `### ${NAME[a] || a}\n` + f.sure.map((x) => "- ❌ **مؤكد:** " + x).concat(f.maybe.map((x) => "- ❓ احتمال (رأي الذكاء، يحتاج تأكيداً): " + x)).join("\n")).join("\n\n");
  const body = `@${own}\n\n${txt}\n\nالتفاصيل: ${run}\n\n> المفتش لا يغيّر أي كود. لإصلاحها اكتب لـ Claude: «أصلح ما وجده المفتش».`;
  const title = `المفتش: ${sure.length ? sure.length + " خطأ مؤكد" : ""}${sure.length && maybe.length ? " و" : ""}${maybe.length ? maybe.length + " احتمال" : ""}`;
  if (!open) { const i = await api("/issues", js("POST", { title, body, labels: ["mufattish"], assignees: [own] })); console.log("Issue #" + i.number); }
  else if (open.body.split("التفاصيل:")[0] !== body.split("التفاصيل:")[0]) { await api("/issues/" + open.number, js("PATCH", { title, body })); await api(`/issues/${open.number}/comments`, js("POST", { body: `@${own} تغيّرت النتيجة: ${title}. القائمة في الأعلى محدّثة.` })); }
} else if (open && !/❓/.test(open.body)) { await api(`/issues/${open.number}/comments`, js("POST", { body: "✅ أُصلحت كل الأخطاء، والاختبارات سليمة." })); await api("/issues/" + open.number, js("PATCH", { state: "closed" })); }
console.log(`مؤكد: ${sure.length} — احتمال: ${maybe.length}`); process.exit(sure.length ? 1 : 0);
