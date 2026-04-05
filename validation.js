/**
 * Phone: international-style (ITU E.164 national number length 8–15 digits).
 * Optional leading +, spaces, or hyphens stripped before counting digits.
 */
function normalizeInternationalPhone(value) {
  var s = String(value || "").trim();
  if (s.startsWith("+")) s = s.slice(1);
  return s.replace(/[\s\-\.\(\)]/g, "").replace(/\D/g, "");
}

function isValidInternationalPhone(value) {
  var d = normalizeInternationalPhone(value);
  return d.length >= 8 && d.length <= 15;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

window.normalizeInternationalPhone = normalizeInternationalPhone;
window.isValidInternationalPhone = isValidInternationalPhone;
window.validateEmail = validateEmail;
