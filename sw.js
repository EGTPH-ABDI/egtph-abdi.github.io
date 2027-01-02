// EGTPH — عمل دون إنترنت وبشبكة ضعيفة.
// - الصفحات وملفات البرامج: الشبكة أولاً، لكن بمهلة قصيرة؛ إن تأخرت الشبكة تُعرض النسخة المحفوظة فوراً
//   (ثم تُحدَّث النسخة في الخلفية) — حتى لا تبقى الشاشة سوداء مع LTE ضعيف.
// - مكتبات Firebase والخطوط (ثابتة برقم إصدار): من النسخة المحفوظة مباشرة.
// - لا يحفظ بيانات Firebase (تبقى مزامنتها كما هي).
var CACHE = "egtph-v126";
var CORE = ["/apps.html", "/egtph-auth.js", "/egtph-password.js", "/egtph-package.js", "/egtph-company.js", "/egtph-lock.js", "/egtph-markaz-docs.js", "/egtph-markaz.js", "/egtph-taqs.js", "/egtph-clean.js", "/manifest.webmanifest", "/icons/icon-180.png", "/icons/map-lines.svg", "/icons/fleet.webp"];
var EXTERNAL = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|www\.gstatic\.com\/firebasejs\/|cdnjs\.cloudflare\.com\/ajax\/libs\/|cdn\.jsdelivr\.net\/npm\/|unpkg\.com\/)/;
var HEAVY = { test: function (u) { return !/\/vendor\/epanet\//.test(u) && /onnxruntime|ppocr|tesseract|traineddata|\.onnx|\.wasm/i.test(u); } }; // محرك EPANET صغير (265 ك.ب) فيُحفظ // نماذج قراءة النصوص: كبيرة جداً، تبقى من الإنترنت
// كل البرامج تُحمَّل مسبقاً على الهاتف لتُفتح دون إنترنت حتى لو لم تُفتح من قبل
var WARM = ["/gestion/", "/facture/", "/caution/", "/commande/", "/egtph-rh/", "/lapayeparmois/", "/Semaine/", "/parc_document/", "/parc_document/memoire.html", "/dossier/", "/vendor/pdf-lib.min.js", "/vendor/pdfjs/pdf.min.js", "/vendor/pdfjs/pdf.worker.min.js",
  "/vendor/fonts/amiri-arabic-400-normal.woff2", "/vendor/fonts/amiri-arabic-700-normal.woff2", "/vendor/fonts/crimson-text-latin-400-normal.woff2", "/vendor/fonts/crimson-text-latin-600-normal.woff2", "/vendor/fonts/crimson-text-latin-400-italic.woff2", "/service/",
  "/egtph-scan.js", "/egtph-latest.js", "/dossier/cert.js", "/dossier/kind.js", "/egtph-doc.js", "/parc_document/egtph-inbox.js", "/egtph-rh/egtph-rh-docs.js", "/egtph-rh/egtph-rh-talab.js", "/egtph-ocr.js", "/egtph-ai.js", "/egtph-assistant.js", "/egtph-facts.js", "/egtph-savoir.js", "/egtph-mostashar.js", "/compta/", "/qanun/", "/vendor/jspdf.umd.min.js", "/vendor/html2canvas.min.js",
  "/vendor/xlsx-0.20.3.full.min.js", "/amana/", "/amana/rules.js", "/amana/docx.js", "/amana/store.js", "/amana/page.js", "/amana/scan.js", "/amana/stamp.js", "/amana/stamp.bin", "/amana/intake.js", "/amana/company.js", "/amana/view.js", "/amana/pdf.js", "/vendor/docx-preview-0.3.min.js", "/amana/app.js", "/amana/work.js", "/amana/auto.js", "/amana/worker.js", "/amana/reader.js", "/amana/net.bin", "/amana/tpl/ar-0.docx", "/amana/tpl/ar-1.docx", "/amana/tpl/ar-2.docx", "/amana/tpl/fr-0.docx", "/amana/tpl/fr-1.docx", "/amana/tpl/fr-2.docx", "/amana/tpl/fr-2c.docx", "/vendor/fflate-0.8.2.min.js",
  "/calcul/", "/calcul/calc.css", "/calcul/ba.js", "/calcul/tarjama.js", "/calcul/acier.js", "/calcul/chantier.js", "/calcul/tech-core.js", "/calcul/comprends.js", "/calcul/figures.js", "/calcul/fig/auto.webp", "/calcul/fig/aval.webp", "/calcul/fig/belier.webp", "/calcul/fig/blind.webp", "/calcul/fig/canal.webp", "/calcul/fig/cerce.webp", "/calcul/fig/chute.webp", "/calcul/fig/conv.webp", "/calcul/fig/decant.webp", "/calcul/fig/dn.webp", "/calcul/fig/ecoul.webp", "/calcul/fig/ep.webp", "/calcul/fig/essai.webp", "/calcul/fig/eu.webp", "/calcul/fig/faible.webp", "/calcul/fig/fe.webp", "/calcul/fig/flott.webp", "/calcul/fig/foison.webp", "/calcul/fig/forte.webp", "/calcul/fig/limp.webp", "/calcul/fig/mire.webp", "/calcul/fig/mur.webp", "/calcul/fig/net.webp", "/calcul/fig/niv.webp", "/calcul/fig/npsh.webp", "/calcul/fig/pente.webp", "/calcul/fig/pompe.webp", "/calcul/fig/prf.webp", "/calcul/fig/profil.webp", "/calcul/fig/resv.webp", "/calcul/fig/toupie.webp", "/calcul/fig/tranchee.webp", "/calcul/tech-ui.js", "/calcul/dxf.js", "/calcul/smart.js", "/calcul/nav.js", "/vendor/three-0.128.min.js", "/vendor/epanet/engine.mjs", "/vendor/epanet/EpanetEngine.wasm", "/vendor/JsBarcode.all.min.js", "/vendor/html2pdf.bundle.min.js", "/vendor/tesseract-5.1.1.min.js",
  "/vendor/firebase/firebase-app-compat.js", "/vendor/firebase/firebase-auth-compat.js", "/vendor/firebase/firebase-database-compat.js",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"];
var NAV_WAIT = 3500, FILE_WAIT = 5000;

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).catch(function () {}));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    // تُنقل النسخ المحفوظة من الإصدار السابق قبل حذفه، فلا يضيع العمل دون إنترنت
    var old = ks.filter(function (k) { return k !== CACHE; });
    return caches.open(CACHE).then(function (nc) {
      return Promise.all(old.map(function (k) {
        return caches.open(k).then(function (oc) {
          return oc.keys().then(function (reqs) {
            return Promise.all(reqs.map(function (q) {
              return nc.match(q).then(function (has) { return has || oc.match(q).then(function (r) { return r && nc.put(q, r); }); });
            }));
          });
        }).then(function () { return caches.delete(k); });
      }));
    });
  }).then(function () {
    // تنظيف: نسخ البرامج القديمة المحفوظة بـ ?v=… (كانت تتراكم مع كل فتح وتملأ ذاكرة الهاتف)
    return caches.open(CACHE).then(function (c) { return c.keys().then(function (reqs) {
      return Promise.all(reqs.filter(function (q) { var x = new URL(q.url); return x.origin === self.location.origin && x.searchParams.has("v"); }).map(function (q) { return c.delete(q); }));
    }); });
  }).catch(function () {}).then(function () { return self.clients.claim(); }));
});

