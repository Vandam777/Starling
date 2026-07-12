(function (global) {
  var QUEUE_KEY = "starling_hire_source_queue_v1";
  var BOARD_KEY = "starling_hire_board_sources_v1";

  function sourceKey(bizId, productName) {
    return String(bizId || "") + "::" + String(productName || "");
  }

  function loadQueue() {
    try {
      var raw = localStorage.getItem(QUEUE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveQueue(queue) {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  }

  function loadBoardSources() {
    try {
      var raw = localStorage.getItem(BOARD_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveBoardSources(map) {
    localStorage.setItem(BOARD_KEY, JSON.stringify(map));
  }

  function sourceSnapshot(biz, productRaw, helpers) {
    var displayName = helpers && helpers.productDisplayName
      ? helpers.productDisplayName(productRaw)
      : String(productRaw || "");
    var displayPrice = helpers && helpers.productDisplayPrice
      ? helpers.productDisplayPrice(productRaw)
      : "0.00";
    return {
      bizId: biz.id,
      organization: biz.name || "Seller",
      productRaw: productRaw,
      productName: displayName,
      productPrice: displayPrice,
      avatar: biz.avatar || "",
      address: biz.address || "",
      supplierType: biz.supplierType || "",
    };
  }

  function queueSource(hireBoardId, snapshot) {
    if (!hireBoardId || !snapshot || !snapshot.bizId || !snapshot.productName) return false;
    var queue = loadQueue();
    var key = sourceKey(snapshot.bizId, snapshot.productName);
    var exists = queue.some(function (entry) {
      return (
        entry.hireBoardId === hireBoardId &&
        sourceKey(entry.source.bizId, entry.source.productName) === key
      );
    });
    if (exists) return false;
    queue.push({
      hireBoardId: hireBoardId,
      source: snapshot,
      queuedAt: new Date().toISOString(),
    });
    saveQueue(queue);
    global.dispatchEvent(
      new CustomEvent("hiresources:change", {
        detail: { hireBoardId: hireBoardId, source: snapshot },
      })
    );
    return true;
  }

  function drainAllQueue() {
    var queue = loadQueue();
    saveQueue([]);
    return queue;
  }

  function getQueuedSourceKeys(hireBoardId) {
    return loadQueue()
      .filter(function (entry) {
        return entry.hireBoardId === hireBoardId;
      })
      .map(function (entry) {
        return sourceKey(entry.source.bizId, entry.source.productName);
      });
  }

  function syncBoardSources(hireBoardId, sources) {
    if (!hireBoardId) return;
    var map = loadBoardSources();
    map[hireBoardId] = (sources || []).map(function (source) {
      return {
        bizId: source.bizId,
        productName: source.productName,
      };
    });
    saveBoardSources(map);
  }

  function getBoardSourceKeys(hireBoardId) {
    var map = loadBoardSources();
    var rows = map[hireBoardId] ? map[hireBoardId] : [];
    return rows.map(function (row) {
      return sourceKey(row.bizId, row.productName);
    });
  }

  function getSourcedKeys(hireBoardId) {
    var keys = {};
    getQueuedSourceKeys(hireBoardId).forEach(function (key) {
      keys[key] = true;
    });
    getBoardSourceKeys(hireBoardId).forEach(function (key) {
      keys[key] = true;
    });
    return keys;
  }

  function isSourced(hireBoardId, bizId, productName) {
    if (!hireBoardId) return false;
    return !!getSourcedKeys(hireBoardId)[sourceKey(bizId, productName)];
  }

  global.StarlingHireSources = {
    sourceKey: sourceKey,
    sourceSnapshot: sourceSnapshot,
    queueSource: queueSource,
    drainAllQueue: drainAllQueue,
    getQueuedSourceKeys: getQueuedSourceKeys,
    getBoardSourceKeys: getBoardSourceKeys,
    getSourcedKeys: getSourcedKeys,
    isSourced: isSourced,
    syncBoardSources: syncBoardSources,
  };
})(window);
