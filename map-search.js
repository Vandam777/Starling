/**
 * Shared map search (Leaflet + Nominatim). Demo only—proxy Nominatim in production.
 */

const NOMINATIM = "https://nominatim.openstreetmap.org";

const SCOPE_ZOOM = {
  community: 14,
  city: 10,
  state: 5,
  country: 3,
  world: 2,
};

/** @type {import('leaflet').Map | null} */
let map = null;
/** @type {import('leaflet').LayerGroup | null} */
let highlightLayer = null;

/** @type {'community' | 'city' | 'state' | 'country' | 'world'} */
let activeScope = "community";

/** @type {Array<{ id: string; label: string; countryCode?: string; refPoint: [number, number] }>} */
let monitored = [];

/** @type {ReturnType<typeof createConfig> | null} */
let cfg = null;

let searchTimer = 0;

/**
 * @param {Partial<{
 *   storageKey: string;
 *   mapId: string;
 *   searchId: string;
 *   searchResultsId: string;
 *   monitoringListId: string;
 *   monitoringEmptyId: string;
 *   mapHintId: string;
 *   findCommunityId: string;
 *   scopeRoot: string | Element | Document;
 *   monitoringHeading: string;
 *   monitoringEmptyText: string;
 * }>} options
 */
export function initMapSearch(options) {
  cfg = createConfig(options);
  loadProfile();
  initMap();
  wireScopeNav();
  wireSearch();
  wireFindCommunity();
  renderMonitoringList();
  applySavedScopeUI();
  return {
    getMonitored: () => monitored.slice(),
    onChange: null,
  };
}

function createConfig(options) {
  return {
    storageKey: options.storageKey || "mapSearchProfile",
    mapId: options.mapId || "mapSearchMap",
    searchId: options.searchId || "communitySearch",
    searchResultsId: options.searchResultsId || "searchResults",
    monitoringListId: options.monitoringListId || "monitoringList",
    monitoringEmptyId: options.monitoringEmptyId || "monitoringEmpty",
    mapHintId: options.mapHintId || "mapHint",
    findCommunityId: options.findCommunityId || "findCommunity",
    scopeRoot: options.scopeRoot || document,
    monitoringHeading: options.monitoringHeading || "Monitoring:",
    monitoringEmptyText:
      options.monitoringEmptyText ||
      'No communities selected yet. Search above or use "Find my community."',
  };
}

function el(id) {
  return document.getElementById(id);
}

function scopeRootEl() {
  if (!cfg) return document;
  const root = cfg.scopeRoot;
  if (typeof root === "string") return document.querySelector(root) || document;
  return root || document;
}

function loadProfile() {
  if (!cfg) return;
  monitored = [];
  activeScope = "community";
  try {
    const raw = localStorage.getItem(cfg.storageKey);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.monitored)) {
      monitored = data.monitored.filter(
        (m) => m && typeof m.id === "string" && typeof m.label === "string" && Array.isArray(m.refPoint)
      );
    }
    if (typeof data.activeScope === "string" && data.activeScope in SCOPE_ZOOM) {
      activeScope = /** @type {typeof activeScope} */ (data.activeScope);
    }
  } catch {
    monitored = [];
  }
}

function saveProfile() {
  if (!cfg) return;
  localStorage.setItem(
    cfg.storageKey,
    JSON.stringify({ monitored, activeScope, updatedAt: new Date().toISOString() })
  );
}

async function nominatimFetch(path, params) {
  const url = new URL(path, NOMINATIM);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json", "Accept-Language": "en" },
  });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  return res.json();
}

function layerFromNominatim(data) {
  if (!window.L) return null;
  const L = window.L;
  const style = {
    color: "#4c8dff",
    weight: 2,
    fillColor: "#4c8dff",
    fillOpacity: 0.28,
  };

  if (data.geojson) {
    const gjLayer = L.geoJSON(data.geojson, {
      style: () => style,
      filter: (feature) => {
        const t = feature && feature.geometry && feature.geometry.type;
        return t === "Polygon" || t === "MultiPolygon";
      },
    });
    if (gjLayer.getLayers().length > 0) return gjLayer;
  }

  const bb = data.boundingbox;
  if (Array.isArray(bb) && bb.length === 4) {
    const south = Number(bb[0]);
    const north = Number(bb[1]);
    const west = Number(bb[2]);
    const east = Number(bb[3]);
    if ([south, north, west, east].every((n) => Number.isFinite(n))) {
      return L.rectangle(
        [
          [south, west],
          [north, east],
        ],
        style
      );
    }
  }
  return null;
}

