/**
 * Per-team vault store.
 * Each team / arbitration room has its own vault record.
 * Changes for one id never touch another id, and team vaults
 * never share storage with arbitration vaults.
 */
(function () {
  var TEAM_STORAGE_KEY = "starling-team-vaults";
  var ARBITRATION_STORAGE_KEY = "starling-arbitration-vaults";
  var DEFAULT_DEPOSIT_KAS = 250;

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

  function accountId() {
    var user =
      window.StarlingSession && window.StarlingSession.getUser
        ? window.StarlingSession.getUser()
        : null;
    if (!user) return "anon";
    if (user.id) return String(user.id);
    return "u-" + String(user.name || "user").toLowerCase().replace(/\s+/g, "-");
  }

  function isDonovanOwner() {
    if (
      window.StarlingSession &&
      typeof window.StarlingSession.isDonovanSession === "function"
    ) {
      return window.StarlingSession.isDonovanSession();
    }
    var user =
      window.StarlingSession && window.StarlingSession.getUser
        ? window.StarlingSession.getUser()
        : null;
    if (!user) return false;
    var name = String(user.name || "").trim().toLowerCase();
    return user.id === "u-donovan" || name === "donovan";
  }

  function normalizeNamespace(namespace) {
    return namespace === "arbitration" ? "arbitration" : "team";
  }

  function rootStorageKey(namespace) {
    return normalizeNamespace(namespace) === "arbitration"
      ? ARBITRATION_STORAGE_KEY
      : TEAM_STORAGE_KEY;
  }

  function storageKey(namespace) {
    var root = rootStorageKey(namespace);
    if (isDonovanOwner()) return root;
    return root + ":" + accountId();
  }

  function hash(str) {
    var h = 0;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function cloneVault(vault) {
    return {
      kas: Math.max(0, Math.round(Number(vault && vault.kas) || 0)),
      medallions: Math.max(0, Math.round(Number(vault && vault.medallions) || 0)),
      deposits: Array.isArray(vault && vault.deposits)
        ? vault.deposits.map(function (entry) {
            return Object.assign({}, entry);
          })
        : [],
      seeded: !!(vault && vault.seeded),
      updatedAt: (vault && vault.updatedAt) || null,
    };
  }

  function emptyVault() {
    return {
      kas: 0,
      medallions: 0,
      deposits: [],
      seeded: true,
      updatedAt: new Date().toISOString(),
    };
  }

  function seedDemoVault(teamId, namespace) {
    var kasSeed = hash(String(teamId || "team") + "::contract-kas");
    var medalSeed = hash(String(teamId || "team") + "::contract-medallions");
    var isArbitration = normalizeNamespace(namespace) === "arbitration";
    return {
      kas: Math.min(82000 + (kasSeed % 217000), 299999),
      // Arbitration panels do not custody Starling medallions.
      medallions: isArbitration ? 0 : 3 + (medalSeed % 46),
      deposits: [],
      seeded: true,
      updatedAt: new Date().toISOString(),
    };
  }

  function readAll(namespace) {
    var map = readJson(storageKey(namespace), {});
    if (!map || typeof map !== "object" || Array.isArray(map)) return {};
    return map;
  }

  function writeAll(namespace, map) {
    return writeJson(storageKey(namespace), map || {});
  }

  function isEmptyCreatedTeam(team) {
    if (!team) return false;
    if (team.source === "arbitration-room" || team.groupType === "arbitration") {
      return false;
    }
    if (window.StarlingUserTeams && window.StarlingUserTeams.isUserCreatedTeam) {
      return !!window.StarlingUserTeams.isUserCreatedTeam(team);
    }
    if (
      window.StarlingArbitrationRooms &&
      window.StarlingArbitrationRooms.isUserCreatedTeam
    ) {
      return !!window.StarlingArbitrationRooms.isUserCreatedTeam(team);
    }
    return team.source === "created";
  }

  function ensureVault(teamOrId, options) {
    options = options || {};
    var namespace = normalizeNamespace(options.namespace);
    var team = teamOrId && typeof teamOrId === "object" ? teamOrId : null;
    var teamId = team ? team.id : teamOrId;
    if (!teamId) return emptyVault();

    var map = readAll(namespace);
    if (map[teamId]) {
      var existing = cloneVault(map[teamId]);
      // Arbitration vaults never hold medallions.
      if (namespace === "arbitration" && existing.medallions !== 0) {
        existing.medallions = 0;
        map[teamId] = existing;
        writeAll(namespace, map);
      }
      return cloneVault(map[teamId]);
    }

    var vault = isEmptyCreatedTeam(team)
      ? emptyVault()
      : seedDemoVault(teamId, namespace);
    map[teamId] = vault;
    writeAll(namespace, map);
    return cloneVault(vault);
  }

  function getVault(teamOrId, options) {
    return ensureVault(teamOrId, options);
  }

  function setVault(teamOrId, patch, options) {
    options = options || {};
    var namespace = normalizeNamespace(options.namespace);
    var team = teamOrId && typeof teamOrId === "object" ? teamOrId : null;
    var teamId = team ? team.id : teamOrId;
    if (!teamId) return null;

    var current = ensureVault(teamOrId, options);
    var next = cloneVault(Object.assign({}, current, patch || {}));
    next.updatedAt = new Date().toISOString();

    var map = readAll(namespace);
    map[teamId] = next;
    writeAll(namespace, map);
    return cloneVault(next);
  }

  function deposit(teamOrId, amountKas, meta, options) {
    options = options || {};
    var team = teamOrId && typeof teamOrId === "object" ? teamOrId : null;
    var teamId = team ? team.id : teamOrId;
    if (!teamId) return null;

    var amount = Math.max(0, Math.round(Number(amountKas) || DEFAULT_DEPOSIT_KAS));
    var current = ensureVault(teamOrId, options);
    var entry = {
      amount: amount,
      wallet: (meta && meta.wallet) || "wallet",
      at: new Date().toISOString(),
    };
    var deposits = (current.deposits || []).slice();
    deposits.unshift(entry);
    if (deposits.length > 40) deposits = deposits.slice(0, 40);

    return setVault(
      teamOrId,
      {
        kas: current.kas + amount,
        deposits: deposits,
        seeded: true,
      },
      options
    );
  }

  function getKas(teamOrId, options) {
    return ensureVault(teamOrId, options).kas;
  }

  function getMedallions(teamOrId, options) {
    return ensureVault(teamOrId, options).medallions;
  }

  function refundVault(teamOrId, options) {
    return setVault(
      teamOrId,
      {
        kas: 0,
        medallions: 0,
        deposits: [],
        seeded: true,
      },
      options
    );
  }

  window.StarlingTeamVaults = {
    DEFAULT_DEPOSIT_KAS: DEFAULT_DEPOSIT_KAS,
    getVault: getVault,
    setVault: setVault,
    deposit: deposit,
    getKas: getKas,
    getMedallions: getMedallions,
    ensureVault: ensureVault,
    refundVault: refundVault,
  };
})();
