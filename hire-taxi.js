/**
 * Taxi step 2
 * Uber-style pickup / dropoff beside a map of nearby taxis.
 * Cars are kaspa green and move on a street grid. A 1 km radius
 * shows more than 10 taxis; widening the radius reveals more.
 */
(function () {
  "use strict";

  var NOMINATIM = "https://nominatim.openstreetmap.org";
  var OSRM = "https://router.project-osrm.org/route/v1/driving/";
  var KASPA = "#49EACB";
  var DEFAULT_CENTER = { lat: 40.7164978, lng: -73.9928646, label: "Hester Street, New York" };
  var HOME_KEY = "starling_taxi_home";
  var FREQUENT_PLACES = [
    {
      id: "market",
      label: "Supermarket",
      lat: 40.71761,
      lng: -73.996022,
      field: "Hong Kong Supermarket",
    },
    {
      id: "university",
      label: "University",
      lat: 40.729513,
      lng: -73.996461,
      field: "New York University",
    },
    {
      id: "essex",
      label: "Essex Market",
      lat: 40.71855,
      lng: -73.98795,
      field: "Essex Market",
    },
  ];

  var CAR_HTML = '<div class="taxi-car" aria-hidden="true"></div>';
  var sharedCarIcon = null;

  var BANDS = [
    { min: 0.1, max: 0.96, n: 18 },
    { min: 1.08, max: 2, n: 12 },
    { min: 2.15, max: 4, n: 12 },
    { min: 4.2, max: 7.6, n: 10 },
  ];

  var active = false;
  var map = null;
  var carLayer = null;
  var circle = null;
  var youMarker = null;
  var destMarker = null;
  var routeLine = null;
  var routeCasing = null;
  var cars = [];
  var markers = {};
  var timer = 0;
  var lastTs = 0;
  var pickup = null;
  var dropoff = null;
  var pickupLocked = false;
  var radiusKm = 1;
  var searchToken = 0;
  var searchTimer = 0;
  var whenMode = "now";
  var selectedRideId = null;
  var selectedRide = null;
  var offersActive = false;
  var offersRideId = null;
  var acceptedOfferId = null;
  var offerContext = null;
  var contractActive = false;
  var contractMap = null;
  var contractDriverMarker = null;
  var contractYouMarker = null;
  var contractRouteLine = null;
  var contractRouteCasing = null;
  var contractAgreedLine = null;
  var contractAgreedCasing = null;
  var contractTimer = 0;
  var contractTrip = null;
  var contractFetchToken = 0;
  var routeFetchToken = 0;
  var contractAcceptedAt = {};
  var contractSignedAt = {};
  var contractAddons = {};
  var contractOffer = null;
  var contractContext = null;

  var RIDE_TYPES = [
    {
      id: "economy",
      name: "Economy",
      comfort: "Affordable everyday rides",
      base: 6.5,
      perKm: 1.35,
      etaMin: 3,
      seats: 4,
    },
    {
      id: "comfort",
      name: "Comfort",
      comfort: "Newer cars, extra legroom",
      base: 9.5,
      perKm: 1.85,
      etaMin: 5,
      seats: 4,
    },
    {
      id: "xl",
      name: "XL",
      comfort: "Room for up to 6 people",
      base: 12,
      perKm: 2.25,
      etaMin: 7,
      seats: 6,
    },
    {
      id: "premium",
      name: "Premium",
      comfort: "High-end cars and top-rated drivers",
      base: 16,
      perKm: 2.9,
      etaMin: 8,
      seats: 4,
    },
  ];

  var DRIVER_POOL = [
    { id: "drv-maya", name: "Maya Chen", rating: 4.96, trips: 1280, car: "Toyota Prius · Green", photo: "assets/taxi-drivers/maya-chen.jpg" },
    { id: "drv-omar", name: "Omar Hassan", rating: 4.91, trips: 940, car: "Honda Accord · Black", photo: "assets/taxi-drivers/omar-hassan.jpg" },
    { id: "drv-lena", name: "Lena Vargas", rating: 4.98, trips: 2110, car: "Tesla Model 3 · White", photo: "assets/taxi-drivers/lena-vargas.jpg" },
    { id: "drv-james", name: "James Okoro", rating: 4.88, trips: 760, car: "Hyundai Sonata · Silver", photo: "assets/taxi-drivers/james-okoro.jpg" },
    { id: "drv-priya", name: "Priya Nair", rating: 4.94, trips: 1530, car: "Kia Carnival · Gray", photo: "assets/taxi-drivers/priya-nair.jpg" },
    { id: "drv-noah", name: "Noah Blake", rating: 4.9, trips: 620, car: "BMW 5 Series · Black", photo: "assets/taxi-drivers/noah-blake.jpg" },
    { id: "drv-sofia", name: "Sofia Mendes", rating: 4.97, trips: 1880, car: "Toyota Camry · Blue", photo: "assets/taxi-drivers/sofia-mendes.jpg" },
    { id: "drv-eli", name: "Eli Park", rating: 4.85, trips: 410, car: "Ford Explorer · White", photo: "assets/taxi-drivers/eli-park.jpg" },
  ];

  function $(id) {
    return document.getElementById(id);
  }

  function haversineKm(a, b) {
    var r = 6371;
    var dLat = ((b.lat - a.lat) * Math.PI) / 180;
    var dLng = ((b.lng - a.lng) * Math.PI) / 180;
    var lat1 = (a.lat * Math.PI) / 180;
    var lat2 = (b.lat * Math.PI) / 180;
    var h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * r * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function offsetKm(lat, lng, distKm, angle) {
    var dLat = (distKm * Math.cos(angle)) / 111.32;
    var dLng = (distKm * Math.sin(angle)) / (111.32 * Math.cos((lat * Math.PI) / 180) || 1e-6);
    return { lat: lat + dLat, lng: lng + dLng };
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function formatKm(km) {
    var rounded = Math.round(km * 10) / 10;
    return (rounded % 1 === 0 ? String(rounded.toFixed(0)) : String(rounded)) + " km";
  }

  function shortPlace(item) {
    var address = item.address || {};
    var name = item.namedetails && item.namedetails.name;
    var primary =
      name ||
      address.amenity ||
      address.shop ||
      address.tourism ||
      address.aeroway ||
      address.railway ||
      (item.display_name || "").split(",")[0];
    var city = address.city || address.town || address.village || address.suburb || address.state || "";
    var secondary = city && primary.indexOf(city) === -1 ? city : "";
    if (!secondary) {
      var parts = (item.display_name || "").split(",").slice(1, 3);
      secondary = parts.join(",").trim();
    }
    return { primary: primary || "Place", secondary: secondary };
  }

  function cityLine(address, fallback) {
    if (!address) return fallback || "Selected area";
    var place = address.city || address.town || address.village || address.suburb || address.hamlet;
    var region = address.state || address.country;
    return [place, region].filter(Boolean).join(", ") || fallback || "Selected area";
  }

  function streetLine(data) {
    var address = (data && data.address) || {};
    var street = [address.house_number, address.road || address.pedestrian || address.neighbourhood]
      .filter(Boolean)
      .join(" ");
    var place = address.city || address.town || address.village || address.suburb || "";
    if (street && place) return street + ", " + place;
    if (street) return street;
    var parts = String((data && data.display_name) || "")
      .split(",")
      .slice(0, 2);
    return parts.join(",").trim() || "Selected location";
  }

  function setStatus(message) {
    var el = $("hireTaxiStatus");
    if (el) el.textContent = message || "";
  }

  function setCity(text) {
    var el = $("hireTaxiCityLabel");
    if (el) el.textContent = text || "Selected area";
  }

  function nominatim(path, params) {
    var url = new URL(path, NOMINATIM);
    Object.keys(params).forEach(function (key) {
      url.searchParams.set(key, params[key]);
    });
    return fetch(url.toString(), {
      headers: { Accept: "application/json", "Accept-Language": "en" },
    }).then(function (res) {
      if (!res.ok) throw new Error("geocode " + res.status);
      return res.json();
    });
  }

  function viewboxAround(lat, lng, km) {
    var dLat = km / 111.32;
    var dLng = km / (111.32 * Math.cos((lat * Math.PI) / 180) || 1e-6);
    return [lng - dLng, lat + dLat, lng + dLng, lat - dLat].join(",");
  }

  function readTaxiHome() {
    try {
      var raw = localStorage.getItem(HOME_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (Number.isFinite(data.lat) && Number.isFinite(data.lng)) {
        return {
          lat: data.lat,
          lng: data.lng,
          label: data.label || DEFAULT_CENTER.label,
        };
      }
    } catch (e) {
      /* ignore */
    }
    return null;
  }

  function homePlace() {
    return (
      readTaxiHome() || {
        lat: DEFAULT_CENTER.lat,
        lng: DEFAULT_CENTER.lng,
        label: DEFAULT_CENTER.label,
      }
    );
  }

  function placeById(id) {
    if (id === "home") {
      var home = homePlace();
      return { lat: home.lat, lng: home.lng, field: home.label, id: "home" };
    }
    for (var i = 0; i < FREQUENT_PLACES.length; i++) {
      if (FREQUENT_PLACES[i].id === id) return FREQUENT_PLACES[i];
    }
    return null;
  }

  function markPlace(id) {
    var nav = $("hireTaxiPlaces");
    if (!nav) return;
    nav.querySelectorAll("[data-taxi-place]").forEach(function (btn) {
      var on = btn.getAttribute("data-taxi-place") === id;
      btn.classList.toggle("is-active", on);
      if (on) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });
  }

  function goToPlace(id) {
    var place = placeById(id);
    if (!place || !pickup) return;
    dropoff = { lat: place.lat, lng: place.lng, label: place.field };
    var field = $("hireTaxiDropoff");
    if (field) field.value = place.field;
    markPlace(id);
    setStatus(place.field);
    fetchRoute();
    refreshRides();
    if (map) {
      map.fitBounds(
        L.latLngBounds([
          [pickup.lat, pickup.lng],
          [dropoff.lat, dropoff.lng],
        ]).pad(0.35),
        { animate: true, maxZoom: 15 }
      );
    }
    syncJourney();
  }

  function syncJourney() {
    if (!offersActive || !selectedRide) return;
    var context = {
      ride: selectedRide,
      pickup: pickup,
      dropoff: dropoff,
      when: whenMode,
      scheduleLabel: scheduleLabel(),
      radiusKm: radiusKm,
    };
    offerContext = context;
    renderOffers(context);
    if (contractActive && contractOffer) renderContractTerms(contractOffer, context);
  }

  function saveHomeFromPickup() {
    if (!pickup) return;
    var field = $("hireTaxiPickup");
    var label = (field && field.value.trim()) || pickup.label || DEFAULT_CENTER.label;
    try {
      localStorage.setItem(
        HOME_KEY,
        JSON.stringify({ lat: pickup.lat, lng: pickup.lng, label: label })
      );
    } catch (e) {
      /* ignore */
    }
    setStatus("Home saved. " + label);
  }

  function savedHome() {
    try {
      var raw = localStorage.getItem("starling_business_map_v1");
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (data.home && Number.isFinite(data.home.lat) && Number.isFinite(data.home.lng)) {
        return {
          lat: data.home.lat,
          lng: data.home.lng,
          label: data.home.label || "",
        };
      }
    } catch (e) {
      /* ignore */
    }
    return null;
  }

  function carIcon() {
    if (!sharedCarIcon) {
      sharedCarIcon = L.divIcon({
        className: "taxi-car-icon",
        html: CAR_HTML,
        iconSize: [16, 36],
        iconAnchor: [8, 18],
      });
    }
    return sharedCarIcon;
  }

  function youIcon() {
    return L.divIcon({
      className: "taxi-you-icon",
      html: '<div class="taxi-you"><span></span></div>',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });
  }

  function destIcon() {
    return L.divIcon({
      className: "taxi-dest-icon",
      html: '<div class="taxi-dest"></div>',
      iconSize: [14, 14],
      iconAnchor: [7, 7],
    });
  }

  function clearCars() {
    Object.keys(markers).forEach(function (id) {
      if (carLayer) carLayer.removeLayer(markers[id]);
    });
    markers = {};
    cars = [];
  }

  function spawnFleet(center) {
    clearCars();
    var seed =
      Math.round(center.lat * 1000) * 100000 + Math.round(Math.abs(center.lng) * 1000);
    var rand = mulberry32(seed);
    var id = 0;
    BANDS.forEach(function (band) {
      for (var i = 0; i < band.n; i++) {
        var dist = band.min + rand() * (band.max - band.min);
        var angle = rand() * Math.PI * 2;
        var point = offsetKm(center.lat, center.lng, dist, angle);
        cars.push({
          id: "taxi-" + id++,
          lat: point.lat,
          lng: point.lng,
          heading: (Math.floor(rand() * 4) * Math.PI) / 2,
          speed: 18 + rand() * 12,
          legLeft: 40 + rand() * 120,
          bandMin: band.min,
          bandMax: band.max,
        });
      }
    });
  }

  function moveBy(lat, lng, heading, meters) {
    return {
      lat: lat + (meters * Math.cos(heading)) / 111320,
      lng:
        lng +
        (meters * Math.sin(heading)) /
          (111320 * Math.cos((lat * Math.PI) / 180) || 1e-6),
    };
  }

  function bearingBetween(from, to) {
    return Math.atan2(to.lng - from.lng, to.lat - from.lat);
  }

  function stepFleet(dt) {
    if (!pickup || dt <= 0) return;
    cars.forEach(function (car) {
      car.legLeft -= car.speed * dt;
      if (car.legLeft <= 0) {
        car.heading += (Math.random() < 0.5 ? 1 : -1) * (Math.PI / 2);
        car.legLeft = 80 + Math.random() * 180;
      }
      var meters = car.speed * dt;
      var next = moveBy(car.lat, car.lng, car.heading, meters);
      var dist = haversineKm(pickup, next);
      if (dist > car.bandMax) {
        car.heading = bearingBetween(next, pickup);
        next = moveBy(car.lat, car.lng, car.heading, meters);
      } else if (dist < car.bandMin) {
        car.heading = bearingBetween(pickup, next);
        next = moveBy(car.lat, car.lng, car.heading, meters);
      }
      car.lat = next.lat;
      car.lng = next.lng;
    });
  }

  function paintFleet() {
    if (!carLayer || !pickup) return;
    var visible = 0;
    var countDirty = false;
    cars.forEach(function (car) {
      var dist = haversineKm(pickup, car);
      var inside = dist <= radiusKm + 0.01;
      if (!inside) {
        if (markers[car.id]) {
          carLayer.removeLayer(markers[car.id]);
          delete markers[car.id];
          countDirty = true;
        }
        return;
      }
      visible += 1;
      var deg = Math.round((car.heading * 180) / Math.PI);
      var marker = markers[car.id];
      if (!marker) {
        marker = L.marker([car.lat, car.lng], {
          icon: carIcon(),
          interactive: false,
          keyboard: false,
        });
        marker.addTo(carLayer);
        markers[car.id] = marker;
        marker._taxiDeg = deg;
        countDirty = true;
        var fresh = marker.getElement();
        if (fresh) {
          var node = fresh.querySelector(".taxi-car");
          if (node) node.style.transform = "rotate(" + deg + "deg)";
        }
        return;
      }
      marker.setLatLng([car.lat, car.lng]);
      if (marker._taxiDeg !== deg) {
        marker._taxiDeg = deg;
        var el = marker.getElement();
        if (el) {
          var spin = el.querySelector(".taxi-car");
          if (spin) spin.style.transform = "rotate(" + deg + "deg)";
        }
      }
    });
    if (countDirty || paintFleet._lastVisible !== visible) {
      paintFleet._lastVisible = visible;
      var count = $("hireTaxiCount");
      if (count) {
        count.textContent =
          visible + (visible === 1 ? " taxi" : " taxis") + " within " + formatKm(radiusKm);
      }
    }
  }

  function startMotion() {
    if (timer) return;
    lastTs = 0;
    timer = window.setInterval(function () {
      if (!active || document.hidden) return;
      var panel = $("hireTaxiStep");
      if (panel && panel.hidden) return;
      var now = window.performance.now();
      if (!lastTs) lastTs = now;
      var dt = Math.min(1, (now - lastTs) / 1000);
      lastTs = now;
      stepFleet(dt);
      paintFleet();
    }, 200);
  }

  function stopMotion() {
    if (timer) window.clearInterval(timer);
    timer = 0;
    lastTs = 0;
  }

  function fitRadius() {
    if (!map || !pickup) return;
    var bounds = L.latLng(pickup.lat, pickup.lng).toBounds(radiusKm * 2 * 1000);
    map.fitBounds(bounds, { padding: [28, 28], animate: false, maxZoom: 16 });
  }

  function drawCircle() {
    if (!map || !pickup) return;
    if (circle) map.removeLayer(circle);
    circle = L.circle([pickup.lat, pickup.lng], {
      radius: radiusKm * 1000,
      color: KASPA,
      weight: 1.5,
      opacity: 0.9,
      fillColor: KASPA,
      fillOpacity: 0.08,
      interactive: false,
    }).addTo(map);
  }

  function drawYou() {
    if (!map || !pickup) return;
    if (!youMarker) {
      youMarker = L.marker([pickup.lat, pickup.lng], {
        icon: youIcon(),
        draggable: true,
        autoPan: true,
        keyboard: true,
        title: "Drag to set your pickup",
        alt: "Your pickup location",
        zIndexOffset: 500,
      }).addTo(map);
      youMarker.on("dragstart", function () {
        document.body.classList.add("taxi-dragging-pin");
        setStatus("Drop the pin where you want to be picked up.");
      });
      youMarker.on("drag", function () {
        var latlng = youMarker.getLatLng();
        if (circle) circle.setLatLng(latlng);
      });
      youMarker.on("dragend", function () {
        document.body.classList.remove("taxi-dragging-pin");
        var latlng = youMarker.getLatLng();
        setPickupFromMap(latlng.lat, latlng.lng);
      });
    } else {
      youMarker.setLatLng([pickup.lat, pickup.lng]);
    }
  }

  function setPickupFromMap(lat, lng) {
    pickupLocked = true;
    applyPickup(
      { lat: lat, lng: lng, label: "Selected on map" },
      {
        lock: true,
        fieldText: "Selected on map",
        city: "Selected on map",
        keepView: true,
        skipSuggest: true,
      }
    );
    setStatus("Updating address…");
    reversePickup(lat, lng, true, { keepView: true }).then(function () {
      setStatus("Pickup updated. Drag the blue pin anytime to adjust.");
      refreshRides();
    });
  }

  function clearRoute() {
    if (routeLine) {
      map.removeLayer(routeLine);
      routeLine = null;
    }
    if (routeCasing) {
      map.removeLayer(routeCasing);
      routeCasing = null;
    }
    if (destMarker) {
      map.removeLayer(destMarker);
      destMarker = null;
    }
  }

  function drawRoute(coords) {
    if (!map) return;
    clearRoute();
    if (dropoff) {
      destMarker = L.marker([dropoff.lat, dropoff.lng], {
        icon: destIcon(),
        interactive: false,
        keyboard: false,
        zIndexOffset: 600,
      }).addTo(map);
    }
    if (!coords || coords.length < 2) {
      if (pickup && dropoff) {
        coords = [
          [pickup.lat, pickup.lng],
          [dropoff.lat, dropoff.lng],
        ];
      } else {
        return;
      }
    }
    routeCasing = L.polyline(coords, {
      color: "#fff",
      weight: 8,
      opacity: 0.95,
      interactive: false,
    }).addTo(map);
    routeLine = L.polyline(coords, {
      color: "#111",
      weight: 4,
      opacity: 0.92,
      interactive: false,
    }).addTo(map);
  }

  function fetchRoute() {
    if (!pickup || !dropoff || !map) {
      clearRoute();
      return;
    }
    var url =
      OSRM +
      pickup.lng +
      "," +
      pickup.lat +
      ";" +
      dropoff.lng +
      "," +
      dropoff.lat +
      "?overview=full&geometries=geojson";
    fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error("route");
        return res.json();
      })
      .then(function (data) {
        var line = data && data.routes && data.routes[0] && data.routes[0].geometry;
        if (!line || !line.coordinates) throw new Error("route");
        drawRoute(
          line.coordinates.map(function (pair) {
            return [pair[1], pair[0]];
          })
        );
        if (map && routeLine) {
          map.fitBounds(routeLine.getBounds().pad(0.2), { animate: true, maxZoom: 15 });
        }
      })
      .catch(function () {
        drawRoute(null);
      });
  }

  function applyPickup(next, options) {
    options = options || {};
    pickup = { lat: next.lat, lng: next.lng, label: next.label || "" };
    if (options.lock) pickupLocked = true;
    if (options.fieldText != null) {
      var field = $("hireTaxiPickup");
      if (field) field.value = options.fieldText;
    }
    if (options.city) setCity(options.city);
    spawnFleet(pickup);
    drawYou();
    drawCircle();
    paintFleet();
    if (!options.keepView) fitRadius();
    if (dropoff) fetchRoute();
    if (!options.skipSuggest) refreshRides();
  }

  function reversePickup(lat, lng, lock, options) {
    options = options || {};
    return nominatim("/reverse", {
      lat: String(lat),
      lon: String(lng),
      format: "json",
      addressdetails: "1",
      zoom: "18",
    })
      .then(function (data) {
        if (lock && pickupLocked && (!pickup || Math.abs(pickup.lat - lat) > 0.0002)) return;
        applyPickup(
          { lat: lat, lng: lng, label: streetLine(data) },
          {
            lock: lock,
            fieldText: streetLine(data),
            city: cityLine(data.address, streetLine(data)),
            keepView: !!options.keepView,
            skipSuggest: !!options.skipSuggest,
          }
        );
        setStatus("");
      })
      .catch(function () {
        applyPickup(
          { lat: lat, lng: lng, label: "Current location" },
          {
            lock: lock,
            fieldText: "Current location",
            city: "Current location",
            keepView: !!options.keepView,
            skipSuggest: !!options.skipSuggest,
          }
        );
      });
  }

  function detectLocation() {
    var button = $("hireTaxiLocate");
    if (!navigator.geolocation) {
      setStatus("Location detection is unavailable. Enter a pickup address.");
      return;
    }
    if (button) button.setAttribute("aria-busy", "true");
    setStatus("Detecting your location…");
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        if (button) button.removeAttribute("aria-busy");
        var lat = pos.coords.latitude;
        var lng = pos.coords.longitude;
        applyPickup(
          { lat: lat, lng: lng, label: "Current location" },
          { lock: true, fieldText: "Current location", city: "Current location", skipSuggest: true }
        );
        reversePickup(lat, lng, true);
      },
      function () {
        if (button) button.removeAttribute("aria-busy");
        setStatus(
          pickup
            ? "Location access is off. Drag the blue pin, or enter a pickup address."
            : "Couldn’t detect your location. Enter a pickup address, or drag the pin."
        );
        if (!pickup) {
          var fallback = savedHome() || DEFAULT_CENTER;
          applyPickup(fallback, {
            fieldText: fallback.label || "",
            city: fallback.label || "New York, NY",
          });
        } else {
          refreshRides();
        }
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  }

  function hideResults(list) {
    if (!list) return;
    list.hidden = true;
    list.innerHTML = "";
    var inputId = list.id === "hireTaxiPickupResults" ? "hireTaxiPickup" : "hireTaxiDropoff";
    var input = $(inputId);
    if (input) input.setAttribute("aria-expanded", "false");
  }

  function showResults(list, input, items, onPick) {
    list.innerHTML = "";
    if (!items.length) {
      hideResults(list);
      return;
    }
    items.forEach(function (item) {
      var place = shortPlace(item);
      var li = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("role", "option");
      button.innerHTML =
        "<span>" +
        escapeHtml(place.primary) +
        "</span>" +
        (place.secondary ? "<small>" + escapeHtml(place.secondary) + "</small>" : "");
      button.addEventListener("click", function () {
        onPick(item, place);
        hideResults(list);
      });
      li.appendChild(button);
      list.appendChild(li);
    });
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function photonItem(feature) {
    var props = feature.properties || {};
    var coords = (feature.geometry && feature.geometry.coordinates) || [0, 0];
    var name = props.name || props.street || props.city || "Place";
    return {
      lat: String(coords[1]),
      lon: String(coords[0]),
      kind: props.osm_key || "",
      display_name: [name, props.street, props.city, props.state].filter(Boolean).join(", "),
      address: {
        city: props.city || props.state || "",
        state: props.state || "",
        road: props.street || "",
        amenity: props.name || "",
      },
      namedetails: { name: name },
    };
  }

  function searchPlaces(query) {
    var url = new URL("https://photon.komoot.io/api/");
    url.searchParams.set("q", query);
    url.searchParams.set("limit", "6");
    url.searchParams.set("lang", "en");
    if (pickup) {
      url.searchParams.set("lat", String(pickup.lat));
      url.searchParams.set("lon", String(pickup.lng));
    }
    return fetch(url.toString(), { headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("search");
        return res.json();
      })
      .then(function (data) {
        return (data.features || []).map(photonItem);
      })
      .catch(function () {
        var params = { q: query, format: "json", limit: "6", addressdetails: "1" };
        if (pickup) params.viewbox = viewboxAround(pickup.lat, pickup.lng, 20);
        return nominatim("/search", params);
      });
  }

  function bindPlaceField(inputId, listId, onPick) {
    var input = $(inputId);
    var list = $(listId);
    if (!input || !list) return;

    input.addEventListener("input", function () {
      var query = input.value.trim();
      window.clearTimeout(searchTimer);
      if (query.length < 2) {
        hideResults(list);
        return;
      }
      var token = ++searchToken;
      searchTimer = window.setTimeout(function () {
        searchPlaces(query)
          .then(function (items) {
            if (token !== searchToken) return;
            showResults(list, input, items || [], onPick);
          })
          .catch(function () {
            if (token === searchToken) hideResults(list);
          });
      }, 320);
    });

    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        hideResults(list);
        return;
      }
      if (e.key !== "Enter") return;
      e.preventDefault();
      var first = list.querySelector("button");
      if (first && !list.hidden) {
        first.click();
        return;
      }
      var query = input.value.trim();
      if (query.length < 2) return;
      searchPlaces(query)
        .then(function (items) {
          if (items && items[0]) onPick(items[0], shortPlace(items[0]));
          else setStatus("No matching place. Try a street or city.");
        })
        .catch(function () {
          setStatus("Place search is unavailable right now. Try again.");
        });
    });

    input.addEventListener("focus", function () {
      if (list.children.length) {
        list.hidden = false;
        input.setAttribute("aria-expanded", "true");
      }
    });
  }

  function pickPickup(item) {
    var lat = parseFloat(item.lat);
    var lng = parseFloat(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    var place = shortPlace(item);
    applyPickup(
      { lat: lat, lng: lng, label: place.primary },
      {
        lock: true,
        fieldText: place.secondary ? place.primary + ", " + place.secondary : place.primary,
        city: cityLine(item.address, place.secondary || place.primary),
      }
    );
    setStatus("");
  }

  function pickDropoff(item) {
    var lat = parseFloat(item.lat);
    var lng = parseFloat(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    var place = shortPlace(item);
    dropoff = { lat: lat, lng: lng, label: place.primary };
    var field = $("hireTaxiDropoff");
    if (field) {
      field.value = place.secondary ? place.primary + ", " + place.secondary : place.primary;
    }
    setStatus("");
    fetchRoute();
    refreshRides();
    if (map && pickup) {
      var bounds = L.latLngBounds([
        [pickup.lat, pickup.lng],
        [dropoff.lat, dropoff.lng],
      ]);
      map.fitBounds(bounds.pad(0.35), { animate: true, maxZoom: 15 });
    }
  }

  function tripKm() {
    if (pickup && dropoff) return Math.max(0.8, haversineKm(pickup, dropoff));
    return Math.max(2.4, radiusKm * 1.6);
  }

  function formatMoney(n) {
    return "$" + (Math.round(n * 100) / 100).toFixed(2);
  }

  function buildRideOptions() {
    var km = tripKm();
    var seed = Math.round(km * 100) + Math.round(radiusKm * 10);
    var rand = mulberry32(seed);
    return RIDE_TYPES.map(function (type, index) {
      var jitter = 0.85 + rand() * 0.3;
      var price = type.base + km * type.perKm * jitter;
      var eta = Math.max(2, Math.round(type.etaMin + rand() * 4 + index));
      return {
        id: type.id,
        name: type.name,
        comfort: type.comfort,
        seats: type.seats,
        price: Math.round(price * 100) / 100,
        etaMin: eta,
      };
    });
  }

  function refreshRides() {
    var wrap = $("hireTaxiRides");
    var list = $("hireTaxiRidesList");
    var lede = $("hireTaxiRidesLede");
    if (!wrap || !list) return;
    if (!pickup) {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    if (lede) {
      lede.textContent = dropoff
        ? "Prices for your trip. Pick a comfort level to continue."
        : "Add a dropoff for trip pricing, or pick a ride to browse drivers nearby.";
    }
    var options = buildRideOptions();
    list.innerHTML = "";
    options.forEach(function (ride) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "taxi-ride" + (selectedRideId === ride.id ? " is-selected" : "");
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", selectedRideId === ride.id ? "true" : "false");
      button.dataset.rideId = ride.id;
      button.innerHTML =
        '<span class="taxi-ride-icon" aria-hidden="true"><span class="taxi-car"></span></span>' +
        "<span><span class=\"taxi-ride-name\">" +
        escapeHtml(ride.name) +
        '</span><span class="taxi-ride-meta">' +
        escapeHtml(ride.comfort) +
        " · " +
        ride.seats +
        " seats</span></span>" +
        "<span><span class=\"taxi-ride-price\">" +
        formatMoney(ride.price) +
        '</span><span class="taxi-ride-eta">' +
        ride.etaMin +
        " min</span></span>";
      button.addEventListener("click", function () {
        selectRide(ride);
      });
      list.appendChild(button);
    });
  }

  function selectRide(ride) {
    selectedRideId = ride.id;
    selectedRide = ride;
    refreshRides();
    requestSelectedRide();
  }

  function syncWhenUI() {
    var schedule = $("hireTaxiSchedule");
    var when = $("hireTaxiWhen");
    if (when) whenMode = when.value === "later" ? "later" : "now";
    if (schedule) schedule.hidden = whenMode !== "later";
    if (whenMode === "later") {
      var date = $("hireTaxiDate");
      var clock = $("hireTaxiClock");
      var now = new Date();
      if (date && !date.value) {
        date.value = now.toISOString().slice(0, 10);
        date.min = date.value;
      }
      if (clock && !clock.value) {
        var mins = now.getMinutes() + 20;
        var hours = now.getHours() + Math.floor(mins / 60);
        mins = mins % 60;
        clock.value =
          String(hours % 24).padStart(2, "0") + ":" + String(mins).padStart(2, "0");
      }
    }
  }

  function scheduleLabel() {
    if (whenMode !== "later") return "Pickup now";
    var date = $("hireTaxiDate");
    var clock = $("hireTaxiClock");
    var parts = [];
    if (date && date.value) parts.push(date.value);
    if (clock && clock.value) parts.push(clock.value);
    return parts.length ? "Scheduled · " + parts.join(" ") : "Scheduled for later";
  }

  function requestSelectedRide() {
    if (!selectedRide) {
      setStatus("Choose a ride to continue.");
      return;
    }
    if (!pickup) {
      setStatus("Set a pickup location first.");
      return;
    }
    if (typeof window.StarlingHireTaxiAdvance === "function") {
      window.StarlingHireTaxiAdvance({
        ride: selectedRide,
        pickup: pickup,
        dropoff: dropoff,
        when: whenMode,
        scheduleLabel: scheduleLabel(),
        radiusKm: radiusKm,
      });
    }
  }

  function driverOffersForRide(ride) {
    if (!ride) return [];
    var seed = ride.id.length * 97 + Math.round((ride.price || 1) * 10);
    var rand = mulberry32(seed);
    var count = 4 + Math.floor(rand() * 3);
    var pool = DRIVER_POOL.slice().sort(function () {
      return rand() - 0.5;
    });
    return pool.slice(0, count).map(function (driver, index) {
      var eta = Math.max(2, ride.etaMin + Math.floor(rand() * 6) - 1);
      var priceJitter = 0.92 + rand() * 0.16;
      var price = Math.round(ride.price * priceJitter * 100) / 100;
      return {
        id: ride.id + "-" + driver.id,
        driver: driver,
        rideName: ride.name,
        etaMin: eta,
        price: price,
        message:
          index % 2 === 0
            ? "I can pick you up at the pin and take the fastest route."
            : "Car is nearby and ready when you are.",
        status: "pending",
      };
    });
  }

  function driverAvatarHtml(driver) {
    var name = driver && driver.name ? driver.name : "Driver";
    if (driver && driver.photo) {
      return (
        '<img class="hire-taxi-offer-avatar" src="' +
        escapeHtml(driver.photo) +
        '" alt="" width="52" height="52" />'
      );
    }
    return (
      '<div class="hire-taxi-offer-avatar hire-taxi-offer-avatar--fallback" aria-hidden="true">' +
      escapeHtml(name.charAt(0).toUpperCase()) +
      "</div>"
    );
  }

  function renderOffers(context) {
    offerContext = context || offerContext;
    var list = $("hireTaxiOffersList");
    var empty = $("hireTaxiOffersEmpty");
    var summary = $("hireTaxiOffersSummary");
    var lede = $("hireTaxiOffersLede");
    if (!list) return;
    var ride = (context && context.ride) || selectedRide;
    var offers = driverOffersForRide(ride);
    list.innerHTML = "";
    if (summary) {
      var bits = [];
      if (ride) bits.push("<strong>" + escapeHtml(ride.name) + "</strong>");
      bits.push(escapeHtml((context && context.scheduleLabel) || scheduleLabel()));
      if (context && context.pickup && context.pickup.label) {
        bits.push("From " + escapeHtml(context.pickup.label));
      }
      if (context && context.dropoff && context.dropoff.label) {
        bits.push("To " + escapeHtml(context.dropoff.label));
      }
      summary.innerHTML = bits.join(" · ");
    }
    if (lede && ride) {
      lede.textContent =
        "Offers from drivers for " + ride.name + ". Review profiles, ETA, and price.";
    }
    if (!offers.length) {
      if (empty) empty.hidden = false;
      return;
    }
    if (empty) empty.hidden = true;
    offers.forEach(function (offer) {
      var li = document.createElement("li");
      li.className =
        "hire-taxi-offer-card" + (acceptedOfferId === offer.id ? " is-accepted" : "");
      li.innerHTML =
        '<div class="hire-taxi-offer-pro">' +
        driverAvatarHtml(offer.driver) +
        '<div class="hire-taxi-offer-meta">' +
        '<div class="hire-taxi-offer-name-row">' +
        '<p class="hire-taxi-offer-name">' +
        escapeHtml(offer.driver.name) +
        "</p>" +
        '<p class="hire-taxi-offer-price">' +
        formatMoney(offer.price) +
        "</p>" +
        "</div>" +
        '<p class="hire-taxi-offer-title">' +
        escapeHtml(offer.driver.car) +
        " · " +
        escapeHtml(offer.rideName) +
        "</p>" +
        '<p class="hire-taxi-offer-rating">' +
        offer.driver.rating.toFixed(2) +
        " · " +
        offer.driver.trips +
        " trips</p>" +
        "</div></div>" +
        '<p class="hire-taxi-offer-title">' +
        escapeHtml(offer.message) +
        "</p>" +
        '<div class="hire-taxi-offer-foot">' +
        '<p class="hire-taxi-offer-time">Arrives in ' +
        offer.etaMin +
        " min</p>" +
        '<div class="hire-taxi-offer-actions">' +
        (acceptedOfferId === offer.id
          ? '<p class="hire-taxi-offer-status">Accepted</p>' +
            '<button type="button" class="btn btn-ghost" data-taxi-contract="' +
            escapeHtml(offer.id) +
            '">View contract</button>'
          : '<button type="button" class="btn btn-ghost" data-taxi-decline="' +
            escapeHtml(offer.id) +
            '">Decline</button>' +
            '<button type="button" class="btn btn-primary" data-taxi-accept="' +
            escapeHtml(offer.id) +
            '">Accept</button>') +
        "</div></div>";
      list.appendChild(li);
    });
    list.onclick = function (e) {
      var accept = e.target.closest("[data-taxi-accept]");
      var decline = e.target.closest("[data-taxi-decline]");
      var view = e.target.closest("[data-taxi-contract]");
      if (accept) {
        acceptedOfferId = accept.getAttribute("data-taxi-accept");
        var chosen = findOffer(acceptedOfferId, context);
        renderOffers(context);
        if (chosen) openContract(chosen, context);
        setStatus("Driver accepted. They are on the way.");
      } else if (view) {
        var again = findOffer(view.getAttribute("data-taxi-contract"), context);
        if (again) openContract(again, context);
      } else if (decline) {
        var declinedId = decline.getAttribute("data-taxi-decline");
        if (declinedId && declinedId === acceptedOfferId) {
          acceptedOfferId = null;
          closeContract();
        }
        var card = decline.closest(".hire-taxi-offer-card");
        if (card) card.remove();
        if (!list.children.length && empty) empty.hidden = false;
      }
    };
  }

  function findOffer(id, context) {
    var ride = (context && context.ride) || selectedRide;
    var offers = driverOffersForRide(ride);
    for (var i = 0; i < offers.length; i++) {
      if (offers[i].id === id) return offers[i];
    }
    return null;
  }

  function riderName() {
    var session = window.StarlingSession;
    var user = session && session.getUser && session.getUser();
    var name = user && user.name ? String(user.name).trim() : "";
    return name || "You";
  }

  function addonState(offerId) {
    if (!contractAddons[offerId]) {
      contractAddons[offerId] = { wait: 0, stops: [], leg: null, route: null };
    }
    return contractAddons[offerId];
  }

  function waitCharge(offer, minutes) {
    var perMin = Math.max(0.35, Math.round(offer.price * 0.04 * 100) / 100);
    return Math.round(perMin * minutes * 100) / 100;
  }

  function stopCharge(offer) {
    return Math.round(Math.max(3, offer.price * 0.22) * 100) / 100;
  }

  function legCharge(offer) {
    return Math.round(offer.price * 0.85 * 100) / 100;
  }

  function contractTotal(offer) {
    var add = addonState(offer.id);
    var total = offer.price;
    if (add.wait) total += waitCharge(offer, add.wait);
    total += add.stops.length * stopCharge(offer);
    if (add.leg) total += legCharge(offer);
    return Math.round(total * 100) / 100;
  }

  function placeLabel(place, fallback) {
    return (place && place.label) || fallback;
  }

  function moduleFacts(pairs) {
    return (
      '<dl class="taxi-contract-terms-grid">' +
      pairs
        .map(function (pair) {
          return (
            '<div class="taxi-contract-term"><dt>' +
            escapeHtml(pair[0]) +
            "</dt><dd>" +
            escapeHtml(pair[1]) +
            "</dd></div>"
          );
        })
        .join("") +
      "</dl>"
    );
  }

  function tripEndpoints() {
    return {
      from: (contractContext && contractContext.pickup) || pickup,
      to: (contractContext && contractContext.dropoff) || dropoff,
    };
  }

  function streetSummary(route) {
    var names = [];
    var seen = {};
    (route.legs || []).forEach(function (leg) {
      (leg.steps || []).forEach(function (step) {
        var name = String(step.name || "").trim();
        if (!name || seen[name]) return;
        seen[name] = true;
        names.push(name);
      });
    });
    return names.slice(0, 4).join(", ");
  }

  function clearAgreedRoute() {
    if (!contractMap) return;
    if (contractAgreedLine) {
      contractMap.removeLayer(contractAgreedLine);
      contractAgreedLine = null;
    }
    if (contractAgreedCasing) {
      contractMap.removeLayer(contractAgreedCasing);
      contractAgreedCasing = null;
    }
  }

  function drawAgreedRoute(coords) {
    if (!contractMap || !coords || coords.length < 2) {
      clearAgreedRoute();
      return;
    }
    clearAgreedRoute();
    contractAgreedCasing = L.polyline(coords, {
      color: "#fff",
      weight: 8,
      opacity: 0.95,
      interactive: false,
    }).addTo(contractMap);
    contractAgreedLine = L.polyline(coords, {
      color: "#111",
      weight: 4,
      opacity: 0.95,
      dashArray: "7 6",
      interactive: false,
    }).addTo(contractMap);
    var bounds = L.latLngBounds(coords);
    if (pickup) bounds.extend([pickup.lat, pickup.lng]);
    if (contractTrip && contractTrip.coords) {
      contractTrip.coords.forEach(function (pair) {
        bounds.extend(pair);
      });
    }
    contractMap.fitBounds(bounds.pad(0.16), { animate: false, maxZoom: 15, padding: [18, 18] });
  }

  function selectedRouteOption(route) {
    if (!route || !route.selected || !route.options) return null;
    for (var i = 0; i < route.options.length; i++) {
      if (route.options[i].id === route.selected) return route.options[i];
    }
    return null;
  }

  function syncAgreedRoute(route) {
    var chosen = selectedRouteOption(route);
    if (!chosen) {
      clearAgreedRoute();
      return;
    }
    drawAgreedRoute(chosen.coords);
  }

  function routeModuleHtml(route, dropoffLabel) {
    var body = "";
    if (!route.ready) {
      body =
        '<p class="taxi-contract-module-note">' +
        escapeHtml(route.note || "Finding routes from pickup to dropoff…") +
        "</p>";
    } else if (!route.options.length) {
      body =
        '<p class="taxi-contract-module-note">No street route was found. Set a pickup and dropoff, then try again.</p>';
    } else {
      body =
        '<div class="taxi-contract-routes" role="radiogroup" aria-label="Agreed route">' +
        route.options
          .map(function (option) {
            var selected = option.id === route.selected;
            return (
              '<label class="taxi-contract-route' +
              (selected ? " is-selected" : "") +
              '">' +
              '<input type="radio" name="taxi-agreed-route" data-route-choice value="' +
              escapeHtml(option.id) +
              '"' +
              (selected ? " checked" : "") +
              " />" +
              '<span class="taxi-contract-route-title">' +
              escapeHtml(option.title) +
              " · " +
              escapeHtml(option.minutes + " min · " + formatKm(option.km)) +
              "</span>" +
              (option.streets
                ? '<span class="taxi-contract-route-streets">' +
                  escapeHtml(option.streets) +
                  "</span>"
                : "") +
              "</label>"
            );
          })
          .join("") +
        "</div>" +
        '<p class="taxi-contract-module-note">The driver agrees to stay on the route you select' +
        (dropoffLabel && dropoffLabel !== "Not set"
          ? ", through to " + escapeHtml(dropoffLabel)
          : "") +
        ". It stays on the map until you arrive.</p>";
    }
    return (
      '<article class="taxi-contract-module">' +
      '<header class="taxi-contract-module-head">' +
      "<h4>Agreed route</h4>" +
      "<p>Included</p></header>" +
      body +
      '<button type="button" class="taxi-contract-module-remove" data-contract-remove="route">Remove</button>' +
      "</article>"
    );
  }

  function applyRouteOptions(offerId, options, note) {
    var add = addonState(offerId);
    if (!add.route) return;
    add.route.ready = true;
    add.route.note = note || "";
    add.route.options = options;
    if (!add.route.selected && options.length) add.route.selected = options[0].id;
    if (contractOffer && contractOffer.id === offerId) {
      renderContractTerms(contractOffer, contractContext);
      syncAgreedRoute(add.route);
    }
  }

  function openRouteChoices(offer) {
    var add = addonState(offer.id);
    if (add.route) return;
    var ends = tripEndpoints();
    if (!ends.from || !ends.to) {
      add.route = {
        ready: true,
        note: "Set a pickup and a dropoff before choosing the route.",
        options: [],
        selected: null,
      };
      renderContractTerms(offer, contractContext);
      return;
    }
    add.route = { ready: false, note: "", options: [], selected: null };
    renderContractTerms(offer, contractContext);
    var token = ++routeFetchToken;
    var url =
      OSRM +
      ends.from.lng +
      "," +
      ends.from.lat +
      ";" +
      ends.to.lng +
      "," +
      ends.to.lat +
      "?overview=full&geometries=geojson&alternatives=2&steps=true";
    fetch(url, { headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("route");
        return res.json();
      })
      .then(function (data) {
        if (token !== routeFetchToken) return;
        var titles = ["Fastest", "Main alternate", "Other streets"];
        var options = ((data && data.routes) || [])
          .map(function (route, index) {
            var line = route.geometry;
            if (!line || !line.coordinates || line.coordinates.length < 2) return null;
            return {
              id: "route-" + index,
              title: titles[index] || "Route " + (index + 1),
              minutes: Math.max(1, Math.round((route.duration || 0) / 60)),
              km: (route.distance || 0) / 1000,
              streets: streetSummary(route),
              coords: line.coordinates.map(function (pair) {
                return [pair[1], pair[0]];
              }),
            };
          })
          .filter(Boolean);
        applyRouteOptions(offer.id, options, "");
      })
      .catch(function () {
        if (token !== routeFetchToken) return;
        applyRouteOptions(
          offer.id,
          [],
          "The street route could not be loaded. Try again in a moment."
        );
      });
  }

  function renderContractTerms(offer, context) {
    contractOffer = offer;
    contractContext = context || contractContext;
    var pickupLabel = placeLabel(
      (context && context.pickup) || pickup,
      "Your location"
    );
    var dropoffLabel = placeLabel(
      (context && context.dropoff) || dropoff,
      "Not set"
    );
    var when = (context && context.scheduleLabel) || scheduleLabel();
    var add = addonState(offer.id);
    var modules = $("hireTaxiContractModules");
    var clause = $("hireTaxiContractTermsClause");
    var totalEl = $("hireTaxiContractTotal");
    var waitSelect = $("hireTaxiContractWait");
    var html =
      '<article class="taxi-contract-module taxi-contract-module--base">' +
      '<header class="taxi-contract-module-head">' +
      "<h4>Basic dropoff</h4>" +
      "<p>" +
      escapeHtml(formatMoney(offer.price)) +
      "</p></header>" +
      '<p class="taxi-contract-module-note">This agreement is for ' +
      (/^[aeiou]/i.test(offer.rideName) ? "an " : "a ") +
      escapeHtml(offer.rideName) +
      " ride.</p>" +
      moduleFacts([
        ["Driver", offer.driver.name],
        ["Vehicle", offer.driver.car],
        ["When", when],
        ["Fare", formatMoney(offer.price)],
        ["Pickup", pickupLabel],
        ["Dropoff", dropoffLabel],
      ]) +
      "</article>";
    if (add.wait) {
      html +=
        '<article class="taxi-contract-module">' +
        '<header class="taxi-contract-module-head">' +
        "<h4>" +
        add.wait +
        " minute wait</h4>" +
        "<p>" +
        escapeHtml(formatMoney(waitCharge(offer, add.wait))) +
        "</p></header>" +
        '<p class="taxi-contract-module-note">The driver waits at the stop. This charge is added to the fare.</p>' +
        '<button type="button" class="taxi-contract-module-remove" data-contract-remove="wait">Remove</button>' +
        "</article>";
    }
    add.stops.forEach(function (stop, index) {
      html +=
        '<article class="taxi-contract-module">' +
        '<header class="taxi-contract-module-head">' +
        "<h4>Extra stop</h4>" +
        "<p>" +
        escapeHtml(formatMoney(stopCharge(offer))) +
        "</p></header>" +
        '<label class="taxi-contract-module-field">' +
        "<span>Additional stop</span>" +
        '<input type="text" data-addon-field="stop" data-stop-id="' +
        escapeHtml(stop.id) +
        '" value="' +
        escapeHtml(stop.place) +
        '" placeholder="Where should the driver stop?" maxlength="160" />' +
        "</label>" +
        '<button type="button" class="taxi-contract-module-remove" data-contract-remove="stop" data-stop-id="' +
        escapeHtml(stop.id) +
        '">Remove</button>' +
        "</article>";
      void index;
    });
    if (add.leg) {
      html +=
        '<article class="taxi-contract-module">' +
        '<header class="taxi-contract-module-head">' +
        "<h4>Second leg</h4>" +
        "<p>" +
        escapeHtml(formatMoney(legCharge(offer))) +
        "</p></header>" +
        moduleFacts([["From", dropoffLabel === "Not set" ? "End of first leg" : dropoffLabel]]) +
        '<label class="taxi-contract-module-field">' +
        "<span>To</span>" +
        '<input type="text" data-addon-field="leg" value="' +
        escapeHtml(add.leg.to) +
        '" placeholder="Second destination" maxlength="160" />' +
        "</label>" +
        '<button type="button" class="taxi-contract-module-remove" data-contract-remove="leg">Remove</button>' +
        "</article>";
    }
    if (add.route) {
      html += routeModuleHtml(add.route, dropoffLabel);
    }
    if (modules) modules.innerHTML = html;
    if (clause) {
      clause.textContent = add.route && add.route.selected
        ? "The driver agrees to follow the route you choose, from pickup to dropoff. That path stays on the map for the whole trip. Added waits, stops, and legs are part of this fare. Either party may cancel before the driver arrives at the pickup."
        : "The driver will travel to the pickup shown on the map. Added waits, stops, and legs are part of this fare. Either party may cancel before the driver arrives at the pickup.";
    }
    if (totalEl) totalEl.textContent = "Total " + formatMoney(contractTotal(offer));
    if (waitSelect) {
      var chosen = String(add.wait || "");
      waitSelect.innerHTML =
        '<option value="">Add wait</option>' +
        [10, 15, 20]
          .map(function (mins) {
            return (
              '<option value="' +
              mins +
              '"' +
              (chosen === String(mins) ? " selected" : "") +
              ">" +
              mins +
              " min · " +
              formatMoney(waitCharge(offer, mins)) +
              "</option>"
            );
          })
          .join("");
    }
    var summary = $("hireTaxiContractSummary");
    if (summary) {
      summary.textContent =
        offer.rideName +
        " · " +
        formatMoney(contractTotal(offer)) +
        " · " +
        when;
    }
    syncAgreedRoute(add);
  }

  function syncTaxiArbitrationMode() {
    var slider = $("hireTaxiContractArbSlider");
    if (!slider) return;
    var level = Math.max(0, Math.min(100, parseInt(slider.value, 10) || 0));
    var auto = level > 0;
    slider.setAttribute("aria-valuenow", String(level));
    var manualLabel = $("hireTaxiContractArbManualLabel");
    var autoLabel = $("hireTaxiContractArbAutoLabel");
    if (manualLabel) manualLabel.classList.toggle("is-active", !auto);
    if (autoLabel) autoLabel.classList.toggle("is-active", auto);
    var hint = $("hireTaxiContractArbHint");
    if (hint) {
      hint.textContent = auto
        ? "An arbitrator matching this agreement’s expertise will be assigned privately."
        : "Select trusted arbitration teams below.";
    }
    var expertise = $("hireTaxiContractArbExpertise");
    if (expertise) expertise.hidden = !auto;
    var parties = $("hireTaxiContractArbParties");
    if (parties) parties.hidden = auto;
  }

  function taxiArbitrationGroups() {
    var data = window.StarlingArbitrationTeams;
    if (!data || !data.teams) return [];
    return data.teams.filter(function (team) {
      if (data.teamHasCategory) return data.teamHasCategory(team, "transport");
      return (team.categories || []).indexOf("transport") !== -1;
    });
  }

  function renderTaxiArbitrationGroups() {
    var groups = taxiArbitrationGroups();
    [
      ["hireTaxiContractArbPartyA", "a"],
      ["hireTaxiContractArbPartyB", "b"],
    ].forEach(function (pair) {
      var container = $(pair[0]);
      if (!container || container.dataset.ready === "1") return;
      container.innerHTML = groups
        .map(function (team) {
          var rating =
            typeof team.rating === "number" ? team.rating.toFixed(1) + " ★" : "";
          return (
            '<label class="taxi-contract-arb-option">' +
            '<input type="checkbox" class="taxi-contract-arb-checkbox" data-party="' +
            pair[1] +
            '" value="' +
            escapeHtml(team.id) +
            '" />' +
            '<span class="taxi-contract-arb-option-name">' +
            escapeHtml(team.name) +
            "</span>" +
            (rating
              ? '<span class="taxi-contract-arb-option-rating">' +
                escapeHtml(rating) +
                "</span>"
              : "") +
            "</label>"
          );
        })
        .join("");
      container.dataset.ready = "1";
    });
  }

  function fillContract(offer, context) {
    var rider = riderName();
    var title = $("hireTaxiContractDocTitle");
    var summary = $("hireTaxiContractSummary");
    var sigAName = $("hireTaxiContractSigAName");
    var sigBName = $("hireTaxiContractSigBName");
    var sigB = $("hireTaxiContractSignB");
    var sigA = $("hireTaxiContractSignA");
    var placeholder = $("hireTaxiContractSignAPlaceholder");
    var signBtn = $("hireTaxiContractSign");
    if (!contractAcceptedAt[offer.id]) contractAcceptedAt[offer.id] = new Date();
    renderContractStamp(
      $("hireTaxiContractAcceptedStamp"),
      "Accepted",
      contractAcceptedAt[offer.id]
    );
    renderContractStamp(
      $("hireTaxiContractSignedStamp"),
      "Signed",
      contractSignedAt[offer.id] || null
    );
    var driverPhoto = $("hireTaxiContractDriverPhoto");
    if (driverPhoto) {
      if (offer.driver && offer.driver.photo) {
        driverPhoto.src = offer.driver.photo;
        driverPhoto.hidden = false;
      } else {
        driverPhoto.removeAttribute("src");
        driverPhoto.hidden = true;
      }
    }
    if (title) title.textContent = "Ride with " + offer.driver.name;
    if (summary) {
      summary.textContent =
        offer.rideName +
        " · " +
        formatMoney(offer.price) +
        " · " +
        ((context && context.scheduleLabel) || scheduleLabel());
    }
    renderContractTerms(offer, context);
    if (sigAName) sigAName.textContent = rider;
    if (sigBName) sigBName.textContent = offer.driver.name;
    if (sigB) sigB.textContent = offer.driver.name;
    var alreadySigned = !!contractSignedAt[offer.id];
    if (sigA) {
      sigA.hidden = !alreadySigned;
      sigA.textContent = alreadySigned ? rider : "";
    }
    if (placeholder) placeholder.hidden = alreadySigned;
    if (signBtn) {
      signBtn.disabled = alreadySigned;
      signBtn.textContent = alreadySigned ? "Signed" : "Sign now";
    }
  }

  function formatStamp(date) {
    return {
      date: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      }),
    };
  }

  function renderContractStamp(el, label, date) {
    if (!el) return;
    if (!date) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    var parts = formatStamp(date);
    el.hidden = false;
    el.innerHTML =
      '<span class="taxi-contract-stamp-label">' +
      escapeHtml(label) +
      "</span>" +
      '<span class="taxi-contract-stamp-date">' +
      escapeHtml(parts.date) +
      "</span>" +
      '<span class="taxi-contract-stamp-time">' +
      escapeHtml(parts.time) +
      "</span>";
  }

  function signContract() {
    var script = $("hireTaxiContractSignA");
    var placeholder = $("hireTaxiContractSignAPlaceholder");
    var btn = $("hireTaxiContractSign");
    var name = riderName();
    if (script) {
      script.hidden = false;
      script.textContent = name;
    }
    if (placeholder) placeholder.hidden = true;
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Signed";
    }
    if (acceptedOfferId) {
      contractSignedAt[acceptedOfferId] = contractSignedAt[acceptedOfferId] || new Date();
      renderContractStamp(
        $("hireTaxiContractSignedStamp"),
        "Signed",
        contractSignedAt[acceptedOfferId]
      );
    }
  }

  function hashSeed(str) {
    var seed = 0;
    var text = String(str || "");
    for (var i = 0; i < text.length; i++) seed = (seed * 33 + text.charCodeAt(i)) >>> 0;
    return seed;
  }

  function driverOrigin(offer) {
    var center = pickup || DEFAULT_CENTER;
    var rand = mulberry32(hashSeed(offer.id));
    var km = Math.max(0.7, ((offer.etaMin || 4) / 60) * (22 + rand() * 12));
    var angle = rand() * Math.PI * 2;
    var seeded = offsetKm(center.lat, center.lng, km, angle);
    var best = null;
    var bestDelta = Infinity;
    cars.forEach(function (car) {
      var delta = haversineKm(seeded, car);
      if (delta < bestDelta) {
        bestDelta = delta;
        best = car;
      }
    });
    if (best && bestDelta < 1.2) return { lat: best.lat, lng: best.lng };
    return seeded;
  }

  function routeMetrics(coords) {
    var cum = [0];
    var total = 0;
    for (var i = 1; i < coords.length; i++) {
      total += haversineKm(
        { lat: coords[i - 1][0], lng: coords[i - 1][1] },
        { lat: coords[i][0], lng: coords[i][1] }
      );
      cum.push(total);
    }
    return { cum: cum, total: Math.max(total, 0.05) };
  }

  function pointAlong(coords, cum, km) {
    if (!coords.length) return null;
    if (km <= 0) {
      return {
        lat: coords[0][0],
        lng: coords[0][1],
        heading: coords.length > 1 ? bearingBetween(
          { lat: coords[0][0], lng: coords[0][1] },
          { lat: coords[1][0], lng: coords[1][1] }
        ) : 0,
      };
    }
    var last = cum.length - 1;
    if (km >= cum[last]) {
      var prev = Math.max(0, last - 1);
      return {
        lat: coords[last][0],
        lng: coords[last][1],
        heading: bearingBetween(
          { lat: coords[prev][0], lng: coords[prev][1] },
          { lat: coords[last][0], lng: coords[last][1] }
        ),
      };
    }
    for (var i = 1; i < cum.length; i++) {
      if (km <= cum[i]) {
        var span = cum[i] - cum[i - 1] || 1e-6;
        var t = (km - cum[i - 1]) / span;
        return {
          lat: coords[i - 1][0] + (coords[i][0] - coords[i - 1][0]) * t,
          lng: coords[i - 1][1] + (coords[i][1] - coords[i - 1][1]) * t,
          heading: bearingBetween(
            { lat: coords[i - 1][0], lng: coords[i - 1][1] },
            { lat: coords[i][0], lng: coords[i][1] }
          ),
        };
      }
    }
    return { lat: coords[0][0], lng: coords[0][1], heading: 0 };
  }

  function formatArrive(seconds, kmLeft) {
    if (seconds <= 5 || kmLeft < 0.04) return "Your driver has arrived";
    var mins = Math.max(1, Math.round(seconds / 60));
    var dist = kmLeft < 0.1 ? "nearby" : formatKm(kmLeft) + " away";
    if (seconds < 50) return "Arrives in less than a minute · " + dist;
    return "Arrives in " + mins + " min · " + dist;
  }

  function setEta(text) {
    var eta = $("hireTaxiContractEta");
    if (eta) eta.textContent = text;
  }

  function stopApproach() {
    if (contractTimer) window.clearInterval(contractTimer);
    contractTimer = 0;
  }

  function clearContractRoute() {
    if (!contractMap) return;
    if (contractRouteLine) {
      contractMap.removeLayer(contractRouteLine);
      contractRouteLine = null;
    }
    if (contractRouteCasing) {
      contractMap.removeLayer(contractRouteCasing);
      contractRouteCasing = null;
    }
  }

  function drawContractRoute(coords) {
    if (!contractMap) return;
    clearContractRoute();
    contractRouteCasing = L.polyline(coords, {
      color: "#fff",
      weight: 7,
      opacity: 0.95,
      interactive: false,
    }).addTo(contractMap);
    contractRouteLine = L.polyline(coords, {
      color: "#111",
      weight: 3.5,
      opacity: 0.92,
      interactive: false,
    }).addTo(contractMap);
    if (pickup) {
      if (!contractYouMarker) {
        contractYouMarker = L.marker([pickup.lat, pickup.lng], {
          icon: youIcon(),
          interactive: false,
          keyboard: false,
          title: "Your pickup",
          zIndexOffset: 400,
        }).addTo(contractMap);
      } else {
        contractYouMarker.setLatLng([pickup.lat, pickup.lng]);
      }
    }
  }

  function placeDriver(point) {
    if (!contractMap || !point) return;
    var deg = Math.round((point.heading * 180) / Math.PI);
    if (!contractDriverMarker) {
      contractDriverMarker = L.marker([point.lat, point.lng], {
        icon: carIcon(),
        interactive: false,
        keyboard: false,
        title: "Your driver",
        zIndexOffset: 700,
      }).addTo(contractMap);
    } else {
      contractDriverMarker.setLatLng([point.lat, point.lng]);
    }
    var el = contractDriverMarker.getElement();
    if (el) {
      var spin = el.querySelector(".taxi-car");
      if (spin) spin.style.transform = "rotate(" + deg + "deg)";
    }
  }

  function paintApproach(progress) {
    if (!contractTrip) return;
    var t = Math.max(0, Math.min(1, progress));
    var km = contractTrip.totalKm * t;
    var point = pointAlong(contractTrip.coords, contractTrip.cum, km);
    placeDriver(point);
    var remainKm = Math.max(0, contractTrip.totalKm - km);
    var remainSec = contractTrip.duration * (1 - t);
    setEta(formatArrive(remainSec, remainKm));
  }

  function startApproach(coords, durationSec) {
    stopApproach();
    var metrics = routeMetrics(coords);
    var duration = durationSec;
    if (!duration || duration < 15) duration = Math.max(45, (metrics.total / 25) * 3600);
    contractTrip = {
      coords: coords,
      cum: metrics.cum,
      totalKm: metrics.total,
      duration: duration,
    };
    drawContractRoute(coords);
    contractMap.invalidateSize();
    paintApproach(0);
    if (coords.length) {
      var bounds = L.latLngBounds(coords);
      if (pickup) bounds.extend([pickup.lat, pickup.lng]);
      contractMap.fitBounds(bounds.pad(0.18), { animate: false, maxZoom: 16, padding: [18, 18] });
    }
    if (contractOffer) syncAgreedRoute(addonState(contractOffer.id).route);
    var started = window.performance.now();
    contractTimer = window.setInterval(function () {
      if (!contractActive || !contractTrip) return;
      var elapsed = (window.performance.now() - started) / 1000;
      var progress = Math.min(1, elapsed / contractTrip.duration);
      paintApproach(progress);
      if (progress >= 1) stopApproach();
    }, 200);
  }

  function ensureContractMap() {
    var el = $("hireTaxiContractMap");
    if (!el || !window.L) return;
    if (contractMap) {
      window.setTimeout(function () {
        contractMap.invalidateSize();
      }, 40);
      return;
    }
    contractMap = L.map(el, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: false,
    });
    L.control.zoom({ position: "topright" }).addTo(contractMap);
    var esriAttr = "Tiles &copy; Esri";
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      { attribution: esriAttr, maxZoom: 16 }
    ).addTo(contractMap);
    var start = pickup || DEFAULT_CENTER;
    contractMap.setView([start.lat, start.lng], 14);
    window.setTimeout(function () {
      if (contractMap) contractMap.invalidateSize();
    }, 80);
  }

  function loadApproach(offer) {
    if (!pickup || !contractMap) {
      setEta("Set a pickup to see the route.");
      return;
    }
    var origin = driverOrigin(offer);
    var token = ++contractFetchToken;
    setEta(offer.driver.name.split(" ")[0] + " is on the way…");
    var straight = [
      [origin.lat, origin.lng],
      [pickup.lat, pickup.lng],
    ];
    var url =
      OSRM +
      origin.lng +
      "," +
      origin.lat +
      ";" +
      pickup.lng +
      "," +
      pickup.lat +
      "?overview=full&geometries=geojson";
    fetch(url, { headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("route");
        return res.json();
      })
      .then(function (data) {
        if (token !== contractFetchToken || !contractActive) return;
        var route = data && data.routes && data.routes[0];
        var line = route && route.geometry;
        if (!line || !line.coordinates || line.coordinates.length < 2) throw new Error("route");
        startApproach(
          line.coordinates.map(function (pair) {
            return [pair[1], pair[0]];
          }),
          route.duration
        );
      })
      .catch(function () {
        if (token !== contractFetchToken || !contractActive) return;
        startApproach(straight, null);
      });
  }

  function closeContract() {
    contractActive = false;
    contractFetchToken += 1;
    stopApproach();
    contractTrip = null;
    var section = $("hireTaxiContract");
    if (section) section.hidden = true;
  }

  function openContract(offer, context) {
    if (!offer) return;
    offerContext = context || offerContext;
    contractActive = true;
    fillContract(offer, offerContext || {});
    var section = $("hireTaxiContract");
    if (section) section.hidden = false;
    ensureContractMap();
    window.setTimeout(function () {
      if (contractMap) contractMap.invalidateSize();
      loadApproach(offer);
    }, 60);
    if (section && section.scrollIntoView) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setOffersActive(on, context) {
    on = !!on;
    var offers = $("hireTaxiOffers");
    var form = $("hireJobForm");
    var rideId = context && context.ride ? context.ride.id : selectedRideId;
    var wasActive = offersActive;
    var same =
      on &&
      wasActive &&
      rideId &&
      offersRideId === rideId &&
      offers &&
      !offers.hidden;
    offersActive = on;
    if (offers) offers.hidden = !on;
    if (form) form.hidden = active || on;
    if (!on) {
      offersRideId = null;
      acceptedOfferId = null;
      closeContract();
    }
    if (!on || same) return;
    offersRideId = rideId;
    acceptedOfferId = null;
    closeContract();
    if (context && context.ride) {
      selectedRide = context.ride;
      selectedRideId = context.ride.id;
    }
    renderOffers(
      context || {
        ride: selectedRide,
        scheduleLabel: scheduleLabel(),
        pickup: pickup,
        dropoff: dropoff,
      }
    );
    if (!wasActive && offers && offers.scrollIntoView) {
      offers.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setRadius(km) {
    radiusKm = Math.min(8, Math.max(0.5, km));
    var label = $("hireTaxiRadiusLabel");
    var slider = $("hireTaxiRadius");
    if (label) label.textContent = formatKm(radiusKm);
    if (slider) {
      slider.value = String(radiusKm);
      slider.setAttribute("aria-valuenow", String(radiusKm));
    }
    drawCircle();
    paintFleet();
  }

  function ensureMap() {
    var el = $("hireTaxiMap");
    if (!el || !window.L) return;
    if (map) {
      window.setTimeout(function () {
        map.invalidateSize();
        fitRadius();
      }, 60);
      return;
    }
    map = L.map(el, {
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: true,
    });
    L.control.zoom({ position: "topright" }).addTo(map);
    var esriAttr = "Tiles &copy; Esri";
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      { attribution: esriAttr, maxZoom: 16 }
    ).addTo(map);
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
      { attribution: esriAttr, maxZoom: 16 }
    ).addTo(map);
    carLayer = L.layerGroup().addTo(map);
    var home = homePlace();
    var start = { lat: home.lat, lng: home.lng, label: home.label };
    map.setView([start.lat, start.lng], 14);
    applyPickup(start, {
      lock: true,
      fieldText: start.label,
      city: "New York, New York",
      skipSuggest: true,
    });
    window.setTimeout(function () {
      map.invalidateSize();
      fitRadius();
      refreshRides();
    }, 80);
  }

  function bindOnce() {
    if (bindOnce.done) return;
    bindOnce.done = true;
    bindPlaceField("hireTaxiPickup", "hireTaxiPickupResults", function (item) {
      pickPickup(item);
    });
    bindPlaceField("hireTaxiDropoff", "hireTaxiDropoffResults", function (item) {
      pickDropoff(item);
    });
    var locate = $("hireTaxiLocate");
    if (locate) {
      locate.addEventListener("click", function () {
        pickupLocked = false;
        detectLocation();
      });
    }
    var places = $("hireTaxiPlaces");
    if (places) {
      places.addEventListener("click", function (e) {
        if (e.target.closest("#hireTaxiSaveHome")) {
          saveHomeFromPickup();
          return;
        }
        var btn = e.target.closest("[data-taxi-place]");
        if (!btn) return;
        goToPlace(btn.getAttribute("data-taxi-place"));
      });
    }
    var slider = $("hireTaxiRadius");
    if (slider) {
      slider.addEventListener("input", function () {
        setRadius(parseFloat(slider.value));
        fitRadius();
        refreshRides();
      });
    }
    var when = $("hireTaxiWhen");
    if (when) {
      when.addEventListener("change", syncWhenUI);
    }
    var back = $("hireTaxiOffersBack");
    if (back) {
      back.addEventListener("click", function () {
        if (typeof window.StarlingHireTaxiBack === "function") {
          window.StarlingHireTaxiBack();
        }
      });
    }
    var contractBack = $("hireTaxiContractBack");
    if (contractBack) {
      contractBack.addEventListener("click", function () {
        var offers = $("hireTaxiOffers");
        closeContract();
        if (offers && offers.scrollIntoView) {
          offers.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }
    var sign = $("hireTaxiContractSign");
    if (sign) sign.addEventListener("click", signContract);
    var arbSlider = $("hireTaxiContractArbSlider");
    if (arbSlider) {
      arbSlider.addEventListener("input", syncTaxiArbitrationMode);
      renderTaxiArbitrationGroups();
      syncTaxiArbitrationMode();
    }
    var waitSelect = $("hireTaxiContractWait");
    if (waitSelect) {
      waitSelect.addEventListener("change", function () {
        if (!contractOffer) return;
        addonState(contractOffer.id).wait = parseInt(waitSelect.value, 10) || 0;
        renderContractTerms(contractOffer, contractContext);
      });
    }
    var addBar = $("hireTaxiContractAdd");
    if (addBar) {
      addBar.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-contract-add]");
        if (!btn || !contractOffer) return;
        var add = addonState(contractOffer.id);
        var kind = btn.getAttribute("data-contract-add");
        if (kind === "leg") {
          if (!add.leg) add.leg = { to: "" };
        } else if (kind === "route") {
          openRouteChoices(contractOffer);
        } else {
          add.stops.push({ id: "stop-" + Date.now(), place: "" });
        }
        renderContractTerms(contractOffer, contractContext);
      });
    }
    var modules = $("hireTaxiContractModules");
    if (modules) {
      modules.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-contract-remove]");
        if (!btn || !contractOffer) return;
        var add = addonState(contractOffer.id);
        var kind = btn.getAttribute("data-contract-remove");
        if (kind === "wait") add.wait = 0;
        else if (kind === "leg") add.leg = null;
        else if (kind === "route") {
          routeFetchToken += 1;
          add.route = null;
          clearAgreedRoute();
        } else {
          var stopId = btn.getAttribute("data-stop-id");
          add.stops = add.stops.filter(function (stop) {
            return stop.id !== stopId;
          });
        }
        renderContractTerms(contractOffer, contractContext);
      });
      modules.addEventListener("change", function (e) {
        var choice = e.target.closest("[data-route-choice]");
        if (!choice || !contractOffer) return;
        var add = addonState(contractOffer.id);
        if (!add.route) return;
        add.route.selected = choice.value;
        renderContractTerms(contractOffer, contractContext);
      });
      modules.addEventListener("input", function (e) {
        var input = e.target.closest("[data-addon-field]");
        if (!input || !contractOffer) return;
        var add = addonState(contractOffer.id);
        if (input.getAttribute("data-addon-field") === "leg" && add.leg) {
          add.leg.to = input.value;
          return;
        }
        var stopId = input.getAttribute("data-stop-id");
        add.stops.forEach(function (stop) {
          if (stop.id === stopId) stop.place = input.value;
        });
      });
    }
    syncWhenUI();
    document.addEventListener("click", function (e) {
      ["hireTaxiPickupResults", "hireTaxiDropoffResults"].forEach(function (id) {
        var list = $(id);
        var input = $(id === "hireTaxiPickupResults" ? "hireTaxiPickup" : "hireTaxiDropoff");
        if (!list || list.hidden) return;
        if (e.target === input || list.contains(e.target)) return;
        hideResults(list);
      });
    });
    window.addEventListener("resize", function () {
      if (active && map) map.invalidateSize();
      if (contractActive && contractMap) contractMap.invalidateSize();
    });
  }

  function scrollIntoView() {
    var step = $("hireTaxiStep");
    if (step && step.scrollIntoView) {
      step.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setActive(on) {
    on = !!on;
    var panel = $("hireTaxiStep");
    var form = $("hireJobForm");
    if (!panel) return;
    bindOnce();
    if (on === active) {
      if (on && map) {
        window.setTimeout(function () {
          map.invalidateSize();
        }, 40);
      }
      return;
    }
    active = on;
    panel.hidden = !on;
    if (form) form.hidden = on || offersActive;
    if (!on) {
      stopMotion();
      setOffersActive(false);
      return;
    }
    ensureMap();
    setRadius(radiusKm);
    syncWhenUI();
    refreshRides();
    startMotion();
    if (!offersActive) scrollIntoView();
  }

  window.StarlingHireTaxi = {
    setActive: setActive,
    setOffersActive: setOffersActive,
  };
})();
