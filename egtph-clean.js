// EGTPH — مصفاة البيانات: لو وصل إلى قاعدة البيانات نص فيه كود (من ملف مستورد أو حساب مسروق) يُعطَّل قبل أن يصل إلى الصفحة.
// تعمل عند قراءة JSON (Firebase بنوعيه، والنسخة المحلية) في كل برنامج. لا تلمس النص العادي ولا علامة «<» وحدها، ولا تكتب شيئاً في القاعدة.
(function () {
  "use strict";
  if (JSON.parse.__eg) return;
  var TAG = /<(?=\s*\/?\s*(?:script|iframe|object|embed|svg|math|base|link|meta|form|template|frame|applet)\b)/gi, // وسوم خطيرة
    ON = /<(?=[a-z][^<]*?[\s"'\/]on[a-z]{3,}\s*=)/gi, // أي وسم فيه onerror= أو onclick=
    ATT = /["'](?=[^<"']*?\bon[a-z]{3,}\s*=)/gi, // نص يخرج من خانته: " onclick=
    JSU = /(j\s*a\s*v\s*a\s*s\s*c\s*r\s*i\s*p\s*t)\s*:/gi,
    QUICK = /<\s*\/?\s*(?:script|iframe|object|embed|svg|math|base|link|meta|form|template|frame|applet)\b|[\s"'\/\\]on[a-z]{3,}\s*=|script\s*:|\\u003c|\\u006f|\\u004f/i;
  function str(s) { return s.indexOf("<") < 0 && !/script\s*:|\bon[a-z]{3,}\s*=/i.test(s) ? s : s.replace(TAG, "‹").replace(ON, "‹").replace(ATT, "”").replace(JSU, "$1‹:"); }
  function walk(v) {
    if (typeof v === "string") return str(v);
    if (v && typeof v === "object") for (var k in v) { var x = v[k]; if (typeof x === "string") { var y = str(x); if (y !== x) v[k] = y; } else if (x && typeof x === "object") walk(x); }
    return v;
  }
  var raw = JSON.parse, get = Response.prototype.text;
  function parse(t, r) { var v = raw.call(JSON, t, r); return typeof t === "string" && QUICK.test(t) ? walk(v) : v; }
  parse.__eg = 1; JSON.parse = parse;
  Response.prototype.json = function () { return get.call(this).then(function (t) { return parse(t); }); };
})();
