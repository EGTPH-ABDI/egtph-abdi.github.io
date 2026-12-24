/* EGTPH — كلمة السر الواحدة لكل البرامج: تغييرها من اللوحة، واسترجاعها إذا نُسيت (24/12/2026)
   - كل برنامج له مشروع Firebase مستقل، وكلمة السر واحدة فيها كلها. التغيير يتم في كلها أو لا يتم في أي منها:
     تُفحص الكلمة الحالية في كل المشاريع أولاً، ثم تُغيَّر واحداً واحداً، وأي فشل يُرجع ما تغيّر إلى الكلمة القديمة.
   - لا تُحفظ كلمة السر هنا ولا تُرسل إلا إلى Google (Firebase Authentication).
   - النسيان: Face ID إن كان يحفظها على هذا الجهاز، وإلا رسالة استرجاع من كل مشروع إلى بريد المالك. */
(function (global) {
  "use strict";
  var IDT = "https://identitytoolkit.googleapis.com/v1/accounts:";
  var MIN = 8;

  function api(fn, key, body, lang) {
    var h = { "Content-Type": "application/json" };
    if (lang) h["X-Firebase-Locale"] = lang;
    return fetch(IDT + fn + "?key=" + key, { method: "POST", headers: h, body: JSON.stringify(body) }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.ok) return d;
        throw { code: String((d.error && d.error.message) || "HTTP_" + r.status) };
      });
    }, function () { throw { code: "NETWORK" }; });
  }
  function signIn(p, email, pw) { return api("signInWithPassword", p.key, { email: email, password: pw, returnSecureToken: true }); }
  function setPw(p, idToken, pw) { return api("update", p.key, { idToken: idToken, password: pw, returnSecureToken: true }); }
  function sendReset(p, email, lang) { return api("sendOobCode", p.key, { requestType: "PASSWORD_RESET", email: email }, lang || "ar"); }
  function wrongPw(c) { return /INVALID_LOGIN_CREDENTIALS|INVALID_PASSWORD|EMAIL_NOT_FOUND/.test(c || ""); }

  /* المشاريع بلا تكرار: برنامجان على نفس المشروع (التسيير والفواتير) = تغيير واحد. اللوحة أولاً في القائمة، وتُغيَّر أخيراً */
  function projects(cfg) {
    var by = {}, out = [{ id: "apps", ids: [], key: cfg.mainKey, main: true, proj: "egtph-apps" }];
    cfg.apps.forEach(function (a) {
      if (by[a.key]) { by[a.key].ids.push(a.id); return; }
      var p = by[a.key] = { id: a.id, ids: [a.id], key: a.key, db: a.db, proj: (/^https:\/\/(.+?)-default-rtdb/.exec(a.db || "") || [])[1] || a.id };
      out.push(p);
    });
    return out;
  }
  /* قواعد إضافية أضافها المسير في «ملف المؤسسة» (كل قاعدة = مشروع آخر بنفس الحساب) */
  function extras(list, dossierToken) {
    var d = list.filter(function (p) { return p.id === "dossier"; })[0];
    if (!d || !dossierToken) return Promise.resolve([]);
    return fetch(d.db + "/egtph/dossier/settings/bases.json?auth=" + encodeURIComponent(dossierToken)).then(function (r) {
      if (!r.ok) throw { code: "BASES" };
      return r.json();
    }, function () { throw { code: "NETWORK" }; }).then(function (b) {
      return Object.keys(b || {}).map(function (i) { return [+i, b[i]]; }).filter(function (x) {
        return x[0] > 0 && x[1] && /^AIza/.test(x[1].key || "") && !list.some(function (p) { return p.key === x[1].key; });
      }).map(function (x) { return { id: "dossier_b" + x[0], ids: ["dossier_b" + x[0]], key: x[1].key, extra: x[0], proj: x[1].label || "" }; });
    });
  }

  /* فحص: من يقبل هذه الكلمة؟ */
  function check(list, email, pw, step) {
    return Promise.all(list.map(function (p) {
      return signIn(p, email, pw).then(function (d) { p.tok = d; p.st = "ok"; p.err = ""; }, function (e) { p.tok = null; p.err = e.code; p.st = wrongPw(e.code) ? "bad" : "fail"; })
        .then(function () { if (step) step(p); });
    })).then(function () { return list; });
  }

  /* التغيير: كله أو لا شيء. only = المشاريع التي قبلت الكلمة الحالية. يُرجع {ok, code, at, stuck} */
  function changeAll(list, newPw, step) {
    var done = [], order = list.filter(function (p) { return !p.main; }).concat(list.filter(function (p) { return p.main; }));
    var i = 0;
    function next() {
      if (i >= order.length) return Promise.resolve({ ok: true });
      var p = order[i++];
      p.st = "work"; if (step) step(p);
      return setPw(p, p.tok.idToken, newPw).then(function (d) {
        /* الجلسة الجديدة تأتي مع الرد؛ إن لم تأتِ ندخل بالكلمة الجديدة */
        if (d && d.idToken) return d;
        return signIn(p, p.email, newPw);
      }).then(function (d) { p.neu = d; p.st = "done"; done.push(p); if (step) step(p); return next(); });
    }
    return next().catch(function (e) {
      var bad = order[i - 1]; bad.st = "fail"; bad.err = e.code; if (step) step(bad);
      /* فشل بلا رد (انقطاع الشبكة): ربما تغيّرت فعلاً، فنتأكد قبل الإرجاع */
      var unsure = e.code === "NETWORK" ? signIn(bad, bad.email, newPw).then(function (d) { bad.neu = d; done.push(bad); }, function (x) { if (!wrongPw(x.code)) bad.unknown = true; }) : Promise.resolve();
      return unsure.then(function () {
        var stuck = bad.unknown ? [bad] : [];
        return done.reduce(function (q, p) {
          return q.then(function () {
            return setPw(p, p.neu.idToken, p.oldPw).then(function () { p.st = "back"; }, function () { p.st = "stuck"; stuck.push(p); }).then(function () { if (step) step(p); });
          });
        }, Promise.resolve()).then(function () { return { ok: false, code: e.code, at: bad, stuck: stuck }; });
      });
    });
  }

  var CORE = { projects: projects, extras: extras, check: check, changeAll: changeAll, sendReset: sendReset, MIN: MIN };
  if (typeof document === "undefined") { global.EGPWCore = CORE; return; }

  // ───────────────────────── الواجهة ─────────────────────────
  var C = null, box = null, L = [], busy = false;
  function t(a, f) { return C.t(a, f); }
  function E(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function $(id) { return document.getElementById(id); }
  function nameOf(p) {
    if (p.main) return t("لوحة التحكم", "Tableau de bord");
    if (p.extra) return t("ملف المؤسسة، قاعدة ", "Dossier, base ") + (p.extra + 1);
    return p.ids.map(C.label).join(t(" و", " et "));
  }
  function why(c) {
    c = String(c || "");
    if (c === "NETWORK") return t("لا يوجد اتصال بالإنترنت", "pas de connexion Internet");
    if (wrongPw(c)) return t("كلمة السر فيه مختلفة", "mot de passe différent");
    if (/TOO_MANY|EXCEED_LIMIT|QUOTA/.test(c)) return t("محاولات كثيرة، انتظر بضع دقائق", "trop d’essais, patientez quelques minutes");
    if (/WEAK_PASSWORD|DOES_NOT_MEET/.test(c)) return t("كلمة السر الجديدة ضعيفة", "nouveau mot de passe trop faible");
    if (/USER_DISABLED/.test(c)) return t("الحساب موقوف", "compte désactivé");
    if (/CREDENTIAL_TOO_OLD|TOKEN_EXPIRED/.test(c)) return t("انتهت الجلسة، أعد المحاولة", "session expirée, réessayez");
    return c;
  }
  var CSS = "#egpw{position:fixed;inset:0;z-index:1005;background:rgba(4,6,12,.82);display:grid;place-items:end center;overflow:auto;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}" +
    "#egpw .c{width:min(480px,100%);max-height:100%;overflow:auto;background:#fbfaf7;color:#1c2330;border-radius:22px 22px 0 0;padding:18px 18px calc(22px + env(safe-area-inset-bottom));font-family:inherit;text-align:start}" +
    "@media(min-width:560px){#egpw{place-items:center}#egpw .c{border-radius:22px}}" +
    "#egpw .h{display:flex;align-items:center;gap:10px;margin-bottom:12px}#egpw h2{flex:1;margin:0;font-size:1.12rem;font-weight:700;color:#1c2330}" +
    "#egpw button{font:inherit;cursor:pointer;min-height:46px;border-radius:12px;border:1px solid #d5d2c8;background:#fff;color:#1c2330;padding:9px 14px;font-weight:600}" +
    "#egpw button:disabled{opacity:.55;cursor:default}#egpw .x{min-height:40px;padding:6px 12px}#egpw .g{width:100%;background:#1c2330;color:#fff;border-color:#1c2330;margin-top:12px}#egpw .w{width:100%;margin-top:8px}" +
    "#egpw .lnk{border:0;background:none;color:#1d5fa8;text-decoration:underline;width:100%;margin-top:4px}" +
    "#egpw label{display:block;margin:12px 0 5px;font-size:.9rem;color:#4b5362}#egpw .f{position:relative}" +
    "#egpw input{width:100%;box-sizing:border-box;min-height:48px;font-size:16px;font-family:inherit;border:1px solid #c9c6bb;border-radius:12px;background:#fff;color:#1c2330;padding:10px 12px;direction:ltr;text-align:left}#egpw .f input{padding-right:76px}" +
    "#egpw .f button{position:absolute;right:5px;top:5px;min-height:38px;border:0;background:#f0eee7;padding:4px 12px;font-size:.85rem}" +
    "#egpw input:focus{outline:2px solid #1d5fa8;outline-offset:1px}#egpw p{margin:6px 0;line-height:1.7;font-size:.95rem;color:#3a4252}#egpw .m{min-height:1.4em;font-weight:600}#egpw .m.no{color:#a3231c}#egpw .m.ok{color:#17663a}" +
    "#egpw ul{list-style:none;margin:12px 0 0;padding:0;border:1px solid #e3e0d6;border-radius:14px;background:#fff}#egpw li{display:flex;align-items:center;gap:10px;padding:10px 12px;font-size:.93rem;color:#1c2330}#egpw li+li{border-top:1px solid #efece4}" +
    "#egpw li b{flex:1;font-weight:600}#egpw li small{display:block;font-weight:400;color:#5a6271;font-size:.8rem;direction:ltr;text-align:start;overflow-wrap:anywhere}#egpw li span{font-size:.86rem;font-weight:600;color:#5a6271;text-align:end}#egpw li .ok{color:#17663a}#egpw li .no{color:#a3231c}#egpw li button{min-height:38px;padding:4px 10px;font-size:.85rem}";
  var ST = {
    ok: ["الكلمة الحالية صحيحة", "mot de passe actuel correct", "ok"], work: ["جارٍ التغيير…", "modification…", ""], done: ["✓ تغيّرت", "✓ modifié", "ok"], back: ["أُرجعت القديمة", "ancien rétabli", ""],
    stuck: ["⚠️ بقيت فيه الجديدة", "⚠️ nouveau conservé", "no"], sent: ["أُرسلت الرسالة", "e-mail envoyé", "ok"], match: ["✓ جاهز", "✓ prêt", "ok"], wait: ["لم تُغيَّر بعد", "pas encore modifié", ""], "": ["", "", ""]
  };

  function shell(title, html) {
    if (!box) {
      var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s);
      box = document.createElement("div"); box.id = "egpw"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); document.body.appendChild(box);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box && !box.hidden) close(); });
    }
    box.hidden = false; box.style.display = ""; box.dir = C.lang() === "fr" ? "ltr" : "rtl";
    box.innerHTML = '<div class="c"><div class="h"><h2>' + E(title) + '</h2><button type="button" class="x" id="pwX">' + E(t("رجوع", "Retour")) + "</button></div>" + html + "</div>";
    $("pwX").onclick = close;
    box.querySelectorAll("[data-eye]").forEach(function (b) {
      b.onclick = function () { var i = $(b.dataset.eye), show = i.type === "password"; i.type = show ? "text" : "password"; b.textContent = show ? t("إخفاء", "Masquer") : t("إظهار", "Afficher"); };
    });
  }
  function close() { if (busy) { say(t("انتظر حتى تنتهي العملية.", "Patientez jusqu’à la fin."), ""); return; } if (box) { box.innerHTML = ""; box.hidden = true; box.style.display = "none"; } L = []; }
  function say(m, k) { var e = $("pwM"); if (e) { e.textContent = m; e.className = "m " + (k || ""); } }
  function field(id, label, ac) { return '<label for="' + id + '">' + E(label) + '</label><div class="f"><input type="password" id="' + id + '" autocomplete="' + ac + '" autocapitalize="off" autocorrect="off" spellcheck="false"><button type="button" data-eye="' + id + '">' + E(t("إظهار", "Afficher")) + "</button></div>"; }
  function lock(v) { busy = v; if (box) box.querySelectorAll("button:not(#pwX),input").forEach(function (b) { b.disabled = v; }); }
  function paint(btn) {
    var u = $("pwL"); if (!u) return;
    u.hidden = false;
    u.innerHTML = L.map(function (p, i) {
      var s = ST[p.st] || (p.st === "bad" || p.st === "fail" ? [why(p.err), why(p.err), "no"] : ["…", "…", ""]);
      return "<li><b>" + E(nameOf(p)) + (btn && p.proj ? "<small>" + E(p.proj) + "</small>" : "") + '</b><span class="' + s[2] + '">' + E(t(s[0], s[1])) + "</span>" + (btn && p.st !== "match" ? '<button type="button" data-re="' + i + '">' + E(p.st === "sent" ? t("إعادة", "Renvoyer") : t("إرسال", "Envoyer")) + "</button>" : "") + "</li>";
    }).join("");
  }
  function newOk(a, b, old) {
    if (a.length < MIN) return t("كلمة السر الجديدة: " + MIN + " أحرف على الأقل.", "Nouveau mot de passe : " + MIN + " caractères minimum.");
    if (/^\s|\s$/.test(a)) return t("لا تبدأ كلمة السر ولا تنتهِ بمسافة.", "Pas d’espace au début ni à la fin.");
    if (a !== b) return t("الكلمتان الجديدتان غير متطابقتين.", "Les deux nouveaux mots de passe diffèrent.");
    if (old && a === old) return t("الكلمة الجديدة هي نفسها الحالية.", "Le nouveau mot de passe est identique à l’actuel.");
    return "";
  }

  // ── تغيير كلمة السر
  function change() {
    var fc = C.canFace(), old = null;
    shell(t("تغيير كلمة السر", "Changer le mot de passe"),
      "<p>" + E(t("كلمة سر واحدة للوحة ولكل البرامج. تتغير فيها كلها مرة واحدة.", "Un seul mot de passe pour le tableau et toutes les applications, modifié partout en une fois.")) + "</p>" +
      '<form id="pwF"><input type="text" autocomplete="username" value="' + E(C.email) + '" style="display:none">' +
      '<div id="pwOldBox">' + field("pwOld", t("كلمة السر الحالية", "Mot de passe actuel"), "current-password") + "</div>" +
      (fc ? '<button type="button" class="w" id="pwFace">' + E(t("لا أتذكرها: خذها بـ Face ID", "Oublié : la récupérer avec Face ID")) + "</button>" : "") +
      field("pwN1", t("كلمة السر الجديدة", "Nouveau mot de passe"), "new-password") + field("pwN2", t("أعد كتابة الجديدة", "Répétez le nouveau"), "new-password") +
      '<button type="submit" class="g" id="pwGo">' + E(t("تغيير في كل البرامج", "Modifier partout")) + "</button></form>" +
      '<p class="m" id="pwM" aria-live="polite"></p><ul id="pwL" hidden></ul><div id="pwA"></div>' +
      '<button type="button" class="lnk" id="pwFg">' + E(t("نسيت كلمة السر الحالية", "Mot de passe actuel oublié")) + "</button>");
    if (fc) $("pwFace").onclick = function () {
      say(t("جارٍ فتح Face ID…", "Ouverture de Face ID…"));
      C.faceGet().then(function (x) { old = x.pw; $("pwOldBox").hidden = true; $("pwFace").hidden = true; say(t("✓ أُخذت الكلمة الحالية من Face ID. اكتب الجديدة.", "✓ Mot de passe actuel récupéré. Saisissez le nouveau."), "ok"); $("pwN1").focus(); })
        .catch(function (e) { say(C.faceErr(e), "no"); });
    };
    $("pwFg").onclick = function () { if (!busy) forgot(); };
    $("pwF").onsubmit = function (ev) {
      ev.preventDefault(); if (busy) return;
      var o = old || $("pwOld").value, a = $("pwN1").value, b = $("pwN2").value;
      $("pwA").innerHTML = "";
      if (!o) return say(t("اكتب كلمة السر الحالية.", "Saisissez le mot de passe actuel."), "no");
      var bad = newOk(a, b, o); if (bad) return say(bad, "no");
      run(o, a);
    };
  }
  function run(o, a) {
    L = projects(C); lock(true); say(t("أتحقق من الكلمة الحالية في كل البرامج…", "Vérification dans toutes les applications…")); paint();
    var main = L[0];
    /* محاولة سابقة توقفت في الوسط: مشروع يقبل الكلمة الجديدة أصلاً يُعدّ منتهياً */
    function already(list) {
      var b = list.filter(function (p) { return p.st === "bad"; });
      return check(b, C.email, a).then(function () { b.forEach(function (p) { if (p.st === "ok") { p.st = "done"; p.neu = p.tok; } }); });
    }
    check([main], C.email, o, function () { paint(); }).then(function () {
      if (main.st === "bad") throw { stop: t("كلمة السر الحالية غير صحيحة. لم يتغير شيء.", "Mot de passe actuel incorrect. Rien n’a été modifié.") };
      if (main.st !== "ok") throw { stop: t("لم يتغير شيء: ", "Rien n’a été modifié : ") + why(main.err) + "." };
      return check(L.slice(1), C.email, o, function () { paint(); }).then(function () { return already(L.slice(1)); });
    }).then(function () {
      var d = L.filter(function (p) { return p.id === "dossier"; })[0];
      return extras(L, d && d.tok && d.tok.idToken).then(function (x) { if (!x.length) return; L = L.concat(x); return check(x, C.email, o, function () { paint(); }).then(function () { return already(x); }); });
    }).then(function () {
      paint();
      var fail = L.filter(function (p) { return p.st === "fail"; }), diff = L.filter(function (p) { return p.st === "bad"; });
      if (fail.length) throw { stop: t("لم يتغير شيء، تعذّر الوصول إلى: ", "Rien n’a été modifié, inaccessible : ") + fail.map(nameOf).join("، ") + "." };
      if (!diff.length) return apply(o, a);
      lock(false);
      say(t("لم يتغير شيء بعد. كلمة السر مختلفة في: ", "Rien n’est encore modifié. Mot de passe différent dans : ") + diff.map(nameOf).join("، "), "no");
      $("pwA").innerHTML = '<button type="button" class="w" id="pwRest">' + E(t("غيّر البقية، وأرسل رسالة استرجاع لهذه", "Modifier les autres et envoyer un e-mail pour celles-ci")) + "</button>";
      $("pwRest").onclick = function () {
        $("pwA").innerHTML = ""; lock(true);
        apply(o, a, diff);
      };
    }).catch(function (e) { lock(false); paint(); if (main.st === "bad") $("pwL").hidden = true; say(e.stop || t("لم يتغير شيء: ", "Rien n’a été modifié : ") + why(e.code || e), "no"); });
  }
  function apply(o, a, diff) {
    var good = L.filter(function (p) { return p.st === "ok"; });
    good.forEach(function (p) { p.oldPw = o; p.email = C.email; });
    say(t("جارٍ التغيير، لا تغلق الصفحة…", "Modification en cours, ne fermez pas la page…"));
    return changeAll(good, a, function () { paint(); }).then(function (r) {
      if (!r.ok) {
        lock(false); paint();
        if (r.stuck.length) say(t("توقف التغيير عند «", "Arrêt sur « ") + nameOf(r.at) + t("» (", " » (") + why(r.code) + t("). قد تكون الكلمة الجديدة بقيت في: ", "). Le nouveau mot de passe est peut-être resté dans : ") + r.stuck.map(nameOf).join("، ") + t(". أعد المحاولة بنفس الكلمتين.", ". Réessayez avec les mêmes mots de passe."), "no");
        else say(t("لم تتغير كلمة السر. السبب في «", "Mot de passe inchangé. Cause, « ") + nameOf(r.at) + t("»: ", " » : ") + why(r.code) + t(". بقيت القديمة في كل البرامج.", ". L’ancien reste valable partout."), "no");
        return;
      }
      return C.relogin(C.email, a).catch(function () { return false; }).then(function (inOk) {
        if (diff && diff.length) return Promise.all(diff.map(function (p) { return sendReset(p, C.email, C.lang()).then(function () { p.st = "sent"; }, function (e) { p.st = "fail"; p.err = e.code; }); })).then(function () { return inOk; });
        return inOk;
      }).then(function (inOk) {
        lock(false); finish(a, inOk, diff);
      });
    });
  }
  function finish(pw, inOk, diff) {
    L.forEach(function (p) { if (p.extra && (p.neu || p.tok)) C.saveSession(p.ids[0], p.neu || p.tok); });
    var face = C.faceOn();
    shell(t("تغيّرت كلمة السر", "Mot de passe modifié"),
      '<p class="m ok" id="pwM">' + E(t("✓ الكلمة الجديدة تعمل الآن في اللوحة وفي البرامج المعلَّمة ✓.", "✓ Le nouveau mot de passe est actif dans le tableau et les applications marquées ✓.")) + "</p>" +
      (diff && diff.length ? "<p>" + E(t("في البرامج الأخرى: افتح رسالة الاسترجاع في بريدك واكتب نفس الكلمة الجديدة.", "Pour les autres : ouvrez l’e-mail reçu et saisissez le même mot de passe.")) + "</p>" : "") +
      "<p>" + E(t("الأجهزة الأخرى تطلب الكلمة الجديدة مرة واحدة.", "Les autres appareils demanderont le nouveau mot de passe une fois.")) + "</p>" +
      (inOk ? "" : "<p>" + E(t("سجّل الدخول الآن بالكلمة الجديدة.", "Reconnectez-vous avec le nouveau mot de passe.")) + "</p>") + '<ul id="pwL"></ul>' +
      (face && inOk ? '<button type="button" class="g" id="pwV">' + E(t("حفظ الجديدة لـ Face ID على هذا الجهاز", "Enregistrer pour Face ID sur cet appareil")) + "</button>" : "") +
      '<button type="button" class="w" id="pwOk">' + E(t("تم", "Terminé")) + "</button>");
    paint(); $("pwOk").onclick = close;
    if ($("pwV")) $("pwV").onclick = function () { var b = this; b.disabled = true; C.faceSave().then(function () { b.textContent = t("✓ حُفظت لـ Face ID", "✓ Enregistré pour Face ID"); }).catch(function (e) { b.disabled = false; say(C.faceErr(e), "no"); }); };
  }

  // ── نسيت كلمة السر
  function forgot() {
    L = projects(C); L.forEach(function (p) { p.st = ""; });
    var fc = C.canFace();
    shell(t("نسيت كلمة السر", "Mot de passe oublié"),
      (fc ? "<p>" + E(t("هذا الجهاز يحفظها بـ Face ID، فلا تحتاج إلى البريد.", "Cet appareil la conserve avec Face ID, pas besoin d’e-mail.")) + '</p><button type="button" class="g" id="pwByFace">' + E(t("تغييرها بـ Face ID", "La changer avec Face ID")) + '</button><p style="margin-top:16px">' + E(t("أو بالبريد:", "Ou par e-mail :")) + "</p>" : "") +
      "<p>" + E(t("1. اضغط «إرسال الرسائل». تصلك رسالة لكل برنامج على ", "1. Envoyez les e-mails. Vous en recevrez un par application à ")) + '<bdi dir="ltr">' + E(C.shownEmail()) + "</bdi>" + E(t("، وابحث أيضاً في «Spam».", " (vérifiez aussi les spams).")) + " " + E(t("اسم المشروع مكتوب تحت كل برنامج، وتجده في بريد المرسل.", "Le nom du projet, sous chaque application, figure dans l’adresse de l’expéditeur.")) + "</p>" +
      "<p>" + E(t("2. افتح كل رسالة واضغط الرابط، واكتب نفس الكلمة الجديدة في كل مرة.", "2. Ouvrez chaque lien et saisissez le même nouveau mot de passe.")) + "</p>" +
      "<p>" + E(t("3. ارجع إلى هنا واكتبها لنتأكد من كل البرامج.", "3. Revenez ici et saisissez-le pour tout vérifier.")) + "</p>" +
      '<button type="button" class="' + (fc ? "w" : "g") + '" id="pwSend">' + E(t("إرسال الرسائل", "Envoyer les e-mails")) + '</button><ul id="pwL" hidden></ul>' +
      '<form id="pwF"><input type="text" autocomplete="username" value="' + E(C.email) + '" style="display:none">' + field("pwN1", t("كلمة السر الجديدة، بعد فتح الروابط", "Nouveau mot de passe, après les liens"), "new-password") +
      '<button type="submit" class="w">' + E(t("تحقق وادخل", "Vérifier et entrer")) + '</button></form><p class="m" id="pwM" aria-live="polite"></p>');
    if (fc) $("pwByFace").onclick = function () { change(); $("pwFace").click(); };
    function mail(ps) {
      if (busy) return; lock(true); say(t("جارٍ الإرسال…", "Envoi…"));
      return ps.reduce(function (q, p) { return q.then(function () { return sendReset(p, C.email, C.lang()).then(function () { p.st = "sent"; }, function (e) { p.st = "fail"; p.err = e.code; }).then(function () { paint(true); }); }); }, Promise.resolve()).then(function () {
        lock(false); wire(); var bad = ps.filter(function (p) { return p.st === "fail"; });
        if (bad.length) say(t("لم تُرسل إلى: ", "Non envoyé : ") + bad.map(nameOf).join("، ") + " (" + why(bad[0].err) + ")", "no"); else say(t("✓ أُرسلت. افتح بريدك.", "✓ Envoyé. Ouvrez votre messagerie."), "ok");
      });
    }
    function wire() { box.querySelectorAll("[data-re]").forEach(function (b) { b.onclick = function () { mail([L[+b.dataset.re]]); }; }); }
    $("pwSend").onclick = function () { mail(L.filter(function (p) { return p.st !== "match"; })); };
    $("pwF").onsubmit = function (ev) {
      ev.preventDefault(); if (busy) return;
      var a = $("pwN1").value; if (!a) return say(t("اكتب كلمة السر الجديدة.", "Saisissez le nouveau mot de passe."), "no");
      lock(true); say(t("أتحقق من كل البرامج…", "Vérification…"));
      check(L, C.email, a).then(function () {
        var d = L.filter(function (p) { return p.id === "dossier"; })[0];
        if (!d || !d.tok || L.some(function (p) { return p.extra; })) return;
        return extras(L, d.tok.idToken).then(function (x) { L = L.concat(x); return check(x, C.email, a); }, function () {});
      }).then(function () {
        var left = L.filter(function (p) { return p.st !== "ok"; });
        L.forEach(function (p) { p.st = p.st === "ok" ? "match" : p.st === "bad" ? "wait" : p.st; });
        if (left.length) { lock(false); paint(true); wire(); return say(t("بقي " + left.length + ": افتح رسائلها واكتب نفس الكلمة، ثم أعد التحقق.", "Reste " + left.length + " : ouvrez leurs e-mails, puis revérifiez."), "no"); }
        return C.relogin(C.email, a).catch(function () { return false; }).then(function (ok) { L.forEach(function (p) { p.st = "done"; }); lock(false); finish(a, ok); });
      });
    };
  }

  global.EGPW = {
    core: CORE,
    setup: function (cfg) { C = cfg; },
    open: function (mode) { if (!C) return; if (C.viewer()) return C.toast(t("حساب العرض لا يغيّر كلمة السر.", "Le compte lecture ne peut pas changer le mot de passe.")); C.email = C.getEmail(); mode === "forgot" ? forgot() : change(); }
  };
})(typeof window !== "undefined" ? window : globalThis);
