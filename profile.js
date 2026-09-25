(function () {
  var AVATAR_COLORS = ["#000000", "#2563eb", "#db2777", "#059669"];

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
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

    function unsplashPhoto(id) {
      return (
        "https://images.unsplash.com/" +
        id +
        "?auto=format&fit=crop&w=900&q=80"
      );
    }

    function pexelsPhoto(id) {
      return (
        "https://images.pexels.com/photos/" +
        id +
        "/pexels-photo-" +
        id +
        ".jpeg?auto=compress&cs=tinysrgb&w=900"
      );
    }

    function mixkitVideo(id) {
      return "https://assets.mixkit.co/videos/" + id + "/" + id + "-720.mp4";
    }

    // Gem and diamond pins. Photos from Unsplash/Pexels; hover videos from Mixkit.
    var all = [
      {
        tokenId: 118,
        name: "Brilliant cut diamond",
        trait: "Colorless D / VVS1",
        rarity: "Rare",
        aspect: "3 / 4",
        image: unsplashPhoto("photo-1605100804763-247f67b3557e"),
        imageAlt: "Close-up of a brilliant cut diamond ring",
        video: mixkitVideo(5220),
      },
      {
        tokenId: 117,
        name: "Ceylon sapphire",
        trait: "Cornflower blue",
        rarity: "Rare",
        aspect: "4 / 5",
        image: pexelsPhoto(1457801),
        imageAlt: "Blue sapphire gemstone jewelry",
        video: mixkitVideo(5215),
      },
      {
        tokenId: 116,
        name: "Colombian emerald",
        trait: "Muzo green",
        rarity: "Rare",
        aspect: "5 / 6",
        image: unsplashPhoto("photo-1573408301185-9146fe634ad0"),
        imageAlt: "Green emerald and mixed gemstones",
        video: mixkitVideo(5212),
      },
      {
        tokenId: 115,
        name: "Pigeon-blood ruby",
        trait: "Corundum crystal",
        rarity: "Rare",
        aspect: "2 / 3",
        image: unsplashPhoto("photo-1617038260897-41a1f14a8ca0"),
        imageAlt: "Ruby-red gemstones in a collection",
        video: mixkitVideo(5218),
      },
      {
        tokenId: 114,
        name: "Mt. Antero aquamarine",
        trait: "Colorado 6.90 ct",
        rarity: "Uncommon",
        aspect: "3 / 5",
        image: pexelsPhoto(265906),
        imageAlt: "Diamonds and pale blue gemstones on black velvet",
        video: mixkitVideo(20877),
      },
      {
        tokenId: 113,
        name: "Carmen Lúcia ruby",
        trait: "Pigeon-blood red",
        rarity: "Rare",
        aspect: "1 / 1",
        image: unsplashPhoto("photo-1599643478518-a784e5dc4c8f"),
        imageAlt: "Gold jewelry set with gemstones",
        video: mixkitVideo(26779),
      },
      {
        tokenId: 112,
        name: "Museum aquamarine",
        trait: "Sea-glass blue",
        rarity: "Uncommon",
        aspect: "3 / 4",
        image: unsplashPhoto("photo-1602173574767-37ac01994b2a"),
        imageAlt: "Diamond jewelry close-up",
        video: mixkitVideo(46235),
      },
      {
        tokenId: 111,
        name: "Imperial topaz",
        trait: "Golden sherry",
        rarity: "Uncommon",
        aspect: "1 / 1",
        image: unsplashPhoto("photo-1535632066927-ab7c9ab60908"),
        imageAlt: "Gold gemstone earrings",
        video: mixkitVideo(47288),
      },
      {
        tokenId: 110,
        name: "White diamond tray",
        trait: "Brilliant melee",
        rarity: "Common",
        aspect: "4 / 3",
        image: pexelsPhoto(1232931),
        imageAlt: "Loose white diamonds on a tray",
        video: mixkitVideo(47476),
      },
      {
        tokenId: 109,
        name: "Emerald suite",
        trait: "Colombian green",
        rarity: "Rare",
        aspect: "4 / 5",
        image: unsplashPhoto("photo-1611591437281-460bfbe1220a"),
        imageAlt: "Gemstone jewelry suite",
        video: mixkitVideo(12373),
      },
      {
        tokenId: 108,
        name: "Ruby parcel",
        trait: "Burmese red",
        rarity: "Uncommon",
        aspect: "5 / 4",
        image: pexelsPhoto(1458867),
        imageAlt: "Ruby-red gemstone jewelry",
        video: mixkitVideo(13058),
      },
      {
        tokenId: 107,
        name: "Sapphire tray",
        trait: "Kashmir blue",
        rarity: "Rare",
        aspect: "3 / 4",
        image: unsplashPhoto("photo-1601121141461-9d6647bca1ed"),
        imageAlt: "Blue gemstone jewelry",
        video: mixkitVideo(34213),
      },
      {
        tokenId: 106,
        name: "Fancy yellow diamonds",
        trait: "Canary gold",
        rarity: "Uncommon",
        aspect: "5 / 3",
        image: unsplashPhoto("photo-1602751584552-8ba73aad10e1"),
        imageAlt: "Yellow gold diamond jewelry",
        video: mixkitVideo(34611),
      },
      {
        tokenId: 105,
        name: "Zircon spike",
        trait: "High-fire zircon",
        rarity: "Common",
        aspect: "2 / 5",
        image: pexelsPhoto(942317),
        imageAlt: "Crystal gemstone close-up",
        video: mixkitVideo(25044),
      },
      {
        tokenId: 104,
        name: "Mixed gem scatter",
        trait: "Cabinet stones",
        rarity: "Common",
        aspect: "4 / 3",
        image: unsplashPhoto("photo-1630019852942-f89202989a59"),
        imageAlt: "Scattered gemstones and crystals",
        video: mixkitVideo(26757),
      },
      {
        tokenId: 103,
        name: "Jewel-box gems",
        trait: "Mixed cuts",
        rarity: "Common",
        aspect: "3 / 4",
        image: pexelsPhoto(2735970),
        imageAlt: "Assorted cut gemstones",
        video: mixkitVideo(47282),
      },
      {
        tokenId: 102,
        name: "Hall sapphire necklace",
        trait: "Sapphire and diamond",
        rarity: "Rare",
        aspect: "5 / 4",
        image: pexelsPhoto(8891951),
        imageAlt: "Sapphire and diamond necklace",
        video: mixkitVideo(47283),
      },
      {
        tokenId: 101,
        name: "Rosser Reeves ruby",
        trait: "Star ruby",
        rarity: "Rare",
        aspect: "1 / 1",
        image: unsplashPhoto("photo-1615655406736-b37c4fabf923"),
        imageAlt: "Ruby gemstone jewelry",
        video: mixkitVideo(47289),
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

        function play() {
          if (reduceMotion) return;
          card.classList.add("is-playing");
          var playPromise = video.play();
          if (playPromise && playPromise.catch) {
            playPromise.catch(function () {});
          }
        }

        function stop() {
          card.classList.remove("is-playing");
          video.pause();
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
            '<a class="profile-medallion-card" href="#" aria-label="' +
            escapeHtml(m.name) +
            '">' +
            '<div class="profile-medallion-media">' +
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