// Safari يرفض صفحة جاءت بعد تحويل (redirect) من الـ service worker: تُعاد كاستجابة نظيفة
function clean(res) {
  if (!res || !res.redirected) return Promise.resolve(res);
  return res.blob().then(function (b) { return new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers }); });
}
function store(r, res) {
  if (res && (res.ok || res.type === "opaque")) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, copy); }).catch(function () {}); }
  return res;
}

self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = new URL(r.url);
  var same = u.origin === self.location.origin;
  if (!same && (!EXTERNAL.test(r.url) || HEAVY.test(r.url))) return; // Firebase (البيانات)، دخول Google، نماذج OCR: بدون تدخل

  // مكتبات ثابتة: المحفوظ أولاً
  if (!same) {
    e.respondWith(caches.match(r).then(function (m) {
      return m || fetch(r).then(function (res) { return store(r, res); });
    }));
    return;
  }

  var nav = r.mode === "navigate";
  // البرامج: اللوحة تضيف ?v=… لكل فتح؛ تُحذف هنا فيُحفظ البرنامج مرة واحدة، ويُطلب من الموقع «هل تغيّر؟» فقط
  // (إن لم يتغيّر يعود الجواب فارغاً تقريباً بدل تنزيل الصفحة كاملة)
  if (nav && u.searchParams.has("v")) { u.searchParams.delete("v"); r = new Request(u.href, { credentials: "same-origin" }); }
  // لوحة التحكم: آخر نسخة من الموقع إن وصلت بسرعة، وإلا المحفوظة فوراً ثم يُبلَّغ بالتحديث
  // «/» هو الموقع الرسمي (index.html) ولا يُستبدل باللوحة؛ تطبيق الشاشة الرئيسية يُحوَّل إلى اللوحة من index.html نفسه
  if (nav && u.pathname === "/apps.html") {
    var key = "/apps.html";
    e.respondWith(caches.match(key).then(function (m) {
      var oldText = m ? m.clone().text() : Promise.resolve(null); // تُقرأ قبل تسليم النسخة للصفحة
      var fresh = false; // هل سُلّمت للصفحة النسخة الجديدة مباشرة؟
      var net = fetch(new Request(self.location.origin + key, { cache: "no-store", credentials: "same-origin" })).then(clean).then(function (res) {
        if (!res || !res.ok) return res;
        var a = res.clone();
        return Promise.all([a.text(), oldText]).then(function (x) {
          if (x[0] === x[1]) return res;
          return caches.open(CACHE).then(function (c) { return c.put(key, res.clone()); }).then(function () {
            if (m) setTimeout(function () { if (fresh) return; self.clients.matchAll({ type: "window" }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ type: "egtph-new-version", path: key }); }); }); }, 2000); // بعد جاهزية الصفحة
            return res;
          });
        });
      });
      // آخر نسخة أولاً إن وصلت خلال 1.5 ثانية (حتى تصل الإصلاحات فوراً)، وإلا النسخة المحفوظة
      if (m) { e.waitUntil(net.then(function () { return new Promise(function (ok) { setTimeout(ok, 2500); }); }).catch(function () {}));
        return new Promise(function (resolve) { var done = false; function give(x) { if (!done) { done = true; resolve(x); } }
          var tm = setTimeout(function () { give(m); }, 1500);
          net.then(function (res) { clearTimeout(tm); if (!done && res && res.ok) fresh = true; give(res && res.ok ? res : m); }, function () { clearTimeout(tm); give(m); }); }); }
      return net.catch(function () { return Response.error(); });
    }));
    return;
  }
  // الصفحات: من الشبكة دون ذاكرة المتصفح، حتى تظهر آخر نسخة
  var req = nav ? new Request(r.url, { cache: "no-cache", credentials: "same-origin" }) : r;
  // الصفحة تُحفظ بعنوانها وحده (بلا ?embed=1…)، فلا تبقى منها نسختان إحداهما قديمة
  var id = nav ? u.origin + u.pathname : r;
  var net = fetch(req).then(clean).then(function (res) { return store(id, res); });
  var saved = function () {
    return caches.match(id).then(function (x) { return x || caches.match(r, { ignoreSearch: true }); }).then(function (m) {
      return m || (nav ? caches.match("/apps.html") : null);
    });
  };
  e.waitUntil(net.catch(function () {}));
  e.respondWith(new Promise(function (resolve) {
    var done = false;
    function give(x) { if (!done && x) { done = true; resolve(x); } }
    // شبكة بطيئة: النسخة المحفوظة بعد المهلة
    var timer = setTimeout(function () { saved().then(give); }, nav ? NAV_WAIT : FILE_WAIT);
    net.then(function (res) { clearTimeout(timer); give(res); }).catch(function () {
      clearTimeout(timer);
      saved().then(function (m) { give(m || Response.error()); });
    });
    // لا نسخة محفوظة بعد المهلة: ننتظر الشبكة مهما طالت
  }));
});