async function fetchBoundaryForScope(refPoint, scope) {
  const [lat, lon] = refPoint;
  return nominatimFetch("/reverse", {
    lat: String(lat),
    lon: String(lon),
    format: "json",
    polygon_geojson: "1",
    zoom: String(SCOPE_ZOOM[scope]),
  });
}

function centroidFromBoundingbox(data) {
  const bb = data.boundingbox;
  if (!Array.isArray(bb) || bb.length !== 4) return null;
  const south = Number(bb[0]);
  const north = Number(bb[1]);
  const west = Number(bb[2]);
  const east = Number(bb[3]);
  if (![south, north, west, east].every((n) => Number.isFinite(n))) return null;
  return [(south + north) / 2, (west + east) / 2];
}

function referencePointFromPlace(data) {
  const fromBb = centroidFromBoundingbox(data);
  if (fromBb) return fromBb;
  if (data.geojson && window.L) {
    const gj = window.L.geoJSON(data.geojson);
    const b = gj.getBounds();
    if (b.isValid()) {
      const c = b.getCenter();
      return [c.lat, c.lng];
    }
  }
  return null;
}

async function addMonitoredFromNominatim(data, fallbackLabel) {
  const addr = data.address || {};
  const countryCode = (addr.country_code || "").toUpperCase() || undefined;
  const label =
    data.display_name ||
    fallbackLabel ||
    [addr.city, addr.town, addr.village, addr.state, addr.country].filter(Boolean).join(", ");

  const c = referencePointFromPlace(data);
  if (!c || !Number.isFinite(c[0]) || !Number.isFinite(c[1])) return;

  const osmId = data.osm_id != null ? String(data.osm_type || "unknown") + ":" + String(data.osm_id) : null;
  const id = osmId || "ref:" + label + ":" + c.map((x) => x.toFixed(3)).join(",");

  if (monitored.some((m) => m.id === id)) return;

  monitored.push({ id, label, countryCode, refPoint: c });
  saveProfile();
  renderMonitoringList();
  await redrawMap();
  document.dispatchEvent(new CustomEvent("mapsearch:change", { detail: { monitored: monitored.slice() } }));
}

async function redrawMap() {
  if (!map || !highlightLayer) return;
  highlightLayer.clearLayers();
  if (monitored.length === 0) {
    map.setView([20, 0], 2);
    return;
  }

  const scope = activeScope;
  const layers = [];
  const countrySet = new Set(monitored.map((m) => m.countryCode).filter(Boolean));

  for (const place of monitored) {
    try {
      const data = await fetchBoundaryForScope(place.refPoint, scope);
      const layer = layerFromNominatim(data);
      if (layer) layers.push(layer);
    } catch {
      /* skip */
    }
  }

  layers.forEach((ly) => ly.addTo(highlightLayer));
  if (layers.length === 0) return;

  const group = window.L.featureGroup(layers);
  const b = group.getBounds();
  if (b.isValid()) {
    const pad = scope === "world" ? [4, 4] : [24, 24];
    map.fitBounds(b, { padding: pad, maxZoom: scope === "world" ? 3 : 12 });
  }

  if (countrySet.size === 1 && monitored.length > 1 && b.isValid()) {
    map.fitBounds(b, { padding: [32, 32], maxZoom: 10 });
  }
}

function renderMonitoringList() {
  if (!cfg) return;
  const list = el(cfg.monitoringListId);
  const empty = el(cfg.monitoringEmptyId);
  const heading = scopeRootEl().querySelector(".monitoring-heading");
  if (heading) heading.textContent = cfg.monitoringHeading;
  if (!list || !empty) return;

  list.innerHTML = "";
  monitored.forEach((place) => {
    const li = document.createElement("li");
    li.className = "monitoring-item";
    const span = document.createElement("span");
    span.textContent = place.label;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", async () => {
      monitored = monitored.filter((m) => m.id !== place.id);
      saveProfile();
      renderMonitoringList();
      await redrawMap();
      document.dispatchEvent(new CustomEvent("mapsearch:change", { detail: { monitored: monitored.slice() } }));
    });
    li.append(span, remove);
    list.appendChild(li);
  });
  empty.textContent = cfg.monitoringEmptyText;
  empty.hidden = monitored.length > 0;
}

function setActiveScope(scope) {
  activeScope = scope;
  scopeRootEl().querySelectorAll(".scope-link").forEach((btn) => {
    const elBtn = /** @type {HTMLButtonElement} */ (btn);
    const is = elBtn.dataset.scope === scope;
    elBtn.classList.toggle("is-active", is);
    if (is) elBtn.setAttribute("aria-current", "true");
    else elBtn.removeAttribute("aria-current");
  });
  saveProfile();
  void redrawMap();
}

