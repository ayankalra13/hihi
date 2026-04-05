/**
 * Contact page form — international phone validation, success message
 */
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  if (!form) return;

  var nameEl = document.getElementById("contact-name");
  var emailEl = document.getElementById("contact-email");
  var mobileEl = document.getElementById("contact-mobile");
  var subjectEl = document.getElementById("contact-subject");
  var messageEl = document.getElementById("contact-message");
  var submitBtn = form.querySelector('button[type="submit"]');
  var successEl = document.getElementById("contact-success");

  function showErr(id, msg) {
    var e = document.getElementById(id);
    if (e) {
      e.textContent = msg;
      e.classList.add("visible");
    }
  }

  function clearErrs() {
    form.querySelectorAll(".field-error").forEach(function (x) {
      x.classList.remove("visible");
      x.textContent = "";
    });
    form.querySelectorAll(".error").forEach(function (x) {
      x.classList.remove("error");
    });
  }

  function bind(field, errId, fn) {
    if (!field) return;
    field.addEventListener("blur", function () {
      var err = fn();
      if (err) {
        showErr(errId, err);
        field.classList.add("error");
      } else {
        field.classList.remove("error");
        var fe = document.getElementById(errId);
        if (fe) fe.classList.remove("visible");
      }
    });
  }

  bind(nameEl, "err-c-name", function () {
    return nameEl.value.trim() ? null : "Please enter your name.";
  });
  bind(emailEl, "err-c-email", function () {
    if (!emailEl.value.trim()) return "Please enter your email.";
    return validateEmail(emailEl.value) ? null : "Please enter a valid email.";
  });
  bind(mobileEl, "err-c-mobile", function () {
    return isValidInternationalPhone(mobileEl.value)
      ? null
      : "Enter a valid phone number with country code (8–15 digits).";
  });
  bind(subjectEl, "err-c-subject", function () {
    return subjectEl.value.trim() ? null : "Please enter a subject.";
  });
  bind(messageEl, "err-c-message", function () {
    return messageEl.value.trim() ? null : "Please enter your message.";
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrs();
    var ok = true;
    if (!nameEl.value.trim()) {
      showErr("err-c-name", "Please enter your name.");
      nameEl.classList.add("error");
      ok = false;
    }
    if (!emailEl.value.trim() || !validateEmail(emailEl.value)) {
      showErr("err-c-email", "Please enter a valid email.");
      emailEl.classList.add("error");
      ok = false;
    }
    if (!isValidInternationalPhone(mobileEl.value)) {
      showErr("err-c-mobile", "Enter a valid phone number with country code (8–15 digits).");
      mobileEl.classList.add("error");
      ok = false;
    }
    if (!subjectEl.value.trim()) {
      showErr("err-c-subject", "Please enter a subject.");
      subjectEl.classList.add("error");
      ok = false;
    }
    if (!messageEl.value.trim()) {
      showErr("err-c-message", "Please enter your message.");
      messageEl.classList.add("error");
      ok = false;
    }
    if (!ok) return;

    submitBtn.disabled = true;
    window.setTimeout(function () {
      submitBtn.disabled = false;
      form.style.display = "none";
      if (successEl) {
        successEl.classList.add("visible");
        successEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 800);
  });
})();
