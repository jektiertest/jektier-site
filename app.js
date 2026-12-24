// جيكتر — سكربت الموقع الثابت
(function () {
  "use strict";

  var WA = "201003546212";

  // ---------- الثمانية خدمات ----------
  var SERVICES = [
    { n: 1, name: "QR كافيتريا بالترابيزات", what: "كل ترابيزة بكود يفتح على رقمها، والطلب يوصل للكاشير بالترابيزة والصنف.", price: "٦,٠٠٠ ج.م + ٦٠٠ ج.م شهريًا", dur: "من ٥ إلى ١٠ أيام" },
    { n: 2, name: "صفحة هبوط", what: "صفحة واحدة بهدف واحد، سريعة على الموبايل، مع تتبع.", price: "٦,٠٠٠ ج.م", dur: "من ٢ إلى ٤ أيام" },
    { n: 3, name: "صفحات سوبر ماركت على شيتس وفورم", what: "منتجاتك وعروضك على صفحة، والطلبات في شيت واحد وواتساب.", price: "٥,٠٠٠ ج.م + ٤٠٠ ج.م شهريًا", dur: "من ٤ إلى ٧ أيام" },
    { n: 4, name: "QR دفع (فودافون كاش / إنستايباي)", what: "صفحة فيها كود QR لرقم المحفظة وزرار نسخ، وكل التحويلات بتتسجل في شيت.", price: "١,٢٠٠ ج.م", extra: "كإضافة مع أي خدمة: ٨٠٠ ج.م", dur: "نص يوم" },
    { n: 5, name: "QR لينك تري بأقسام", what: "لينك واحد لكل حاجة بكود QR للطباعة على الفلاير والفاتورة.", price: "١,٥٠٠ ج.م", extra: "كإضافة مع أي خدمة: ٨٠٠ ج.م", dur: "يوم واحد" },
    { n: 6, name: "توثيق جوجل", what: "Google Business Profile وSearch Console وAnalytics، وربط الخريطة، وتقرير شهري.", price: "٣,٠٠٠ ج.م + ١,٥٠٠ ج.م شهريًا", dur: "من ٢ إلى ٣ أيام" },
    { n: 7, name: "موقع كامل", what: "٥–٧ صفحات + خريطة + زرار واتساب، وبيظهر على جوجل.", price: "من ١٤,٠٠٠ إلى ١٨,٠٠٠ ج.م", dur: "من ٧ إلى ١٤ يوم" },
    { n: 8, name: "تطبيق (PWA)", what: "موقع بيتثبت على شاشة الموبايل باسمك وأيقونتك، مش تطبيق على App Store أو Google Play.", price: "١٨,٠٠٠ ج.م", dur: "من ١٠ إلى ٢٠ يوم" }
  ];

  var grid = document.getElementById("paidGrid");
  if (grid) {
    grid.innerHTML = SERVICES.map(function (s) {
      var href = "https://wa.me/" + WA + "?text=" + encodeURIComponent("عايز " + s.name);
      return '<article class="svc">' +
        '<h3>' + s.n + ". " + s.name + "</h3>" +
        '<p class="what">' + s.what + "</p>" +
        '<div class="row"><span class="p">' + s.price + "</span><span class=\"d\">" + s.dur + "</span></div>" +
        (s.extra ? '<p class="extra">' + s.extra + "</p>" : "") +
        '<a class="go" href="' + href + '">اطلب دي على واتساب ←</a>' +
        "</article>";
    }).join("");
  }

  // ---------- مواقيت الصلاة ----------
  var strip = document.getElementById("prayer");
  var list = document.getElementById("prayerList");
  var NAMES = [["Fajr", "الفجر"], ["Dhuhr", "الظهر"], ["Asr", "العصر"], ["Maghrib", "المغرب"], ["Isha", "العشاء"]];
  var API = "https://api.aladhan.com/v1/timingsByCity?city=Hurghada&country=Egypt&method=5";

  function to12(t) {
    var p = String(t).split(":");
    var h = parseInt(p[0], 10), m = p[1] || "00";
    var suffix = h >= 12 ? "م" : "ص";
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ":" + m + " " + suffix;
  }

  if (strip && list && window.fetch) {
    fetch(API)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var t = data && data.data && data.data.timings;
        if (!t) return;
        var now = new Date();
        var minsNow = now.getHours() * 60 + now.getMinutes();
        var items = NAMES.map(function (pair) {
          var raw = t[pair[0]];
          var h = parseInt(String(raw).split(":")[0], 10);
          var m = parseInt(String(raw).split(":")[1], 10);
          return { key: pair[0], label: pair[1], text: to12(raw), mins: h * 60 + m };
        }).filter(function (x) { return x.text && x.text.indexOf("NaN") === -1; });
        if (!items.length) return;
        var next = items.find(function (x) { return x.mins > minsNow; }) || items[0];
        list.innerHTML = items.map(function (x) {
          return '<span class="' + (x.key === next.key ? "next" : "") + '">' + x.label + ": <b>" + x.text + "</b></span>";
        }).join("");
        strip.hidden = false;
      })
      .catch(function () { /* لو الطلب فشل: الشريط يفضل مخفي */ });
  }

  // ---------- الفورم -> واتساب ----------
  var form = document.getElementById("leadForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = new FormData(form);
      var name = (f.get("name") || "").toString().trim();
      var phone = (f.get("phone") || "").toString().trim();
      var biz = (f.get("biz") || "").toString().trim();
      var note = (f.get("note") || "").toString().trim();
      if (!name || !phone) {
        alert("محتاج الاسم ورقم الواتساب.");
        return;
      }
      var lines = ["أهلًا جيكتر،", "الاسم: " + name, "واتساب: " + phone];
      if (biz) lines.push("النشاط: " + biz);
      if (note) lines.push("ملاحظة: " + note);
      lines.push("(من صفحة جيكتر)");
      window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
    });
  }

  // ---------- قائمة الموبايل ----------
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        nav.style.display = "flex";
        nav.style.position = "absolute";
        nav.style.flexDirection = "column";
        nav.style.top = "64px";
        nav.style.insetInlineStart = "0";
        nav.style.right = "0";
        nav.style.background = "#070B2A";
        nav.style.padding = "14px 18px";
        nav.style.borderBottom = "1px solid #232A55";
        nav.style.gap = "12px";
      } else {
        nav.style.display = "";
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { nav.classList.remove("open"); nav.style.display = ""; }
    });
  }
})();
