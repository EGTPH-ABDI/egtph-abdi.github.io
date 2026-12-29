/* مركز المراقبة تحت البرامج في اللوحة: أي برنامج يعمل، ماذا يحدث، كم مرة دخلت اليوم، والمحاولات المرفوضة.
   لا رقم وهمي: كل عدد من سجل النشاط (egtph-apps/_log) أو من فحص مباشر الآن. ما لا يُعرف يُكتب «لم يُفحص».
   من معطيات البرامج لا يقرأ إلا أسماء الوثائق وتواريخها (egtph-markaz-docs.js). فحص الحماية = طلب بلا دخول، والجواب السليم هو الرفض (401).
   الترتيب (29/12/2026): أولاً «هل كل شيء سليم أو ماذا يحتاجك»، ثم البرامج الأربعة، ثم المشهد والتفاصيل. */
/* حركة البرامج: كل طلب إلى Firebase من اللوحة ومن البرنامج المفتوح داخلها. مراقبة فقط: لا يغيّر طلباً ولا يقرأ محتواه. */
window.egtphFlow = (function () {
  "use strict";
  var F = [], T = {}, KEY = "egtph_flow", seq = 0, cb = null, day = new Date().toDateString(), tm = 0;
  try { var s0 = JSON.parse(localStorage.getItem(KEY)); if (s0 && s0.day === day) T = s0.T || {}; } catch (e) {}
  function of(a) { return T[a] || (T[a] = { u: 0, d: 0, e: 0, ub: 0, lu: 0, ld: 0, le: 0, lk: 0 }); }
  function tell() { if (tm) return; tm = setTimeout(function () { tm = 0; try { localStorage.setItem(KEY, JSON.stringify({ day: day, T: T })); } catch (e) {} if (cb) try { cb(); } catch (e) {} }, 400); }
  /* المسار داخل القاعدة: أول ثلاث درجات بلا معرّفات طويلة ولا ما بعد «?» */
  function pth(u) { var s = String(u || "").replace(/^[a-z]+:\/\/[^\/]+/i, "").split("?")[0].replace(/\.json$/, ""); try { s = decodeURIComponent(s); } catch (e) {} return s.split("/").filter(function (x) { return x && !/^[\w-]{18,}$/.test(x); }).slice(0, 3).join("/").slice(0, 60) || "/"; }
  function begin(a, d, n, p) { var nd = new Date().toDateString(); if (nd !== day) { day = nd; T = {}; } var f = { id: ++seq, a: a, d: d, at: Date.now(), n: n || 0, p: p || "", ok: null }; F.push(f); if (F.length > 120) F.shift(); tell(); return f; }
  function end(f, ok) { if (!f || f.ok !== null) return; f.ok = !!ok; f.end = Date.now(); var x = of(f.a); if (!ok) { x.e++; x.le = f.end; } else if (f.d === "up") { x.u++; x.lu = f.end; x.ub += f.n; x.pu = f.p; } else if (f.d === "down") { x.d++; x.ld = f.end; x.pd = f.p; } else x.lk = f.end; tell(); }
  function dir(m, u) { return m !== "GET" ? "up" : /\/(syncedAt|updatedAt|rev|version)\.json/.test(u) ? "look" : "down"; }
  function install(win, name) {
    if (!win || win.__egtphFlow) return; win.__egtphFlow = true;
    var f0 = win.fetch; if (f0) win.fetch = function (i, o) {
      var u = typeof i === "string" ? i : (i && (i.url || i.href)) || "", f = null, p;
      try { if (/firebasedatabase\.app\//.test(u) && !/shallow=true/.test(u)) f = begin(name, dir(String((o && o.method) || (i && i.method) || "GET").toUpperCase(), u), o && typeof o.body === "string" ? o.body.length : 0, pth(u)); } catch (e) {}
      p = f0.apply(win, arguments); if (f) p.then(function (r) { end(f, r.ok || r.status === 304 || r.status === 412); }, function () { end(f, false); }); return p;
    };
    var W0 = win.WebSocket && win.WebSocket.prototype; if (!W0) return; var s1 = W0.send;
    W0.send = function (x) {
      try { if (typeof x === "string" && /firebasedatabase\.app/.test(this.url)) {
        var me = this, q = me.__eg; if (!q) { q = me.__eg = {}; me.addEventListener("message", function (e) { try { got(q, e.data, name); } catch (z) {} }); me.addEventListener("close", function () { Object.keys(q).forEach(function (k) { end(q[k], false); delete q[k]; }); }); }
        var h = x.slice(0, 400), a = /"a":"([a-z]+)"/.exec(h), r = /"r":(\d+)/.exec(h), pt = /"p":"([^"]*)"/.exec(h);
        if (a && r && /^(p|m|q|g)$/.test(a[1])) q[r[1]] = begin(pt && /^\/?(egtph-apps\/)?_amana/.test(pt[1]) ? "amana" : name, a[1] === "p" || a[1] === "m" ? "up" : "down", a[1] === "p" || a[1] === "m" ? x.length : 0, pth(pt && pt[1]));
      } } catch (e) {}
      return s1.apply(this, arguments);
    };
  }
  function got(q, x, name) {
    if (typeof x !== "string") return; var h = x.slice(0, 400), r = /^\{"t":"d","d":\{"r":(\d+),/.exec(h), a = /^\{"t":"d","d":\{"(?:a":"(d|m)"|b":)/.exec(h);
    if (r && q[r[1]]) { end(q[r[1]], /"s":"ok"/.test(h)); delete q[r[1]]; }
    else if (a && !r) { var pt = /"p":"([^"]*)"/.exec(h); if (!Object.keys(q).some(function (k) { return q[k].d === "down"; })) end(begin(pt && /^\/?(egtph-apps\/)?_amana/.test(pt[1]) ? "amana" : name, "down", x.length, pth(pt && pt[1])), true); }
  }
  install(window, "_hub");
  return { install: install, list: function () { return F; }, tot: function () { return T; }, on: function (f) { cb = f; }, begin: begin, end: end };
})();

/* تشغّله اللوحة: egtphMarkaz(K)، وK فيه ما يحتاجه من اللوحة فقط (قراءة حيّة). */
window.egtphMarkaz = function (K) {
  "use strict";
  var ids = K.ids, BUILTIN = K.BUILTIN, app = K.app, appLabel = K.appLabel, t = K.t, esc = K.esc, rdb = K.rdb, SSO_APPS = K.SSO_APPS, logActivity = K.logActivity, receiveAlerts = K.receiveAlerts, openApplication = K.openApplication;
  var sec = document.getElementById("markazSection"); if (!sec) return;
  var Q = "egtph_refused_q", EL = "egtph_enter_local", DV = "egtph_device_id", DAY = 864e5, WORKER = "https://egtph-mostashar.egtph.workers.dev/ai";
  var g = function (i) { return document.getElementById(i); }, R = [], W = {}, D = {}, AI = null, at = 0, busy = false, sel = null, RC = null, SV = null, svAt = 0, svBad = false, beatAt = 0, logOk = null, ref = null, entered = 0, seen = null, beams = [];
  var DC = window.egtphDocs ? egtphDocs({ t: t, token: function (i) { var a = SSO_APPS.filter(function (x) { return x.id === i; })[0]; return a && K.tokOf ? K.tokOf(a) : Promise.resolve(null); } }) : null, CK = null, ckBusy = false, JR = {}, dcAll = false, near1 = false;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, still = false;
  function pad(n) { return ("0" + n).slice(-2); }
  function hm(x) { var d = new Date(x); return pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function when(x) { var d = new Date(x); return x >= day0() ? hm(x) : pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + " " + hm(x); }
  function day0() { return new Date().setHours(0, 0, 0, 0); }
  function rd(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function dev() { var v = rd(DV, ""); if (!/^[a-z0-9]{6}$/.test(v)) { v = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(6)), function (b) { return (b % 36).toString(36); }).join(""); wr(DV, v); } return v; }
  function list() { return ids().filter(function (i) { return BUILTIN[i]; }); }
  function folder(i) { return String((app(i) || {}).href || "").split("/")[0]; }
  function pend(i) { var n = 0; Object.keys(K.net).forEach(function (k) { if (k === i || k === folder(i)) n += Number(K.net[k]) || 0; }); return n; }
  function owner() { return !!K.user && K.user.uid === K.owner; }

  /* السجل: enter:<جهاز> دخول إلى اللوحة، refused:<وقت>:<أين> محاولة رُفضت، وغيرهما فتح برنامج */
  function parse(r) {
    var a = String(r.app || ""), m;
    if ((m = /^enter:([a-z0-9]+)$/.exec(a))) return { k: "in", d: m[1], at: r.at, who: r.who, ua: r.ua };
    if ((m = /^refused:(\d+):(.*)$/.exec(a))) return { k: "no", at: Number(m[1]), w: m[2], ua: r.ua };
    return { k: "open", app: a, at: r.at, who: r.who, ua: r.ua };
  }
  function queue() { return rd(Q, []).map(function (x) { return { k: "no", at: x.at, w: x.w, ua: "" }; }); }
  /* الحارس (الخادم egtph-mostashar، المسار /sec): عنوان IP والمدينة والشبكة كما يراها Cloudflare */
  var SEC = "https://egtph-mostashar.egtph.workers.dev/sec";
  function post(op, b, tk) { return fetch(SEC + "?op=" + op, { method: "POST", keepalive: true, headers: tk ? { "Content-Type": "application/json", Authorization: "Bearer " + tk } : { "Content-Type": "application/json" }, body: JSON.stringify(b) }); }
  function beat() {
    if (K.viewer && K.user && !document.hidden && navigator.onLine !== false && Date.now() - beatAt > 2e4) { beatAt = Date.now(); K.user.getIdToken().then(function (tk) { return post("seen", { d: dev(), a: K.active || "" }, tk); }).catch(function () {}); return; } /* حساب العرض: حضور فقط */
    if (!owner() || K.viewer || document.hidden || navigator.onLine === false || Date.now() - beatAt < 2e4) return; beatAt = Date.now();
    K.tok().then(function (tk) { if (!tk) throw 0; return post("beat", { d: dev(), a: K.active || "", f: sumFlow() }, tk); }).then(function (x) { if (!x.ok) throw 0; return x.json(); }).then(function (d) { SV = d; svAt = Date.now(); svBad = false; paint(); warn(); }).catch(function () { svBad = true; paint(); });
  }
  function sumT(k) { var T = FL ? FL.tot() : {}; return Object.keys(T).reduce(function (a, i) { return a + (T[i][k] || 0); }, 0); }
  function live() { return SV && Date.now() - svAt < 2e5 ? SV.live : null; }
  function mine(ip) { return !!SV && SV.ins.concat(SV.live).some(function (x) { return x.ip === ip; }); }
  function land0(cc) { if (!cc) return ""; try { return new Intl.DisplayNames([K.lang === "fr" ? "fr" : "ar"], { type: "region" }).of(cc); } catch (e) { return cc; } }
  function place(x) { return [x.city, land0(x.cc)].filter(Boolean).join(K.lang === "fr" ? ", " : "، ") || t("مكان غير معروف", "Lieu inconnu"); }
  /* التحليل: قواعد ثابتة تُكتب مع سببها، لا تخمين */
  function risk(x) {
    if (mine(x.ip)) return ["ok", t("نفس عنوان أجهزتك: أنت أو من معك على نفس الشبكة غالباً", "Même adresse que vos appareils : probablement vous")];
    if (maybe(x)) return ["bad", t("قريب من وقت فحصنا الأسبوعي ولا يطابقه: غير مؤكد، فيُحسب محاولة", "Proche de notre test sans lui correspondre : non confirmé, compté comme tentative")];
    if (/amazon|aws|google cloud|google llc|digitalocean|ovh|hetzner|microsoft|azure|linode|vultr|contabo|alibaba|tencent|m247|leaseweb|hosting|datacamp|oracle|server/i.test(x.isp || "")) return ["bad", t("من مركز خوادم لا من هاتف: برنامج آلي غالباً", "Depuis un centre de serveurs : robot probable")];
    if (x.cc && x.cc !== "DZ") return [x.k === "gate" ? "warn" : "bad", t("من خارج الجزائر", "Hors d’Algérie")];
    if (x.k !== "gate" && x.n >= 3) return ["bad", t("محاولات متكررة من عنوان لا نعرفه", "Tentatives répétées, adresse inconnue")];
    return ["warn", t("عنوان لم يدخل منه أحد من قبل", "Adresse jamais utilisée")];
  }
  /* فحصنا الأسبوعي يهاجم خادمنا من خوادم GitHub (Microsoft)، ومهاجم حقيقي يستطيع استئجار خادم هناك. فلا يُعرف من الشبكة وحدها، بل بكل هذا معاً:
     داخل دقائق تشغيله الحقيقي من قائمة GitHub، وبنفس عدد طلبات attack.mjs (نحو 120 إلى /ai)، ومن عنوان واحد لم يجرّب كلمة سر. عنوانان يطابقان نفس التشغيل ← لا يُؤكَّد أحدهما.
     المؤكد يبقى ظاهراً بعنوانه، وكل ما عداه محاولة تُحسب ويُنبَّه إليها */
  var CLOUD = /microsoft|azure|github/i, OW = { sv: 0, ck: 0, L: [] };
  function during(x, r, m) { return x.at >= r.at - m && x.last <= r.up + m; }
  function ourRows() {
    if (OW.sv === SV && OW.ck === CK) return OW.L; var T = SV ? SV.tries : [], o = [];
    ((CK && CK.attack) || []).forEach(function (r) {
      var ip = T.filter(function (x) { return x.k === "server" && x.w === "ai" && CLOUD.test(x.isp || "") && during(x, r, 6e4) && x.n >= 100 && x.n <= 125; }).map(function (x) { return x.ip; }); if (ip.length !== 1) return;
      var A = T.filter(function (x) { return x.ip === ip[0]; }); if (A.some(function (x) { return (x.k !== "server" && x.k !== "flood") || !during(x, r, 6e4) || (x.w !== "ai" && !(x.w === "diag" && x.n <= 2)); })) return; o = o.concat(A);
    }); OW = { sv: SV, ck: CK, L: o }; return o;
  }
  function ours(x) { return ourRows().indexOf(x) >= 0; }
  function maybe(x) { return (x.k === "server" || x.k === "flood") && CLOUD.test(x.isp || "") && !ours(x) && ((CK && CK.attack) || []).some(function (r) { return during(x, r, 24e5); }); }
  /* طلب من نفس مصدر فحصنا ولم نعرف بعد وقت آخر فحص: يُسأل GitHub أولاً، ثم يُحكم. إن لم يُجب يبقى التنبيه */
  function hold(x) { if ((x.k !== "server" && x.k !== "flood") || !CLOUD.test(x.isp || "")) return false; if (!ckBusy && !(CK && CK.ko) && (!CK || (x.last > CK.at && Date.now() - CK.at > 6e5))) security(true); return ckBusy; }
  function tries() { return SV ? SV.tries.filter(function (x) { return !(mine(x.ip) && x.k !== "refused") && !ours(x); }) : []; }
  /* بلد لم يُدخل منه من قبل (المدينة تقريبية وتتغير وحدها، فلا يُنبَّه عليها). يلزم دخول سابق في يوم آخر للمقارنة */
  function newLand() { if (!SV) return []; var z = day0(), I = SV.ins.filter(function (x) { return x.cc; }), old = I.filter(function (x) { return x.at < z; }).map(function (x) { return x.cc; }); return !old.length ? [] : I.filter(function (x, i) { return x.last >= z && old.indexOf(x.cc) < 0 && I.map(function (y) { return y.cc; }).indexOf(x.cc) === i; }); }
  function fromSV() { var o = []; tries().forEach(function (x) { for (var i = 0; i < Math.min(30, x.k === "gate" ? 1 : x.n); i++) o.push({ k: x.k === "gate" ? "gate" : "no", srv: x.k === "server" || x.k === "flood", at: x.last - i * 1000, w: x.w, sv: x }); }); return o; }
  function rows() {
    if (RC) return RC; var N = fromSV(), log = R.concat(queue(), rd(EL, []).map(function (x) { return { k: "in", d: dev(), at: x, who: K.viewer ? "viewer" : "owner", ua: "" }; })).filter(function (x) { return x.at && !(x.k === "no" && SV && SV.tries.some(function (y) { return y.k === "refused" && x.at > y.at - 6e4 && x.at < y.last + 6e4; })); });
    return (RC = log.concat(N, docRows()).sort(function (a, b) { return b.at - a.at; }));
  }
  function docRows() { var z = Date.now() - 14 * DAY; return DC ? DC.S.ev.filter(function (e) { return e.at > z && e.at < Date.now() + 6e4; }).slice(0, 40).map(function (e) { return { k: "doc", app: e.app, at: e.at, e: e }; }) : []; }
  function net(x) { if (x.sv) return x.sv; if (x.k !== "in" || !SV) return null; return SV.ins.filter(function (y) { return y.w === x.d && Math.abs(y.at - x.at) < 6e5; })[0] || null; }
  function today(k) { var z = day0(); return rows().filter(function (x) { return x.k === k && x.at >= z; }); }
  function opens(i) { return today("open").filter(function (x) { return x.app === i; }); }
  function newDevices() { /* جهاز ظهر اليوم أول مرة، بعد أن سُجّل جهاز آخر في يوم سابق */
    var z = day0(), first = {}; R.forEach(function (x) { if (x.k === "in") first[x.d] = Math.min(first[x.d] || Infinity, x.at); });
    var ks = Object.keys(first); if (!ks.some(function (d) { return first[d] < z; })) return [];
    return ks.filter(function (d) { return first[d] >= z; });
  }
  window.egtphLogName = function (a) { var x = parse({ app: a, at: 1 }); return x.k === "in" ? t("دخول إلى اللوحة", "Entrée au tableau") : x.k === "no" ? t("محاولة دخول مرفوضة", "Connexion refusée") : null; };

  /* محاولة مرفوضة على هذا الجهاز: تُحفظ هنا، وتُرسل إلى السجل بعد أول دخول صحيح */
  window.egtphRefused = function (where) { var q = rd(Q, []); q.push({ at: Date.now(), w: String(where || "").replace(/[^\w-]/g, "").slice(0, 20) }); wr(Q, q.slice(-40)); try { post("knock", { k: "refused", w: where }).catch(function () {}); } catch (e) {} paint(); };
  function flush() { var q = rd(Q, []); if (!q.length || !K.user) return; wr(Q, []); q.forEach(function (x) { send("refused:" + x.at + ":" + x.w, function () { var z = rd(Q, []); z.push(x); wr(Q, z.slice(-40)); paint(); }); }); }
  /* إن رفضت القاعدة السطر أو انقطعت الشبكة: يبقى على هذا الجهاز ويُعدّ، ولا يُعرض صفر كاذب */
  function send(id, ko) { try { Promise.resolve(logActivity(id)).catch(ko); } catch (e) { ko(); } }
  function enter() {
    if (!K.user || document.hidden || g("lockGate").classList.contains("show") || Date.now() - entered < 6e4) return;
    entered = Date.now(); var n = entered; send("enter:" + dev(), function () { var z = rd(EL, []); z.push(n); wr(EL, z.slice(-60)); paint(); }); flush();
  }

  function probe(url, o) { var s = performance.now(), c = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (c) c.abort(); }, 9000); return fetch(url, Object.assign({ cache: "no-store", signal: c ? c.signal : undefined }, o)).then(function (r) { clearTimeout(tm); return { s: r.status, ms: Math.round(performance.now() - s) }; }, function () { clearTimeout(tm); return { s: 0, ms: 0 }; }); }
  function check() {
    if (busy || !owner() || navigator.onLine === false) return paint();
    busy = true; paint();
    var dbs = {}; SSO_APPS.forEach(function (a) { dbs[a.db] = 1; }); dbs[rdb("egtph-apps")] = 1;
    var jobs = list().map(function (i) { return probe(app(i).href, { method: "HEAD" }).then(function (r) { W[i] = r; }); });
    Object.keys(dbs).forEach(function (u) { jobs.push(probe(u + "/.json?shallow=true").then(function (r) { D[u] = r; })); });
    jobs.push(probe(WORKER, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then(function (r) { AI = r; }));
    Promise.all(jobs).then(function () { busy = false; at = Date.now(); paint(); warn(); });
  }
  function dbState() { var k = Object.keys(D), ok = 0, open = 0, no = 0; k.forEach(function (u) { var s = D[u].s; if (s === 401 || s === 403) ok++; else if (s >= 200 && s < 300) open++; else no++; }); return { n: k.length, ok: ok, open: open, no: no }; }
  function stateOf(i) { if (pend(i)) return "wait"; if (!W[i]) return "none"; return W[i].s >= 200 && W[i].s < 400 ? "ok" : "bad"; }

  /* التعامل مع الخطر: تنبيه عاجل في اللوحة وعلى الهاتف، مرة واحدة في اليوم لكل نوع */
  function warn() {
    if (!owner()) return; var d = new Date(), k = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()), S = dbState(), n = today("no").length, nd = newDevices().length;
    function put(id, title, message, sev) { id = "sec_" + id + "_" + k; if (K.state.alerts[id] || K.state.alertTombstones[id]) return; receiveAlerts({ id: id, source: "مركز المراقبة", app: "", severity: sev, title: title, message: message }); }
    if (S.open) put("open", "قاعدة بيانات تُقرأ بلا دخول", "أخبر Claude فوراً. عدد القواعد: " + S.open, "critical");
    if (AI && AI.s >= 200 && AI.s < 300) put("ai", "خادم الذكاء قبل طلباً بلا دخول", "أخبر Claude.", "critical");
    if (n >= 3) put("refused", "محاولات دخول مرفوضة اليوم", "رُفضت " + n + " محاولات بكلمة سر خاطئة. إن لم تكن أنت: غيّر كلمة السر من قائمة ⋮.", "critical");
    tries().forEach(function (x) { if (x.k !== "gate" && x.last >= day0() && risk(x)[0] === "bad" && !hold(x)) put("ip_" + hash(x.ip).toString(36).slice(2, 8), "محاولة من عنوان غريب", x.ip + "، " + place(x) + (x.isp ? "، " + x.isp : "") + ". " + risk(x)[1] + ". رُفضت.", "critical"); });
    newLand().forEach(function (x) { put("land_" + x.cc.toLowerCase(), "دخول من بلد جديد: " + land0(x.cc), "دخل اليوم جهاز بكلمة سرك من " + place(x) + ". إن كنت مسافراً فهذا أنت. إن لم تكن: غيّر كلمة السر من قائمة ⋮.", "critical"); });
    if (nd) put("device", "دخول من جهاز جديد", "دخل اليوم جهاز لم يُسجّل من قبل. إن لم يكن لك: غيّر كلمة السر من قائمة ⋮.", "critical");
  }

  function verdict() {
    var S = dbState(), L = list(), bad = L.filter(function (i) { return stateOf(i) === "bad"; }), n = today("no").length, nd = newDevices().length, w = L.filter(pend).length;
    if (navigator.onLine === false) return ["off", t("بلا إنترنت، المراقبة متوقفة", "Hors connexion, surveillance en pause")];
    if (S.open || (AI && AI.s >= 200 && AI.s < 300)) return ["bad", t("خطر: باب مفتوح بلا كلمة سر", "Danger : accès ouvert sans mot de passe")];
    var nk = needs(), n1 = nk.filter(function (x) { return x.c === "bad"; })[0]; if (nk.length && at) return ["warn", n1 ? n1.a : t("أمور تحتاجك الآن: ", "À voir maintenant : ") + nk.length];
    if (nd) return ["warn", t("دخول من جهاز جديد اليوم", "Nouvel appareil aujourd’hui")];
    if (newLand().length) return ["warn", t("دخول من بلد جديد اليوم: ", "Nouveau pays aujourd’hui : ") + land0(newLand()[0].cc)];
    var sx = tries().filter(function (x) { return x.k !== "gate" && x.last >= day0() && risk(x)[0] === "bad"; })[0]; if (sx) return ["warn", t("محاولة من عنوان غريب رُفضت: ", "Tentative refusée depuis : ") + "\u2066" + sx.ip + "\u2069"];
    if (n) return ["warn", t("محاولات اليوم، رُفضت كلها: ", "Connexions toutes refusées aujourd’hui : ") + n];
    if (!at) return ["off", busy ? t("يفحص الآن", "Contrôle en cours") : t("لم يُفحص بعد", "Pas encore contrôlé")];
    if (bad.length || S.no) return ["warn", bad.length ? t("لم يُجب: ", "Sans réponse : ") + bad.map(appLabel).join("، ") : t("قواعد لم تُجب: ", "Bases sans réponse : ") + S.no];
    if (w) return ["warn", t("معطيات لم تُرسل بعد", "Données non encore envoyées")];
    return ["ok", t("كل البرامج تعمل، ولا هجوم مسجّل", "Tout fonctionne, aucune attaque enregistrée")];
  }
  function line(x) {
    var who = x.who === "viewer" ? t("حساب العرض", "Lecture") : t("المسير", "Gérant");
    if (x.k === "gate") return [risk(x.sv)[0], t("فُتحت صفحة الدخول", "Page de connexion ouverte"), x.sv.ip + " · " + place(x.sv)];
    if (x.srv) return ["bad", t("طلب إلى الخادم رُفض", "Requête serveur refusée"), x.sv.ip + " · " + place(x.sv)];
    if (x.k === "no" && x.sv) return ["bad", t("محاولة دخول رُفضت", "Connexion refusée"), x.sv.ip + " · " + place(x.sv)];
    if (x.k === "no") return ["bad", t("محاولة دخول رُفضت", "Connexion refusée"), t("كلمة سر خاطئة، لم يدخل", "Mot de passe erroné, accès bloqué")];
    if (x.k === "doc") return ["doc", x.e.name, appLabel(x.app) + (srcOf(x.e) ? t("، ", ", ") + srcOf(x.e) : "")];
    if (x.k === "in") return [newDevices().indexOf(x.d) >= 0 ? "warn" : "ok", t("دخول إلى اللوحة", "Entrée au tableau"), who + (x.ua ? " · " + x.ua : "")];
    return ["go", t("فُتح ", "Ouvert : ") + (app(x.app) ? appLabel(x.app) : x.app), who + (x.ua ? " · " + x.ua : "")];
  }
  function li(c, a, b, e) { return '<li><i class="' + c + '"></i><span><b>' + esc(a) + "</b><small>" + esc(b) + '</small></span><time dir="ltr">' + esc(e) + "</time></li>"; }
  function paint() {
    RC = null;
    var show = owner() && !K.viewer; sec.hidden = !show; if (!show) return; top3();
    var v = verdict(), S = dbState(), L = list(), T = rows().filter(function (x) { return x.k !== "doc"; }).slice(0, 6), run = L.filter(function (i) { return stateOf(i) === "ok" || (W[i] && W[i].s >= 200 && W[i].s < 400); }).length, ins = g("inspLine"), id = g("inspDot");
    g("mkT").textContent = t("مركز المراقبة", "Centre de surveillance"); g("mkV").className = "mk-v " + v[0]; g("mkV").lastChild.textContent = v[1];
    g("mkGo").textContent = busy ? t("يفحص…", "Contrôle…") : t("افحص الآن", "Contrôler"); g("mkGo").disabled = busy;
    g("mkFull").textContent = full ? t("رجوع", "Retour") : t("ملء الشاشة", "Plein écran");
    g("mkStop").textContent = still ? t("حرّك", "Animer") : t("أوقف الحركة", "Figer"); g("mkStop").hidden = calm;
    var num = function (n, a, c) { return "<div><b" + (c ? ' class="' + c + '"' : "") + ">" + esc(n) + "</b><small>" + esc(a) + "</small></div>"; }, k = logOk === false ? "—" : null;
    num = function (n, a, q, c) { return "<div><b" + (c ? ' class="' + c + '"' : "") + ">" + esc(n) + "</b><small><em>" + esc(a) + "</em><u> · </u>" + esc(q) + "</small></div>"; };
    var IN = today("in").length, OP = today("open").length, NO = today("no").length;
    g("mkN").innerHTML = num(k || IN, t("اللوحة", "TABLEAU"), t("دخول اليوم", "entrées")) + num(k || OP, t("البرامج", "APPLIS"), t("فتح اليوم", "ouvertures")) + num(NO, t("الأمن", "SÉCURITÉ"), t("محاولة مرفوضة", "refus"), NO ? "bad" : "");
    g("mkQ").innerHTML = "<h4>△ " + esc(t("الحماية · اليوم", "PROTECTION · AUJOURD’HUI")) + "</h4>" + [[t("برامج تعمل", "Applis en marche"), at ? run + " / " + L.length : "—", ""], [t("قواعد مقفلة", "Bases verrouillées"), S.n ? S.ok + " / " + S.n : "—", ""], [t("محاولات مرفوضة", "Refus"), NO, NO ? "bad" : ""], [t("✓ مُنعت", "✓ Bloqués"), NO + " / " + NO, "good"], [t("متصل الآن", "Connectés"), live() ? live().length : "—", "liv"], [t("رفع ↑ وجلب ↓ اليوم", "Envois ↑ réceptions ↓"), "↑ " + sumT("u") + "  ↓ " + sumT("d"), "liv"], [t("نسخ محدَّثة", "Versions à jour"), fresh() ? fresh().join(" / ") : "—", "liv"]].map(function (y) { return '<div class="' + y[2] + '"><span>' + esc(y[0]) + '</span><b dir="ltr">' + esc(y[1]) + "</b></div>"; }).join("");
    if (sel) { var o = opens(sel), last = rows().filter(function (x) { return x.k === "open" && x.app === sel; })[0], c = stateOf(sel);
      g("mkS").hidden = false; g("mkS").className = "mk-s " + c;
      g("mkS").innerHTML = "<div><b>" + esc(appLabel(sel)) + "</b><small>" + esc(c === "ok" ? t("يعمل، أجاب في ", "Fonctionne, réponse en ") + W[sel].ms + " ms" : c === "wait" ? t("معطيات لم تُرسل بعد: ", "Non envoyées : ") + pend(sel) : c === "bad" ? t("لم يُجب", "Sans réponse") : t("لم يُفحص", "Non contrôlé")) + "<br>" + esc(t("فُتح اليوم: ", "Ouvert aujourd’hui : ") + o.length + (last ? t("، آخر مرة ", ", dernière fois ") + when(last.at) : "")) + '</small></div><button type="button" data-mk-open="' + esc(sel) + '">' + esc(t("افتح", "Ouvrir")) + "</button>";
    } else g("mkS").hidden = true;
    g("mkFT").textContent = t("ماذا يحدث", "Activité"); g("mkF").innerHTML = T.length ? T.map(function (x) { var y = line(x); return li(y[0], y[1], y[2], when(x.at)); }).join("") : "<li><span><small>" + esc(logOk === false ? t("تعذّرت قراءة سجل النشاط", "Journal illisible") : t("لا نشاط مسجّل بعد", "Aucune activité")) + "</small></span></li>";
    var LV = live(), TR = tries().slice(0, 8), who2 = function (x) { return [place(x), x.isp, x.dev].filter(Boolean).join(" · "); };
    var ipl = function (c, x, a, b, e) { return '<li><i class="' + c + '"></i><span><b class="mk-ip"><bdi dir="ltr">' + esc(x.ip) + "</bdi>" + (a ? " <em>" + esc(a) + "</em>" : "") + "</b><small>" + esc(who2(x)) + (b ? "<br>" + esc(b) : "") + '</small></span><time dir="ltr">' + esc(e) + "</time></li>"; }, none = function (x) { return "<li><span><small>" + esc(x) + "</small></span></li>"; };
    g("mkLT").textContent = t("متصل الآن", "Connectés maintenant") + (LV ? " (" + LV.length + ")" : "");
    g("mkLv").innerHTML = !LV ? none(svBad ? t("تعذّر الوصول إلى الحارس، يعيد وحده كل دقيقة", "Gardien injoignable, nouvel essai chaque minute") : t("يقرأ العناوين", "Lecture des adresses")) : LV.map(function (x) { return ipl("ok", x, x.d === SV.me ? t("هذا الجهاز", "cet appareil") : x.d.length > 6 ? t("حساب العرض", "compte lecture") : "", (x.app && app(x.app) ? t("يستعمل: ", "Utilise : ") + appLabel(x.app) : t("في لوحة البرامج", "Sur le tableau")), hm(x.since)); }).join("");
    g("mkTT").textContent = t("محاولات الاختراق", "Tentatives d’intrusion");
    g("mkTr").innerHTML = !SV ? none("—") : TR.length ? TR.map(function (x) { var q = risk(x); return ipl(q[0], x, (x.k === "gate" ? t("فتح الصفحة", "page ouverte") : x.k === "refused" ? t("كلمة سر خاطئة", "mot de passe erroné") : t("الخادم رفضه", "refusé par le serveur")) + (x.n > 1 ? " ×" + x.n : ""), q[1], when(x.last)); }).join("") : none(t("لا أحد منذ بدء الحارس في ", "Personne depuis le ") + when(SV.start));
    g("mkTr").innerHTML += !SV ? "" : (tries().length > 8 ? none(t("ومحاولات أقدم خلال 30 يوماً: ", "Plus anciennes sur 30 jours : ") + (tries().length - 8)) : "") + ownRow();
    var st0 = TR.filter(function (x) { return !mine(x.ip); }), wo = st0.filter(function (x) { return risk(x)[0] === "bad"; })[0] || st0[0], pl = LV ? LV.map(function (x) { return x.city; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }).join("، ") : "";
    g("mkA").hidden = !SV; if (SV) g("mkA").innerHTML = "<b>" + esc(t("الخلاصة", "Analyse")) + "</b> " + esc((LV ? t("أجهزة متصلة الآن: ", "Appareils connectés : ") + LV.length + (pl ? " (" + pl + ")" : "") + ". " : "")) + (wo ? esc(t("عناوين غريبة خلال 30 يوماً: ", "Adresses inconnues sur 30 jours : ") + st0.length + t("، أهمها ", ", dont ")) + '<bdi dir="ltr">' + esc(wo.ip) + "</bdi>" + esc(" (" + place(wo) + "): " + risk(wo)[1] + ". " + (wo.k === "refused" ? t("إن لم تعرفه فغيّر كلمة السر من قائمة ⋮.", "Si inconnu, changez le mot de passe (menu ⋮).") : t("لم يدخل.", "Aucun accès."))) : esc(t("لا عنوان غريب.", "Aucune adresse inconnue.")));
    var un = t("لم يُفحص", "Non contrôlé"), tm = at ? hm(at) : "—";
    g("mkPT").textContent = t("الفحوص الأمنية", "Contrôles de sécurité");
    g("mkP").innerHTML = li(!S.n ? "" : S.open ? "bad" : S.no ? "warn" : "ok", t("قواعد البيانات", "Bases de données"), !S.n ? un : S.open ? t("مفتوحة بلا كلمة سر: ", "Ouvertes : ") + S.open : t("مقفلة أمام من لا يملك كلمة السر: ", "Verrouillées : ") + S.ok + "/" + S.n, tm) +
      li(!AI ? "" : AI.s === 401 || AI.s === 429 ? "ok" : AI.s >= 200 && AI.s < 300 ? "bad" : "warn", t("خادم الذكاء", "Serveur IA"), !AI ? un : AI.s === 401 || AI.s === 429 ? t("يرفض من لم يدخل", "Refuse les inconnus") : AI.s >= 200 && AI.s < 300 ? t("قبل طلباً بلا دخول", "Accepte sans connexion") : t("لم يُجب", "Sans réponse"), tm) +
      li(!at ? "" : run === L.length ? "ok" : "warn", t("البرامج", "Applications"), at ? t("تعمل: ", "En marche : ") + run + "/" + L.length : un, tm) +
      checks() + (ins && ins.textContent !== "—" ? li(id.className === "bad" ? "bad" : id.className === "old" ? "warn" : "ok", t("مفتش الحسابات", "Inspecteur"), ins.textContent, "") : "");
    g("mkH").innerHTML = "<summary>" + esc(t("ما لا يراه هذا المركز", "Ce que ce centre ne voit pas")) + "</summary><ul>" + BLIND.map(function (x) { return "<li>" + esc(t(x[0], x[1])) + "</li>"; }).join("") + "</ul>";
    g("mkC").setAttribute("aria-label", v[1]); g("mkL").innerHTML = L.map(function (i) { return '<button type="button" data-mk="' + esc(i) + '" aria-pressed="' + (sel === i) + '"><i class="' + stateOf(i) + '"></i>' + esc(appLabel(i)) + "</button>"; }).join("");
    moves(); if (calm || still) draw();
  }

  /* ── الأعلى: ماذا يحتاجك، والبرامج الأربعة، ثم سطور الوثائق والفحوص ── */
  var BLIND = [["من يهاجم حساباتك في Google مباشرة دون أن يمرّ بصفحات برامجك. Google يرفضه ولا يصلنا خبره.", "Une attaque directe contre Google, sans passer par vos pages."],
    ["من يعرف كلمة سرك ويقرأ المعطيات دون أن يفتح اللوحة. لذلك غيّر كلمة السر عند أي شك.", "Quelqu’un qui connaît le mot de passe et lit les données sans ouvrir le tableau."],
    ["من يمسك هاتفك وهو مفتوح: يظهر كأنه أنت.", "Quelqu’un qui utilise votre téléphone déverrouillé."],
    ["حساباتك في Gmail وGitHub والبنك.", "Vos comptes Gmail, GitHub et bancaires."],
    ["واللوحة مغلقة: المحاولة تُسجَّل، لكن التنبيه يخرج عند فتح اللوحة. وعلى الهواتف الأخرى قد يتأخر ساعات.", "Tableau fermé : la tentative est notée, mais l’alerte part à l’ouverture."],
    ["المدينة تقريبية، والعناوين تُحذف بعد 30 يوماً.", "Ville approximative, adresses effacées après 30 jours."]];
  function dmy(x) { return String(x).split("-").reverse().join("/"); }
  function srcOf(e) { return e.src === "amana" && e.app !== "amana" ? t("من مكتب الأمانة", "depuis le Secrétariat") : e.src === "dossier" ? t("أُضيفت من ملف المؤسسة", "ajouté depuis le Dossier") : e.src === "self" ? t("أُضيفت فيه مباشرة", "ajouté sur place") : ""; }
  function errDocs() { return DC ? DC.APPS.filter(function (i) { return DC.S.err[i] || DC.S.err.all; }) : []; }
  /* كل سطر: اللون، العنوان، ما تفعله أنت، البرنامج الذي يُفتح */
  function needs() {
    var o = [], S = dbState(), D = DC ? DC.S : { need: [], wait: [] }, by = function (y) { return D.need.filter(function (x) { return x.y === y; }); }, nm = function (L) { return L.slice(0, 2).map(function (x) { return x.name; }).join(t("، ", ", ")) + (L.length > 2 ? " +" + (L.length - 2) : ""); };
    var add = function (c, a, b, app0) { o.push({ c: c, a: a, b: b, app: app0 || "" }); }, pw = t("إن لم تكن أنت، غيّر كلمة السر من قائمة\u00a0⋮.", "Si ce n’est pas vous, changez le mot de passe (menu ⋮).");
    if (S.open) add("bad", t("قاعدة بيانات مفتوحة بلا كلمة سر", "Base ouverte sans mot de passe"), t("أخبر Claude الآن.", "Prévenez Claude maintenant."));
    if (AI && AI.s >= 200 && AI.s < 300) add("bad", t("خادم الذكاء قبل طلباً بلا دخول", "Le serveur IA accepte sans connexion"), t("أخبر Claude الآن.", "Prévenez Claude maintenant."));
    if (newDevices().length) add("bad", t("دخول من جهاز جديد اليوم", "Nouvel appareil aujourd’hui"), pw);
    newLand().forEach(function (x) { add("bad", t("دخول من بلد جديد: ", "Nouveau pays : ") + land0(x.cc), t("إن كنت مسافراً فهذا أنت. ", "En voyage, c’est vous. ") + pw); });
    var bad = tries().filter(function (x) { return x.k === "refused" && !mine(x.ip) && Date.now() - x.last < DAY; }), n = bad.reduce(function (z, x) { return z + x.n; }, 0); if (n) add("warn", t("كلمة سر خاطئة من عنوان لا نعرفه: ", "Mot de passe erroné, adresse inconnue : ") + n, t("رُفضت ولم يدخل أحد. ", "Refusé. ") + pw);
    var v = by("veh"), f = by("fin"), lt = D.wait.filter(function (x) { return x.late; });
    if (v.length) add("warn", t("وثائق مركبات لم تُعرف مركبتها: ", "Véhicule à choisir : ") + v.length, nm(v) + t(". اختر المركبة في ملف المؤسسة.", ". À choisir dans le Dossier."), "dossier");
    if (f.length) add("warn", t("وثائق تاريخها لم يُقرأ: ", "Date non lue : ") + f.length, nm(f) + t(". اكتب التاريخ في ملف المؤسسة.", ". À saisir dans le Dossier."), "dossier");
    lt.slice(0, 3).forEach(function (x) { add("warn", x.y === "tel" ? t("وثائق في هذا الهاتف لم تُرسل: ", "Non envoyé depuis ce téléphone : ") + x.n : t("تحديث لم ينجح: ", "Mise à jour non aboutie : ") + x.name, t("ينتظر منذ ", "En attente depuis ") + when(x.since) + t(". افتح ", ". Ouvrez ") + appLabel(x.app) + ".", x.app); });
    ckList().filter(function (x) { return x[0] === "warn"; }).forEach(function (x) { add("warn", x[1], x[2]); });
    return o;
  }
  /* ما لم يُفحص بعد: لا يُكتب «سليم» قبل أن ينتهي كل فحص */
  function unread() {
    var o = []; if (!at) o.push(t("البرامج والقواعد", "applis et bases")); else if (dbState().no) o.push(t("قواعد لم تُجب", "bases sans réponse")); if (!live()) o.push(t("من يتصل ومن حاول الدخول", "connexions et tentatives")); if (logOk === false) o.push(t("سجل النشاط", "journal"));
    if (!DC || !DC.S.at) o.push(t("الوثائق", "documents")); else errDocs().forEach(function (i) { o.push(t("وثائق ", "documents de ") + appLabel(i)); }); if (!CK || !CK.at) o.push(t("الفحوص الأسبوعية", "contrôles hebdomadaires")); return o;
  }
  function docLine(e) { return e.name + (e.del ? t(" (حُذفت)", " (supprimé)") : ""); }
  function top3() {
    var N = needs(), un = unread(), D = DC && DC.S, w = D ? D.wait.filter(function (x) { return !x.late; }) : [];
    g("mkNd").innerHTML = N.map(function (x) { return '<li><i class="' + x.c + '"></i><span><b>' + esc(x.a) + "</b><small>" + esc(x.b) + "</small></span>" + (x.app && app(x.app) ? '<button type="button" data-mk-open="' + esc(x.app) + '">' + esc(t("افتح", "Ouvrir")) + "</button>" : "") + "</li>"; }).join("") +
      (navigator.onLine === false ? "" : un.length ? '<li class="q"><i></i><span><small>' + esc((busy || (D && D.busy) || ckBusy || !at ? t("يقرأ الآن: ", "Lecture : ") : t("لم يُفحص: ", "Non contrôlé : ")) + un.join(t("، ", ", "))) + "</small></span></li>" : N.length ? "" : '<li class="q"><i class="ok"></i><span><b>' + esc(t("لا شيء يحتاجك الآن", "Rien à faire")) + "</b><small>" + esc(t("فُحصت البرامج والقواعد والوثائق والمحاولات ", "Tout a été contrôlé ") + ago(Math.min(at, D.at))) + "</small></span></li>");
    g("mk4").innerHTML = (DC ? DC.APPS : []).map(function (i) {
      var e = DC.of(i)[0], er = D.err[i] || D.err.all, wt = D.wait.filter(function (x) { return x.app === i; }), nd = D.need.some(function (x) { return x.app === i; }), c = er || nd || wt.some(function (x) { return x.late; }) ? "warn" : wt.length ? "wait" : D.at ? "ok" : "";
      var a = !D.at && !er ? t("يقرأ…", "Lecture…") : er ? t("لم يُقرأ الآن", "Non lu") : e ? docLine(e) : t("لا وثيقة بوقتها", "Aucun document daté"), b = !e || er ? "" : (e.app !== i ? t("من ", "de ") + appLabel(e.app) : srcOf(e)), k = DC.week(i);
      return '<button type="button" data-mk-open="' + i + '"><span class="h"><i class="' + c + '"></i>' + esc(appLabel(i)) + "</span><b>" + esc(a) + "</b><small>" + esc([e && !er ? ago(e.at) : "", b].filter(Boolean).join(t("، ", ", "))) + "</small><small>" + esc(er || !D.at ? "" : wt.length ? t("ينتظر: ", "En attente : ") + wt.reduce(function (z, x) { return z + (x.n || 1); }, 0) : t("وثائق هذا الأسبوع: ", "Documents cette semaine : ") + k) + "</small></button>";
    }).join("");
    var L = D ? D.ev : [], M = dcAll ? L.slice(0, 40) : L.slice(0, 6); g("mkDT").textContent = t("تحديث الوثائق", "Mises à jour des documents");
    g("mkDo").innerHTML = w.map(function (x) { return li("wait", x.y === "tel" ? t("في هذا الهاتف، لم تُرسل بعد: ", "Sur ce téléphone, non envoyé : ") + x.n : x.name, x.y === "tel" ? t("تُرسلها اللوحة وحدها إلى ", "Envoi automatique : ") + appLabel(x.app) : t("نسخة أحدث في مكتب الأمانة، تدخل وحدها إلى ", "Version plus récente au Secrétariat, vers ") + appLabel(x.app), t("ينتظر", "attente")); }).join("") +
      (M.length ? M.map(function (e) { return li("doc", docLine(e), [appLabel(e.app), srcOf(e), e.fin && !e.del ? t("صالحة إلى ", "valable au ") + dmy(e.fin) : "", e.see ? t("ويقرؤها ملف المؤسسة", "lu par le Dossier") : ""].filter(Boolean).join(t("، ", ", ")), when(e.at)); }).join("") : "<li><span><small>" + esc(D && D.at ? t("لا وثيقة بوقتها", "Aucun document daté") : t("يقرأ الوثائق", "Lecture des documents")) + "</small></span></li>") + errDocs().map(function (i) { return li("warn", appLabel(i), t("لم تُقرأ وثائقه الآن، فلا نعرف آخر تحديث فيه", "Documents non lus"), ""); }).join("");
    g("mkDA").hidden = L.length <= 6; g("mkDA").textContent = dcAll ? t("الأحدث فقط", "Les plus récents") : t("كل التحديثات", "Toutes les mises à jour");
  }
  function docs(force) { if (!DC || !owner() || K.viewer || document.hidden || navigator.onLine === false || (!force && Date.now() - DC.S.at < 24e4)) return; DC.load().then(function () { paint(); }); paint(); }
  function ownRow() { return ourRows().filter(function (x) { return x.w === "ai" && x.k === "server"; }).map(function (x) { return li("ok", t("يطابق فحصنا الأسبوعي: ", "Correspond à notre test : ") + "\u2066" + x.ip + "\u2069", t("نفس دقائق تشغيله وعدد طلباته، ورُفضت كلها: ", "Même minute et même nombre de requêtes, toutes refusées : ") + x.n, when(x.last)); }).join(""); }

  /* نتيجة الفحوص الآلية من GitHub (مستودع عام، بلا مفتاح)، مرة في الساعة وتُحفظ في الهاتف. نشر أو فحص أُلغي لا يُحسب نتيجة */
  var CKD = [["attack", "هجمة تجريبية على القواعد والخادم والموقع", "Attaque d’essai", 9], ["guard", "حارس الكود: لا أرقام شخصية منشورة", "Aucune donnée personnelle publiée", 9], ["codeql", "فحص ثغرات الكود", "Recherche de failles", 9]];
  function security(force) {
    if (!owner() || K.viewer || ckBusy || navigator.onLine === false) return; if (!CK) CK = rd("egtph_mk_checks", null); if (!force && CK && Date.now() - CK.at < 36e5) return; if (CK && CK.ko && Date.now() - CK.ko < 6e5) return; ckBusy = true;
    var B = "https://api.github.com/repos/EGTPH-ABDI/egtph-abdi.github.io", q = function (p) { return fetch(B + p, { headers: { Accept: "application/vnd.github+json" } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    Promise.all(CKD.map(function (c) { return q("/actions/workflows/egtph-" + c[0] + ".yml/runs?status=completed&per_page=8"); }).concat(q("/issues?state=open&labels=guard&per_page=10"))).then(function (a) {
      var o = { at: Date.now() }; CKD.forEach(function (c, i) { o[c[0]] = a[i].workflow_runs.filter(function (r) { return /^(success|failure|timed_out)$/.test(r.conclusion) && (r.head_branch === "main" || r.head_branch === "next"); }).slice(0, 6).map(function (r) { return { ok: r.conclusion === "success", at: Date.parse(r.run_started_at || r.created_at), up: Date.parse(r.updated_at) }; }); }); o.open = a[3].filter(function (x) { return !x.pull_request; }).length; CK = o; wr("egtph_mk_checks", o);
    }).catch(function () { CK = Object.assign({ at: 0 }, CK, { ko: Date.now() }); }).then(function () { ckBusy = false; paint(); warn(); });
  }
  function ckList() { /* [اللون، الاسم، النتيجة، الوقت] */
    var o = CKD.map(function (c) { var r = CK && CK[c[0]] && CK[c[0]][0], nm = t(c[1], c[2]); if (!r) return ["", nm, t("لم تُقرأ نتيجته", "Résultat non lu"), "—"]; var d = Math.floor((Date.now() - r.at) / DAY); return !r.ok ? ["warn", nm, t("وجد شيئاً. اكتب لـ Claude: راجع فحص الأمان.", "Anomalie. Demandez à Claude de vérifier."), when(r.at)] : d > c[3] ? ["warn", nm, t("لم يعمل منذ ", "Pas exécuté depuis ") + d + t(" يوماً. اكتب لـ Claude.", " jours. Prévenez Claude."), when(r.at)] : ["ok", nm, t("سليم", "OK"), when(r.at)]; });
    if (CK && CK.open) o.push(["go", t("ملاحظات فحص سابقة ما زالت مفتوحة: ", "Remarques encore ouvertes : ") + CK.open, t("يراجعها Claude قبل أن يعرضها عليك", "Claude les vérifie d’abord"), ""]);
    if (JB.back) o.push([Date.now() - JB.back > 36 * 36e5 ? "warn" : "ok", t("النسخة الاحتياطية", "Sauvegarde"), t("آخر نسخة لكل القواعد", "Dernière sauvegarde de toutes les bases"), when(JB.back)]); else if (Object.keys(JR).filter(function (k) { return /_backup/.test(k); }).length === 2) o.push(["warn", t("لا نسخة احتياطية منذ أمس", "Pas de sauvegarde depuis hier"), t("اكتب لـ Claude.", "Prévenez Claude."), ""]);
    return o;
  }
  function checks() { return ckList().map(function (x) { return li.apply(null, x); }).join(""); }

  /* المشهد: سطح من آلاف النقاط يدور ويتموّج، ثم يقترب من مكان آخر حدث في السجل ويكتبه في بطاقة.
     النقاط البيضاء شكل فقط. كل مثلث سطر حقيقي من السجل، وكل حزمة أشعة عدد مرات فتح البرنامج اليوم. */
  var cv = g("mkC"), cx = cv.getContext("2d"), glc = g("mkG"), gl = null, GP = null, NP = 24000, ND = 2200, NC = 3600, PT = null, vis = false, raf = 0, tick = 0, lastF = 0, hit = [], drag = null;
  var cam = { a: 0, t: .3, z: 0 }, goal = null, phase = 0, phaseAt = 0, evI = 0, card = null, typed = 0, land = null, birth = calm ? 1 : 0, rip = null, scan = 9, ripAt = 0, full = false;
  var COL = { ok: "#5fd6b4", wait: "#ffb03b", bad: "#ff4b3e", none: "#8b939e" }, OR = "#ffa53a", RED = "#ff4b3e", GR = "#4fe0a8", HUB = "_hub";
  function wave(x, y, z) { return 1 + .085 * Math.sin(3.1 * x + tick * .45) * Math.cos(2.7 * y - tick * .35) + .06 * Math.sin(5.3 * z + 2.1 * x + tick * .5) + .06 * Math.sin(9 * y + 4 * x - tick * .6) * Math.cos(7 * z + 3 * y) + .022 * Math.sin(17 * x + 6 * y + tick * .8) * Math.sin(15 * z - 5 * y); }
  function points() {
    var o = new Float32Array((NP + ND + NC) * 4), a = Math.PI * (3 - Math.sqrt(5)), i, y, r, h = function (n) { n = Math.sin(n * 127.1) * 43758.5453; return n - Math.floor(n); };
    for (i = 0; i < NP; i++) { y = 1 - 2 * (i + .5) / NP; r = Math.sqrt(1 - y * y); o.set([Math.cos(a * i) * r, y, Math.sin(a * i) * r, 0], i * 4); }
    for (; i < NP + ND; i++) { y = 2 * h(i) - 1; r = Math.sqrt(1 - y * y); var u = 6.2832 * h(i + .37); o.set([Math.cos(u) * r, y, Math.sin(u) * r, .06 + .75 * Math.pow(h(i + .71), 2.2)], i * 4); }
    for (y = 0; y < NC; y++) { var v = 1 - 2 * (y + .5) / NC, b = Math.floor(v * 9) / 9 + .055, m = y % 3 ? b : v; r = Math.sqrt(Math.max(0, 1 - m * m)); o.set([Math.cos(a * y) * r, m, Math.sin(a * y) * r, -1], (NP + ND + y) * 4); }
    return o;
  }
  function initGL() {
    if (GP || !glc) return; GP = {}; PT = points();
    try {
      gl = glc.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true }); if (!gl) return;
      var vs = "attribute vec4 p;uniform vec4 c;uniform vec4 v;uniform vec4 s;uniform vec4 r;uniform vec4 rc;uniform vec4 b;varying vec4 k;float H(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}" +
        "float w(vec3 q){float t=c.w;return 1.+.085*sin(3.1*q.x+t*.45)*cos(2.7*q.y-t*.35)+.06*sin(5.3*q.z+2.1*q.x+t*.5)+.06*sin(9.*q.y+4.*q.x-t*.6)*cos(7.*q.z+3.*q.y)+.022*sin(17.*q.x+6.*q.y+t*.8)*sin(15.*q.z-5.*q.y);}" +
        "void main(){float z=c.z,m=w(p.xyz),core=p.w<0.?1.:0.,dust=p.w>0.?1.:0.;float g=0.;" +
        "if(r.w>=0.&&core<.5&&dust<.5){float A=acos(clamp(dot(p.xyz,r.xyz),-1.,1.)),x=(A-r.w*.75)*8.;g=exp(-x*x)*exp(-r.w*.75);m+=.13*g;}" +
        "vec3 q=p.xyz*(dust>.5?1.+p.w:m);if(core>.5){float a=-c.w*.9-c.x*1.6,C0=cos(a),S0=sin(a);q=p.xyz*(.36+.02*sin(c.w*2.2+p.y*9.));q=vec3(q.x*C0-q.z*S0,q.y,q.x*S0+q.z*C0);}" +
        "float h0=H(p.xyz),B=smoothstep(h0*.45,h0*.45+.55,b.x),sw=(1.-B)*(2.5+2.*h0);vec3 far=p.xyz*(2.2+3.2*h0);far=vec3(far.x*cos(sw)-far.z*sin(sw),far.y*.5,far.x*sin(sw)+far.z*cos(sw));q=mix(far,q,B);" +
        "float C=cos(c.x),S=sin(c.x),T=cos(c.y),U=sin(c.y);vec3 a=vec3(q.x*C-q.z*S,q.y,q.x*S+q.z*C);vec3 o3=vec3(a.x,a.y*T-a.z*U,a.y*U+a.z*T);" +
        "float d=max(.05,v.w-o3.z);vec2 o=vec2(s.x+o3.x*v.z/d,s.y-o3.y*v.z/d);gl_Position=vec4(o.x/v.x*2.-1.,1.-o.y/v.y*2.,0.,1.);" +
        "float n=o3.z/max(.2,length(q)),e=pow(1.-min(1.,abs(n)),1.7),f=n>0.?1.:mix(.62,0.,z);float l=mix(.13+1.35*e,.72+.5*e,z)*f;if(dust>.5)l=mix(.36,.5,z)*(n>0.||z<.5?1.:.25)*(.6+.4*sin(c.w*2.+h0*40.));" +
        "float R=smoothstep(.93,1.13,m);float V=.5+.5*sin(2.2*p.x-1.7*p.y+c.w*.35);vec3 cool=mix(vec3(.62,.50,1.),vec3(.28,.92,1.),V);vec3 h=mix(vec3(.90,.95,1.),cool,clamp(.25+e*.55+R*.35,0.,.9));l*=.55+1.05*R;" +
        "float sc=exp(-pow((p.y-b.y)*16.,2.))*(1.-dust)*(1.-core);h=mix(h,vec3(.55,1.,.95),sc);l+=sc*.75*f;h=mix(h,rc.rgb,clamp(g*1.6,0.,1.));l+=g*1.1*f;" +
        "if(core>.5){h=mix(vec3(1.,.62,.22),vec3(1.,.88,.62),h0);l=(.42+.3*sin(c.w*3.+p.y*6.))*(1.-z);}l*=mix(1.4,1.,B);" +
        "float D=clamp(mix(6.6,3.9,z)/d,1.,7.)*(1.+g*.9)*(core>.5?.62:1.);gl_PointSize=s.z*D*(b.z>.5?4.2:1.);k=vec4(h,clamp(l,0.,1.)*(b.z>.5?.05:1.));}";
      var fs = "precision mediump float;varying vec4 k;void main(){float d=length(gl_PointCoord-.5);float a=k.a*smoothstep(.5,.22,d);gl_FragColor=vec4(k.rgb*a,a);}";
      var mk = function (t, x) { var h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); return h; }, P = gl.createProgram();
      gl.attachShader(P, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error("link"); gl.useProgram(P);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, PT, gl.STATIC_DRAW); var A = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 4, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0); ["c", "v", "s", "r", "rc", "b"].forEach(function (n) { GP[n] = gl.getUniformLocation(P, n); });
    } catch (e) { gl = null; }
  }
  if (glc) { glc.addEventListener("webglcontextlost", function (e) { e.preventDefault(); gl = null; }); glc.addEventListener("webglcontextrestored", function () { GP = null; draw(); }); }
  function size() {
    var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1), W2 = Math.round(w * d), H2 = Math.round(h * d);
    [cv, glc].forEach(function (c) { if (c && (c.width !== W2 || c.height !== H2)) { c.width = W2; c.height = H2; } }); cx.setTransform(d, 0, 0, d, 0, 0); return [w, h, d];
  }
  function mix(a, b, k) { return a + (b - a) * k; }
  /* الكاميرا: من بعيد الكرة كاملة، ومن قريب السطح تحت الأشعة */
  function view(w, h) { var z = cam.z, wide = w > 700, R = wide ? h * .385 : Math.min(w * .325, h * .25), F0 = R * Math.sqrt(4.2 * 4.2 - 1); return { w: w, h: h, F: mix(F0, wide ? h * .92 : h * .98, z), d: mix(4.2, 2.12, z), x: mix(w * .5, wide ? w * .36 : w * .46, z), y: mix(wide ? h * .5 : h * .46, h * .84, z) }; }
  function proj(V, x, y, z) { var c = Math.cos(cam.a), s = Math.sin(cam.a), T = Math.cos(cam.t), U = Math.sin(cam.t), X = x * c - z * s, Z = x * s + z * c, Y = y * T - Z * U; Z = y * U + Z * T; var d = Math.max(.05, V.d - Z); return [V.x + X * V.F / d, V.y - Y * V.F / d, Z, d]; }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }
  function dirs() { var L = [HUB].concat(list()), m = L.length, o = {}; L.forEach(function (id, j) { var y = m > 1 ? .86 - 1.72 * ((j * 5) % m) / (m - 1) : 0, u = Math.sqrt(1 - y * y), a = j * 2.399963; o[id] = [Math.cos(a) * u, y, Math.sin(a) * u]; }); return o; }
  /* نقطة على السطح قرب البرنامج: كل حدث له مكان ثابت */
  function near(n, key, w) { var a = 6.2832 * hash(key), r = w * (.35 + .65 * Math.sqrt(hash(key + "r"))), q = Math.abs(n[1]) > .95 ? [1, 0, 0] : [0, 1, 0], e = [n[1] * q[2] - n[2] * q[1], n[2] * q[0] - n[0] * q[2], n[0] * q[1] - n[1] * q[0]], l = Math.hypot(e[0], e[1], e[2]); e = e.map(function (v) { return v / l; }); var f = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]], p = [0, 1, 2].map(function (i) { return n[i] + (e[i] * Math.cos(a) + f[i] * Math.sin(a)) * r; }), k = Math.hypot(p[0], p[1], p[2]); p = p.map(function (v) { return v / k; }); k = wave(p[0], p[1], p[2]); return p.map(function (v) { return v * k; }); }
  function home0(x) { return x.k === "open" || x.k === "doc" ? x.app : HUB; }
  function colOf(x) { return x.k === "no" ? RED : x.k === "doc" ? "#7db8ff" : x.k === "gate" ? "#ffd45e" : x.k === "in" ? GR : OR; }
  function tri(x, y, s, c, full) { cx.beginPath(); cx.moveTo(x, y - s); cx.lineTo(x + s * .95, y + s * .8); cx.lineTo(x - s * .95, y + s * .8); cx.closePath(); if (full) { cx.fillStyle = c; cx.fill(); } else { cx.strokeStyle = c; cx.stroke(); } }
  function draw() {
    initGL(); var s = size(), w = s[0], h = s[1]; if (!w) return; var V = view(w, h), z = cam.z, i, p;
    if (gl) { gl.viewport(0, 0, glc.width, glc.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform4f(GP.c, cam.a, cam.t, z, tick); gl.uniform4f(GP.v, w, h, V.F, V.d); gl.uniform4f(GP.s, V.x, V.y, s[2], 0); var ra = rip ? tick - rip.t : -1; if (ra > 5) ra = -1; gl.uniform4f(GP.r, rip ? rip.d[0] : 0, rip ? rip.d[1] : 1, rip ? rip.d[2] : 0, ra); if (rip) gl.uniform4f(GP.rc, rip.c[0], rip.c[1], rip.c[2], 1);
      gl.uniform4f(GP.b, birth, scan, 0, 0); gl.drawArrays(gl.POINTS, 0, NP + ND + NC); gl.uniform4f(GP.b, birth, scan, 1, 0); gl.drawArrays(gl.POINTS, 0, NP); }
    cx.clearRect(0, 0, w, h); cx.lineCap = "round"; cx.lineJoin = "round"; glow(V, w, h); orbit(V, w);
    if (!gl && PT) { cx.fillStyle = "#dfe8ee"; for (i = 0; i < NP; i += 5) { var k = wave(PT[i * 4], PT[i * 4 + 1], PT[i * 4 + 2]); p = proj(V, PT[i * 4] * k, PT[i * 4 + 1] * k, PT[i * 4 + 2] * k); if (p[2] < 0 && z > .5) continue; cx.globalAlpha = Math.min(1, .15 + .8 * Math.pow(1 - Math.min(1, Math.abs(p[2])), 1.6) + z * .3); cx.fillRect(p[0], p[1], 1.6, 1.6); } }
    var N = dirs(), T = rows(), z0 = day0(), byApp = {}, shown = 0; hit = [];
    /* المثلثات: أحداث الأيام السابقة موزّعة، وأحداث اليوم تحت أشعة برنامجها */
    T.forEach(function (x) { var id = home0(x), key = id + x.at; if (!N[id] || birth < .8) return; if (x.at >= z0) { (byApp[id] = byApp[id] || []).push(x); return; } if (shown++ > 180) return; var q = near(N[id], key, .8), a = proj(V, q[0], q[1], q[2]); if (a[2] < (z > .5 ? .1 : -.4)) return; cx.globalAlpha = (a[2] > 0 ? .85 : .3); cx.lineWidth = 1.2; tri(a[0], a[1], mix(3, 4.6 * 1.5 / a[3], z), colOf(x), hash(key) > .4); });
    land = null; var POS = {}; if (birth < .8) { cx.globalAlpha = 1; return; } var focus = goal && goal.id, bf = (birth - .8) * 5, LB = [];
    Object.keys(N).map(function (id) { var n = N[id], a = proj(V, n[0] * 1.42, n[1] * 1.42, n[2] * 1.42); return { id: id, n: n, a: a }; }).sort(function (a, b) { return a.a[2] - b.a[2]; }).forEach(function (o) {
      var id = o.id, a = o.a, E = (byApp[id] || []).slice(0, 14), st = id === HUB ? "ok" : stateOf(id), on = id === focus && z > .3, front = a[2] > -.1, f = (front ? 1 : .32 * (1 - z)) * bf, hot = beams.filter(function (b) { return b.id === id; })[0], g0 = hot ? Math.min(1, (Date.now() - hot.at) / 700) : 1;
      POS[id] = [a[0], a[1]]; if (z > .5 && !front) return; if (focus && !on) f *= 1 - .55 * z; var red = st === "bad" || E.some(function (x) { return x.k === "no"; }), c = red ? RED : E.length ? OR : COL[st];
      cx.globalCompositeOperation = "lighter";
      E.forEach(function (x, j) {
        var q = near(o.n, id + x.at, on ? .34 : .3), b = proj(V, q[0], q[1], q[2]), ex = mix(a[0], b[0], j ? 1 : g0), ey = mix(a[1], b[1], j ? 1 : g0), cc = colOf(x) === GR ? OR : colOf(x);
        cx.strokeStyle = cc; cx.globalAlpha = f * .16; cx.lineWidth = mix(4, 8, z); cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(ex, ey); cx.stroke(); cx.globalAlpha = f * .9; cx.lineWidth = mix(1.1, 2, z); cx.stroke();
        for (i = 0; i < (on ? 2 : 1); i++) { var u = (tick * (.45 + .25 * hash(id + x.at + "v")) + hash(id + x.at) + i * .5) % 1, u2 = Math.max(0, u - .13), G = cx.createLinearGradient(mix(a[0], ex, u2), mix(a[1], ey, u2), mix(a[0], ex, u), mix(a[1], ey, u)); G.addColorStop(0, "rgba(255,255,255,0)"); G.addColorStop(1, "#ffffff"); cx.strokeStyle = G; cx.globalAlpha = f; cx.lineWidth = mix(1.8, 3.4, z); cx.beginPath(); cx.moveTo(mix(a[0], ex, u2), mix(a[1], ey, u2)); cx.lineTo(mix(a[0], ex, u), mix(a[1], ey, u)); cx.stroke(); }
        cx.lineWidth = 1.4; cx.globalAlpha = f * .9; tri(ex, ey, mix(2.6, 6, z), colOf(x), true); if (on && card && card.x && card.x.at === x.at) land = [ex, ey];
      });
      if (!E.length) { p = proj(V, o.n[0], o.n[1], o.n[2]); cx.strokeStyle = c; cx.globalAlpha = f * .4; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(p[0], p[1]); cx.stroke(); if (on) land = [p[0], p[1]]; }
      var r = mix(E.length ? 5.5 : 3.6, on ? 15 : 8, z); cx.globalAlpha = f * .2; cx.fillStyle = c; cx.beginPath(); cx.arc(a[0], a[1], r * 2, 0, 6.3); cx.fill(); cx.globalCompositeOperation = "source-over";
      cx.globalAlpha = f; cx.beginPath(); cx.arc(a[0], a[1], r, 0, 6.3); cx.fill();
      if (r > 5) { cx.strokeStyle = "#0b0d10"; cx.lineWidth = r > 9 ? 1.6 : 1; cx.globalAlpha = f * .7; for (i = -2; i <= 2; i++) { var yy = i * r / 3, xx = Math.sqrt(r * r - yy * yy), g1 = xx * (.3 + .5 * hash(id + i)); cx.beginPath(); cx.moveTo(a[0] - xx, a[1] + yy); cx.lineTo(a[0] - g1 * .4, a[1] + yy); cx.moveTo(a[0] + g1 * .5, a[1] + yy); cx.lineTo(a[0] + xx, a[1] + yy); cx.stroke(); } }
      if (on || sel === id) reticle(a[0], a[1], r + 7, c, on ? z : 1);
      /* الاسم والقراءة بجانب العقدة */
      if (on || (z < .4 && front && (E.length || red) && a[0] > 8 && a[0] < w - 8)) {
        var nm = id === HUB ? t("لوحة البرامج", "Tableau") : appLabel(id), R2 = on ? [nm, (id === HUB ? t("أحداث اليوم: ", "Aujourd’hui : ") : t("فُتح اليوم: ", "Ouvert : ")) + (byApp[id] || []).filter(function (x) { return id === HUB || x.k === "open"; }).length, red ? t("انتبه", "ATTENTION") : st === "ok" ? t("سليم", "OK") : st === "wait" ? t("لم يُرسل بعد", "En attente") : t("لم يُفحص", "Non contrôlé")] : [nm], tr = a[0] < w * .5, lx = a[0] + (tr ? 1 : -1) * (r + 9);
        cx.direction = K.lang === "fr" ? "ltr" : "rtl"; cx.textAlign = tr ? "left" : "right"; cx.font = '500 11.5px "IBM Plex Sans Arabic",sans-serif'; var lw = cx.measureText(nm).width, bx = tr ? lx : lx - lw; /* اسمان لا يتداخلان */ if (!on && LB.some(function (q) { return Math.abs(q[1] - a[1]) < 17 && bx < q[0] + q[2] + 8 && bx + lw + 8 > q[0]; })) R2 = []; LB.push([bx, a[1], lw]); R2.forEach(function (v, j) { cx.globalAlpha = on ? Math.min(1, z * 1.3) : f * .9; cx.font = (on ? (j ? "500 12.5px" : "600 14px") : "500 11.5px") + ' "IBM Plex Sans Arabic",sans-serif'; var ly = a[1] + (on ? -8 + j * 18 : 4); cx.lineWidth = 4; cx.strokeStyle = "#0b0d10"; cx.strokeText(v, lx, ly); cx.fillStyle = j === 2 ? (red ? "#ff7a70" : "#7fe8c4") : j ? "#c6ccd5" : "#ffffff"; cx.fillText(v, lx, ly); });
      }
      if (id !== HUB) hit.push([a[0], a[1], id, a[2]]);
    });
    if (land && z > .6) reticle(land[0], land[1], 15, card ? card.c : OR, (z - .6) * 2.5);
    hubs(V, w, h, POS);
    /* خط من الحدث إلى بطاقته */
    var cd = g("mkCard"); if (land && card && z > .55 && cd && !(land[0] > cd.offsetLeft && land[1] > cd.offsetTop)) { var x1 = cd.offsetLeft, y1 = cd.offsetTop, on1 = land[0] < x1 ? x1 : Math.min(land[0], x1 + cd.offsetWidth - 10), y2 = land[0] < x1 ? Math.max(y1 + 8, Math.min(land[1], y1 + cd.offsetHeight - 8)) : y1; cx.globalAlpha = (z - .55) / .45; cx.strokeStyle = card.c; cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(land[0], land[1]); cx.lineTo(on1, y2); cx.stroke(); cx.fillStyle = "#ffffff"; cx.fillRect(on1 - 2.5, y2 - 7, 5, 14); }
    cx.globalAlpha = 1; sec.style.setProperty("--mkz", z.toFixed(3));
  }
  function reticle(x, y, r, c, al) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.strokeStyle = c; cx.globalAlpha = al * .9; cx.lineWidth = 1.6; for (var i = 0; i < 3; i++) { cx.beginPath(); cx.arc(x, y, r, tick * .9 + i * 2.094, tick * .9 + i * 2.094 + 1.25); cx.stroke(); } cx.globalAlpha = al * .55; cx.lineWidth = 1; cx.setLineDash([2, 5]); cx.beginPath(); cx.arc(x, y, r + 6 + 1.5 * Math.sin(tick * 2), -tick * .6, -tick * .6 + 6.28); cx.stroke(); cx.restore(); }
  /* نواة الطاقة: ضوء ينبض خلف النقاط */
  function glow(V, w, h) {
    var k = (1 - cam.z) * birth, R = V.F / Math.sqrt(V.d * V.d - 1), q = R * (.62 + .05 * Math.sin(tick * 2.2)), G; if (k < .02) return; cx.save(); cx.globalCompositeOperation = "lighter";
    G = cx.createRadialGradient(V.x, V.y, 0, V.x, V.y, q); G.addColorStop(0, "rgba(255,196,110,.62)"); G.addColorStop(.12, "rgba(255,150,50,.30)"); G.addColorStop(.45, "rgba(255,110,40,.09)"); G.addColorStop(1, "rgba(255,90,40,0)"); cx.globalAlpha = k; cx.fillStyle = G; cx.fillRect(V.x - q, V.y - q, q * 2, q * 2);
    G = cx.createLinearGradient(V.x - R * 1.5, 0, V.x + R * 1.5, 0); G.addColorStop(0, "rgba(255,150,60,0)"); G.addColorStop(.5, "rgba(255,214,150,.55)"); G.addColorStop(1, "rgba(255,150,60,0)"); cx.fillStyle = G; cx.globalAlpha = k * (.55 + .25 * Math.sin(tick * 2.2)); cx.fillRect(V.x - R * 1.5, V.y - .8, R * 3, 1.6);
    G = cx.createRadialGradient(V.x, V.y, R * .9, V.x, V.y, R * 1.5); G.addColorStop(0, "rgba(90,130,255,.17)"); G.addColorStop(1, "rgba(90,130,255,0)"); cx.globalAlpha = k; cx.fillStyle = G; cx.beginPath(); cx.arc(V.x, V.y, R * 1.5, 0, 6.3); cx.fill(); cx.restore();
  }
  /* المدار الزمني: 24 ساعة حول الكرة. كل علامة عليه حدث من سجل اليوم في ساعته، والعقرب هو الوقت الآن */
  function orbit(V, w) {
    var al = (1 - cam.z * 1.5) * birth; if (al <= .02) return; var a0 = cam.a, m = w > 700 ? 1 : .87, now = Date.now(), z0 = day0(), fr = (now - z0) / DAY, i, p, o; cam.a = .35 + .12 * Math.sin(tick * .16); cx.save(); cx.globalCompositeOperation = "lighter";
    var P = function (u, r, y) { var A = -u * 6.28318 + 1.9, e = -.14 + .05 * Math.sin(tick * .21); return proj(V, Math.cos(A) * r * m, Math.sin(A) * r * m * Math.sin(e) + (y || 0), Math.sin(A) * r * m * Math.cos(e)); };
    var seg = function (r, u0, u1, n, c, lw, k) { cx.strokeStyle = c; cx.lineWidth = lw; for (i = 0; i < n; i++) { p = P(mix(u0, u1, i / n), r); o = P(mix(u0, u1, (i + 1) / n), r); cx.globalAlpha = al * k * (p[2] > 0 ? 1 : .3); cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(o[0], o[1]); cx.stroke(); } };
    seg(1.72, 0, 1, 90, "#6fa8ff", 1, .35); seg(1.72, 0, fr, 70, "#56e6ff", 2, .9); seg(1.86, .02 + tick * .02, .3 + tick * .02, 24, "#a98bff", 1.2, .6); seg(1.86, .55 + tick * .02, .7 + tick * .02, 14, "#a98bff", 1.2, .6);
    for (i = 0; i < 96; i++) { var big = i % 24 === 0, mid = i % 4 === 0; p = P(i / 96, 1.72); o = P(i / 96, big ? 1.86 : mid ? 1.79 : 1.75); cx.globalAlpha = al * (p[2] > 0 ? .8 : .22); cx.strokeStyle = i / 96 <= fr ? "#9ff2ff" : "#7d8fb5"; cx.lineWidth = big ? 1.6 : 1; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(o[0], o[1]); cx.stroke(); if (big && p[2] > -.6) { o = P(i / 96, 1.98); cx.font = '500 11.5px "IBM Plex Mono",ui-monospace,monospace'; cx.direction = "ltr"; cx.textAlign = "center"; cx.fillStyle = "#cfe9ff"; cx.fillText(pad(i / 4) + ":00", Math.max(20, Math.min(w - 20, o[0])), o[1] + 4); } }
    rows().forEach(function (x) { if (x.at < z0 || x.at > now) return; var u = (x.at - z0) / DAY; p = P(u, 1.72); o = P(u, 1.72, .13); cx.globalAlpha = al * (p[2] > 0 ? 1 : .35); cx.strokeStyle = colOf(x); cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(o[0], o[1]); cx.stroke(); cx.fillStyle = colOf(x); cx.fillRect(o[0] - 1.8, o[1] - 1.8, 3.6, 3.6); });
    p = P(fr, 1.72); cx.globalAlpha = al; cx.fillStyle = "#ffffff"; cx.beginPath(); cx.arc(p[0], p[1], 3.4, 0, 6.3); cx.fill(); cx.globalAlpha = al * .3; cx.fillStyle = "#56e6ff"; cx.beginPath(); cx.arc(p[0], p[1], 9 + 2 * Math.sin(tick * 3), 0, 6.3); cx.fill();
    /* أقمار: كل جهاز متصل الآن، وكل عنوان غريب اليوم بالأحمر */
    var ST = (live() || []).slice(0, 4).map(function (x) { return [x.ip, "#7dffd6", x.d]; }).concat(tries().filter(function (x) { return !mine(x.ip) && x.last >= z0; }).slice(0, 3).map(function (x) { return [x.ip, x.k === "gate" ? "#ffd45e" : RED, x.ip]; }));
    ST.forEach(function (q, j) { var u = (j / ST.length + tick * .012) % 1; p = P(u, 1.86, .1); o = P(u, 1.72); var f = al * (p[2] > 0 ? 1 : .45), z1 = 4.5 + Math.sin(tick * 4 + j); cx.globalAlpha = f * .5; cx.strokeStyle = q[1]; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(o[0], o[1]); cx.stroke(); cx.globalAlpha = f; cx.fillStyle = q[1]; cx.beginPath(); cx.moveTo(p[0], p[1] - z1); cx.lineTo(p[0] + z1, p[1]); cx.lineTo(p[0], p[1] + z1); cx.lineTo(p[0] - z1, p[1]); cx.closePath(); cx.fill();
      if (p[2] > -.2) { cx.globalCompositeOperation = "source-over"; cx.font = '600 11.5px "IBM Plex Mono",ui-monospace,monospace'; cx.direction = "ltr"; cx.textAlign = "center"; var lw = cx.measureText(q[0]).width / 2 + 5, lx = Math.max(lw + 2, Math.min(w - lw - 2, p[0])); cx.globalAlpha = f * .8; cx.fillStyle = "#070b18"; cx.fillRect(lx - lw, p[1] + 9, lw * 2, 17); cx.globalAlpha = f; cx.fillStyle = q[1]; cx.fillText(q[0], lx, p[1] + 21); cx.globalCompositeOperation = "lighter"; } });
    cx.restore(); cam.a = a0;
  }
  function shock(x) { var id = home0(x), n = dirs()[id]; if (!n) return; var q = near(n, id + x.at, .3), l = Math.hypot(q[0], q[1], q[2]); rip = { d: q.map(function (v) { return v / l; }), t: tick, c: x.k === "no" ? [1, .22, .18] : x.k === "in" ? [.3, 1, .7] : [1, .62, .2] }; }
  /* البطاقة: نص الحدث يُكتب حرفاً حرفاً، بلا أي معلومة من خارج السجل أو الفحص */
  function cardOf(x, id) {
    var who = function (y) { return y.who === "viewer" ? t("حساب العرض", "Lecture") : t("المسير", "Gérant"); }, un = "—";
    if (!x) { var s = stateOf(id), W0 = W[id]; return { x: null, id: id, c: s === "bad" ? RED : s === "wait" ? OR : "#5fd6b4", h: t("فحص البرنامج", "Contrôle"), tag: s === "ok" ? t("سليم", "OK") : s === "bad" ? t("انتبه", "ALERTE") : t("ينتظر", "ATTENTE"), n: appLabel(id), s: t("لم يُفتح في السجل", "Aucune ouverture"), tx: s === "ok" ? t("البرنامج يعمل، أجاب في ", "Répond en ") + W0.ms + " ms" : s === "bad" ? t("البرنامج لم يُجب على الفحص", "Aucune réponse au contrôle") : s === "wait" ? t("معطيات لم تُرسل بعد", "Données non envoyées") : t("لم يُفحص بعد", "Pas encore contrôlé"), r: [[t("آخر فحص", "Contrôle"), at ? hm(at) : un]] }; }
    var W1 = net(x), wr0 = W1 ? [["IP", W1.ip], [t("المكان", "Lieu"), place(W1)], [t("الشبكة", "Réseau"), W1.isp || un]] : [];
    if (x.k === "gate" || x.srv) { var q = risk(x.sv); return { x: x, id: HUB, c: x.srv || q[0] === "bad" ? RED : "#ffd45e", h: t("الحارس", "Gardien"), tag: x.srv ? t("مُنع", "BLOQUÉ") : t("مُراقَب", "SURVEILLÉ"), n: x.sv.dev, s: when(x.at), tx: (x.srv ? t("طلب إلى الخادم بلا كلمة سر. رُفض. ", "Requête sans mot de passe, refusée. ") : t("فُتحت صفحة الدخول ولم يدخل. ", "Page ouverte, sans accès. ")) + q[1], r: wr0 }; }
    if (x.k === "doc") return { x: x, id: x.app, c: "#7db8ff", h: t("تحديث وثيقة", "Document mis à jour"), tag: x.e.del ? t("حُذفت", "SUPPRIMÉ") : t("حُفظت", "ENREGISTRÉ"), n: appLabel(x.app), s: when(x.at), tx: x.e.name, r: [[t("المصدر", "Source"), srcOf(x.e) || t("غير مسجّل", "Non noté")], [t("صالحة إلى", "Valable jusqu’au"), x.e.fin ? dmy(x.e.fin) : un]] };
    var no = x.k === "no", nm = x.k === "open" ? (app(x.app) ? appLabel(x.app) : x.app) : t("لوحة البرامج", "Tableau");
    return { x: x, id: home0(x), c: no ? RED : x.k === "in" ? GR : OR, h: t("سجل النشاط", "Journal"), tag: no ? t("مُنع", "BLOQUÉ") : t("مسجّل", "ENREGISTRÉ"), n: nm, s: when(x.at),
      tx: no ? t("محاولة دخول بكلمة سر خاطئة. رُفضت ولم يدخل أحد.", "Mot de passe erroné. Accès refusé.") : x.k === "in" ? t("دخول صحيح إلى لوحة البرامج", "Entrée valide au tableau") + (x.ua ? t(" من ", " depuis ") + x.ua : "") : t("فُتح البرنامج", "Application ouverte") + (x.ua ? t(" من ", " depuis ") + x.ua : ""),
      r: no ? wr0.concat([[t("النتيجة", "Résultat"), t("مرفوضة", "Refusée")]]) : W1 ? wr0.concat([[t("الحساب", "Compte"), who(x)]]) : [[t("الحساب", "Compte"), who(x)], [t("النتيجة", "Résultat"), x.k === "in" && newDevices().indexOf(x.d) >= 0 ? t("جهاز جديد", "Nouvel appareil") : t("مقبول", "Accepté")]] };
  }
  function setCard(c) {
    card = c; typed = still || calm ? 999 : 0; var el = g("mkCard"); if (!el) return; if (!c) { el.classList.remove("on"); return; }
    el.style.setProperty("--c", c.c); el.innerHTML = '<div class="mk-ch"><span>△ ' + esc(c.h) + '</span></div><div class="mk-cb"><div class="mk-cw"><i></i><span><b>' + esc(c.n) + '</b><small>' + esc(c.s) + '</small></span><em>● ' + esc(c.tag) + '</em></div><p id="mkTy"></p></div>' + c.r.map(function (r) { return '<div class="mk-cr"><span>' + esc(r[0]) + "</span><u></u><span><bdi>" + esc(r[1]) + "</bdi></span></div>"; }).join(""); el.classList.remove("in"); void el.offsetWidth; el.classList.add("on", "in"); type();
  }
  function type() { var p = g("mkTy"); if (p && card) { var n = Math.floor(typed), gl0 = "01<>/+×=#", x = ""; for (var i = n; i < Math.min(card.tx.length, n + 4); i++) x += gl0[Math.floor(Math.random() * gl0.length)]; p.textContent = card.tx.slice(0, n) + (x ? " " + x : ""); p.className = typed < card.tx.length ? "ty" : ""; } }
  function aim(id) { var n = dirs()[id]; if (!n) return null; var a = Math.atan2(n[0], n[2]) + .02, la = Math.asin(n[1]); return { id: id, a: a, t: la - .5 }; }
  function toEvent(x, id) { goal = aim(id || home0(x)); if (!goal) return; phase = 1; phaseAt = tick; setCard(cardOf(x, id)); }
  function far() { phase = 0; phaseAt = tick; goal = null; setCard(null); }
  function pickView() { if (sel) { var x = rows().filter(function (y) { return y.k === "open" && y.app === sel; })[0]; toEvent(x || null, sel); } else far(); if (still || calm) settle(); }
  function turn(a, b) { return Math.atan2(Math.sin(b - a), Math.cos(b - a)); }
  function settle() { birth = 1; rip = null; if (goal) { cam.a = goal.a; cam.t = goal.t; cam.z = 1; } else { cam.t = .3; cam.z = 0; } draw(); }
  function step(dt) {
    var k = 1 - Math.exp(-dt * 1.9); tick += dt; if (birth < 1) { birth = Math.min(1, birth + dt / 3.2); phaseAt = tick; }
    scan = busy ? 1.2 - ((tick * 1.1) % 1) * 2.4 : 1.2 - ((tick * .11) % 1) * 5; /* حزام الفحص: سريع عندما يفحص فعلاً */
    if (birth === 1 && tick - ripAt > (goal ? 3.2 : 2.6) && (!goal || cam.z > .7)) { ripAt = tick; var Z = goal ? (card && card.x ? [card.x] : []) : today("open").concat(today("in"), today("no")); if (Z.length) shock(Z[Math.floor(Math.random() * Z.length)]); }
    if (!drag && phase === 0 && tick - phaseAt > 6.5) { var T = rows().filter(function (x) { return dirs()[home0(x)]; }).slice(0, 6); if (T.length) { evI = evI % T.length; toEvent(T[evI]); evI++; } else phaseAt = tick; }
    else if (!drag && phase === 1 && !sel && tick - phaseAt > 9.5) far();
    if (goal) { cam.a += turn(cam.a, goal.a) * k; cam.t += turn(cam.t, goal.t) * k; } else if (!drag) { cam.a += dt * .14; cam.t += turn(cam.t, .3) * k; }
    cam.z += ((goal ? 1 : 0) - cam.z) * k; if (card && cam.z > .7 && typed < card.tx.length) { typed += dt * 22; type(); }
  }
  function loop(ts) { raf = 0; if (!vis || document.hidden || still || calm || K.active) return; if (ts - lastF > 30) { step(Math.min(.06, (ts - lastF) / 1000)); lastF = ts; beams = beams.filter(function (b) { return Date.now() - b.at < 3000; }); draw(); } raf = requestAnimationFrame(loop); }
  function start() { if (!raf && vis && !still && !calm) raf = requestAnimationFrame(loop); }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) { draw(); start(); if (Date.now() - at > 3e5) check(); } }).observe(cv); else vis = true;
  window.addEventListener("resize", function () { if (vis) draw(); });
  function setFull(on) { full = on; var b = cv.parentNode; b.classList.toggle("full", on); document.documentElement.classList.toggle("mk-lock", on); if (on && !calm && !still) birth = 0; paint(); draw(); start(); if (!on) sec.scrollIntoView({ block: "start" }); }
  g("mkFull").onclick = function () { setFull(!full); }; document.addEventListener("keydown", function (e) { if (e.key === "Escape" && full) setFull(false); });
  cv.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, a: cam.a, m: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener("pointermove", function (e) { if (!drag) return; var d = e.clientX - drag.x; drag.m = Math.max(drag.m, Math.abs(d)); if (drag.m > 6) { if (goal) { sel = null; far(); paint(); } cam.a = drag.a - d * .008; if (still || calm) draw(); } });
  cv.addEventListener("pointercancel", function () { drag = null; });
  cv.addEventListener("pointerup", function (e) { var d = drag; drag = null; if (!d || d.m > 6) return; var b = cv.getBoundingClientRect(), z = b.width / cv.clientWidth || 1, x = (e.clientX - b.left) / z, y = (e.clientY - b.top) / z, best = null, bd = 34; hit.forEach(function (o) { var q = Math.hypot(o[0] - x, o[1] - y) - o[3] * 6; if (q < bd) { bd = q; best = o[2]; } }); sel = best; paint(); pickView(); });

  /* ── حركة البرامج: Firebase وGitHub والتحديث ── */
  var FL = window.egtphFlow, GH = null, ghAt = 0, ghBusy = false, ghBad = false, VR = {}, vrFor = "", vrBusy = false, vrAt = 0, vrTry = 0, JB = {}, mvAll = false, jobRefs = [];
  function idOf(f) { if (!f || f === HUB || f === "apps") return HUB; return list().filter(function (i) { return folder(i) === f || i === f; })[0] || null; }
  function nameOf(i) { return i === HUB ? t("لوحة البرامج", "Tableau") : appLabel(i); }
  function tot(i) { var T = FL ? FL.tot() : {}; return T[i === HUB ? HUB : folder(i)] || (i === "amana" && T.amana) || null; }
  function flows(ms) { var n = Date.now(); return !FL ? [] : FL.list().filter(function (f) { return f.ok === null ? n - f.at < 3e4 : n - (f.end || f.at) < ms; }).map(function (f) { return { i: idOf(f.a), d: f.d, ok: f.ok, at: f.at, n: f.n, p: f.p }; }).filter(function (f) { return f.i; }); }
  function running() { return GH ? GH.runs.filter(function (r) { return r.st !== "completed"; }) : []; }
  function deploying() { return running().some(function (r) { return /^pages build|بوابة النشر/i.test(r.n); }); }
  function runName(n) { return /^pages build/i.test(n) ? t("نشر الموقع", "Publication du site") : n.replace(/^EGTPH\s*/, ""); }
  /* أي برنامج في هذه النسخة؟ من ملفات الكوميت نفسه. نسخة البوابة (next) ليست بعد في main فتُسأل عنها مرة واحدة */
  var NX = {}; function rk(r) { return r.s || r.b + r.at; }
  function comOf(r) { return GH.commits.filter(function (c) { return r.s && c.s.slice(0, 7) === r.s.slice(0, 7) && c.p; })[0] || (NX[rk(r)] || {}).c || null; }
  function names(c) { var w = touched(c).sort(function (a, b) { return (a === HUB) - (b === HUB); }).map(nameOf); return w.length ? w.slice(0, 2).join(t("، ", ", ")) + (w.length > 2 ? " +" + (w.length - 2) : "") : t("ملفات مشتركة", "Fichiers communs"); }
  function isDep(r) { return /^pages build|بوابة النشر/i.test(r.n); }
  function what(r) { var c = isDep(r) && comOf(r); return c ? names(c) : /مفتش/.test(r.n) ? t("كل البرامج", "Toutes les applis") : /حارس/.test(r.n) ? t("حارس الكود", "Contrôle du code") : isDep(r) ? "" : runName(r.n); }
  function need() { if (!GH) return; running().filter(isDep).slice(0, 3).forEach(function (r) { var k = rk(r); if (comOf(r) || NX[k]) return; NX[k] = {}; fetch("https://api.github.com/repos/EGTPH-ABDI/egtph-abdi.github.io/commits/" + encodeURIComponent(r.s || r.b), { headers: { Accept: "application/vnd.github+json" } }).then(function (x) { if (!x.ok) throw 0; return x.json(); }).then(function (y) { NX[k].c = { m: y.commit.message.split("\n")[0].slice(0, 140), p: (y.files || []).map(function (f) { return f.filename.split("/")[0]; }).filter(function (f, i, a) { return f[0] !== "." && a.indexOf(f) === i; }) }; paint(); }).catch(function () {}); }); }
  function pn(p) { return !p ? "" : p === "/" ? t("القاعدة كلها", "toute la base") : "\u2066" + p + "\u2069"; }
  /* سطور العقدتين: ما يجري الآن، وإلا آخر حركة بوقتها */
  function lab(FW) {
    var up = FW.filter(function (f) { return f.d === "up"; }).pop(), dn = FW.filter(function (f) { return f.d === "down"; }).pop(), F = [], G = [], T = FL ? FL.tot() : {}, b = null;
    if (up) F.push("↑ " + nameOf(up.i), pn(up.p)); if (dn) F.push("↓ " + nameOf(dn.i), pn(dn.p));
    if (!F.length) { Object.keys(T).forEach(function (k) { var x = T[k], i = idOf(k); if (!i) return; [["↑ ", x.lu, x.pu], ["↓ ", x.ld, x.pd]].forEach(function (q) { if (q[1] && (!b || q[1] > b[1])) b = [q[0] + nameOf(i), q[1], q[2]]; }); }); if (b) F.push(b[0], pn(b[2]), ago(b[1])); }
    var run = running(), r = run.filter(isDep)[0] || run[0], u = Object.keys(VR).filter(function (k) { return VR[k].now; })[0];
    if (r) G.push(isDep(r) ? t("⟳ ينشر الآن", "⟳ publie") : t("⟳ يفحص الآن", "⟳ contrôle"), what(r)); else if (u) G.push(t("⟳ يُحدَّث", "⟳ mise à jour"), nameOf(u)); else if (GH && GH.commits[0]) G.push("✓ " + names(GH.commits[0]), ago(GH.commits[0].at));
    return [F.filter(Boolean), G.filter(Boolean)];
  }
  function git() {
    if (!owner() || K.viewer || document.hidden || navigator.onLine === false || ghBusy || Date.now() - ghAt < 45e3) return; ghBusy = true; ghAt = Date.now();
    K.tok().then(function (tk) { if (!tk) throw 0; return post("git", {}, tk); }).then(function (x) { if (!x.ok) throw 0; return x.json(); }).catch(direct).then(function (g0) { GH = g0; ghBad = false; ghBusy = false; paint(); versions(); need(); }).catch(function () { ghBusy = false; ghBad = true; paint(); });
  }
  /* إن رُفض الخادم: من الهاتف إلى GitHub مباشرة (مستودع عام، بلا مفتاح)، مرة كل 6 دقائق على الأكثر */
  function direct() {
    var z = rd("egtph_gh_direct", 0), B = "https://api.github.com/repos/EGTPH-ABDI/egtph-abdi.github.io", C = rd("egtph_gh_files", {}); if (Date.now() - z < 36e4) { if (GH) return GH; throw 0; } wr("egtph_gh_direct", Date.now());
    var q = function (p) { return fetch(B + p, { headers: { Accept: "application/vnd.github+json" } }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    return Promise.all([q("/commits?sha=main&per_page=6"), q("/actions/runs?per_page=12"), q("/git/trees/main?recursive=1")]).then(function (x) {
      return Promise.all(x[0].slice(0, 4).filter(function (c) { return !C[c.sha]; }).map(function (c) { return q("/commits/" + c.sha).then(function (y) { C[c.sha] = (y.files || []).map(function (f) { return f.filename.split("/")[0]; }).filter(function (f, i, a) { return f[0] !== "." && a.indexOf(f) === i; }); }).catch(function () {}); })).then(function () {
        var tree = {}, K0 = {}; x[2].tree.forEach(function (f) { if (f.type === "blob" && /\.(html|js|css|webmanifest)$/.test(f.path) && !/^(\.|vendor\/)/.test(f.path)) tree[f.path] = f.sha; }); x[0].forEach(function (c) { if (C[c.sha]) K0[c.sha] = C[c.sha]; }); wr("egtph_gh_files", K0);
        return { at: Date.now(), head: x[2].sha, tree: tree, commits: x[0].map(function (c) { return { s: c.sha.slice(0, 7), m: c.commit.message.split("\n")[0].slice(0, 140), at: Date.parse(c.commit.committer.date), p: C[c.sha] || null }; }), runs: x[1].workflow_runs.map(function (r) { return { n: r.name, b: r.head_branch, st: r.status, c: r.conclusion, at: Date.parse(r.run_started_at || r.created_at), up: Date.parse(r.updated_at), s: r.head_sha.slice(0, 7) }; }) };
      }); });
  }
  /* هل ما على هذا الجهاز هو المنشور؟ تُقارن بصمة كل ملف محفوظ (sha1 كما يحسبها git) مع GitHub. الناقص يُحدَّث وحده. */
  function sha(buf) { var h = new TextEncoder().encode("blob " + buf.byteLength + "\0"), a = new Uint8Array(h.length + buf.byteLength); a.set(h); a.set(new Uint8Array(buf), h.length); return crypto.subtle.digest("SHA-1", a).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }); }
  function versions(again) {
    if (!GH || vrBusy || !window.caches || !crypto.subtle || (!again && vrFor === GH.head && !(vrTry < 6 && Date.now() - vrAt > 9e4 && Object.keys(VR).some(function (i) { return VR[i].old.length || VR[i].miss; })))) return Promise.resolve(); vrBusy = true; vrTry = vrFor === GH.head ? vrTry + (again ? 0 : 1) : 0; vrAt = Date.now(); var N = {}, jobs = [];
    [HUB].concat(list()).forEach(function (i) { N[i] = { n: 0, old: [], miss: i !== HUB }; });
    return caches.keys().then(function (ks) { return ks.length ? caches.open(ks[ks.length - 1]) : null; }).then(function (c) {
      if (!c) { N = {}; return; }
      return c.keys().then(function (rq) {
        rq.forEach(function (q) { var u = new URL(q.url), p, i; if (u.origin !== location.origin || u.search) return; p = decodeURIComponent(u.pathname.slice(1)); if (!p || /\/$/.test(p)) p += "index.html"; if (p === "index.html" || !GH.tree[p]) return; i = p.indexOf("/") < 0 ? HUB : idOf(p.split("/")[0]); if (!i || !N[i]) return; jobs.push([q, p, i]); });
        return jobs.reduce(function (z, j) { return z.then(function () { return c.match(j[0]); }).then(function (r) { return r ? r.arrayBuffer() : null; }).then(function (b) { return b && sha(b); }).then(function (h) { if (!h) return; var x = N[j[2]]; x.n++; if (/index\.html$/.test(j[1])) x.miss = false; if (h !== GH.tree[j[1]]) x.old.push(j[0].url); }).catch(function () {}); }, Promise.resolve());
      });
    }).then(function () { VR = N; vrFor = GH.head; vrBusy = false; paint(); if (!again) return renew(); }).catch(function () { vrBusy = false; });
  }
  function renew() { /* تنزيل الناقص مرة واحدة لكل نشرة؛ عامل الخدمة يحفظه */
    var L = Object.keys(VR).filter(function (i) { return VR[i].old.length || (VR[i].miss && i !== HUB); }); if (!L.length || !navigator.serviceWorker || !navigator.serviceWorker.controller || (navigator.connection && navigator.connection.saveData)) return;
    return L.reduce(function (z, i) { return z.then(function () { VR[i].now = Date.now(); paint(); var us = VR[i].old.slice(); if (VR[i].miss) us.push(new URL(folder(i) + "/", location.href).href); return Promise.all(us.map(function (u) { return fetch(u, { cache: "no-cache" }).then(function (r) { return r.blob(); }).catch(function () {}); })); }).then(function () { VR[i].now = 0; VR[i].got = Date.now(); }); }, Promise.resolve()).then(function () { return new Promise(function (k) { setTimeout(k, 1500); }); }).then(function () { return versions(true); });
  }
  function jobs0() { /* مهام GitHub السرية: تكتب وقتها في Firebase */
    jobRefs.forEach(function (r) { try { r.off(); } catch (e) {} }); jobRefs = []; var d = new Date(), k = function (x) { return x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate()); };
    [["push", "_push_state/lastRun"], ["insp", "_inspector/at"], ["back", "_backup/days/" + k(d) + "/at"], ["back", "_backup/days/" + k(new Date(d - DAY)) + "/at"]].forEach(function (x) { try { var r = firebase.database().ref("egtph-apps/" + x[1]); jobRefs.push(r); r.on("value", function (s) { JR[x[1]] = true; var v = s.val(); v = typeof v === "number" ? v : Date.parse(v); if (v) { JB[x[0]] = Math.max(JB[x[0]] || 0, v); moves(); } }, function () {}); } catch (e) {} });
  }
  function ago(x) { var s = Math.max(0, Math.round((Date.now() - x) / 1e3)); return s < 5 ? t("الآن", "à l’instant") : s < 60 ? t("قبل " + s + " ث", "il y a " + s + " s") : s < 3600 ? t("قبل " + Math.round(s / 60) + " د", "il y a " + Math.round(s / 60) + " min") : when(x); }
  function bytes(n) { return n > 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : n > 1024 ? Math.round(n / 1024) + " KB" : n + " B"; }
  function moveOf(i) { /* [اللون، الحركة، النسخة، الأولوية، الوقت] */
    var A = flows(4e3).filter(function (f) { return f.i === i; }), T = tot(i), P = i === HUB ? 0 : pend(i), v = VR[i], a, b, c = "", pr = 0, up = A.filter(function (f) { return f.d === "up"; })[0], dn = A.filter(function (f) { return f.d === "down"; })[0], bad = A.some(function (f) { return f.ok === false; });
    if (P) { a = t("لم يُرسل بعد: ", "Non envoyé : ") + P; c = "wait"; pr = 6; }
    else if (bad) { a = t("طلب إلى Firebase فشل", "Échec vers Firebase"); c = "bad"; pr = 6; }
    else if (up) { a = t("↑ يرفع إلى Firebase", "↑ Envoie vers Firebase") + (up.n ? " (" + bytes(up.n) + ")" : "") + (up.p ? " · " + pn(up.p) : ""); c = "go"; pr = 5; }
    else if (dn) { a = t("↓ يجلب من Firebase", "↓ Reçoit de Firebase") + (dn.p ? " · " + pn(dn.p) : ""); c = "ok"; pr = 5; }
    else if (T && (T.lu || T.ld)) { a = [T.lu ? t("↑ آخر رفع ", "↑ envoi ") + ago(T.lu) + " (" + T.u + ")" + (T.pu ? " " + pn(T.pu) : "") : "", T.ld ? t("↓ آخر جلب ", "↓ réception ") + ago(T.ld) + " (" + T.d + ")" + (T.pd ? " " + pn(T.pd) : "") : ""].filter(Boolean).join(" · "); pr = 1; }
    else a = t("لا حركة اليوم على هذا الجهاز", "Aucun mouvement aujourd’hui sur cet appareil");
    if (!v) b = vrBusy ? t("تُفحص النسخة", "Vérification de la version") : t("النسخة لم تُفحص", "Version non vérifiée");
    else if (v.now) { b = t("⟳ يُحدَّث الآن من GitHub", "⟳ Mise à jour depuis GitHub"); c = c || "go"; pr = Math.max(pr, 5.5); }
    else if (v.old.length) { b = deploying() ? t("نسخة جديدة تُنشر الآن على GitHub", "Nouvelle version en cours de publication") : t("ناقص: ", "Incomplet : ") + v.old.length + t(" من ملفاته قديمة على هذا الجهاز", " fichier(s) ancien(s) sur cet appareil"); c = c || "wait"; pr = Math.max(pr, 4); }
    else if (v.miss) { b = t("غير محفوظ على هذا الجهاز بعد", "Pas encore enregistré sur cet appareil"); c = c || "wait"; pr = Math.max(pr, 3); }
    else b = v.got && Date.now() - v.got < 36e5 ? t("✓ حُدّث ", "✓ Mis à jour ") + ago(v.got) : t("✓ آخر نسخة", "✓ Dernière version");
    return [c || (v ? "ok" : ""), a, b, pr, T ? Math.max(T.lu, T.ld) : 0];
  }
  function edited(i) { if (!GH) return 0; var f = i === HUB ? /^(apps\.html|sw\.js|egtph-)/ : null, c = GH.commits.filter(function (x) { return x.p && x.p.some(function (p) { return f ? f.test(p) : p === folder(i); }); })[0]; return c ? c.at : 0; }
  function touched(c) { return (c.p || []).map(function (p) { return idOf(p) && p.indexOf(".") < 0 ? idOf(p) : /^(apps\.html|sw\.js|egtph-)/.test(p) ? HUB : null; }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); }
  function fresh() { var k = Object.keys(VR); return k.length ? [k.filter(function (i) { return !VR[i].old.length && !VR[i].miss; }).length, k.length] : null; }
  function moves() {
    if (sec.hidden || !g("mkMv")) return; var L = [HUB].concat(list()).map(function (i) { return { i: i, m: moveOf(i) }; }).sort(function (a, b) { return b.m[3] - a.m[3] || b.m[4] - a.m[4]; }), S = mvAll ? L : L.filter(function (x, j) { return j < 5 || x.m[3] >= 3; }), V = fresh();
    g("mkMT").textContent = t("حركة البرامج", "Mouvements des applis") + (V ? t("، محدَّث ", ", à jour ") + V[0] + "/" + V[1] : "");
    g("mkMv").innerHTML = S.map(function (x) { var e = edited(x.i); return '<li><i class="' + x.m[0] + (x.m[3] >= 5 ? " pl" : "") + '"></i><span><b>' + esc(nameOf(x.i)) + "</b><small>" + esc(x.m[1]) + "<br>" + esc(x.m[2] + (e ? t("، عُدّل ", ", modifié ") + when(e) : "")) + "</small></span></li>"; }).join("");
    g("mkAll").textContent = mvAll ? t("الأهم فقط", "L’essentiel") : t("كل البرامج", "Toutes les applis"); g("mkAll").hidden = L.length <= S.length && !mvAll;
    var oth = (live() || []).filter(function (x) { return x.d !== SV.me && x.f; }).map(function (x) { return li("go", x.dev + "، " + x.city, x.f.split(",").map(function (y) { var q = y.split(":"), n = idOf(q[0]); return n ? nameOf(n) + (+q[1] ? " ↑" + q[1] : "") + (+q[2] ? " ↓" + q[2] : "") + (+q[3] ? t(" فشل ", " échec ") + q[3] : "") : ""; }).filter(Boolean).join(" · "), ""); }).join("");
    g("mkOt").innerHTML = oth; g("mkOt").hidden = !oth;
    g("mkGT").textContent = "GitHub"; var run = running(), J = [["push", t("مهمة الإشعارات والآجال: قرأت Firebase وكتبت", "Tâche alertes et délais")], ["back", t("النسخ الاحتياطي: جلب كل القواعد وحفظها", "Sauvegarde de toutes les bases")], ["insp", t("المفتش: فحص البرامج وكتب النتيجة", "Inspecteur")]].filter(function (x) { return JB[x[0]]; });
    g("mkGh").innerHTML = (!GH ? "<li><span><small>" + esc(ghBad ? t("تعذّر الوصول إلى GitHub، يعيد وحده كل دقيقة", "GitHub injoignable, nouvel essai chaque minute") : t("يقرأ حركة GitHub", "Lecture de GitHub")) + "</small></span></li>" : "") +
      run.slice(0, 3).map(function (r) { return li("go pl", "⟳ " + runName(r.n), [what(r), isDep(r) && comOf(r) ? comOf(r).m : ""].filter(Boolean).join(" · ") || t("تعمل الآن", "En cours"), hm(r.at)); }).join("") +
      (GH ? GH.commits.slice(0, 4).map(function (c) { var w = touched(c); return li("ok", c.m, w.length ? w.map(nameOf).join("، ") : t("ملفات مشتركة", "Fichiers communs"), when(c.at)); }).join("") : "") +
      J.map(function (x) { return li(Date.now() - JB[x[0]] < 15e4 ? "go pl" : "ok", x[1], ago(JB[x[0]]), hm(JB[x[0]])); }).join("");
  }
  function sumFlow() { /* يُرسل مع النبضة: ما جرى على هذا الجهاز في آخر دقيقة ونصف */
    var o = {}; flows(9e4).forEach(function (f) { if (f.d === "look") return; var k = f.i === HUB ? "apps" : f.i, x = o[k] || (o[k] = [0, 0, 0]); x[f.ok === false ? 2 : f.d === "up" ? 0 : 1]++; }); return Object.keys(o).slice(0, 10).map(function (k) { return k + ":" + o[k].join(":"); }).join(",");
  }
  /* في المشهد: عقدتا Firebase وGitHub، وأشعة تسير في اتجاه الحركة الحقيقية فقط */
  function hubs(V, w, h, POS) {
    var wide = w > 700, al = birth < .8 ? 0 : (birth - .8) * 5 * (1 - .6 * cam.z); if (al <= .02) return; var fb = wide ? [w * .15, h * .2] : [44, 142], gh = wide ? [w * .72, h * .13] : [w - 44, 142], FW = flows(4500), run = running(), now = Date.now(), i;
    var arc = function (a, b, c, n, s) { var mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * .22 * s, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * .22 * s; cx.strokeStyle = c; cx.globalAlpha = al * .18; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.quadraticCurveTo(mx, my, b[0], b[1]); cx.stroke(); cx.globalAlpha = al * .75; cx.lineWidth = 1.2; cx.stroke();
      for (i = 0; i < n; i++) for (var j = 0; j < 5; j++) { var u = (tick * .75 + i / n) % 1 - j * .022; if (u < 0) continue; cx.globalAlpha = al * (1 - j * .19); cx.fillStyle = j ? c : "#ffffff"; cx.beginPath(); cx.arc((1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * mx + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * my + u * u * b[1], 3.1 - j * .45, 0, 6.3); cx.fill(); } };
    cx.save(); cx.globalCompositeOperation = "lighter"; var Gp = {}; FW.forEach(function (f) { var k = f.i + "|" + (f.ok === false ? "bad" : f.d); (Gp[k] = Gp[k] || []).push(f); });
    Object.keys(Gp).forEach(function (k) { var q = k.split("|"), p = POS[q[0]]; if (!p) return; var c = q[1] === "bad" ? RED : q[1] === "up" ? OR : q[1] === "down" ? "#56e6ff" : "#7f8fd0", n = Math.min(4, Gp[k].length); if (q[1] === "up" || q[1] === "bad") arc(p, fb, c, n, 1); else arc(fb, p, c, n, -1); });
    Object.keys(VR).forEach(function (k) { if (VR[k].now && POS[k]) arc(gh, POS[k], "#b99cff", 4, 1); }); var J = Object.keys(JB).some(function (k) { return now - JB[k] < 15e4; }); if (J) arc(gh, fb, "#8fd0ff", 3, 1);
    [[fb, "Firebase", "#ffb03b", FW.some(function (f) { return f.d !== "look"; }) || J], [gh, "GitHub", "#c9b6ff", run.length || J || Object.keys(VR).some(function (k) { return VR[k].now; })]].forEach(function (q) { var p = q[0], r = 13; cx.globalCompositeOperation = "lighter"; cx.fillStyle = q[2]; cx.globalAlpha = al * (q[3] ? .32 : .13); cx.beginPath(); cx.arc(p[0], p[1], r * (q[3] ? 2 + .25 * Math.sin(tick * 5) : 1.7), 0, 6.3); cx.fill(); cx.globalAlpha = al; cx.strokeStyle = q[2]; cx.lineWidth = 1.8; cx.beginPath(); for (i = 0; i < 6; i++) { var A = i * 1.0472 + (q[3] ? tick * 1.4 : .52); cx[i ? "lineTo" : "moveTo"](p[0] + Math.cos(A) * r, p[1] + Math.sin(A) * r); } cx.closePath(); cx.stroke(); cx.globalAlpha = al * .95; cx.beginPath(); cx.arc(p[0], p[1], 4.2, 0, 6.3); cx.fill(); if (q[3]) reticle(p[0], p[1], 19, q[2], al); });
    cx.globalCompositeOperation = "source-over"; cx.textAlign = "center"; var LB = lab(FW), mw = Math.min(w * .4, 230);
    var tx = function (p, L) { L.forEach(function (s, j) { if (!s) return; cx.font = (j ? "500 11.5px" : "600 13px") + ' "IBM Plex Sans Arabic",sans-serif'; if (j && cx.measureText(s).width > mw) { while (s.length > 4 && cx.measureText(s + "…").width > mw) s = s.slice(0, -1); s += "…"; } cx.direction = K.lang === "fr" || !j ? "ltr" : "rtl"; var m = cx.measureText(s).width / 2 + 3, x = Math.max(m, Math.min(w - m, p[0])); cx.globalAlpha = al; cx.lineWidth = 4; cx.strokeStyle = "#070b18"; cx.strokeText(s, x, p[1] + 38 + j * 17); cx.fillStyle = j ? "#d5e3f7" : "#ffffff"; cx.fillText(s, x, p[1] + 38 + j * 17); }); };
    tx(fb, ["Firebase"].concat(LB[0])); tx(gh, ["GitHub"].concat(LB[1])); cx.restore();
  }

  sec.addEventListener("click", function (e) { var b = e.target.closest("[data-mk]"); if (b) { sel = sel === b.dataset.mk ? null : b.dataset.mk; paint(); pickView(); return; } b = e.target.closest("[data-mk-open]"); if (b) { if (full) setFull(false); openApplication(b.dataset.mkOpen); } });
  g("mkGo").onclick = function () { check(); docs(true); security(true); }; g("mkStop").onclick = function () { still = !still; birth = 1; if (still && card) { typed = 999; type(); } paint(); start(); };
  document.addEventListener("visibilitychange", function () { if (!document.hidden) start(); }); window.addEventListener("online", check); window.addEventListener("offline", paint);
  window.addEventListener("message", function (e) { if (e.origin === location.origin && e.data && e.data.type === "egtph-net") paint(); });

  /* اللوحة تخبر المركز: رجعنا إلى الصفحة الأولى، فُتح القفل، رُفضت كلمة السر */
  K.on = { home: function () { start(); setTimeout(function () { if (near1) docs(true); }, 1500); }, unlock: function () { entered = 0; setTimeout(enter, 60); }, refused: function (e) { var x = String(e && (e.code || e.message) || ""); if (/wrong-password|invalid-credential|invalid-login|user-not-found|INVALID_LOGIN|too-many/i.test(x)) window.egtphRefused("dashboard"); } };
  function attach() {
    if (!window.firebase || !firebase.apps || !firebase.apps.length) return void setTimeout(attach, 1200);
    firebase.auth().onAuthStateChanged(function (u) {
      if (ref) { try { ref.off(); } catch (e) {} ref = null; } R = []; seen = null; logOk = null;
      if (!u) return paint();
      setTimeout(function () {
        enter(); paint(); beat(); if (!owner()) return; security(); git(); jobs0(); reach();
        try { ref = firebase.database().ref("_log").orderByChild("at").limitToLast(400); ref.on("value", function (s) { var a = [], ks = {}; s.forEach(function (c) { var v = c.val(); if (v && v.at) { a.push(parse(v)); ks[c.key] = v; } }); if (seen) Object.keys(ks).forEach(function (k) { var y; if (!seen[k] && (y = parse(ks[k])).k === "open") beams.push({ id: y.app, at: Date.now() }); }); seen = ks; R = a; logOk = true; paint(); warn(); }, function () { logOk = false; paint(); }); } catch (e) { logOk = false; paint(); }
      }, 400);
    });
  }
  /* الوثائق والفحوص تُقرأ عندما يصل المسير إلى المركز، لا مع كل فتح للوحة */
  function reach(f) { if (near1) { docs(f); security(f); } }
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { var x = e.some(function (y) { return y.isIntersecting; }); if (x && !near1) { near1 = true; reach(); } near1 = x; }, { rootMargin: "300px" }).observe(sec); else near1 = true;
  setInterval(function () { if (!K.active) reach(); }, 6e4); g("mkDA").onclick = function () { dcAll = !dcAll; top3(); };
  setInterval(beat, 6e4); setInterval(function () { if (running().length || Date.now() - ghAt > 15e4) git(); }, 5e4); setInterval(function () { if (vis && !document.hidden && !K.active) moves(); }, 5e3);
  if (FL) FL.on(function () { if (!K.active && !document.hidden) { moves(); if (calm || still) draw(); } }); g("mkAll").onclick = function () { mvAll = !mvAll; moves(); }; document.addEventListener("visibilitychange", function () { if (!document.hidden) { beat(); git(); } });
  setTimeout(function () { var a = g("authGate"); if (!K.user && a && a.classList.contains("show")) try { post("knock", { k: "gate", w: "dashboard" }).catch(function () {}); } catch (e) {} }, 5000);
  attach(); setInterval(function () { if (vis && !document.hidden && !K.active) check(); else paint(); }, 3e5);
  window.egMarkaz = { K: K, DC: DC, docs: function (f) { DC.S = f; }, needs: needs, unread: unread, ours: ours, ck: function (c) { CK = c; paint(); warn(); }, ckList: ckList, near: function () { near1 = true; }, paint: paint, git0: function () { ghAt = 0; ghBusy = false; git(); }, gh: function (d, v) { GH = d; ghAt = Date.now(); vrFor = d.head; if (v) VR = v; paint(); need(); }, lab: function () { return lab(flows(4500)); }, moveOf: moveOf, versions: versions, sha: sha, job: function (k, v) { JB[k] = v; moves(); }, sv: function (d) { SV = d; svAt = Date.now(); svBad = false; paint(); warn(); }, risk: risk, tries: tries, rows: function (a) { R = a.map(parse); logOk = true; paint(); warn(); }, set: function (w, d, ai) { W = w; D = d; AI = ai; at = Date.now(); busy = false; paint(); warn(); }, check: check, verdict: verdict, enter: enter, pick: function (i) { sel = i; paint(); pickView(); }, full: setFull, step: step, draw: draw, cam: cam };
};
