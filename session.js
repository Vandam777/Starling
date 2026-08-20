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
    if (!trimmed) return "";
    if (trimmed.toLowerCase() === DEFAULT_NAME.toLowerCase()) {
      return DEFAULT_NAME;
    }
    return trimmed;
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function slugifyUserId(seed) {
    var base = String(seed || "user")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32);
    return "u-" + (base || "user");
  }

  function isDonovanIdentity(name, email, id) {
    if (id === CANONICAL_USER_ID) return true;
    var n = String(name || "").trim().toLowerCase();
    if (n === DEFAULT_NAME.toLowerCase()) return true;
    var e = normalizeEmail(email);
    if (!e) return false;
    if (e.indexOf("donovan@") === 0) return true;
    return e.split("@")[0] === "donovan";
  }

  function isDonovanUser(data) {
    return !!(
      data && isDonovanIdentity(data.name, data.email, data.id)
    );
  }

  function isDonovanSession() {
    return isDonovanUser(readSession());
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

  function isPreservedUserStorageKey(key) {
    return (
      key === STORAGE_KEY ||
      key === CANONICAL_BACKUP_KEY ||
      key.indexOf("starling-user-teams") === 0 ||
      // Donovan's joined arbitration catalog (My Arbitration Groups).
      key.indexOf("starling-user-arbitration-teams") === 0
    );
  }

  function removeDuplicateUserStorageKeys() {
    try {
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var key = localStorage.key(i);
        if (!key || key.indexOf("starling-user") !== 0) continue;
        if (isPreservedUserStorageKey(key)) continue;
        localStorage.removeItem(key);
      }
    } catch (err) {
      /* ignore */
    }
  }

  function consolidateDonovanUserAccounts(options) {
    options = options || {};
    var active = readJsonKey(STORAGE_KEY);

    // Never rewrite a non-Donovan signed-in session into Donovan.
    if (
      active &&
      !isDonovanUser(active) &&
      !options.restoreSession
    ) {
      return null;
    }

    var hasActiveDonovanSession = !!(active && isDonovanUser(active));
    var merged = hasActiveDonovanSession ? active : null;
    var backup = readJsonKey(CANONICAL_BACKUP_KEY);
    if (backup && isDonovanUser(backup)) {
      merged = mergeUserRecords(merged, backup);
    }

    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key.indexOf("starling-user") !== 0) continue;
        // Skip team/arbitration stores — they are not user session records.
        if (isPreservedUserStorageKey(key) && key !== STORAGE_KEY && key !== CANONICAL_BACKUP_KEY) {
          continue;
        }
        if (key === STORAGE_KEY || key === CANONICAL_BACKUP_KEY) {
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

    if (hasActiveDonovanSession || options.restoreSession) {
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

  function writeSession(name, rank, extras) {
    extras = extras || {};
    var existing = readSession();
    var asDonovan = isDonovanIdentity(name, extras.email, extras.id);
    var sameAccount =
      existing &&
      ((extras.id && existing.id === extras.id) ||
        (asDonovan && isDonovanUser(existing)) ||
        (!asDonovan &&
          extras.email &&
          normalizeEmail(existing.email) === normalizeEmail(extras.email)));
    writeSessionData({
      id: extras.id || (asDonovan ? CANONICAL_USER_ID : slugifyUserId(extras.email || name)),
      name: asDonovan ? DEFAULT_NAME : name,
      email: extras.email || (sameAccount && existing.email) || null,
      rank: rank || DEFAULT_RANK,
      credibility:
        sameAccount && existing && existing.credibility
          ? existing.credibility
          : normalizeCredibility(asDonovan ? DEFAULT_CREDIBILITY : null),
      kaspaBalance:
        sameAccount && existing && typeof existing.kaspaBalance === "number"
          ? existing.kaspaBalance
          : seedKaspaBalance(asDonovan ? DEFAULT_NAME : name),
      digitalSignature:
        sameAccount && existing ? existing.digitalSignature || null : null,
      signatureFont:
        sameAccount && existing ? existing.signatureFont || null : null,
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

  function signIn(nameOrOptions, rank) {
    var options =
      nameOrOptions && typeof nameOrOptions === "object" ? nameOrOptions : null;
    var rawName = options ? options.name : nameOrOptions;
    var email = options ? normalizeEmail(options.email) : "";
    var userRank = (options && options.rank) || rank || DEFAULT_RANK;
    var inferredName =
      normalizeUserName(rawName) ||
      (email ? email.split("@")[0] : "") ||
      DEFAULT_NAME;
    var displayName = normalizeUserName(inferredName) || inferredName;
    var asDonovan = isDonovanIdentity(displayName, email, null);

    if (asDonovan) {
      consolidateDonovanUserAccounts({ restoreSession: true });
      if (
        window.StarlingUserTeams &&
        window.StarlingUserTeams.restoreDonovanCanonicalTeams
      ) {
        window.StarlingUserTeams.restoreDonovanCanonicalTeams();
      }
      writeSession(DEFAULT_NAME, userRank, {
        id: CANONICAL_USER_ID,
        email: email || null,
      });
    } else {
      writeSession(displayName, userRank, {
        id: slugifyUserId(email || displayName),
        email: email || null,
      });
    }

    return readSession();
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
    dropdown.innerHTML =
      '<div class="top-bar-user-dropdown-head">' +
      '<p class="top-bar-user-dropdown-name">' +
      escapeHtml(name) +
      "</p>" +
      '<div class="top-bar-user-rank-row">' +
      '<p class="top-bar-user-rank">' +
      escapeHtml(rankLabel) +
      "</p>" +
      "</div>" +
      credBadge +
      "</div>" +
      '<a class="top-bar-user-item" href="profile.html" role="menuitem">Profile</a>' +
      '<a class="top-bar-user-item" href="profile.html#history" role="menuitem">Account history</a>' +
      '<a class="top-bar-user-item" href="my-teams.html" role="menuitem">My teams</a>' +
      '<a class="top-bar-user-item" href="profile.html#settings" role="menuitem">Settings</a>' +
      '<button type="button" class="top-bar-user-item top-bar-user-item--logout" role="menuitem" data-sign-out>Log out</button>';

    wrap.appendChild(trigger);
    wrap.appendChild(dropdown);

    dropdown.querySelector("[data-sign-out]")?.addEventListener("click", function (e) {
      e.preventDefault();
      signOut();
      window.location.href = "index.html";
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
    if (isDonovanSession()) {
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
    isDonovanSession: isDonovanSession,
    isDonovanUser: isDonovanUser,
    isDonovanIdentity: isDonovanIdentity,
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
    CANONICAL_USER_ID: CANONICAL_USER_ID,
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
