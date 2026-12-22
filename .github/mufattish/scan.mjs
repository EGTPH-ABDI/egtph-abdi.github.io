// مفتش EGTPH — الكاشف: يقرأ الكود ويعدّ المواضع التي تشبه أخطاء سابقة (قيمة حالية في حساب، شهر بلا سنة) في كل دالة.
// كل موضع جديد لم يراجعه Claude يظهر في صفحة المفتش «للمراجعة»، دون إزعاج المسير بإشعار. بعد المراجعة: node scan.mjs --accept
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const BASE = path.join(path.dirname(fileURLToPath(import.meta.url)), "scan-base.json"), ROOT = process.cwd(), ID = { Semaine: "semaine", "egtph-rh": "rh" };
const RULES = [["قيمة حالية (راتب أو أجر أو سعر) داخل حساب", /\b\w+\??\.(?:salary|dailyWage|missionWage|sl|price|defaultPrice)\b\)*\s*(?:\|\|\s*0\)*)?\s*[*\/]|[*]\s*\(?(?:num|n|parseFloat|\+)?\(?\w+\??\.(?:salary|dailyWage|missionWage|sl|price|defaultPrice)\b/g], ["تصفية حسب الشهر دون السنة", /\.month\)?\s*[!=]==?\s*[+\w.]+(?![^;{}]{0,80}(?:year|FullYear|yr))/g]];
const cur = {};
for (const d of fs.readdirSync(ROOT)) { if (d.startsWith(".")) continue; const f = path.join(ROOT, d, "index.html"); if (!fs.existsSync(f)) continue; const s = fs.readFileSync(f, "utf8").replace(/base64,[A-Za-z0-9+/=]+/g, ""), fn = [...s.matchAll(/function\s+([\w$]+)\s*\(|([\w$]+)\s*=\s*(?:async\s*)?(?:function\b|\([^()]*\)\s*=>)/g)];
  for (const [name, re] of RULES) for (const m of s.matchAll(re)) { let lo = 0, hi = fn.length; while (lo < hi) { const k = (lo + hi) >> 1; fn[k].index < m.index ? (lo = k + 1) : (hi = k); } const F = lo ? fn[lo - 1][1] || fn[lo - 1][2] : "—", k = `${ID[d] || d}\t${name}\t${F}`; cur[k] = (cur[k] || 0) + 1; } }
if (process.argv.includes("--accept")) { fs.writeFileSync(BASE, JSON.stringify(cur, Object.keys(cur).sort(), 0)); console.log("اعتُمد:", Object.keys(cur).length); process.exit(0); }
const base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : {}, out = Object.keys(cur).filter((k) => cur[k] > (base[k] || 0)).map((k) => { const [app, rule, f] = k.split("\t"); return { app, text: `${rule} — الدالة ${f}` }; });
fs.writeFileSync("findings-scan.json", JSON.stringify(out)); console.log(`الكاشف: ${Object.values(cur).reduce((a, x) => a + x, 0)} موضع معروف، جديد للمراجعة: ${out.length}`); out.forEach((x) => console.log("• " + x.app + " — " + x.text));
