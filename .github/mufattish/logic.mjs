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
  const V = mk("V", 100); V.type = "SITUATION ACTUELLE"; V.items[0].avancement = 70; V.items[0].qty = "9"; const k0 = g.prices[0].price, e0 = g.entries; g.prices[0].price = 100; g.entries = [day("a", "01", 10)]; db.documents = [V]; await go(); out.situ = S1(V); g.prices[0].price = k0; g.entries = e0;
  const E = mk("E", 115); E.gLink.gp = 115; db.documents = [E]; g.entries = [day("a", "01", 10)]; g.prices[0].price = 130; await go(); out.single = [S1(E)[0], btn("[data-y]"), S1(E)];
  g = C(d); g.prices = [{ id: "U1", recordId: "R1", type: "unit_def", name: "Pelle", price: 5000, priceUnit: "Heure", priceStatus: "confirmed" }]; g.entries = [{ id: "m", recordId: "R1", type: "machine", date: "2026-10-01", unitId: "U1", hours: 8 }]; const M = mk("M", 5000); db.documents = [M]; await go(); out.mach = S1(M)[0]; return out;
}, (r) => {
  eq("الفاتورة المربوطة: لا تغيير عند تطابق السعر أو سعر خاص بالوثيقة", r.start, ["10x100", "10x90"]); eq("الفاتورة المربوطة: كمية بسعر جديد = سطر خاص", [r.newPrice, r.asked0], [["10x100 5x120", 1600], false]); eq("الفاتورة المربوطة: السعر الخاص بالوثيقة لا يُمسّ", r.custom, "15x90"); eq("الفاتورة المربوطة: التحديث المتكرر والكمية الجديدة", [r.again, r.more], [["10x100 5x120", 1600], ["10x100 9x120", 2080]]);
  eq("الفاتورة المربوطة: تغيير سعر سابق ينتظر الموافقة", [r.waits, r.ask, r.kept], [["10x100 9x120", 2080], true, ["10x100 9x120", false]]); eq("الفاتورة المربوطة: بعد الموافقة تساوي التسيير", [r.yes, [...r.after[0].split(" ")].sort(), r.after[1], r.stable], [true, ["10x115", "9x120"], 2230, r.after]);
  eq("الفاتورة المربوطة: سطر واحد تغيّر سعره", r.single, ["10x115", true, ["10x130", 1300]]); eq("الفاتورة المربوطة: العتاد بالساعات", r.mach, "8x5000"); eq("الفاتورة المربوطة: وضعية بنسبة إنجاز 70% تبقى على 70%", r.situ, ["10x100", 700]);
});
await test("Semaine", "2026-12-22T10:00:00+01:00", null, () => {
  const W = (id, n, x) => ({ id, number: n, name: "تجربة" + n, type: "يومي", dailyWage: x, payMode: "base", active: true });
  DB.workers = [W("W1", 1, 2000), W("W2", 2, 2500)]; DB.debts = []; DB.pendingWages = []; DB.weeks = []; DB.currentWeek = { startDate: "2026-10-03", endDate: "2026-10-08", entries: [{ id: "E1", workerId: "W1", days: 6, extraHours: 0, services: [], note: "", debtDeduction: 0, bonus: 0, manualHourlyRate: null, paidNow: null, pendingAmount: 0, settlePending: 0 }], expenses: [], projectId: null, overtimeRate: 1.5, manualHourlyRate: null, status: "open" };
  saveWeek(); editWeek(DB.weeks[0].id); updateWeekEntry("E1", "workerId", "W2"); updateWeekEntry("E1", "days", 6); saveWeek(); const e = DB.weeks[0].entries[0]; return [e.workerId, e.total];
}, (r) => eq("الأسبوع: صف قديم لا يُبدَّل عامله (مرتبط بحركات مالية)", r, ["W1", 12000]));
// ── الدفعات والتسبيقات تُنقص من الفاتورة المربوطة حتى الصفر، ومرة واحدة فقط
await test("facture", "2026-12-22T10:00:00+01:00", null, () => {
  window.saveDB = () => {}; const D = (id, rec, q, x = {}) => { const d = { id, type: "PROFORMA", num: "NT " + id, date: "2026-10-05", clientId: x.c || "C1", clientName: "X", refInt: "ch-" + rec, tvaRate: "0", garantieRate: "0", deductions: x.ded || [], items: [{ desig: "T", qty: String(q), unit: "V", pu: "100", avancement: 100 }], gLink: { rec, stage: "all", item: 0 } }; d.totals = calcTotals(d); return d; };
  const P = (id, amount, day, a, x = {}) => ({ id, clientId: "g1", amount, date: "2026-10-" + day, allocations: (a || []).map(([recordId, amount]) => ({ recordId, amount })), ...x }), G = (payments, advances = []) => ({ clients: [{ id: "g1" }], records: ["R1", "R2"].map((id) => ({ id, clientId: "g1", name: id })), entries: [], payments, advances }), C = (x) => [{ id: "C1", name: "X", docs: [], ...x }];
  const run = (g, docs, cl = C()) => { window.__egG = g; db.documents = docs; db.clients = cl; return [egClientCalc(db.clients[0]).solde, ...docs.filter((d) => d.clientId === "C1").map((d) => egDocReste(d.id).rest)]; }, o = {};
  o.all = run(G([P("1", 300, "06", [["R1", 300]]), P("2", 200, "07"), P("3", 500, "08", [["R1", 100], ["R2", 400]])], [P("4", 150, "09"), P("5", 999, "09", [], { status: "X" }), { id: "6", clientId: "g1", type: "دفعة", amount: 50, date: "2026-10-10", recordId: "R2" }]), [D("1", "R1", 10), D("2", "R2", 10)]);
  const F = G([P("1", 1000, "06", [["R1", 1000]])]); o.zero = run(F, [D("1", "R1", 10)]); F.payments[0].amount = F.payments[0].allocations[0].amount = 1500; o.over = run(F, [D("1", "R1", 10)]);
  const K = G([P("1", 400, "06", [["R1", 400]])]); o.once = [run(K, [D("1", "R1", 10, { ded: [{ date: "2026-10-06", amount: "400" }] })]), run(K, [D("1", "R1", 10)], C({ reglements: [{ id: "r", date: "2026-10-06", amount: 400 }] }))];
  run(G([P("1", 400, "06")]), [D("1", "R1", 10), D("2", "R2", 10, { c: "C2" })], C().concat({ id: "C2", name: "Y" })); o.split = [egClientCalc(db.clients[0]).solde, egGestionOps(db.clients[0]).split];
  // قاعدة المسير: كل السجلات مختارة ← كل الدفعات حتى العامة؛ سجلات مختارة ← دفعاتها وتسبيقاتها فقط
  const E = (id, r) => ({ id, recordId: r, type: "truck", date: "2026-10-01", materialId: "m", cols: { m: "8" } }), real = window.egMatsOf; window.egMatsOf = (g, r) => (r.id === "R2" ? Object.assign([{ name: "رمل", q: 8, unit: "V", price: 100 }], { first: "2026-10-01" }) : []);
  const M = G([P("1", 700, "06"), P("2", 50, "07", [["R1", 50]]), P("3", 60, "08", [["R1", 20], ["R2", 40]])], [P("4", 30, "09", [["R1", 30]]), P("5", 90, "09")]); M.entries = [E("e1", "R1"), E("e2", "R2")]; const doc = [D("1", "R1", 10)], gen = () => egGestionOps(db.clients[0]).general, q = (i) => document.getElementById(i).textContent.replace(/[\u00a0\u202f]/g, " "), vue = () => { loadDocById("1"); syncPrint(); return ["tNet", "tAutre", "tVerse", "tRest", "pAutre", "pVerse", "pRest"].map(q); };
  o.choisi = [run(M, doc), gen()]; o.vueC = [...vue(), document.getElementById("tResteW").style.display]; o.tous = [run(M, doc, C({ gRecs: ["R2"] })), gen()]; o.vueT = [...vue(), document.getElementById("tResteW").style.display]; o.r2 = [run(M, [], C({ gRecs: ["R2"] })), gen()]; window.egMatsOf = real; return o;
}, (r) => { eq("الفاتورة المربوطة: كل الدفعات والتسبيقات تُنقص (مخصصة وعامة وموزعة، دون الملغاة)", r.all, [800, 250, 550]); eq("الفاتورة المربوطة: الباقي يصل إلى الصفر ولا ينزل تحته", [r.zero, r.over], [[0, 0], [-500, 0]]); eq("الفاتورة المربوطة: دفعة مكتوبة في البرنامجين تُنقص مرة واحدة", r.once, [[600, 600], [600, 600]]); eq("الفاتورة المربوطة: دفعة عامة لعميلين مرتبطين لا تُوزَّع وحدها", r.split, [1000, 400]); eq("الفاتورة المربوطة: سجلات مختارة ← دفعاتها وتسبيقاتها فقط، والعامة تُذكر ولا تُنقص", [r.choisi, r.r2], [[[900, 900], 790], [[760], 790]]); eq("الفاتورة المربوطة: كل السجلات ← كل الدفعات والتسبيقات، العامة أيضاً", r.tous, [[870, 870], 0]); eq("الفاتورة المربوطة: ما يظهر ويُطبع في الحالتين", [r.vueC, r.vueT], [["1 000,00", "", "- 100,00", "900,00", "", "- 100,00", "900,00", ""], ["1 000,00", "+ 800,00", "- 930,00", "870,00", "+ 800,00", "- 930,00", "870,00", "none"]]); });
// ── تنبيه الدورات القديمة غير المدفوعة: يُذكر فقط ما لا يحسبه «الصافي الآن»
await test("lapayeparmois", "2026-12-22T10:00:00+01:00", null, () => {
  window.saveDB = () => {}; try { saveDB = window.saveDB; } catch (e) {} _ensureCollections(); const W = (id, sd) => ({ id, name: "تجربة " + id, startDate: sd, day: 1, payday: 1, salary: 30000 }), A = (m, a) => ({ id: "a" + m + a, amount: a, date: "15/" + String(m + 1).padStart(2, "0") + "/2026", realDate: "2026-" + String(m + 1).padStart(2, "0") + "-15", month: m });
  DB.workers = [W("A", "2026-01-01"), W("B", "2026-01-01"), W("C", "2026-10-01")]; ["advances", "debts", "hours", "absences", "bonuses", "meals"].forEach((k) => (DB[k] = {})); DB.advances = { A: { 7: [A(7, 30000)], 9: [A(9, 30000)], 10: [A(10, 30000)] }, B: { 7: [A(7, 30000)], 8: [A(8, 10000)], 9: [A(9, 30000)], 10: [A(10, 30000)] }, C: { 9: [A(9, 30000)] } }; DB.hours = { C: [{ id: "h", date: "2026-10-08", month: 9, hours: 4, total: 800, paid: false, hourly: 200, mult: 1 }] };
  const f = (i) => { const x = oldUnpaidCycles(i); return [x.cycles.map((c) => c.m + ":" + c.a).join(), x.extra]; }, o = { r: ["A", "B", "C"].map(f), n: [getAlerts().filter((a) => a.type === "oldcycle").length, buildMonthlyDashboardAlerts().filter((a) => /old_cycles/.test(a.id) && a.status === "open").length] }; DB.advances.A[8] = [A(8, 30000)]; o.after = f("A"); return o;
}, (r) => { eq("الأجور: دورة قديمة لم يأخذ منها شيئاً، وساعات قديمة، وما قبل أول عملية لا يُذكر", r.r, [["8:30000", 0], ["", 0], ["", 800]]); eq("الأجور: التنبيه في البرنامج واللوحة، ويزول بعد التسجيل", [r.n, r.after], [[2, 2], ["", 0]]); });
// ── رأس السنة: عمليات جانفي 2026 لا تدخل في جانفي 2027، ونتائج البحث تحمل سنة العملية
await test("lapayeparmois", "2027-01-20T10:00:00+01:00", null, () => {
  _ensureCollections(); DB.workers = [{ id: "T1", name: "تجربة", startDate: "2025-01-01", day: 1, payday: 1, salary: 45000 }]; const clr = () => ["advances", "debts", "hours", "absences", "bonuses"].forEach((k) => (DB[k] = {}));
  const at = (y) => JSON.stringify(Object.fromEntries(Object.entries(calcMonthStatus("T1", 0, y)).filter(([, v]) => typeof v === "number" || typeof v === "boolean"))); clr(); const e26 = at(2026), e27 = at(2027), mixed = [], seen = [];
  const K = { advances: { T1: { 0: [{ id: "a", amount: 10000, date: "10/01/2026", month: 0 }] } }, absences: { T1: [{ id: "b", days: 2, from: "2026-01-06", to: "2026-01-07", date: "06/01/2026", month: 0, deduct: 3000, deductOpt: "now", year: 2026 }] }, bonuses: { T1: { 0: [{ id: "c", amount: 5000, net: 5000, date: "12/01/2026", month: 0 }] } }, hours: { T1: [{ id: "d", date: "08/01/2026", month: 0, hours: 4, total: 800, paid: false, hourly: 200, mult: 1 }] } };
  for (const k in K) { clr(); DB[k] = K[k]; if (at(2027) !== e27) mixed.push(k); if (at(2026) !== e26) seen.push(k); }
  clr(); DB.absences = { T1: [{ id: "x", days: 1, from: "2026-12-06", to: "2026-12-06", date: "06/12/2026", month: 11, deduct: 1500, deductOpt: "now", year: 2026 }] }; document.getElementById("globalSearch").value = ""; runSearch(); const T = document.getElementById("searchResults").textContent;
  return { mixed, counted: seen.includes("advances") && seen.includes("absences"), tag: [T.includes("ديسمبر 2026"), T.includes("ديسمبر 2027")] };
}, (r) => { eq("الأجور: تسبيق وغياب ومكافأة وساعات جانفي 2026 لا تدخل في جانفي 2027", [r.mixed, r.counted], [[], true]); eq("الأجور: نتائج البحث تكتب سنة العملية لا السنة الحالية", r.tag, [true, false]); });
// ── باقي البرامج (22/12/2026): الطلبيات، الكفالات، المحاسبة، الصيانة، الآجال والوضعيات، ملف المؤسسة، والسنتيمات
await test("commande", "2026-12-22T00:20:00+01:00", null, () => {
  const g = (i) => document.getElementById(i), T = (i) => (g(i).innerText || g(i).value || "").replace(/[\s\u202f\u00a0]/g, ""), run = (rows, tva = "19") => { g("tbody").innerHTML = ""; rows.forEach((r) => { addRow(); const d = g("tbody").lastElementChild.querySelectorAll("td"); d[1].innerText = r[0]; d[3].innerText = r[1]; }); syncTva(tva); recalc(); return [T("totalHT"), T("totalTVA"), T("totalTTC")]; };
  setToday(); const out = { date: g("datePicker").value, space: run([["2", "1 200,50"]]), dot: run([["1.000", "1.200,50"], ["1 000", "15"]]), plain: run([["3", "99.99"]], "9") };
  run([["2", "100"], ["1", "50"]]); const td = g("tbody").querySelector(".totalht"); td.innerText = "180,00"; onManualRowTotal(td); const a = T("totalHT"); recalc(); out.manual = [a, T("totalHT")];
  g("montantRegle").value = "100,00"; calcReste(); out.reste = T("resteAPayer"); out.cents = [numberToWords(99.999), numberToWords(2380.5), numberToWords(1200000), numberToWords(80081.71)]; return out;
}, (r) => { eq("الطلبيات: تاريخ اليوم بعد منتصف الليل", r.date, "2026-12-22"); eq("الطلبيات: أسعار بفراغ أو نقطة الآلاف", [r.space, r.dot, r.plain], [["2401,00DA", "456,19DA", "2857,19DA"], ["16200,50DA", "3078,10DA", "19278,60DA"], ["299,97DA", "27,00DA", "326,97DA"]]); eq("الطلبيات: سطر عُدّل مجموعه يدوياً", r.manual, ["230,00DA", "230,00DA"]); eq("الطلبيات: الباقي للدفع", r.reste, "173,70DA");
  eq("الطلبيات: المبلغ بالحروف", r.cents, ["Cent dinars algériens", "Deux mille trois cent quatre-vingts dinars algériens et cinquante centimes", "Un million deux cent mille dinars algériens", "Quatre-vingt mille quatre-vingt-un dinars algériens et soixante et onze centimes"]); });
