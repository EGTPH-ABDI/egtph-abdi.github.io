// مفتش EGTPH — حارس الماضي: يحسب حسابات الأشهر القديمة ببياناتك الحقيقية داخل البرامج نفسها، ويقارن:
//  1) code : نفس البيانات بكود أمس وكود اليوم. أي فرق = تعديل برمجي غيّر حساباً قديماً.
//  2) edit : نفس الكود ببيانات أمس واليوم. أي فرق في فترة أقدم من 35 يوماً = شخص (أو خطأ) غيّر الماضي.
//  3) cross: مجموع كل سجل في التسيير يساوي ما يقرؤه برنامج الفواتير من نفس السجل.
// قراءة فقط: كل اتصال خارجي مقطوع، ولا يُطبع أي اسم أو مبلغ في السجل. يعمل من المستودع الخاص وحده.
// DATA=مجلد فيه <app>.new.json و<app>.old.json   node history.mjs <الكود الجديد> <الكود القديم>   ← findings-history.json
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { chromium } from "playwright";
const [NEW, OLD] = process.argv.slice(2).map((x) => path.resolve(x)), DATA = process.env.DATA, NOW = process.env.NOW || new Date().toISOString();
const TY = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const serve = (R) => new Promise((ok) => { const s = http.createServer((q, r) => { let p = path.join(R, decodeURIComponent(q.url.split("?")[0])); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html"); if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": TY[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(r); }).listen(0, () => ok(s)); });
// كل قارئ يعيد [مفتاح، تاريخ الفترة، وصف، {قيم}] — القيم في watch هي التي لا يجوز أن يغيّرها تعديل في البيانات
const READ = {
  Semaine: (d) => { window.saveDB = () => {}; try { saveDB = window.saveDB; } catch (e) {} for (const k of ["workers", "projects", "weeks", "debts", "debtArchives", "pendingWages", "suppliers", "supplierTransactions", "deletedIds"]) if (d.new[k]) DB[k] = Array.isArray(d.new[k]) ? d.new[k] : Object.values(d.new[k]); if (d.new.settings) DB.settings = Object.assign(DB.settings || {}, d.new.settings);
    try { migrateDB(); } catch (e) {} const o = []; for (const w of DB.weeks || []) for (const e of w.entries || []) if (e && e.workerId) o.push([w.id + "|" + e.id, w.endDate || w.startDate, "الأسبوع " + w.startDate, { "المبلغ": +e.total || 0 }, { "الصافي": +calcEntryParts(e).net || 0 }]); return o; },
  lapayeparmois: (d) => { window.saveDB = () => {}; try { saveDB = window.saveDB; } catch (e) {} _applyDBData(d.new); const o = [], n = new Date(); for (const w of DB.workers || []) for (let k = 1; k <= 14; k++) { const t = new Date(n.getFullYear(), n.getMonth() - k, 1), m = t.getMonth(), y = t.getFullYear(); let s; try { s = calcMonthStatus(w.id, m, y); } catch (e) { continue; } if (!s) continue; const L = new Date(y, m + 1, 0); o.push([w.id + "|" + y + "-" + m, y + "-" + String(m + 1).padStart(2, "0") + "-" + L.getDate(), "دورة " + (m + 1) + "/" + y, { "الراتب": +s.baseSal || 0 }, { "المستحق": +s.netDue || 0 }]); } return o; },
  gestion: (d) => { const A = (v) => (Array.isArray(v) ? v : Object.values(v || {})).filter((x) => x && !x.deleted && !x._deleted); clients = A(d.new.clients); records = A(d.new.records); entries = A(d.new.entries); payments = A(d.new.payments); advances = A(d.new.advances); prices = A(d.new.prices); try { stockItems = A(d.new.stockItems); } catch (e) {} try { egtphIdxBump(); } catch (e) {}
    const R = Object.fromEntries(records.map((r) => [r.id, r])), S = {}; for (const e of entries) { const r = R[e.recordId]; if (!r || !e.date) continue; const k = r.id + "|" + e.date.slice(0, 7), v = +calcE(e).amount || 0; S[k] = S[k] || [k, "", r.name, 0, 0]; if (e.date > S[k][1]) S[k][1] = e.date; S[k][3] += v; if (e.type === "truck" || e.type === "machine") S[k][4] += v; }
    return Object.values(S).map((x) => [x[0], x[1], "سجل «" + x[2] + "» شهر " + x[0].split("|")[1], { "المبلغ": x[3] }, { "النقل": x[4] }]); },
  facture: (d) => { const A = (v) => (Array.isArray(v) ? v : Object.values(v || {})).filter((x) => x && !x.deleted && !x._deleted), o = A(d.new.documents).map((x) => { let t = 0; try { t = +calcTotals(x).net || 0; } catch (e) {} return [x.id, x.date || "", "الوثيقة " + (x.num || ""), x.gLink || x.gProv ? {} : { "الصافي": t }, { "الصافي": t }]; });
    if (d.gestion) for (const r of A(d.gestion.records)) o.push(["rec|" + r.id, "", "سجل «" + r.name + "»", {}, { "النقل": egMatsOf(d.gestion, r, { from: "", to: "" }).reduce((s, m) => s + m.q * m.price, 0) }]); return o; }
};
const ID = { Semaine: "semaine" }, js = (f) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8")); } catch (e) { return null; } };
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {}), srv = { new: await serve(NEW), old: await serve(OLD) };
async function read(app, code, data) {
  const H = "localhost:" + srv[code].address().port, c = await b.newContext({ serviceWorkers: "block", timezoneId: "Africa/Algiers" }); await c.route((u) => u.host !== H, (r) => r.abort());
  try { const p = await c.newPage(); p.on("dialog", (x) => x.accept()); await p.clock.setFixedTime(new Date(NOW)); await p.goto(`http://${H}/${app}/index.html`, { waitUntil: "load" }); await p.waitForTimeout(3000);
    return new Map((await p.evaluate(READ[app], data)).map((x) => [x[0], x])); } finally { await c.close(); }
}
const near = (x, y) => Math.abs((x || 0) - (y || 0)) < 0.51, F = (x) => (Math.round((x || 0) * 100) / 100).toFixed(2).replace(".", ","), D = (s) => String(s || "").slice(0, 10).split("-").reverse().join("/");
const res = { code: [], edit: [], cross: [], checked: {}, errors: [] }, limit = new Date(new Date(NOW) - 35 * 864e5).toISOString().slice(0, 10), month = NOW.slice(0, 7) + "-01"; let G = null;
for (const app of ["Semaine", "lapayeparmois", "gestion", "facture"]) {
  const id = ID[app] || app, n = js(id + ".new.json"), o = js(id + ".old.json"); if (!n) { res.errors.push(id + ": لا توجد نسخة احتياطية مقروءة"); continue; }
  try {
    const g = app === "facture" ? js("gestion.new.json") : null, cur = await read(app, "new", { new: n, gestion: g }), prev = await read(app, "old", { new: n, gestion: g }), was = o ? await read(app, "new", { new: o }) : new Map();
    if (!cur.size) res.errors.push(id + ": لم يُقرأ أي حساب"); res.checked[id] = cur.size;
    for (const [k, x] of cur) {
      const p = prev.get(k), w = was.get(k);
      if (p && (!x[1] || x[1] < month)) for (const s of [3, 4]) for (const f in x[s]) if (f in (p[s] || {}) && !near(x[s][f], p[s][f])) { res.code.push({ app: id, text: `${x[2].replace(/(\d{4}-\d\d-\d\d)/, D)}: ${f} كان ${F(p[s][f])} وصار ${F(x[s][f])}` }); break; }
      if (w && x[1] && x[1] < limit) for (const f in x[3]) if (f in w[3] && !near(x[3][f], w[3][f])) res.edit.push({ app: id, text: `${x[2].replace(/(\d{4}-\d\d-\d\d)/, D)}: ${f} كان ${F(w[3][f])} وصار ${F(x[3][f])}` });
    }
    if (app === "gestion") { G = {}; for (const x of cur.values()) { const r = x[0].split("|")[0]; G[r] = (G[r] || 0) + x[4]["النقل"]; } }
    if (app === "facture" && G) { let c = 0; for (const [k, x] of cur) if (k.startsWith("rec|")) { c++; const t = G[k.slice(4)] || 0; if (!near(t, x[4]["النقل"])) res.cross.push({ app: id, text: `${x[2]}: في التسيير ${F(t)} وفي الفواتير ${F(x[4]["النقل"])}` }); } res.checked.cross = c; }
  } catch (e) { res.errors.push(id + ": " + e.message.split("\n")[0].slice(0, 160)); }
}
await b.close(); srv.new.close(); srv.old.close(); fs.writeFileSync("findings-history.json", JSON.stringify(res));
console.log("حسابات حقيقية فُحصت:", JSON.stringify(res.checked), `| غيّرها الكود: ${res.code.length} | عُدّلت في الماضي: ${res.edit.length} | اختلاف بين برنامجين: ${res.cross.length} | تعذّر: ${res.errors.length}`); res.errors.forEach((e) => console.log("::warning::" + e));
