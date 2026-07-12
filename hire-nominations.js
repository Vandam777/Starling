(function (global) {
  var QUEUE_KEY = "starling_hire_nomination_queue_v1";
  var BOARD_KEY = "starling_hire_board_nominees_v1";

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

  function loadBoardNominees() {
    try {
      var raw = localStorage.getItem(BOARD_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveBoardNominees(map) {
    localStorage.setItem(BOARD_KEY, JSON.stringify(map));
  }

  function proSnapshot(pro) {
    return {
      proId: pro.id,
      name: pro.name,
      title: pro.title,
      avatar: pro.avatar,
      bio: pro.bio || "",
      rate: pro.rate,
      rating: pro.rating,
      reviews: pro.reviews,
    };
  }

  function queueNomination(hireBoardId, pro) {
    if (!hireBoardId || !pro || !pro.id) return false;
    var queue = loadQueue();
    var exists = queue.some(function (entry) {
      return entry.hireBoardId === hireBoardId && entry.nominee.proId === pro.id;
    });
    if (exists) return false;
    queue.push({
      hireBoardId: hireBoardId,
      nominee: proSnapshot(pro),
      queuedAt: new Date().toISOString(),
    });
    saveQueue(queue);
    global.dispatchEvent(
      new CustomEvent("hirenominations:change", {
        detail: { hireBoardId: hireBoardId, nominee: proSnapshot(pro) },
      })
    );
    return true;
  }

  function drainAllQueue() {
    var queue = loadQueue();
    saveQueue([]);
    return queue;
  }

  function getQueuedProIds(hireBoardId) {
    return loadQueue()
      .filter(function (entry) {
        return entry.hireBoardId === hireBoardId;
      })
      .map(function (entry) {
        return entry.nominee.proId;
      });
  }

  function syncBoardNominees(hireBoardId, proIds) {
    if (!hireBoardId) return;
    var map = loadBoardNominees();
    map[hireBoardId] = (proIds || []).slice();
    saveBoardNominees(map);
  }

  function getBoardProIds(hireBoardId) {
    var map = loadBoardNominees();
    return map[hireBoardId] ? map[hireBoardId].slice() : [];
  }

  function getNominatedProIds(hireBoardId) {
    var ids = {};
    getQueuedProIds(hireBoardId).forEach(function (proId) {
      ids[proId] = true;
    });
    getBoardProIds(hireBoardId).forEach(function (proId) {
      ids[proId] = true;
    });
    return Object.keys(ids);
  }

  global.StarlingHireNominations = {
    queueNomination: queueNomination,
    drainAllQueue: drainAllQueue,
    getQueuedProIds: getQueuedProIds,
    getBoardProIds: getBoardProIds,
    getNominatedProIds: getNominatedProIds,
    syncBoardNominees: syncBoardNominees,
    proSnapshot: proSnapshot,
  };
})(window);