await test("facture", "2026-12-22T10:00:00+01:00", null, () => {
  const D = (items, tva = "0.19", gar = "0", ded = []) => calcTotals({ type: "SITUATION ACTUELLE", items: items.map(([qty, pu, avancement = 100]) => ({ qty, pu, avancement })), tvaRate: tva, garantieRate: gar, deductions: ded }), out = {};
  out.simple = D([["2", "1200.5"]]); out.cents = D([["0.5", "0.01"], ["0.5", "0.01"], ["0.5", "0.01"]], "0"); out.half = D([["1", "1.005"]], "0").ht; out.gar = D([["10", "1000"], ["5", "200", 50]], "0.19", "5", [{ amount: "1000" }]);
  let bad = 0, s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 3000; i++) { const it = [...Array(1 + Math.floor(rnd() * 9))].map(() => [(rnd() * 500).toFixed(3), (rnd() * 9000).toFixed(2), Math.floor(rnd() * 101)]), r = D(it, "0.19", "5"); const av = it.some((x) => x[2] !== 100), c = it.reduce((a, [q, p, v]) => { const n = BigInt(Math.round(q * 1000)) * BigInt(Math.round(p * 100)) * BigInt(av ? v : 100); return a + (n + 50000n) / 100000n; }, 0n), tv = (c * 19n + 50n) / 100n, ga = ((c + tv) * 5n + 50n) / 100n; if (BigInt(Math.round(r.ht * 100)) !== c || BigInt(Math.round(r.tva * 100)) !== tv || BigInt(Math.round(r.net * 100)) !== c + tv - ga) bad++; }
  out.bad = bad; out.words = [71, 80, 81, 91, 200, 201, 1000, 80000, 200000, 1000000].map((n) => egtphFrWords(n)); out.w = amountWords(7400.8); return out;
}, (r) => { eq("الفواتير: مجموع بسيط", r.simple, { ht: 2401, tva: 456.19, garantie: 0, acc: 0, net: 2857.19 }); eq("الفواتير: المجموع = مجموع الأسطر المطبوعة", [r.cents.ht, r.half], [0.03, 1.01]); eq("الفواتير: الضمان والتسبيق ونسبة الإنجاز", r.gar, { ht: 10500, tva: 1995, garantie: 624.75, acc: 1000, net: 10870.25 }); eq("الفواتير: 3000 فاتورة عشوائية مقارنة بحساب صحيح بالسنتيم", r.bad, 0);
  eq("المبلغ بالحروف بالفرنسية", r.words, ["soixante et onze", "quatre-vingts", "quatre-vingt-un", "quatre-vingt-onze", "deux cents", "deux cent un", "mille", "quatre-vingt mille", "deux cent mille", "un million"]); eq("الفواتير: السنتيمات بالحروف", r.w, "SEPT MILLE QUATRE CENTS DINARS ALGÉRIENS ET QUATRE-VINGTS CENTIMES"); });
