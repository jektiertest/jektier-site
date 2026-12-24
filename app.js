// جيكتر — سكربت الموقع الثابت
(function () {
  "use strict";

  var WA = "201003546212";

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
      burger.textContent = open ? "✕" : "☰";
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.textContent = "☰";
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.textContent = "☰";
        burger.focus();
      }
    });
  }
})();
