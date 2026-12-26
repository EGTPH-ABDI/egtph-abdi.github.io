/* EGTPH — قارئ جدول الأشغال المنجزة من صورة هاتف (بلا مكتبة خارجية، بلا إنترنت).
   شبكة الجدول ← تسوية الميل ← الخانات ← قراءة كل خانة وحدها بقارئين مستقلين:
     1) شبكة أرقام صغيرة (amana/net.bin)   2) Tesseract على ست صور مختلفة لكل عمود (يشغّلها البرنامج)
   لا يُقبل سطر وحده إلا إذا اتفق القارئان على الشهر وعلى المجموع، وطابقت كمية الصفقة والسابق السجل،
   وكان السابق + الشهر = المجموع، والمجموع لا يتجاوز الصفقة. هذه القاعدة لا تُرخى. */
(function (G) {
  "use strict";
  var img = function (w, h, d) { return { w: w, h: h, d: d || new Uint8Array(w * h) }; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  function fromRGBA(p, w, h) { var g = img(w, h), d = g.d; for (var i = 0, j = 0; i < d.length; i++, j += 4) d[i] = (p[j] * 4899 + p[j + 1] * 9617 + p[j + 2] * 1868 + 8192) >> 14; return g; }
  function cub(t) { var A = -.75; return [((A * (t + 1) - 5 * A) * (t + 1) + 8 * A) * (t + 1) - 4 * A, ((A + 2) * t - (A + 3)) * t * t + 1, ((A + 2) * (1 - t) - (A + 3)) * (1 - t) * (1 - t) + 1, 0]; }
  function axis(n, m) { // أوزان التكعيبي على محور واحد
    var k = n / m, I = new Int32Array(m * 4), W = new Float32Array(m * 4);
    for (var i = 0; i < m; i++) { var f = (i + .5) * k - .5, s = Math.floor(f), c = cub(f - s); c[3] = 1 - c[0] - c[1] - c[2]; for (var j = 0; j < 4; j++) { I[i * 4 + j] = clamp(s - 1 + j, 0, n - 1); W[i * 4 + j] = c[j]; } }
    return [I, W];
  }
  function resize(g, w, h, flt) { // تكعيبي مثل INTER_CUBIC؛ flt = ناتج عشري
    w = Math.max(1, w); h = Math.max(1, h);
    var X = axis(g.w, w), Y = axis(g.h, h), t = new Float32Array(w * g.h), o = flt ? new Float32Array(w * h) : new Uint8Array(w * h), d = g.d, x, y, a, r;
    for (y = 0; y < g.h; y++) for (x = 0, r = y * g.w; x < w; x++) { a = x * 4; t[y * w + x] = d[r + X[0][a]] * X[1][a] + d[r + X[0][a + 1]] * X[1][a + 1] + d[r + X[0][a + 2]] * X[1][a + 2] + d[r + X[0][a + 3]] * X[1][a + 3]; }
    for (y = 0; y < h; y++) { a = y * 4; var p0 = Y[0][a] * w, p1 = Y[0][a + 1] * w, p2 = Y[0][a + 2] * w, p3 = Y[0][a + 3] * w, q0 = Y[1][a], q1 = Y[1][a + 1], q2 = Y[1][a + 2], q3 = Y[1][a + 3];
      for (x = 0; x < w; x++) { var v = t[p0 + x] * q0 + t[p1 + x] * q1 + t[p2 + x] * q2 + t[p3 + x] * q3; o[y * w + x] = flt ? v : v < 0 ? 0 : v > 255 ? 255 : v + .5; } }
    return img(w, h, o);
  }
  function blur1(g) { // Gauss σ=1، نواة 7
    var K = [], s = 0, i; for (i = -3; i <= 3; i++) { K.push(Math.exp(-i * i / 2)); s += K[i + 3]; } K = K.map(function (v) { return v / s; });
    var w = g.w, h = g.h, d = g.d, t = new Float32Array(w * h), o = img(w, h), x, y, v;
    var rf = function (i, n) { if (n === 1) return 0; while (i < 0 || i >= n) i = i < 0 ? -i : 2 * n - 2 - i; return i; };
    for (y = 0; y < h; y++) { var r = y * w; for (x = 0; x < w; x++) { if (x > 2 && x < w - 3) v = d[r + x] * K[3] + (d[r + x - 1] + d[r + x + 1]) * K[2] + (d[r + x - 2] + d[r + x + 2]) * K[1] + (d[r + x - 3] + d[r + x + 3]) * K[0]; else for (v = 0, i = -3; i <= 3; i++) v += d[r + rf(x + i, w)] * K[i + 3]; t[r + x] = v; } }
    for (y = 0; y < h; y++) { var R = []; for (i = -3; i <= 3; i++) R.push(rf(y + i, h) * w); for (x = 0; x < w; x++) o.d[y * w + x] = t[R[3] + x] * K[3] + (t[R[2] + x] + t[R[4] + x]) * K[2] + (t[R[1] + x] + t[R[5] + x]) * K[1] + (t[R[0] + x] + t[R[6] + x]) * K[0] + .5; }
    return o;
  }
  function thr(g, bl, C) { // عتبة متوسط محلي معكوسة (الحبر = 1)
    var w = g.w, h = g.h, r = bl >> 1, d = g.d, o = new Uint8Array(w * h), col = new Int32Array(w), x, y, A = bl * bl;
    var ry = function (y) { return clamp(y, 0, h - 1) * w; };
    for (y = -r; y <= r; y++) { var q = ry(y); for (x = 0; x < w; x++) col[x] += d[q + x]; }
    for (y = 0; y < h; y++) {
      if (y) { var a = ry(y + r), b = ry(y - r - 1); for (x = 0; x < w; x++) col[x] += d[a + x] - d[b + x]; }
      var s = 0; for (x = -r; x <= r; x++) s += col[clamp(x, 0, w - 1)];
      for (x = 0; x < w; x++) { if (x) s += col[Math.min(w - 1, x + r)] - col[Math.max(0, x - r - 1)]; if (d[y * w + x] <= Math.round(s / A) - C) o[y * w + x] = 1; }
    }
    return o;
  }
  function morph(b, w, h, k, dil, bv) { // تمدد أو تآكل بمربع k×k (مجاميع متراكمة)؛ bv قيمة الخارج، وبدونها لا أثر للحدود
    var r1 = k >> 1, r2 = k - 1 - r1, hit = dil ? 1 : 0, t = new Uint8Array(w * h), o = new Uint8Array(w * h), x, y, i, a, z, n, out = bv === hit;
    var c = new Int32Array(w + 1); for (y = 0; y < h; y++) { var R = y * w; for (x = 0; x < w; x++) c[x + 1] = c[x] + (b[R + x] === hit ? 1 : 0); for (x = 0; x < w; x++) { a = x - r1; z = x + r2 + 1; n = c[z > w ? w : z] - c[a < 0 ? 0 : a]; if (out && (a < 0 || z > w)) n++; t[R + x] = n > 0 ? hit : 1 - hit; } }
    var C = new Int32Array((h + 1) * w); for (y = 0; y < h; y++) for (x = 0, i = y * w; x < w; x++, i++) C[i + w] = C[i] + (t[i] === hit ? 1 : 0);
    for (y = 0; y < h; y++) { a = y - r1; z = y + r2 + 1; var A = (a < 0 ? 0 : a) * w, Z = (z > h ? h : z) * w, e = out && (a < 0 || z > h) ? 1 : 0; for (x = 0, i = y * w; x < w; x++, i++) o[i] = C[Z + x] - C[A + x] + e > 0 ? hit : 1 - hit; }
    return o;
  }
  var dilate = function (b, w, h, k, bv) { return morph(b, w, h, k, true, bv); }, erode = function (b, w, h, k, bv) { return morph(b, w, h, k, false, bv); };
  function cc(b, w, h, c8) { // المكوّنات المتصلة: L ملصقات من 1، وs[i] = [x,y,w,h,area,cx,cy]
    var L = new Int32Array(w * h), P = [0], n, x, y, i, a, m;
    var find = function (i) { while (P[i] !== i) { P[i] = P[P[i]]; i = P[i]; } return i; };
    var uni = function (a, b) { a = find(a); b = find(b); if (a === b) return a; if (a < b) { P[b] = a; return a; } P[a] = b; return b; };
    for (y = 0; y < h; y++) for (x = 0, i = y * w; x < w; x++, i++) { if (!b[i]) continue; m = 0;
      if (x && (a = L[i - 1])) m = a; if (y) { if ((a = L[i - w])) m = m ? (m === a ? m : uni(m, a)) : a; if (c8) { if (x && (a = L[i - w - 1])) m = m ? (m === a ? m : uni(m, a)) : a; if (x < w - 1 && (a = L[i - w + 1])) m = m ? (m === a ? m : uni(m, a)) : a; } }
      if (!m) { m = P.length; P.push(m); } L[i] = m; }
    var M = new Int32Array(P.length), S = [null]; for (i = 1, n = 0; i < P.length; i++) { a = find(i); if (!M[a]) { M[a] = ++n; S.push([w, h, -1, -1, 0, 0, 0]); } M[i] = M[a]; }
    for (y = 0; y < h; y++) for (x = 0, i = y * w; x < w; x++, i++) if (L[i]) { a = L[i] = M[L[i]]; var s = S[a]; if (x < s[0]) s[0] = x; if (y < s[1]) s[1] = y; if (x > s[2]) s[2] = x; if (y > s[3]) s[3] = y; s[4]++; s[5] += x; s[6] += y; }
    for (i = 1; i < S.length; i++) { a = S[i]; a[2] -= a[0] - 1; a[3] -= a[1] - 1; a[5] /= a[4]; a[6] /= a[4]; }
    return { L: L, s: S };
  }
  function pct(d, p, n) { var H = new Uint32Array(256), i, c = 0; n = n || d.length; for (i = 0; i < n; i++) H[d[i]]++; var t = (n - 1) * p / 100, k = Math.floor(t), v = null; for (i = 0; i < 256; i++) { c += H[i]; if (v == null && c > k) { v = i; if (c > k + 1 || t === k) return v; } else if (v != null && H[i]) return v + (i - v) * (t - k); } return v || 0; }
  function solveH(q, r) { // مصفوفة إسقاط q → r (أربع نقاط)
    var A = [], i, j, k; for (i = 0; i < 4; i++) { var x = q[i][0], y = q[i][1], u = r[i][0], v = r[i][1]; A.push([x, y, 1, 0, 0, 0, -x * u, -y * u, u], [0, 0, 0, x, y, 1, -x * v, -y * v, v]); }
    for (i = 0; i < 8; i++) { var p = i; for (j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; var t = A[i]; A[i] = A[p]; A[p] = t; for (j = 0; j < 8; j++) if (j !== i) { var f = A[j][i] / A[i][i]; for (k = i; k < 9; k++) A[j][k] -= f * A[i][k]; } }
    var o = A.map(function (r, i) { return r[8] / r[i]; }); o.push(1); return o;
  }
  function app(M, x, y) { var z = M[6] * x + M[7] * y + M[8]; return [(M[0] * x + M[1] * y + M[2]) / z, (M[3] * x + M[4] * y + M[5]) / z]; }
  function warp(g, src, dst, W, H) { // تكعيبي مع تكرار الحدود
    var M = solveH(dst, src), o = img(W, H), d = g.d, w = g.w, h = g.h, T = [], i, x, y; for (i = 0; i < 64; i++) { var c = cub(i / 64); c[3] = 1 - c[0] - c[1] - c[2]; T.push(c); }
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var z = M[6] * x + M[7] * y + 1, u = (M[0] * x + M[1] * y + M[2]) / z, v = (M[3] * x + M[4] * y + M[5]) / z, a = Math.floor(u), b = Math.floor(v), cx = T[((u - a) * 64) | 0], cy = T[((v - b) * 64) | 0], s = 0;
      if (a > 0 && b > 0 && a < w - 2 && b < h - 2) { for (i = 0; i < 4; i++) { var r = (b - 1 + i) * w + a - 1; s += cy[i] * (d[r] * cx[0] + d[r + 1] * cx[1] + d[r + 2] * cx[2] + d[r + 3] * cx[3]); } }
      else for (i = 0; i < 4; i++) for (var j = 0; j < 4; j++) s += cy[i] * cx[j] * d[clamp(b - 1 + i, 0, h - 1) * w + clamp(a - 1 + j, 0, w - 1)];
      o.d[y * W + x] = s < 0 ? 0 : s > 255 ? 255 : s + .5; }
    return o;
  }
  function pad(g, p) { var W = g.w + 2 * p, H = g.h + 2 * p, o = img(W, H); for (var y = 0; y < H; y++) for (var x = 0, r = clamp(y - p, 0, g.h - 1) * g.w; x < W; x++) o.d[y * W + x] = g.d[r + clamp(x - p, 0, g.w - 1)]; return o; }
  function sub(b, w, x, y, ww, hh) { var o = new Uint8Array(ww * hh); for (var j = 0; j < hh; j++) for (var i = 0, r = (y + j) * w + x; i < ww; i++) o[j * ww + i] = b[r + i]; return o; }

  var SET = [[41, 9, 3], [41, 5, 3], [31, 4, 5], [61, 7, 5]];
  function grid(g) { // الجدول = المكوّن الذي يغلق أكبر عدد من الخانات
    var k = 2000 / Math.max(g.w, g.h); g = pad(resize(g, Math.round(g.w * k), Math.round(g.h * k)), 6);
    var w = g.w, h = g.h, B = blur1(g), best = [-1], i, j;
    for (var z = 0; z < SET.length; z++) {
      var d = SET[z][2], b = thr(B, SET[z][0], SET[z][1]); if (d > 3) b = erode(dilate(b, w, h, 3), w, h, 3);
      var C = cc(b, w, h, true);
      for (i = 1; i < C.s.length; i++) {
        var s = C.s[i]; if (s[2] * s[3] <= .05 * w * h) continue;
        var W = s[2], H = s[3], m = new Uint8Array(W * H); for (j = 0; j < m.length; j++) m[j] = C.L[(s[1] + (j / W | 0)) * w + s[0] + j % W] === i ? 1 : 0;
        m = dilate(m, W, H, d); var e = new Uint8Array((W + 2) * (H + 2)), y; for (y = 0; y < H; y++) for (var x = 0; x < W; x++) e[(y + 1) * (W + 2) + x + 1] = m[y * W + x] ? 0 : 1;
        var q = cc(e, W + 2, H + 2, false).s.filter(function (t) { return t && t[4] > 900 && t[2] > 22 && t[3] > 18; }).length;
        if (q > best[0] * 1.03) { var full = new Uint8Array(w * h); for (j = 0; j < full.length; j++) full[j] = C.L[j] === i ? 1 : 0; best = [q, full, d]; }
      }
      if (best[0] >= 60 && best[0] % 7 < 2) break;
    }
    if (best[0] < 12) return null;
    var M = best[1].slice(); for (y = 0; y < h; y++) for (x = 0; x < w; x++) if (y < 3 || x < 3 || y > h - 4 || x > w - 4) M[y * w + x] = 1;
    return { g: g, m: dilate(M, w, h, best[2]), m0: best[1], n: best[0] };
  }
  function corners(m, w, h) { var a = 1e9, b = -1e9, c = -1e9, d = 1e9, A, B, C, D; for (var y = 0, i = 0; y < h; y++) for (var x = 0; x < w; x++, i++) if (m[i]) { if (x + y < a) { a = x + y; A = [x, y]; } if (x - y > b) { b = x - y; B = [x, y]; } if (x + y > c) { c = x + y; C = [x, y]; } if (x - y < d) { d = x - y; D = [x, y]; } } return [A, B, C, D]; }
  var dist = function (a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  function flat(g0) { var r = grid(g0); if (!r) return null; var q = corners(r.m0, r.g.w, r.g.h), W = Math.floor(Math.max(dist(q[1], q[0]), dist(q[2], q[3]))), H = Math.floor(Math.max(dist(q[3], q[0]), dist(q[2], q[1]))), p = 40; if (W < 200 || H < 100) return null;
    return warp(r.g, q, [[p, p], [W + p, p], [W + p, H + p], [p, H + p]], W + 2 * p, H + 2 * p); }
  function rot(g, k) { if (!k) return g; var W = k === 2 ? g.w : g.h, H = k === 2 ? g.h : g.w, o = img(W, H); for (var y = 0; y < g.h; y++) for (var x = 0; x < g.w; x++) { var X = k === 1 ? g.h - 1 - y : k === 2 ? g.w - 1 - x : y, Y = k === 1 ? x : k === 2 ? g.h - 1 - y : g.w - 1 - x; o.d[Y * W + X] = g.d[y * g.w + x]; } return o; }
  function table(f) { // الأسطر والخانات بعد التسوية
    var r = grid(f); if (!r) return null; var g = r.g, w = g.w, h = g.h, e = new Uint8Array(w * h), i; for (i = 0; i < e.length; i++) e[i] = r.m[i] ? 0 : 1;
    var C = cc(e, w, h, false), q = corners(r.m0, w, h), W = dist(q[1], q[0]), H = dist(q[3], q[0]), M = solveH(q, [[0, 0], [W, 0], [W, H], [0, H]]), L = [];
    for (i = 1; i < C.s.length; i++) { var s = C.s[i]; if (s[4] < 900 || s[2] < 22 || s[3] < 18 || s[4] > .12 * w * h) continue; var p = app(M, s[5], s[6]); if (p[0] > -.03 * W && p[0] < 1.06 * W && p[1] > -.03 * H && p[1] < 1.05 * H) L.push({ x: s[0], y: s[1], w: s[2], h: s[3], id: i, p: p }); }
    L.sort(function (a, b) { return a.p[1] - b.p[1]; }); var R = [];
    L.forEach(function (c) { var b = null; R.forEach(function (r) { if (!b || Math.abs(r.y - c.p[1]) < Math.abs(b.y - c.p[1])) b = r; }); if (b && Math.abs(b.y - c.p[1]) < Math.max(9, .3 * Math.min(b.h, c.h))) { b.c.push(c); b.y = b.c.reduce(function (a, t) { return a + t.p[1]; }, 0) / b.c.length; } else R.push({ y: c.p[1], h: c.h, c: [c] }); });
    R.forEach(function (r) { r.c.sort(function (a, b) { return a.p[0] - b.p[0]; }); });
    return { g: g, L: C.L, R: R.filter(function (r) { return r.c.length >= 6; }), q: q };
  }
  function crop(T, c) { // حبر الخانة وحده بلا خطوط الجدول
    var w = c.w, h = c.h, W = T.g.w, r = sub(T.g.d, W, c.x, c.y, w, h), k = new Uint8Array(w * h), i; for (i = 0; i < k.length; i++) k[i] = T.L[(c.y + (i / w | 0)) * W + c.x + i % w] === c.id ? 1 : 0;
    k = erode(dilate(k, w, h, 15), w, h, 15); k = erode(k, w, h, 7, 0); var bg = Math.floor(pct(r, 80)); for (i = 0; i < r.length; i++) if (!k[i]) r[i] = bg;
    var S = cc(thr(blur1(img(w, h, r)), 41, 10), w, h, true).s, B = [];
    for (i = 1; i < S.length; i++) { var s = S[i], X = s[0], Y = s[1], ww = s[2], hh = s[3]; if ((X < .07 * w || X + ww > .93 * w) && hh > 1.2 * ww && (Y < 4 || Y + hh > h - 4 || ww < 7)) continue; if (s[4] < 8 || hh > 40 && hh / ww > 5) continue; if (hh / Math.max(1, ww) > 6 || ww / Math.max(1, hh) > 5 && (Y < .2 * h || Y + hh > .8 * h)) continue; B.push(s); }
    if (!B.length) return null; var mh = Math.max.apply(0, B.map(function (t) { return t[3]; })); if (mh < 9) return null; B = B.filter(function (t) { return t[3] >= .6 * mh; });
    var x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; B.forEach(function (t) { x0 = Math.min(x0, t[0]); y0 = Math.min(y0, t[1]); x1 = Math.max(x1, t[0] + t[2]); y1 = Math.max(y1, t[1] + t[3]); });
    for (i = 0; i < r.length; i++) { var x = i % w, y = i / w | 0; if (x < x0 - 2 || x >= x1 + 3 || y < y0 - 2 || y >= y1 + 3) r[i] = bg; }
    var a = Math.max(0, x0 - 6), b = Math.max(0, y0 - 4), o = img(Math.min(w, x1 + 6) - a, Math.min(h, y1 + 4) - b); o.d = sub(r, w, a, b, o.w, o.h);
    var lo = 255, hi = 0; for (i = 0; i < o.d.length; i++) { if (o.d[i] < lo) lo = o.d[i]; if (o.d[i] > hi) hi = o.d[i]; } if (hi > lo) for (i = 0; i < o.d.length; i++) o.d[i] = Math.round((o.d[i] - lo) * 255 / (hi - lo)); return o;
  }
  /* ---------- القارئ الثاني: الشبكة ---------- */
  var NET = null;
  function setNet(buf) { var f = new Float32Array(buf); NET = { A: f.subarray(0, 89600), B: f.subarray(89600, 91200), a: f.subarray(91200, 91360), b: f.subarray(91360, 91370) }; }
  function area(g, w, h) { // تصغير بمتوسط المساحة، وتكبير خطي (مثل cv2)
    var o = new Float32Array(w * h), kx = g.w / w, ky = g.h / h, x, y;
    if (kx >= 1 && ky >= 1) { for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var a = x * kx, b = Math.min(g.w, a + kx), c = y * ky, d = Math.min(g.h, c + ky), s = 0, n = 0; for (var j = Math.floor(c); j < Math.ceil(d - 1e-6); j++) { var fy = Math.min(j + 1, d) - Math.max(j, c); for (var i = Math.floor(a); i < Math.ceil(b - 1e-6); i++) { var f = fy * (Math.min(i + 1, b) - Math.max(i, a)); s += g.d[j * g.w + i] * f; n += f; } } o[y * w + x] = s / n; } }
    else for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var u = clamp((x + .5) * kx - .5, 0, g.w - 1), v = clamp((y + .5) * ky - .5, 0, g.h - 1), a0 = Math.floor(u), b0 = Math.floor(v), a1 = Math.min(a0 + 1, g.w - 1), b1 = Math.min(b0 + 1, g.h - 1), p = u - a0, q = v - b0; o[y * w + x] = (g.d[b0 * g.w + a0] * (1 - p) + g.d[b0 * g.w + a1] * p) * (1 - q) + (g.d[b1 * g.w + a0] * (1 - p) + g.d[b1 * g.w + a1] * p) * q; }
    return o;
  }
  function norm(g) { var mx = 0, i, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (i = 0; i < g.d.length; i++) if (g.d[i] > mx) mx = g.d[i]; for (i = 0; i < g.d.length; i++) if (g.d[i] > .35 * mx) { var x = i % g.w, y = i / g.w | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    var w = x1 - x0 + 1, h = y1 - y0 + 1, a = new Float32Array(w * h), k = Math.min(26 / h, 18 / w); for (i = 0; i < a.length; i++) a[i] = g.d[(y0 + (i / w | 0)) * g.w + x0 + i % w];
    var W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k)), r = area({ w: w, h: h, d: a }, W, H), o = new Float32Array(560), Y = (28 - H) >> 1, X = (20 - W) >> 1; mx = 1e-3; for (i = 0; i < r.length; i++) { o[(Y + (i / W | 0)) * 20 + X + i % W] = r[i]; if (r[i] > mx) mx = r[i]; } for (i = 0; i < 560; i++) o[i] /= mx; return o; }
  function digit(x) { var t = new Float32Array(160), o = new Float32Array(10), i, j, m = -1e9, s = 0, b = 0; for (i = 0; i < 560; i++) if (x[i]) for (j = 0; j < 160; j++) t[j] += x[i] * NET.A[i * 160 + j]; for (j = 0; j < 160; j++) { var v = t[j] + NET.a[j]; if (v > 0) for (i = 0; i < 10; i++) o[i] += v * NET.B[j * 10 + i]; } for (i = 0; i < 10; i++) { o[i] += NET.b[i]; if (o[i] > m) { m = o[i]; b = i; } } for (i = 0; i < 10; i++) s += Math.exp(o[i] - m); return [b, 1 / s]; }
  function lire(c) { // ← [قيمة، أضعف ثقة] أو null
    if (!NET || !c || Math.min(c.w, c.h) < 8) return null; var z = img(c.w - 4, c.h - 4); z.d = sub(c.d, c.w, 2, 2, z.w, z.h); var k = 64 / z.h; z = resize(z, Math.round(z.w * k), 64, true);
    var srt = Float32Array.from(z.d).sort(), P = function (a, p) { var t = (a.length - 1) * p / 100, f = Math.floor(t); return a[f] + (a[Math.min(f + 1, a.length - 1)] - a[f]) * (t - f); }, bg = P(srt, 88), i, I = new Float32Array(z.d.length); for (i = 0; i < I.length; i++) I[i] = Math.max(0, bg - z.d[i]);
    var q = Math.max(20, P(Float32Array.from(I).sort(), 99.5)), b = new Uint8Array(I.length); for (i = 0; i < I.length; i++) { I[i] = Math.min(1, I[i] / q); b[i] = I[i] > .42 ? 1 : 0; }
    var C = cc(b, z.w, z.h, true), B = []; for (i = 1; i < C.s.length; i++) if (C.s[i][4] > 25) B.push(C.s[i].concat(i)); if (!B.length) return null;
    var H = Math.max.apply(0, B.map(function (t) { return t[3]; })), D = B.filter(function (t) { return t[3] > .7 * H; }).sort(function (a, b) { return a[0] - b[0]; }); if (B.length === 1 && B[0][2] > 2.2 * B[0][3]) return [0, .9];
    var S = "", mn = 1; for (var n = 0; n < D.length; n++) { var t = D[n], w = t[2], h = t[3], m = w > .95 * h ? Math.max(1, Math.round(w / (.62 * h))) : 1; for (var y = 0; y < m; y++) { var xa = t[0] + Math.floor(w * y / m), xb = t[0] + Math.floor(w * (y + 1) / m), W = xb - xa; if (W < 1) return null; var a = { w: W, h: h, d: new Float32Array(W * h) }, mx = 0; for (i = 0; i < a.d.length; i++) { var pos = (t[1] + (i / W | 0)) * z.w + xa + i % W, v = I[pos]; if (m === 1 && C.L[pos] && C.L[pos] !== t[7]) v = 0; a.d[i] = v * 255; if (v > mx) mx = v; } if (mx < .2) return null; var r = digit(norm(a)); S += r[0]; mn = Math.min(mn, r[1]); } }
    return [Number(S), mn];
  }
  /* ---------- صور الأعمدة لـ Tesseract ---------- */
  var HS = [44, 34, 56, 39, 49, 30];
  function stack(L, H) { var P = H + 34, o = img(620, P * L.length + 30); o.d.fill(235);
    L.forEach(function (c, n) { if (!c) return; if (Math.min(c.w, c.h) > 16) { var z = img(c.w - 6, c.h - 6); z.d = sub(c.d, c.w, 3, 3, z.w, z.h); c = z; } var k = H / c.h; c = resize(c, Math.round(c.w * k), H); var bg = pct(c.d, 85), lo = pct(c.d, 3), q = Math.max(20, bg - lo), y0 = 15 + n * P + 17; for (var y = 0; y < c.h; y++) for (var x = 0; x < Math.min(560, c.w); x++) o.d[(y0 + y) * 620 + 30 + x] = clamp((c.d[y * c.w + x] - lo) / q * 235, 0, 235); });
    return { w: o.w, h: o.h, d: o.d, P: P }; }
  function place(words, n, P) { var o = []; for (var i = 0; i < n; i++) o.push(""); words.forEach(function (t) { if (!String(t.s).trim()) return; var k = Math.floor((t.y - 15) / P); if (k >= 0 && k < n) o[k] += (o[k] ? " " : "") + String(t.s).trim(); }); return o; }
  function vals(t) { t = String(t || "").replace(/ /g, "").replace(/^[.,]+|[.,]+$/g, ""); if (t === "-" || t === "--") return [0]; var o = [], m; if (/^(\d{1,3}([.,]\d{3})+|\d+)$/.test(t)) o.push(Number(t.replace(/\D/g, ""))); if ((m = /^(\d+)[.,](\d{1,2})$/.exec(t))) o.push(Number(m[1] + "." + m[2])); return o; }
  function cands(net, reads) { var c = { net: net, m: new Map() }; reads.forEach(function (t) { vals(t).forEach(function (v) { c.m.set(v, (c.m.get(v) || 0) + 1); }); }); return c; }
  var has = function (c, v) { return (c.m.get(v) || 0) >= 1 || !!(c.net && c.net[0] === v); };
  function lu(c) { // [القيمة، أكيدة؟] أكيدة = القارئان المستقلان متفقان
    var v = null, x = 0, n = c.net, ok = true; c.m.forEach(function (k, a) { if (k > x) { x = k; v = a; } }); c.m.forEach(function (k, a) { if (a !== v && k >= x) ok = false; });
    if (v != null && n && n[0] === v && n[1] > .55 && x >= 2 && ok) return [v, true]; if (v == null || n && n[1] > .9 && (c.m.get(n[0]) || 0) >= 1) return [n ? n[0] : null, false]; return [v, false]; }
  var f = function (v) { return v == null ? "؟" : String(Math.round(v * 1000) / 1000).replace(".", ","); };
  function juger(rows, B) { // rows: [كمية، سابق، شهر، مجموع] كقراءات ؛ B: [{q: كمية السجل، pv: المنجز سابقاً}]
    return rows.map(function (c, i) { var q = B[i].q, pv = B[i].pv, a = lu(c[2]), z = lu(c[3]), w = [], E = function (x, y) { return Math.abs(x - y) < 1e-6; };
      if (!has(c[0], q)) w.push("كمية الصفقة في السجل " + f(q) + " وقُرئت " + f(lu(c[0])[0])); if (!has(c[1], pv)) w.push("السابق في السجل " + f(pv) + " وقُرئ " + f(lu(c[1])[0]));
      if (!a[1]) w.push("كمية الشهر غير واضحة"); if (!z[1]) w.push("المجموع غير واضح");
      if (a[0] != null && z[0] != null && !E(pv + a[0], z[0])) w.push(f(pv) + " + " + f(a[0]) + " = " + f(pv + a[0]) + " وفي الورقة " + f(z[0])); if (a[0] != null && pv + a[0] > q + 1e-6) w.push("يتجاوز الكمية " + f(q));
      var p = a[1] || a[0] != null && z[0] != null && E(pv + a[0], z[0]) ? a[0] : z[0] != null && z[0] >= pv && z[1] ? z[0] - pv : a[0];
      return { ok: !w.length, v: p, tot: z[0], why: w }; }); }
  /* ---------- الخطوة 1 (سريعة): الجدول والاتجاه والمشروع، بالشبكة وحدها ---------- */
  function locate(g0, PR, tick) { // PR: {id: [كميات الصفقة بالترتيب]}
    var F = flat(g0), best = { n: 0 }, K = [], mn = Math.min.apply(0, Object.keys(PR).map(function (p) { return PR[p].length; })); if (!F) return null;
    for (var k = 0, O = [0, 2, 1, 3]; k < 4; k++) { if (tick) tick(k); var T = table(rot(F, O[k])); if (!T || !T.R.length) continue; var J = T.R.map(function (r) { return r.c.slice(-4); }).slice(-40), J0 = T.R.map(function (r) { return r.c.slice(0, 4).reverse(); }).slice(-40);
      [[J, 0], [J0, 1]].forEach(function (a) { if (a[0].length >= mn) K.push({ rows: a[0], T: T, rtl: a[1], rot: O[k] }); var N = a[0].map(function (r) { if (!r[0].z) { r[0].z = 1; r[0].im = crop(T, r[0]); r[0].net = lire(r[0].im); } return r[0].net; });
        Object.keys(PR).forEach(function (p) { var B = PR[p]; for (var o = 0; o < Math.max(1, N.length - B.length + 1); o++) { if (N.length - o < B.length) continue; for (var n = 0, i = 0; i < B.length; i++) if (N[o + i] && N[o + i][0] === B[i]) n++; if (n > best.n) best = { n: n, id: p, len: B.length, rows: a[0].slice(o, o + B.length), T: T, rtl: a[1], rot: O[k] }; } }); });
      if (best.n && best.n >= .7 * best.len) break; }
    best.K = K; best.PR = PR; if (!best.n || best.n < Math.max(4, .5 * best.len)) return { fail: true, n: best.n, id: best.id, K: K, PR: PR };
    return ready(best); }
  function ready(b) { b.rows.forEach(function (r) { r.forEach(function (c) { if (!c.z) { c.z = 1; c.im = crop(b.T, c); c.net = lire(c.im); } }); }); return b; }
  /* الخطوة 1ب (صورة ضعيفة): عمود كميات الصفقة يُقرأ أيضاً بـ Tesseract قبل القول إن الجدول غير معروف */
  function stacks0(st) { var o = []; st.K.forEach(function (k) { [44, 34, 56].forEach(function (H) { o.push(stack(k.rows.map(function (r) { return r[0].im; }), H)); }); }); return o; }
  function locate2(st, txt) { var best = { n: 0 }, H = [44, 34, 56]; st.K.forEach(function (k, z) { var N = k.rows.map(function (r, i) { var S = {}; if (r[0].net) S[r[0].net[0]] = 1; H.forEach(function (h, v) { vals(place(txt[z * 3 + v], k.rows.length, h + 34)[i]).forEach(function (x) { S[x] = 1; }); }); return S; });
      Object.keys(st.PR).forEach(function (p) { var B = st.PR[p]; for (var o = 0; o < Math.max(1, N.length - B.length + 1); o++) { if (N.length - o < B.length) continue; for (var n = 0, i = 0; i < B.length; i++) if (N[o + i][B[i]]) n++; if (n > best.n) best = { n: n, id: p, len: B.length, rows: k.rows.slice(o, o + B.length), T: k.T, rtl: k.rtl, rot: k.rot }; } }); });
    if (!best.n || best.n < Math.max(4, .5 * best.len)) return { fail: true, n: best.n, id: best.id }; return ready(best); }
  function stacks(b) { var o = []; for (var j = 0; j < 4; j++) HS.forEach(function (H) { o.push(stack(b.rows.map(function (r) { return r[j].im; }), H)); }); return o; }
  function finish(b, txt, B) { // txt: لكل صورة عمود، قائمة الكلمات
    var n = b.rows.length, C = b.rows.map(function (r, i) { return r.map(function (c, j) { return cands(c.net, HS.map(function (H, v) { return place(txt[j * HS.length + v], n, H + 34)[i]; })); }); }); return juger(C, B); }
  function cellPic(b, i, j) { // صورة الخانة كما في الورقة، لعرضها بجانب الرقم المقترح
    var c = b.rows[i][j], T = b.T, p = 3, x = Math.max(0, c.x - p), y = Math.max(0, c.y - p), o = img(Math.min(T.g.w, c.x + c.w + p) - x, Math.min(T.g.h, c.y + c.h + p) - y); o.d = sub(T.g.d, T.g.w, x, y, o.w, o.h); return o; }
  function headPic(b) { // شريط العنوان فوق الجدول (لقراءة رقم الوضعية)
    var q = b.T.q, W = 1700, H = dist(q[3], q[0]) * W / dist(q[1], q[0]); return warp(b.T.g, q, [[60, 330], [60 + W, 330], [60 + W, 330 + H], [60, 330 + H]], W + 120, 345); }
  G.AMReader = { fromRGBA: fromRGBA, setNet: setNet, locate: locate, stacks0: stacks0, locate2: locate2, stacks: stacks, finish: finish, cellPic: cellPic, headPic: headPic, _: { grid: grid, flat: flat, table: table, crop: crop, lire: lire, resize: resize, rot: rot, juger: juger, cands: cands, lu: lu, vals: vals } };
})(typeof globalThis !== "undefined" ? globalThis : self);
