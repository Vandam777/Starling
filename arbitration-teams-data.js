(function () {
  var TEAMS = [
    {
      id: "starling-council",
      name: "Starling Council",
      seedJoined: true,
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
    {
      id: "safe-arrival-taxi-watch",
      name: "Safe Arrival Taxi Watch",
      desc: "Riders and neighborhood volunteers confirm passengers reach their destination, run driver checkups, and keep a shared reputation ledger for local taxi companies.",
      categories: ["transport", "consumer"],
      members: 6,
      rating: 4.6,
      rank: 17,
      reviewCount: 54,
      casesResolved: 187,
      memberSince: "2021",
      comments: [
        {
          client: "Kingston Night Shift Riders",
          date: "2026-08",
          text: "They called to confirm I made it home and documented the driver who took a long cut. Reputation record was updated the same night.",
        },
        {
          client: "Cherry Gardens Taxi Co-op",
          date: "2026-04",
          text: "Fair checkup process. Drivers with clean drop-off logs stayed listed; a repeat no-show was stood down.",
        },
        {
          client: "Hospital Shift Share",
          date: "2025-12",
          text: "Destination check-ins are simple and take the fear out of late rides. Would use this panel again.",
        },
      ],
    },
    {
      id: "night-cab-safety-desk",
      name: "Night Cab Safety Desk",
      desc: "Late-night taxi check-ins: destination confirmation, driver ID verification, and rapid review when a fare goes off route or a rider does not arrive.",
      categories: ["transport", "consumer", "other"],
      members: 4,
      rating: 4.5,
      rank: 18,
      reviewCount: 41,
      casesResolved: 132,
      memberSince: "2022",
      comments: [
        {
          client: "Campus Night Ride Circle",
          date: "2026-07",
          text: "They stayed on the line until the driver pulled up at the dorm. Off-route complaint was ruled in two hours.",
        },
        {
          client: "Airport Workers Taxi Pool",
          date: "2026-01",
          text: "Clear driver ID check before we got in. Reputation notes on the night fleet actually match what we see on the road.",
        },
      ],
    },
    {
      id: "city-taxi-reputation",
      name: "City Taxi Reputation Co-op",
      desc: "Taxi companies and rider groups share driver standing, incident reports, and safe-drop records so a banned driver cannot hop to another cab office in the same area.",
      categories: ["transport", "business", "consumer"],
      members: 8,
      rating: 4.4,
      rank: 19,
      reviewCount: 36,
      casesResolved: 164,
      memberSince: "2020",
      comments: [
        {
          client: "Downtown Yellow Dispatch",
          date: "2026-06",
          text: "They kept our company honest without smearing drivers. Shared reputation file stopped a repeat fare-skip from joining a rival stand.",
        },
        {
          client: "Riverside Passenger Watch",
          date: "2025-11",
          text: "Incident reports are written in plain language. Passengers and owners both understood the outcome.",
        },
      ],
    },
    {
      id: "airport-queue-taxi-neutrals",
      name: "Airport Queue Taxi Neutrals",
      desc: "Airport taxi stands: queue order, overcharging, destination safety, and driver fitness checkups before long trips out of the terminal.",
      categories: ["transport", "consumer"],
      members: 3,
      rating: 4.3,
      rank: 20,
      reviewCount: 22,
      casesResolved: 78,
      memberSince: "2023",
      comments: [
        {
          client: "Terminal 2 Taxi Line",
          date: "2026-05",
          text: "Queue-cutting dispute was settled before the next flight wave. Driver still had to complete the destination check.",
        },
        {
          client: "Long-Haul Fare Group",
          date: "2025-09",
          text: "Overcharge case referenced the posted airport rate card. We arrived, they confirmed, and the fare was adjusted.",
        },
      ],
    },
    {
      id: "nyc-visitor-taxi-watch",
      name: "NYC Visitor Taxi Watch",
      seedJoined: true,
      desc: "New York travelers and hotel guests: Manhattan hotel-to-airport drops, destination confirmation, and a shared reputation ledger for yellow cabs and livery serving visitors.",
      categories: ["transport", "consumer"],
      members: 35,
      rating: 4.7,
      rank: 21,
      reviewCount: 48,
      casesResolved: 156,
      memberSince: "2021",
      city: "New York",
      lat: 40.758,
      lng: -73.9855,
      comments: [
        {
          client: "Midtown Hotel Guest Circle",
          date: "2026-08",
          text: "They confirmed I reached JFK from a Times Square hotel and flagged a driver who refused the meter. The reputation file was updated before my return trip.",
        },
        {
          client: "Broadway Week Visitors",
          date: "2026-03",
          text: "Late show let-out in Manhattan. Checkup was quick and the cab that showed had a clean New York standing.",
        },
      ],
    },
    {
      id: "penn-station-traveler-cab",
      name: "Penn Station Traveler Cab Desk",
      desc: "Rail and bus arrivals at Penn Station and Port Authority: driver ID checkups before the ride, hotel safe-drop confirmation, and New York driver reputation tracking for out-of-town travelers.",
      categories: ["transport", "consumer", "other"],
      members: 4,
      rating: 4.5,
      rank: 22,
      reviewCount: 33,
      casesResolved: 119,
      memberSince: "2022",
      city: "New York",
      lat: 40.7506,
      lng: -73.9935,
      comments: [
        {
          client: "Amtrak Weekend Group",
          date: "2026-07",
          text: "Got off at Penn with luggage. They verified the driver, then called when we reached the hotel on 34th. Off-route complaint was closed that night.",
        },
        {
          client: "Port Authority Night Arrivals",
          date: "2026-01",
          text: "Bus got in after midnight. Driver ID matched the New York reputation list and they confirmed we made it to Harlem.",
        },
      ],
    },
    {
      id: "nyc-outer-borough-travelers",
      name: "NYC Outer-Borough Traveler Safety",
      desc: "Visitors staying in Brooklyn, Queens, and the Bronx: destination check-ins after the tunnel or bridge, late airport pickups, and local taxi-company reputation so travelers get to their lodging safely.",
      categories: ["transport", "consumer"],
      members: 6,
      rating: 4.4,
      rank: 23,
      reviewCount: 29,
      casesResolved: 98,
      memberSince: "2023",
      city: "New York",
      lat: 40.6928,
      lng: -73.9903,
      comments: [
        {
          client: "Williamsburg Guest House",
          date: "2026-06",
          text: "Airport pickup into Brooklyn. They stayed on until we were at the door and logged a driver who argued the tunnel toll.",
        },
        {
          client: "Astoria Family Visit",
          date: "2025-12",
          text: "Queens drop after a long flight. Checkup was plain English and the cab office's standing in the area actually matched what we saw.",
        },
      ],
    },
  ];

  var CATEGORY_LABELS = {
    business: "Business & contracts",
    software: "Software and Coding",
    labor: "Labor & workplace",
    consumer: "Consumer & marketplace",
    transport: "Taxi & transport",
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
    transport:
      "Safe arrival, driver checkups, and shared reputation records come before fare arguments.",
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
  var REMOVED_JOINED_KEY = "starling-removed-arbitration-team-ids";
  var ORDER_KEY = "starling-user-arbitration-order";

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

  function persistStore() {
    if (window.StarlingStore && typeof window.StarlingStore.flush === "function") {
      window.StarlingStore.flush();
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      persistStore();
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
    return writeJson(key, ids);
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

  function writeJoinedInOrder(order) {
    var key = joinedStorageKey();
    if (!key) return false;
    var stored = readJson(key, []);
    if (!Array.isArray(stored)) stored = [];
    var byId = {};
    stored.forEach(function (entry) {
      if (entry && entry.id) byId[entry.id] = entry;
    });
    var next = [];
    var seen = {};
    (order || []).forEach(function (id) {
      if (!id || seen[id] || !byId[id]) return;
      seen[id] = true;
      next.push(byId[id]);
    });
    stored.forEach(function (entry) {
      if (!entry || !entry.id || seen[entry.id]) return;
      seen[entry.id] = true;
      next.push(entry);
    });
    return writeJson(key, next);
  }

  function moveJoinedTeam(id, delta) {
    if (!id || !delta) return false;
    var items = getJoinedTeams();
    var order = normalizeOrderIds(readOrderIds(), items);
    var i = order.indexOf(id);
    var j = i + delta;
    if (i < 0 || j < 0 || j >= order.length) return false;
    var swap = order[i];
    order[i] = order[j];
    order[j] = swap;
    writeOrderIds(order);
    return writeJoinedInOrder(order);
  }

  function readRemovedJoinedIds() {
    var ids = readJson(REMOVED_JOINED_KEY, []);
    return Array.isArray(ids) ? ids.filter(Boolean) : [];
  }

  function isJoinedRemoved(id) {
    if (!id) return false;
    return readRemovedJoinedIds().indexOf(id) !== -1;
  }

  function markJoinedRemoved(id) {
    if (!id) return;
    var removed = readRemovedJoinedIds();
    if (removed.indexOf(id) === -1) {
      removed.push(id);
      writeJson(REMOVED_JOINED_KEY, removed);
    }
  }

  function clearJoinedRemoved(id) {
    if (!id) return;
    var next = readRemovedJoinedIds().filter(function (entry) {
      return entry !== id;
    });
    writeJson(REMOVED_JOINED_KEY, next);
  }

  function filterRemovedJoined(list) {
    if (!Array.isArray(list)) return [];
    var removed = {};
    readRemovedJoinedIds().forEach(function (id) {
      if (id) removed[id] = true;
    });
    return list.filter(function (entry) {
      return entry && entry.id && !removed[entry.id];
    });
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
    var merged = filterRemovedJoined(mergeJoinedLists(lists));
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

  function ensureSeedJoined() {
    if (!isSignedIn()) return;
    var key = joinedStorageKey();
    if (!key) return;
    var list = readJson(key, []);
    if (!Array.isArray(list)) list = [];
    var have = {};
    list.forEach(function (entry) {
      if (entry && entry.id) have[entry.id] = true;
    });
    var added = false;
    TEAMS.forEach(function (team) {
      if (!team || !team.id || !team.seedJoined || have[team.id]) return;
      if (isJoinedRemoved(team.id)) return;
      var snapshot = snapshotTeam(team, "2026-09-17T00:00:00.000Z");
      if (!snapshot) return;
      list.unshift(snapshot);
      have[team.id] = true;
      added = true;
    });
    if (added) writeJson(key, list);
  }

  function getJoinedTeams() {
    if (isDonovanOwner()) consolidateDonovanJoinedTeams();
    ensureSeedJoined();
    var key = joinedStorageKey();
    if (!key) return [];
    var stored = filterRemovedJoined(readJson(key, []));
    if (!Array.isArray(stored)) return [];
    return applyOrder(stored.map(enrichJoinedTeam).filter(Boolean));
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
    clearJoinedRemoved(team.id);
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
    markJoinedRemoved(id);
    dropOrderId(id);
    if (next.length === list.length) {
      persistStore();
      return true;
    }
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
    moveJoinedTeam: moveJoinedTeam,
  };
})();