// إشعارات الهاتف: الضغط على الإشعار يفتح اللوحة (أو البرنامج المعني)
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var app = e.notification.data && e.notification.data.app;
  var url = "/apps.html" + (app ? "?open=" + encodeURIComponent(app) : "");
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if (/\/apps\.html/.test(cs[i].url) && cs[i].focus) { return cs[i].focus(); } }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
// جاهز لإشعارات تُرسل من خادم مستقبلاً (Web Push)
self.addEventListener("push", function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "EGTPH", { body: d.body || "", icon: "/icons/icon-192.png", badge: "/icons/icon-192.png", tag: d.tag || "egtph", data: { app: d.app || "" } }));
});

// تحميل مسبق لكل البرامج (تطلبه اللوحة مرة في اليوم): ما ليس محفوظاً فقط، واحداً بعد الآخر
self.addEventListener("message", function (e) {
  if (!e.data || e.data.type !== "egtph-warm") return;
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return WARM.reduce(function (p, url) {
      return p.then(function () {
        var full = /^https?:/.test(url) ? url : self.location.origin + url;
        return c.match(full, { ignoreSearch: true }).then(function (m) {
          if (m) return;
          var same = full.indexOf(self.location.origin) === 0;
          return fetch(same ? new Request(full, { credentials: "same-origin" }) : new Request(full, { mode: "no-cors" })).then(clean).then(function (res) {
            if (res && (res.ok || res.type === "opaque")) return c.put(full, res);
          }).catch(function () {});
        });
      });
    }, Promise.resolve());
  }));
});
