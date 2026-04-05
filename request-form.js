/**
 * Request consultation form — validation, drag-drop, success state
 */
(function () {
  "use strict";

  var form = document.getElementById("consultation-form");
  if (!form) return;

  var MAX_BYTES = 20 * 1024 * 1024;
  var ALLOWED = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];

  var fullName = document.getElementById("fullName");
  var email = document.getElementById("email");
  var mobile = document.getElementById("mobile");
  var countrySelect = document.getElementById("countrySelect");
  var subdivisionSelect = document.getElementById("subdivisionSelect");
  var city = document.getElementById("city");
  var ageRange = document.getElementById("ageRange");
  var concern = document.getElementById("concern");
  var duration = document.getElementById("duration");
  var consent = document.getElementById("consent");
  var terms = document.getElementById("terms");
  var fileInput = document.getElementById("fileUpload");
  var dropzone = document.getElementById("dropzone");
  var fileList = document.getElementById("fileList");
  var successWrap = document.getElementById("form-success");
  var successName = document.getElementById("success-name");
  var submitBtn = form.querySelector('button[type="submit"]');

  function showError(id, msg) {
    var el = document.getElementById(id);
    var inp = document.querySelector('[data-error-field="' + id + '"]');
    if (inp) inp.classList.add("error");
    if (el) {
      el.textContent = msg;
      el.classList.add("visible");
    }
  }

  function clearErrors() {
    form.querySelectorAll(".field-error").forEach(function (e) {
      e.classList.remove("visible");
      e.textContent = "";
    });
    form.querySelectorAll(".error").forEach(function (i) {
      i.classList.remove("error");
    });
  }

  function bindRealtime(field, errId, check) {
    if (!field) return;
    field.addEventListener("blur", function () {
      var err = check();
      if (err) showError(errId, err);
      else {
        field.classList.remove("error");
        var fe = document.getElementById(errId);
        if (fe) fe.classList.remove("visible");
      }
    });
    field.addEventListener("input", function () {
      if (field.classList.contains("error")) {
        var err = check();
        if (!err) {
          field.classList.remove("error");
          var fe = document.getElementById(errId);
          if (fe) fe.classList.remove("visible");
        }
      }
    });
    field.addEventListener("change", function () {
      if (field.classList.contains("error")) {
        var err = check();
        if (!err) {
          field.classList.remove("error");
          var fe = document.getElementById(errId);
          if (fe) fe.classList.remove("visible");
        }
      }
    });
  }

  bindRealtime(fullName, "err-name", function () {
    if (!fullName.value.trim()) return "Please enter your full name.";
    return null;
  });

  bindRealtime(email, "err-email", function () {
    if (!email.value.trim()) return "Please enter your email address.";
    if (typeof validateEmail !== "function" || !validateEmail(email.value))
      return "Please enter a valid email address.";
    return null;
  });

  bindRealtime(mobile, "err-mobile", function () {
    if (typeof isValidInternationalPhone !== "function" || !isValidInternationalPhone(mobile.value))
      return "Enter a valid phone number with country code (e.g. +1…, +44…). Use 8–15 digits after the +.";
    return null;
  });

  function subdivisionVisibleAndRequired() {
    var g = document.getElementById("subdivision-group");
    if (!g || g.hidden || !subdivisionSelect) return false;
    return subdivisionSelect.options.length > 1;
  }

  bindRealtime(countrySelect, "err-country", function () {
    if (!countrySelect || countrySelect.disabled) return "Please wait for the country list to finish loading.";
    if (!countrySelect.value) return "Please select your country or territory of residence.";
    return null;
  });

  bindRealtime(subdivisionSelect, "err-subdivision", function () {
    if (!subdivisionVisibleAndRequired()) return null;
    if (!subdivisionSelect.value) return "Please select your state, province, or region.";
    return null;
  });

  bindRealtime(city, "err-city", function () {
    if (!city.value.trim()) return "Please enter your city or locality.";
    return null;
  });

  if (countrySelect) {
    countrySelect.addEventListener("change", function () {
      document.getElementById("err-subdivision").classList.remove("visible");
      subdivisionSelect.classList.remove("error");
    });
  }
  if (subdivisionSelect) {
    subdivisionSelect.addEventListener("change", function () {
      document.getElementById("err-subdivision").classList.remove("visible");
      subdivisionSelect.classList.remove("error");
    });
  }

  bindRealtime(ageRange, "err-age", function () {
    if (!ageRange.value) return "Please select an age range.";
    return null;
  });

  bindRealtime(concern, "err-concern", function () {
    var t = concern.value.trim();
    if (!t) return "Please describe your primary concern.";
    if (t.length > 500) return "Please keep this under 500 characters.";
    return null;
  });

  bindRealtime(duration, "err-duration", function () {
    if (!duration.value) return "Please select how long you've had symptoms.";
    return null;
  });

  var selectedFiles = [];

  function renderFiles() {
    fileList.innerHTML = "";
    selectedFiles.forEach(function (f, i) {
      var li = document.createElement("li");
      li.textContent = f.name + " (" + Math.round(f.size / 1024) + " KB)";
      fileList.appendChild(li);
    });
  }

  function addFiles(files) {
    Array.from(files).forEach(function (f) {
      var okType = ALLOWED.indexOf(f.type) !== -1 || /\.(pdf|jpe?g|png)$/i.test(f.name);
      if (!okType) {
        showError("err-files", "Only PDF, JPG, and PNG files are allowed.");
        return;
      }
      if (f.size > MAX_BYTES) {
        showError("err-files", "Each file must be 20 MB or smaller.");
        return;
      }
      selectedFiles.push(f);
      document.getElementById("err-files").classList.remove("visible");
    });
    renderFiles();
  }

  form.querySelectorAll('input[name="diagnosis"]').forEach(function (r) {
    r.addEventListener("change", function () {
      document.getElementById("err-diagnosis").classList.remove("visible");
    });
  });
  form.querySelectorAll('input[name="hospital"]').forEach(function (r) {
    r.addEventListener("change", function () {
      document.getElementById("err-hospital").classList.remove("visible");
    });
  });
  form.querySelectorAll('input[name="reviewType"]').forEach(function (r) {
    r.addEventListener("change", function () {
      document.getElementById("err-review").classList.remove("visible");
    });
  });
  if (consent)
    consent.addEventListener("change", function () {
      document.getElementById("err-consent").classList.remove("visible");
    });
  if (terms)
    terms.addEventListener("change", function () {
      document.getElementById("err-terms").classList.remove("visible");
    });

  if (concern) {
    var cc = document.getElementById("concern-count");
    function updCount() {
      if (cc) cc.textContent = concern.value.length + " / 500";
    }
    concern.addEventListener("input", updCount);
    updCount();
  }

  if (dropzone && fileInput) {
    dropzone.addEventListener("click", function () {
      fileInput.click();
    });
    dropzone.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInput.click();
      }
    });
    dropzone.addEventListener("dragover", function (e) {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
    dropzone.addEventListener("dragleave", function () {
      dropzone.classList.remove("dragover");
    });
    dropzone.addEventListener("drop", function (e) {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener("change", function () {
      if (fileInput.files) addFiles(fileInput.files);
      fileInput.value = "";
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrors();
    var ok = true;

    if (!fullName.value.trim()) {
      showError("err-name", "Please enter your full name.");
      ok = false;
    }
    if (!email.value.trim()) {
      showError("err-email", "Please enter your email address.");
      ok = false;
    } else if (!validateEmail(email.value)) {
      showError("err-email", "Please enter a valid email address.");
      ok = false;
    }
    if (!isValidInternationalPhone(mobile.value)) {
      showError("err-mobile", "Enter a valid phone number with country code (e.g. +1…, +44…). Use 8–15 digits after the +.");
      ok = false;
    }
    if (!countrySelect || countrySelect.disabled) {
      showError("err-country", "Please wait for the country list to load, or refresh the page.");
      ok = false;
    } else if (!countrySelect.value) {
      showError("err-country", "Please select your country or territory of residence.");
      ok = false;
    }
    if (subdivisionVisibleAndRequired() && subdivisionSelect && !subdivisionSelect.value) {
      showError("err-subdivision", "Please select your state, province, or region.");
      ok = false;
    }
    if (!city.value.trim()) {
      showError("err-city", "Please enter your city or locality.");
      ok = false;
    }
    if (!ageRange.value) {
      showError("err-age", "Please select an age range.");
      ok = false;
    }
    var c = concern.value.trim();
    if (!c) {
      showError("err-concern", "Please describe your primary concern.");
      ok = false;
    } else if (c.length > 500) {
      showError("err-concern", "Please keep this under 500 characters.");
      ok = false;
    }
    if (!duration.value) {
      showError("err-duration", "Please select how long you've had symptoms.");
      ok = false;
    }
    if (!form.querySelector('input[name="diagnosis"]:checked')) {
      showError("err-diagnosis", "Please tell us if you have received a diagnosis.");
      ok = false;
    }
    if (!form.querySelector('input[name="hospital"]:checked')) {
      showError("err-hospital", "Please select where you have sought care.");
      ok = false;
    }
    if (!form.querySelector('input[name="reviewType"]:checked')) {
      showError("err-review", "Please choose a consultation type.");
      ok = false;
    }
    if (!consent.checked) {
      showError("err-consent", "Please confirm consent for data processing as described in our Privacy Policy.");
      ok = false;
    }
    if (!terms.checked) {
      showError("err-terms", "Please accept the terms to continue.");
      ok = false;
    }

    if (!ok) {
      var first = form.querySelector(".error, .field-error.visible");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add("loading");

    window.setTimeout(function () {
      submitBtn.disabled = false;
      submitBtn.classList.remove("loading");
      form.style.display = "none";
      if (successWrap) {
        successWrap.classList.add("visible");
        if (successName) successName.textContent = fullName.value.trim().split(/\s+/)[0] || "there";
      }
      if (successWrap) {
        successWrap.setAttribute("tabindex", "-1");
        successWrap.focus({ preventScroll: true });
      }
      window.scrollTo({ top: form.offsetTop - 80, behavior: "smooth" });
    }, 1200);
  });
})();
