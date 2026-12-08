/**
 * Starling Business Map
 * -------------------------------------------------------------
 * A Google-Maps-style, marker-based discovery map built on Leaflet +
 * OpenStreetMap data (the leading no-API-key alternative to Google Maps).
 *
 * Features:
 *  - Multiple high-detail basemaps (Streets / Detailed / Satellite) via a layer switcher.
 *  - Home location: set by browser geolocation ("Use my location") or by searching a place.
 *  - Radius search: community, 0.1–10 km presets, or whole country.
 *  - Plots businesses & professionals as pins, highlighting results relevant to the
 *    current search so their exact location can be identified.
 *  - Remembers the user's home + radius between visits (localStorage).
 *
 * Item positions are generated deterministically relative to the user's home so the
 * demo always shows nearby results wherever the user is. Swap `positionFor()` for real
 * lat/lng from your backend when available.
 *
 * Exposed as window.StarlingBusinessMap.
 */
(function () {
  "use strict";

  var STORAGE_KEY = "starling_business_map_v1";
  var NOMINATIM = "https://nominatim.openstreetmap.org";
  var KM_TO_M = 1000;
  var EARTH_R_KM = 6371;
  var MI_TO_KM = 1.60934;

  var RADIUS_MAX_KM = 100;

  var BASE_PRESET_IDS = ["community", "r05", "r07", "r1", "r5", "r10", "country"];

  var PRESET_CATALOG = {
    community: { id: "community", label: "My community", km: 5 },
    r05: { id: "r05", label: "0.5 km", km: 0.5 },
    r07: { id: "r07", label: "0.7 km", km: 0.7 },
    r1: { id: "r1", label: "1 km", km: 1 },
    r5: { id: "r5", label: "5 km", km: 5 },
    r10: { id: "r10", label: "10 km", km: 10 },
    country: { id: "country", label: "My Country", scope: "country" },
    r20: { id: "r20", label: "20 km", km: 20, catalog: true },
    r30: { id: "r30", label: "30 km", km: 30, catalog: true },
    r50: { id: "r50", label: "50 km", km: 50, catalog: true },
    r80: { id: "r80", label: "80 km", km: 80, catalog: true },
    r100: { id: "r100", label: "100 km", km: 100, catalog: true },
    r150: { id: "r150", label: "150 km", km: 150, catalog: true },
    r200: { id: "r200", label: "200 km", km: 200, catalog: true },
    world: { id: "world", label: "World", scope: "world", catalog: true },
  };

  var DEFAULT_HOME = { lat: 40.7128, lng: -74.006, label: "New York, NY (sample — set your location)" };

  var L = null;
  var map = null;
  var markerLayer = null;
  var homeMarker = null;
  var radiusCircle = null;
  var searchTimer = 0;
  var presetPickerOpen = false;

  var cfg = null;
  var home = null;
  var radiusKm = 10;
  var radiusCountry = false;
  var radiusWorld = false;
  var customCountries = [];
  var userExtraPresetIds = [];
  var userCustomPresets = [];
  var presetDraft = [];
  var savedLocations = [];
  var activeCustomPresetId = null;
  var savePresetPanelOpen = false;
  var locatorAnimToken = 0;
  var locatorAnimRaf = 0;
  var skipNextFit = false;
  var items = [];
  var highlightSet = {};
  var positionCache = {};
  var countryBoundaryLayer = null;
  var countryBoundaryGeoJson = null;
  var selectedCountryName = null;
  var countryBoundaryLoading = false;
  var viewLayers = {};
  var activeViewKey = null;
  var renderFrame = 0;
  var searchAreaNotifyTimer = 0;

  /* ------------------------------------------------------------------ utils */

  function normalizeCountryName(name) {
    var key = String(name || "")
      .trim()
      .toLowerCase()
      .replace(/\./g, "");
    if (!key) return "";
    if (key === "america" || key === "usa" || key === "us" || key === "united states of america") {
      return "United States";
    }
    return String(name).trim();
  }

  function countriesMatch(a, b) {
    var left = normalizeCountryName(a).toLowerCase();
    var right = normalizeCountryName(b).toLowerCase();
    if (!left || !right) return false;
    return left === right;
  }

  function pointInRing(lat, lng, ring) {
    var inside = false;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = ring[i][0];
      var yi = ring[i][1];
      var xj = ring[j][0];
      var yj = ring[j][1];
      var intersect =
        yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInGeoJson(lat, lng, geojson) {
    if (!geojson || !Number.isFinite(lat) || !Number.isFinite(lng)) return false;
    if (geojson.type === "Polygon") {
      return pointInRing(lat, lng, geojson.coordinates[0]);
    }
    if (geojson.type === "MultiPolygon") {
      for (var i = 0; i < geojson.coordinates.length; i++) {
        if (pointInRing(lat, lng, geojson.coordinates[i][0])) return true;
      }
    }
    return false;
  }

  function clearCountryBoundary() {
    if (countryBoundaryLayer && map) {
      map.removeLayer(countryBoundaryLayer);
      countryBoundaryLayer = null;
    }
    countryBoundaryGeoJson = null;
  }

  function fetchCountryBoundary(countryName) {
    var query = normalizeCountryName(countryName) || countryName;
    return nominatim("/search", {
      q: query,
      format: "json",
      limit: "1",
      addressdetails: "1",
      polygon_geojson: "1",
      featuretype: "country",
    }).then(function (rows) {
      if (!Array.isArray(rows) || !rows.length || !rows[0].geojson) return null;
      return rows[0].geojson;
    });
  }

  function drawCountryBoundary() {
    if (!map) return;
    if (countryBoundaryLayer) {
      map.removeLayer(countryBoundaryLayer);
      countryBoundaryLayer = null;
    }
    if (!countryBoundaryGeoJson) return;
    countryBoundaryLayer = L.geoJSON(countryBoundaryGeoJson, {
      style: {
        color: "#000000",
        weight: 2.5,
        fillColor: "#000000",
        fillOpacity: 0.08,
      },
    }).addTo(map);
    try {
      map.fitBounds(countryBoundaryLayer.getBounds(), { padding: [28, 28], animate: false });
    } catch (e) {
      /* ignore */
    }
  }

  function reverseCountry(lat, lng) {
    return nominatim("/reverse", {
      lat: String(lat),
      lon: String(lng),
      format: "json",
      zoom: "3",
    }).then(function (data) {
      var a = (data && data.address) || {};
      return a.country || "";
    });
  }

  function ensureCountryBoundary() {
    if (!radiusCountry || countryBoundaryLoading) return Promise.resolve();
    var countryPromise;
    if (selectedCountryName) {
      countryPromise = Promise.resolve(selectedCountryName);
    } else if (home) {
      countryPromise = reverseCountry(home.lat, home.lng);
    } else {
      countryPromise = Promise.resolve("United States");
    }
    countryBoundaryLoading = true;
    return countryPromise
      .then(function (countryName) {
        selectedCountryName = normalizeCountryName(countryName) || countryName || "United States";
        saveState();
        return fetchCountryBoundary(selectedCountryName);
      })
      .then(function (geojson) {
        countryBoundaryGeoJson = geojson;
        drawCountryBoundary();
        render();
        notifySearchAreaChange();
      })
      .catch(function () {
        countryBoundaryGeoJson = null;
        render();
        notifySearchAreaChange();
      })
      .then(function () {
        countryBoundaryLoading = false;
      });
  }

  function loadCountryScope(countryName) {
    selectedCountryName = normalizeCountryName(countryName) || countryName;
    radiusCountry = true;
    radiusWorld = false;
    customCountries = [];
    clearActiveCustomPreset();
    saveState();
    return ensureCountryBoundary();
  }

  function itemPosition(item) {
    if (Number.isFinite(item.lat) && Number.isFinite(item.lng)) {
      var coords = { lat: item.lat, lng: item.lng };
      coords.distanceKm = haversineKm(home || DEFAULT_HOME, coords);
      return coords;
    }
    return positionFor(item);
  }

  function itemInSearchArea(item, pos, distKm) {
    if (radiusWorld && !customCountries.length) return true;

    if (customCountries.length) {
      if (item.country) {
        for (var i = 0; i < customCountries.length; i++) {
          if (countriesMatch(item.country, customCountries[i])) return true;
        }
      }
      if (!Number.isFinite(item.lat) || !Number.isFinite(item.lng)) return true;
      if (pos && countryBoundaryGeoJson) {
        return pointInGeoJson(pos.lat, pos.lng, countryBoundaryGeoJson);
      }
      return false;
    }

    if (radiusCountry && selectedCountryName) {
      if (item.country && countriesMatch(item.country, selectedCountryName)) return true;
      if (!Number.isFinite(item.lat) || !Number.isFinite(item.lng)) return true;
      if (pos && countryBoundaryGeoJson) {
        return pointInGeoJson(pos.lat, pos.lng, countryBoundaryGeoJson);
      }
      return false;
    }

    return withinRadius(distKm);
  }

  function businessInSearchArea(biz) {
    if (!biz) return false;
    var item = {
      id: biz.id,
      lat: biz.lat,
      lng: biz.lng,
      country: biz.country,
      distanceKm: biz.distanceKm,
    };
    var pos = itemPosition(item);
    var distKm = pos.distanceKm != null ? pos.distanceKm : haversineKm(home || DEFAULT_HOME, pos);
    return itemInSearchArea(item, pos, distKm);
  }

  function proInSearchArea(pro) {
    if (!pro) return false;
    var item = {
      id: pro.id,
      kind: "pro",
      distanceKm: pro.distanceKm,
    };
    var pos = itemPosition(item);
    var distKm = pos.distanceKm != null ? pos.distanceKm : haversineKm(home || DEFAULT_HOME, pos);
    return itemInSearchArea(item, pos, distKm);
  }

  function hydrateSearchArea() {
    loadState();
    if (!home) home = Object.assign({}, DEFAULT_HOME);
  }

  function notifySearchAreaChange(detail) {
    window.dispatchEvent(new CustomEvent("starlingsearcharea:change", { detail: detail || null }));
  }

  function getSearchArea() {
    if (radiusWorld && !customCountries.length) {
      return { mode: "world" };
    }
    if (customCountries.length) {
      return { mode: "countries", countries: customCountries.slice() };
    }
    if (radiusCountry) {
      return {
        mode: "country",
        country: selectedCountryName || (home && home.country) || "United States",
      };
    }
    return {
      mode: "distance",
      radiusKm: radiusKm,
      home: home ? Object.assign({}, home) : null,
    };
  }

  function $(id) {
    return document.getElementById(id);
  }

  function getPreset(id) {
    return PRESET_CATALOG[id] || null;
  }

  function getCustomPreset(id) {
    for (var i = 0; i < userCustomPresets.length; i++) {
      if (userCustomPresets[i].id === id) return userCustomPresets[i];
    }
    return null;
  }

  function getVisiblePresets() {
    var list = [];
    BASE_PRESET_IDS.forEach(function (id) {
      var preset = getPreset(id);
      if (preset) list.push(preset);
    });
    userExtraPresetIds.forEach(function (id) {
      if (BASE_PRESET_IDS.indexOf(id) !== -1) return;
      var preset = getPreset(id);
      if (preset) list.push(preset);
    });
    userCustomPresets.forEach(function (preset) {
      list.push({
        id: preset.id,
        label: preset.label,
        custom: true,
        customPreset: preset,
      });
    });
    return list;
  }

  function getCatalogPresets() {
    return Object.keys(PRESET_CATALOG)
      .map(function (id) {
        return PRESET_CATALOG[id];
      })
      .filter(function (preset) {
        return preset.catalog;
      });
  }

  function isExtraPresetAdded(id) {
    return userExtraPresetIds.indexOf(id) !== -1;
  }

  function toggleExtraPreset(id) {
    var preset = getPreset(id);
    if (!preset || !preset.catalog) return;
    var idx = userExtraPresetIds.indexOf(id);
    if (idx === -1) userExtraPresetIds.push(id);
    else userExtraPresetIds.splice(idx, 1);
    saveState();
    renderRadiusControl();
    renderPresetPicker();
  }

  function getRadiusKm() {
    if (radiusCountry || radiusWorld) return null;
    return radiusKm;
  }

  function formatRadiusLabel(km) {
    if (km === 0) return "At my location";
    if (km < 1) return km.toFixed(1) + " km";
    return km % 1 === 0 ? km + " km" : km.toFixed(1) + " km";
  }

  function formatRadiusScope(km) {
    if (km < 1) return km.toFixed(1) + " km";
    return km % 1 === 0 ? String(km) : km.toFixed(1);
  }

  function scopeLabel() {
    if (customCountries.length === 1) return "in " + customCountries[0];
    if (customCountries.length > 1) {
      return "in " + customCountries.slice(0, 2).join(", ") + (customCountries.length > 2 ? " +" + (customCountries.length - 2) + " more" : "");
    }
    if (radiusWorld) return "across the world";
    var km = getRadiusKm();
    if (km === null && selectedCountryName) return "in " + selectedCountryName;
    if (km === null) return "across your country";
    if (km === 0) return "at your location";
    return "within " + formatRadiusScope(km) + " km";
  }

  function setSearchScope(mode, options) {
    options = options || {};
    customCountries = [];
    activeCustomPresetId = null;
    if (mode === "distance") {
      radiusCountry = false;
      radiusWorld = false;
      if (typeof options.km === "number") radiusKm = options.km;
    } else if (mode === "country") {
      applyPreset("country");
      customCountries = [];
      ensureCountryBoundary();
    } else if (mode === "world") {
      applyPreset("world");
      customCountries = [];
    } else if (mode === "countries") {
      radiusCountry = false;
      radiusWorld = true;
      customCountries = (options.countries || []).slice();
      if (customCountries.length === 1) {
        loadCountryScope(customCountries[0]);
      } else {
        selectedCountryName = null;
        clearCountryBoundary();
      }
    }
    saveState();
    renderRadiusControl();
    syncRadiusSlider();
    render();
  }

  function applyPreset(id) {
    var custom = getCustomPreset(id);
    if (custom) {
      applyCustomPreset(custom);
      return;
    }
    activeCustomPresetId = null;
    var opt = getPreset(id);
    if (!opt) return;
    customCountries = [];
    radiusCountry = opt.scope === "country";
    radiusWorld = opt.scope === "world";
    if (!radiusCountry && !radiusWorld) {
      radiusKm = opt.km;
      selectedCountryName = null;
      clearCountryBoundary();
    } else if (radiusCountry) {
      ensureCountryBoundary();
    } else {
      selectedCountryName = null;
      clearCountryBoundary();
    }
  }

  function applyCustomPreset(preset) {
    if (!preset) return;
    activeCustomPresetId = preset.id;
    customCountries = [];
    if (preset.kind === "country") {
      home = Object.assign({}, preset.home);
      selectedCountryName = normalizeCountryName(preset.country || preset.home.label);
      radiusCountry = true;
      radiusWorld = false;
      ensureCountryBoundary();
    } else if (preset.kind === "countries") {
      if (preset.home) home = Object.assign({}, preset.home);
      radiusCountry = false;
      radiusWorld = true;
      customCountries = (preset.countries || []).slice();
      if (customCountries.length === 1) {
        radiusWorld = false;
        loadCountryScope(customCountries[0]);
      } else {
        selectedCountryName = null;
        clearCountryBoundary();
      }
    } else if (preset.kind === "location") {
      home = Object.assign({}, preset.home);
      radiusKm = typeof preset.radiusKm === "number" ? preset.radiusKm : radiusKm;
      radiusCountry = !!preset.radiusCountry;
      radiusWorld = !!preset.radiusWorld;
    } else if (preset.kind === "locations") {
      if (preset.home) home = Object.assign({}, preset.home);
      radiusCountry = false;
      radiusWorld = true;
    }
    positionCache = {};
    if (map && home) {
      var zoom = preset.kind === "country" || preset.kind === "countries" ? 5 : 11;
      map.setView([home.lat, home.lng], zoom);
    }
  }

  function isPresetActive(opt) {
    if (opt.custom) return activeCustomPresetId === opt.id;
    if (activeCustomPresetId) return false;
    if (opt.scope === "country") return radiusCountry;
    if (opt.scope === "world") return radiusWorld;
    if (radiusCountry || radiusWorld || opt.km == null) return false;
    return Math.abs(opt.km - radiusKm) < 0.001;
  }

  function parsePlaceFromRow(row) {
    var address = row.address || {};
    var label = row.display_name || row.name || "Selected area";
    if (row.type === "country") {
      return {
        kind: "country",
        label: label,
        country: address.country || label,
        lat: parseFloat(row.lat),
        lng: parseFloat(row.lon),
      };
    }
    return {
      kind: "location",
      label: label,
      country: address.country || null,
      lat: parseFloat(row.lat),
      lng: parseFloat(row.lon),
    };
  }

  function inferPresetKind(draft) {
    if (!draft.length) return null;
    var allCountries = draft.every(function (place) {
      return place.kind === "country";
    });
    if (allCountries) return draft.length === 1 ? "country" : "countries";
    var allLocations = draft.every(function (place) {
      return place.kind === "location";
    });
    if (allLocations) return draft.length === 1 ? "location" : "locations";
    return "locations";
  }

  function buildCustomPresetFromDraft(label) {
    var draft = presetDraft.slice();
    if (!draft.length && home) {
      draft = [
        {
          kind: "location",
          label: home.label || "Current location",
          lat: home.lat,
          lng: home.lng,
        },
      ];
    }
    var kind = inferPresetKind(draft);
    if (!kind) return null;
    var preset = { id: "custom-" + Date.now(), label: label.trim(), kind: kind };
    if (kind === "country") {
      preset.country = draft[0].country || draft[0].label;
      preset.home = { lat: draft[0].lat, lng: draft[0].lng, label: draft[0].label };
    } else if (kind === "countries") {
      preset.countries = draft.map(function (place) {
        return place.country || place.label;
      });
      preset.home = { lat: draft[0].lat, lng: draft[0].lng, label: draft[0].label };
    } else if (kind === "location") {
      preset.home = { lat: draft[0].lat, lng: draft[0].lng, label: draft[0].label };
      preset.radiusKm = radiusKm;
      preset.radiusCountry = radiusCountry;
      preset.radiusWorld = radiusWorld;
    } else if (kind === "locations") {
      preset.locations = draft.map(function (place) {
        return { lat: place.lat, lng: place.lng, label: place.label };
      });
      preset.home = { lat: draft[0].lat, lng: draft[0].lng, label: draft[0].label };
    }
    return preset;
  }

  function shortLocationLabel(label) {
    var text = String(label || "")
      .split(",")[0]
      .trim();
    if (text.length > 48) text = text.slice(0, 45).trim() + "…";
    return text || "Saved location";
  }

  function coordsNearlyEqual(a, b) {
    if (!a || !b) return false;
    return Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5;
  }

  function formatCoordMeta(lat, lng) {
    var latAbs = Math.abs(lat).toFixed(4);
    var lngAbs = Math.abs(lng).toFixed(4);
    return (
      latAbs +
      "°" +
      (lat >= 0 ? "N" : "S") +
      " · " +
      lngAbs +
      "°" +
      (lng >= 0 ? "E" : "W")
    );
  }

  function currentMapZoom() {
    if (map && typeof map.getZoom === "function") {
      var zoom = map.getZoom();
      if (Number.isFinite(zoom)) return zoom;
    }
    return 12;
  }

  function normalizeSavedLocation(item) {
    if (!item || !item.id || !item.label) return null;
    var lat = parseFloat(item.lat);
    var lng = parseFloat(item.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    var zoom = parseFloat(item.zoom);
    return {
      id: String(item.id),
      label: String(item.label),
      place: item.place ? String(item.place) : "",
      lat: lat,
      lng: lng,
      zoom: Number.isFinite(zoom) ? zoom : 12,
      country: item.country || null,
    };
  }

  function getSavedLocation(id) {
    for (var i = 0; i < savedLocations.length; i++) {
      if (savedLocations[i].id === id) return savedLocations[i];
    }
    return null;
  }

  function addToPresetDraft(place) {
    if (!place || !Number.isFinite(place.lat) || !Number.isFinite(place.lng)) return;
    upsertSavedLocation({
      label: shortLocationLabel(place.label),
      place: place.label,
      lat: place.lat,
      lng: place.lng,
      zoom: place.kind === "country" ? 5 : 12,
      country: place.country || null,
    });
    setSavePresetOpen(true);
    setHint('Saved "' + shortLocationLabel(place.label) + '". Choose it to move your locator there.');
  }

  function upsertSavedLocation(entry) {
    var next = normalizeSavedLocation({
      id: entry.id || "loc-" + Date.now(),
      label: entry.label,
      place: entry.place,
      lat: entry.lat,
      lng: entry.lng,
      zoom: entry.zoom,
      country: entry.country,
    });
    if (!next) return null;
    var matchIndex = -1;
    for (var i = 0; i < savedLocations.length; i++) {
      if (coordsNearlyEqual(savedLocations[i], next)) {
        matchIndex = i;
        break;
      }
    }
    if (matchIndex >= 0) {
      next.id = savedLocations[matchIndex].id;
      savedLocations[matchIndex] = next;
    } else {
      savedLocations.unshift(next);
      if (savedLocations.length > 24) savedLocations = savedLocations.slice(0, 24);
    }
    saveState();
    renderSavedLocations();
    return next;
  }

  function deleteSavedLocation(id) {
    savedLocations = savedLocations.filter(function (item) {
      return item.id !== id;
    });
    saveState();
    renderSavedLocations();
  }

  function renderSavedLocations() {
    var list = cfg.savePresetDraftId && $(cfg.savePresetDraftId);
    var empty = cfg.savePresetDraftEmptyId && $(cfg.savePresetDraftEmptyId);
    if (!list) return;
    if (!savedLocations.length) {
      list.innerHTML = "";
      list.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }
    list.hidden = false;
    if (empty) empty.hidden = true;
    list.innerHTML = savedLocations
      .map(function (item) {
        var active = home && coordsNearlyEqual(home, item);
        var meta = item.place && item.place !== item.label ? item.place : formatCoordMeta(item.lat, item.lng);
        return (
          '<li class="bizmap-saved-location-row">' +
          '<button type="button" class="bizmap-saved-location-item' +
          (active ? " is-active" : "") +
          '" data-location-id="' +
          escapeHtml(item.id) +
          '">' +
          '<span class="bizmap-saved-location-pin" aria-hidden="true"></span>' +
          '<span class="bizmap-saved-location-copy">' +
          '<span class="bizmap-saved-location-name">' +
          escapeHtml(item.label) +
          "</span>" +
          '<span class="bizmap-saved-location-meta">' +
          escapeHtml(meta) +
          "</span></span></button>" +
          '<button type="button" class="bizmap-saved-location-remove" data-delete-location-id="' +
          escapeHtml(item.id) +
          '" aria-label="Remove ' +
          escapeHtml(item.label) +
          '">&times;</button></li>'
        );
      })
      .join("");
  }

  function setSavePresetOpen(open) {
    var panel = cfg.savePresetPanelId && $(cfg.savePresetPanelId);
    var btn = cfg.savePresetBtnId && $(cfg.savePresetBtnId);
    savePresetPanelOpen = open;
    if (panel) panel.hidden = !open;
    if (btn) {
      btn.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (open) {
      renderSavedLocations();
      var labelInput = cfg.savePresetLabelId && $(cfg.savePresetLabelId);
      if (labelInput && !labelInput.value && home && home.label && home.label.indexOf("sample") === -1) {
        labelInput.value = shortLocationLabel(home.label);
      }
      if (labelInput) labelInput.focus();
    }
  }

  function saveCurrentLocation() {
    var labelInput = cfg.savePresetLabelId && $(cfg.savePresetLabelId);
    var label = labelInput ? labelInput.value.trim() : "";
    if (!home) {
      setHint("Set your home location before saving it.");
      return;
    }
    if (!label) {
      label = shortLocationLabel(home.label);
      if (labelInput) labelInput.value = label;
    }
    var saved = upsertSavedLocation({
      label: label,
      place: home.label,
      lat: home.lat,
      lng: home.lng,
      zoom: currentMapZoom(),
      country: home.country || null,
    });
    if (!saved) return;
    setHint('Saved "' + saved.label + '" at this exact map position.');
  }

  function saveCustomPreset() {
    saveCurrentLocation();
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function bearingDeg(from, to) {
    var lat1 = toRad(from.lat);
    var lat2 = toRad(to.lat);
    var dLng = toRad(to.lng - from.lng);
    var y = Math.sin(dLng) * Math.cos(lat2);
    var x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  function interpolateAlongGeodesic(from, to, t) {
    if (t <= 0) return { lat: from.lat, lng: from.lng };
    if (t >= 1) return { lat: to.lat, lng: to.lng };
    var dist = haversineKm(from, to);
    if (dist < 0.001) return { lat: to.lat, lng: to.lng };
    return destinationPoint(from.lat, from.lng, dist * t, bearingDeg(from, to));
  }

  function setLocatorTraveling(on) {
    if (!homeMarker) return;
    var el = homeMarker.getElement && homeMarker.getElement();
    if (!el) return;
    el.classList.toggle("is-traveling", !!on);
  }

  function cancelLocatorAnim() {
    locatorAnimToken += 1;
    if (locatorAnimRaf) {
      cancelAnimationFrame(locatorAnimRaf);
      locatorAnimRaf = 0;
    }
    if (map && typeof map.stop === "function") {
      try {
        map.stop();
      } catch (e) {
        /* ignore */
      }
    }
    setLocatorTraveling(false);
  }

  function updateLocatorVisual(lat, lng) {
    if (homeMarker) homeMarker.setLatLng([lat, lng]);
    if (radiusCircle) radiusCircle.setLatLng([lat, lng]);
  }

  function finishMoveToLocation(saved) {
    home = {
      lat: saved.lat,
      lng: saved.lng,
      label: saved.place || saved.label,
      country: saved.country || null,
    };
    positionCache = {};
    clearActiveCustomPreset();
    saveState();
    skipNextFit = true;
    render();
    renderSavedLocations();
    notifySearchAreaChange({ keepMapOpen: true, source: "saved-location" });
    setHint("Moved your locator to " + saved.label + ".");
  }

  function animateHomeTo(saved) {
    var target = { lat: saved.lat, lng: saved.lng };
    var zoom = Number.isFinite(saved.zoom) ? saved.zoom : currentMapZoom();
    if (!map || !home) {
      finishMoveToLocation(saved);
      return;
    }
    var from = homeMarker ? homeMarker.getLatLng() : { lat: home.lat, lng: home.lng };
    from = { lat: from.lat, lng: from.lng };
    if (coordsNearlyEqual(from, target)) {
      if (typeof map.setView === "function") map.setView([target.lat, target.lng], zoom);
      finishMoveToLocation(saved);
      return;
    }

    cancelLocatorAnim();
    var token = locatorAnimToken;
    var dist = haversineKm(from, target);
    var duration = Math.max(800, Math.min(1800, 550 + dist * 18));
    var start = performance.now();
    setLocatorTraveling(true);

    if (typeof map.flyTo === "function") {
      map.flyTo([target.lat, target.lng], zoom, {
        animate: true,
        duration: duration / 1000,
        easeLinearity: 0.2,
      });
    }

    function tick(now) {
      if (token !== locatorAnimToken) return;
      var t = Math.min(1, (now - start) / duration);
      var point = interpolateAlongGeodesic(from, target, easeInOutCubic(t));
      updateLocatorVisual(point.lat, point.lng);
      if (t < 1) {
        locatorAnimRaf = requestAnimationFrame(tick);
        return;
      }
      locatorAnimRaf = 0;
      setLocatorTraveling(false);
      if (map && typeof map.setView === "function") {
        map.setView([target.lat, target.lng], zoom, { animate: false });
      }
      finishMoveToLocation(saved);
    }

    locatorAnimRaf = requestAnimationFrame(tick);
  }

  function applySavedLocation(id) {
    var saved = getSavedLocation(id);
    if (!saved) return;
    setSavePresetOpen(false);
    animateHomeTo(saved);
  }

  function deleteCustomPreset(id) {
    userCustomPresets = userCustomPresets.filter(function (preset) {
      return preset.id !== id;
    });
    if (activeCustomPresetId === id) activeCustomPresetId = null;
    saveState();
    renderRadiusControl();
    renderCustomPresetPicker();
  }

  function setHomeFromPlace(place) {
    cancelLocatorAnim();
    home = {
      lat: place.lat,
      lng: place.lng,
      label: place.label,
      country: place.country || null,
    };
    positionCache = {};
    activeCustomPresetId = null;
    saveState();
    if (place.kind === "country") {
      loadCountryScope(place.country || place.label);
      if (map) map.setView([home.lat, home.lng], 5);
      setHint("Showing results in " + (selectedCountryName || place.label) + ".");
      renderRadiusControl();
      notifySearchAreaChange();
      return;
    }
    if (map) map.setView([home.lat, home.lng], 12);
    setHint("Showing results near " + home.label + ".");
    renderRadiusControl();
    render();
    notifySearchAreaChange();
  }

  function clearActiveCustomPreset() {
    activeCustomPresetId = null;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hashStr(str) {
    var h = 2166136261;
    str = String(str);
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function toRad(d) {
    return (d * Math.PI) / 180;
  }
  function toDeg(r) {
    return (r * 180) / Math.PI;
  }

  /** Distance between two lat/lng in kilometers (haversine). */
  function haversineKm(a, b) {
    var dLat = toRad(b.lat - a.lat);
    var dLng = toRad(b.lng - a.lng);
    var s =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * EARTH_R_KM * Math.asin(Math.min(1, Math.sqrt(s)));
  }

  /** Point `distKm` kilometers from origin at `bearingDeg`. */
  function destinationPoint(lat, lng, distKm, bearingDeg) {
    var ang = distKm / EARTH_R_KM;
    var brng = toRad(bearingDeg);
    var lat1 = toRad(lat);
    var lng1 = toRad(lng);
    var lat2 = Math.asin(
      Math.sin(lat1) * Math.cos(ang) + Math.cos(lat1) * Math.sin(ang) * Math.cos(brng)
    );
    var lng2 =
      lng1 +
      Math.atan2(
        Math.sin(brng) * Math.sin(ang) * Math.cos(lat1),
        Math.cos(ang) - Math.sin(lat1) * Math.sin(lat2)
      );
    return { lat: toDeg(lat2), lng: toDeg(lng2) };
  }

  function parseDistanceKm(text) {
    if (typeof text === "number") return text;
    if (!text) return null;
    var m = String(text).match(/([\d.]+)/);
    return m ? parseFloat(m[1]) : null;
  }

  /**
   * Deterministic position for an item relative to the current home.
   * Same item id always lands in the same direction; distance honors a provided
   * distanceKm, otherwise it is derived from the id so pros spread across the area.
   */
  function positionFor(item) {
    if (Number.isFinite(item.lat) && Number.isFinite(item.lng)) {
      var coords = { lat: item.lat, lng: item.lng };
      coords.distanceKm = haversineKm(home || DEFAULT_HOME, coords);
      return coords;
    }
    var h = home || DEFAULT_HOME;
    var key = item.id + "@" + h.lat.toFixed(3) + "," + h.lng.toFixed(3);
    if (positionCache[key]) return positionCache[key];

    var seed = hashStr(item.id);
    var bearing = seed % 360;
    var dist = item.distanceKm;
    if (dist == null) {
      // 2.4 – 74.8 km, deterministic per pro
      dist = 2.4 + ((seed >>> 9) % 7250) / 100;
    }
    var p = destinationPoint(h.lat, h.lng, dist, bearing);
    p.distanceKm = dist;
    positionCache[key] = p;
    return p;
  }

  /* --------------------------------------------------------------- storage */

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data.home && Number.isFinite(data.home.lat) && Number.isFinite(data.home.lng)) {
        home = { lat: data.home.lat, lng: data.home.lng, label: data.home.label || "" };
      }
      if (typeof data.radiusKm === "number" && data.radiusKm >= 0) {
        radiusKm = data.radiusKm;
      } else if (typeof data.radiusMi === "number" && data.radiusMi >= 0) {
        radiusKm = Math.min(RADIUS_MAX_KM, Math.round(data.radiusMi * MI_TO_KM));
      }
      if (typeof data.radiusCountry === "boolean") {
        radiusCountry = data.radiusCountry;
      }
      if (typeof data.radiusWorld === "boolean") {
        radiusWorld = data.radiusWorld;
      }
      if (typeof data.selectedCountryName === "string" && data.selectedCountryName) {
        selectedCountryName = data.selectedCountryName;
      }
      if (Array.isArray(data.userExtraPresetIds)) {
        userExtraPresetIds = data.userExtraPresetIds.filter(function (id) {
          var preset = getPreset(id);
          return preset && preset.catalog;
        });
      }
      if (Array.isArray(data.userCustomPresets)) {
        userCustomPresets = data.userCustomPresets.filter(function (preset) {
          return preset && preset.id && preset.label && preset.kind;
        });
      }
      if (Array.isArray(data.savedLocations)) {
        savedLocations = data.savedLocations.map(normalizeSavedLocation).filter(Boolean);
      }
      if (typeof data.radiusId === "string" && !data.radiusKm && !data.radiusCountry && !data.radiusWorld) {
        applyPreset(data.radiusId);
      }
    } catch (e) {
      /* ignore */
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          home: home,
          radiusKm: radiusKm,
          radiusCountry: radiusCountry,
          radiusWorld: radiusWorld,
          selectedCountryName: selectedCountryName,
          userExtraPresetIds: userExtraPresetIds,
          userCustomPresets: userCustomPresets,
          savedLocations: savedLocations,
          updatedAt: new Date().toISOString(),
        })
      );
    } catch (e) {
      /* ignore */
    }
  }

  /* ----------------------------------------------------------- geocoding */

  function nominatim(path, params) {
    var url = new URL(path, NOMINATIM);
    Object.keys(params).forEach(function (k) {
      url.searchParams.set(k, params[k]);
    });
    return fetch(url.toString(), {
      headers: { Accept: "application/json", "Accept-Language": "en" },
    }).then(function (res) {
      if (!res.ok) throw new Error("Nominatim " + res.status);
      return res.json();
    });
  }

  function reverseLabel(lat, lng) {
    return nominatim("/reverse", {
      lat: String(lat),
      lon: String(lng),
      format: "json",
      zoom: "12",
    })
      .then(function (data) {
        var a = data.address || {};
        return (
          [a.city || a.town || a.village || a.suburb, a.state, a.country]
            .filter(Boolean)
            .join(", ") ||
          data.display_name ||
          "Selected area"
        );
      })
      .catch(function () {
        return "Selected area";
      });
  }

  /* --------------------------------------------------------------- map */

  function buildBaseLayers() {
    var osmAttr =
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

    var streets = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      {
        attribution:
          "Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, Esri China (Hong Kong), Esri (Thailand), TomTom",
        maxZoom: 19,
      }
    );
    var detailed = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: osmAttr,
      maxZoom: 19,
    });
    var satellite = L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution:
          "Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community",
        maxZoom: 19,
      }
    );
    return { Streets: streets, Detailed: detailed, Satellite: satellite };
  }

  function homeIcon() {
    return L.divIcon({
      className: "bizmap-home-icon",
      html:
        '<span class="bizmap-home-dot"></span><span class="bizmap-home-pulse"></span>',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });
  }

  function pinIcon(item, highlighted) {
    var glyph = item.kind === "biz" ? "&#9679;" : "&#9733;";
    return L.divIcon({
      className: "bizmap-pin" + (highlighted ? " is-highlight" : ""),
      html:
        '<span class="bizmap-pin-body">' +
        '<span class="bizmap-pin-glyph">' +
        glyph +
        "</span></span>",
      iconSize: [28, 36],
      iconAnchor: [14, 34],
      popupAnchor: [0, -32],
    });
  }

  function initMap() {
    var mapEl = $(cfg.mapId);
    if (!mapEl) return;

    var bases = buildBaseLayers();
    map = L.map(mapEl, {
      zoomControl: true,
      attributionControl: true,
      scrollWheelZoom: true,
    }).setView([home.lat, home.lng], 11);

    bases.Streets.addTo(map);
    L.control
      .layers(bases, {}, { position: "topright", collapsed: true })
      .addTo(map);

    markerLayer = L.layerGroup().addTo(map);
    drawHome();
  }

  function drawHome() {
    if (!map || !home) return;
    if (homeMarker) {
      homeMarker.setLatLng([home.lat, home.lng]);
    } else {
      homeMarker = L.marker([home.lat, home.lng], {
        icon: homeIcon(),
        draggable: true,
        zIndexOffset: 1000,
        title: "Your home location (drag to adjust)",
      }).addTo(map);
      homeMarker.on("dragstart", function () {
        cancelLocatorAnim();
      });
      homeMarker.on("dragend", function () {
        var ll = homeMarker.getLatLng();
        home = { lat: ll.lat, lng: ll.lng, label: "Custom pin" };
        positionCache = {};
        clearActiveCustomPreset();
        saveState();
        reverseLabel(ll.lat, ll.lng).then(function (label) {
          home.label = label;
          saveState();
          setHint("Home set to " + label + ".");
          render();
        });
        render();
      });
    }
    homeMarker.bindPopup("<strong>Your home</strong><br>" + escapeHtml(home.label || "Set location"));
    drawRadius();
    if (radiusCountry) drawCountryBoundary();
  }

  function drawRadius() {
    if (!map || !home) return;
    if (radiusCircle) {
      map.removeLayer(radiusCircle);
      radiusCircle = null;
    }
    if (radiusCountry) return;
    var km = getRadiusKm();
    if (km != null && km > 0) {
      radiusCircle = L.circle([home.lat, home.lng], {
        radius: km * KM_TO_M,
        className: "bizmap-radius",
        color: "#000000",
        weight: 1.5,
        fillColor: "#000000",
        fillOpacity: 0.06,
      }).addTo(map);
    }
  }

  /* --------------------------------------------------------- rendering */

  function withinRadius(distKm) {
    var km = getRadiusKm();
    if (km === null) return true;
    if (km === 0) return distKm <= 0;
    return distKm <= km;
  }

  function popupHtml(item, distKm) {
    return (
      '<div class="bizmap-popup">' +
      '<strong class="bizmap-popup-name">' +
      escapeHtml(item.name) +
      "</strong>" +
      (item.subtitle
        ? '<div class="bizmap-popup-sub">' + escapeHtml(item.subtitle) + "</div>"
        : "") +
      '<div class="bizmap-popup-dist">' +
      distKm.toFixed(1) +
      " km away</div>" +
      (item.detailHtml ? '<div class="bizmap-popup-detail">' + item.detailHtml + "</div>" : "") +
      "</div>"
    );
  }

  function viewSignature(list) {
    var ids = [];
    var source = list || [];
    for (var i = 0; i < source.length; i++) ids.push(source[i].id);
    var homeKey = home ? home.lat.toFixed(4) + "," + home.lng.toFixed(4) : "";
    return [
      ids.join(","),
      homeKey,
      radiusKm,
      radiusCountry ? "c:" + (selectedCountryName || "") : "",
      radiusWorld ? "w" : "",
      (customCountries || []).join("|"),
    ].join("~");
  }

  function highlightSignature(ids) {
    return (ids || []).join(",");
  }

  function copyHighlightSet(source) {
    var copy = {};
    if (!source) return copy;
    Object.keys(source).forEach(function (id) {
      if (source[id]) copy[id] = true;
    });
    return copy;
  }

  function scheduleRender() {
    if (renderFrame) return;
    renderFrame = requestAnimationFrame(function () {
      renderFrame = 0;
      render();
    });
  }

  function scheduleSearchAreaNotify() {
    if (searchAreaNotifyTimer) clearTimeout(searchAreaNotifyTimer);
    searchAreaNotifyTimer = setTimeout(function () {
      searchAreaNotifyTimer = 0;
      notifySearchAreaChange();
    }, 90);
  }

  function applyHighlightSet(entry) {
    if (!entry || !entry.shown) return;
    entry.shown.forEach(function (row) {
      var on = !!highlightSet[row.item.id];
      if (row.highlighted === on) return;
      row.highlighted = on;
      var el = row.marker && (row.marker.getElement ? row.marker.getElement() : row.marker._icon);
      if (el) el.classList.toggle("is-highlight", on);
      if (row.marker) row.marker.setZIndexOffset(on ? 500 : 0);
    });
  }

  function renderView(key, sig, hsig) {
    var group = L.layerGroup();
    var shown = [];
    var bounds = [[home.lat, home.lng]];

    items.forEach(function (item) {
      var pos = itemPosition(item);
      var distKm = pos.distanceKm != null ? pos.distanceKm : haversineKm(home, pos);
      if (!itemInSearchArea(item, pos, distKm)) return;

      var highlighted = !!highlightSet[item.id];
      var marker = L.marker([pos.lat, pos.lng], {
        icon: pinIcon(item, highlighted),
        zIndexOffset: highlighted ? 500 : 0,
        title: item.name,
      });
      marker.bindPopup(popupHtml(item, distKm));
      marker.addTo(group);
      shown.push({ item: item, distKm: distKm, marker: marker, highlighted: highlighted });
      bounds.push([pos.lat, pos.lng]);
    });

    var previous = viewLayers[key];
    if (previous && previous.group && map) {
      if (map.hasLayer(previous.group)) map.removeLayer(previous.group);
      previous.group.clearLayers();
    }

    viewLayers[key] = {
      group: group,
      sig: sig,
      highlightSig: hsig,
      shown: shown,
      bounds: bounds,
      items: items,
      highlightSet: copyHighlightSet(highlightSet),
      needsFit: true,
    };
  }

  function showView(key) {
    if (!map || !viewLayers[key]) return;
    Object.keys(viewLayers).forEach(function (k) {
      var group = viewLayers[k].group;
      if (!group) return;
      if (k === key) {
        if (!map.hasLayer(group)) group.addTo(map);
      } else if (map.hasLayer(group)) {
        map.removeLayer(group);
      }
    });
    var entry = viewLayers[key];
    var refit = activeViewKey !== key || entry.needsFit;
    entry.needsFit = false;
    activeViewKey = key;
    if (refit) fitToBounds(entry.bounds, entry.shown.length);
    updateSummary(entry.shown);
  }

  function render() {
    if (!map || !markerLayer) return;
    drawHome();
    var key = activeViewKey;
    var entry = key && viewLayers[key];
    if (!entry) return;
    items = entry.items || items;
    highlightSet = copyHighlightSet(entry.highlightSet);
    renderView(key, viewSignature(items), entry.highlightSig || "");
    showView(key);
  }

  function fitToBounds(bounds, count) {
    if (!map) return;
    if (skipNextFit) {
      skipNextFit = false;
      return;
    }
    if (radiusCountry && countryBoundaryLayer) {
      try {
        map.fitBounds(countryBoundaryLayer.getBounds(), { padding: [28, 28], animate: false });
      } catch (e) {
        /* ignore */
      }
      return;
    }
    var km = getRadiusKm();
    if (count === 0) {
      map.setView([home.lat, home.lng], km === 0 ? 14 : 11, { animate: false });
      return;
    }
    try {
      var b = L.latLngBounds(bounds);
      var maxZoom = 12;
      if (km === 0) maxZoom = 15;
      else if (km != null && km <= 10) maxZoom = 13;
      map.fitBounds(b, { padding: [40, 40], maxZoom: maxZoom, animate: false });
    } catch (e) {
      map.setView([home.lat, home.lng], 11, { animate: false });
    }
  }

  function updateSummary(shown) {
    var summary = cfg.summaryId && $(cfg.summaryId);
    if (!summary) return;
    var scope = scopeLabel();
    var highlightedCount = shown.filter(function (s) {
      return highlightSet[s.item.id];
    }).length;

    var noun = shown.length === 1 ? cfg.itemNoun : cfg.itemNounPlural;
    if (shown.length === 0) {
      summary.textContent =
        "No " + cfg.itemNounPlural + " found " + scope + " of " + (home.label || "your area") + ".";
      return;
    }
    var base = shown.length + " " + noun + " " + scope;
    summary.textContent = highlightedCount
      ? base + " · " + highlightedCount + " match your search (highlighted)"
      : base;
  }

  /* ----------------------------------------------------------- controls */

  function setHint(text) {
    var hint = cfg.hintId && $(cfg.hintId);
    if (hint) hint.textContent = text;
  }

  function renderRadiusSlider() {
    var slider = cfg.radiusSliderId && $(cfg.radiusSliderId);
    var valueEl = cfg.radiusValueId && $(cfg.radiusValueId);
    if (!slider) return;
    var wide = radiusCountry || radiusWorld;
    var sliderVal = wide ? RADIUS_MAX_KM : Math.min(radiusKm, RADIUS_MAX_KM);
    slider.value = String(sliderVal);
    slider.disabled = wide;
    slider.setAttribute("aria-valuenow", String(sliderVal));
    if (valueEl) {
      if (radiusWorld) valueEl.textContent = "World";
      else if (radiusCountry) valueEl.textContent = "Whole country";
      else valueEl.textContent = formatRadiusLabel(radiusKm);
    }
  }

  function renderRadiusControl() {
    var wrap = cfg.radiusId && $(cfg.radiusId);
    if (!wrap) return;
    wrap.innerHTML = getVisiblePresets()
      .map(function (opt) {
        return (
          '<button type="button" class="bizmap-radius-btn' +
          (isPresetActive(opt) ? " is-active" : "") +
          '" data-radius="' +
          opt.id +
          '">' +
          escapeHtml(opt.label) +
          "</button>"
        );
      })
      .join("");
    renderRadiusSlider();
  }

  function renderCustomPresetPicker() {
    var list = cfg.customPresetListId && $(cfg.customPresetListId);
    if (!list) return;
    if (!userCustomPresets.length) {
      list.innerHTML = '<li class="bizmap-custom-preset-empty">No custom radius presets yet.</li>';
      return;
    }
    list.innerHTML = userCustomPresets
      .map(function (preset) {
        return (
          '<li><button type="button" class="bizmap-preset-picker-item is-added" data-custom-preset-id="' +
          escapeHtml(preset.id) +
          '"><span>' +
          escapeHtml(preset.label) +
          '</span><span class="bizmap-preset-picker-action">Remove</span></button></li>'
        );
      })
      .join("");
  }

  function renderPresetPicker() {
    var list = cfg.presetPickerListId && $(cfg.presetPickerListId);
    if (!list) return;
    list.innerHTML = getCatalogPresets()
      .map(function (preset) {
        var added = isExtraPresetAdded(preset.id);
        return (
          '<li><button type="button" class="bizmap-preset-picker-item' +
          (added ? " is-added" : "") +
          '" data-preset-id="' +
          preset.id +
          '"><span>' +
          escapeHtml(preset.label) +
          '</span><span class="bizmap-preset-picker-action">' +
          (added ? "Remove" : "Add") +
          "</span></button></li>"
        );
      })
      .join("");
    renderCustomPresetPicker();
  }

  function setPresetPickerOpen(open) {
    var picker = cfg.presetPickerId && $(cfg.presetPickerId);
    var addBtn = cfg.presetAddId && $(cfg.presetAddId);
    presetPickerOpen = open;
    if (picker) picker.hidden = !open;
    if (addBtn) {
      addBtn.classList.toggle("is-open", open);
      addBtn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    if (open) renderPresetPicker();
  }

  function wireRadiusControl() {
    var wrap = cfg.radiusId && $(cfg.radiusId);
    if (!wrap) return;
    wrap.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-radius]");
      if (!btn) return;
      applyPreset(btn.getAttribute("data-radius"));
      saveState();
      renderRadiusControl();
      if (radiusCountry) ensureCountryBoundary();
      else {
        render();
        notifySearchAreaChange();
      }
    });
  }

  function wirePresetPicker() {
    var addBtn = cfg.presetAddId && $(cfg.presetAddId);
    var picker = cfg.presetPickerId && $(cfg.presetPickerId);
    var list = cfg.presetPickerListId && $(cfg.presetPickerListId);
    if (!addBtn || !picker || !list) return;

    addBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      setPresetPickerOpen(!presetPickerOpen);
    });

    list.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-preset-id]");
      if (!btn) return;
      toggleExtraPreset(btn.getAttribute("data-preset-id"));
    });

    picker.addEventListener("click", function (e) {
      var customBtn = e.target.closest("[data-custom-preset-id]");
      if (!customBtn) return;
      deleteCustomPreset(customBtn.getAttribute("data-custom-preset-id"));
    });

    document.addEventListener("click", function (e) {
      if (!presetPickerOpen) return;
      if (e.target instanceof Node && (picker.contains(e.target) || addBtn.contains(e.target))) return;
      setPresetPickerOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && presetPickerOpen) setPresetPickerOpen(false);
    });
  }

  function wireRadiusSlider() {
    var slider = cfg.radiusSliderId && $(cfg.radiusSliderId);
    if (!slider) return;
    slider.addEventListener("input", function () {
      radiusCountry = false;
      radiusWorld = false;
      customCountries = [];
      selectedCountryName = null;
      clearCountryBoundary();
      clearActiveCustomPreset();
      radiusKm = parseFloat(slider.value);
      if (!Number.isFinite(radiusKm)) radiusKm = 0;
      saveState();
      renderRadiusControl();
      scheduleRender();
      scheduleSearchAreaNotify();
    });
  }

  function wireLocate() {
    var btn = cfg.locateId && $(cfg.locateId);
    if (!btn) return;
    btn.addEventListener("click", function () {
      if (!navigator.geolocation) {
        setHint("Geolocation is not available in this browser. Search for your area instead.");
        return;
      }
      btn.disabled = true;
      setHint("Finding your location…");
      cancelLocatorAnim();
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          home = { lat: pos.coords.latitude, lng: pos.coords.longitude, label: "Your location" };
          positionCache = {};
          clearActiveCustomPreset();
          saveState();
          if (map) map.setView([home.lat, home.lng], 12);
          render();
          reverseLabel(home.lat, home.lng).then(function (label) {
            home.label = label;
            saveState();
            setHint("Showing results near " + label + ".");
            drawHome();
            updateSummaryFromItems();
          });
          btn.disabled = false;
        },
        function () {
          setHint("Location access denied. Search for your community below instead.");
          btn.disabled = false;
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 }
      );
    });
  }

  function updateSummaryFromItems() {
    render();
  }

  function wireSearch() {
    var input = cfg.searchId && $(cfg.searchId);
    var results = cfg.searchResultsId && $(cfg.searchResultsId);
    if (!input || !results) return;

    input.addEventListener("input", function () {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(function () {
        runSearch(input.value, input, results);
      }, 400);
    });

    document.addEventListener("click", function (e) {
      if (e.target instanceof Node && !input.contains(e.target) && !results.contains(e.target)) {
        results.hidden = true;
      }
    });
  }

  function runSearch(q, input, results) {
    if (!q.trim()) {
      results.hidden = true;
      results.innerHTML = "";
      return;
    }
    nominatim("/search", { q: q, format: "json", limit: "6", addressdetails: "1" })
      .then(function (rows) {
        results.innerHTML = "";
        if (!Array.isArray(rows) || rows.length === 0) {
          results.hidden = true;
          return;
        }
        results.hidden = false;
        rows.forEach(function (row) {
          var place = parsePlaceFromRow(row);
          var li = document.createElement("li");
          li.className = "bizmap-search-result";
          var name = document.createElement("span");
          name.className = "bizmap-search-result-name";
          name.textContent = place.label;
          var actions = document.createElement("span");
          actions.className = "bizmap-search-result-actions";
          var homeBtn = document.createElement("button");
          homeBtn.type = "button";
          homeBtn.setAttribute("data-action", "home");
          homeBtn.textContent = "Set home";
          homeBtn.addEventListener("click", function () {
            results.hidden = true;
            input.value = "";
            setHomeFromPlace(place);
          });
          var addBtn = document.createElement("button");
          addBtn.type = "button";
          addBtn.setAttribute("data-action", "add");
          addBtn.textContent = "Save location";
          addBtn.addEventListener("click", function () {
            results.hidden = true;
            input.value = "";
            addToPresetDraft(place);
          });
          actions.appendChild(homeBtn);
          actions.appendChild(addBtn);
          li.appendChild(name);
          li.appendChild(actions);
          results.appendChild(li);
        });
      })
      .catch(function () {
        results.hidden = true;
      });
  }

  function wireSavePreset() {
    var btn = cfg.savePresetBtnId && $(cfg.savePresetBtnId);
    var panel = cfg.savePresetPanelId && $(cfg.savePresetPanelId);
    var list = cfg.savePresetDraftId && $(cfg.savePresetDraftId);
    var cancel = cfg.savePresetCancelId && $(cfg.savePresetCancelId);
    var confirm = cfg.savePresetConfirmId && $(cfg.savePresetConfirmId);
    var labelInput = cfg.savePresetLabelId && $(cfg.savePresetLabelId);
    if (!btn || !panel) return;

    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      setSavePresetOpen(!savePresetPanelOpen);
    });

    if (cancel) {
      cancel.addEventListener("click", function () {
        setSavePresetOpen(false);
      });
    }

    if (confirm) {
      confirm.addEventListener("click", function () {
        saveCurrentLocation();
      });
    }

    if (labelInput) {
      labelInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          saveCurrentLocation();
        }
      });
    }

    if (list) {
      list.addEventListener("click", function (e) {
        var removeBtn = e.target.closest("[data-delete-location-id]");
        if (removeBtn) {
          e.stopPropagation();
          deleteSavedLocation(removeBtn.getAttribute("data-delete-location-id"));
          return;
        }
        var itemBtn = e.target.closest("[data-location-id]");
        if (!itemBtn) return;
        e.stopPropagation();
        applySavedLocation(itemBtn.getAttribute("data-location-id"));
      });
    }

    document.addEventListener("click", function (e) {
      if (!savePresetPanelOpen) return;
      if (
        e.target instanceof Node &&
        (panel.contains(e.target) || btn.contains(e.target))
      ) {
        return;
      }
      setSavePresetOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && savePresetPanelOpen) setSavePresetOpen(false);
    });
  }

  /* ----------------------------------------------------------- public API */

  function init(options) {
    L = window.L;
    if (!L) {
      console.warn("StarlingBusinessMap: Leaflet (L) not loaded.");
      return;
    }
    cfg = {
      mapId: options.mapId,
      searchId: options.searchId,
      searchResultsId: options.searchResultsId,
      locateId: options.locateId,
      radiusId: options.radiusId,
      radiusSliderId: options.radiusSliderId,
      radiusValueId: options.radiusValueId,
      presetAddId: options.presetAddId,
      presetPickerId: options.presetPickerId,
      presetPickerListId: options.presetPickerListId,
      customPresetListId: options.customPresetListId,
      savePresetBtnId: options.savePresetBtnId,
      savePresetPanelId: options.savePresetPanelId,
      savePresetLabelId: options.savePresetLabelId,
      savePresetDraftId: options.savePresetDraftId,
      savePresetDraftEmptyId: options.savePresetDraftEmptyId,
      savePresetCancelId: options.savePresetCancelId,
      savePresetConfirmId: options.savePresetConfirmId,
      hintId: options.hintId,
      summaryId: options.summaryId,
      itemNoun: options.itemNoun || "result",
      itemNounPlural: options.itemNounPlural || (options.itemNoun || "result") + "s",
    };

    home = null;
    radiusKm = 10;
    radiusCountry = false;
    radiusWorld = false;
    userExtraPresetIds = [];
    userCustomPresets = [];
    presetDraft = [];
    savedLocations = [];
    loadState();
    if (!home) home = Object.assign({}, DEFAULT_HOME);

    initMap();
    renderRadiusControl();
    wireRadiusControl();
    wireRadiusSlider();
    wirePresetPicker();
    wireSavePreset();
    wireLocate();
    wireSearch();
    if (radiusCountry) {
      ensureCountryBoundary();
    } else {
      render();
    }

    if (home.label && home.label.indexOf("sample") === -1) {
      setHint("Showing results near " + home.label + ".");
    }
  }

  /**
   * Update the markers shown on the map.
   * @param {{items: Array, highlightIds?: string[], itemNoun?: string}} payload
   *   items: [{ id, kind: 'biz'|'pro', name, subtitle, distanceKm?, detailHtml? }]
   */
  function update(payload) {
    if (!cfg || !map) return;
    var key = (payload && payload.viewKey) || activeViewKey || "default";
    var nextItems = (payload && payload.items) || [];
    var nextSet = {};
    ((payload && payload.highlightIds) || []).forEach(function (id) {
      nextSet[id] = true;
    });
    var sig = viewSignature(nextItems);
    var hsig = highlightSignature((payload && payload.highlightIds) || []);
    var entry = viewLayers[key];
    var preload = !!(payload && payload.preload);
    if (preload && key === activeViewKey) return;

    if (!preload) {
      items = nextItems;
      highlightSet = nextSet;
      if (payload && payload.itemNoun) {
        cfg.itemNoun = payload.itemNoun;
        cfg.itemNounPlural = payload.itemNounPlural || payload.itemNoun + "s";
      }
    }

    if (!entry || entry.sig !== sig) {
      var prevItems = items;
      var prevSet = highlightSet;
      items = nextItems;
      highlightSet = nextSet;
      renderView(key, sig, hsig);
      if (preload) {
        items = prevItems;
        highlightSet = prevSet;
        if (
          activeViewKey !== key &&
          viewLayers[key] &&
          viewLayers[key].group &&
          map.hasLayer(viewLayers[key].group)
        ) {
          map.removeLayer(viewLayers[key].group);
        }
        return;
      }
    } else if (entry.highlightSig !== hsig) {
      var prevHighlight = highlightSet;
      highlightSet = nextSet;
      entry.highlightSig = hsig;
      entry.highlightSet = copyHighlightSet(nextSet);
      applyHighlightSet(entry);
      if (preload) {
        highlightSet = prevHighlight;
        return;
      }
    } else if (preload) {
      return;
    }

    if (payload && payload.refit && viewLayers[key]) viewLayers[key].needsFit = true;
    showView(key);
  }

  function refresh() {
    if (map) map.invalidateSize({ animate: false, pan: false });
  }

  window.StarlingBusinessMap = {
    init: init,
    update: update,
    refresh: refresh,
    setSearchScope: setSearchScope,
    getHome: function () {
      return home ? Object.assign({}, home) : null;
    },
    getSearchArea: getSearchArea,
    businessInSearchArea: businessInSearchArea,
    proInSearchArea: proInSearchArea,
    hydrateSearchArea: hydrateSearchArea,
  };
})();
