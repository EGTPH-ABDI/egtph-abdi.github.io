/* EGTPH — القص والألوان: تعديل صورة الهاتف باليد. أربع زوايا وأربعة أضلاع تُسحب، وعدسة تكبّر تحت الإصبع، والنتيجة قبل الحفظ.
   لا يحفظ شيئاً: open(صفحة) ← {q، t، m} أو null إذا أُلغي. البناء من الصورة الأصلية في intake.js (redo). */
(function (G) {
  "use strict";
  var MODES = [["color", "محسّنة"], ["gray", "رمادي"], ["bw", "أبيض وأسود"], ["orig", "الأصل"]], FULL = function () { return [[0, 0], [1, 0], [1, 1], [0, 1]]; };
  function css() { if (document.getElementById("amscan")) return; var s = document.createElement("style"); s.id = "amscan"; s.textContent = ".scn{position:fixed;inset:0;z-index:90;background:#f4f5f7;color:#1c1c1e;display:flex;flex-direction:column;padding:calc(8px + env(safe-area-inset-top)) 0 calc(12px + env(safe-area-inset-bottom));user-select:none;-webkit-user-select:none}.scn .hd1{display:flex;align-items:center;gap:10px;padding:4px 14px 8px}.scn .hd1 b{flex:1;text-align:center;font-size:17px}.scn button{font:inherit;font-weight:600;min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #d5d8de;background:#fff;color:#1c1c1e}.scn button:active{transform:scale(.97)}.scn .ok{background:#0b63ce;border-color:#0b63ce;color:#fff}.scn .tb{display:flex;margin:0 14px 10px;padding:3px;border-radius:13px;background:#e3e5ea}.scn .tb button{flex:1;text-align:center;justify-content:center;min-height:40px;border:0;background:transparent;border-radius:10px}.scn .tb .on{background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.14)}.scn .st{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;margin:0 14px;overflow:hidden}.scn .st canvas{display:block;touch-action:none;background:#fff;box-shadow:0 2px 14px rgba(0,0,0,.16)}.scn .ln{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:12px 14px 0}.scn .st.c canvas{background:none;box-shadow:none}.scn .ln button{flex:0 1 auto;padding:0 13px;font-size:15px}.scn .ln .on{border-color:#0b63ce;color:#0b63ce;box-shadow:inset 0 0 0 1px #0b63ce}.scn p{margin:0;padding:8px 14px 0;text-align:center;font-size:14px;color:#55585f}"; document.head.appendChild(s); }
  function convex(q) { var s = 0; for (var i = 0; i < 4; i++) { var a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) > 1e-4) s++; } return s === 4; }
  function open(z) {
    css(); var I = G.AMIntake; return Promise.all([I.image(z.src), I.scan()]).then(function (r) { return new Promise(function (done) {
      var i0 = r[0], img = I.fit(i0, i0.naturalWidth, i0.naturalHeight, 1500), e = { q: z.ed && z.ed.q ? z.ed.q.map(function (p) { return p.slice(); }) : null, t: z.ed && z.ed.t || 0, m: z.ed && z.ed.m || "orig" }, q = e.q || FULL(), view = "cut", res = null, key = "", el = document.createElement("div"), cv, x, k = 1, P = 18, drag = null;
      el.className = "scn"; el.dir = "rtl"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "القص والألوان"); document.body.appendChild(el);
      function whole() { return q.every(function (p, i) { var f = FULL()[i]; return Math.abs(p[0] - f[0]) < .002 && Math.abs(p[1] - f[1]) < .002; }); }
      function end(v) { G.removeEventListener("resize", size); document.removeEventListener("keydown", esc); el.remove(); done(v); }
      function esc(ev) { if (ev.key === "Escape") end(null); }
      function shell() {
        el.innerHTML = '<div class="hd1"><button type="button" data-s="x">إلغاء</button><b>القص والألوان</b><button type="button" class="ok" data-s="ok">تم</button></div><div class="tb"><button type="button" data-s="cut" class="' + (view === "cut" ? "on" : "") + '">القص</button><button type="button" data-s="res" class="' + (view === "res" ? "on" : "") + '">النتيجة</button></div><div class="st' + (view === "cut" ? " c" : "") + '"><canvas></canvas></div>' +
          (view === "cut" ? '<p>اسحب الزوايا إلى أطراف الورقة</p><div class="ln"><button type="button" data-s="auto">تلقائي</button><button type="button" data-s="full">الصورة كاملة</button></div>' : '<div class="ln">' + MODES.map(function (m) { return '<button type="button" data-s="m:' + m[0] + '" class="' + (e.m === m[0] ? "on" : "") + '">' + m[1] + "</button>"; }).join("") + '</div><div class="ln"><button type="button" data-s="turn">دوّرها</button></div>');
        cv = el.querySelector("canvas"); x = cv.getContext("2d"); if (view === "cut") hand(); size(); }
      function result() { var n = JSON.stringify([q, e.t, e.m]); if (n !== key) { key = n; res = G.AMPage.view(I.build(img, { q: whole() ? null : q, t: e.t }, 1500), e.m); } return res; }
      function size() { var s = el.querySelector(".st"), c = view === "cut" ? img : result(), d = Math.min(3, G.devicePixelRatio || 1), pad = view === "cut" ? P : 0; k = Math.min((s.clientWidth - 2 * pad) / c.width, (s.clientHeight - 2 * pad) / c.height); var w = c.width * k + 2 * pad, h = c.height * k + 2 * pad; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px"; x.setTransform(d, 0, 0, d, 0, 0); x.imageSmoothingQuality = "high"; draw(); }
      function at(p) { return [P + p[0] * img.width * k, P + p[1] * img.height * k]; }
      function mid(i) { var a = q[i], b = q[(i + 1) % 4]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
      function draw() {
        var w = parseFloat(cv.style.width), h = parseFloat(cv.style.height); if (view !== "cut") { x.drawImage(result(), 0, 0, w, h); return; }
        x.fillStyle = "#f4f5f7"; x.fillRect(0, 0, w, h); x.drawImage(img, P, P, img.width * k, img.height * k); var p = q.map(at);
        x.fillStyle = "rgba(20,24,32,.5)"; x.beginPath(); x.rect(P, P, img.width * k, img.height * k); x.moveTo(p[0][0], p[0][1]); for (var i = 3; i >= 0; i--) x.lineTo(p[i][0], p[i][1]); x.closePath(); x.fill("evenodd");
        x.strokeStyle = "#0b63ce"; x.lineWidth = 2.5; x.beginPath(); p.forEach(function (a, i) { x[i ? "lineTo" : "moveTo"](a[0], a[1]); }); x.closePath(); x.stroke();
        for (i = 0; i < 4; i++) { var m = at(mid(i)), a = p[i], b = p[(i + 1) % 4], g = Math.atan2(b[1] - a[1], b[0] - a[0]); x.save(); x.translate(m[0], m[1]); x.rotate(g); x.fillStyle = "#fff"; x.beginPath(); x.rect(-15, -5, 30, 10); x.fill(); x.stroke(); x.restore(); }
        p.forEach(function (a) { x.beginPath(); x.arc(a[0], a[1], 11, 0, 7); x.fillStyle = "#fff"; x.fill(); x.stroke(); });
        if (drag) { var c = drag.i < 4 ? q[drag.i] : mid(drag.i - 4), s = at(c), R = 58, Z = 2.6, lx = s[0] > w / 2 ? R + 8 : w - R - 8, ly = R + 8; x.save(); x.beginPath(); x.arc(lx, ly, R, 0, 7); x.fillStyle = "#e3e5ea"; x.fill(); x.clip(); x.translate(lx, ly); x.scale(Z, Z); x.translate(-s[0], -s[1]); x.drawImage(img, P, P, img.width * k, img.height * k); x.lineWidth = 1; x.beginPath(); p.forEach(function (a, i) { x[i ? "lineTo" : "moveTo"](a[0], a[1]); }); x.closePath(); x.stroke(); x.restore(); x.beginPath(); x.arc(lx, ly, R, 0, 7); x.strokeStyle = "#fff"; x.lineWidth = 4; x.stroke(); x.strokeStyle = "#0b63ce"; x.lineWidth = 1.5; x.stroke(); } }
      function hand() {
        function pt(ev) { var b = cv.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; }
        cv.onpointerdown = function (ev) { var a = pt(ev), best = 44, n = -1; for (var i = 0; i < 8; i++) { var s = at(i < 4 ? q[i] : mid(i - 4)), d = Math.hypot(s[0] - a[0], s[1] - a[1]) + (i < 4 ? 0 : 8); if (d < best) { best = d; n = i; } } if (n < 0) return; ev.preventDefault(); drag = { i: n, a: a, q: q.map(function (p) { return p.slice(); }) }; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} draw(); };
        cv.onpointermove = function (ev) { if (!drag) return; var a = pt(ev), dx = (a[0] - drag.a[0]) / (img.width * k), dy = (a[1] - drag.a[1]) / (img.height * k), n = q.map(function (p) { return p.slice(); }); (drag.i < 4 ? [drag.i] : [drag.i - 4, (drag.i - 3) % 4]).forEach(function (j) { n[j] = [Math.min(1, Math.max(0, drag.q[j][0] + dx)), Math.min(1, Math.max(0, drag.q[j][1] + dy))]; }); if (convex(n)) q = n; draw(); };
        cv.onpointerup = cv.onpointercancel = function () { drag = null; draw(); }; }
      el.onclick = function (ev) { ev.stopPropagation(); var b = ev.target.closest("[data-s]"), s = b && b.dataset.s; if (!s) return;
        if (s === "x") end(null); else if (s === "ok") end({ q: whole() ? null : q, t: e.t, m: e.m }); else if (s === "cut" || s === "res") { view = s; shell(); }
        else if (s === "full") { q = FULL(); draw(); } else if (s === "turn") { e.t = (e.t + 90) % 360; size(); }
        else if (s === "auto") { var l = G.AMPage.look(img), n = G.AMPage.quad(img, l.L, l.k); if (n) q = n.map(function (p) { return [p[0] / img.width, p[1] / img.height]; }); else el.querySelector("p").textContent = "لم تظهر أطراف الورقة. اسحب الزوايا بإصبعك."; draw(); }
        else if (s.slice(0, 2) === "m:") { e.m = s.slice(2); shell(); } };
      document.addEventListener("keydown", esc); G.addEventListener("resize", size); shell();
    }); });
  }
  G.AMScan = { open: open };
})(self);
