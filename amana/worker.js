/* EGTPH — قارئ جدول الكميات في خلفية الصفحة، حتى لا تتجمد الشاشة. هذه الخطوة كلها في الهاتف. */
importScripts("reader.js");
var B = null, R = AMReader, ready = fetch("net.bin").then(function (r) { if (!r.ok) throw new Error("تعذر تحميل القارئ"); return r.arrayBuffer(); }).then(R.setNet);
function pack(b) { B = b; return { id: b.id, n: b.n, len: b.len, stacks: R.stacks(b) }; }
var F = {
  open: function (a) { var g = R.fromRGBA(new Uint8ClampedArray(a.buf), a.w, a.h), b = R.locate(g, a.PR); if (!b) return { none: 1 }; if (b.fail) { B = b; return { fail: 1, stacks0: b.K.length ? R.stacks0(b) : [] }; } return pack(b); },
  open2: function (a) { var b = R.locate2(B, a.txt); return b.fail ? { none: 1 } : pack(b); },
  finish: function (a) { return { outs: a.B.map(function (x) { return R.finish(B, a.txt, x); }), pics: B.rows.map(function (r, i) { return r.map(function (c, j) { return R.cellPic(B, i, j); }); }) }; }
};
onmessage = function (e) { ready.then(function () { postMessage({ id: e.data.id, ok: F[e.data.f](e.data.a) }); }).catch(function (x) { postMessage({ id: e.data.id, err: String(x && x.message || x) }); }); };
