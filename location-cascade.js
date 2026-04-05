/**
 * Country → first-level subdivision (state/province/region) → city suggestions.
 * Data source: country-state-city (GPL-3.0), ISO-style reference — not an official government registry.
 */
(function () {
  var CSC_URL = "https://esm.sh/country-state-city@3.2.1";
  var MAX_CITY_SUGGESTIONS = 700;

  function init() {
    var countrySelect = document.getElementById("countrySelect");
    var subdivisionGroup = document.getElementById("subdivision-group");
    var subdivisionSelect = document.getElementById("subdivisionSelect");
    var subdivisionLabel = document.getElementById("subdivision-label");
    var cityInput = document.getElementById("city");
    var cityDatalist = document.getElementById("city-datalist");
    var cityHint = document.getElementById("city-hint");
    var loadNote = document.getElementById("location-load-note");

    if (!countrySelect || !subdivisionGroup || !subdivisionSelect || !cityInput || !cityDatalist) return;

    function setCityHint(text) {
      if (cityHint) cityHint.textContent = text || "";
    }

    function clearSubdivisions() {
      subdivisionSelect.innerHTML = '<option value="">Select…</option>';
      subdivisionSelect.value = "";
    }

    function clearCities() {
      cityDatalist.innerHTML = "";
      cityInput.value = "";
    }

    function labelForSubdivision(countryIso) {
      if (countryIso === "US") return "State or federal district";
      if (countryIso === "CA" || countryIso === "AU") return "State or territory";
      if (countryIso === "GB") return "Country or region";
      return "State, province, or region";
    }

    function fillCitiesForArea(State, City, countryCode, stateIso) {
      clearCities();
      var cities;
      if (stateIso) {
        cities = City.getCitiesOfState(countryCode, stateIso);
      } else {
        cities = City.getCitiesOfCountry(countryCode);
      }
      if (!cities || cities.length === 0) {
        setCityHint("Enter your city, town, or locality as used for postal addresses.");
        return;
      }
      var names = cities.map(function (c) {
        return c.name;
      });
      names.sort(function (a, b) {
        return a.localeCompare(b);
      });
      if (names.length > MAX_CITY_SUGGESTIONS) {
        setCityHint(
          "Type your city or locality. This area lists " +
            names.length +
            " places in the dataset — suggestions are omitted here so the form stays responsive."
        );
        return;
      }
      names.forEach(function (name) {
        var o = document.createElement("option");
        o.value = name;
        cityDatalist.appendChild(o);
      });
      setCityHint("Pick a suggestion or type your locality if it is not listed.");
    }

    function onCountryChange(State, City) {
      var iso = countrySelect.value;
      clearSubdivisions();
      clearCities();
      setCityHint("");
      subdivisionSelect.disabled = true;
      if (!iso) {
        subdivisionGroup.hidden = true;
        return;
      }
      var states = State.getStatesOfCountry(iso);
      if (states && states.length > 0) {
        subdivisionGroup.hidden = false;
        if (subdivisionLabel) subdivisionLabel.textContent = labelForSubdivision(iso);
        states
          .slice()
          .sort(function (a, b) {
            return a.name.localeCompare(b.name);
          })
          .forEach(function (s) {
            var opt = document.createElement("option");
            opt.value = s.isoCode;
            opt.textContent = s.name;
            subdivisionSelect.appendChild(opt);
          });
        subdivisionSelect.disabled = false;
      } else {
        subdivisionGroup.hidden = true;
        fillCitiesForArea(State, City, iso, null);
      }
    }

    function wire(Country, State, City) {
      countrySelect.addEventListener("change", function () {
        onCountryChange(State, City);
      });
      subdivisionSelect.addEventListener("change", function () {
        var iso = countrySelect.value;
        var st = subdivisionSelect.value;
        if (!iso || !st) {
          clearCities();
          setCityHint("");
          return;
        }
        fillCitiesForArea(State, City, iso, st);
      });
    }

    import(CSC_URL)
      .then(function (mod) {
        var Country = mod.Country;
        var State = mod.State;
        var City = mod.City;
        wire(Country, State, City);

        var countries = Country.getAllCountries();
        countrySelect.innerHTML = '<option value="">Select country or territory…</option>';
        countrySelect.disabled = false;
        countries
          .slice()
          .sort(function (a, b) {
            return a.name.localeCompare(b.name);
          })
          .forEach(function (c) {
            var opt = document.createElement("option");
            opt.value = c.isoCode;
            opt.textContent = c.name;
            countrySelect.appendChild(opt);
          });
        if (loadNote) loadNote.textContent = "";
      })
      .catch(function () {
        countrySelect.innerHTML = '<option value="">Could not load location data</option>';
        countrySelect.disabled = true;
        subdivisionGroup.hidden = true;
        if (loadNote)
          loadNote.textContent =
            "We could not load the country list (network or blocker). You can still continue once data loads after refreshing, or try another network.";
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
