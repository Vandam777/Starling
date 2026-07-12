(function () {
  var STORAGE_KEY = "starling-user";
  var CANONICAL_BACKUP_KEY = "starling-user-canonical";
  var CANONICAL_USER_ID = "u-donovan";
  var DEFAULT_NAME = "Donovan";
  var DEFAULT_RANK = "voter";
  var DEFAULT_CREDIBILITY = { tier: "blue", stars: 4 };
  var KASPA_MIN = 10;
  var KASPA_MAX = 1000000;
  var KASPA_SYMBOL = "K";

  function seedKaspaBalance(seed) {
    var hash = 0;
    var str = String(seed || "");
    for (var i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return KASPA_MIN + (Math.abs(hash) % (KASPA_MAX - KASPA_MIN + 1));
  }

  function normalizeKaspaBalance(balance, seed) {
    var amount = parseInt(balance, 10);
    if (isNaN(amount) || amount < KASPA_MIN || amount > KASPA_MAX) {
      return seedKaspaBalance(seed);
    }
    return amount;
  }

  function formatKaspaBalance(amount) {
    var value = normalizeKaspaBalance(amount, "");
    return (
      '<span class="top-bar-user-kaspa-symbol" aria-hidden="true">' +
      KASPA_SYMBOL +
      "</span>" +
      value.toLocaleString("en-US")
    );
  }

  function normalizeUserName(name) {
    var trimmed = String(name || "").trim();
    if (!trimmed || trimmed.toLowerCase() === DEFAULT_NAME.toLowerCase()) {
      return DEFAULT_NAME;
    }
    return trimmed;
  }

  function isDonovanUser(data) {
    return !!data && normalizeUserName(data.name) === DEFAULT_NAME;
  }

  function readJsonKey(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (err) {
      return null;
    }
  }

  function userRichnessScore(user) {
    if (!user) return 0;
    var score = 0;
    if (user.digitalSignature) score += 10;
    if (user.signatureFont) score += 2;
    if (user.kaspaBalance) score += 1;
    if (user.credibility) score += 1;
    if (user.signedInAt) score += 1;
    return score;
  }

  function mergeUserRecords(primary, secondary) {
    if (!secondary) return primary;
    if (!primary) return Object.assign({}, secondary);
    var primaryScore = userRichnessScore(primary);
    var secondaryScore = userRichnessScore(secondary);
    var winner = secondaryScore > primaryScore ? secondary : primary;
    var loser = secondaryScore > primaryScore ? primary : secondary;
    return Object.assign({}, loser, winner, {
      id: CANONICAL_USER_ID,
      name: DEFAULT_NAME,
      digitalSignature: winner.digitalSignature || loser.digitalSignature || null,
      signatureFont: winner.signatureFont || loser.signatureFont || null,
      kaspaBalance:
        typeof winner.kaspaBalance === "number"
          ? winner.kaspaBalance
          : loser.kaspaBalance,
      credibility: winner.credibility || loser.credibility,
      rank: winner.rank || loser.rank || DEFAULT_RANK,
    });
  }

  function removeDuplicateUserStorageKeys() {
    try {
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var key = localStorage.key(i);
        if (!key || key.indexOf("starling-user") !== 0) continue;
        if (
          key === STORAGE_KEY ||
          key === CANONICAL_BACKUP_KEY ||
          key.indexOf("starling-user-teams") === 0
        ) {
          continue;
        }
        localStorage.removeItem(key);
      }
    } catch (err) {
      /* ignore */
    }
  }

  function consolidateDonovanUserAccounts(options) {
    options = options || {};
    var hasActiveSession = !!readJsonKey(STORAGE_KEY);
    var merged = readJsonKey(STORAGE_KEY);
    var backup = readJsonKey(CANONICAL_BACKUP_KEY);
    if (backup && isDonovanUser(backup)) {
      merged = mergeUserRecords(merged, backup);
    }

    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key.indexOf("starling-user") !== 0) continue;
        if (
          key === STORAGE_KEY ||
          key === CANONICAL_BACKUP_KEY ||
          key.indexOf("starling-user-teams") === 0
        ) {
          continue;
        }
        var candidate = readJsonKey(key);
        if (candidate && isDonovanUser(candidate)) {
          merged = mergeUserRecords(merged, candidate);
        }
      }
    } catch (err) {
      /* ignore */
    }

    if (!merged && !options.restoreSession) {
      removeDuplicateUserStorageKeys();
      return null;
    }

    if (!merged) {
      merged = {
        id: CANONICAL_USER_ID,
        name: DEFAULT_NAME,
        rank: DEFAULT_RANK,
        credibility: normalizeCredibility(null),
        kaspaBalance: seedKaspaBalance(DEFAULT_NAME),
      };
    }

    merged.id = CANONICAL_USER_ID;
    merged.name = DEFAULT_NAME;

    if (hasActiveSession || options.restoreSession) {
      writeSessionData(merged);
      try {
        localStorage.setItem(CANONICAL_BACKUP_KEY, JSON.stringify(merged));
      } catch (err) {
        /* ignore */
      }
    } else if (merged) {
      try {
        localStorage.setItem(CANONICAL_BACKUP_KEY, JSON.stringify(merged));
      } catch (err) {
        /* ignore */
      }
    }

    removeDuplicateUserStorageKeys();
    return merged;
  }

  function isSignedIn() {
    return !!readSession();
  }

  function normalizeCredibility(cred) {
    if (window.StarlingCredibility && window.StarlingCredibility.normalize) {
      return window.StarlingCredibility.normalize(cred);
    }
    if (!cred || typeof cred !== "object") {
      return { tier: DEFAULT_CREDIBILITY.tier, stars: DEFAULT_CREDIBILITY.stars };
    }
    var stars = parseInt(cred.stars, 10);
    if (isNaN(stars)) stars = DEFAULT_CREDIBILITY.stars;
    return {
      tier: cred.tier || DEFAULT_CREDIBILITY.tier,
      stars: Math.max(0, Math.min(7, stars)),
    };
  }

  function readSession() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (data && data.name) {
        var changed = false;
        if (!data.rank) {
          data.rank = DEFAULT_RANK;
          changed = true;
        }
        var normalizedCred = normalizeCredibility(data.credibility);
        if (
          !data.credibility ||
          (data.credibility.tier === "green" && data.credibility.stars === 3)
        ) {
          normalizedCred = normalizeCredibility(DEFAULT_CREDIBILITY);
        }
        if (
          !data.credibility ||
          data.credibility.tier !== normalizedCred.tier ||
          data.credibility.stars !== normalizedCred.stars
        ) {
          data.credibility = normalizedCred;
          changed = true;
        }
        var normalizedBalance = normalizeKaspaBalance(data.kaspaBalance, data.name);
        if (data.kaspaBalance !== normalizedBalance) {
          data.kaspaBalance = normalizedBalance;
          changed = true;
        }
        if (changed) writeSessionData(data);
        return data;
      }
    } catch (err) {
      /* ignore */
    }
    return null;
  }

  function writeSessionData(data) {
    try {
      var payload = Object.assign(
        {
          name: DEFAULT_NAME,
          rank: DEFAULT_RANK,
          credibility: normalizeCredibility(null),
          signedInAt: new Date().toISOString(),
        },
        data || {}
      );
      payload.rank = payload.rank || DEFAULT_RANK;
      payload.credibility = normalizeCredibility(payload.credibility);
      payload.kaspaBalance = normalizeKaspaBalance(
        payload.kaspaBalance,
        payload.name || DEFAULT_NAME
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      /* ignore */
    }
  }

  function writeSession(name, rank) {
    var existing = readSession();
    writeSessionData({
      name: name,
      rank: rank || DEFAULT_RANK,
      credibility:
        existing && existing.credibility
          ? existing.credibility
          : normalizeCredibility(null),
      kaspaBalance:
        existing && typeof existing.kaspaBalance === "number"
          ? existing.kaspaBalance
          : seedKaspaBalance(name),
      signedInAt: new Date().toISOString(),
    });
  }

  function clearSession() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      /* ignore */
    }
  }

  function getUser() {
    return readSession();
  }

  function getPreparedSignature() {
    var user = readSession();
    return user && user.digitalSignature ? user.digitalSignature : null;
  }

  function hasPreparedSignature() {
    return !!getPreparedSignature();
  }

  function setPreparedSignature(dataUrl, fontId) {
    var existing = readSession();
    var payload = Object.assign(
      {
        name: DEFAULT_NAME,
        rank: DEFAULT_RANK,
        credibility: normalizeCredibility(null),
        signedInAt: new Date().toISOString(),
      },
      existing || {}
    );
    payload.digitalSignature = dataUrl || null;
    if (fontId) payload.signatureFont = fontId;
    writeSessionData(payload);
    return payload.digitalSignature;
  }

  function getSignatureFont() {
    var user = readSession();
    return user && user.signatureFont ? user.signatureFont : null;
  }

  function signIn(name, rank) {
    consolidateDonovanUserAccounts({ restoreSession: true });
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.restoreDonovanCanonicalTeams
    ) {
      window.StarlingUserTeams.restoreDonovanCanonicalTeams();
    }
    var displayName = normalizeUserName(name || DEFAULT_NAME);
    var userRank = rank || DEFAULT_RANK;
    var existing = readSession();
    writeSession(displayName, userRank);
    var saved = readSession();
    if (saved) {
      saved.id = CANONICAL_USER_ID;
      saved.name = DEFAULT_NAME;
      writeSessionData(saved);
    }
    return {
      name: displayName,
      rank: userRank,
      credibility: normalizeCredibility(
        existing && existing.credibility ? existing.credibility : null
      ),
      kaspaBalance: saved ? saved.kaspaBalance : seedKaspaBalance(displayName),
    };
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function getRankLabel(user) {
    var rankId = (user && user.rank) || DEFAULT_RANK;
    if (window.StarlingUserTeams && window.StarlingUserTeams.getMemberRankLabel) {
      return window.StarlingUserTeams.getMemberRankLabel(rankId);
    }
    if (rankId === "president") return "President";
    if (rankId === "senior-representative") return "Senior representative";
    if (rankId === "community-representative") return "Community Representative";
    if (rankId === "representative") return "Representative";
    return "Voter";
  }

  function signOut() {
    clearSession();
  }

  function createUserMenu(user) {
    var name = user.name;
    var rankLabel = getRankLabel(user);
    var cred = normalizeCredibility(user.credibility);
    var credBadge =
      window.StarlingCredibility && window.StarlingCredibility.renderCredibilityBadgeHtml
        ? '<div class="top-bar-user-credibility">' +
          window.StarlingCredibility.renderCredibilityBadgeHtml(cred, "sm") +
          "</div>"
        : "";

    var wrap = document.createElement("div");
    wrap.className = "top-bar-user-menu";
    wrap.setAttribute("data-user-menu", "");

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "top-bar-user-trigger";
    trigger.setAttribute("aria-haspopup", "true");
    trigger.setAttribute("aria-expanded", "false");
    trigger.textContent = "Hello " + name;

    var dropdown = document.createElement("div");
    dropdown.className = "top-bar-user-dropdown";
    dropdown.setAttribute("role", "menu");
    var kaspaBalance = normalizeKaspaBalance(user.kaspaBalance, name);
    dropdown.innerHTML =
      '<div class="top-bar-user-dropdown-head">' +
      '<p class="top-bar-user-dropdown-name">' +
      escapeHtml(name) +
      "</p>" +
      '<div class="top-bar-user-rank-row">' +
      '<p class="top-bar-user-rank">' +
      escapeHtml(rankLabel) +
      "</p>" +
      '<div class="top-bar-user-wallet-col">' +
      '<p class="top-bar-user-kaspa-balance" aria-label="Kaspa wallet balance">' +
      formatKaspaBalance(kaspaBalance) +
      "</p>" +
      '<button type="button" class="top-bar-user-wallet-btn" data-user-action="wallet">Wallet</button>' +
      "</div>" +
      "</div>" +
      credBadge +
      "</div>" +
      '<a class="top-bar-user-item" href="profile.html" role="menuitem">Profile</a>' +
      '<a class="top-bar-user-item" href="#" role="menuitem" data-user-action="history">Account history</a>' +
      '<a class="top-bar-user-item" href="my-teams.html" role="menuitem">My teams</a>' +
      '<a class="top-bar-user-item" href="#" role="menuitem" data-user-action="settings">Settings</a>' +
      '<button type="button" class="top-bar-user-item top-bar-user-item--logout" role="menuitem" data-sign-out>Log out</button>';

    wrap.appendChild(trigger);
    wrap.appendChild(dropdown);

    dropdown.querySelector("[data-sign-out]")?.addEventListener("click", function (e) {
      e.preventDefault();
      signOut();
      window.location.href = "index.html";
    });

    dropdown.querySelectorAll('[data-user-action]:not([href="profile.html"])').forEach(function (item) {
      item.addEventListener("click", function (e) {
        e.preventDefault();
      });
    });

    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      var open = wrap.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });

    document.addEventListener("click", function (e) {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
      }
    });

    return wrap;
  }

  function upgradeSignInLink(link) {
    var user = getUser();
    if (!user) return false;

    var menu = createUserMenu(user);
    link.replaceWith(menu);
    return true;
  }

  function initTopBarAuth() {
    if (isSignedIn()) {
      consolidateDonovanUserAccounts();
    }
    document.querySelectorAll(".top-bar-link--sign-in").forEach(function (link) {
      if (getUser()) upgradeSignInLink(link);
    });
  }

  window.StarlingSession = {
    getUser: getUser,
    signIn: signIn,
    signOut: signOut,
    isSignedIn: isSignedIn,
    initTopBarAuth: initTopBarAuth,
    getRankLabel: getRankLabel,
    formatKaspaBalance: formatKaspaBalance,
    normalizeKaspaBalance: normalizeKaspaBalance,
    normalizeCredibility: normalizeCredibility,
    getPreparedSignature: getPreparedSignature,
    hasPreparedSignature: hasPreparedSignature,
    setPreparedSignature: setPreparedSignature,
    getSignatureFont: getSignatureFont,
    consolidateDonovanUserAccounts: consolidateDonovanUserAccounts,
    KASPA_SYMBOL: KASPA_SYMBOL,
    DEFAULT_NAME: DEFAULT_NAME,
    DEFAULT_RANK: DEFAULT_RANK,
    DEFAULT_CREDIBILITY: DEFAULT_CREDIBILITY,
  };

  function bootTopBarAuth() {
    initTopBarAuth();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTopBarAuth);
  } else {
    bootTopBarAuth();
  }

  window.addEventListener("pageshow", function (event) {
    if (event.persisted) bootTopBarAuth();
  });
})();
