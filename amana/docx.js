/* EGTPH — ملء نماذج Word المعتمدة (amana/tpl): الرموز {{..}} تُستبدل، وسطر البند يتكرر لكل بند. الشكل لا يُعاد رسمه.
   يحتاج fflate (vendor/fflate.min.js). والمبلغ بالحروف بالعربية والفرنسية. */
(function (G) {
  "use strict";
  var X = function (v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ""); };
  function fill(bytes, V, rows) {
    var F = G.fflate, z = F.unzipSync(new Uint8Array(bytes)), s = F.strFromU8(z["word/document.xml"]);
    s = s.replace(/<w:tr(?:>| [^>]*>)(?:(?!<\/w:tr>)[\s\S])*?\{\{n\}\}[\s\S]*?<\/w:tr>/g, function (t) { return rows.map(function (r) { return t.replace(/\{\{([a-z]+)\}\}/g, function (m, k) { return X(r[k]); }); }).join(""); });
    s = s.replace(/<w:p>(?:(?!<\/w:p>)[\s\S])*?\{\{\?([A-Z0-9]+)\}\}[\s\S]*?<\/w:p>/g, function (p, k) { return V[k] ? p.replace("{{?" + k + "}}", X(V[k])) : ""; }); // فقرة اختيارية: تُحذف إن كانت فارغة
    var miss = []; s = s.replace(/\{\{([A-Z0-9]+)\}\}/g, function (m, k) { if (V[k] == null) miss.push(k); return X(V[k]); });
    if (miss.length) throw new Error("ناقص: " + miss.join("، "));
    var o = {}; o["[Content_Types].xml"] = z["[Content_Types].xml"]; Object.keys(z).forEach(function (n) { if (n.slice(-1) !== "/") o[n] = z[n]; }); o["word/document.xml"] = F.strToU8(s);
    return F.zipSync(o, { level: 6 });
  }
  /* ---------- المبلغ بالحروف ---------- */
  var U = "صفر واحد اثنان ثلاثة أربعة خمسة ستة سبعة ثمانية تسعة عشرة".split(" ").concat(["أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"]),
    D = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"], H = ["", "مائة", "مائتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];
  function a3(n) { var o = []; if (n >= 100) { o.push(H[n / 100 | 0]); n %= 100; } if (n >= 20) { if (n % 10) o.push(U[n % 10]); o.push(D[n / 10 | 0]); } else if (n) o.push(U[n]); return o.join(" و "); }
  /* العدد ومعدوده: 3 إلى 10 جمع ولو بعد المئات (مائة و عشرة آلاف)، 101 و102 بعد المائة (مائة ألف و ألف)، والمائتان قبل المعدود بلا نون (مائتا ألف) */
  function gr(n, w) { var r = n % 100; if (n === 1 || n === 2) return w[n - 1]; if (r === 1 || r === 2) return gr(n - r, w) + " و " + w[r - 1]; return (n === 200 ? "مائتا" : a3(n)) + " " + (r >= 3 && r <= 10 ? w[2] : w[3]); }
  function cents(x) { return Math.round(Number((Math.abs(x) * 100).toPrecision(15))); }
  function ar(x) { var c = cents(x), n = Math.floor(c / 100), o = []; c %= 100; var b = Math.floor(n / 1e9), m = Math.floor(n / 1e6) % 1000, k = Math.floor(n / 1000) % 1000, r = n % 1000;
    if (b) o.push(gr(b, ["مليار", "ملياران", "ملايير", "مليار"])); if (m) o.push(gr(m, ["مليون", "مليونان", "ملايين", "مليون"])); if (k) o.push(gr(k, ["ألف", "ألفان", "آلاف", "ألف"])); if (r) o.push(r === 200 ? "مائتا" : a3(r)); if (!o.length) o.push("صفر"); var j = r % 100;
    return o.join(" و ").replace(/(ألف|مليون|مليار)ان$/, "$1ا") + (j >= 3 && j <= 10 ? " دنانير جزائرية" : " دينار جزائري") + (c ? " و " + (c === 1 ? "سنتيم واحد" : c === 2 ? "سنتيمان" : a3(c) + (c <= 10 ? " سنتيمات" : " سنتيم")) : ""); }
  var u = "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf".split(" "), d = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante", "quatre-vingt", "quatre-vingt"];
  function f2(n, end) { if (n < 20) return u[n]; var t = n / 10 | 0, r = n % 10; if (t === 7 || t === 9) { r += 10; } if (!r) return d[t] + (t === 8 && end ? "s" : ""); if ((r === 1 || r === 11) && t < 8) return d[t] + " et " + u[r]; return d[t] + "-" + u[r]; }
  function f3(n, end) { var h = n / 100 | 0, r = n % 100, s = h ? (h > 1 ? u[h] + " " : "") + "cent" + (h > 1 && !r && end ? "s" : "") : ""; return r ? (s ? s + " " : "") + f2(r, end) : s; }
  function fr(x) { var c = cents(x), n = Math.floor(c / 100), o = []; c %= 100; var b = Math.floor(n / 1e9), m = Math.floor(n / 1e6) % 1000, k = Math.floor(n / 1000) % 1000, r = n % 1000;
    if (b) o.push(f3(b, true) + " milliard" + (b > 1 ? "s" : "")); if (m) o.push(f3(m, true) + " million" + (m > 1 ? "s" : "")); if (k) o.push(k === 1 ? "mille" : f3(k, false) + " mille"); if (r) o.push(f3(r, true)); if (!o.length) o.push("zéro");
    return o.join(" ") + (n >= 1e6 && !(n % 1e6) ? " de" : "") + (n > 1 ? " dinars algériens" : " dinar algérien") + (c ? " et " + f2(c, true) + " centime" + (c > 1 ? "s" : "") : ""); }
  G.AMDocx = { fill: fill, ar: ar, fr: fr };
})(typeof globalThis !== "undefined" ? globalThis : self);
