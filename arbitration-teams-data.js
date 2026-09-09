(function () {
  var TEAMS = [
    {
      id: "starling-council",
      name: "Starling Council",
      desc: "Starling\u2019s official arbitration panel for complex disputes spanning contracts, workplaces, marketplaces, and software teams.",
      categories: ["business", "software", "labor", "consumer", "other"],
      members: 5,
      rating: 4.9,
      rank: 1,
      reviewCount: 92,
      casesResolved: 342,
      overturnedRulings: 4,
      signOffCount: 3,
      memberSince: "2019",
      comments: [
        {
          client: "Regional Co-op Alliance",
          date: "2025-12",
          text: "The council handled a multi-party treasury dispute with clarity. Every team walked away understanding the ruling.",
        },
        {
          client: "Open Commerce Guild",
          date: "2025-09",
          text: "Highest-quality written decisions we have seen on Starling. Worth the permissioned wait to join.",
        },
        {
          client: "Teachers Bulk Buy Network",
          date: "2025-05",
          text: "Resolved a long-running vendor conflict that two other panels could not finish. Professional throughout.",
        },
      ],
    },
    {
      id: "chen-neutral",
      name: "Chen Neutral Services",
      desc: "Solo arbitrator for vendor contracts, escrow releases, and freelance payment disputes.",
      categories: ["business", "consumer"],
      members: 1,
      rating: 4.4,
      rank: 2,
      reviewCount: 47,
      casesResolved: 128,
      memberSince: "2021",
      comments: [
        {
          client: "Bulk Buy Teachers",
          date: "2025-11",
          text: "Clear ruling on a vendor shortfall dispute. Both sides understood the outcome and kept working together.",
        },
        {
          client: "Handmade Market Sellers",
          date: "2025-08",
          text: "Fast turnaround on a booth-fee disagreement. Written decision was fair and easy to follow.",
        },
        {
          client: "Freelance Designers Guild",
          date: "2025-03",
          text: "Handled a contract scope fight without taking sides. Would choose this panel again.",
        },
      ],
    },
    {
      id: "river-city-contract",
      name: "River City Contract Review",
      desc: "Small partnership for co-op bylaws, supplier contracts, and staged payment releases.",
      categories: ["business", "consumer"],
      members: 4,
      rating: 4.4,
      rank: 3,
      reviewCount: 38,
      casesResolved: 96,
      memberSince: "2020",
      comments: [
        {
          client: "Corner Store Collective",
          date: "2025-10",
          text: "Sorted out a distributor payment split in one review cycle. Very professional panel.",
        },
        {
          client: "Mobile Food Truck Collective",
          date: "2025-06",
          text: "They read every message thread before deciding. Outcome felt balanced.",
        },
      ],
    },
    {
      id: "open-source-desk",
      name: "Open Source Dispute Desk",
      desc: "Pair of arbitrators focused on contributor agreements, licensing, and repo governance.",
      categories: ["software", "business"],
      members: 2,
      rating: 4.3,
      rank: 4,
      reviewCount: 31,
      casesResolved: 74,
      memberSince: "2022",
      comments: [
        {
          client: "Dev Co-op Austin",
          date: "2025-09",
          text: "Understood OSS licensing nuances better than any general mediator we tried before.",
        },
        {
          client: "Plugin Maintainers Union",
          date: "2025-04",
          text: "Fair process for a fork dispute. Comments from both teams were taken seriously.",
        },
      ],
    },
    {
      id: "fair-market-neutrals",
      name: "Fair Market Neutrals",
      desc: "Consumer marketplace disputes, refund policies, and buyer–seller disagreements.",
      categories: ["consumer", "business"],
      members: 2,
      rating: 4.3,
      rank: 5,
      reviewCount: 29,
      casesResolved: 81,
      memberSince: "2021",
      comments: [
        {
          client: "Parent Group Bulk Buy",
          date: "2025-12",
          text: "Resolved a refund policy argument without blowing up the group chat.",
        },
        {
          client: "Green Energy Buyers Club",
          date: "2025-07",
          text: "Patient with a heated seller dispute. Decision referenced our team bylaws directly.",
        },
      ],
    },
    {
      id: "startup-founders-neutral",
      name: "Startup Founders Neutral",
      desc: "Equity splits, vesting disagreements, and early co-founder disputes.",
      categories: ["business", "software"],
      members: 2,
      rating: 4.3,
      rank: 6,
      reviewCount: 26,
      casesResolved: 58,
      memberSince: "2022",
      comments: [
        {
          client: "SaaS Founders Circle",
          date: "2025-10",
          text: "Helped us untangle a vesting cliff fight before lawyers got involved.",
        },
      ],
    },
    {
      id: "midwest-workplace",
      name: "Midwest Workplace Panel",
      desc: "Three labor neutrals covering membership votes, role changes, and workplace agreements.",
      categories: ["labor", "other"],
      members: 3,
      rating: 4.2,
      rank: 7,
      reviewCount: 24,
      casesResolved: 67,
      memberSince: "2020",
      comments: [
        {
          client: "Warehouse Co-op Midwest",
          date: "2025-08",
          text: "Neutral on a shift-schedule vote challenge. Members accepted the result.",
        },
        {
          client: "Teachers Aide Network",
          date: "2025-01",
          text: "Sensitive membership removal case handled with care and clarity.",
        },
      ],
    },
    {
      id: "marketplace-integrity",
      name: "Marketplace Integrity Co-op",
      desc: "Four arbitrators sharing case load for platform seller disputes and chargebacks.",
      categories: ["consumer", "software"],
      members: 4,
      rating: 4.2,
      rank: 8,
      reviewCount: 22,
      casesResolved: 91,
      memberSince: "2019",
      comments: [
        {
          client: "Farmers Market Split Orders",
          date: "2025-05",
          text: "Good at marketplace chargeback cases. Explained the reasoning in plain language.",
        },
      ],
    },
    {
      id: "tech-escrow-appeals",
      name: "Tech Escrow Appeals",
      desc: "Software escrow, milestone disputes, and API/service-level disagreements.",
      categories: ["software", "business"],
      members: 2,
      rating: 4.2,
      rank: 9,
      reviewCount: 19,
      casesResolved: 44,
      memberSince: "2023",
      comments: [
        {
          client: "API Builders Guild",
          date: "2025-11",
          text: "Milestone release dispute settled with a clear payment schedule.",
        },
      ],
    },
    {
      id: "guild-workplace",
      name: "Guild Workplace Neutrals",
      desc: "Workplace panels for scheduling conflicts, compensation votes, and team removals.",
      categories: ["labor"],
      members: 3,
      rating: 4.1,
      rank: 10,
      reviewCount: 18,
      casesResolved: 52,
      memberSince: "2021",
      comments: [
        {
          client: "Crossing Guard Schedule Team",
          date: "2025-09",
          text: "Fair review of a volunteer removal appeal. Process felt transparent.",
        },
      ],
    },
    {
      id: "retail-buyers-panel",
      name: "Retail Buyers Panel",
      desc: "Bulk-buy and group-purchase disagreements between members and organizers.",
      categories: ["consumer", "business"],
      members: 3,
      rating: 4.4,
      rank: 11,
      reviewCount: 16,
      casesResolved: 49,
      memberSince: "2022",
      comments: [
        {
          client: "Home Office Co-op",
          date: "2025-06",
          text: "Organizer vs member pricing dispute resolved quickly.",
        },
      ],
    },
    {
      id: "patel-solo",
      name: "Patel Solo Arbitration",
      desc: "Independent reviewer for small-business partnership splits and handshake deals.",
      categories: ["business"],
      members: 1,
      rating: 4.4,
      rank: 12,
      reviewCount: 15,
      casesResolved: 36,
      memberSince: "2023",
      comments: [
        {
          client: "Community Garden Startup",
          date: "2025-04",
          text: "Solo practitioner but very thorough. Good for small partnership splits.",
        },
      ],
    },
    {
      id: "union-adjacent",
      name: "Union Adjacent Neutrals",
      desc: "Two arbitrators for informal workplace teams without formal union structures.",
      categories: ["labor", "other"],
      members: 2,
      rating: 4.3,
      rank: 13,
      reviewCount: 12,
      casesResolved: 31,
      memberSince: "2023",
      comments: [
        {
          client: "Trade Skills Apprenticeship",
          date: "2025-02",
          text: "Helpful on a mentor–apprentice disagreement. Practical recommendations.",
        },
      ],
    },
    {
      id: "general-community",
      name: "General Community Panel",
      desc: "Flexible neutrals for mixed disputes when teams need an outside voice quickly.",
      categories: ["other", "labor", "consumer"],
      members: 2,
      rating: 4.3,
      rank: 14,
      reviewCount: 11,
      casesResolved: 28,
      memberSince: "2022",
      comments: [
        {
          client: "Neighborhood Clean-Up Crew",
          date: "2025-07",
          text: "Took a messy interpersonal dispute and gave us a path forward.",
        },
      ],
    },
    {
      id: "neighborhood-mediation",
      name: "Neighborhood Mediation Pair",
      desc: "Local permissioned team for block associations and informal community groups.",
      categories: ["other"],
      members: 2,
      rating: 4.2,
      rank: 15,
      reviewCount: 9,
      casesResolved: 22,
      memberSince: "2024",
      comments: [
        {
          client: "Park Restoration Project",
          date: "2025-05",
          text: "Local team that understands neighborhood dynamics. Comments were constructive.",
        },
      ],
    },
    {
      id: "code-review-tribunal",
      name: "Code Review Tribunal",
      desc: "Single specialist for open-source bounty disputes and maintainer conflicts.",
      categories: ["software"],
      members: 1,
      rating: 4.2,
      rank: 16,
      reviewCount: 8,
      casesResolved: 19,
      memberSince: "2024",
      comments: [
        {
          client: "Bounty Hunters Co-op",
          date: "2025-03",
          text: "Niche expertise for maintainer conflicts. Decision was technically sound.",
        },
      ],
    },
  ];

  var CATEGORY_LABELS = {
    business: "Business & contracts",
    software: "Software and Coding",
    labor: "Labor & workplace",
    consumer: "Consumer & marketplace",
    other: "Other",
  };

  var CATEGORY_PRINCIPLES = {
    business:
      "Written agreements, payment records, and documented intent guide every ruling.",
    software:
      "Repository history, contribution logs, and licensing terms take priority over informal claims.",
    labor:
      "Membership votes, role changes, and workplace agreements are weighed against team bylaws.",
    consumer:
      "Refund policies, marketplace rules, and buyer–seller records inform balanced outcomes.",
    other:
      "Community context, shared goals, and prior team decisions shape neutral recommendations.",
  };

  function getCategories(team) {
    if (!team) return [];
    if (Array.isArray(team.categories) && team.categories.length) {
      return team.categories.slice();
    }
    if (team.category) return [team.category];
    return [];
  }

  function getCategoryLabel(categoryId) {
    return CATEGORY_LABELS[categoryId] || categoryId;
  }

  function teamHasCategory(team, categoryId) {
    if (!categoryId || categoryId === "all") return true;
    return getCategories(team).indexOf(categoryId) >= 0;
  }

  function renderCategoryTagsHtml(team) {
    return getCategories(team)
      .map(function (categoryId) {
        return (
          '<span class="join-tag join-tag--' +
          categoryId +
          '">' +
          getCategoryLabel(categoryId) +
          "</span>"
        );
      })
      .join("");
  }

  function getById(id) {
    for (var i = 0; i < TEAMS.length; i++) {
      if (TEAMS[i].id === id) return TEAMS[i];
    }
    return null;
  }

  function getPrinciples(team) {
    if (!team) return "";
    if (team.principles) return team.principles;
    var cats = getCategories(team);
    if (!cats.length) {
      return "Neutrality, transparency, and written clarity guide every decision.";
    }
    return cats
      .map(function (id) {
        return CATEGORY_PRINCIPLES[id];
      })
      .filter(Boolean)
      .join(" ");
  }

  function getDecisionApproach(team) {
    if (!team) return "";
    if (team.decisionApproach) return team.decisionApproach;
    if (team.members >= 2) {
      return (
        "This panel convenes " +
        team.members +
        " arbitrators who review evidence in parallel. Decisions are issued once a quorum agrees. Teams with multiple members complete standard rulings in under 2 hours on average."
      );
    }
    return "As a solo practitioner, every case receives independent review of submitted evidence before a written ruling is issued. Typical turnaround is within one business day.";
  }

  function getAvgDecisionTimeLabel(team) {
    if (!team) return "";
    if (team.avgDecisionTime) return team.avgDecisionTime;
    if (team.members >= 2) return "< 2 hrs";
    return "~24 hrs";
  }

  function hashSeed(str) {
    var h = 0;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  /** Max arbitrators who may sign off on one case, by panel-size rules. */
  function getMaxSignOffAllowed(panelSize) {
    var n = Math.max(1, Math.round(Number(panelSize) || 1));
    if (n <= 1) return 1;
    var pct = n > 5 ? 0.4 : 0.7;
    return Math.max(1, Math.floor(n * pct));
  }

  /**
   * How many arbitrators sign every case.
   * At least 1; at most 70% of the panel (40% when panel size > 5).
   */
  function getSignOffCount(team) {
    if (!team) return 1;
    var panelSize = Math.max(1, Math.round(Number(team.members) || 1));
    var maxAllowed = getMaxSignOffAllowed(panelSize);
    var raw =
      team.signOffCount != null
        ? Math.round(Number(team.signOffCount))
        : panelSize === 1
          ? 1
          : Math.max(1, maxAllowed);
    if (isNaN(raw) || raw < 1) raw = 1;
    return Math.min(raw, maxAllowed, panelSize);
  }

  function getSignOffLabel(team) {
    var panelSize = Math.max(1, Math.round(Number(team && team.members) || 1));
    var count = getSignOffCount(team);
    if (panelSize === 1) return "1 arbitrator";
    return count + " of " + panelSize;
  }

  /** Rulings later overturned by other courts (explicit or derived demo count). */
  function getOverturnedRulings(team) {
    if (!team) return 0;
    if (team.overturnedRulings != null) {
      return Math.max(0, Math.round(Number(team.overturnedRulings) || 0));
    }
    var cases = Math.max(0, Math.round(Number(team.casesResolved) || 0));
    if (!cases) return 0;
    var seed = hashSeed((team.id || team.name || "panel") + "::overturned");
    // Rare outcomes: about 0.4%–2.2% of cases, at least 0.
    var rate = 0.004 + (seed % 19) / 1000;
    return Math.min(cases, Math.floor(cases * rate));
  }

  /** Share of rulings that were never overturned by other courts. */
  function getNeverOverturnedPercent(team) {
    var cases = Math.max(0, Math.round(Number(team && team.casesResolved) || 0));
    if (!cases) return 100;
    var overturned = Math.min(cases, getOverturnedRulings(team));
    var kept = Math.max(0, cases - overturned);
    return Math.round((kept / cases) * 1000) / 10;
  }

  function getNeverOverturnedLabel(team) {
    var value = getNeverOverturnedPercent(team);
    if (Math.abs(value - Math.round(value)) < 0.05) {
      return Math.round(value) + "%";
    }
    return value.toFixed(1) + "%";
  }

  function renderFiveStarHtml(rating) {
    var value = Math.max(0, Math.min(5, Number(rating) || 0));
    var full = Math.floor(value + 0.25);
    if (full > 5) full = 5;
    var html = "";
    for (var i = 1; i <= 5; i++) {
      html +=
        '<span class="join-arb-star join-arb-star--' +
        (i <= full ? "full" : "empty") +
        '">★</span>';
    }
    return (
      '<span class="join-arb-rating" role="img" aria-label="' +
      value.toFixed(1) +
      ' out of 5 stars">' +
      '<span class="join-arb-rating-stars" aria-hidden="true">' +
      html +
      "</span>" +
      '<span class="join-arb-rating-value">' +
      value.toFixed(1) +
      "</span>" +
      "</span>"
    );
  }

  var JOINED_STORAGE_KEY = "starling-user-arbitration-teams";

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  function getSessionUser() {
    return window.StarlingSession && window.StarlingSession.getUser
      ? window.StarlingSession.getUser()
      : null;
  }

  function isSignedIn() {
    return !!(
      window.StarlingSession &&
      window.StarlingSession.isSignedIn &&
      window.StarlingSession.isSignedIn()
    );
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
    return (
      "u-" +
      String(user.name || "user")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32)
    );
  }

  function joinedStorageKey() {
    if (!isSignedIn()) return null;
    if (isDonovanOwner()) return JOINED_STORAGE_KEY;
    return JOINED_STORAGE_KEY + ":" + accountId();
  }

  function mergeJoinedLists(lists) {
    var byId = {};
    lists.forEach(function (list) {
      if (!Array.isArray(list)) return;
      list.forEach(function (entry) {
        if (!entry || !entry.id) return;
        var existing = byId[entry.id];
        if (!existing) {
          byId[entry.id] = entry;
          return;
        }
        var existingTime = new Date(existing.joinedAt || 0).getTime();
        var nextTime = new Date(entry.joinedAt || 0).getTime();
        if (nextTime >= existingTime) byId[entry.id] = Object.assign({}, existing, entry);
      });
    });
    return Object.keys(byId).map(function (id) {
      return byId[id];
    });
  }

  function consolidateDonovanJoinedTeams() {
    if (!isDonovanOwner()) return;
    var lists = [readJson(JOINED_STORAGE_KEY, [])];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key.indexOf(JOINED_STORAGE_KEY + ":") !== 0) continue;
        lists.push(readJson(key, []));
      }
    } catch (err) {
      /* ignore */
    }
    var merged = mergeJoinedLists(lists);
    writeJson(JOINED_STORAGE_KEY, merged);
    try {
      for (var j = localStorage.length - 1; j >= 0; j--) {
        var scoped = localStorage.key(j);
        if (scoped && scoped.indexOf(JOINED_STORAGE_KEY + ":") === 0) {
          localStorage.removeItem(scoped);
        }
      }
    } catch (err2) {
      /* ignore */
    }
  }

  function syncJoinedRoom(teamId) {
    if (!teamId) return;
    if (
      window.StarlingArbitrationRooms &&
      typeof window.StarlingArbitrationRooms.clearTeamRemoved === "function"
    ) {
      window.StarlingArbitrationRooms.clearTeamRemoved(teamId);
    }
    if (
      window.StarlingArbitrationRooms &&
      typeof window.StarlingArbitrationRooms.ensureArbitrationRoomsFromJoined ===
        "function"
    ) {
      window.StarlingArbitrationRooms.ensureArbitrationRoomsFromJoined();
    }
  }

  function snapshotTeam(team, joinedAt) {
    if (!team || !team.id) return null;
    return {
      id: team.id,
      name: team.name || "Arbitration group",
      desc: team.desc || "",
      categories: getCategories(team).slice(),
      members: team.members || 1,
      rating: team.rating || 0,
      rank: team.rank || null,
      reviewCount: team.reviewCount || 0,
      casesResolved: team.casesResolved || 0,
      memberSince: team.memberSince || null,
      source: "joined",
      joinedAt: joinedAt || new Date().toISOString(),
    };
  }

  function enrichJoinedTeam(entry) {
    if (!entry || !entry.id) return null;
    var catalog = getById(entry.id);
    var base = catalog
      ? snapshotTeam(catalog, entry.joinedAt)
      : Object.assign({}, entry);
    if (!base) return null;
    base.joinedAt = entry.joinedAt || base.joinedAt;
    base.source = entry.source || "joined";
    return base;
  }

  function getJoinedTeams() {
    if (isDonovanOwner()) consolidateDonovanJoinedTeams();
    ensureStarlingCouncilJoined();
    var key = joinedStorageKey();
    if (!key) return [];
    var stored = readJson(key, []);
    if (!Array.isArray(stored)) return [];
    return stored
      .map(enrichJoinedTeam)
      .filter(Boolean)
      .sort(function (a, b) {
        var aTime = new Date(a.joinedAt || 0).getTime();
        var bTime = new Date(b.joinedAt || 0).getTime();
        return bTime - aTime;
      });
  }

  var STARLING_COUNCIL_ID = "starling-council";

  function ensureStarlingCouncilJoined() {
    if (!isSignedIn()) return false;
    var key = joinedStorageKey();
    if (!key) return false;
    var list = readJson(key, []);
    if (!Array.isArray(list)) list = [];
    var already = list.some(function (entry) {
      return entry && entry.id === STARLING_COUNCIL_ID;
    });
    if (already) return false;
    return joinTeam(STARLING_COUNCIL_ID);
  }

  function isJoined(id) {
    if (!id) return false;
    return getJoinedTeams().some(function (team) {
      return team && team.id === id;
    });
  }

  function joinTeam(teamOrId) {
    if (!isSignedIn()) return false;
    if (isDonovanOwner()) consolidateDonovanJoinedTeams();
    var team =
      typeof teamOrId === "string" ? getById(teamOrId) : teamOrId;
    if (!team || !team.id) return false;
    var key = joinedStorageKey();
    if (!key) return false;
    var list = readJson(key, []);
    if (!Array.isArray(list)) list = [];
    var existingIndex = list.findIndex(function (entry) {
      return entry && entry.id === team.id;
    });
    var snapshot = snapshotTeam(
      team,
      existingIndex >= 0 && list[existingIndex]
        ? list[existingIndex].joinedAt
        : new Date().toISOString()
    );
    if (!snapshot) return false;
    if (existingIndex === -1) {
      list.unshift(snapshot);
    } else {
      list[existingIndex] = snapshot;
    }
    var saved = writeJson(key, list);
    if (saved) syncJoinedRoom(team.id);
    return saved;
  }

  function leaveTeam(id) {
    if (!id || !isSignedIn()) return false;
    if (isDonovanOwner()) consolidateDonovanJoinedTeams();
    var key = joinedStorageKey();
    if (!key) return false;
    var list = readJson(key, []);
    if (!Array.isArray(list)) return false;
    var next = list.filter(function (entry) {
      return entry && entry.id !== id;
    });
    if (next.length === list.length) return false;
    var saved = writeJson(key, next);
    if (
      saved &&
      window.StarlingArbitrationRooms &&
      typeof window.StarlingArbitrationRooms.removeTeam === "function"
    ) {
      window.StarlingArbitrationRooms.removeTeam(id);
    }
    return saved;
  }

  window.StarlingArbitrationTeams = {
    teams: TEAMS,
    categoryLabels: CATEGORY_LABELS,
    getCategories: getCategories,
    getCategoryLabel: getCategoryLabel,
    teamHasCategory: teamHasCategory,
    renderCategoryTagsHtml: renderCategoryTagsHtml,
    getById: getById,
    getPrinciples: getPrinciples,
    getDecisionApproach: getDecisionApproach,
    getAvgDecisionTimeLabel: getAvgDecisionTimeLabel,
    getMaxSignOffAllowed: getMaxSignOffAllowed,
    getSignOffCount: getSignOffCount,
    getSignOffLabel: getSignOffLabel,
    getOverturnedRulings: getOverturnedRulings,
    getNeverOverturnedPercent: getNeverOverturnedPercent,
    getNeverOverturnedLabel: getNeverOverturnedLabel,
    renderFiveStarHtml: renderFiveStarHtml,
    getJoinedTeams: getJoinedTeams,
    isJoined: isJoined,
    joinTeam: joinTeam,
    leaveTeam: leaveTeam,
    ensureStarlingCouncilJoined: ensureStarlingCouncilJoined,
    STARLING_COUNCIL_ID: STARLING_COUNCIL_ID,
  };
})();
