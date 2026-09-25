(function () {
  var CURRENT_USER_ID = "u-self";

  var DEAL_TEMPLATES = [
    { title: "Neighborhood bulk rice purchase", category: "bulk", basePoints: 42 },
    { title: "Charity supply run — winter coats", category: "charity", basePoints: 55 },
    { title: "Group bakery preorder", category: "food", basePoints: 28 },
    { title: "Amazon refund accountability batch", category: "bulk", basePoints: 38 },
    { title: "Community garden seed co-op", category: "neighborhood", basePoints: 31 },
    { title: "Learning cohort textbook bundle", category: "learning", basePoints: 24 },
    { title: "Local produce CSA split", category: "food", basePoints: 36 },
    { title: "Fundraiser equipment lease", category: "charity", basePoints: 48 },
    { title: "Business district cleaning supplies", category: "business", basePoints: 33 },
    { title: "Emergency water delivery pool", category: "neighborhood", basePoints: 52 },
    { title: "Solar panel group buy", category: "business", basePoints: 65 },
    { title: "After-school snack program", category: "food", basePoints: 29 },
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

  function tierBasePoints(cred) {
    var tier = cred && cred.tier ? cred.tier : "green";
    var map = { green: 120, blue: 340, purple: 620, yellow: 950 };
    var stars = cred && cred.stars ? cred.stars : 3;
    return (map[tier] || 120) + stars * 48;
  }

  function countUserPosts(teams, memberId) {
    var targetId = memberId || CURRENT_USER_ID;
    var total = 0;
    (teams || []).forEach(function (team) {
      (team.posts || []).forEach(function (post) {
        if (post && post.authorId === targetId) total++;
      });
      (team.messages || []).forEach(function (msg) {
        if (msg && (msg.authorId === targetId || msg.from === targetId)) {
          total++;
        }
      });
    });
    return total;
  }

  function getMemberOnTeam(team, memberId) {
    var targetId = memberId || CURRENT_USER_ID;
    var members = team.members || [];
    for (var i = 0; i < members.length; i++) {
      if (members[i].id === targetId) return members[i];
    }
    return null;
  }

  function getTeamRankLabel(team, memberId) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.getMemberRankLabel) {
      var member = getMemberOnTeam(team, memberId);
      if (member) {
        return window.StarlingUserTeams.getMemberRankLabel(member.rank, team);
      }
    }
    return team.role === "founder" ? "Founder" : "Member";
  }

  function buildTeamsSummary(teams, memberId) {
    return (teams || []).map(function (team) {
      var member = getMemberOnTeam(team, memberId);
      return {
        id: team.id,
        name: team.name || team.groupName || "Team",
        emoji: team.emoji || "🐦",
        iconImage: team.iconImage || "",
        color: team.color || "#000000",
        rankLabel: getTeamRankLabel(team, memberId),
        memberCount: team.memberCount || (team.members || []).length,
        joinedAt: team.joinedAt || team.launchDate,
        href: "team-participation.html?id=" + encodeURIComponent(team.id),
      };
    });
  }

  function pickTeamsForDeals(teams, count, seed) {
    var list = teams && teams.length ? teams.slice() : [];
    if (!list.length) {
      return [
        { id: "demo", name: "The Commons", emoji: "🐦", color: "#000000" },
      ];
    }
    var out = [];
    for (var i = 0; i < count; i++) {
      var idx = Math.floor(seededRandom(seed + i * 17) * list.length);
      out.push(list[idx]);
    }
    return out;
  }

  function generateDealHistory(teams, seed, joinDate) {
    var dealCount = 14 + (seed % 5);
    var assignedTeams = pickTeamsForDeals(teams, dealCount, seed);
    var deals = [];
    var joined = joinDate ? new Date(joinDate) : new Date();
    joined.setMonth(joined.getMonth() - 8);
    var now = Date.now();
    var span = now - joined.getTime();

    for (var d = 0; d < dealCount; d++) {
      var tpl = DEAL_TEMPLATES[(seed + d * 7) % DEAL_TEMPLATES.length];
      var team = assignedTeams[d];
      var roll = seededRandom(seed + d * 31);
      var success = roll > 0.22;
      var partial = !success && roll > 0.12;
      var status = success ? "success" : partial ? "partial" : "unsuccessful";
      var pts = success
        ? tpl.basePoints + Math.floor(seededRandom(seed + d) * 20)
        : partial
          ? Math.floor(tpl.basePoints * 0.35)
          : -Math.floor(8 + seededRandom(seed + d * 3) * 18);
      var starDelta = success ? 1 : partial ? 0 : roll < 0.08 ? -1 : 0;
      var at = new Date(joined.getTime() + (span * (d + 1)) / (dealCount + 1));
      deals.push({
        id: "deal-" + d,
        title: tpl.title,
        teamId: team.id,
        teamName: team.name || team.groupName || "Team",
        teamEmoji: team.emoji || "📦",
        status: status,
        pointsDelta: pts,
        starDelta: starDelta,
        date: at.toISOString(),
      });
    }
    deals.sort(function (a, b) {
      return new Date(a.date) - new Date(b.date);
    });
    return deals;
  }

  function buildRankTimeline(basePoints, deals) {
    var points = basePoints;
    var series = [];
    var firstDate =
      deals.length && deals[0].date
        ? new Date(deals[0].date)
        : new Date();
    firstDate.setDate(firstDate.getDate() - 14);
    series.push({ date: firstDate.toISOString(), points: Math.max(80, basePoints - 180) });

    deals.forEach(function (deal) {
      points += deal.pointsDelta;
      if (points < 0) points = 0;
      series.push({ date: deal.date, points: points, dealId: deal.id });
    });
    return series;
  }

  function getJoinDate(user, teams, memberId) {
    var targetId = memberId || CURRENT_USER_ID;
    if (user && targetId === CURRENT_USER_ID && user.signedInAt) return user.signedInAt;
    var earliest = null;
    (teams || []).forEach(function (team) {
      var member = getMemberOnTeam(team, targetId);
      if (!member) return;
      var d = member.joinedAt || team.joinedAt || team.launchDate;
      if (!d) return;
      if (!earliest || new Date(d) < new Date(earliest)) earliest = d;
    });
    return earliest || new Date(Date.now() - 180 * 86400000).toISOString();
  }

  function formatJoinDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return "—";
    }
  }

  function formatShortDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return "";
    }
  }

  function buildVaultFinancials(teams, memberId) {
    var targetId = memberId || CURRENT_USER_ID;
    var perTeam = [];
    var totalDepositedKas = 0;
    var totalSpentKas = 0;
    var totalMedallions = 0;
    var projects = [];
    var activity = [];

    var projectLabels = [
      "Bulk ingredients",
      "Delivery & logistics",
      "Packaging supplies",
      "Equipment & maintenance",
      "Community events",
    ];

    (teams || []).forEach(function (team) {
      var metrics = buildTeamAccountMetrics(team);
      var rate = kasPerUsd(team);
      var userRow = null;
      metrics.investments.forEach(function (row) {
        if (row.id === targetId) userRow = row;
      });
      var depositedUsd = userRow ? userRow.amount : 0;
      var depositedKas = Math.round(depositedUsd * rate);
      var teamSpentKas = Math.round(metrics.totalSpent * rate);
      var vaultMedallions = contractMedallionCount(team);
      var userShare =
        metrics.totalInvested > 0 ? depositedUsd / metrics.totalInvested : 0;
      var userMedallions =
        depositedUsd > 0
          ? memberMedallionsInVault(
              team,
              targetId,
              vaultMedallions,
              userShare
            )
          : 0;
      var teamName = team.name || team.groupName || "Team";
      var teamEmoji = team.emoji || "🐦";
      var teamIconImage = team.iconImage || "";
      var accountHref =
        "team-account.html?id=" + encodeURIComponent(team.id || "");

      totalDepositedKas += depositedKas;
      totalSpentKas += teamSpentKas;
      totalMedallions += userMedallions;

      perTeam.push({
        id: team.id,
        name: teamName,
        emoji: teamEmoji,
        iconImage: teamIconImage,
        color: team.color || "#000000",
        depositedKas: depositedKas,
        depositedUsd: depositedUsd,
        teamSpentKas: teamSpentKas,
        teamSpentUsd: metrics.totalSpent,
        medallionsHeld: userMedallions,
        vaultMedallionsTotal: vaultMedallions,
        href: accountHref,
      });

      var spendSeed = hashSeed((team.id || "team") + "::vault-projects");
      projectLabels.forEach(function (label, i) {
        var share = 0.1 + seededRandom(spendSeed + i * 9) * 0.22;
        var amountKas = Math.max(0, Math.round(teamSpentKas * share));
        if (amountKas < 40) return;
        projects.push({
          teamId: team.id,
          teamName: teamName,
          teamEmoji: teamEmoji,
          project: label,
          spentKas: amountKas,
          spentUsd: Math.round(amountKas / rate),
        });
      });

      if (depositedKas > 0) {
        activity.push({
          type: "deposit",
          teamName: teamName,
          teamEmoji: teamEmoji,
          label: "Deposit to team vault",
          amountKas: depositedKas,
          date: daysAgoIso(hashSeed(team.id + targetId + "::dep"), 4 + (hashSeed(team.id) % 18)),
        });
      }

      var payoutKas = Math.round(teamSpentKas * (0.12 + seededRandom(spendSeed + 41) * 0.2));
      if (payoutKas > 0) {
        activity.push({
          type: "spend",
          teamName: teamName,
          teamEmoji: teamEmoji,
          label: projectLabels[spendSeed % projectLabels.length] + " payout",
          amountKas: payoutKas,
          date: daysAgoIso(spendSeed + 3, 8 + (hashSeed(team.id + "::pay") % 24)),
        });
      }
    });

    projects.sort(function (a, b) {
      return b.spentKas - a.spentKas;
    });
    activity.sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });

    return {
      totals: {
        depositedKas: totalDepositedKas,
        spentKas: totalSpentKas,
        medallions: totalMedallions,
        vaultCount: perTeam.length,
      },
      teams: perTeam,
      projects: projects.slice(0, 12),
      activity: activity.slice(0, 10),
    };
  }

  function kasPerUsd(team) {
    var seed = hashSeed((team.id || "team") + "::kas-rate");
    return 92 + Math.round(seededRandom(seed) * 36);
  }

  function contractMedallionCount(team) {
    var seed = hashSeed((team.id || "team") + "::contract-medallions");
    return 3 + (seed % 46);
  }

  function memberMedallionsInVault(team, memberId, teamTotal, depositShare) {
    if (!teamTotal) return 0;
    var seed = hashSeed((team.id || "team") + "::member-medallions::" + memberId);
    var share = Math.max(0.06, Math.min(0.42, depositShare + seededRandom(seed) * 0.12));
    return Math.max(1, Math.min(teamTotal, Math.round(teamTotal * share)));
  }

  function buildTeamAccountMetrics(team) {
    var seed = hashSeed((team.id || "team") + "::account");
    var investments =
      window.StarlingUserTeams && window.StarlingUserTeams.buildMemberInvestments
        ? window.StarlingUserTeams.buildMemberInvestments(team)
        : [];
    var totalInvested = investments.reduce(function (sum, row) {
      return sum + (row.amount || 0);
    }, 0);
    var pending = Math.round(65 + seededRandom(seed + 19) * 240);
    var balance = Math.max(
      0,
      totalInvested -
        Math.round(totalInvested * (0.38 + seededRandom(seed + 3) * 0.22)) -
        pending
    );
    var totalSpent = Math.max(0, totalInvested - balance - pending);
    return {
      investments: investments,
      totalInvested: totalInvested,
      totalSpent: totalSpent,
      balance: balance,
      pending: pending,
    };
  }

  function daysAgoIso(seed, days) {
    var d = new Date();
    d.setDate(d.getDate() - Math.max(0, days + (seed % 5)));
    d.setHours(12 - (seed % 8), 0, 0, 0);
    return d.toISOString();
  }

  function formatKas(amount) {
    return Math.round(amount || 0).toLocaleString("en-US") + " KAS";
  }

  function formatUsd(amount) {
    return "$" + Math.round(amount || 0).toLocaleString("en-US");
  }

  function buildProfile(user, teams, credibility, options) {
    var opts = options || {};
    var memberId = opts.memberId || CURRENT_USER_ID;
    var seed = hashSeed((user && user.name) || "guest");
    var cred =
      window.StarlingCredibility && window.StarlingCredibility.normalize
        ? window.StarlingCredibility.normalize(credibility)
        : { tier: "green", stars: 3 };
    var joinDate = getJoinDate(user, teams, memberId);
    var deals = generateDealHistory(teams, seed, joinDate);
    var successfulDeals = deals.filter(function (d) {
      return d.status === "success";
    }).length;
    var basePoints = tierBasePoints(cred);
    var dealPoints = deals.reduce(function (sum, d) {
      return sum + d.pointsDelta;
    }, 0);
    var rankPoints = Math.max(0, basePoints + dealPoints);
    var timeline = buildRankTimeline(basePoints, deals);
    if (timeline.length) {
      timeline[timeline.length - 1].points = rankPoints;
    }

    return {
      postCount: countUserPosts(teams, memberId) + 12 + (seed % 9),
      successfulDeals: successfulDeals,
      totalDeals: deals.length,
      rankPoints: rankPoints,
      credibility: cred,
      joinDate: joinDate,
      joinDateFormatted: formatJoinDate(joinDate),
      teams: buildTeamsSummary(teams, memberId),
      deals: deals,
      rankTimeline: timeline,
      vaultFinancials: buildVaultFinancials(teams, memberId),
      formatShortDate: formatShortDate,
      formatKas: formatKas,
      formatUsd: formatUsd,
    };
  }

  window.StarlingProfileStats = {
    buildProfile: buildProfile,
    buildVaultFinancials: buildVaultFinancials,
    CURRENT_USER_ID: CURRENT_USER_ID,
    formatKas: formatKas,
    formatUsd: formatUsd,
  };
})();
