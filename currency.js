/**
 * Display currency preference — symbols only; legal settlement stays per invoice.
 * All elements with .js-currency-select stay in sync (e.g. footer + optional form disclosure).
 */
(function () {
  "use strict";

  var STORAGE_KEY = "soid-display-currency";

  var CURRENCIES = {
    INR: { sym: "\u20B9", code: "INR", name: "Indian Rupee" },
    USD: { sym: "$", code: "USD", name: "US Dollar" },
    EUR: { sym: "\u20AC", code: "EUR", name: "Euro" },
    GBP: { sym: "\u00A3", code: "GBP", name: "British Pound" },
    AED: { sym: "AED\u00A0", code: "AED", name: "UAE Dirham" },
    SGD: { sym: "S$", code: "SGD", name: "Singapore Dollar" },
  };

  function apply(code) {
    if (!CURRENCIES[code]) code = "INR";
    var meta = CURRENCIES[code];
    document.documentElement.setAttribute("data-display-currency", code);
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch (e) {}

    document.querySelectorAll("[data-ccy-symbol]").forEach(function (el) {
      el.textContent = meta.sym;
    });
    document.querySelectorAll("[data-ccy-code]").forEach(function (el) {
      el.textContent = meta.code;
    });
  }

  function init() {
    var selects = document.querySelectorAll(".js-currency-select");
    if (!selects.length) {
      var saved;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch (e) {
        saved = null;
      }
      apply(saved && CURRENCIES[saved] ? saved : "INR");
      return;
    }

    var saved;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      saved = null;
    }
    var initial = saved && CURRENCIES[saved] ? saved : "INR";

    selects.forEach(function (sel) {
      sel.value = initial;
    });
    apply(initial);

    selects.forEach(function (sel) {
      sel.addEventListener("change", function () {
        var v = sel.value;
        selects.forEach(function (s) {
          s.value = v;
        });
        apply(v);
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