// الحماية: اسم فيه كود (من ملف مستورد أو حساب مسروق) لا يشتغل في الصفحة، والنص العادي لا يتغيّر
for (const app of ["gestion", "facture", "lapayeparmois", "Semaine", "commande", "caution", "egtph-rh", "compta", "service", "dossier", "parc_document", "qanun", "conseil"]) await test(app, "2026-12-22T10:00:00+01:00", null, async () => { window.__x = 0; const v = ['<img src=x onerror="window.__x=1">', "</b><svg onload='window.__x=1'>", '" onfocus="window.__x=1" autofocus tabindex="1', "Ø300 < Ø500 — «عادي» 3/4\""], y = JSON.parse(JSON.stringify({ v })).v, d = document.createElement("div"); d.innerHTML = y.map((x) => `<b title="${x}">${x}</b>`).join(""); document.body.appendChild(d); await new Promise((r) => setTimeout(r, 400)); const r = await new Response(JSON.stringify(v)).json(); return { x: window.__x, same: y[3] === v[3], r: r[0] === y[0] && r[0] !== v[0] }; }, (r) => eq("الحماية: كود داخل نص لا يشتغل", r, { x: 0, same: true, r: true }));
await test("caution", "2026-12-22T10:00:00+01:00", null, () => {
  const p = (id, x) => ({ id, name: "م" + id, commune: "ب", marketNum: "1", amount: 1000000, dateProv: "2025-01-01", ...x }), S = (d, x) => computeStatus(p("x", { dateFinal: d, ...x }));
  DB.projects = { a: p("a", { amount: 23562000 }), b: p("b", { amount: 1000000.5, finallyReceived: true }), c: p("c", { finallyReceived: true, guaranteeReturned: true }) }; DB.tombstones = {}; renderFinancialSummary();
  return { y: [addOneYear("2024-02-29"), addOneYear("2025-12-31"), addOneYear("2026-01-01")], s: [S("2026-12-21"), S("2026-12-22"), S("2027-01-21"), S("2027-01-22"), S("2026-12-21", { guaranteeReturned: true, finallyReceived: true })], m: [...document.querySelectorAll("#financialSummary strong")].map((e) => e.textContent.replace(/[^\d,]/g, "")) };
}, (r) => { eq("الكفالات: تاريخ الاستلام النهائي بعد سنة", r.y, ["2025-02-28", "2026-12-31", "2027-01-01"]); eq("الكفالات: متأخر، اليوم، قريب، بعيد، مغلق", r.s, ["late", "ontime", "soon", "far", "closed"]); eq("الكفالات: مبالغ غير المستلم والكفالات 5%", r.m, ["23562000,00", "1228100,03"]); });
await test("compta", "2027-01-01T00:20:00+01:00", null, () => {
  const g = (i) => document.getElementById(i), inv = (type, num, date, ht, tva, x = {}) => ({ type, num, date, ht, tva, timbre: 0, ttc: ht + tva, rate: 19, paid: 0, ...x }), out = { month: g("tMonth").value };
  INV = { a: inv("vente", "1", "2026-11-10", 100000, 19000, { paid: 1, pdate: "2026-12-05" }), b: inv("vente", "2", "2026-12-20", 50000, 9500), c: inv("achat", "7", "2026-12-02", 1200.5, 228.1, { paid: 1, pdate: "2026-12-03", acc: "601" }), d: inv("achat", "8", "2025-12-02", 999, 189.81, { mode: "53", paid: 1 }) };
  const J = entries(); out.eq = J.every((e) => Math.abs(e.lines.reduce((s, l) => s + l[1] - l[2], 0)) < 0.005); out.n = J.length; const B = Object.fromEntries(balance("2026-01-01", "2026-12-31").map((x) => [x.a, Math.round((x.d - x.c) * 100) / 100])); out.bal = [B["411"], B["512"], B["4457"], B["4456"], B["401"]];
  const tva = (mode) => { g("tMonth").value = "2026-12"; g("tMode").value = mode; renderTva(); return [...document.querySelectorAll("#tva td.n")].map((e) => e.textContent); }; out.enc = tva("enc"); out.fac = tva("fac");
  openInv(null); g("i_ht").value = "1.234,55"; recalc("ht"); out.form = [g("i_tva").value, g("i_ttc").value]; g("dlg").style.display = "none";
  Object.assign(BANK.data.comptes, { k: { bank: "AGB", type: "com", solde0: 100000, date0: "2026-01-01" } }); Object.assign(BANK.data.releves, { r: { compte: "k", to: "2026-11-30", solde_fin: 500000 } }); Object.assign(BANK.data.ops, { o1: { compte: "k", date: "2026-11-30", debit: 7 }, o2: { compte: "k", date: "2026-12-01", debit: 20050 }, o3: { compte: "k", date: "2026-12-09", credit: 100 }, o4: { compte: "z", date: "2026-12-09", credit: 9 } }); out.bank = BANK.balance("k").solde; return out;
}, (r) => { eq("المحاسبة: الشهر بعد منتصف ليلة رأس السنة", r.month, "2027-01"); eq("المحاسبة: كل قيد متوازن", [r.eq, r.n], [true, 7]); eq("المحاسبة: أرصدة 2026 لا تدخل فيها 2025", r.bal, [59500, 117571.4, -28500, 228.1, 0]); eq("المحاسبة: الرسم حسب التحصيل وحسب الفاتورة", [r.enc.slice(0, 3), r.fac.slice(0, 3)], [["19.000,00", "228,10", "18.771,90"], ["9.500,00", "228,10", "9.271,90"]]); eq("المحاسبة: حساب الرسم والمجموع في الفاتورة", r.form, ["234,56", "1.469,11"]); eq("المحاسبة: رصيد البنك من آخر كشف مراجَع", r.bank, 480050); });
await test("service", "2026-12-22T00:20:00+01:00", null, () => {
  DB.settings = Object.assign({}, DB.settings, { workWeekDays: [0, 1, 2, 3, 4, 6], calendarExceptions: {}, rateMachine: 8, rateTruck: 150 });
  const mc = { id: "m", name: "x", type: "loader", readings: [{ id: "1", r: 1000, d: "2026-12-12" }], operationLog: [], done: {} }; const e = estimateMeterAt(mc, "2026-12-22"), pr = meterDueProjection(mc, 1100); mc.operationLog = [{ id: "p", mode: "paused", start: "2026-12-13", end: "2026-12-16" }];
  return { today: todayISO(), wd: [workDaysBetween("2026-12-17", "2026-12-19"), workDaysBetween("2026-12-12", "2026-12-22"), workDaysBetween("2026-12-22", "2026-12-22")], add: [addWorkdays("2026-12-17", 1), addWorkdays("2026-12-19", -1)], mon: [addMonthsISO("2026-08-31", 6), addMonthsISO("2023-12-31", 2)], days: calendarDaysDiff("2026-12-22", "2027-01-01"), est: [e.val, pr && pr.date], paused: estimateMeterAt(mc, "2026-12-22").val };
}, (r) => { eq("الصيانة: اليوم بعد منتصف الليل", r.today, "2026-12-22"); eq("الصيانة: أيام العمل دون الجمعة", [r.wd, r.add], [[1, 9, 0], ["2026-12-19", "2026-12-17"]]); eq("الصيانة: إضافة أشهر وحساب الأيام", [r.mon, r.days], [["2027-02-28", "2024-02-29"], 10]); eq("الصيانة: تقدير العداد وتاريخ الاستحقاق", r.est, [1072, "2026-12-27"]); eq("الصيانة: أيام التوقف لا تُحسب", r.paused, 1048); });
await test("dossier", "2026-12-22T00:20:00+01:00", null, () => ({ t: today(), a: [addDays("2026-12-22", 1), addDays("2026-12-22", 31), addDays("2027-03-01", -1)], s: [state("2026-12-21"), state("2026-12-22"), state("2027-01-21"), state("2027-01-22")] }),
  (r) => { eq("ملف المؤسسة: اليوم وإضافة الأيام", [r.t, r.a], ["2026-12-22", ["2026-12-23", "2027-01-22", "2027-02-28"]]); eq("ملف المؤسسة: منتهية، قريبة، صالحة", r.s, ["exp", "soon", "soon", "ok"]); });
