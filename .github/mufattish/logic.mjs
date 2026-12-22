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
let bad = 0; const out = [], RES = []; let APP = "";
const ID = { Semaine: "semaine", "egtph-rh": "rh" };
const fail = (m) => { bad++; out.push((ID[APP] || APP) + "\t" + m); };
const eq = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); RES.push({ app: ID[APP] || APP, name, ok }); if (!ok) fail(name + " — الناتج " + JSON.stringify(got) + " والصحيح " + JSON.stringify(want)); console.log((ok ? "✅ " : "❌ ") + name + (ok ? "" : " — الناتج " + JSON.stringify(got) + " والصحيح " + JSON.stringify(want))); };
async function test(app, now, arg, fn, check) {
  if (process.env.ONLY && !process.env.ONLY.split(",").includes(app)) return;
  APP = app;
  const c = await b.newContext({ serviceWorkers: "block", timezoneId: "Africa/Algiers" }); await c.route((u) => u.host !== HOST, (r) => r.abort());
  const p = await c.newPage(); p.on("dialog", (d) => d.accept()); await p.clock.setFixedTime(new Date(now));
  try { await p.goto(`http://${HOST}/${app}/index.html`, { waitUntil: "load" }); await p.waitForTimeout(3000); check(await p.evaluate(fn, arg)); }
  catch (e) { const m = "تعذّر فحص الحساب: " + e.message.split("\n")[0].slice(0, 200); fail(m); RES.push({ app: ID[app] || app, name: m, ok: false }); console.log("❌ " + app + " — " + m); }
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
// ── كشف الأجر في الموارد البشرية: كل شهر براتبه (22/12/2026)
await test("egtph-rh", "2026-12-22T10:00:00+01:00", null, async () => {
  const wait = (n) => new Promise((r) => setTimeout(r, n)); window.saveAll = () => {}; window.storeCnasDoc = async () => {};
  S.workers = [{ id: "w1", N: "TEST", P: "UN", et: "2026-01-01", sl: 30000, st: "ACTIF", fn: "manoeuvre", rk: 1 }]; const W = () => S.workers[0];
  const slip = (m) => { fillWorkerSelect("pW"); $("pW").value = "w1"; $("pMois").value = m; $("pJ").value = 22; ["pPrime", "pIEP", "pIFSP", "pPan", "pAv", "pEnf"].forEach((k) => ($(k).value = 0)); calcPay(); const c = calcBul(W(), { ym: m, j: 22 }); return $("payDoc").textContent.includes(fn2(c.net)) ? c.base : "الوثيقة مختلفة"; };
  const out = { before: slip("2026-05") }; editWorker("w1"); $("wSL").value = 45000; slUi(); const asks = !!$("wSLm"); $("wSLm").value = "2026-11"; saveWorker(); await wait(50);
  Object.assign(out, { asks, may: slip("2026-05"), oct: slip("2026-10"), nov: slip("2026-11"), dec: slip("2026-12") });
  editWorker("w1"); saveWorker(); editWorker("w1"); saveWorker(); out.resave = [slip("2026-10"), slip("2026-11")];
  editWorker("w1"); $("wSLbm").value = "2026-06"; $("wSLbv").value = 24000; slPast(); saveWorker(); out.past = [slip("2026-05"), slip("2026-06"), slip("2026-11")];
  editWorker("w1"); $("wSL").value = 46000; slUi(); $("wSLfix").checked = true; saveWorker(); out.fix = [slip("2026-05"), slip("2026-10"), slip("2026-11")];
  editWorker("w1"); $("wSL").value = 50000; slUi(); $("wSLm").value = "2027-01"; saveWorker(); out.future = [slip("2026-12"), slip("2027-01"), salNow(W())];
  editWorker("w1"); slDel(wkSlh.length - 1); saveWorker(); out.del = [slip("2026-12"), slip("2027-01"), W().sl]; return out;
}, (r) => { eq("الموارد البشرية: كشف شهر قديم يبقى براتبه بعد الزيادة", [r.asks, r.may, r.oct, r.nov, r.dec], [true, r.before, 30000, 45000, 45000]); eq("الموارد البشرية: إعادة الحفظ دون تغيير", r.resave, [30000, 45000]); eq("الموارد البشرية: إضافة راتب سابق", r.past, [24000, 30000, 45000]); eq("الموارد البشرية: تصحيح خطأ لا يمسّ الأشهر السابقة", r.fix, [24000, 30000, 46000]); eq("الموارد البشرية: زيادة مستقبلية ثم حذفها", [r.future, r.del], [[46000, 50000, 46000], [46000, 46000, 46000]]); });
// ── الفاتورة المربوطة بسجل: المجموع يساوي التسيير، وتغيير سعر سابق لا يتم دون موافقة
await test("facture", "2026-12-22T10:00:00+01:00", D, async (d) => {
  const wait = (n) => new Promise((r) => setTimeout(r, n)), C = (x) => JSON.parse(JSON.stringify(x)); let g = C(d); const real = window.fetch;
  _authToken = window._authToken = () => "t"; window.saveDB = () => {}; const gz = async (s) => { const b = new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer()); let z = ""; b.forEach((c) => (z += String.fromCharCode(c))); return btoa(z); };
  window.fetch = async (u, o) => String(u).includes("egtph_gp_v13") ? new Response(JSON.stringify({ gz: await gz(JSON.stringify(g)) })) : real(u, o);
  const day = (id, n, q, x = {}) => ({ id, recordId: "R1", type: "truck", date: "2026-10-" + n, materialId: "M1", cols: { T1: q }, ...x }), own = (p) => ({ unitPrice: p, priceStatus: "confirmed", priceScope: "day_override", dayPriceOverride: true });
  const mk = (id, pu, l = {}) => ({ id, type: "PROFORMA", num: "NT " + id, date: "2026-10-05", tvaRate: "0", garantieRate: "0", deductions: [], items: [{ desig: "Transport", qty: "10", unit: "Voyage", pu: String(pu), avancement: 100 }], gLink: { rec: "R1", stage: "all", item: 0, ...l } });
  const go = async () => { await egRefreshGestionLinks(true); await wait(50); }, S1 = (x) => [x.items.map((i) => i.qty + "x" + i.pu).join(" "), x.totals && x.totals.ht], btn = (s) => { const b = document.querySelector("#egl-ask " + s); if (b) b.click(); return !!b; }; const out = {};
  g.entries = [day("a", "01", 10)]; const A = mk("A", 100), B = mk("B", 90); db.documents = [A, B]; await go(); out.start = [S1(A)[0], S1(B)[0]];
  g.entries.push(day("b", "02", 5, own(120))); await go(); out.newPrice = S1(A); out.custom = S1(B)[0]; out.asked0 = !!document.getElementById("egl-ask"); await go(); out.again = S1(A);
  g.entries.push(day("c", "03", 4, own(120))); await go(); out.more = S1(A);
  db.documents = [A]; g.prices[0].price = 110; await go(); out.waits = S1(A); out.ask = btn("[data-n]"); await go(); out.kept = [S1(A)[0], !!document.getElementById("egl-ask")];
  g.prices[0].price = 115; await go(); out.yes = btn("[data-y]"); out.after = S1(A); await go(); out.stable = S1(A);
  const E = mk("E", 115); E.gLink.gp = 115; db.documents = [E]; g.entries = [day("a", "01", 10)]; g.prices[0].price = 130; await go(); out.single = [S1(E)[0], btn("[data-y]"), S1(E)];
  g = C(d); g.prices = [{ id: "U1", recordId: "R1", type: "unit_def", name: "Pelle", price: 5000, priceUnit: "Heure", priceStatus: "confirmed" }]; g.entries = [{ id: "m", recordId: "R1", type: "machine", date: "2026-10-01", unitId: "U1", hours: 8 }]; const M = mk("M", 5000); db.documents = [M]; await go(); out.mach = S1(M)[0]; return out;
}, (r) => {
  eq("الفاتورة المربوطة: لا تغيير عند تطابق السعر أو سعر خاص بالوثيقة", r.start, ["10x100", "10x90"]); eq("الفاتورة المربوطة: كمية بسعر جديد = سطر خاص", [r.newPrice, r.asked0], [["10x100 5x120", 1600], false]); eq("الفاتورة المربوطة: السعر الخاص بالوثيقة لا يُمسّ", r.custom, "15x90"); eq("الفاتورة المربوطة: التحديث المتكرر والكمية الجديدة", [r.again, r.more], [["10x100 5x120", 1600], ["10x100 9x120", 2080]]);
  eq("الفاتورة المربوطة: تغيير سعر سابق ينتظر الموافقة", [r.waits, r.ask, r.kept], [["10x100 9x120", 2080], true, ["10x100 9x120", false]]); eq("الفاتورة المربوطة: بعد الموافقة تساوي التسيير", [r.yes, [...r.after[0].split(" ")].sort(), r.after[1], r.stable], [true, ["10x115", "9x120"], 2230, r.after]);
  eq("الفاتورة المربوطة: سطر واحد تغيّر سعره", r.single, ["10x115", true, ["10x130", 1300]]); eq("الفاتورة المربوطة: العتاد بالساعات", r.mach, "8x5000");
});
await test("Semaine", "2026-12-22T10:00:00+01:00", null, () => {
  const W = (id, n, x) => ({ id, number: n, name: "تجربة" + n, type: "يومي", dailyWage: x, payMode: "base", active: true });
  DB.workers = [W("W1", 1, 2000), W("W2", 2, 2500)]; DB.debts = []; DB.pendingWages = []; DB.weeks = []; DB.currentWeek = { startDate: "2026-10-03", endDate: "2026-10-08", entries: [{ id: "E1", workerId: "W1", days: 6, extraHours: 0, services: [], note: "", debtDeduction: 0, bonus: 0, manualHourlyRate: null, paidNow: null, pendingAmount: 0, settlePending: 0 }], expenses: [], projectId: null, overtimeRate: 1.5, manualHourlyRate: null, status: "open" };
  saveWeek(); editWeek(DB.weeks[0].id); updateWeekEntry("E1", "workerId", "W2"); updateWeekEntry("E1", "days", 6); saveWeek(); const e = DB.weeks[0].entries[0]; return [e.workerId, e.total];
}, (r) => eq("الأسبوع: صف قديم لا يُبدَّل عامله (مرتبط بحركات مالية)", r, ["W1", 12000]));
// ── رأس السنة: عمليات جانفي 2026 لا تدخل في جانفي 2027، ونتائج البحث تحمل سنة العملية
await test("lapayeparmois", "2027-01-20T10:00:00+01:00", null, () => {
  _ensureCollections(); DB.workers = [{ id: "T1", name: "تجربة", startDate: "2025-01-01", day: 1, payday: 1, salary: 45000 }]; const clr = () => ["advances", "debts", "hours", "absences", "bonuses"].forEach((k) => (DB[k] = {}));
  const at = (y) => JSON.stringify(Object.fromEntries(Object.entries(calcMonthStatus("T1", 0, y)).filter(([, v]) => typeof v === "number" || typeof v === "boolean"))); clr(); const e26 = at(2026), e27 = at(2027), mixed = [], seen = [];
  const K = { advances: { T1: { 0: [{ id: "a", amount: 10000, date: "10/01/2026", month: 0 }] } }, absences: { T1: [{ id: "b", days: 2, from: "2026-01-06", to: "2026-01-07", date: "06/01/2026", month: 0, deduct: 3000, deductOpt: "now", year: 2026 }] }, bonuses: { T1: { 0: [{ id: "c", amount: 5000, net: 5000, date: "12/01/2026", month: 0 }] } }, hours: { T1: [{ id: "d", date: "08/01/2026", month: 0, hours: 4, total: 800, paid: false, hourly: 200, mult: 1 }] } };
  for (const k in K) { clr(); DB[k] = K[k]; if (at(2027) !== e27) mixed.push(k); if (at(2026) !== e26) seen.push(k); }
  clr(); DB.absences = { T1: [{ id: "x", days: 1, from: "2026-12-06", to: "2026-12-06", date: "06/12/2026", month: 11, deduct: 1500, deductOpt: "now", year: 2026 }] }; document.getElementById("globalSearch").value = ""; runSearch(); const T = document.getElementById("searchResults").textContent;
  return { mixed, counted: seen.includes("advances") && seen.includes("absences"), tag: [T.includes("ديسمبر 2026"), T.includes("ديسمبر 2027")] };
}, (r) => { eq("الأجور: تسبيق وغياب ومكافأة وساعات جانفي 2026 لا تدخل في جانفي 2027", [r.mixed, r.counted], [[], true]); eq("الأجور: نتائج البحث تكتب سنة العملية لا السنة الحالية", r.tag, [true, false]); });
await b.close(); srv.close(); fs.writeFileSync("findings-logic.txt", out.map((x) => x + "\n").join("")); fs.writeFileSync("results-logic.json", JSON.stringify(RES)); console.log(bad ? `\n${bad} مشكلة` : "\nكل اختبارات المنطق سليمة"); process.exit(bad ? 1 : 0);
