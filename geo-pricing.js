/**
 * Geography-based indicative rates for billable physician consultation time (paid pathway).
 * US / India match requested anchors; other regions use balanced local-currency tiers (illustrative).
 * Written report fees are quoted separately — see Terms and your engagement letter.
 */
(function () {
  "use strict";

  /** Rough USD value of one unit of currency for on-site preview only (not live FX). */
  var IN_USD = {
    USD: 1,
    INR: 1 / 86,
    EUR: 1.06,
    GBP: 1.27,
    CAD: 0.71,
    AUD: 0.65,
    NZD: 0.59,
    SGD: 0.74,
    AED: 0.27,
    SAR: 0.27,
    QAR: 0.27,
    KWD: 3.25,
    OMR: 2.6,
    BHD: 2.65,
    CHF: 1.12,
    NOK: 0.088,
    SEK: 0.091,
    DKK: 0.14,
    PLN: 0.24,
    CZK: 0.043,
    HUF: 0.0027,
    RON: 0.22,
    BGN: 0.55,
    JPY: 0.0066,
    KRW: 0.00073,
    MXN: 0.055,
    BRL: 0.18,
    ZAR: 0.055,
    CNY: 0.138,
    TRY: 0.029,
    THB: 0.029,
    MYR: 0.22,
    IDR: 0.000062,
    PHP: 0.017,
    VND: 0.000038,
    PKR: 0.0035,
    BDT: 0.0083,
    LKR: 0.0031,
    NPR: 0.0074,
    EGP: 0.02,
    NGN: 0.00063,
    KES: 0.0077,
    GHS: 0.065,
    COP: 0.00024,
    ARS: 0.001,
    CLP: 0.001,
    PEN: 0.27,
    TWD: 0.031,
    ILS: 0.27,
    HKD: 0.128,
    ISK: 0.0071,
  };

  function sym(ccy) {
    var s = {
      USD: "$",
      INR: "₹",
      EUR: "€",
      GBP: "£",
      CAD: "CA$",
      AUD: "A$",
      NZD: "NZ$",
      SGD: "S$",
      AED: "AED ",
      SAR: "SAR ",
      JPY: "¥",
      KRW: "₩",
      CHF: "CHF ",
      CNY: "CN¥",
      HKD: "HK$",
    };
    return s[ccy] || ccy + " ";
  }

  function fmt(n, ccy) {
    var abs = Math.round(n * 100) / 100;
    if (
      ccy === "JPY" ||
      ccy === "KRW" ||
      ccy === "VND" ||
      ccy === "IDR" ||
      ccy === "HUF" ||
      ccy === "ISK" ||
      ccy === "CLP" ||
      ccy === "COP" ||
      ccy === "NGN"
    ) {
      return Math.round(n).toLocaleString();
    }
    return abs.toLocaleString(undefined, { maximumFractionDigits: 0 });
  }

  /** @typedef {{ iso: string, ccy: string, baseM: number, base: number, extraM: number, extra: number, regionLabel: string }} PricingRule */

  var US = { iso: "US", ccy: "USD", baseM: 60, base: 200, extraM: 15, extra: 50, regionLabel: "United States" };
  var IN = { iso: "IN", ccy: "INR", baseM: 60, base: 500, extraM: 30, extra: 300, regionLabel: "India" };

  var EU_EUR = { ccy: "EUR", baseM: 60, base: 172, extraM: 15, extra: 43, regionLabel: "Euro area" };
  var EU_ISO = new Set([
    "AT", "BE", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES", "HR",
  ]);

  /** National currency EU / EEA (non-euro or mixed). */
  var SPECIFIC = {
    GB: { ccy: "GBP", baseM: 60, base: 155, extraM: 15, extra: 39, regionLabel: "United Kingdom" },
    CH: { ccy: "CHF", baseM: 60, base: 185, extraM: 15, extra: 46, regionLabel: "Switzerland" },
    NO: { ccy: "NOK", baseM: 60, base: 2180, extraM: 15, extra: 545, regionLabel: "Norway" },
    IS: { ccy: "ISK", baseM: 60, base: 28800, extraM: 15, extra: 7200, regionLabel: "Iceland" },
    SE: { ccy: "SEK", baseM: 60, base: 2180, extraM: 15, extra: 545, regionLabel: "Sweden" },
    DK: { ccy: "DKK", baseM: 60, base: 1420, extraM: 15, extra: 355, regionLabel: "Denmark" },
    PL: { ccy: "PLN", baseM: 60, base: 780, extraM: 15, extra: 195, regionLabel: "Poland" },
    CZ: { ccy: "CZK", baseM: 60, base: 4550, extraM: 15, extra: 1140, regionLabel: "Czech Republic" },
    HU: { ccy: "HUF", baseM: 60, base: 72000, extraM: 15, extra: 18000, regionLabel: "Hungary" },
    RO: { ccy: "RON", baseM: 60, base: 920, extraM: 15, extra: 230, regionLabel: "Romania" },
    BG: { ccy: "BGN", baseM: 60, base: 355, extraM: 15, extra: 89, regionLabel: "Bulgaria" },
    CA: { ccy: "CAD", baseM: 60, base: 275, extraM: 15, extra: 69, regionLabel: "Canada" },
    AU: { ccy: "AUD", baseM: 60, base: 315, extraM: 15, extra: 79, regionLabel: "Australia" },
    NZ: { ccy: "NZD", baseM: 60, base: 345, extraM: 15, extra: 86, regionLabel: "New Zealand" },
    SG: { ccy: "SGD", baseM: 60, base: 275, extraM: 15, extra: 69, regionLabel: "Singapore" },
    JP: { ccy: "JPY", baseM: 60, base: 32200, extraM: 15, extra: 8050, regionLabel: "Japan" },
    KR: { ccy: "KRW", baseM: 60, base: 292000, extraM: 15, extra: 73000, regionLabel: "South Korea" },
    CN: { ccy: "CNY", baseM: 60, base: 1480, extraM: 15, extra: 370, regionLabel: "China" },
    HK: { ccy: "HKD", baseM: 60, base: 1580, extraM: 15, extra: 395, regionLabel: "Hong Kong" },
    TW: { ccy: "TWD", baseM: 60, base: 6550, extraM: 15, extra: 1640, regionLabel: "Taiwan" },
    AE: { ccy: "AED", baseM: 60, base: 735, extraM: 15, extra: 184, regionLabel: "United Arab Emirates" },
    SA: { ccy: "SAR", baseM: 60, base: 750, extraM: 15, extra: 188, regionLabel: "Saudi Arabia" },
    KW: { ccy: "KWD", baseM: 60, base: 62, extraM: 15, extra: 16, regionLabel: "Kuwait" },
    QA: { ccy: "QAR", baseM: 60, base: 730, extraM: 15, extra: 183, regionLabel: "Qatar" },
    BH: { ccy: "BHD", baseM: 60, base: 76, extraM: 15, extra: 19, regionLabel: "Bahrain" },
    OM: { ccy: "OMR", baseM: 60, base: 78, extraM: 15, extra: 20, regionLabel: "Oman" },
    MX: { ccy: "MXN", baseM: 60, base: 3450, extraM: 15, extra: 863, regionLabel: "Mexico" },
    BR: { ccy: "BRL", baseM: 60, base: 1020, extraM: 15, extra: 255, regionLabel: "Brazil" },
    ZA: { ccy: "ZAR", baseM: 60, base: 3850, extraM: 15, extra: 963, regionLabel: "South Africa" },
    TR: { ccy: "TRY", baseM: 60, base: 6850, extraM: 15, extra: 1713, regionLabel: "Turkey" },
    IL: { ccy: "ILS", baseM: 60, base: 735, extraM: 15, extra: 184, regionLabel: "Israel" },
    RU: { ccy: "USD", baseM: 60, base: 165, extraM: 15, extra: 42, regionLabel: "Russia (USD invoice option)" },
    UA: { ccy: "EUR", baseM: 60, base: 145, extraM: 15, extra: 36, regionLabel: "Ukraine (representative)" },
    TH: { ccy: "THB", baseM: 60, base: 7350, extraM: 15, extra: 1838, regionLabel: "Thailand" },
    MY: { ccy: "MYR", baseM: 60, base: 940, extraM: 15, extra: 235, regionLabel: "Malaysia" },
    ID: { ccy: "IDR", baseM: 60, base: 3350000, extraM: 15, extra: 838000, regionLabel: "Indonesia" },
    PH: { ccy: "PHP", baseM: 60, base: 12200, extraM: 15, extra: 3050, regionLabel: "Philippines" },
    VN: { ccy: "VND", baseM: 60, base: 5200000, extraM: 15, extra: 1300000, regionLabel: "Vietnam" },
    PK: { ccy: "PKR", baseM: 60, base: 58500, extraM: 30, extra: 35200, regionLabel: "Pakistan" },
    BD: { ccy: "BDT", baseM: 60, base: 24200, extraM: 30, extra: 14500, regionLabel: "Bangladesh" },
    NP: { ccy: "NPR", baseM: 60, base: 29200, extraM: 30, extra: 17500, regionLabel: "Nepal" },
    LK: { ccy: "LKR", baseM: 60, base: 65500, extraM: 30, extra: 39300, regionLabel: "Sri Lanka" },
    EG: { ccy: "EGP", baseM: 60, base: 10200, extraM: 15, extra: 2550, regionLabel: "Egypt" },
    NG: { ccy: "NGN", baseM: 60, base: 315000, extraM: 15, extra: 78800, regionLabel: "Nigeria" },
    KE: { ccy: "KES", baseM: 60, base: 26200, extraM: 15, extra: 6550, regionLabel: "Kenya" },
    GH: { ccy: "GHS", baseM: 60, base: 2450, extraM: 15, extra: 613, regionLabel: "Ghana" },
    AR: { ccy: "USD", baseM: 60, base: 140, extraM: 15, extra: 35, regionLabel: "Argentina (USD illustrative)" },
    CL: { ccy: "CLP", baseM: 60, base: 198000, extraM: 15, extra: 49500, regionLabel: "Chile" },
    CO: { ccy: "COP", baseM: 60, base: 820000, extraM: 15, extra: 205000, regionLabel: "Colombia" },
    PE: { ccy: "PEN", baseM: 60, base: 745, extraM: 15, extra: 186, regionLabel: "Peru" },
  };

  var HIGH_INCOME_EXTRA = new Set([
    "LI", "MC", "LU", "SM", "AD", "BM", "KY", "TC", "VG", "GI", "FO", "GL",
  ]);

  var UPPER_MIDDLE = new Set([
    "BY", "KZ", "TM", "RS", "BA", "MK", "AL", "ME", "TN", "DZ", "LY", "IQ", "JO", "LB", "PA", "CR", "UY", "MU", "SC", "MV", "FJ", "WS", "TO",
  ]);

  /** ~lower-middle / fragile — USD-denominated indicative tier */
  var LOWER_USD = { ccy: "USD", baseM: 60, base: 95, extraM: 15, extra: 24, regionLabel: "Representative lower-cost tier (USD)" };

  /** Broad fallback — upper-middle world norm */
  var STANDARD_USD = { ccy: "USD", baseM: 60, base: 165, extraM: 15, extra: 42, regionLabel: "Standard international (USD)" };

  function merge(iso, template) {
    return {
      iso: iso,
      ccy: template.ccy,
      baseM: template.baseM,
      base: template.base,
      extraM: template.extraM,
      extra: template.extra,
      regionLabel: template.regionLabel,
    };
  }

  /** ISO codes we bill on the same grid as the 50 states */
  var US_ALIGNED = new Set(["PR", "GU", "VI", "AS", "MP", "UM"]);

  function getForIso(iso) {
    if (!iso || typeof iso !== "string") return null;
    iso = iso.toUpperCase();
    if (iso === "US" || US_ALIGNED.has(iso))
      return merge(iso, iso === "US" ? US : Object.assign({}, US, { regionLabel: "United States (territory)" }));
    if (iso === "IN") return merge(iso, IN);
    if (SPECIFIC[iso]) return merge(iso, SPECIFIC[iso]);
    if (EU_ISO.has(iso)) return merge(iso, { ccy: EU_EUR.ccy, baseM: EU_EUR.baseM, base: EU_EUR.base, extraM: EU_EUR.extraM, extra: EU_EUR.extra, regionLabel: EU_EUR.regionLabel });
    if (HIGH_INCOME_EXTRA.has(iso)) return merge(iso, { ccy: "USD", baseM: 60, base: 185, extraM: 15, extra: 46, regionLabel: "High-income (USD)" });
    if (UPPER_MIDDLE.has(iso)) return merge(iso, { ccy: "USD", baseM: 60, base: 135, extraM: 15, extra: 34, regionLabel: "Upper-middle (USD)" });
    if (iso.length === 2) return merge(iso, STANDARD_USD);
    return null;
  }

  function convertAmount(amount, fromCcy, toCcy) {
    if (!fromCcy || !toCcy || fromCcy === toCcy) return amount;
    var fu = IN_USD[fromCcy];
    var tu = IN_USD[toCcy];
    if (!fu || !tu) return null;
    var usd = amount * fu;
    return usd / tu;
  }

  function htmlForRule(rule, displayCcy) {
    if (!rule) return "<p>Select your country to see indicative rates.</p>";
    var d = displayCcy || "USD";
    var lines = [];
    lines.push(
      "<p><strong>First " +
        rule.baseM +
        " minutes:</strong> " +
        sym(rule.ccy) +
        fmt(rule.base, rule.ccy) +
        " <span class='geo-pricing-native'>(billed in " +
        rule.ccy +
        " for typical residents of " +
        rule.regionLabel +
        ")</span></p>"
    );
    lines.push(
      "<p><strong>Additional time:</strong> " +
        sym(rule.ccy) +
        fmt(rule.extra, rule.ccy) +
        " per " +
        rule.extraM +
        " minutes</p>"
    );
    var conv = convertAmount(rule.base, rule.ccy, d);
    var convExtra = convertAmount(rule.extra, rule.ccy, d);
    if (conv != null && d !== rule.ccy && IN_USD[d]) {
      lines.push(
        "<p class='form-hint geo-pricing-preview'>Approximate preview in " +
          d +
          ": first block ~" +
          sym(d) +
          fmt(conv, d) +
          "; add-on block ~" +
          sym(d) +
          fmt(convExtra, d) +
          " per " +
          rule.extraM +
          " min (illustrative only).</p>"
      );
    }
    lines.push(
      "<p class='form-hint' style='margin-bottom:0'>Full written expert opinions are quoted as a package. This table is for <strong>physician consultation time</strong> in the paid pathway. Taxes may apply. Your signed quote governs.</p>"
    );
    return lines.join("");
  }

  window.GeoPricing = {
    getForIso: getForIso,
    htmlForRule: htmlForRule,
    convertAmount: convertAmount,
    sym: sym,
    fmt: fmt,
  };
})();
