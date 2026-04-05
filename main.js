/**
 * SecondOpinion ID — global UI: mobile nav, accordions, scroll reveal
 */
(function () {
  "use strict";

  var nav = document.querySelector(".site-nav");
  var toggle = document.querySelector(".nav-toggle");
  var backdrop = document.querySelector(".nav-backdrop");

  function setNavOpen(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", open);
    if (backdrop) {
      backdrop.classList.toggle("is-open", open);
      backdrop.setAttribute("aria-hidden", open ? "false" : "true");
    }
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!expanded);
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      setNavOpen(false);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setNavOpen(false);
  });

  if (nav) {
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        if (window.matchMedia("(max-width: 959px)").matches) setNavOpen(false);
      });
    });
  }

  /* Accordions */
  document.querySelectorAll(".accordion").forEach(function (acc) {
    acc.querySelectorAll(".accordion-trigger").forEach(function (btn) {
      var panelId = btn.getAttribute("aria-controls");
      var panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var single = acc.getAttribute("data-accordion-single") === "true";

        if (single) {
          acc.querySelectorAll(".accordion-trigger").forEach(function (b) {
            var pid = b.getAttribute("aria-controls");
            var p = pid ? document.getElementById(pid) : null;
            b.setAttribute("aria-expanded", "false");
            if (p) {
              p.classList.remove("is-open");
              p.hidden = true;
            }
          });
        }

        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (expanded) {
          panel.classList.remove("is-open");
          panel.hidden = true;
        } else {
          panel.classList.add("is-open");
          panel.hidden = false;
        }
      });
    });
  });

  /* Scroll reveal */
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var revealEls = document.querySelectorAll(".reveal");
    if (revealEls.length) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach(function (el) {
        io.observe(el);
      });
    }
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }
})();
