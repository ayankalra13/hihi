/**
 * Updates #geo-pricing-panel when country or display-currency changes.
 */
(function () {
  "use strict";

  function displayCode() {
    return document.documentElement.getAttribute("data-display-currency") || "INR";
  }

  function render() {
    var sel = document.getElementById("countrySelect");
    var panel = document.getElementById("geo-pricing-panel");
    var body = document.getElementById("geo-pricing-body");
    if (!panel || !body || !window.GeoPricing) return;
    if (!sel || !sel.value || sel.disabled) {
      panel.setAttribute("hidden", "");
      return;
    }
    panel.removeAttribute("hidden");
    var rule = GeoPricing.getForIso(sel.value);
    body.innerHTML = GeoPricing.htmlForRule(rule, displayCode());
  }

  function init() {
    var sel = document.getElementById("countrySelect");
    if (sel) {
      sel.addEventListener("change", render);
      var obs = new MutationObserver(function () {
        if (sel.disabled === false) render();
      });
      obs.observe(sel, { attributes: true, attributeFilter: ["disabled"] });
    }
    document.addEventListener("change", function (e) {
      if (e.target && e.target.classList && e.target.classList.contains("js-currency-select")) render();
    });
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
