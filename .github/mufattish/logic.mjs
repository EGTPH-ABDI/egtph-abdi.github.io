// EGTPH — فحص المنطق: «تغيير قيمة اليوم لا يغيّر حساب الأمس».
// يفتح كل برنامج ببيانات وهمية (كل اتصال خارجي مقطوع: لا يمسّ Firebase ولا بيانات حقيقية)، يغيّر راتباً/سعراً، ويقارن القديم.
// التشغيل: CHROME=/usr/bin/google-chrome node .github/mufattish/logic.mjs [مجلد المستودع]   (يحتاج playwright)
// الناتج: findings-logic.txt بسطر لكل خطأ مؤكد "<برنامج>\t<وصف>"
// قاعدة: كل خطأ يكتشفه المسير أو Claude يُضاف له اختبار هنا قبل إصلاحه.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { chromium } from "playwright";
const ROOT = path.resolve(process.argv[2] || "."), TY = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const srv = http.createServer((q, r) => { let p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html"); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": TY[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(r); });
await new Promise((ok) => srv.listen(0, ok)); const HOST = "localhost:" + srv.address().port;
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
let bad = 0; const out = []; let APP = "";
const ID = { Semaine: "semaine", "egtph-rh": "rh" };
const fail = (m) => { bad++; out.push((ID[APP] || APP) + "\t" + m); };
const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) fail(name + " — الناتج " + JSON.stringify(got) + " والصحيح " + JSON.stringify(want)); console.log((ok ? "✅ " : "❌ ") + name + (ok ? "" : " — الناتج " + JSON.stringify(got) + " والصحيح " + JSON.stringify(want))); };
async function test(app, now, arg, fn, check) {
  APP = app;
  const c = await b.newContext({ serviceWorkers: "block", timezoneId: "Africa/Algiers" }); await c.route((u) => u.host !== HOST, (r) => r.abort());
  const p = await c.newPage(); p.on("dialog", (d) => d.accept()); await p.clock.setFixedTime(new Date(now));
  try { await p.goto(`http://${HOST}/${app}/index.html`, { waitUntil: "load" }); await p.waitForTimeout(3000); check(await p.evaluate(fn, arg)); }
  catch (e) { const m = "تعذّر فحص الحساب: " + e.message.split("\n")[0].slice(0, 200); fail(m); console.log("❌ " + app + " — " + m); }
  await c.close();
}
await test("lapayeparmois", "2026-12-22T10:00:00+01:00", null, () => {
  _ensureCollections(); const w = { id: "T1", name: "تجربة", startDate: "2026-01-01", day: 1, payday: 1, salary: 45000 }; DB.workers = [w];
  ["advances", "debts", "hours", "absences", "bonuses"].forEach((k) => (DB[k] = {}));
  const snap = () => [...Array(12).keys()].map((m) => calcMonthStatus("T1", m, 2026).baseSal);
  const before = snap(); applySalaryFrom(w, "2026-11-01"); w.salary = 60000; const after = snap();
  const yearly = (() => { const s = document.getElementById("aiPeriod"); const seen = []; const f = window.fmt; s.value = "year"; try { window.fmt = (v) => { seen.push(Math.round(+v)); return f(v); }; } catch (e) {} const src = String(runAI); return /n\(w\.salary\)\*12/.test(src) ? "الراتب الحالي × 12" : "حسب التاريخ"; })();
  return { oldSame: JSON.stringify(before.slice(0, 10)) === JSON.stringify(after.slice(0, 10)), nov: after[10], earned: calcFinalSettlement(w).earnedSal, yearly };
}, (r) => { eq("الأجور: دورات ما قبل الزيادة لا تتغير", r.oldSame, true); eq("الأجور: دورة الزيادة بالراتب الجديد", r.nov, 60000); eq("الأجور: مجموع المستحق (10 أشهر قديم + نوفمبر + 22 يوم)", r.earned, 554000); eq("الأجور: التحليل السنوي", r.yearly, "حسب التاريخ"); });
await test("lapayeparmois", "2027-01-10T10:00:00+01:00", null, () => {
  _ensureCollections(); DB.workers = [{ id: "T1", name: "تجربة", startDate: "2025-01-01", day: 1, payday: 1, salary: 45000 }];
  const h = (id, date, hours, paid) => ({ id, date, month: 0, hours, paid, total: hours * 100, hourly: 100, mult: 1 });
  DB.hours = { T1: [h("a", "05/01/2026", 7, true), h("b", "05/01/2027", 3, true)] }; S.hw = "T1"; S.hm = 0; renderHrsContent();
  return document.querySelectorAll("#hrsContent tbody tr").length;
}, (r) => eq("الأجور: ساعات جانفي 2026 المسددة لا تختلط مع جانفي 2027", r, 1));
await test("Semaine", "2026-12-22T10:00:00+01:00", null, () => {
  DB.workers = [{ id: "W1", number: 1, name: "تجربة", type: "يومي", dailyWage: 2000, payMode: "base", active: true }]; DB.debts = []; DB.pendingWages = []; DB.weeks = [];
  DB.currentWeek = { startDate: "2026-10-03", endDate: "2026-10-08", entries: [{ id: "E1", workerId: "W1", days: 6, extraHours: 0, services: [], note: "", debtDeduction: 0, bonus: 0, manualHourlyRate: null, paidNow: null, pendingAmount: 0, settlePending: 0 }], expenses: [], projectId: null, overtimeRate: 1.5, manualHourlyRate: null, status: "open" };
  saveWeek(); const id = DB.weeks[0].id, out = [DB.weeks[0].entries[0].total]; DB.workers[0].dailyWage = 3000;
  for (let i = 0; i < 2; i++) { editWeek(id); saveWeek(); out.push(DB.weeks[0].entries[0].total); }
  return { out, debt: DB.pendingWages.reduce((s, x) => s + (+x.total || 0), 0) };
}, (r) => { eq("الأسبوع: تعديل أسبوع قديم مرتين بعد رفع الأجر", r.out, [12000, 12000, 12000]); eq("الأسبوع: لا يظهر أجر معلّق وهمي", r.debt, 0); });
const D = { clients: [{ id: "C1", name: "زبون" }], records: [{ id: "R1", clientId: "C1", name: "سجل", startDate: "2026-10-01", trucks: ["T1"], settlementStages: [{ id: "S1", name: "مرحلة 1", startDate: "2026-10-01", endDate: "2026-10-02" }] }], prices: [{ id: "M1", recordId: "R1", type: "mat_def", name: "رمل", price: 100, priceStatus: "confirmed", priceUnit: "رحلة", order: 0 }],
  entries: [["e1", "01", { unitPrice: 80, priceStatus: "confirmed", priceScope: "day_override", dayPriceOverride: true }], ["e2", "02", {}], ["e3", "03", {}]].map(([id, d, x]) => ({ id, recordId: "R1", type: "truck", date: "2026-10-" + d, materialId: "M1", cols: { T1: 10 }, ...x })) };
