(function () {
  var ENDORSEMENTS = [
    {
      id: "helpful",
      symbol: "♥\uFE0E",
      label: "Helpful",
      unit: "votes",
      description:
        "Members voted that this person shows up for others and shares the workload.",
      min: 4,
      max: 62,
    },
    {
      id: "insightful",
      symbol: "☀\uFE0E",
      label: "Insightful",
      unit: "votes",
      description:
        "Members voted that their input in debates and priorities changed the outcome for the better.",
      min: 2,
      max: 54,
    },
    {
      id: "honest",
      symbol: "⚖\uFE0E",
      label: "Honest",
      unit: "votes",
      description:
        "Members voted that this person is straight with the group, even when it costs them.",
      min: 3,
      max: 58,
    },
    {
      id: "reliable",
      symbol: "⏱\uFE0E",
      label: "Reliable",
      unit: "votes",
      description:
        "Members voted that they meet deadlines and follow through on what they commit to.",
      min: 2,
      max: 50,
    },
    {
      id: "generous",
      symbol: "❦",
      label: "Generous",
      unit: "votes",
      description:
        "Members voted that this person gives time, money or goods beyond their share.",
      min: 0,
      max: 34,
    },
  ];

  var RECORD = [
    {
      id: "dealsCompleted",
      symbol: "✔\uFE0E",
      label: "Completed deals",
      unit: "deals",
      description: "Deals they took part in that closed and paid out in full.",
    },
    {
      id: "dealsWithdrawn",
      symbol: "↩\uFE0E",
      label: "Withdrawn deals",
      unit: "deals",
      description: "Deals they joined and then pulled out of before closing.",
    },
    {
      id: "disputesInvolved",
      symbol: "⚔\uFE0E",
      label: "Disputes involved",
      unit: "disputes",
      description:
        "Arbitrations they were named in, as either the claimant or the respondent.",
    },
    {
      id: "disputesWon",
      symbol: "★",
      label: "Disputes won",
      unit: "disputes",
      description: "Arbitrations that were decided in their favour.",
    },
    {
      id: "disputesLost",
      symbol: "✖\uFE0E",
      label: "Disputes lost",
      unit: "disputes",
      description: "Arbitrations that were decided against them.",
    },
  ];

  var ACHIEVEMENTS = [
    {
      id: "president",
      symbol: "♛",
      label: "President",
      unit: "terms",
      rankId: "president",
      description:
        "Times a group handed them more than two thirds of its votes, making them president.",
      min: 0,
      max: 3,
    },
    {
      id: "communityRep",
      symbol: "⚑",
      label: "Community representative",
      unit: "terms",
      rankId: "community-representative",
      description:
        "Times they were chosen to speak for a whole community rather than a single group.",
      min: 0,
      max: 4,
    },
    {
      id: "seniorRep",
      symbol: "✪",
      label: "Senior representative",
      unit: "terms",
      rankId: "senior-representative",
      description:
        "Times they held enough delegated votes to sit as a senior representative.",
      min: 0,
      max: 3,
    },
    {
      id: "founder",
      symbol: "⌂",
      label: "Groups founded",
      unit: "groups",
      description: "Groups they started and got off the ground.",
      min: 0,
      max: 3,
    },
    {
      id: "arbitrator",
      symbol: "§",
      label: "Arbitration panels",
      unit: "panels",
      description: "Panels they served on to arbitrate someone else's dispute.",
      min: 0,
      max: 9,
    },
    {
      id: "delegate",
      symbol: "☑\uFE0E",
      label: "Delegate mandates",
      unit: "mandates",
      rankId: "representative",
      description:
        "Times another member handed them their vote to carry on their behalf.",
      min: 0,
      max: 7,
    },
  ];

  function hashSeed(str) {
    var h = 0;
    var s = String(str || "starling");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function seededRandom(seed) {
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function seededCount(key, min, max) {
    if (max <= min) return min;
    return min + Math.floor(seededRandom(hashSeed(key)) * (max - min + 1));
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
        ch
      ];
    });
  }

  function rankIdFromLabel(rank) {
    return String(rank || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-");
  }

  function memberKey(member) {
    return String((member && (member.id || member.name)) || "member");
  }

  function readOverride(stats, id) {
    if (!stats) return null;
    var value = stats[id];
    return typeof value === "number" && isFinite(value) && value >= 0
      ? Math.round(value)
      : null;
  }

  /**
   * Counts are derived from the member key so a given member always shows the
   * same record until real endorsement and arbitration data is wired in.
   */
  function buildStats(member) {
    var key = memberKey(member);
    var stats = (member && member.stats) || null;
    var rankId = rankIdFromLabel(member && member.rank);
    var out = {};

    ENDORSEMENTS.forEach(function (def) {
      var override = readOverride(stats, def.id);
      out[def.id] =
        override == null
          ? seededCount(key + "::endorse::" + def.id, def.min, def.max)
          : override;
    });

    var completed = readOverride(stats, "dealsCompleted");
    if (completed == null) completed = seededCount(key + "::deals", 4, 68);
    var withdrawn = readOverride(stats, "dealsWithdrawn");
    if (withdrawn == null) {
      withdrawn = seededCount(
        key + "::withdrawn",
        0,
        Math.max(1, Math.round(completed * 0.14))
      );
    }
    var involved = readOverride(stats, "disputesInvolved");
    if (involved == null) {
      involved = seededCount(
        key + "::disputes",
        0,
        Math.max(1, Math.round(completed * 0.16))
      );
    }
    var lost = readOverride(stats, "disputesLost");
    if (lost == null) {
      lost = Math.round(involved * seededRandom(hashSeed(key + "::lost")) * 0.6);
    }
    lost = Math.min(lost, involved);
    var won = readOverride(stats, "disputesWon");
    if (won == null) won = involved - lost;
    won = Math.min(won, involved - lost);

    out.dealsCompleted = completed;
    out.dealsWithdrawn = withdrawn;
    out.disputesInvolved = involved;
    out.disputesWon = won;
    out.disputesLost = lost;

    ACHIEVEMENTS.forEach(function (def) {
      var override = readOverride(stats, def.id);
      var count =
        override == null
          ? seededCount(key + "::achieve::" + def.id, def.min, def.max)
          : override;
      // Someone currently holding a rank has held it at least once.
      if (override == null && def.rankId && def.rankId === rankId) {
        count = Math.max(1, count);
      }
      out[def.id] = count;
    });

    return out;
  }

  function badgeHtml(def, count) {
    var unit = def.unit || "votes";
    var plain =
      def.label + " — " + count + " " + unit + ". " + def.description;
    return (
      '<li class="profile-badge' +
      (count > 0 ? "" : " profile-badge--empty") +
      '" data-badge-tip="1" data-badge-label="' +
      escapeHtml(def.label) +
      '" data-badge-count="' +
      escapeHtml(count + " " + unit) +
      '" data-badge-desc="' +
      escapeHtml(def.description) +
      '" tabindex="0" aria-label="' +
      escapeHtml(plain) +
      '">' +
      '<span class="profile-badge-symbol" aria-hidden="true">' +
      escapeHtml(def.symbol) +
      "</span>" +
      '<span class="profile-badge-count">' +
      escapeHtml(count) +
      "</span>" +
      "</li>"
    );
  }

  function groupHtml(title, defs, stats) {
    return (
      '<section class="profile-badge-group">' +
      '<h4 class="profile-badge-group-title">' +
      escapeHtml(title) +
      "</h4>" +
      '<ul class="profile-badge-row">' +
      defs
        .map(function (def) {
          return badgeHtml(def, stats[def.id] || 0);
        })
        .join("") +
      "</ul>" +
      "</section>"
    );
  }

  function sectionsHtml(member) {
    var stats = buildStats(member);
    return (
      '<div class="profile-hover-card-badges">' +
      groupHtml("Endorsements", ENDORSEMENTS, stats) +
      groupHtml("Record", RECORD, stats) +
      groupHtml("Achievements", ACHIEVEMENTS, stats) +
      "</div>"
    );
  }

  var tipEl = null;

  function ensureTipEl() {
    if (tipEl) return tipEl;
    tipEl = document.createElement("div");
    tipEl.className = "profile-badge-tip";
    tipEl.setAttribute("role", "tooltip");
    tipEl.hidden = true;
    tipEl.innerHTML =
      '<p class="profile-badge-tip-title"></p>' +
      '<p class="profile-badge-tip-count"></p>' +
      '<p class="profile-badge-tip-desc"></p>';
    document.body.appendChild(tipEl);
    return tipEl;
  }

  function hideTooltip() {
    if (tipEl) tipEl.hidden = true;
  }

  function showTooltip(badgeEl) {
    if (!badgeEl) return;
    var tip = ensureTipEl();
    tip.querySelector(".profile-badge-tip-title").textContent =
      badgeEl.getAttribute("data-badge-label") || "";
    tip.querySelector(".profile-badge-tip-count").textContent =
      badgeEl.getAttribute("data-badge-count") || "";
    tip.querySelector(".profile-badge-tip-desc").textContent =
      badgeEl.getAttribute("data-badge-desc") || "";

    tip.hidden = false;
    var margin = 8;
    var rect = badgeEl.getBoundingClientRect();
    var tipRect = tip.getBoundingClientRect();
    // Sit beside the card so the tooltip never covers the profile it describes.
    var cardEl = badgeEl.closest(".profile-hover-card");
    var cardRect = cardEl ? cardEl.getBoundingClientRect() : rect;

    var left = cardRect.right + margin;
    if (left + tipRect.width > window.innerWidth - margin) {
      left = cardRect.left - tipRect.width - margin;
    }
    if (left < margin) {
      left = Math.max(
        margin,
        Math.min(
          rect.left + rect.width / 2 - tipRect.width / 2,
          window.innerWidth - tipRect.width - margin
        )
      );
    }

    var top = rect.top + rect.height / 2 - tipRect.height / 2;
    if (top + tipRect.height > window.innerHeight - margin) {
      top = window.innerHeight - tipRect.height - margin;
    }
    if (top < margin) top = margin;

    tip.style.left = left + window.scrollX + "px";
    tip.style.top = top + window.scrollY + "px";
  }

  function bindTooltips(cardEl) {
    if (!cardEl || cardEl.getAttribute("data-badge-tips-bound") === "1") return;
    cardEl.setAttribute("data-badge-tips-bound", "1");

    cardEl.addEventListener("mouseover", function (event) {
      var badge = event.target.closest("[data-badge-tip]");
      if (badge) showTooltip(badge);
    });
    cardEl.addEventListener("mouseout", function (event) {
      var badge = event.target.closest("[data-badge-tip]");
      if (!badge) return;
      var next = event.relatedTarget;
      if (next && badge.contains(next)) return;
      hideTooltip();
    });
    cardEl.addEventListener("focusin", function (event) {
      var badge = event.target.closest("[data-badge-tip]");
      if (badge) showTooltip(badge);
    });
    cardEl.addEventListener("focusout", function (event) {
      if (event.target.closest("[data-badge-tip]")) hideTooltip();
    });
  }

  window.StarlingProfileBadges = {
    ENDORSEMENTS: ENDORSEMENTS,
    RECORD: RECORD,
    ACHIEVEMENTS: ACHIEVEMENTS,
    buildStats: buildStats,
    sectionsHtml: sectionsHtml,
    bindTooltips: bindTooltips,
    hideTooltip: hideTooltip,
  };
})();