await test("egtph-rh", "2026-12-22T00:20:00+01:00", null, () => {
  window.saveAll = () => {}; S.avances = [{ id: "1", wid: "a", tp: "avance", m: 10000 }, { id: "2", wid: "a", tp: "remb", m: 3500.5 }, { id: "3", wid: "b", tp: "avance", m: 1 }]; const w = { sl: 45000, en: 2, et: "2024-02-29" }; S.settings.cotis = 9; S.settings.jref = 22; S.settings.allocEnfant = 300; const b = calcBul(w, { j: 22, prime: 5000, avance: 2000 }), h = calcBul(w, { j: 11, enf: 0 });
  return { t: tod(), av: advanceBalance("a"), irg: [30000, 30010, 35000, 40950, 45500, 100000].map((x) => calcIRG(x)), b: [b.cotisable, b.cnas, b.imp, b.irg, b.net], h: [h.salB, h.net], d: [nbDays("2026-12-22", "2026-12-22"), nbDays("2026-12-30", "2027-01-02")], e: [expData(w).y, expData(w).m] };
}, (r) => { eq("الموارد البشرية: رصيد التسبيقات", [r.t, r.av], ["2026-12-22", 6499.5]); eq("الموارد البشرية: كشف الأجر كاملاً", [r.b, r.h], [[50000, 4500, 45500, 4585, 39515], [22500, 20475]]); eq("الموارد البشرية: الضريبة على الأجر", r.irg, [0, 7.71, 2070, 3356.5, 4585, 19900]); eq("الموارد البشرية: عدد الأيام والأقدمية", [r.d, r.e], [[1, 4], [2, 9]]); });
// ── الآجال والوضعيات (اللوحة): الدوال تُقرأ من apps.html كما هي منشورة
if (!process.env.ONLY || process.env.ONLY.split(",").includes("dashboard")) { APP = "dashboard"; try {
  const s = fs.readFileSync(path.join(ROOT, "apps.html"), "utf8"), a = s.indexOf("function ps(s){var m="), b1 = s.indexOf("function isDone(p)", a), c = s.indexOf("function r2(n){"), d = s.indexOf("function isFr(s)", c), F = new Function("var DAY=864e5;" + s.slice(a, b1) + s.slice(c, d) + ";return {calc,ps,fd,num,boqHT,ttcOf,sitHT,qSum,mny}")();
  const T = (x) => F.ps(x).getTime(), end = (p, t = "2026-12-22") => F.fd(F.calc(p, T(t)).e);
  eq("الآجال: أشهر، أيام، آخر الشهر، تمديد", [end({ ods: "2026-08-10", dur: 6 }), end({ ods: "2026-08-10", dur: 45, unit: "d" }), end({ ods: "2026-08-31", dur: 6 }), end({ ods: "2026-08-10", dur: 6, ext: 30 })], ["10/02/2027", "24/09/2026", "28/02/2027", "12/03/2027"]);
  eq("الآجال: التوقف والاستئناف", [end({ ods: "2026-08-10", dur: 6, stops: [{ a: "2026-10-01", b: "2026-10-16" }] }), end({ ods: "2026-08-10", dur: 6, stops: [{ a: "2026-12-12", b: "" }] }), end({ ods: "2026-08-10", dur: 6, fin: "2027-05-01", stops: [{ a: "2026-10-01", b: "2026-10-16" }] })], ["25/02/2027", "20/02/2027", "01/05/2027"]);
  const B = [{ k: "i1", q: 100, p: 1250.5 }, { k: "i2", q: 12.345, p: 3333.33 }], S = [{ no: 1, q: { i1: 40 } }, { no: 2, q: { i1: 10, i2: 12.345 } }];
  eq("الوضعيات: مبلغ الكشف والوضعية والرسم", [F.boqHT(B), F.ttcOf(F.boqHT(B), 19), F.sitHT(S[1], B), F.ttcOf(F.sitHT(S[1], B), 19)], [166199.96, 197777.95, 53654.96, 63849.4]); eq("الوضعيات: السابق والمتراكم", [F.qSum(S, "i1", 2), F.qSum(S, "i1")], [40, 50]); eq("الوضعيات: قراءة الأرقام", ["1.250,50", "1 250,5", "12,345", "1.250.000", "٣٥"].map(F.num), [1250.5, 1250.5, 12.345, 1250000, 35]);
} catch (e) { fail("تعذّر فحص الحساب: " + e.message); console.log("❌ اللوحة — " + e.message); } }
// المساعد الذكي: أرقامه من دوال البرنامج، والأسماء تُعرف، والرقم المخترع يُكشف
await test("gestion", "2026-12-22T10:00:00+01:00", null, async () => {
  await new Promise((ok, no) => { const s = document.createElement("script"); s.src = "../egtph-facts.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  clients = [{ id: "C1", name: "مقاولة النور" }, { id: "C2", name: "بن علي محمد" }]; records = [{ id: "R1", clientId: "C1", name: "ورشة", startDate: "2026-12-01", trucks: ["a"] }]; prices = [{ id: "M", recordId: "R1", type: "mat_def", name: "رمل", price: 1500, priceStatus: "confirmed" }]; entries = [{ id: "e", recordId: "R1", type: "truck", date: "2026-12-20", materialId: "M", cols: { a: 12 } }]; payments = [{ id: "p", clientId: "C1", amount: 5000.5, date: "2026-12-10" }]; advances = []; suppliers = []; stockItems = []; try { egtphIdxBump(); } catch (e) {}
  const F = EGTPHFacts, f = F.get(), a = (q) => F.answer(q, f, F.find(q, f)); return { sum: f.sum[0], who: (a("كم على النور؟") || "").includes("الباقي عليه 12.999,50 دج"), ali: (a("شحال بقي على محمد بن علي") || "").startsWith("**بن علي محمد**"), ai: a("اكتب رسالة لمقاولة النور"), debt: (a("شكون عليه ديون") || "").includes("12.999,50"), bad: F.unknown("الباقي 12.999,50 ثم 77.777,00 يوم 22/12/2026 و1 500,00", f.sum.join(" ") + " 1500") };
}, (r) => eq("المساعد: أرقام من البرنامج ورقم مخترع يُكشف", r, { sum: "مجموع المستحق عند العملاء: 12.999,50 دج عند 1 عميل", who: true, ali: true, ai: null, debt: true, bad: ["77.777,00"] }));
if (!process.env.ONLY) { // مدة الإنجاز في بطاقة المشروع (كانت تُحفظ ولا تُكتب)
  APP = "dashboard"; const s = fs.readFileSync(path.join(ROOT, "apps.html"), "utf8"), a = s.indexOf("function cnt(n,o,t,p,m)"), z = s.indexOf("function durX(", a), f = new Function(s.slice(a, z) + ";return durT")();
  eq("اللوحة: مدة الإنجاز مكتوبة", [[1, "m"], [2, "m"], [4, "m"], [12, "m"], [45, "d"], [0, "m"]].map(([dur, unit]) => f({ dur, unit })).concat(s.includes("<small>مدة الإنجاز</small>")), ["شهر واحد", "شهران", "4 أشهر", "12 شهراً", "45 يوماً", "", true]);
}
// ── 23/12/2026: عرض السجلات (القائمة وحدها ثم السجل وحده)، والوزن لا يُكتب رحلات
await test("gestion", "2026-12-22T10:00:00+01:00", null, async () => {
  const L = [["R1", "رحلة", 5, 100, 200], ["R2", "kg", 1343120, 1, 0], ["R3", "tonne", 658.02, 200, 131604]];
  clients = [{ id: "C1", name: "زبون" }]; advances = []; records = L.map((l) => ({ id: l[0], clientId: "C1", name: "سجل " + l[0], type: "trucks", startDate: "2026-10-01", trucks: ["T1"] }));
  prices = L.map((l) => ({ id: "M" + l[0], recordId: l[0], type: "mat_def", name: "مادة", price: l[3], priceStatus: "confirmed", priceUnit: l[1], order: 0 }));
  entries = L.map((l) => ({ id: "E" + l[0], recordId: l[0], type: "truck", date: "2026-10-02", materialId: "M" + l[0], cols: { T1: l[2] } }));
  payments = L.filter((l) => l[4]).map((l) => ({ id: "P" + l[0], clientId: "C1", recordId: l[0], amount: l[4], date: "2026-10-03" })); try { egtphIdxBump(); } catch (e) {}
  const c = document.getElementById("content"), wait = () => new Promise((r) => setTimeout(r, 400)), n = (x) => x.replace(/[\s\u00a0\u202f]+/g, " ").trim(), seen = (q) => [...c.querySelectorAll(q)].some((e) => e.offsetParent);
  nav("clients"); openCD("C1"); await wait(); egtphCDTab("rec"); await wait();
  const amt = [...c.querySelectorAll(".rl-row")].map((b) => b.dataset.rid + " " + n(b.querySelector(".a").textContent)), list = [seen(".rl-row"), seen(".record-settlement-grid")];
  c.querySelector('.rl-row[data-rid="R1"]').click(); await wait();
  const open = [seen(".rl-row"), seen(".record-settlement-grid"), activeRid]; c.querySelector(".rl-bar .bk").click(); await wait();
  return { qty: L.map((l) => n(egtphRecQty(l[0]))), amt, list, open, back: [seen(".rl-row"), seen(".record-settlement-grid")] };
}, (r) => { eq("السجلات: الوزن يُكتب بالطن لا رحلات", r.qty, ["5 رحلة", "1 343,12 طن", "658,02 طن"]); eq("السجلات: المتبقي لكل سجل في القائمة", r.amt, ["R2 1 343 120,00", "R1 300,00", "R3 ✓"]); eq("السجلات: القائمة وحدها ثم السجل المفتوح وحده", [r.list, r.open, r.back], [[true, false], [false, true, "R1"], [true, false]]); });
// وضوح القراءة (23/12/2026): نص باهت على خلفيته في صفحات فُحصت بمقاس الهاتف
const LUM = `window.__cr = (e) => { const P = (c) => c.match(/[\\d.]+/g).map(Number), f = (x) => ((x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4), L = (c) => 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); const st = []; for (let n = e; n; n = n.parentElement) { const c = P(getComputedStyle(n).backgroundColor); if (c[3] === 0) continue; st.push(c); if (c[3] === undefined) break; } let o = [255, 255, 255]; for (const c of st.reverse()) o = [0, 1, 2].map((k) => c[k] * (c[3] ?? 1) + o[k] * (1 - (c[3] ?? 1))); const a = L(P(getComputedStyle(e).color)), d = L(o); return (Math.max(a, d) + 0.05) / (Math.min(a, d) + 0.05); }`;
await test("gestion", "2026-12-22T10:00:00+01:00", LUM, async (lum) => {
  (0, eval)(lum); if (!document.body.classList.contains("light-mode")) toggleTheme(); suppliers.push({ id: "s1", name: "مورد", initialDebt: 1000, totalDebt: 1000, catalog: [], createdAt: "2026-12-20" }); renderSupDetail("s1"); await new Promise((r) => setTimeout(r, 1500));
  const b = [...document.querySelectorAll("#eg-subacc .acts button.g, #eg-subacc .eg-rs-chip, #tb-sub")]; return [b.length >= 4, b.filter((e) => __cr(e) < 4.5).map((e) => e.textContent.trim())];
}, (r) => eq("التسيير: أزرار «تسديد» و«دفعة» والنص الرمادي مقروءة في الوضع النهاري", r, [true, []]));
await test("lapayeparmois", "2026-12-22T10:00:00+01:00", null, () => [...new Set([...document.querySelectorAll("#finTable thead th")].map((e) => getComputedStyle(e).color))], (r) => eq("الأجور: عناوين «الحالة المالية الشاملة» بيضاء على الخلفية الداكنة", r, ["rgb(255, 255, 255)"]));
// حماية وثائق الزبائن (23/12/2026): لا وثيقة مزروعة في الكود، ووثائق الهاتف القديمة تبقى كما هي
await test("facture", "2026-12-22T10:00:00+01:00", null, () => {
  const fresh = [db.clients.length, db.documents.length], doc = { id: "doc_x", type: "SITUATION ACTUELLE", num: "7/2026", date: "2026-06-18", clientName: "CLIENT EXEMPLE", clientId: "cli_x", tvaRate: "0", garantieRate: "0", items: [{ desig: "A", qty: "153.2", unit: "ML", pu: "2500" }], deductions: [{ date: "2026-05-07", desig: "V", amount: "1000" }], _mod: 5 };
  localStorage.setItem(DB_KEY, JSON.stringify({ clients: [{ id: "cli_x", name: "CLIENT EXEMPLE", docs: ["doc_x"], _mod: 5 }], documents: [doc], currentDocId: "doc_x", pdf102Seeded: true })); loadDB();
  const d = db.documents[0], t = calcTotals(d); return { fresh, kept: [db.clients.length, db.documents.length, d.id, d.items[0].qty, d.items[0].pu, d.deductions[0].amount], cur: db.currentDocId, nums: Object.values(t).some((v) => Math.abs(v - 382000) < 0.001) };
}, (r) => { eq("الفواتير: هاتف جديد لا يجد وثيقة زبون مزروعة في الكود", r.fresh, [0, 0]); eq("الفواتير: وثيقة محفوظة على الهاتف تبقى كما هي", [r.kept, r.cur, r.nums], [[1, 1, "doc_x", "153.2", "2500", "1000"], "doc_x", true]); });
if (!process.env.ONLY) { // اللوحة تُفتح على لوحة التحكم، لا على آخر برنامج
  APP = "dashboard"; const c = await b.newContext({ serviceWorkers: "block" }); await c.route((u) => u.host !== HOST, (r) => r.abort()); const p = await c.newPage(), got = [];
  for (const u of ["apps.html", "apps.html#facture", "apps.html?open=gestion"]) { await p.goto(`http://${HOST}/${u}`); await p.evaluate(() => localStorage.setItem("egtph_apps_shell_last_v4", "facture")); await p.goto("about:blank"); await p.goto(`http://${HOST}/${u}`); await p.waitForTimeout(800); got.push(await p.evaluate(() => !document.getElementById("dashboard").hidden)); }
  await c.close(); eq("اللوحة: تُفتح دائماً على لوحة التحكم (إلا من إشعار برنامج)", got, [true, true, false]);
}
await b.close(); srv.close(); fs.writeFileSync("findings-logic.txt", out.map((x) => x + "\n").join("")); fs.writeFileSync("results-logic.json", JSON.stringify(RES)); console.log(bad ? `\n${bad} مشكلة` : "\nكل اختبارات المنطق سليمة"); process.exit(bad ? 1 : 0);
