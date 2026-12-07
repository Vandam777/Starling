(function () {
  var AVATAR_COLORS = ["#000000", "#2563eb", "#db2777", "#059669"];

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }
  var CARD_ICON_STAR = '<svg class="profile-medallion-card-ability-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2l2.4 5.7 6.1.6-4.6 3.9 1.4 6-5.3-3.2L5.7 18.2l1.4-6L2.5 8.3l6.1-.6L12 2z"/></svg>';
  var CARD_ICON_REP_OLD = '<svg class="profile-medallion-card-ability-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 3.2a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6zm-6.2 1.6a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zm12.4 0a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM8.1 11.4c0-2.1 1.7-3.6 3.9-3.6s3.9 1.5 3.9 3.6v2.1H8.1v-2.1zM3.2 12.2c0-1.6 1.3-2.8 3.1-2.8.7 0 1.4.2 1.9.7-1 .7-1.6 1.8-1.6 3v1.2H3.2v-2.1zm14.5-2.8c1.8 0 3.1 1.2 3.1 2.8v2.1h-3.4V13.1c0-1.2-.6-2.3-1.6-3 .5-.5 1.2-.7 1.9-.7z"/></svg>';
  /* Bold, simple "three members" glyph for Rep: one lead figure, two behind. */
  var CARD_ICON_REP = '<svg class="profile-medallion-card-ability-icon is-rep" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="currentColor"><circle cx="5" cy="8.6" r="2.7"/><circle cx="19" cy="8.6" r="2.7"/><path d="M0.6 19.5c0-3.4 2-5.6 4.4-5.6s4.4 2.2 4.4 5.6z"/><path d="M14.6 19.5c0-3.4 2-5.6 4.4-5.6s4.4 2.2 4.4 5.6z"/><circle cx="12" cy="7" r="3.4" stroke="#fff" stroke-width="1.2"/><path d="M5.9 21.4c0-4.3 2.7-7.1 6.1-7.1s6.1 2.8 6.1 7.1z" stroke="#fff" stroke-width="1.2"/></g></svg>';
  function renderCardAbility(m) {
    return '<span class="profile-medallion-card-ability">' +
      (m.cardAbilityIcon === "rep" ? CARD_ICON_REP_OLD : CARD_ICON_STAR) +
      (m.cardAbilityLabel
        ? '<span class="profile-medallion-card-ability-copy"><span class="profile-medallion-card-ability-label">' +
          escapeHtml(m.cardAbilityLabel) +
          '</span><span class="profile-medallion-card-ability-text">' +
          escapeHtml(m.cardAbility || "") +
          "</span></span>"
        : escapeHtml(m.cardAbility || "")) +
      "</span>";
  }
  function renderCardAbilities(list) {
    var html = '<span class="profile-medallion-card-abilities">';
    for (var i = 0; i < list.length; i++) {
      var a = list[i] || {};
      html += '<span class="profile-medallion-card-ability">' +
        (a.icon === "rep" ? CARD_ICON_REP : CARD_ICON_STAR) +
        '<span class="profile-medallion-card-ability-line">' +
        (a.label ? '<span class="profile-medallion-card-ability-label">' + escapeHtml(a.label) + "</span> " : "") +
        escapeHtml(a.text || "") +
        "</span></span>";
    }
    return html + "</span>";
  }


  function teamIconSpan(className, team, color) {
    var iconHtml =
      window.StarlingUserTeams && window.StarlingUserTeams.teamIconInnerHtml
        ? window.StarlingUserTeams.teamIconInnerHtml(team)
        : escapeHtml((team && team.emoji) || "🐦");
    var iconClass =
      window.StarlingUserTeams && window.StarlingUserTeams.teamIconClassNames
        ? window.StarlingUserTeams.teamIconClassNames(className, team)
        : className;
    return (
      '<span class="' +
      escapeHtml(iconClass) +
      '" style="background:' +
      escapeHtml(color || (team && team.color) || "#000000") +
      '20">' +
      iconHtml +
      "</span>"
    );
  }

  function getCredibility(user) {
    if (window.StarlingCredibility) {
      return window.StarlingCredibility.normalize(
        user && user.credibility ? user.credibility : null
      );
    }
    return { tier: "green", stars: 3 };
  }

  function getMemberFromTeams(teams, memberId) {
    if (!teams || !memberId) return null;
    for (var t = 0; t < teams.length; t++) {
      var members = teams[t].members || [];
      for (var m = 0; m < members.length; m++) {
        if (members[m].id === memberId) return members[m];
      }
    }
    return null;
  }

  function findMemberVisual(teams, memberId) {
    var emoji = "🐦";
    var color = AVATAR_COLORS[0];
    var cred = null;
    var member = getMemberFromTeams(teams, memberId);
    if (!member) return { emoji: emoji, color: color, cred: cred };
    emoji = member.emoji || emoji;
    color = member.color || color;
    if (member.credibility) cred = getCredibility(member);
    return { emoji: emoji, color: color, cred: cred };
  }

  function getQueryParam(key) {
    try {
      return new URLSearchParams(window.location.search).get(key);
    } catch (e) {
      return null;
    }
  }

  function uniqueTeamsForMember(teams, memberId) {
    return (teams || []).filter(function (team) {
      return (team.members || []).some(function (member) {
        return member && member.id === memberId;
      });
    });
  }

  function renderTierLadder(cred) {
    var ladder = document.getElementById("profile-tier-ladder");
    if (!ladder || !window.StarlingCredibility) return;

    var c = getCredibility({ credibility: cred });
    var tiers = window.StarlingCredibility.TIERS;
    var labels = window.StarlingCredibility.TIER_LABELS;
    var colors = window.StarlingCredibility.TIER_COLORS;
    var currentIdx = tiers.indexOf(c.tier);

    ladder.innerHTML = tiers
      .map(function (tier, idx) {
        var isCurrent = idx === currentIdx;
        var isComplete = idx < currentIdx;
        var stars =
          isCurrent && c.stars > 0 ? c.stars : isComplete ? 7 : 0;
        var dots = "";
        for (var i = 0; i < 7; i++) {
          dots +=
            '<span style="color:' +
            (i < stars ? colors[tier] : "#d4d4d4") +
            '">★</span>';
        }
        var note = isComplete ? "Complete" : isCurrent ? c.stars + "/7" : "—";
        return (
          '<div class="profile-tier-step' +
          (isCurrent ? " is-current" : "") +
          (isComplete ? " is-complete" : "") +
          '">' +
          '<span class="profile-tier-dots" aria-hidden="true">' +
          dots +
          "</span>" +
          '<span class="profile-tier-label">' +
          escapeHtml(labels[tier]) +
          " stars</span>" +
          '<span class="profile-tier-note">' +
          escapeHtml(note) +
          "</span></div>"
        );
      })
      .join("");
  }

  function renderStarsStat(cred) {
    var el = document.getElementById("stat-stars");
    if (!el || !window.StarlingCredibility) return;
    var c = getCredibility({ credibility: cred });
    var color = window.StarlingCredibility.TIER_COLORS[c.tier];
    var html = "";
    for (var i = 0; i < c.stars; i++) {
      html += '<span style="color:' + color + '">★</span>';
    }
    if (c.stars === 0) html = '<span style="color:#d4d4d4">—</span>';
    el.innerHTML = html;
  }

  function renderTeams(teams) {
    var tbody = document.getElementById("profile-teams-body");
    var empty = document.getElementById("profile-teams-empty");
    var table = document.getElementById("profile-teams-table");
    if (!tbody) return;

    if (!teams.length) {
      tbody.innerHTML = "";
      if (empty) empty.hidden = false;
      if (table) table.hidden = true;
      return;
    }
    if (empty) empty.hidden = true;
    if (table) table.hidden = false;

    tbody.innerHTML = teams
      .map(function (team) {
        return (
          "<tr>" +
          '<td><div class="profile-team-cell">' +
          teamIconSpan("profile-team-emoji", team, team.color) +
          '<a class="profile-team-link" href="' +
          escapeHtml(team.href) +
          '">' +
          escapeHtml(team.name) +
          "</a></div></td>" +
          "<td>" +
          escapeHtml(team.rankLabel) +
          "</td>" +
          "<td>" +
          escapeHtml(String(team.memberCount)) +
          "</td></tr>"
        );
      })
      .join("");
  }

  function renderDeals(deals, formatDate) {
    var list = document.getElementById("profile-deal-list");
    if (!list) return;

    list.innerHTML = deals
      .slice()
      .reverse()
      .map(function (deal) {
        var badgeClass =
          deal.status === "success"
            ? "success"
            : deal.status === "partial"
              ? "partial"
              : "unsuccessful";
        var ptsClass = deal.pointsDelta >= 0 ? "pos" : "neg";
        var ptsSign = deal.pointsDelta >= 0 ? "+" : "";
        var starNote =
          deal.starDelta > 0
            ? " · +1 star toward next tier"
            : deal.starDelta < 0
              ? " · star progress adjusted"
              : "";
        return (
          '<li class="profile-deal-item">' +
          "<div>" +
          '<p class="profile-deal-title">' +
          escapeHtml(deal.title) +
          "</p>" +
          '<p class="profile-deal-meta">' +
          escapeHtml(deal.teamEmoji + " " + deal.teamName) +
          " · " +
          escapeHtml(formatDate(deal.date)) +
          "</p></div>" +
          '<span class="profile-deal-badge profile-deal-badge--' +
          badgeClass +
          '">' +
          escapeHtml(deal.status) +
          "</span>" +
          '<span class="profile-deal-points profile-deal-points--' +
          ptsClass +
          '">' +
          ptsSign +
          deal.pointsDelta +
          " rank points" +
          escapeHtml(starNote) +
          "</span></li>"
        );
      })
      .join("");
  }

  function renderAnalyticsBreakdown(stats) {
    var wrap = document.getElementById("profile-analytics-breakdown");
    if (!wrap) return;
    var gained = stats.deals.reduce(function (s, d) {
      return s + (d.pointsDelta > 0 ? d.pointsDelta : 0);
    }, 0);
    var lost = stats.deals.reduce(function (s, d) {
      return s + (d.pointsDelta < 0 ? Math.abs(d.pointsDelta) : 0);
    }, 0);
    wrap.innerHTML =
      '<div class="profile-analytics-card"><strong>' +
      stats.teams.length +
      '</strong><span>Teams</span></div>' +
      '<div class="profile-analytics-card"><strong>' +
      stats.totalDeals +
      '</strong><span>Deals joined</span></div>' +
      '<div class="profile-analytics-card"><strong>' +
      stats.successfulDeals +
      '</strong><span>Successful</span></div>' +
      '<div class="profile-analytics-card"><strong>+' +
      gained +
      '</strong><span>Points gained</span></div>' +
      '<div class="profile-analytics-card"><strong>-' +
      lost +
      '</strong><span>Points lost</span></div>';
  }

  function renderRankChart(timeline, formatDate) {
    var svg = document.getElementById("profile-rank-chart");
    var caption = document.getElementById("profile-chart-caption");
    var trendEl = document.getElementById("chart-trend");
    if (!svg || !timeline.length) return;

    var width = 640;
    var height = 220;
    var padL = 48;
    var padR = 16;
    var padT = 20;
    var padB = 36;
    var chartW = width - padL - padR;
    var chartH = height - padT - padB;

    var points = timeline.map(function (p) {
      return p.points;
    });
    var minP = Math.min.apply(null, points);
    var maxP = Math.max.apply(null, points);
    var range = maxP - minP || 1;

    function xAt(i) {
      if (timeline.length === 1) return padL + chartW / 2;
      return padL + (chartW * i) / (timeline.length - 1);
    }
    function yAt(val) {
      return padT + chartH - ((val - minP) / range) * chartH;
    }

    var linePts = timeline
      .map(function (pt, i) {
        return xAt(i).toFixed(1) + "," + yAt(pt.points).toFixed(1);
      })
      .join(" ");

    var areaPts =
      padL +
      "," +
      (padT + chartH) +
      " " +
      linePts +
      " " +
      xAt(timeline.length - 1).toFixed(1) +
      "," +
      (padT + chartH);

    var gridLines = "";
    for (var g = 0; g <= 4; g++) {
      var gy = padT + (chartH * g) / 4;
      var gv = Math.round(maxP - (range * g) / 4);
      gridLines +=
        '<line x1="' +
        padL +
        '" y1="' +
        gy +
        '" x2="' +
        (width - padR) +
        '" y2="' +
        gy +
        '" stroke="#e8eaed" stroke-width="1"/>' +
        '<text x="' +
        (padL - 6) +
        '" y="' +
        (gy + 4) +
        '" text-anchor="end" font-size="10" fill="#5c6570">' +
        gv +
        "</text>";
    }

    var dots = timeline
      .map(function (pt, i) {
        if (!pt.dealId && i > 0 && i < timeline.length - 1) return "";
        return (
          '<circle cx="' +
          xAt(i) +
          '" cy="' +
          yAt(pt.points) +
          '" r="4" fill="#000000" stroke="#fff" stroke-width="2"/>'
        );
      })
      .join("");

    svg.innerHTML =
      gridLines +
      '<polygon points="' +
      areaPts +
      '" fill="rgba(96,1,210,0.12)"/>' +
      '<polyline points="' +
      linePts +
      '" fill="none" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots;

    if (caption) {
      caption.textContent =
        timeline.length +
        " snapshots from " +
        formatDate(timeline[0].date) +
        " to " +
        formatDate(timeline[timeline.length - 1].date);
    }

    if (trendEl && timeline.length >= 2) {
      var delta =
        timeline[timeline.length - 1].points - timeline[0].points;
      if (delta >= 0) {
        trendEl.textContent = "▲ " + delta + " pts since first deal";
        trendEl.className = "profile-chart-trend profile-chart-trend--up";
      } else {
        trendEl.textContent = "▼ " + Math.abs(delta) + " pts net change";
        trendEl.className = "profile-chart-trend profile-chart-trend--down";
      }
    }
  }

  function renderAvailability(memberId, memberName, isOwnProfile) {
    var gridMount = document.getElementById("profile-avail-grid");
    var toolbar = document.getElementById("profile-avail-toolbar");
    var saveBtn = document.getElementById("profile-avail-save");
    var statusEl = document.getElementById("profile-avail-status");
    var leadEl = document.getElementById("profile-avail-lead");
    var gridApi = window.StarlingAvailabilityGrid;

    if (!gridMount || !gridApi) return;

    var storageId = memberId || "u-self";
    var savedSlots = gridApi.loadSelection(storageId);

    if (leadEl) {
      if (isOwnProfile) {
        leadEl.textContent =
          "Mark when you're free for team meetings each week.";
      } else if (savedSlots.length) {
        leadEl.textContent =
          (memberName || "This member") + "'s weekly meeting availability.";
      } else {
        leadEl.textContent =
          (memberName || "This member") + " has not set meeting availability yet.";
      }
    }

    if (toolbar) {
      toolbar.hidden = !isOwnProfile;
    }

    var grid = gridApi.mount(gridMount, {
      days: 7,
      selected: savedSlots,
      readOnly: !isOwnProfile,
    });

    if (!isOwnProfile || !saveBtn) return;

    saveBtn.addEventListener("click", function () {
      if (!grid) return;
      var slots = grid.getSelection();
      if (!slots.length) {
        if (statusEl) {
          statusEl.textContent = "Select at least one time slot before saving.";
          statusEl.classList.add("is-error");
        }
        return;
      }
      if (gridApi.saveSelection(storageId, memberName, slots)) {
        if (statusEl) {
          statusEl.textContent =
            "Saved " +
            slots.length +
            " available slot" +
            (slots.length === 1 ? "" : "s") +
            ".";
          statusEl.classList.remove("is-error");
        }
      } else if (statusEl) {
        statusEl.textContent = "Could not save your availability. Try again.";
        statusEl.classList.add("is-error");
      }
    });
  }

  function renderMedallions(totalRankPoints) {
    var grid = document.getElementById("profile-medallions-grid");
    if (!grid) return;

    var searchInput = document.getElementById("medallions-search");
    var sortSelect = document.getElementById("medallions-sort");
    var empty = document.getElementById("profile-medallions-empty");

    // Shape medallions. Order: circles, then triangles, then squares; within each shape white, blue, purple, yellow, red.
    // Each has a still poster plus a hover video, both in assets/ (medallion-<shape>-<color>.jpg / .mp4).
    // Circle (tier 1) orbs also play a zoom-into-orb sequence, then the V4 bird-man video inside the orb.
    var all = [
      {
        tokenId: 15,
        name: "Starling",
        trait: "Tier 1 Circle \u00b7 Level 1",
        rarity: "Common",
        image: "assets/medallion-circle-white.jpg",
        imageAlt: "Starling, a glowing white circle orb with a still three-quarter view of the bird-man inside (level 1)",
        video: "assets/medallion-circle-white.mp4",
        innerVideo: "assets/birdman-V5-orb-fill.mp4",
        orbX: "50.14%",
        orbY: "46.81%",
        orbScale: "2.12",
        orbVariant: "r2",
        orbPreviewMs: 1800,
        orbZoomMs: 2300,
        orbGlass: "assets/medallion-circle-white-glass.png",
        cardName: "Starling",
        cardAbility: "Reveals members' conflict counts",
      },
      {
        tokenId: 14,
        name: "Starling",
        trait: "Tier 1 Circle \u00b7 Level 2",
        rarity: "Common",
        image: "assets/medallion-circle-blue.jpg",
        imageAlt: "Starling, a glowing blue circle orb with a still of the bird-man in a plain ivory robe and glasses, his feathered wings attached along his arms, seated in a chair reading beside a small table with a calabash bowl (level 2)",
        video: "assets/medallion-circle-blue.mp4",
        innerVideo: "assets/birdman-V10-reader-fill.mp4",
        orbX: "50.14%",
        orbY: "46.81%",
        orbScale: "2.12",
        orbVariant: "r2",
        orbPreviewMs: 1800,
        orbZoomMs: 2300,
        orbGlass: "assets/medallion-circle-white-glass.png",
        cardName: "Starling",
        cardFrame: "blue",
        cardAbilities: [
          { icon: "star", text: "Reveals members' conflict counts" },
          { icon: "rep", label: "Rep:", text: "Votes on behalf of up to 3 members" }
        ],
      },
      {
        tokenId: 13,
        name: "Purple Circle",
        trait: "Tier 1 Circle \u00b7 Level 3",
        rarity: "Uncommon",
        image: "assets/medallion-circle-purple.jpg",
        imageAlt: "Glowing purple circle orb (level 3)",
        video: "assets/medallion-circle-purple.mp4",
      },
      {
        tokenId: 12,
        name: "Yellow Circle",
        trait: "Tier 1 Circle \u00b7 Level 4",
        rarity: "Uncommon",
        image: "assets/medallion-circle-yellow.jpg",
        imageAlt: "Glowing yellow circle orb (level 4)",
        video: "assets/medallion-circle-yellow.mp4",
      },
      {
        tokenId: 11,
        name: "Red Circle",
        trait: "Tier 1 Circle \u00b7 Level 5",
        rarity: "Rare",
        image: "assets/medallion-circle-red.jpg",
        imageAlt: "Glowing red circle orb (level 5)",
        video: "assets/medallion-circle-red.mp4",
      },
      {
        tokenId: 10,
        name: "White Triangle",
        trait: "Tier 2 Triangle \u00b7 Level 6",
        rarity: "Common",
        image: "assets/medallion-triangle-white.jpg",
        imageAlt: "Glowing white triangle (level 6)",
        video: "assets/medallion-triangle-white.mp4",
      },
      {
        tokenId: 9,
        name: "Blue Triangle",
        trait: "Tier 2 Triangle \u00b7 Level 7",
        rarity: "Common",
        image: "assets/medallion-triangle-blue.jpg",
        imageAlt: "Glowing blue triangle (level 7)",
        video: "assets/medallion-triangle-blue.mp4",
      },
      {
        tokenId: 8,
        name: "Purple Triangle",
        trait: "Tier 2 Triangle \u00b7 Level 8",
        rarity: "Uncommon",
        image: "assets/medallion-triangle-purple.jpg",
        imageAlt: "Glowing purple triangle (level 8)",
        video: "assets/medallion-triangle-purple.mp4",
      },
      {
        tokenId: 7,
        name: "Yellow Triangle",
        trait: "Tier 2 Triangle \u00b7 Level 9",
        rarity: "Uncommon",
        image: "assets/medallion-triangle-yellow.jpg",
        imageAlt: "Glowing yellow triangle (level 9)",
        video: "assets/medallion-triangle-yellow.mp4",
      },
      {
        tokenId: 6,
        name: "Red Triangle",
        trait: "Tier 2 Triangle \u00b7 Level 10",
        rarity: "Rare",
        image: "assets/medallion-triangle-red.jpg",
        imageAlt: "Glowing red triangle (level 10)",
        video: "assets/medallion-triangle-red.mp4",
      },
      {
        tokenId: 5,
        name: "White Square",
        trait: "Tier 3 Square \u00b7 Level 11",
        rarity: "Common",
        image: "assets/medallion-square-white.jpg",
        imageAlt: "Glowing white square (level 11)",
        video: "assets/medallion-square-white.mp4",
      },
      {
        tokenId: 4,
        name: "Blue Square",
        trait: "Tier 3 Square \u00b7 Level 12",
        rarity: "Common",
        image: "assets/medallion-square-blue.jpg",
        imageAlt: "Glowing blue square (level 12)",
        video: "assets/medallion-square-blue.mp4",
      },
      {
        tokenId: 3,
        name: "Purple Square",
        trait: "Tier 3 Square \u00b7 Level 13",
        rarity: "Uncommon",
        image: "assets/medallion-square-purple.jpg",
        imageAlt: "Glowing purple square (level 13)",
        video: "assets/medallion-square-purple.mp4",
      },
      {
        tokenId: 2,
        name: "Yellow Square",
        trait: "Tier 3 Square \u00b7 Level 14",
        rarity: "Uncommon",
        image: "assets/medallion-square-yellow.jpg",
        imageAlt: "Glowing yellow square (level 14)",
        video: "assets/medallion-square-yellow.mp4",
      },
      {
        tokenId: 1,
        name: "Red Square",
        trait: "Tier 3 Square \u00b7 Level 15",
        rarity: "Rare",
        image: "assets/medallion-square-red.jpg",
        imageAlt: "Glowing red square (level 15)",
        video: "assets/medallion-square-red.mp4",
      },
    ];

    function allocateRankPoints(items, total) {
      var t = Math.max(0, Math.floor(Number(total) || 0));
      if (!items || !items.length) return;

      var weightByRarity = {
        Common: 1,
        Uncommon: 2,
        Rare: 3,
      };

      var totalW = items.reduce(function (s, m) {
        var w = weightByRarity[m.rarity] || 1;
        return s + w;
      }, 0);

      if (!totalW) totalW = items.length || 1;

      var base = items.map(function (m) {
        var w = weightByRarity[m.rarity] || 1;
        return Math.floor((t * w) / totalW);
      });

      var sumBase = base.reduce(function (s, p) {
        return s + p;
      }, 0);

      var remainder = t - sumBase;
      if (remainder > 0) {
        // Distribute remainder deterministically: heavier rarities first, then higher tokenId.
        var order = items
          .map(function (m, idx) {
            return {
              idx: idx,
              w: weightByRarity[m.rarity] || 1,
              tokenId: m.tokenId || 0,
            };
          })
          .sort(function (a, b) {
            return b.w - a.w || b.tokenId - a.tokenId;
          });

        for (var i = 0; i < remainder; i++) {
          base[order[i % order.length].idx] += 1;
        }
      }

      for (var k = 0; k < items.length; k++) {
        items[k].rankPoints = base[k];
        items[k].rankPointsLabel = String(base[k]).concat(" pts");
      }
    }

    function sortBy(option, arr) {
      if (!option || option === "recent") {
        return arr.slice().sort(function (a, b) {
          return b.tokenId - a.tokenId;
        });
      }
      if (option === "price_low") {
        return arr.slice().sort(function (a, b) {
          return a.rankPoints - b.rankPoints;
        });
      }
      if (option === "price_high") {
        return arr.slice().sort(function (a, b) {
          return b.rankPoints - a.rankPoints;
        });
      }
      if (option === "name_asc") {
        return arr.slice().sort(function (a, b) {
          return String(a.name).localeCompare(String(b.name));
        });
      }
      return arr;
    }

    allocateRankPoints(all, totalRankPoints);

    function bindPinHover() {
      var reduceMotion =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      grid.querySelectorAll(".profile-medallion-card").forEach(function (card) {
        var video = card.querySelector(".profile-medallion-video");
        if (!video) return;
        var inner = card.querySelector(".profile-medallion-inner");
        var zoomTimer = null;
        var previewTimer = null;
        var phase = "idle";
        var previewMs = parseInt(card.getAttribute("data-orb-preview-ms") || "", 10);
        var zoomMs = parseInt(card.getAttribute("data-orb-zoom-ms") || "", 10);
        if (!(zoomMs > 0)) zoomMs = 1000;

        function clearZoomTimer() {
          if (zoomTimer) {
            clearTimeout(zoomTimer);
            zoomTimer = null;
          }
        }

        function clearPreviewTimer() {
          if (previewTimer) {
            clearTimeout(previewTimer);
            previewTimer = null;
          }
        }

        function startInner() {
          if (phase !== "zoom") return;
          phase = "inside";
          card.classList.add("is-inside");
          if (!inner) return;
          try {
            inner.currentTime = 0;
          } catch (e) {}
          var playPromise = inner.play();
          if (playPromise && playPromise.catch) {
            playPromise.catch(function () {});
          }
        }

        function beginZoom() {
          if (phase !== "orb") return;
          phase = "zoom";
          card.classList.add("is-zooming");
          clearZoomTimer();
          zoomTimer = setTimeout(startInner, zoomMs);
        }

        if (inner) {
          video.loop = false;
          if (!(previewMs > 0)) {
            video.addEventListener("ended", beginZoom);
          }
        }

        function play() {
          if (reduceMotion) return;
          if (phase === "orb" || phase === "zoom" || phase === "inside") return;
          card.classList.add("is-playing");
          card.classList.remove("is-zooming", "is-inside");
          if (inner) {
            phase = "orb";
            inner.pause();
            try {
              inner.currentTime = 0;
            } catch (e) {}
            try {
              video.currentTime = 0;
            } catch (e) {}
            if (previewMs > 0) {
              clearPreviewTimer();
              previewTimer = setTimeout(beginZoom, previewMs);
              try {
                inner.preload = "auto";
                inner.load();
              } catch (e) {}
            }
          }
          var playPromise = video.play();
          if (playPromise && playPromise.catch) {
            playPromise.catch(function () {});
          }
        }

        function stop() {
          phase = "idle";
          clearZoomTimer();
          clearPreviewTimer();
          card.classList.remove("is-playing", "is-zooming", "is-inside");
          video.pause();
          try {
            video.currentTime = 0;
          } catch (e) {}
          if (inner) {
            inner.pause();
            try {
              inner.currentTime = 0;
            } catch (e) {}
          }
        }

        card.addEventListener("mouseenter", play);
        card.addEventListener("mouseleave", stop);
        card.addEventListener("focusin", play);
        card.addEventListener("focusout", function (event) {
          if (!card.contains(event.relatedTarget)) stop();
        });
      });
    }

    function renderList(list) {
      if (!list.length) {
        grid.innerHTML = "";
        if (empty) empty.hidden = false;
        return;
      }
      if (empty) empty.hidden = true;

      grid.innerHTML = list
        .map(function (m) {
          return (
            '<a class="profile-medallion-card' +
            (m.orbVariant === "r2" ? " is-orb-r2" : "") +
            (m.cardFrame === "blue" ? " is-orb-frame-blue" : "") +
            '" href="#" aria-label="' +
            escapeHtml(m.name) +
            '"' +
            (m.orbPreviewMs
              ? ' data-orb-preview-ms="' +
                escapeHtml(String(m.orbPreviewMs)) +
                '"'
              : "") +
            (m.orbZoomMs
              ? ' data-orb-zoom-ms="' +
                escapeHtml(String(m.orbZoomMs)) +
                '"'
              : "") +
            '>' +
            '<div class="profile-medallion-media"' +
            (m.innerVideo
              ? ' style="--orb-x: ' +
                escapeHtml(m.orbX || "50%") +
                "; --orb-y: " +
                escapeHtml(m.orbY || "50%") +
                "; --orb-scale: " +
                escapeHtml(String(m.orbScale || "2.12")) +
                ';"'
              : "") +
            ">" +
            '<div class="profile-medallion-zoom">' +
            '<img class="profile-medallion-photo" src="' +
            escapeHtml(m.image) +
            '" alt="' +
            escapeHtml(m.imageAlt || m.name) +
            '" loading="lazy" decoding="async" />' +
            '<video class="profile-medallion-video" muted loop playsinline preload="none" poster="' +
            escapeHtml(m.image) +
            '">' +
            '<source src="' +
            escapeHtml(m.video) +
            '" type="video/mp4" />' +
            "</video>" +
            "</div>" +
            (m.innerVideo
              ? (m.orbVariant === "r2"
                  ? '<div class="profile-medallion-orb-window">'
                  : "") +
                '<video class="profile-medallion-inner" muted playsinline preload="none" loop>' +
                '<source src="' +
                escapeHtml(m.innerVideo) +
                '" type="video/mp4" />' +
                "</video>" +
                (m.orbVariant === "r2" ? "</div>" : "")
              : "") +
            (m.orbGlass
              ? '<img class="profile-medallion-glass" src="' +
                escapeHtml(m.orbGlass) +
                '" alt="" aria-hidden="true" />'
              : "") +
            (m.cardName
              ? '<div class="profile-medallion-card-frame" aria-hidden="true">' +
                '<span class="profile-medallion-card-name">' +
                escapeHtml(m.cardName) +
                "</span>" +
                (m.cardAbilities && m.cardAbilities.length
                  ? renderCardAbilities(m.cardAbilities)
                  : renderCardAbility(m)) +
                "</div>"
              : "") +
            '<div class="profile-medallion-overlay">' +
            '<span class="profile-medallion-badge">' +
            escapeHtml(m.rarity) +
            "</span>" +
            '<span class="profile-medallion-playhint">Watch</span>' +
            "</div>" +
            "</div>" +
            '<div class="profile-medallion-body">' +
            '<div class="profile-medallion-name">' +
            escapeHtml(m.name) +
            "</div>" +
            '<div class="profile-medallion-meta">' +
            '<span class="profile-medallion-trait">' +
            escapeHtml(m.trait) +
            "</span>" +
            '<span class="profile-medallion-price">' +
            escapeHtml(m.rankPointsLabel) +
            "</span>" +
            "</div>" +
            "</div>" +
            "</a>"
          );
        })
        .join("");

      bindPinHover();
      grid.querySelectorAll(".profile-medallion-card").forEach(function (card) {
        card.addEventListener("click", function (event) {
          event.preventDefault();
        });
      });
    }

    function applyFilterAndRender() {
      var q = (searchInput && searchInput.value ? searchInput.value : "")
        .trim()
        .toLowerCase();
      var sortOpt = sortSelect ? sortSelect.value : "recent";

      var filtered = all.filter(function (m) {
        if (!q) return true;
        return (
          String(m.name).toLowerCase().indexOf(q) !== -1 ||
          String(m.trait).toLowerCase().indexOf(q) !== -1 ||
          String(m.rarity).toLowerCase().indexOf(q) !== -1
        );
      });

      renderList(sortBy(sortOpt, filtered));
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFilterAndRender);
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", applyFilterAndRender);
    }

    applyFilterAndRender();
  }

  function renderFinancials(financials, formatDate, formatKas, formatUsd) {
    var summary = document.getElementById("profile-financials-summary");
    var tbody = document.getElementById("profile-financials-body");
    var table = document.getElementById("profile-financials-table");
    var empty = document.getElementById("profile-financials-empty");
    var projects = document.getElementById("profile-financials-projects");
    var activity = document.getElementById("profile-financials-activity");
    if (!financials) return;

    var totals = financials.totals || {};
    var kasFmt = formatKas || function (n) {
      return String(n);
    };
    var usdFmt = formatUsd || function (n) {
      return "$" + n;
    };

    if (summary) {
      summary.innerHTML =
        '<div class="profile-financials-stat">' +
        '<span class="profile-financials-stat-value">' +
        escapeHtml(kasFmt(totals.depositedKas || 0)) +
        '</span><span class="profile-financials-stat-label">Total deposited</span></div>' +
        '<div class="profile-financials-stat">' +
        '<span class="profile-financials-stat-value">' +
        escapeHtml(kasFmt(totals.spentKas || 0)) +
        '</span><span class="profile-financials-stat-label">Team projects spent</span></div>' +
        '<div class="profile-financials-stat">' +
        '<span class="profile-financials-stat-value">' +
        escapeHtml(String(totals.medallions || 0)) +
        '</span><span class="profile-financials-stat-label">Medallions held</span></div>' +
        '<div class="profile-financials-stat">' +
        '<span class="profile-financials-stat-value">' +
        escapeHtml(String(totals.vaultCount || 0)) +
        '</span><span class="profile-financials-stat-label">Team vaults</span></div>';
    }

    if (!tbody) return;

    if (!financials.teams || !financials.teams.length) {
      tbody.innerHTML = "";
      if (empty) empty.hidden = false;
      if (table) table.hidden = true;
      if (projects) projects.innerHTML = "";
      if (activity) activity.innerHTML = "";
      return;
    }

    if (empty) empty.hidden = true;
    if (table) table.hidden = false;

    tbody.innerHTML = financials.teams
      .map(function (row) {
        return (
          "<tr>" +
          '<td><div class="profile-financials-team">' +
          teamIconSpan("profile-financials-team-emoji", row, row.color) +
          '<a class="profile-financials-team-link" href="' +
          escapeHtml(row.href) +
          '">' +
          escapeHtml(row.name) +
          "</a></div></td>" +
          "<td>" +
          '<span class="profile-financials-kas">' +
          escapeHtml(kasFmt(row.depositedKas)) +
          "</span>" +
          '<span class="profile-financials-usd">' +
          escapeHtml(usdFmt(row.depositedUsd)) +
          "</span></td>" +
          "<td>" +
          '<span class="profile-financials-kas">' +
          escapeHtml(kasFmt(row.teamSpentKas)) +
          "</span>" +
          '<span class="profile-financials-usd">' +
          escapeHtml(usdFmt(row.teamSpentUsd)) +
          " from vault</span></td>" +
          "<td>" +
          '<span class="profile-financials-medallions">' +
          escapeHtml(String(row.medallionsHeld)) +
          "</span>" +
          '<span class="profile-financials-usd">' +
          escapeHtml(String(row.vaultMedallionsTotal)) +
          " in vault</span></td></tr>"
        );
      })
      .join("");

    if (projects) {
      projects.innerHTML = (financials.projects || [])
        .map(function (item) {
          return (
            '<li class="profile-financials-project">' +
            "<div>" +
            '<p class="profile-financials-project-title">' +
            escapeHtml(item.project) +
            "</p>" +
            '<p class="profile-financials-project-meta">' +
            escapeHtml(item.teamEmoji + " " + item.teamName) +
            "</p></div>" +
            '<span class="profile-financials-project-amount">' +
            escapeHtml(kasFmt(item.spentKas)) +
            "</span></li>"
          );
        })
        .join("");
    }

    if (activity) {
      activity.innerHTML = (financials.activity || [])
        .map(function (item) {
          var sign = item.type === "deposit" ? "+" : "−";
          var typeClass =
            item.type === "deposit"
              ? "profile-financials-activity--in"
              : "profile-financials-activity--out";
          return (
            '<li class="profile-financials-activity-item ' +
            typeClass +
            '">' +
            "<div>" +
            '<p class="profile-financials-activity-label">' +
            escapeHtml(item.label) +
            "</p>" +
            '<p class="profile-financials-activity-meta">' +
            escapeHtml(item.teamEmoji + " " + item.teamName) +
            " · " +
            escapeHtml(formatDate(item.date)) +
            "</p></div>" +
            '<span class="profile-financials-activity-amount">' +
            sign +
            escapeHtml(kasFmt(item.amountKas)) +
            "</span></li>"
          );
        })
        .join("");
    }
  }

  function setupTabs() {
    var tabs = document.querySelectorAll(".profile-tab");
    var panels = document.querySelectorAll(".profile-panel");

    function activateTab(id) {
      var target = null;
      tabs.forEach(function (tab) {
        if (tab.getAttribute("data-tab") === id) target = tab;
      });
      if (!target) return false;
      tabs.forEach(function (t) {
        var active = t === target;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach(function (panel) {
        var match = panel.id === "panel-" + id;
        panel.classList.toggle("is-active", match);
        panel.hidden = !match;
      });
      return true;
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activateTab(tab.getAttribute("data-tab"));
      });
    });

    var hash = (location.hash || "").replace(/^#/, "").toLowerCase();
    if (hash === "settings") hash = "overview";
    if (hash === "history") hash = "history";
    if (hash) activateTab(hash);
  }

  function init() {
    var user =
      window.StarlingSession && window.StarlingSession.getUser
        ? window.StarlingSession.getUser()
        : null;

    if (!user) {
      var main = document.getElementById("profile-main");
      if (main) {
        main.innerHTML =
          '<div class="profile-signed-out">' +
          "<h1>Sign in to view your profile</h1>" +
          "<p>Your teams, deal history, rank points, and credibility stars appear here.</p>" +
          '<p style="margin-top:1.5rem"><a href="auth.html">Sign in</a></p></div>';
      }
      return;
    }

    var teams =
      window.StarlingUserTeams && window.StarlingUserTeams.getTeams
        ? window.StarlingUserTeams.getTeams()
        : [];
    var viewedMemberId = getQueryParam("memberId") || "u-self";
    var viewedTeams = uniqueTeamsForMember(teams, viewedMemberId);
    var viewedMember = getMemberFromTeams(teams, viewedMemberId);
    var viewedUser =
      viewedMemberId === "u-self"
        ? user
        : {
            name: viewedMember ? viewedMember.name : "Member",
            rank: viewedMember ? viewedMember.rank : "voter",
          };

    var visual = findMemberVisual(teams, viewedMemberId);
    var cred = visual.cred || getCredibility(viewedUser);

    var stats =
      window.StarlingProfileStats && window.StarlingProfileStats.buildProfile
        ? window.StarlingProfileStats.buildProfile(
            viewedUser,
            viewedTeams.length ? viewedTeams : teams,
            cred,
            { memberId: viewedMemberId }
          )
        : null;

    if (!stats) return;

    cred = stats.credibility;

    var nameEl = document.getElementById("profile-name");
    var rankEl = document.getElementById("profile-rank");
    var avatarEl = document.getElementById("profile-avatar");
    var badgeEl = document.getElementById("profile-credibility-badge");
    var summaryEl = document.getElementById("profile-credibility-summary");
    var joinedEl = document.getElementById("profile-joined-date");

    if (nameEl) nameEl.textContent = viewedUser.name || "Member";
    if (rankEl && window.StarlingSession.getRankLabel) {
      rankEl.textContent = window.StarlingSession.getRankLabel(viewedUser);
    }
    if (joinedEl) {
      joinedEl.dateTime = stats.joinDate;
      joinedEl.textContent = stats.joinDateFormatted;
    }

    if (avatarEl) {
      avatarEl.textContent = visual.emoji;
      avatarEl.style.background = visual.color;
      if (window.StarlingCredibility) {
        window.StarlingCredibility.applyToAvatar(avatarEl, cred, "xl");
      }
    }

    if (badgeEl && window.StarlingCredibility) {
      badgeEl.innerHTML =
        window.StarlingCredibility.renderCredibilityBadgeHtml(cred, "lg");
    }

    if (summaryEl && window.StarlingCredibility) {
      summaryEl.textContent = window.StarlingCredibility.getSummary(cred);
    }

    var postsEl = document.getElementById("stat-posts");
    var dealsEl = document.getElementById("stat-deals");
    var pointsEl = document.getElementById("stat-rank-points");
    var chartPointsEl = document.getElementById("chart-current-points");

    if (postsEl) postsEl.textContent = String(stats.postCount);
    if (dealsEl) dealsEl.textContent = String(stats.successfulDeals);
    if (pointsEl) pointsEl.textContent = stats.rankPoints.toLocaleString("en-US");
    if (chartPointsEl) {
      chartPointsEl.textContent = stats.rankPoints.toLocaleString("en-US");
    }

    renderStarsStat(cred);
    renderTierLadder(cred);
    renderTeams(stats.teams);
    renderDeals(stats.deals, stats.formatShortDate);
    renderFinancials(
      stats.vaultFinancials,
      stats.formatShortDate,
      stats.formatKas,
      stats.formatUsd
    );
    renderRankChart(stats.rankTimeline, stats.formatShortDate);
    renderAnalyticsBreakdown(stats);
    renderAvailability(
      viewedMemberId,
      viewedUser.name || "Member",
      viewedMemberId === "u-self"
    );
    renderMedallions(stats.rankPoints);
    setupTabs();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