await test("gestion", "2026-12-22T10:00:00+01:00", D, async (d) => {
  clients = d.clients; records = d.records; prices = d.prices; entries = d.entries; payments = []; try { egtphIdxBump(); } catch (e) {}
  const cap = [], old = window.downloadCSV; window.downloadCSV = (r) => cap.push(...r); exportClientExcel("C1"); await new Promise((r) => setTimeout(r, 2500)); window.downloadCSV = old;
  const xls = cap.filter((r) => r[2] === "شاحنات").reduce((s, r) => s + r[7], 0), total = getCT("C1").tot;
  let asked = false; const om = window.OM; window.OM = function () { asked = true; }; try { OM = window.OM; } catch (e) {} await updateRecMat("R1", "M1", "price", "150", "C1");
  return { total, xls, asked, stageDay: calcE(entries[1]).amount };
}, (r) => { eq("الزبائن: مجموع السجل", r.total, 2800); eq("الزبائن: ملف Excel يساوي مجموع السجل", r.xls, 2800); eq("الزبائن: تغيير السعر يسأل قبل المساس بمرحلة معتمدة", r.asked, true); eq("الزبائن: يوم المرحلة المعتمدة بقي بسعره", r.stageDay, 1000); });
await test("facture", "2026-12-22T10:00:00+01:00", D, (d) => egMatsOf(d, d.records[0], { from: "", to: "" }).reduce((t, x) => t + x.q * x.price, 0), (r) => eq("الفاتورة من السجل تساوي مجموع السجل", r, 2800));
// ── اختبارات 22/12/2026: ما يحدث بعد الاختيار، وتبديل عامل، وتسديد الساعات، والمخزون
for (const [pick, total, stage] of [["keep", 3300, 1000], ["all", 3800, 1500]]) await test("gestion", "2026-12-22T10:00:00+01:00", { d: D, pick }, async ({ d, pick }) => {
  clients = d.clients; records = d.records; prices = d.prices; entries = d.entries; payments = []; try { egtphIdxBump(); } catch (e) {}
  await updateRecMat("R1", "M1", "price", "150", "C1"); await new Promise((r) => setTimeout(r, 300));
  const el = document.querySelector('input[name="eg-lp"][value="' + pick + '"]'); if (!el) return { total: "لا سؤال" }; el.checked = true; document.getElementById("mok").click(); await new Promise((r) => setTimeout(r, 1200));
  return { total: getCT("C1").tot, stage: calcE(entries[1]).amount, price: prices[0].price };
}, (r) => eq("الزبائن: بعد اختيار «" + (pick === "keep" ? "السعر القديم للأيام المحفوظة" : "السعر الجديد للكل") + "»", r, { total, stage, price: 150 }));
await test("gestion", "2026-12-22T10:00:00+01:00", D, async (d) => {
  clients = d.clients; records = d.records; prices = d.prices; payments = []; entries = d.entries.concat([{ id: "s1", recordId: "R1", type: "stock", date: "2026-10-04", itemName: "أنبوب", qty: 2, unitPrice: 500, priceStatus: "confirmed" }, { id: "s2", recordId: "R1", type: "stock", date: "2026-10-04", itemName: "حلقة", qty: 3, unitPrice: 70, priceStatus: "pending" }]); try { egtphIdxBump(); } catch (e) {}
  const cap = [], old = window.downloadCSV; window.downloadCSV = (r) => cap.push(...r); exportClientExcel("C1"); await new Promise((r) => setTimeout(r, 2500)); window.downloadCSV = old;
  return { tot: getCT("C1").tot, xls: cap.filter((r) => r.length === 8 && typeof r[7] === "number").reduce((s, r) => s + r[7], 0) };
}, (r) => eq("الزبائن: ملف Excel مع مبيعات المخزون والسعر المعلّق", r, { tot: 3800, xls: 3800 }));
await test("lapayeparmois", "2027-01-10T10:00:00+01:00", null, () => {
  _ensureCollections(); DB.workers = [{ id: "T1", name: "تجربة", startDate: "2025-01-01", day: 1, payday: 1, salary: 45000 }];
  const h = (id, date) => ({ id, date, month: 0, hours: 1, paid: false, total: 100, hourly: 100, mult: 1 }); DB.hours = { T1: [h("a", "05/01/2026"), h("b", "05/01/2027")] };
  window.saveDB = () => {}; S.hw = "T1"; S.hm = 0; S.hyr = 2027; markAllHrsPaidToday(0); const paid = DB.hours.T1.filter((x) => x.paid).map((x) => x.id); S.hyr = 2026; renderHrsContent(); const old = document.querySelectorAll("#hrsContent tbody tr").length; delHrs("T1", 0);
  return { paid, old, left: DB.hours.T1.map((x) => x.id) };
}, (r) => eq("الأجور: تسديد وحذف ساعات سنة لا يمسّ سنة أخرى", r, { paid: ["b"], old: 1, left: ["b"] }));
await test("Semaine", "2026-12-22T10:00:00+01:00", null, () => {
  const W = (id, n, x) => ({ id, number: n, name: "تجربة" + n, type: "يومي", dailyWage: x, payMode: "base", active: true }), E = (id, w) => ({ id, workerId: w, days: 6, extraHours: 0, services: [], note: "", debtDeduction: 0, bonus: 0, manualHourlyRate: null, paidNow: null, pendingAmount: 0, settlePending: 0 });
  DB.workers = [W("W1", 1, 2000), W("W2", 2, 2500)]; DB.debts = []; DB.pendingWages = []; DB.weeks = []; DB.currentWeek = { startDate: "2026-10-03", endDate: "2026-10-08", entries: [E("E1", "W1")], expenses: [], projectId: null, overtimeRate: 1.5, manualHourlyRate: null, status: "open" };
  updateWeekEntry("E1", "workerId", "W2"); updateWeekEntry("E1", "days", 4); saveWeek(); const swap = DB.weeks[0].entries[0].total;
  DB.workers[1].dailyWage = 3000; DB.currentWeek = { startDate: "2026-12-19", endDate: "2026-12-24", entries: [E("E9", "W2")], expenses: [], projectId: null, overtimeRate: 1.5, manualHourlyRate: null, status: "open" }; editingWeekId = null; saveWeek();
  return { swap, fresh: DB.weeks.flatMap((w) => w.entries).find((e) => e.id === "E9").total };
}, (r) => eq("الأسبوع: تبديل العامل يأخذ أجره هو، والأسبوع الجديد بالأجر الجديد", r, { swap: 10000, fresh: 18000 }));
await b.close(); srv.close(); fs.writeFileSync("findings-logic.txt", out.map((x) => x + "\n").join("")); console.log(bad ? `\n${bad} مشكلة` : "\nكل اختبارات المنطق سليمة"); process.exit(bad ? 1 : 0);
