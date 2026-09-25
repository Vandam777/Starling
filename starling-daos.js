(function () {
  var JOINED_KEY = "starling-joined-daos";
  var ORDER_KEY = "starling-joined-daos-order";
  var CATALOG = [
    {
      id: "dao-starling-commons",
      name: "Starling Commons DAO",
      mission:
        "Shared grants and protocol treasury for Starling communities. Members vote on funding, tools, and public goods.",
      emoji: "⬡",
      color: "#111111",
      members: 86,
      role: "Member",
      treasuryKas: 124800,
      openProposals: 3,
      category: "treasury",
      categoryLabel: "Treasury",
      seedJoined: true,
      proposals: [
        { id: "p-kits", title: "Fund neighborhood whiteboard kits", status: "open" },
        { id: "p-grants", title: "Q4 community grants round", status: "open" },
        { id: "p-docs", title: "Pay maintainers for constitution templates", status: "open" },
      ],
    },
    {
      id: "dao-cherry-gardens",
      name: "Cherry Gardens Streets DAO",
      mission:
        "Neighbors pool funds for street lighting, drainage, and shared upkeep on Cherry Gardens Road.",
      emoji: "🏘️",
      color: "#0f766e",
      members: 41,
      role: "Delegate",
      treasuryKas: 18450,
      openProposals: 1,
      category: "neighborhood",
      categoryLabel: "Neighborhood",
      seedJoined: true,
      proposals: [
        { id: "p-lights", title: "Replace three failed street lamps", status: "open" },
      ],
    },
    {
      id: "dao-builders",
      name: "Starling Builders DAO",
      mission:
        "Coordinate contributors who ship Starling tools, layouts, and on-chain voting experiments.",
      emoji: "🧱",
      color: "#1d4ed8",
      members: 28,
      role: "Member",
      treasuryKas: 67200,
      openProposals: 2,
      category: "protocol",
      categoryLabel: "Protocol",
      seedJoined: false,
      proposals: [
        { id: "p-vote", title: "Pilot quadratic voting on grants", status: "open" },
        { id: "p-audit", title: "Fund a treasury audit", status: "open" },
      ],
    },
  ];

  var CATEGORIES = [
    { id: "all", label: "All DAOs" },
    { id: "treasury", label: "Treasury" },
    { id: "neighborhood", label: "Neighborhood" },
    { id: "protocol", label: "Protocol" },
  ];

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function persistStore() {
    if (window.StarlingStore && typeof window.StarlingStore.flush === "function") {
      window.StarlingStore.flush();
    }
  }

  function isSignedIn() {
    return !!(
      window.StarlingSession &&
      window.StarlingSession.isSignedIn &&
      window.StarlingSession.isSignedIn()
    );
  }

  function getSessionUser() {
    return window.StarlingSession && window.StarlingSession.getUser
      ? window.StarlingSession.getUser()
      : null;
  }

  function isDonovanOwner() {
    if (
      window.StarlingSession &&
      typeof window.StarlingSession.isDonovanSession === "function"
    ) {
      return window.StarlingSession.isDonovanSession();
    }
    var user = getSessionUser();
    if (!user) return false;
    var name = String(user.name || "").trim().toLowerCase();
    return user.id === "u-donovan" || name === "donovan";
  }

  function accountId() {
    var user = getSessionUser();
    if (!user) return null;
    if (user.id) return String(user.id);
    return "u-guest";
  }

  function joinedStorageKey() {
    if (!isSignedIn()) return null;
    if (isDonovanOwner()) return JOINED_KEY;
    return JOINED_KEY + ":" + accountId();
  }

  function orderStorageKey() {
    if (!isSignedIn()) return null;
    if (isDonovanOwner()) return ORDER_KEY;
    return ORDER_KEY + ":" + accountId();
  }

  function readOrderIds() {
    var key = orderStorageKey();
    if (!key) return [];
    var ids = readJson(key, []);
    if (!Array.isArray(ids)) return [];
    return ids.filter(Boolean);
  }

  function writeOrderIds(ids) {
    var key = orderStorageKey();
    if (!key) return false;
    writeJson(key, ids);
    persistStore();
    return true;
  }

  function normalizeOrderIds(ids, items) {
    var have = {};
    var next = [];
    (ids || []).forEach(function (id) {
      if (!id || have[id]) return;
      var found = (items || []).some(function (item) {
        return item && item.id === id;
      });
      if (!found) return;
      have[id] = true;
      next.push(id);
    });
    (items || []).forEach(function (item) {
      if (!item || !item.id || have[item.id]) return;
      have[item.id] = true;
      next.push(item.id);
    });
    return next;
  }

  function applyOrder(items) {
    var list = Array.isArray(items) ? items.slice() : [];
    var index = {};
    normalizeOrderIds(readOrderIds(), list).forEach(function (id, i) {
      index[id] = i;
    });
    return list.sort(function (a, b) {
      var ai = a && a.id != null && index[a.id] != null ? index[a.id] : 9999;
      var bi = b && b.id != null && index[b.id] != null ? index[b.id] : 9999;
      return ai - bi;
    });
  }

  function dropOrderId(id) {
    if (!id) return;
    var current = readOrderIds();
    var next = current.filter(function (entry) {
      return entry !== id;
    });
    if (next.length !== current.length) writeOrderIds(next);
  }

  function moveDao(id, delta) {
    if (!id || !delta) return false;
    var items = getJoinedDaos();
    var order = normalizeOrderIds(readOrderIds(), items);
    var i = order.indexOf(id);
    var j = i + delta;
    if (i < 0 || j < 0 || j >= order.length) return false;
    var swap = order[i];
    order[i] = order[j];
    order[j] = swap;
    writeOrderIds(order);
    var stored = readJoinedRaw();
    var byId = {};
    stored.forEach(function (entry) {
      if (entry && entry.id) byId[entry.id] = entry;
    });
    var next = [];
    var seen = {};
    order.forEach(function (oid) {
      if (!oid || seen[oid] || !byId[oid]) return;
      seen[oid] = true;
      next.push(byId[oid]);
    });
    stored.forEach(function (entry) {
      if (!entry || !entry.id || seen[entry.id]) return;
      seen[entry.id] = true;
      next.push(entry);
    });
    return writeJoined(next);
  }

  function cloneDao(dao) {
    return JSON.parse(JSON.stringify(dao));
  }

  function getCatalog() {
    return CATALOG.map(cloneDao);
  }

  function getById(id) {
    if (!id) return null;
    for (var i = 0; i < CATALOG.length; i++) {
      if (CATALOG[i].id === id) return cloneDao(CATALOG[i]);
    }
    return null;
  }

  function snapshotDao(dao, joinedAt) {
    if (!dao || !dao.id) return null;
    return {
      id: dao.id,
      name: dao.name || "DAO",
      mission: dao.mission || "",
      emoji: dao.emoji || "⬡",
      color: dao.color || "#111111",
      members: dao.members || 1,
      role: dao.role || "Member",
      treasuryKas: typeof dao.treasuryKas === "number" ? dao.treasuryKas : 0,
      openProposals: typeof dao.openProposals === "number" ? dao.openProposals : 0,
      category: dao.category || "treasury",
      categoryLabel: dao.categoryLabel || "Treasury",
      proposals: dao.proposals || [],
      source: dao.source || "joined",
      joinedAt: joinedAt || dao.joinedAt || new Date().toISOString(),
    };
  }

  function readJoinedRaw() {
    var key = joinedStorageKey();
    if (!key) return [];
    var stored = readJson(key, []);
    return Array.isArray(stored) ? stored : [];
  }

  function writeJoined(list) {
    var key = joinedStorageKey();
    if (!key) return false;
    writeJson(key, list);
    persistStore();
    return true;
  }

  function ensureSeedJoined() {
    if (!isSignedIn()) return;
    var list = readJoinedRaw();
    if (list.length) return;
    var seeded = CATALOG.filter(function (dao) {
      return dao.seedJoined;
    }).map(function (dao) {
      return snapshotDao(dao, "2026-06-01T12:00:00.000Z");
    });
    if (seeded.length) writeJoined(seeded);
  }

  function enrichJoined(entry) {
    if (!entry || !entry.id) return null;
    var catalog = getById(entry.id);
    if (catalog) {
      var merged = snapshotDao(catalog, entry.joinedAt);
      merged.role = entry.role || catalog.role || "Member";
      merged.source = entry.source || "joined";
      if (entry.name) merged.name = entry.name;
      if (typeof entry.treasuryKas === "number") merged.treasuryKas = entry.treasuryKas;
      if (typeof entry.members === "number") merged.members = entry.members;
      if (typeof entry.openProposals === "number") merged.openProposals = entry.openProposals;
      return merged;
    }
    return snapshotDao(entry, entry.joinedAt);
  }

  function getJoinedDaos() {
    ensureSeedJoined();
    return applyOrder(readJoinedRaw().map(enrichJoined).filter(Boolean));
  }

  function isJoined(id) {
    if (!id) return false;
    return getJoinedDaos().some(function (dao) {
      return dao && dao.id === id;
    });
  }

  function getDaoById(id) {
    var joined = getJoinedDaos();
    for (var i = 0; i < joined.length; i++) {
      if (joined[i].id === id) return joined[i];
    }
    return getById(id);
  }

  function joinDao(daoOrId) {
    if (!isSignedIn()) return false;
    ensureSeedJoined();
    var dao = typeof daoOrId === "string" ? getById(daoOrId) : daoOrId;
    if (!dao || !dao.id) return false;
    var list = readJoinedRaw();
    if (list.some(function (entry) { return entry && entry.id === dao.id; })) {
      return true;
    }
    var snapshot = snapshotDao(dao);
    snapshot.role = dao.role === "Founder" ? "Founder" : "Member";
    snapshot.source = dao.source || "joined";
    list.unshift(snapshot);
    return writeJoined(list);
  }

  function leaveDao(id) {
    if (!id || !isSignedIn()) return false;
    dropOrderId(id);
    var next = readJoinedRaw().filter(function (entry) {
      return entry && entry.id !== id;
    });
    return writeJoined(next);
  }

  function createDao(name) {
    var label = String(name || "").trim();
    if (!label || !isSignedIn()) return null;
    ensureSeedJoined();
    var dao = {
      id: "dao-" + Date.now().toString(36),
      name: label,
      mission: "A decentralized autonomous organization created on Starling.",
      emoji: "⬡",
      color: "#111111",
      members: 1,
      role: "Founder",
      treasuryKas: 0,
      openProposals: 0,
      category: "treasury",
      categoryLabel: "Treasury",
      proposals: [],
      source: "created",
      joinedAt: new Date().toISOString(),
    };
    var list = readJoinedRaw();
    list.unshift(snapshotDao(dao));
    writeJoined(list);
    return dao;
  }

  function formatTreasury(kas) {
    var value = typeof kas === "number" ? kas : 0;
    return value.toLocaleString() + " KAS";
  }

  function memberLine(dao) {
    var count = (dao && dao.members) || 1;
    return count === 1 ? "1 member" : count + " members";
  }

  function proposalLine(dao) {
    var count = (dao && dao.openProposals) || 0;
    if (count === 0) return "No open proposals";
    if (count === 1) return "1 open proposal";
    return count + " open proposals";
  }

  window.StarlingDaos = {
    catalog: CATALOG,
    categories: CATEGORIES,
    getCatalog: getCatalog,
    getById: getById,
    getDaoById: getDaoById,
    getJoinedDaos: getJoinedDaos,
    isJoined: isJoined,
    joinDao: joinDao,
    leaveDao: leaveDao,
    moveDao: moveDao,
    createDao: createDao,
    formatTreasury: formatTreasury,
    memberLine: memberLine,
    proposalLine: proposalLine,
  };
})();
