(function () {
  var API_KV = "/api/kv";
  var API_HEALTH = "/api/health";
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
    var next = Object.create(null);
    for (var k = 0; k < dbKeys.length; k++) {
      var key = dbKeys[k];
      var value = items[key];
      if (value == null) value = "";
      value = String(value);
      next[key] = value;
      if (memory[key] === value) continue;
      try {
        if (nativeGet.call(localStorage, key) !== value) {
          nativeSet.call(localStorage, key, value);
        }
      } catch (quotaErr) {
        /* SQLite still holds the value */
      }
    }
    memory = next;
    return dbKeys.length;
  }

  function seedFromLocalStorage() {
    memory = Object.create(null);
    var count = 0;
    try {
      var len = nativeLength.get.call(localStorage);
      for (var i = 0; i < len; i++) {
        var existingKey = nativeKey.call(localStorage, i);
        if (!existingKey) continue;
        memory[existingKey] = nativeGet.call(localStorage, existingKey);
        count += 1;
      }
    } catch (err) {
      memory = Object.create(null);
      return 0;
    }
    return count;
  }

  function hydrateFromDb() {
    var health;
    try {
      health = request("GET", API_HEALTH, null, true);
      if (health.status < 200 || health.status >= 300) return false;
      JSON.parse(health.responseText);
    } catch (err) {
      return false;
    }

    var kv;
    try {
      kv = request("GET", API_KV, null, true);
      if (kv.status < 200 || kv.status >= 300) return false;
      var items = parseItems(kv.responseText);
      if (!items) return false;

      var dbKeys = keysOf(items);
      if (!dbKeys.length) {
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
      return true;
    } catch (err) {
      return false;
    }
  }

  function refreshFromDbAsync() {
    var health = request("GET", API_HEALTH, null, false);
    health.onreadystatechange = function () {
      if (health.readyState !== 4) return;
      if (health.status < 200 || health.status >= 300) return;
      try {
        JSON.parse(health.responseText);
      } catch (err) {
        return;
      }
      var kv = request("GET", API_KV, null, false);
      kv.onreadystatechange = function () {
        if (kv.readyState !== 4) return;
        if (kv.status < 200 || kv.status >= 300) return;
        try {
          var items = parseItems(kv.responseText);
          if (!items) return;
          applyItems(items);
          try {
            sessionStorage.setItem("starling_store_hydrated_v1", "1");
          } catch (err) {
            /* ignore */
          }
        } catch (err) {
          /* ignore */
        }
      };
    };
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

  function isLocalFilePage() {
    var protocol = location.protocol || "";
    var href = location.href || "";
    return (
      protocol === "file:" ||
      /vscode-(webview|resource|file)/i.test(href) ||
      /file\+\.vscode-resource/i.test(href)
    );
  }

  function installLocalFileNavigation() {
    if (!isLocalFilePage()) return;
    document.addEventListener(
      "click",
      function (event) {
        if (event.defaultPrevented) return;
        if (event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
          return;
        }
        var anchor =
          event.target && event.target.closest
            ? event.target.closest("a[href]")
            : null;
        if (!anchor) return;
        var target = (anchor.getAttribute("target") || "").trim();
        if (target && target !== "_self") return;
        var href = (anchor.getAttribute("href") || "").trim();
        if (!href || href.charAt(0) === "#") return;
        if (/^(mailto:|tel:|javascript:)/i.test(href)) return;
        if (/^[a-z][a-z0-9+.-]*:/i.test(href)) {
          if (!/^file:/i.test(href)) return;
        }
        event.preventDefault();
        location.assign(href);
      },
      true
    );
  }

  installLocalFileNavigation();

  var seededCount = seedFromLocalStorage();
  var alreadyHydrated = false;
  try {
    alreadyHydrated = sessionStorage.getItem("starling_store_hydrated_v1") === "1";
  } catch (err) {
    alreadyHydrated = false;
  }

  if (seededCount > 0 && alreadyHydrated) {
    persisted = true;
    refreshFromDbAsync();
  } else {
    persisted = hydrateFromDb();
    if (persisted) {
      try {
        sessionStorage.setItem("starling_store_hydrated_v1", "1");
      } catch (err) {
        /* ignore */
      }
    } else if (seededCount > 0) {
      persisted = true;
      refreshFromDbAsync();
    }
  }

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
