/* EGTPH — «دفتر الحقائق» للمساعد الذكي: أرقام يحسبها البرنامج نفسه بدواله، لا الذكاء.
   EGTPHFacts.get()  → {sum:[أسطر عامة], items:[{n:اسم, k:نوع, t:نص}], btn:[[عنوان الزر, دالة ترجع نصاً]]}
   EGTPHFacts.find(سؤال, get) → العناصر المذكورة بالاسم في السؤال
   EGTPHFacts.checks() → أخطاء مؤكدة وجدها الكود   ·   EGTPHFacts.unknown(جواب, مرجع) → أرقام في جواب الذكاء لا توجد في البيانات
   قراءة فقط: لا يكتب شيئاً ولا يتصل بالإنترنت. برنامج جديد ← قارئ جديد في APPS. */
(function () {
  "use strict";
  if (window.EGTPHFacts) return;
  var A = function (v) { return Array.isArray(v) ? v.filter(Boolean) : v && typeof v === "object" ? Object.keys(v).map(function (k) { return v[k]; }).filter(Boolean) : []; };
  var N = function (v) { v = parseFloat(v); return isFinite(v) ? v : 0; };
  var c2 = function (x) { x = N(x); return Math.sign(x) * Math.round(Number((Math.abs(x) * 100).toPrecision(15))) / 100; };
  function M(x) { x = c2(x); var s = Math.abs(x).toFixed(2).split("."); return (x < 0 ? "-" : "") + s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + s[1] + " دج"; }
  function Qy(x) { return String(Math.round(N(x) * 100) / 100).replace(".", ","); }
  function D(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ""); return m ? m[3] + "/" + m[2] + "/" + m[1] : s || "بلا تاريخ"; }
  function now() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function left(s) { return /^\d{4}-\d\d-\d\d/.test(s || "") ? Math.round((Date.parse(s.slice(0, 10)) - Date.parse(now())) / 864e5) : null; }
  function exp(s) { var n = left(s); return n === null ? "بلا تاريخ" : n < 0 ? "انتهت منذ " + -n + " يوم (" + D(s) + ")" : n === 0 ? "تنتهي اليوم" : "باقي " + n + " يوم (" + D(s) + ")"; }
  var L = function (t, l, none) { return l.length ? "**" + t + "**\n" + l.map(function (x) { return "- " + x; }).join("\n") : none || t + ": لا شيء."; };
  var add = function (l, f) { return l.reduce(function (s, x) { return s + N(f(x)); }, 0); };
  var desc = function (f) { return function (a, b) { return f(b) - f(a); }; };
  function dup(l, key, name) { var s = {}, o = []; l.forEach(function (x) { var k = key(x); if (!k) return; if (s[k]) o.push(name(x, s[k])); else s[k] = x; }); return o; }
  var pend = function (x) { return x && x.priceStatus === "pending"; };

  // كل قارئ: get() للحقائق، chk() للأخطاء المؤكدة. أي متغير غير موجود = يُتجاهل البرنامج
  var APPS = {
    gestion: {
      get: function () {
        var cl = A(clients).filter(function (c) { return c.name; }).map(function (c) { var t = getCT(c.id), last = A(payments).concat(A(advances).filter(function (a) { return a.status !== "X"; })).filter(function (p) { return p.clientId === c.id; }).map(function (p) { return p.date || ""; }).sort().pop(); return { n: c.name, b: t.balance, t: t, last: last, rec: A(records).filter(function (r) { return r.clientId === c.id; }) }; });
        var sp = A(suppliers).filter(function (s) { return s.name; }).map(function (s) { return { n: s.name, t: getSupDebt(s.id) }; });
        var owe = cl.filter(function (x) { return x.b > .005; }).sort(desc(function (x) { return x.b; })), due = sp.filter(function (x) { return x.t.balance > .005; }).sort(desc(function (x) { return x.t.balance; })), od = []; try { od = EGU2.openDays(); } catch (e) {}
        var st = A(stockItems), T = now(), ym = T.slice(0, 7), inM = A(payments).concat(A(advances).filter(function (a) { return a.status !== "X"; })).filter(function (p) { return String(p.date).slice(0, 7) === ym; });
        var trips = A(entries).filter(function (e) { return e.date === T && (e.type === "truck" || e.type === "machine"); });
        return {
          sum: ["مجموع المستحق عند العملاء: " + M(add(owe, function (x) { return x.b; })) + " عند " + owe.length + " عميل", "مجموع ما علينا للموردين: " + M(add(due, function (x) { return x.t.balance; })) + " لـ " + due.length + " مورد", "تحصيل هذا الشهر: " + M(add(inM, function (p) { return p.amount; })) + " في " + inM.length + " عملية", "أيام مفتوحة لم تُحفظ: " + od.length],
          items: cl.map(function (x) { return { n: x.n, k: "عميل", t: "الأعمال " + M(x.t.tot) + "، المدفوع " + M(x.t.totalPaid) + "، " + (x.b < -.005 ? "دفع زيادة " + M(-x.b) : "الباقي عليه " + M(x.b)) + (x.last ? "، آخر دفعة " + D(x.last) : "، لا دفعات") + (x.t.trips ? "، رحلات " + Qy(x.t.trips) : "") + (x.t.hours ? "، ساعات " + Qy(x.t.hours) : "") + (x.rec.length ? "، سجلاته: " + x.rec.slice(0, 8).map(function (r) { return (r.name || "بلا اسم") + " " + M(getRT(r.id).amount); }).join("؛ ") : "") }; })
            .concat(sp.map(function (x) { return { n: x.n, k: "مورد", t: "الفواتير والدين السابق " + M(x.t.totalDebt) + "، دفعنا " + M(x.t.paid) + "، " + (x.t.balance < -.005 ? "لنا عنده " + M(-x.t.balance) : "باقي له " + M(x.t.balance)) }; }))
            .concat(st.map(function (s) { return { n: s.name || "", k: "مخزون", t: "الكمية " + Qy(s.qty) + " " + (s.unit || "") + (N(s.minQty) ? "، الحد الأدنى " + Qy(s.minQty) : "") }; })),
          btn: [["من عليه ديون؟", function () { return L("العملاء الذين عليهم مبالغ: " + M(add(owe, function (x) { return x.b; })), owe.slice(0, 25).map(function (x) { return x.n + ": **" + M(x.b) + "**" + (x.last ? "، آخر دفعة " + D(x.last) : "، لم يدفع شيئاً"); }), "لا أحد عليه مبلغ."); }],
            ["ماذا علينا للموردين؟", function () { return L("علينا للموردين: " + M(add(due, function (x) { return x.t.balance; })), due.slice(0, 25).map(function (x) { return x.n + ": **" + M(x.t.balance) + "**"; }), "لا دين علينا لأي مورد."); }],
            ["رحلات اليوم", function () { return L("أعمال اليوم " + D(T), trips.map(function (e) { var c = calcE(e), r = A(records).find(function (r) { return r.id === e.recordId; }) || {}, k = A(clients).find(function (k) { return k.id === r.clientId; }) || {}; return (k.name || "؟") + "، " + (r.name || "") + ": " + Qy(c.qty) + (e.type === "machine" ? " ساعة" : " رحلة") + "، " + M(c.amount); }), "لم تُسجَّل أعمال اليوم بعد."); }],
            ["أيام لم تُحفظ", function () { return L("أيام مفتوحة: " + od.length, od.slice(0, 25).map(function (o) { return D(o.date) + "، " + ((o.cl || {}).name || "؟") + "، " + ((o.rec || {}).name || "") + ": " + Qy(o.q) + (o.type === "machine" ? " ساعة" : " رحلة"); }), "كل الأيام محفوظة."); }]]
        };
      },
      chk: function () {
        var o = [], T = now(), rn = function (e) { var r = A(records).find(function (r) { return r.id === e.recordId; }) || {}, c = A(clients).find(function (c) { return c.id === r.clientId; }) || {}; return (c.name || "؟") + "، " + (r.name || "سجل"); }, np = {};
        A(entries).forEach(function (e) { if (e.date > T) o.push("تاريخ في المستقبل: " + rn(e) + " يوم " + D(e.date)); if (e.type === "truck" || e.type === "machine") { var c = calcE(e); if (c.qty > 0 && !(c.price > 0)) { var k = rn(e); np[k] = (np[k] || 0) + 1; } } });
        Object.keys(np).forEach(function (k) { o.push("أعمال بلا سعر: " + k + " (" + np[k] + " يوم)"); });
        A(payments).concat(A(advances)).forEach(function (p) { if (p.date > T) o.push("دفعة بتاريخ في المستقبل: " + M(p.amount) + " يوم " + D(p.date)); });
        A(stockItems).forEach(function (s) { if (N(s.qty) < 0) o.push("مخزون سالب: " + s.name + " (" + Qy(s.qty) + ")"); });
        return o.concat(dup(A(clients), function (c) { return nz(c.name); }, function (c) { return "عميل مسجل مرتين: " + c.name; }), dup(A(suppliers), function (c) { return nz(c.name); }, function (c) { return "مورد مسجل مرتين: " + c.name; }),
          dup(A(payments), function (p) { return N(p.amount) && [p.clientId, p.date, N(p.amount)].join("|"); }, function (p) { return "دفعة قد تكون مكررة: " + ((A(clients).find(function (c) { return c.id === p.clientId; }) || {}).name || "؟") + "، " + M(p.amount) + " يوم " + D(p.date); }));
      }
    },
    facture: {
      get: function () {
        var ds = A(db.documents).filter(function (d) { return !d.deleted; }), ty = function (d) { return d.type === "PROFORMA" ? "NOTE" : d.type || ""; }, net = function (d) { return docTotal(d, "net"); };
        var cl = A(db.clients).filter(function (c) { return c.name; }).map(function (c) { var k; try { k = egClientCalc(c); } catch (e) { k = null; } return { n: c.name, s: k ? k.solde : 0, k: k, d: ds.filter(function (d) { return d.clientId === c.id; }) }; }), owe = cl.filter(function (x) { return x.s > .01; }).sort(desc(function (x) { return x.s; }));
        var last = ds.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }), y = now().slice(0, 4), fy = ds.filter(function (d) { return d.type === "FACTURE" && String(d.date).slice(0, 4) === y; }), m = {};
        fy.forEach(function (d) { var k = d.date.slice(0, 7); m[k] = m[k] || [0, 0, 0]; m[k][0]++; m[k][1] += docTotal(d, "ht"); m[k][2] += docTotal(d, "tva"); });
        return {
          sum: ["عدد الوثائق: " + ds.length, "فواتير سنة " + y + ": " + fy.length + "، المجموع دون رسم " + M(add(fy, function (d) { return docTotal(d, "ht"); })) + "، الرسم " + M(add(fy, function (d) { return docTotal(d, "tva"); })), "الباقي عند العملاء حسب كشوفهم: " + M(add(owe, function (x) { return x.s; }))],
          items: cl.map(function (x) { return { n: x.n, k: "عميل", t: x.d.length + " وثيقة، " + (x.s < -.01 ? "له رصيد زائد " + M(-x.s) : "الباقي عليه " + M(x.s)) + (x.k && x.k.oldest ? "، أقدم مبلغ غير مدفوع " + D(x.k.oldest.date) : "") }; })
            .concat(last.map(function (d) { return { n: String(d.num || ""), k: ty(d), num: 1, t: "بتاريخ " + D(d.date) + "، " + (d.clientName || "بلا عميل") + "، دون رسم " + M(docTotal(d, "ht")) + "، الرسم " + M(docTotal(d, "tva")) + "، الصافي " + M(net(d)) + (d.gLink && d.gLink.rec ? "، مربوطة بالتسيير" : "، غير مربوطة بالتسيير") }; })),
          btn: [["المربوط بالتسيير", function () { var k = last.filter(function (d) { return d.gLink && d.gLink.rec || d.gProv && d.gProv.rec; }), z = last.filter(function (d) { return k.indexOf(d) < 0; }), r = function (d) { return ty(d) + " " + (d.num || "") + "، " + (d.clientName || "") + ": **" + M(net(d)) + "**"; }, w = function (d) { var g = d.gLink || {}; return g.inv ? "" : g.stage === "all" ? "، كل السجل" : g.stage === "current" ? "، المرحلة الجارية" : g.stage ? "، مرحلة معتمدة" : "، كمية مؤقتة"; }; return L("تتبع كميات التسيير: " + k.length, k.slice(0, 25).map(function (d) { var x = null; try { x = egDocReste(d.id); } catch (e) {} return r(d) + (x && x.tot ? "، الباقي على العميل **" + M(x.tot.solde) + "** (مع أعماله الأخرى)" : x && x.paid ? "، الباقي **" + M(x.rest) + "**" : "") + (x && x.general ? " (دفعات عامة غير محسوبة: " + M(x.general) + "، المختار " + x.sel + " من " + x.nb + " سجلات)" : "") + w(d); }), "لا وثيقة مربوطة بالتسيير.") + "\n\n" + L("غير مربوطة، لا تتغيّر وحدها: " + z.length, z.slice(0, 15).map(r), "كل الوثائق مربوطة.") + (z.length > 15 ? "\nوبقي " + (z.length - 15) + " غيرها." : ""); }], ["من لم يدفع؟", function () { return L("الباقي عند العملاء: " + M(add(owe, function (x) { return x.s; })), owe.slice(0, 25).map(function (x) { return x.n + ": **" + M(x.s) + "**" + (x.k && x.k.oldest ? "، منذ " + D(x.k.oldest.date) : ""); }), "لا مبلغ باقٍ على أي عميل."); }],
            ["فواتير السنة بالشهر", function () { return L("فواتير " + y + " (خارج الرسم، ثم الرسم)", Object.keys(m).sort().map(function (k) { return k.slice(5) + "/" + y + ": " + m[k][0] + " فاتورة، " + M(m[k][1]) + "، الرسم " + M(m[k][2]); }), "لا فاتورة في " + y + "."); }],
            ["آخر الوثائق", function () { return L("آخر 8 وثائق", last.slice(0, 8).map(function (d) { return ty(d) + " " + (d.num || "") + "، " + D(d.date) + "، " + (d.clientName || "") + ": **" + M(net(d)) + "**"; })); }]]
        };
      },
      chk: function () {
        var o = [], T = now(), ds = A(db.documents).filter(function (d) { return !d.deleted; }), nm = function (d) { return (d.type === "PROFORMA" ? "NOTE" : d.type) + " " + (d.num || "بلا رقم"); };
        ds.forEach(function (d) {
          if (d.date > T) o.push(nm(d) + ": التاريخ في المستقبل (" + D(d.date) + ")"); if (!d.date) o.push(nm(d) + ": بلا تاريخ"); if (!d.clientName) o.push(nm(d) + ": بلا عميل"); if (!A(d.items).length) o.push(nm(d) + ": بلا أسطر");
          A(d.items).forEach(function (i, x) { if (i.desig && !(N(i.qty) > 0 && N(i.pu) > 0)) o.push(nm(d) + ": السطر " + (x + 1) + " كميته أو سعره 0"); });
          try { if (d.totals && Math.abs(N(d.totals.net) - calcTotals(d).net) > .011) o.push(nm(d) + ": الصافي المحفوظ " + M(d.totals.net) + " لا يساوي أسطره " + M(calcTotals(d).net)); } catch (e) {}
        });
        A(db.clients).forEach(function (c) { var g; try { g = egGestionOps(c); } catch (e) { return; } if (g.split) o.push(c.name + ": دفعات عامة " + M(g.split) + " لم تُنقص، لأن عميلين هنا مربوطان بنفس عميل التسيير"); g.near.forEach(function (x) { o.push(c.name + ": دفعة " + M(x.amount) + " قد تكون مكتوبة مرتين، يوم " + D(x.date) + " في التسيير ويوم " + D(x.d2) + " هنا"); }); });
        return o.concat(dup(ds, function (d) { return d.num && d.type + "|" + nz(d.num); }, function (d, e) { return "رقم مستعمل مرتين: " + nm(d) + " (" + D(e.date) + " و" + D(d.date) + ")"; }));
      }
    },
    commande: {
      get: function () {
        var b = A(BONS).filter(function (x) { return x.data; }).sort(function (a, c) { return (c.savedAt || 0) - (a.savedAt || 0); }), T = function (x) { return pn(x.data.totalTTC); }, R = function (x) { return Math.max(0, c2(T(x) - pn(x.data.regle))); }, by = {}, un = b.filter(function (x) { return R(x) > .01; });
        b.forEach(function (x) { var k = String(x.data.fourn || "").replace(/…/g, "").trim() || "بلا مورد"; by[k] = by[k] || [0, 0, 0]; by[k][0]++; by[k][1] += T(x); by[k][2] += R(x); });
        return { sum: ["عدد الطلبيات: " + b.length, "مجموعها بالرسم: " + M(add(b, T)), "الباقي للدفع: " + M(add(un, R))],
          items: b.map(function (x) { return { n: String(x.data.num || ""), num: 1, k: "طلبية", t: "بتاريخ " + (x.data.date || "؟") + "، المورد " + (x.data.fourn || "؟") + "، المجموع " + M(T(x)) + "، الباقي " + M(R(x)) }; }).concat(Object.keys(by).map(function (k) { return { n: k, k: "مورد", t: by[k][0] + " طلبية، المجموع " + M(by[k][1]) + "، الباقي " + M(by[k][2]) }; })),
          btn: [["ما لم يُدفع", function () { return L("الباقي للدفع: " + M(add(un, R)), un.slice(0, 25).map(function (x) { return "الطلبية " + x.data.num + "، " + (x.data.fourn || "؟") + ": **" + M(R(x)) + "**"; }), "كل الطلبيات مدفوعة."); }], ["المجموع لكل مورد", function () { return L("الطلبيات لكل مورد", Object.keys(by).sort(function (a, c) { return by[c][1] - by[a][1]; }).map(function (k) { return k + ": " + by[k][0] + " طلبية، **" + M(by[k][1]) + "**"; }), "لا توجد طلبيات محفوظة."); }]] };
      },
      chk: function () { var b = A(BONS).filter(function (x) { return x.data; }), o = []; b.forEach(function (x) { var d = x.data, n = "الطلبية " + (d.num || "بلا رقم"); if (!String(d.fourn || "").replace(/…/g, "").trim()) o.push(n + ": بلا مورد"); if (Math.abs(pn(d.totalHT) + pn(d.totalTVA) - pn(d.totalTTC)) > .011) o.push(n + ": المجموع مع الرسم لا يساوي خارج الرسم + الرسم"); if (pn(d.regle) > pn(d.totalTTC) + .01) o.push(n + ": المدفوع أكبر من المجموع"); }); return o.concat(dup(b, function (x) { return nz(x.data.num); }, function (x) { return "رقم طلبية مستعمل مرتين: " + x.data.num; })); }
    },
    caution: {
      get: function () {
        var p = Object.keys(DB.projects).filter(function (i) { return DB.projects[i] && (DB.tombstones || {})[i] === undefined; }).map(function (i) { return DB.projects[i]; }), op = p.filter(function (x) { return computeStatus(x) !== "closed"; }), S = function (l) { return l.slice().sort(function (a, b) { return String(a.dateFinal || "9").localeCompare(String(b.dateFinal || "9")); }); }, sl = op.filter(function (x) { return !x.guaranteeReturned; });
        var t = function (x) { return x.name + ": " + M(x.amount) + "، الاستلام النهائي " + exp(x.dateFinal); };
        return { sum: ["مشاريع لم تُقفل: " + op.length, "مبالغ ضمان لم تُسترجع: " + M(add(sl, function (x) { return x.amount; })) + " في " + sl.length + " مشروع"],
          items: p.map(function (x) { return { n: x.name || "", k: "مشروع", t: "مبلغ الضمان " + M(x.amount) + (x.commune ? "، بلدية " + x.commune : "") + "، الاستلام المؤقت " + D(x.dateProv) + "، النهائي " + (computeStatus(x) === "closed" ? D(x.dateFinal) + "، مقفل" : exp(x.dateFinal)) + "، الضمان " + (x.guaranteeReturned ? "مسترجع" : "لم يُسترجع") }; }),
          btn: [["ما حان موعده", function () { var l = S(op.filter(function (x) { var n = left(x.dateFinal); return n !== null && n <= 30; })); return L("استلام نهائي حان أو باقي له 30 يوماً", l.map(t), "لا شيء خلال 30 يوماً."); }], ["ضمانات لم تُسترجع", function () { return L("ضمانات لم تُسترجع: " + M(add(sl, function (x) { return x.amount; })), S(sl).map(t), "كل الضمانات مسترجعة."); }]] };
      },
      chk: function () { var o = []; Object.keys(DB.projects).forEach(function (i) { var x = DB.projects[i]; if (!x || (DB.tombstones || {})[i] !== undefined) return; var n = "«" + (x.name || "بلا اسم") + "»: "; if (!N(x.amount)) o.push(n + "بلا مبلغ"); if (!x.dateProv) o.push(n + "بلا تاريخ استلام مؤقت"); if (x.dateProv && x.dateFinal && x.dateFinal < x.dateProv) o.push(n + "الاستلام النهائي قبل المؤقت"); if (x.dateProv > now()) o.push(n + "الاستلام المؤقت في المستقبل"); }); return o; }
    },
    "egtph-rh": {
      get: function () {
        var w = A(S.workers), nm = function (x) { return ((x.N || "") + " " + (x.P || "")).trim(); }, ac = w.filter(function (x) { return x.st === "ACTIF"; }), bal = w.map(function (x) { return [nm(x), advanceBalance(x.id)]; }).filter(function (x) { return x[1] > .005; }).sort(desc(function (x) { return x[1]; })), miss = [];
        ac.forEach(function (x) { var m = []; if (!x.ss) m.push("رقم الضمان"); if (!x.dd) m.push("تاريخ الميلاد"); if (!x.et) m.push("تاريخ التوظيف"); if (!x.li) m.push("مكان الميلاد"); if (!x.ad) m.push("العنوان"); if (m.length) miss.push(nm(x) + ": " + m.join("، ")); });
        return { sum: ["العمال: " + w.length + "، النشطون " + ac.length, "مجموع الرواتب الأساسية للنشطين: " + M(add(ac, function (x) { return salNow(x); })), "تسبيقات لم تُسترجع: " + M(add(bal, function (x) { return x[1]; }))],
          items: w.map(function (x) { var c = calcBul(x, { j: S.settings.jref || 22 }), b = advanceBalance(x.id); return { n: nm(x), k: "عامل", t: (x.st === "ACTIF" ? "نشط" : "غير نشط") + "، التوظيف " + D(x.et) + "، الأقدمية " + calcExp(x) + "، الراتب الأساسي " + M(c.base) + "، صافي شهر كامل دون منح " + M(c.net) + (b > .005 ? "، عليه تسبيق " + M(b) : "") }; }),
          btn: [["معلومات ناقصة", function () { return L("عمال تنقصهم معلومات", miss, "لا معلومات ناقصة عند العمال النشطين."); }], ["التسبيقات", function () { return L("تسبيقات لم تُسترجع", bal.map(function (x) { return x[0] + ": **" + M(x[1]) + "**"; }), "لا تسبيقات باقية."); }], ["الأقدمية", function () { return L("أقدمية العمال النشطين", ac.slice().sort(function (a, b) { return String(a.et || "9").localeCompare(String(b.et || "9")); }).map(function (x) { return nm(x) + ": " + calcExp(x) + " (" + D(x.et) + ")"; })); }]] };
      },
      chk: function () { var o = [], w = A(S.workers), nm = function (x) { return ((x.N || "") + " " + (x.P || "")).trim(); }; w.forEach(function (x) { var ss = String(x.ss || "").replace(/\D/g, ""), n = nm(x) + ": "; if (ss && ss.length !== 12) o.push(n + "رقم الضمان فيه " + ss.length + " رقماً بدل 12"); if (x.et > now()) o.push(n + "تاريخ التوظيف في المستقبل"); if (x.dd && x.et && +x.et.slice(0, 4) - +x.dd.slice(0, 4) < 16) o.push(n + "العمر عند التوظيف أقل من 16 سنة"); if (x.st === "ACTIF" && salNow(x) < N(S.settings.snmg || 20000)) o.push(n + "الراتب أقل من الأجر الأدنى المسجل في الإعدادات"); }); return o.concat(dup(w, function (x) { return String(x.ss || "").replace(/\D/g, ""); }, function (x, y) { return "نفس رقم الضمان عند " + nm(x) + " و" + nm(y); }), dup(w, function (x) { return nz(nm(x)); }, function (x) { return "عامل مسجل مرتين: " + nm(x); })); }
    },
    lapayeparmois: {
      get: function () {
        var w = sw().filter(function (x) { return !x.deleted && !x.exitDate && !x.archived; }).map(function (x) { var n = null, f = null; try { n = workerNetNow(x.id); } catch (e) {} try { f = calcFinalSettlement(x); } catch (e) {} return { w: x, n: n, f: f }; }), dt = w.filter(function (x) { return x.f && x.f.debtFull > 0; }), pay = w.filter(function (x) { return x.n && x.n.total > 0; });
        return { sum: ["العمال: " + w.length, "مجموع الصافي الآن: " + M(add(pay, function (x) { return x.n.total; })), "ديون العمال: " + M(add(dt, function (x) { return x.f.debtFull; }))],
          items: w.map(function (x) { return { n: x.w.name || "", k: "عامل", t: "الراتب " + M(x.w.salary) + (x.w.startDate ? "، بدأ " + D(x.w.startDate) : "") + (x.n ? "، الصافي الآن " + M(x.n.total) + (x.n.lines.length ? " (" + x.n.lines.map(function (l) { return l.t + ": " + M(l.a); }).join("؛ ") + ")" : "") : "") + (x.f && x.f.debtFull ? "، دينه الباقي " + M(x.f.debtFull) : "") }; }),
          btn: [["كم أدفع الآن؟", function () { return L("الصافي الآن لكل عامل: " + M(add(pay, function (x) { return x.n.total; })), pay.sort(desc(function (x) { return x.n.total; })).map(function (x) { return x.w.name + ": **" + M(x.n.total) + "**"; }), "لا مبلغ مستحق الآن."); }], ["ديون العمال", function () { return L("ديون باقية: " + M(add(dt, function (x) { return x.f.debtFull; })), dt.map(function (x) { return x.w.name + ": **" + M(x.f.debtFull) + "**"; }), "لا ديون على العمال."); }],
            ["غياب هذه الدورة", function () { return L("الغياب في الدورة الحالية", w.map(function (x) { var c = getActiveCycle(x.w.id), l = absenceEntriesInCycle(x.w.id, c.m, c.yr); return [x.w.name, add(l, function (a) { return a.days; }), add(l.filter(function (a) { return a.deductOpt !== "cancel"; }), function (a) { return a.deduct; })]; }).filter(function (r) { return r[1]; }).map(function (r) { return r[0] + ": " + Qy(r[1]) + " يوم، الخصم " + M(r[2]); }), "لا غياب في هذه الدورة."); }]] };
      },
      chk: function () { var o = []; sw().filter(function (x) { return !x.deleted; }).forEach(function (x) { if (!(N(x.salary) > 0)) o.push(x.name + ": بلا راتب"); if (!x.startDate) o.push(x.name + ": بلا تاريخ بداية"); try { if (!x.exitDate && !x.archived) { var u = oldUnpaidCycles(x.id); if (u.total > 0) o.push(x.name + ": مستحقات قديمة لم تُدفع: " + oldUnpaidText(u)); } } catch (e) {} var all = []; A(DB.advances[x.id]).forEach(function (l) { all = all.concat(A(l)); }); all = all.filter(function (a) { return !_isInstAdv(a) && N(a.amount) > 0 && !a.allocationIndex; }); all.forEach(function (a) { var d = _isoDate(a.realDate || a.date); if (d > now()) o.push(x.name + ": تسبيق بتاريخ في المستقبل " + M(a.amount) + " (" + D(d) + ")"); }); o = o.concat(dup(all, function (a) { return !a.operationId && (a.realDate || a.date) + "|" + N(a.amount); }, function (a) { return x.name + ": تسبيق قد يكون مكرراً " + M(a.amount) + " يوم " + D(_isoDate(a.realDate || a.date)); })); }); return o.concat(dup(sw().filter(function (x) { return !x.deleted; }), function (x) { return nz(x.name); }, function (x) { return "عامل مسجل مرتين: " + x.name; })); }
    },
    Semaine: {
      get: function () {
        var t = computeWeekTotals(), wk = A(DB.workers), nm = function (id) { return (wk.find(function (w) { return w.id === id; }) || {}).name || "؟"; }, pw = {}, cw = DB.currentWeek || {}, en = A(cw.entries), db = A(DB.debts).map(function (d) { return [nm(d.workerId), Math.max(0, N(d.total) - N(d.paid))]; }).filter(function (d) { return d[1] > 0; });
        A(DB.pendingWages).forEach(function (p) { var r = pendingWagesRemaining(p); if (r > 0) pw[p.workerId] = (pw[p.workerId] || 0) + r; }); var P = Object.keys(pw), sup = A(DB.suppliers).map(function (s) { return [s.name, supplierTotals(s.id).balance]; });
        var ws = A(DB.weeks).slice().sort(function (a, b) { return String(b.startDate).localeCompare(String(a.startDate)); });
        return { sum: ["الأسبوع الحالي من " + D(cw.startDate) + " إلى " + D(cw.endDate) + ": أجور " + M(t.wagesTotal) + "، مصاريف " + M(t.expensesTotal) + "، المجموع " + M(t.accountingTotal) + "، المدفوع الآن " + M(t.paidNowTotal), "أجور معلّقة: " + M(add(P, function (k) { return pw[k]; })), "ديون العمال: " + M(add(db, function (d) { return d[1]; }))].concat(ws.slice(0, 6).map(function (w) { return "أسبوع " + D(w.startDate) + ": أجور " + M(w.total) + "، مصاريف " + M(w.expensesTotal); })),
          items: wk.map(function (w) { var e = en.find(function (e) { return e.workerId === w.id; }), p = e && calcEntryParts(e), d = db.find(function (d) { return d[0] === w.name; }); return { n: w.name || "", k: "عامل", t: (w.type || "") + (N(w.dailyWage) ? "، أجر اليوم " + M(w.dailyWage) : "") + (p ? "، هذا الأسبوع " + Qy(e.days) + " يوم، صافيه " + M(p.net) : "، ليس في الأسبوع الحالي") + (pw[w.id] ? "، معلّق له " + M(pw[w.id]) : "") + (d ? "، عليه دين " + M(d[1]) : "") }; }).concat(sup.map(function (s) { return { n: s[0] || "", k: "مورد", t: "الرصيد " + M(s[1]) }; })),
          btn: [["أجور هذا الأسبوع", function () { return L("أسبوع " + D(cw.startDate) + ": الأجور " + M(t.wagesTotal), en.map(function (e) { return nm(e.workerId) + ": **" + M(calcEntryParts(e).net) + "** (" + Qy(e.days) + " يوم)"; }), "لا عمال في الأسبوع الحالي."); }], ["أجور معلّقة", function () { return L("أجور لم تُدفع", P.sort(function (a, b) { return pw[b] - pw[a]; }).map(function (k) { return nm(k) + ": **" + M(pw[k]) + "**"; }), "لا أجور معلّقة."); }], ["ديون العمال", function () { return L("ديون العمال", db.map(function (d) { return d[0] + ": **" + M(d[1]) + "**"; }), "لا ديون على العمال."); }]] };
      },
      chk: function () { var o = [], cw = DB.currentWeek || {}, nm = function (id) { return (A(DB.workers).find(function (w) { return w.id === id; }) || {}).name || "عامل محذوف"; }; A(cw.entries).forEach(function (e) { var p = calcEntryParts(e); if (N(e.days) > 7) o.push(nm(e.workerId) + ": " + Qy(e.days) + " أيام في أسبوع واحد"); if (p.net < 0) o.push(nm(e.workerId) + ": الصافي سالب " + M(p.net)); if (e.paidNow != null && N(e.paidNow) > p.net + .5) o.push(nm(e.workerId) + ": المدفوع أكبر من الصافي"); }); return o.concat(dup(A(cw.entries), function (e) { return e.workerId; }, function (e) { return "عامل مكرر في هذا الأسبوع: " + nm(e.workerId); }), dup(A(DB.workers), function (w) { return nz(w.name); }, function (w) { return "عامل مسجل مرتين: " + w.name; }), dup(A(DB.weeks), function (w) { return w.startDate && w.startDate + "|" + (w.projectId || ""); }, function (w) { return "أسبوع محفوظ مرتين: " + D(w.startDate); })); }
    },
    service: {
      get: function () {
        var ms = A(DB.machines).filter(function (m) { return !m.deleted; }), R = ms.map(function (m) { var it = []; try { it = itemsFor(m).map(function (i) { return { i: i, s: statusOf(m, i) }; }); } catch (e) {} return { m: m, late: it.filter(function (x) { return x.s.cls === "st-late"; }), soon: it.filter(function (x) { return x.s.cls === "st-soon"; }), none: it.filter(function (x) { return x.s.cls === "st-none"; }), r: currentReading(m) }; }), nn = function (l) { return l.map(function (x) { return x.i.ar + " (" + x.s.label + ")"; }).join("؛ "); };
        return { sum: ["الآلات: " + ms.length, "صيانة متأخرة: " + add(R, function (x) { return x.late.length; }), "صيانة قريبة: " + add(R, function (x) { return x.soon.length; })],
          items: R.map(function (x) { return { n: x.m.name || "", k: "آلة", t: "العداد " + Qy(x.r) + (x.late.length ? "، متأخر: " + nn(x.late) : "") + (x.soon.length ? "، قريب: " + nn(x.soon) : "") + (!x.late.length && !x.soon.length ? "، لا صيانة متأخرة أو قريبة" : "") }; }),
          btn: [["الصيانة المتأخرة", function () { return L("صيانة متأخرة", R.filter(function (x) { return x.late.length; }).map(function (x) { return "**" + x.m.name + "**: " + nn(x.late); }), "لا صيانة متأخرة."); }], ["الصيانة القريبة", function () { return L("صيانة قريبة", R.filter(function (x) { return x.soon.length; }).map(function (x) { return "**" + x.m.name + "**: " + nn(x.soon); }), "لا صيانة قريبة."); }], ["عدادات الآلات", function () { return L("آخر عداد مسجل", R.map(function (x) { return x.m.name + ": " + Qy(x.r); })); }]] };
      },
      chk: function () { var o = []; A(DB.machines).forEach(function (m) { if (!N(currentReading(m))) o.push((m.name || "آلة") + ": بلا عداد مسجل"); A(m.readings).forEach(function (r) { if (r.d > now()) o.push(m.name + ": قراءة بتاريخ في المستقبل (" + D(r.d) + ")"); }); }); return o; }
    },
    parc_document: {
      get: function () {
        var ve = A(DATA.equipment).filter(function (e) { return e.veh; }), nm = function (e) { return ((e.nom || e.name || e.designation || e.desig || e.type || "مركبة") + " " + (e.matricule || "")).trim(); }, docs = [];
        ve.forEach(function (e) { [["التأمين", e.assurance, 1], ["المراقبة التقنية", e.ct, e.needsCT], ["رخصة السير", e.permis, e.needsPermis]].forEach(function (x) { if (x[2]) docs.push({ v: nm(e), t: x[0], fin: (x[1] || {}).fin || "", n: left((x[1] || {}).fin) }); }); });
        var bad = docs.filter(function (d) { return d.n !== null && d.n <= 30; }).sort(function (a, b) { return a.n - b.n; }), no = docs.filter(function (d) { return d.n === null; });
        return { sum: ["العتاد: " + A(DATA.equipment).length + "، المركبات " + ve.length, "وثائق منتهية: " + bad.filter(function (d) { return d.n < 0; }).length + "، تنتهي خلال 30 يوماً: " + bad.filter(function (d) { return d.n >= 0; }).length, "وثائق بلا تاريخ: " + no.length],
          items: ve.map(function (e) { var v = nm(e); return { n: v, k: "مركبة", t: docs.filter(function (d) { return d.v === v; }).map(function (d) { return d.t + " " + exp(d.fin); }).join("، ") }; }),
          btn: [["وثائق تنتهي قريباً", function () { return L("وثائق منتهية أو باقي لها 30 يوماً", bad.map(function (d) { return "**" + d.v + "**: " + d.t + " " + exp(d.fin); }), "كل الوثائق صالحة لأكثر من 30 يوماً."); }], ["وثائق ناقصة", function () { return L("وثائق بلا تاريخ نهاية", no.map(function (d) { return d.v + ": " + d.t; }), "لا وثائق ناقصة."); }]] };
      },
      chk: function () { var o = [], e = A(DATA.equipment); e.forEach(function (x) { var n = x.nom || x.name || x.designation || x.matricule || "عتاد"; [["التأمين", x.assurance], ["المراقبة التقنية", x.ct], ["رخصة السير", x.permis]].forEach(function (y) { if (y[1] && y[1].deb && y[1].fin && y[1].fin < y[1].deb) o.push(n + ": نهاية " + y[0] + " قبل بدايتها"); }); }); return o.concat(dup(e, function (x) { return String(x.matricule || "").replace(/\W/g, ""); }, function (x) { return "رقم تسجيل مكرر: " + x.matricule; }), dup(e, function (x) { return String(x.serie || "").replace(/\W/g, "").length > 5 && String(x.serie).replace(/\W/g, "").toUpperCase(); }, function (x) { return "رقم هيكل مكرر: " + x.serie; })); }
    },
    dossier: {
      get: function () {
        var p = A(S.pieces).filter(function (x) { return !x.deleted; }), nm = function (x) { return x.title || x.ar || (CATS[x.cat] || [x.cat || "وثيقة"])[0]; }, f = p.filter(function (x) { return x.fin; }).sort(function (a, b) { return a.fin < b.fin ? -1 : 1; }), bad = f.filter(function (x) { return left(x.fin) <= 30; });
        return { sum: ["الوثائق: " + p.length, "منتهية أو تنتهي خلال 30 يوماً: " + bad.length], items: p.map(function (x) { return { n: nm(x), k: "وثيقة", t: (CATS[x.cat] || [""])[0] + (x.fin ? "، " + exp(x.fin) : "، بلا تاريخ نهاية") }; }),
          btn: [["ما يجب تجديده", function () { return L("وثائق منتهية أو باقي لها 30 يوماً", bad.map(function (x) { return "**" + nm(x) + "**: " + exp(x.fin); }), "لا وثيقة تحتاج تجديداً خلال 30 يوماً."); }], ["كل تواريخ الصلاحية", function () { return L("تواريخ نهاية الصلاحية", f.map(function (x) { return nm(x) + ": " + D(x.fin); }), "لا تواريخ مسجلة."); }]] };
      },
      chk: function () { return []; }
    },
    amana: { // مكتب الأمانة: الوثائق والوضعيات حسب المشروع
      get: function () {
        var P = AMApp.projs(), dc = AMApp.docs(), one = function (p) { var m = AMApp.money(p), s = m.sits[m.sits.length - 1]; return "عام " + p.y + "، الملف " + p.n + (p.mref ? "، صفقة " + p.mref : "") + (m.tot ? "، مبلغ الصفقة بكل الرسوم " + M(m.tot) : "") + (m.sits.length ? "، المتراكم " + M(m.cum) + "، الباقي " + M(m.tot - m.cum) + "، آخر وضعية رقم " + s.no + " بمبلغ " + M(s.ttc) + (s.date ? " في " + D(s.date) : "") : "، بلا وضعيات") + "، الوثائق " + dc.filter(function (d) { return d.pid === p.id; }).length; }, nm = function (p) { return AMApp.pn(p) + (p.commune ? "، " + p.name : ""); }, w = AMApp.pend();
        return { sum: ["المشاريع: " + P.length, "الوثائق المحفوظة: " + dc.length, "تنتظر التأكيد: " + w.length, "الرقم التالي للإرسال: " + AMApp.nextRef().n],
          items: P.map(function (p) { return { n: nm(p), k: "مشروع", t: one(p) }; }),
          btn: [["وضعيات المشاريع", function () { return L("المشاريع", P.map(function (p) { return "**" + nm(p) + "**: " + one(p); }), "لا مشاريع."); }], ["آخر الوثائق", function () { return L("آخر الوثائق", dc.slice(0, 15).map(function (d) { var p = d.pid && AMApp.proj(d.pid); return d.name + (p ? "، " + AMApp.pn(p) : "") + "، " + D(d.date); }), "لا وثائق بعد."); }]] };
      },
      chk: function () { var o = []; AMApp.projs().forEach(function (p) { var m = AMApp.money(p), n = AMApp.pn(p) + ": ", s = {}; if (m.tot && m.cum > m.tot + .05) o.push(n + "المتراكم أكبر من مبلغ الصفقة"); m.sits.forEach(function (x) { if (s[x.no]) o.push(n + "رقم الوضعية " + x.no + " مكرر"); s[x.no] = 1; }); }); return o.concat(dup(AMApp.docs(function (d) { return d.dir === "out" && d.t === "irs" && d.ref; }), function (d) { return d.ref + "/" + String(d.date || "").slice(0, 4); }, function (d) { return "رقم إرسال مستعمل مرتين: " + d.ref; })); }
    },
    apps: { // لوحة البرامج: آجال المشاريع والتنبيهات
      get: function () {
        var P = window.EGPROJ ? EGPROJ.list() : [], al = window.EGPROJ ? EGPROJ.alerts() : [], sv = { critical: 0, warning: 1, info: 2 }, S = al.slice().sort(function (a, b) { return (sv[a.severity] || 0) - (sv[b.severity] || 0) || String(a.dueAt || "9").localeCompare(String(b.dueAt || "9")); });
        var one = function (a) { return "**" + (a.title || "تنبيه") + "**" + (a.message ? ": " + a.message : ""); }, C = S.filter(function (a) { return a.severity === "critical"; }), W = S.filter(function (a) { return a.severity === "warning"; }), late = P.filter(function (p) { return p.k === "late" || p.k === "warn"; });
        var by = {}; al.forEach(function (a) { var k = a.src; by[k] = (by[k] || 0) + 1; });
        return { sum: ["المشاريع الجارية: " + P.length + "، المتأخرة " + P.filter(function (p) { return p.k === "late"; }).length, "التنبيهات المفتوحة: " + al.length + "، العاجلة " + C.length].concat(S.slice(0, 25).map(function (a) { return (a.title || "") + ": " + (a.message || ""); })),
          items: P.map(function (p) { return { n: p.name, k: "مشروع", t: p.t }; }),
          btn: [["آجال المشاريع", function () { return L("آجال المشاريع", P.map(function (p) { return "**" + p.name + "**: " + p.s; }), "لا مشاريع جارية مسجلة."); }], ["التنبيهات العاجلة", function () { return L("تنبيهات عاجلة: " + C.length, C.slice(0, 20).map(one), "لا تنبيه عاجل."); }], ["ماذا أفعل اليوم؟", function () { return L("ابدأ بهذا", late.map(function (p) { return "**" + p.name + "**: " + p.s; }).concat(C.concat(W).slice(0, 10).map(one)), "لا شيء عاجل اليوم."); }], ["التنبيهات لكل برنامج", function () { return L("التنبيهات المفتوحة: " + al.length, Object.keys(by).sort(function (a, b) { return by[b] - by[a]; }).map(function (k) { return k + ": " + by[k]; }), "لا تنبيهات."); }]] };
      },
      chk: function () { var o = [], P = window.EGPROJ ? EGPROJ.list() : []; P.forEach(function (p) { if (p.k === "miss") o.push("«" + p.name + "»: " + p.s); if (p.ttc > 0 && p.cum > p.ttc + .01) o.push("«" + p.name + "»: مجموع الوضعيات " + M(p.cum) + " أكبر من مبلغ الصفقة " + M(p.ttc)); if (!(p.ttc > 0)) o.push("«" + p.name + "»: بلا مبلغ صفقة"); if (p.odsFuture) o.push("«" + p.name + "»: أمر الخدمة في المستقبل"); }); return o; }
    },
    qanun: {
      get: function () {
        var l = Object.keys(L_()).map(function (k) { return L_()[k]; }).filter(Boolean), nm = function (x) { return x.subject || x.kind || "رسالة"; }, op = l.filter(function (x) { return x.status !== "done"; }).sort(function (a, b) { return String(a.deadline || "9999").localeCompare(String(b.deadline || "9999")); }), T = function (x) { return "**" + nm(x) + "**، من " + (x.from || "؟") + "، بتاريخ " + D(x.date) + "، الأجل " + exp(x.deadline); };
        return { sum: ["الرسائل: " + l.length + "، بلا رد " + op.length, "فات أجلها: " + op.filter(function (x) { return left(x.deadline) < 0; }).length], items: l.map(function (x) { return { n: nm(x) + " " + (x.from || "") + " " + (x.proj || ""), k: "رسالة", t: "رقم " + (x.num || "؟") + "، بتاريخ " + D(x.date) + (x.proj ? "، المشروع " + x.proj : "") + "، " + (x.status === "done" ? "تم الرد" : "بلا رد، الأجل " + exp(x.deadline)) }; }),
          btn: [["رسائل بلا رد", function () { return L("رسائل بلا رد: " + op.length, op.slice(0, 25).map(T), "كل الرسائل تم الرد عليها."); }], ["آجال قريبة", function () { return L("آجال فاتت أو باقي لها 7 أيام", op.filter(function (x) { var n = left(x.deadline); return n !== null && n <= 7; }).map(T), "لا أجل خلال 7 أيام."); }]] };
      },
      chk: function () { var o = [], l = L_(); Object.keys(l).forEach(function (k) { var x = l[k]; if (!x) return; var n = "«" + (x.subject || x.kind || "رسالة") + "»: "; if (x.status !== "done" && !x.deadline) o.push(n + "بلا أجل للرد"); if (x.date > now()) o.push(n + "تاريخها في المستقبل"); if (x.date && x.deadline && x.deadline < x.date) o.push(n + "الأجل قبل تاريخ الرسالة"); }); return o; }
    },
    memoire: {
      get: function () {
        var p = store.projet || {}, it = A((store.planning || {}).items).filter(function (i) { return i.on !== false; }), t = plTotals(), rf = A(store.refs), miss = []; [["موضوع المشروع", p.obj_ar || p.obj_fr], ["صاحب المشروع", p.owner_ar || p.owner_fr], ["الولاية", p.wilaya_ar || p.wilaya_fr], ["مدة الإنجاز", p.days], ["التاريخ", p.date], ["بنود الكشف", it.length], ["مراجع مختارة", rf.filter(function (r) { return r.sel; }).length]].forEach(function (x) { if (!x[1]) miss.push(x[0]); });
        return { sum: ["المشروع: " + (p.obj_ar || p.obj_fr || "غير مكتوب"), "صاحب المشروع: " + (p.owner_ar || p.owner_fr || "غير مكتوب"), "مدة الإنجاز: " + (p.days || "غير مكتوبة"), "بنود الكشف: " + it.length + "، خارج الرسم " + M(t.ht) + "، الرسم " + t.rate + "% " + M(t.tva) + "، بكل الرسوم " + M(t.ttc), "المراجع: " + rf.length + "، المختارة " + rf.filter(function (r) { return r.sel; }).length], items: [],
          btn: [["ما ينقص المذكرة", function () { return L("ينقص المذكرة", miss, "كل الخانات الأساسية مملوءة."); }], ["ملخص المشروع", function () { return L("المشروع الحالي", window.EGTPHFacts.get().sum); }]] };
      },
      chk: function () { var o = []; A((store.planning || {}).items).forEach(function (i, x) { if (i.on !== false && !N(i.mt)) o.push("البند " + (x + 1) + " " + String(i.ar || i.fr || i.d || "").slice(0, 40) + ": بلا مبلغ"); }); return o; }
    },
    compta: {
      get: function () {
        var v = A(INV).filter(function (x) { return !x.deleted; }), T = function (x) { return N(x.ttc) || N(x.ht) + N(x.tva) + N(x.timbre); }, un = v.filter(function (x) { return x.paid != 1; }), sel = un.filter(function (x) { return x.type === "vente"; }), buy = un.filter(function (x) { return x.type !== "vente"; }), m = {};
        v.forEach(function (x) { var k = String(x.date).slice(0, 7); m[k] = m[k] || [0, 0]; m[k][x.type === "vente" ? 0 : 1] += N(x.tva); }); var r = function (x) { return (x.party || "؟") + "، رقم " + (x.num || "؟") + "، " + D(x.date) + ": **" + M(T(x)) + "**"; };
        return { sum: ["الفواتير: " + v.length, "لم نقبضها: " + M(add(sel, T)), "لم ندفعها: " + M(add(buy, T))], items: v.map(function (x) { return { n: (x.party || "") + " " + (x.num || ""), k: x.type === "vente" ? "فاتورة بيع" : "فاتورة شراء", t: D(x.date) + "، خارج الرسم " + M(x.ht) + "، الرسم " + M(x.tva) + "، المجموع " + M(T(x)) + (x.paid == 1 ? "، مدفوعة" : "، غير مدفوعة") }; }),
          btn: [["فواتير لم تُدفع", function () { return L("لم نقبضها: " + M(add(sel, T)), sel.map(r)) + "\n\n" + L("لم ندفعها: " + M(add(buy, T)), buy.map(r)); }], ["الرسم لكل شهر", function () { return L("الرسم حسب تاريخ الفاتورة (المبيعات ثم المشتريات)", Object.keys(m).sort().map(function (k) { return k.slice(5) + "/" + k.slice(0, 4) + ": " + M(m[k][0]) + "، " + M(m[k][1]); }), "لا فواتير مسجلة بعد."); }]] };
      },
      chk: function () { var o = [], v = A(INV).filter(function (x) { return !x.deleted; }); v.forEach(function (x) { var n = "فاتورة " + (x.num || "بلا رقم") + " " + (x.party || "") + ": "; if (N(x.ttc) && Math.abs(c2(N(x.ht) + N(x.tva) + N(x.timbre)) - N(x.ttc)) > .005) o.push(n + "المجموع لا يساوي خارج الرسم + الرسم + الطابع"); if (x.date > now()) o.push(n + "التاريخ في المستقبل"); }); return o.concat(dup(v, function (x) { return x.num && [x.type, nz(x.num), nz(x.party)].join("|"); }, function (x) { return "فاتورة مسجلة مرتين: " + x.num + " " + (x.party || ""); })); }
    }
  };

  function L_() { return window.L && typeof window.L === "object" ? window.L : {}; } // رسائل المستشار (var L في صفحته)
  // ── البحث بالاسم داخل السؤال: توحيد الحروف العربية ثم مقارنة الكلمات
  function nz(s) { return String(s || "").toLowerCase().replace(/[\u064b-\u0652\u0640]/g, "").replace(/[؟،؛٪]/g, " ").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\u0600-\u06ffa-z0-9]+/g, " ").trim(); }
  var STOP = {}; "كم من ما هو هي هل عن في الي مع كان هذا هذه ذلك التي الذي كل اين متي ماذا لماذا كيف عليه له لها بقي باقي الباقي دفع دفعه حساب مبلغ مجموع عامل عميل زبون مورد فاتوره وثيقه مشروع اعطني اريد قل لي شحال واش وش راه تاع نتاع اليوم الشهر الاسبوع السنه الان مؤسسه شركه sarl eurl ets entreprise le la les de du des un une combien est facture client".split(" ").forEach(function (w) { STOP[nz(w)] = 1; });
  function words(s) { return nz(String(s || "").replace(/(^|\s)[وف]?على(?=\s|$)/g, " ")) /* «على» حرف جر، و«علي» اسم */.split(" ").map(function (w) { return w.length > 4 ? w.replace(/^(وال|بال|فال|كال|ال|لل)(?=.{3})/, "") : w; }).filter(function (w) { return w && !STOP[w] && (w.length > 2 || /^\d+$/.test(w)); }); }
  function same(a, b) { return a === b || (a.length > 3 && b.length > 3 && (a === b.replace(/^[لبو]/, "") || b === a.replace(/^[لبو]/, ""))); }
  function find(q, f) {
    var qs = words(q), out = []; if (!qs.length || !f) return out;
    f.items.forEach(function (x) {
      if (x.num) { var raw = nz(x.n).replace(/ /g, ""), p = nz(q).split(" "); if (raw && (p.indexOf(raw) >= 0 || nz(q).replace(/ /g, "").indexOf(raw) >= 0 && raw.length > 3)) out.push([3, x]); return; }
      var nw = words(x.n), hit = nw.filter(function (w) { return qs.some(function (z) { return same(z, w); }); }).length; if (hit) out.push([hit / nw.length + hit, x]);
    });
    out.sort(function (a, b) { return b[0] - a[0]; }); var top = out.length ? out[0][0] : 0; return out.filter(function (o) { return o[0] >= top * .75; }).map(function (o) { return o[1]; });
  }
  // ── جواب من الكود وحده: سؤال عن اسم معروف، أو سؤال يطابق أحد الأزرار. غير ذلك = null ويُسأل الذكاء
  var ASKAI = /اكتب|حرر|رساله|لماذا|علاش|اشرح|قارن|ترجم|لخص|انصح|اقترح|كيفاش|كيف |نسبه|توقع|ecri|redige|pourquoi/;
  var RX = { "من عليه ديون؟": /ديون|دين|ما ?خلص|لم يدفع|impaye/, "ماذا علينا للموردين؟": /علينا|نسالو/, "من لم يدفع؟": /ديون|لم يدفع|ما ?خلص|impaye/, "كم أدفع الآن؟": /ادفع|نخلص|الصافي/, "ديون العمال": /ديون|دين/, "ما لم يُدفع": /لم يدفع|باقي|impaye/, "الصيانة المتأخرة": /متاخر/, "الصيانة القريبة": /قريب/, "وثائق تنتهي قريباً": /تنتهي|منتهيه|expir/, "ما يجب تجديده": /تجديد|تنتهي|منتهيه|expir/, "ما حان موعده": /موعد|حان/, "أجور معلّقة": /معلق/, "التسبيقات": /تسبيق/, "الأقدمية": /اقدميه/, "رحلات اليوم": /رحلات اليوم|اعمال اليوم/, "أجور هذا الأسبوع": /اجور.*اسبوع/, "غياب هذه الدورة": /غياب|غاب/, "فواتير لم تُدفع": /لم تدفع|غير مدفوع|impaye/, "المربوط بالتسيير": /مربوط|مرتبط/, "آجال المشاريع": /اجال|مشاريع/, "التنبيهات العاجلة": /عاجل/, "ماذا أفعل اليوم؟": /افعل|ندير/, "رسائل بلا رد": /بلا رد|لم نرد/, "ما ينقص المذكرة": /ينقص|ناقص/, "آخر الوثائق": /اخر (ال)?(وثائق|فواتير)/ };
  function answer(q, f, hit) {
    var z = nz(q); if (ASKAI.test(z)) return null; var qs = words(q);
    if (hit.length) {
      var known = {}; hit.forEach(function (x) { words(x.n).forEach(function (w) { known[w] = 1; }); nz(x.n).split(" ").forEach(function (w) { known[w] = 1; }); });
      var rest = qs.filter(function (w) { return !Object.keys(known).some(function (k) { return same(w, k); }); });
      if (rest.length > 1) return null;
      return hit.slice(0, 6).map(function (x) { return "**" + x.n + "** (" + x.k + ")\n" + x.t.split("، ").map(function (l) { return "- " + l; }).join("\n"); }).join("\n\n") + (hit.length > 6 ? "\n\nوجدت " + hit.length + " نتيجة، اكتب الاسم كاملاً." : "");
    }
    if (qs.length > 4) return null;
    var b = f.btn.filter(function (x) { return RX[x[0]] && RX[x[0]].test(z); }); return b.length === 1 ? b[0][1]() : null;
  }
  // ── أرقام في جواب الذكاء غير موجودة في البيانات المرسلة إليه
  function nums(t) {
    t = String(t).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/\d{1,4}[\/\-]\d{1,2}[\/\-]\d{1,4}/g, " ").replace(/\d{1,2}:\d\d(:\d\d)?/g, " ");
    return (t.match(/\d[\d.,\u00a0\u202f ]*\d|\d/g) || []).reduce(function (o, r) {
      r = r.trim(); var parts = / /.test(r) && !/^\d{1,3}([ \u00a0\u202f]\d{3})+([.,]\d+)?$/.test(r) ? r.split(/ +/) : [r];
      parts.forEach(function (s) { s = s.replace(/[\s\u00a0\u202f]/g, "").replace(/[.,]+$/, ""); if (!s) return; var i = Math.max(s.lastIndexOf(","), s.lastIndexOf(".")), a = s.slice(i + 1), v = i < 0 ? +s : (a.length === 3 && !(s.indexOf(",") >= 0 && s.indexOf(".") >= 0)) || (s.match(/[.,]/g).length > 1 && s.indexOf(",") * s.indexOf(".") > 0 && a.length === 3) ? +s.replace(/[.,]/g, "") : +(s.slice(0, i).replace(/[.,]/g, "") + "." + a); if (isFinite(v)) o.push([s, v]); }); return o;
    }, []);
  }
  function unknown(ans, ref) { var h = {}; nums(ref).forEach(function (x) { h[x[1].toFixed(2)] = 1; h[Math.round(x[1])] = 1; }); var seen = {}; return nums(ans).filter(function (x) { return x[1] >= 100 && !h[x[1].toFixed(2)] && !(x[1] % 1 === 0 && h[x[1]]) && !seen[x[1]] && (seen[x[1]] = 1); }).map(function (x) { return x[0]; }); }

  function app() { var p = location.pathname; return APPS[/memoire\.html$/.test(p) ? "memoire" : /\/apps\.html$/.test(p) ? "apps" : p.split("/").filter(function (x) { return x && !/\.html$/.test(x); }).pop()] || null; }
  window.EGTPHFacts = {
    get: function () { var a = app(); if (!a) return null; try { return a.get(); } catch (e) { return null; } },
    checks: function () { var a = app(); if (!a) return null; try { return a.chk(); } catch (e) { return null; } },
    find: find, answer: answer, unknown: unknown, nums: nums, norm: nz
  };
})();
