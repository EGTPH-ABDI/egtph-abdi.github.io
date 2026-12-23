// EGTPH — حارس الكود العام: يفشل إن ظهرت في الملفات المنشورة معطيات شخصية أو أسرار.
// لا يحتوي أي رقم حقيقي: يبحث عن الأشكال (NIN 18 رقماً، RIB 20 رقماً، NIF 15 رقماً، رقم ضمان اجتماعي، مفاتيح، صور ختم مضمّنة).
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto";
const SKIP = new Set([".git", "vendor", "node_modules", "media", "icons"]);
const RULES = [
  ["NIN (18 رقماً)", /(?<![\d.])\d{18}(?![\d.])/g],
  ["RIB (20 رقماً)", /(?<![\d.])\d{20}(?![\d.])/g],
  ["NIF (15 رقماً)", /(?<![\d.])\d{15}(?![\d.])/g],
  ["رقم ضمان اجتماعي", /(?<!\d)\d{10}\/\d{2}(?!\d)/g],
  ["RC جزائري", /\b\d{2}\/00[-.]\d{7}\s?[A-Z]\s?\d{2}\b/g],
  ["مفتاح خاص", /-----BEGIN [A-Z ]*PRIVATE KEY-----/g],
  ["مفتاح ذكاء اصطناعي", /\b(sk-[A-Za-z0-9_-]{20,}|sk-or-v1-[a-f0-9]{20,}|gsk_[A-Za-z0-9]{20,}|hf_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|xox[abp]-[A-Za-z0-9-]{20,})\b/g],
  ["حساب خدمة Google", /"type"\s*:\s*"service_account"/g],
  ["ملف ختم", /cachet\.png/g],
  // وثيقة زبون مكتوبة داخل الكود (23/12/2026): اسم زبون ثابت، أو 3 أسطر متتالية فيها كمية وسعر بأرقام ثابتة
  ["اسم زبون ثابت في الكود", /clientName['"]?\s*(?:\)\s*\.value\s*=|[:=])\s*(['"`])(?!CLIENT EXEMPLE)[^'"`$<{+\n]{3,}\1/g],
  ["جدول كميات وأسعار ثابت في الكود", /(?:\{desig['"]?\s*:\s*(['"])(?:(?!\1).)*\1[^{}]*?\bpu['"]?\s*:\s*['"]?\d[^{}]*\}\s*,?\s*){3,}/g],
  // معطيات بنكية مكتوبة في الكود (23/12/2026): شيك برقم ومبلغ، أو مبلغ/رصيد كبير ثابت
  ["شيك أو عملية بنكية ثابتة في الكود", /\[\s*(['"])(?:cheque|cib|virement|vir)\1\s*,\s*(['"])[^'"\n]{3,}\2\s*,\s*\d{5,}/g],
  ["مبلغ بنكي ثابت في الكود", /\b(?:montant|solde0?|debit|credit|amount)['"]?\s*:\s*['"]?[1-9]\d{6,}/g],
  ["رصيد حساب بنكي ثابت في الكود", /\[\s*(['"])(?:AGB|BNA|BDL|BEA|CPA|BADR|Al Salam Bank)\1[^\]\n]*,\s*\d{6,}/g],
];
// أسماء زبائن سبق أن ظهرت: بصمتها فقط، لا الاسم (كلمتان متتاليتان بحروف لاتينية صغيرة)
const NAMES = new Set(["286e583c7e6db5660d475ae873a1da7924017a8edcb791cd9e742cd9179241fd", "2267d2272eedc714b1e7351add39e240caecf9002153183f52d2a9ef5662e2e8", "b63ebaa6ff84751408d6d676732cf4a570519c2b656ac5e46abe58ba0b87c7d0", "f362bebc70bd19072b1dc556d42a4dfda3171a2153654642260658a035e73975", "07a2dca16f73847529aa7e4e10b9cb3b68b05466c7c92e86729342fdb481c08b", "a538a998c5dc9c9031bc630e71f38f95e5c92488e60f049f3d059541c39e4f42", "8586688ea46892d0cb78ffd149d5d334fc381d4c7f111c730cce125083627e3f"]);
const sha = (x) => crypto.createHash("sha256").update("egtph|" + x).digest("hex"), seen = new Map();
const named = (t) => { const w = t.toLowerCase().match(/[a-z]{3,}/g) || []; for (let i = 1; i < w.length; i++) { const k = w[i - 1] + " " + w[i]; if (!seen.has(k)) seen.set(k, NAMES.has(sha(k))); if (seen.get(k)) return true; } return false; };
// أرقام عامة معروفة ليست معطيات شخصية (مثل ثوابت تقنية) — تُضاف هنا عند الحاجة
const ALLOW = [/^0+$/, /^1234567890/, /^9007199254740991$/];
const hits = [];
(function walk(d) {
  for (const n of fs.readdirSync(d)) {
    if (SKIP.has(n)) continue;
    const f = path.join(d, n), st = fs.statSync(f);
    if (st.isDirectory()) { walk(f); continue; }
    if (/^cachet/i.test(n)) { hits.push([f, "ملف ختم"]); continue; }
    if (!/\.(html?|js|mjs|json|md|txt|css|webmanifest|ya?ml|py)$/i.test(n) || /^\.github\/(guard|attack)\//.test(f)) continue;
    const t = fs.readFileSync(f, "utf8").replace(/data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, "");
    for (const [name, re] of RULES) if (!(/^\.github\/mufattish\//.test(f) && name.startsWith("مبلغ بنكي"))) for (const m of t.matchAll(re)) if (!ALLOW.some((a) => a.test(m[0]))) hits.push([f, name, m.index]);
    if (named(t)) hits.push([f, "اسم زبون معروف"]);
  }
})(".");
if (hits.length) {
  for (const [f, n, i] of hits) console.log(`::error file=${f}::${n}${i != null ? " (موضع " + i + ")" : ""}`);
  const app = (f) => { const d = f.split("/")[0]; return /\./.test(d) ? "site" : d.toLowerCase(); };
  fs.writeFileSync("guard-findings.txt", hits.map(([f, n]) => app(f) + "\t" + n + " في " + f).join("\n") + "\n");
  console.log(`وُجدت ${hits.length} معلومة حساسة في الكود العام — أزِلها وضعها في Firebase.`);
  process.exit(1);
}
console.log("الحارس: لا معطيات شخصية ولا أسرار في الكود العام.");
