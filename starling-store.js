(function () {
  var API_KV = "/api/kv";
  var API_HEALTH = "/api/health";
  var API_SEED = "/data/starling-browser-seed.json";
  var nativeGet = Storage.prototype.getItem;
  var nativeSet = Storage.prototype.setItem;
  var nativeRemove = Storage.prototype.removeItem;
  var nativeClear = Storage.prototype.clear;
  var nativeKey = Storage.prototype.key;
  var nativeLength = Object.getOwnPropertyDescriptor(Storage.prototype, "length");

  var memory = Object.create(null);
  var persisted = false;
  var upsertQueue = Object.create(null);
  var deleteQueue = [];
  var flushTimer = null;
  var flushing = false;

  function isLocal(store) {
    return store === window.localStorage;
  }

  function keysOf(map) {
    var keys = [];
    for (var key in map) {
      if (Object.prototype.hasOwnProperty.call(map, key)) keys.push(key);
    }
    return keys;
  }

  function request(method, url, body, sync) {
    var xhr = new XMLHttpRequest();
    xhr.open(method, url, !sync);
    if (body != null) {
      xhr.setRequestHeader("Content-Type", "application/json");
    }
    xhr.send(body == null ? null : body);
    return xhr;
  }

  function parseItems(text) {
    var data = JSON.parse(text);
    if (!data || typeof data !== "object") return null;
    return data.items && typeof data.items === "object" ? data.items : {};
  }

  function applyItems(items) {
    var dbKeys = keysOf(items);
    memory = Object.create(null);
    for (var k = 0; k < dbKeys.length; k++) {
      var key = dbKeys[k];
      var value = items[key];
      if (value == null) value = "";
      memory[key] = String(value);
      try {
        nativeSet.call(localStorage, key, memory[key]);
      } catch (quotaErr) {
        /* SQLite still holds the value */
      }
    }
  }

  function hydrateFromSeedFile() {
    try {
      var seed = request("GET", API_SEED, null, true);
      if (seed.status < 200 || seed.status >= 300) return false;
      var items = parseItems(seed.responseText);
      if (!items) return false;
      applyItems(items);
      return keysOf(items).length > 0;
    } catch (err) {
      return false;
    }
  }

  function mergeMissingSeedKeys() {
    try {
      var seed = request("GET", API_SEED, null, true);
      if (seed.status < 200 || seed.status >= 300) return;
      var items = parseItems(seed.responseText);
      if (!items) return;
      var added = {};
      var seedKeys = keysOf(items);
      for (var i = 0; i < seedKeys.length; i++) {
        var key = seedKeys[i];
        if (Object.prototype.hasOwnProperty.call(memory, key)) continue;
        var value = items[key] == null ? "" : String(items[key]);
        added[key] = value;
        memory[key] = value;
        try {
          nativeSet.call(localStorage, key, value);
        } catch (quotaErr) {
          /* SQLite still holds the value after POST */
        }
      }
      if (keysOf(added).length) {
        request("POST", API_KV, JSON.stringify({ items: added }), true);
      }
    } catch (err) {
      /* seed file is optional */
    }
  }

  function hydrateFromDb() {
    var health;
    try {
      health = request("GET", API_HEALTH, null, true);
      if (health.status < 200 || health.status >= 300) {
        return hydrateFromSeedFile();
      }
      JSON.parse(health.responseText);
    } catch (err) {
      return hydrateFromSeedFile();
    }

    var kv;
    try {
      kv = request("GET", API_KV, null, true);
      if (kv.status < 200 || kv.status >= 300) return hydrateFromSeedFile();
      var items = parseItems(kv.responseText);
      if (!items) return hydrateFromSeedFile();

      var dbKeys = keysOf(items);
      if (!dbKeys.length) {
        if (hydrateFromSeedFile()) {
          var seeded = {};
          var seedKeys = keysOf(memory);
          for (var s = 0; s < seedKeys.length; s++) {
            seeded[seedKeys[s]] = memory[seedKeys[s]];
          }
          request("POST", API_KV, JSON.stringify({ items: seeded }), true);
          return true;
        }
        var imported = Object.create(null);
        var i;
        for (i = 0; i < nativeLength.get.call(localStorage); i++) {
          var existingKey = nativeKey.call(localStorage, i);
          if (!existingKey) continue;
          imported[existingKey] = nativeGet.call(localStorage, existingKey);
        }
        var importKeys = keysOf(imported);
        if (importKeys.length) {
          var importedXhr = request(
            "POST",
            API_KV,
            JSON.stringify({ items: imported }),
            true
          );
          if (importedXhr.status < 200 || importedXhr.status >= 300) return false;
          items = imported;
        }
      }

      applyItems(items);
      mergeMissingSeedKeys();
      return true;
    } catch (err) {
      return hydrateFromSeedFile();
    }
  }

  function scheduleFlush() {
    if (flushTimer) clearTimeout(flushTimer);
    flushTimer = setTimeout(function () {
      flushTimer = null;
      flush(false);
    }, 120);
  }

  function flush(sync) {
    var keys = keysOf(upsertQueue);
    if (!keys.length && !deleteQueue.length) return;
    if (flushing && !sync) {
      scheduleFlush();
      return;
    }

    var payload = {
      items: upsertQueue,
      deleteKeys: deleteQueue.slice(),
    };
    upsertQueue = Object.create(null);
    deleteQueue = [];
    var body = JSON.stringify(payload);

    if (sync) {
      try {
        request("POST", API_KV, body, true);
      } catch (err) {
        /* page is unloading */
      }
      return;
    }

    flushing = true;
    try {
      var xhr = request("POST", API_KV, body, false);
      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4) return;
        flushing = false;
        if (xhr.status < 200 || xhr.status >= 300) {
          for (var i = 0; i < payload.deleteKeys.length; i++) {
            var delKey = payload.deleteKeys[i];
            if (deleteQueue.indexOf(delKey) === -1) deleteQueue.push(delKey);
          }
          for (var key in payload.items) {
            if (Object.prototype.hasOwnProperty.call(payload.items, key) &&
                !Object.prototype.hasOwnProperty.call(upsertQueue, key)) {
              upsertQueue[key] = payload.items[key];
            }
          }
          scheduleFlush();
        }
      };
    } catch (err) {
      flushing = false;
      scheduleFlush();
    }
  }

  function queueUpsert(key, value) {
    var idx = deleteQueue.indexOf(key);
    if (idx !== -1) deleteQueue.splice(idx, 1);
    upsertQueue[key] = value;
    scheduleFlush();
  }

  function queueDelete(key) {
    if (Object.prototype.hasOwnProperty.call(upsertQueue, key)) {
      delete upsertQueue[key];
    }
    if (deleteQueue.indexOf(key) === -1) deleteQueue.push(key);
    scheduleFlush();
  }

  persisted = hydrateFromDb();
  if (!persisted) {
    window.StarlingStore = { persisted: false, ready: true };
    return;
  }

  Storage.prototype.getItem = function (key) {
    if (isLocal(this)) {
      key = String(key);
      if (Object.prototype.hasOwnProperty.call(memory, key)) return memory[key];
      return null;
    }
    return nativeGet.call(this, key);
  };

  Storage.prototype.setItem = function (key, value) {
    if (isLocal(this)) {
      key = String(key);
      value = value == null ? "null" : String(value);
      memory[key] = value;
      try {
        nativeSet.call(this, key, value);
      } catch (err) {
        /* quota — SQLite is still the source of truth */
      }
      queueUpsert(key, value);
      return;
    }
    return nativeSet.call(this, key, value);
  };

  Storage.prototype.removeItem = function (key) {
    if (isLocal(this)) {
      key = String(key);
      delete memory[key];
      try {
        nativeRemove.call(this, key);
      } catch (err) {
        /* ignore */
      }
      queueDelete(key);
      return;
    }
    return nativeRemove.call(this, key);
  };

  Storage.prototype.clear = function () {
    if (isLocal(this)) {
      var existing = keysOf(memory);
      memory = Object.create(null);
      try {
        nativeClear.call(this);
      } catch (err) {
        /* ignore */
      }
      for (var i = 0; i < existing.length; i++) queueDelete(existing[i]);
      return;
    }
    return nativeClear.call(this);
  };

  Storage.prototype.key = function (index) {
    if (isLocal(this)) {
      return keysOf(memory)[index] || null;
    }
    return nativeKey.call(this, index);
  };

  if (nativeLength && nativeLength.get) {
    Object.defineProperty(Storage.prototype, "length", {
      configurable: true,
      enumerable: false,
      get: function () {
        if (isLocal(this)) return keysOf(memory).length;
        return nativeLength.get.call(this);
      },
    });
  }

  window.addEventListener("pagehide", function () {
    flush(true);
  });
  window.addEventListener("beforeunload", function () {
    flush(true);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flush(true);
  });

  window.StarlingStore = {
    persisted: true,
    ready: true,
    flush: function () {
      flush(true);
    },
  };
})();