async function runSearch(q) {
  if (!cfg) return;
  const resultsEl = el(cfg.searchResultsId);
  if (!resultsEl) return;
  if (!q.trim()) {
    resultsEl.hidden = true;
    resultsEl.innerHTML = "";
    return;
  }

  try {
    const rows = await nominatimFetch("/search", {
      q,
      format: "json",
      polygon_geojson: "1",
      limit: "8",
    });
    resultsEl.innerHTML = "";
    if (!Array.isArray(rows) || rows.length === 0) {
      resultsEl.hidden = true;
      return;
    }
    resultsEl.hidden = false;
    rows.forEach((row) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      const title = document.createElement("span");
      title.textContent = row.display_name || row.name || "Place";
      const sub = document.createElement("span");
      sub.className = "result-sub";
      sub.textContent = [row.type, row.addresstype].filter(Boolean).join(" · ");
      btn.append(title, sub);
      btn.addEventListener("click", async () => {
        resultsEl.hidden = true;
        const input = el(cfg.searchId);
        if (input) input.value = "";
        await addMonitoredFromNominatim(row, row.display_name);
      });
      li.appendChild(btn);
      resultsEl.appendChild(li);
    });
  } catch {
    resultsEl.hidden = true;
  }
}

function initMap() {
  if (!cfg) return;
  const L = window.L;
  const mapEl = el(cfg.mapId);
  if (!mapEl || !L) return;

  map = L.map(mapEl, {
    zoomControl: true,
    attributionControl: true,
    scrollWheelZoom: true,
  }).setView([20, 0], 2);

  const osmAttr =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  const streets = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
      attribution:
        "Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, Esri China (Hong Kong), Esri (Thailand), TomTom",
      maxZoom: 19,
    }
  );

  const detailed = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: osmAttr,
    maxZoom: 19,
  });

  const satellite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      attribution:
        "Imagery &copy; Esri, Maxar, Earthstar Geographics, and the GIS User Community",
      maxZoom: 19,
    }
  );

  const labels = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
    { maxZoom: 19, pane: "overlayPane" }
  );

  streets.addTo(map);

  L.control
    .layers(
      { Streets: streets, Detailed: detailed, Satellite: satellite },
      { "Place labels": labels },
      { position: "topright", collapsed: true }
    )
    .addTo(map);

  highlightLayer = L.layerGroup().addTo(map);
}

function wireScopeNav() {
  scopeRootEl().querySelectorAll(".scope-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      const scope = /** @type {HTMLButtonElement} */ (btn).dataset.scope;
      if (scope && scope in SCOPE_ZOOM) {
        setActiveScope(/** @type {typeof activeScope} */ (scope));
      }
    });
  });
}

function wireSearch() {
  if (!cfg) return;
  const input = el(cfg.searchId);
  const resultsEl = el(cfg.searchResultsId);
  if (!input || !resultsEl) return;

  input.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => runSearch(input.value), 400);
  });

  input.addEventListener("focus", () => {
    if (resultsEl.childElementCount) resultsEl.hidden = false;
  });

  document.addEventListener("click", (e) => {
    if (e.target instanceof Node && !input.contains(e.target) && !resultsEl.contains(e.target)) {
      resultsEl.hidden = true;
    }
  });
}

function wireFindCommunity() {
  if (!cfg) return;
  const btn = el(cfg.findCommunityId);
  const hint = el(cfg.mapHintId);
  if (!btn) return;

  btn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      if (hint) hint.textContent = "Geolocation is not available in this browser.";
      return;
    }
    btn.disabled = true;
    if (hint) hint.textContent = "Locating approximate area (your exact position is not stored on the map)…";

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await nominatimFetch("/reverse", {
            lat: String(pos.coords.latitude),
            lon: String(pos.coords.longitude),
            format: "json",
            polygon_geojson: "1",
            zoom: String(SCOPE_ZOOM.community),
          });
          await addMonitoredFromNominatim(data, data.display_name);
          if (hint) {
            hint.textContent =
              "Added from your general area. The map shows shaded boundaries only, not a precise location.";
          }
        } catch {
          if (hint) hint.textContent = "Could not resolve this area. Try search instead.";
        } finally {
          btn.disabled = false;
        }
      },
      () => {
        if (hint) hint.textContent = "Location access denied or unavailable. Use search to pick a community.";
        btn.disabled = false;
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 }
    );
  });
}

function applySavedScopeUI() {
  setActiveScope(activeScope);
}
