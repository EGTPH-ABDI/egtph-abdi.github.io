// مفتش EGTPH — فتح كل الصفحات (قراءة فقط، لا يغيّر شيئاً).
// يفتح كل صفحة في Chromium ويسجّل: أخطاء JavaScript، دوال تستدعيها الأزرار وهي غير موجودة،
// ملفات egtph-*.js أو ملفات محلية مفقودة، واتصالاً مباشراً بخدمات ذكاء اصطناعي من المتصفح.
// الأسرار والمعطيات الشخصية يفحصها egtph-guard.yml. الناتج: findings-pages.txt بسطر "<برنامج>\t<وصف>".
import fs from "node:fs"; import path from "node:path"; import http from "node:http";
import { chromium } from "playwright";
const ROOT = process.cwd();
const PAGES = ["index.html", "apps.html", ...fs.readdirSync(ROOT).filter((d) => !d.startsWith(".") && fs.existsSync(path.join(ROOT, d, "index.html"))).map((d) => d + "/index.html")];
const AI = /api\.openai\.com|api\.groq\.com|openrouter\.ai\/api|generativelanguage\.googleapis\.com|api\.anthropic\.com|api-inference\.huggingface\.co|api\.mistral\.ai|api\.deepseek\.com/;
const NET = /Failed to fetch|NetworkError|net::ERR|Load failed|firebase|firestore|permission|auth\/|ChunkLoadError|ResizeObserver loop/i;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const srv = http.createServer((q, r) => {
  let p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0]));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html"); // كما في GitHub Pages
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(r);
}).listen(8765);
const ID = { Semaine: "semaine", "egtph-rh": "rh", "index.html": "", "apps.html": "" };
const out = []; const add = (app, msg) => { if (app in ID) msg = ID[app] ? msg : app + ": " + msg, app = ID[app] || "dashboard"; const l = `${app}\t${msg}`; if (!out.includes(l)) out.push(l); };
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
for (const pg of PAGES) {
  const app = pg.includes("/") ? pg.split("/")[0] : pg;
  const src = fs.readFileSync(path.join(ROOT, pg), "utf8");
  if (AI.test(src)) add(app, "اتصال مباشر بخدمة ذكاء اصطناعي من المتصفح بدل egtph-mostashar.egtph.workers.dev");
  const ctx = await browser.newContext({ serviceWorkers: "block" }); await ctx.route((u) => u.host !== "localhost:8765", (r) => { const u = r.request().url(); if (AI.test(u)) add(app, "طلب مباشر إلى " + new URL(u).host); return r.abort(); }); // لا يمسّ Firebase ولا بيانات حقيقية
  const page = await ctx.newPage(); page.on("dialog", (d) => d.dismiss().catch(() => {}));
  page.on("pageerror", (e) => { if (!NET.test(e.message)) add(app, "خطأ JavaScript: " + e.message.split("\n")[0].slice(0, 200)); });
  page.on("console", (m) => { const x = m.text(); if (/Content Security Policy/i.test(x) && !/frame-ancestors/.test(x)) add(app, "حماية الصفحة (CSP) منعت شيئاً: " + (x.match(/'(https?:[^']+|blob|data|inline|eval)[^']*'/) || [x])[0].slice(0, 160)); });
  page.on("response", (r) => { const u = new URL(r.url()); if (u.host === "localhost:8765" && r.status() === 404 && !/favicon/.test(u.pathname)) add(app, "ملف مفقود: " + u.pathname); });
  page.on("request", (q) => { if (AI.test(q.url())) add(app, "طلب مباشر إلى " + new URL(q.url()).host); });
  try {
    await page.goto(`http://localhost:8765/${pg}`, { waitUntil: "load", timeout: 30000 });
    await page.waitForTimeout(2500);
    const missing = await page.evaluate(() => {
      const names = new Set();
      for (const el of document.querySelectorAll("[onclick],[onchange],[oninput],[onsubmit]"))
        for (const a of ["onclick", "onchange", "oninput", "onsubmit"]) {
          const v = el.getAttribute(a); if (!v) continue;
          for (const m of v.matchAll(/(?:^|[;{(\s!&|])([A-Za-z_$][\w$]*)\s*\(/g)) names.add(m[1]);
        }
      const KW = new Set(["if", "for", "while", "switch", "return", "function", "typeof", "alert", "confirm", "prompt", "event", "parseInt", "parseFloat", "Number", "String"]);
      return [...names].filter((n) => !KW.has(n) && typeof window[n] !== "function");
    });
    for (const n of missing) add(app, `زر يستدعي الدالة ${n}() وهي غير موجودة`);
  } catch (e) { add(app, "الصفحة لم تُفتح: " + e.message.split("\n")[0].slice(0, 150)); }
  await ctx.close();
}
// GitHub Pages (Jekyll) لا ينشر ملفاً أو مجلداً يبدأ اسمه بـ«_»: يعمل هنا ويغيب في الموقع (محرك EPANET في 25/12/2026)
(function walk(d) { for (const n of fs.readdirSync(path.join(ROOT, d || "."))) { const f = path.join(d, n); if (n[0] === "." || n === "node_modules") continue; if (n[0] === "_") add(d.split(path.sep)[0] || "index.html", "ملف لا ينشره GitHub Pages لأن اسمه يبدأ بـ _ : " + f); else if (fs.statSync(path.join(ROOT, f)).isDirectory()) walk(f); } })("");
await browser.close(); srv.close();
fs.writeFileSync("results-pages.json", JSON.stringify({ pages: PAGES.length, bad: out.length })); fs.writeFileSync("findings-pages.txt", out.join("\n") + (out.length ? "\n" : ""));
console.log(out.length ? out.join("\n") : "فحص الأسبوع: كل البرامج سليمة (" + PAGES.length + " صفحة)");
process.exit(out.length ? 1 : 0);
