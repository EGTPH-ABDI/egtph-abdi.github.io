// امتحان المفتش: نُرجع أخطاء قديمة معروفة إلى نسخة مؤقتة من الكود، واحداً واحداً، ونتأكد أن logic.mjs (أو الحاسبة الثانية twin.mjs) يكتشف كل واحد.
// خطأ مزروع لم يُكتشف = اختبار ضعيف. نص لم يعد موجوداً = السؤال يحتاج تحديثاً. لا يلمس الكود الحقيقي.   ← findings-exam.json
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const ROOT = path.resolve(process.argv[2] || "."), HERE = path.dirname(fileURLToPath(import.meta.url)), TMP = fs.mkdtempSync(path.join(os.tmpdir(), "exam-"));
const Q = JSON.parse(fs.readFileSync(path.join(HERE, "exam.json"), "utf8")), out = [];
for (const f of fs.readdirSync(ROOT)) if (![".git", ".github", "node_modules"].includes(f) && !/^findings|^results/.test(f)) fs.cpSync(path.join(ROOT, f), path.join(TMP, f), { recursive: true });
for (const q of Q) {
  const f = path.join(TMP, q.file || (q.app === "dashboard" ? "apps.html" : q.app + "/index.html")), src = fs.readFileSync(f, "utf8"); let r;
  if (src.split(q.find).length !== 2) r = "يحتاج تحديثاً";
  else { fs.writeFileSync(f, src.replace(q.find, () => q.put)); const x = spawnSync("node", [path.join(HERE, q.twin ? "twin.mjs" : "logic.mjs"), TMP], { cwd: TMP, env: { ...process.env, ONLY: q.twin || q.app }, encoding: "utf8", timeout: 120000 }); r = x.status === 1 && /❌/.test(x.stdout) ? "اكتشفه" : "لم يكتشفه"; fs.writeFileSync(f, src); }
  out.push({ app: q.app, name: q.name, result: r }); console.log((r === "اكتشفه" ? "✅" : "❌") + " " + q.name + " — " + r);
}
fs.rmSync(TMP, { recursive: true, force: true }); fs.writeFileSync("findings-exam.json", JSON.stringify(out)); console.log(`الامتحان: ${out.filter((x) => x.result === "اكتشفه").length} من ${out.length}`);
