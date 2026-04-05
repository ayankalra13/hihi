/**
 * FAQ search — filter accordion items by query
 */
(function () {
  "use strict";

  var input = document.getElementById("faq-search");
  if (!input) return;

  var items = document.querySelectorAll(".faq-item");
  var groups = document.querySelectorAll(".faq-group");
  var empty = document.getElementById("faq-empty");

  function norm(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function run() {
    var q = norm(input.value);
    var anyVisible = false;

    items.forEach(function (item) {
      var hay = norm(item.getAttribute("data-search"));
      var match = !q || hay.indexOf(q) !== -1;
      item.classList.toggle("hidden", !match);
      if (match) anyVisible = true;
    });

    groups.forEach(function (g) {
      var visibleInGroup = g.querySelector(".faq-item:not(.hidden)");
      g.classList.toggle("hidden", !visibleInGroup);
    });

    if (empty) {
      empty.classList.toggle("visible", q.length > 0 && !anyVisible);
    }
  }

  input.addEventListener("input", run);
  input.addEventListener("search", run);
})();
