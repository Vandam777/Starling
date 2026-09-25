(function () {
  var STORAGE_KEY = "starling-active-team";
  var CURRENT_PERIOD = "30d";

  var SPENDING_CATEGORIES = [
    "Bulk ingredients",
    "Delivery & logistics",
    "Packaging supplies",
    "Equipment & maintenance",
    "Community events",
  ];

  var el = {
    back: document.getElementById("account-back"),
    teamEmoji: document.getElementById("account-team-emoji"),
    teamName: document.getElementById("account-team-name"),
    meta: document.getElementById("account-meta"),
    statBalance: document.getElementById("stat-balance"),
    statInvested: document.getElementById("stat-invested"),
    statSpent: document.getElementById("stat-spent"),
    statPending: document.getElementById("stat-pending"),
    statBalanceHint: document.getElementById("stat-balance-hint"),
    statSpentHint: document.getElementById("stat-spent-hint"),
    investmentsChart: document.getElementById("investments-chart"),
    investmentsVoteTotal: document.getElementById("investments-vote-total"),
    spendingChart: document.getElementById("spending-chart"),
    spendingCaption: document.getElementById("spending-chart-caption"),
    spendingBreakdown: document.getElementById("spending-breakdown"),
    activityList: document.getElementById("activity-list"),
    periodTabs: document.querySelectorAll(".account-period-tab"),
    vaultTotal: document.getElementById("account-vault-total"),
    vaultKas: document.getElementById("account-vault-kas"),
    vaultMedallions: document.getElementById("account-vault-medallions"),
    vaultTeam: document.getElementById("account-vault-team"),
    vaultContractBtn: document.getElementById("account-vault-contract"),
    vaultModal: document.getElementById("vault-contract-modal"),
    vaultModalClose: document.getElementById("vault-modal-close"),
    vaultModalTeam: document.getElementById("vault-modal-team"),
    vaultModalAddress: document.getElementById("vault-modal-address"),
    vaultModalBalance: document.getElementById("vault-modal-balance"),
    vaultModalBalanceUsd: document.getElementById("vault-modal-balance-usd"),
    vaultModalMedallions: document.getElementById("vault-modal-medallions"),
    vaultModalMedallionsList: document.getElementById("vault-modal-medallions-list"),
    vaultHoldingsTabs: document.querySelectorAll(".vault-holdings-tab"),
    vaultHoldingsPanels: document.querySelectorAll(".vault-holdings-panel"),
    vaultModalVoteThreshold: document.getElementById("vault-modal-vote-threshold"),
    vaultModalLedger: document.getElementById("vault-modal-ledger"),
    vaultDepositBtn: document.getElementById("vault-deposit-btn"),
    vaultWalletPicker: document.getElementById("vault-wallet-picker"),
    vaultDepositHint: document.getElementById("vault-deposit-hint"),
    vaultDepositStatus: document.getElementById("vault-deposit-status"),
    vaultWalletOptions: document.querySelectorAll(".vault-wallet-option"),
  };

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function getTeamIdFromUrl() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (e) {
      return null;
    }
  }

  function loadTeam() {
    var teamId = getTeamIdFromUrl();

    if (teamId && window.StarlingUserTeams) {
      var fromList = window.StarlingUserTeams.getTeamById(teamId);
      if (fromList) {
        window.StarlingUserTeams.setActiveTeam(fromList);
        return fromList;
      }
    }

    if (window.StarlingUserTeams) {
      var active = window.StarlingUserTeams.getActiveTeam();
      if (active) return active;
    }

    // Account-scoped teams live in StarlingUserTeams; do not fall back to the shared key.
    if (window.StarlingUserTeams) return null;

    var raw = readStorage(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function teamPageUrl(t) {
    var base = "team-page.html";
    if (t && t.id) return base + "?id=" + encodeURIComponent(t.id);
    return base;
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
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

  function rnd(seed) {
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function formatMoney(amount) {
    return "$" + Math.round(amount).toLocaleString("en-US");
  }

  function bindVaultModal(team, data) {
    if (!window.StarlingTeamVaultModal) return;
    window.StarlingTeamVaultModal.init({
      namespace: vaultNamespace(),
      trigger: el.vaultContractBtn,
      getTeam: function () {
        return team;
      },
      getData: function () {
        return data;
      },
      onVaultChange: function () {
        renderVaultSummary(team);
      },
    });
  }

  function renderVaultSummary(team) {
    if (el.vaultTeam) {
      el.vaultTeam.textContent =
        (window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(team, "Team treasury")
          : team.groupName || team.name) || "Team treasury";
    }
    if (el.vaultKas || el.vaultTotal || el.vaultMedallions) {
      var contractKas = contractKasBalance(team);
      var medallions = contractMedallionCount(team);
      if (el.vaultKas) {
        el.vaultKas.textContent = formatKas(contractKas);
      }
      if (el.vaultTotal) {
        el.vaultTotal.textContent =
          "≈ " + formatMoney(contractUsdFromKas(contractKas, team));
      }
      if (el.vaultMedallions) {
        el.vaultMedallions.textContent = String(medallions);
      }
    }
  }

  function minTeamDeposit(investments) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.minTeamDeposit) {
      return window.StarlingUserTeams.minTeamDeposit(investments);
    }
    var amounts = (investments || [])
      .map(function (row) {
        return Math.max(0, Number(row.amount) || 0);
      })
      .filter(function (amount) {
        return amount > 0;
      });
    if (!amounts.length) return 1;
    return Math.min.apply(null, amounts);
  }

  function quadraticVoteWeight(amount, minDeposit) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.quadraticVoteWeight) {
      return window.StarlingUserTeams.quadraticVoteWeight(amount, minDeposit);
    }
    var deposit = Math.max(0, Number(amount) || 0);
    var min = Math.max(0, Number(minDeposit) || 0);
    if (min <= 0) min = deposit > 0 ? deposit : 1;
    if (deposit <= 0) return 1;
    return Math.sqrt(deposit / min);
  }

  function applyQuadraticVotes(investments) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.applyQuadraticVotes) {
      return window.StarlingUserTeams.applyQuadraticVotes(investments);
    }
    var minDeposit = minTeamDeposit(investments);
    return (investments || []).map(function (row) {
      return Object.assign({}, row, {
        votes: quadraticVoteWeight(row.amount, minDeposit),
      });
    });
  }

  function formatVoteWeight(votes) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.formatQuadraticVoteWeight) {
      return window.StarlingUserTeams.formatQuadraticVoteWeight(votes);
    }
    var value = Number(votes) || 0;
    if (Math.abs(value - Math.round(value)) < 0.05) {
      return String(Math.round(value));
    }
    return value.toFixed(1);
  }

  function teamVoteStats(investments) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.teamVoteStatsFromInvestments) {
      return window.StarlingUserTeams.teamVoteStatsFromInvestments(investments);
    }
    var minDeposit = minTeamDeposit(investments);
    var totalVotes = (investments || []).reduce(function (sum, row) {
      return sum + (row.votes != null ? row.votes : quadraticVoteWeight(row.amount, minDeposit));
    }, 0);
    return {
      total: totalVotes,
      required: Math.ceil((totalVotes * 2) / 3),
    };
  }

  function formatKas(amount) {
    return Math.round(amount).toLocaleString("en-US") + " KAS";
  }

  function kasPerUsd(team) {
    var seed = hash((team.id || "team") + "::kas-rate");
    return 92 + Math.round(rnd(seed) * 36);
  }

  function vaultNamespace() {
    return "team";
  }

  function vaultStoreOptions() {
    return { namespace: vaultNamespace() };
  }

  function contractKasBalance(team) {
    if (window.StarlingTeamVaults && window.StarlingTeamVaults.getKas) {
      return window.StarlingTeamVaults.getKas(team, vaultStoreOptions());
    }
    if (isUserCreatedTeam(team)) return 0;
    var seed = hash((team.id || "team") + "::contract-kas");
    var kas = 82000 + (seed % 217000);
    return Math.min(kas, 299999);
  }

  function contractMedallionCount(team) {
    if (window.StarlingTeamVaults && window.StarlingTeamVaults.getMedallions) {
      return window.StarlingTeamVaults.getMedallions(team, vaultStoreOptions());
    }
    if (isUserCreatedTeam(team)) return 0;
    var seed = hash((team.id || "team") + "::contract-medallions");
    return 3 + (seed % 46);
  }

  function contractUsdFromKas(kas, team) {
    var rate = kasPerUsd(team);
    return rate > 0 ? Math.round(kas / rate) : 0;
  }

  function formatDate(iso) {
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

  function isUserCreatedTeam(team) {
    return !!(
      team &&
      window.StarlingUserTeams &&
      window.StarlingUserTeams.isUserCreatedTeam &&
      window.StarlingUserTeams.isUserCreatedTeam(team)
    );
  }

  function emptyAccountData(team) {
    return {
      investments: [],
      totalInvested: 0,
      vaultTotal: 0,
      balance: 0,
      spent30d: 0,
      pending: 0,
      accountOpened: team.createdAt || team.joinedAt || new Date().toISOString(),
    };
  }

  function buildAccountData(team) {
    if (isUserCreatedTeam(team)) {
      return emptyAccountData(team);
    }
    var seed = hash((team.id || "team") + "::account");
    var members = (team.members || []).slice();
    if (!members.length) {
      members = [{ id: "u-self", name: "You", emoji: "🐦" }];
    }

    var investments;
    if (window.StarlingUserTeams && window.StarlingUserTeams.buildMemberInvestments) {
      investments = window.StarlingUserTeams.buildMemberInvestments(team).slice();
    } else {
      investments = members.map(function (member, index) {
        var memberSeed = seed + hash(member.id || member.name || index);
        var base = 120 + rnd(memberSeed) * 680;
        if (member.id === "u-self" || member.name === "You") {
          base += 180 + rnd(seed + 7) * 220;
        }
        if (index < 3) base += 90;
        var amount = Math.round(base);
        return {
          id: member.id,
          name: member.name || "Member",
          emoji: member.emoji || "👤",
          color: member.color || "#000000",
          amount: amount,
        };
      });
      investments = applyQuadraticVotes(investments);
    }

    investments.sort(function (a, b) {
      return b.amount - a.amount;
    });

    var totalInvested = investments.reduce(function (sum, row) {
      return sum + row.amount;
    }, 0);

    var spent30d = Math.round(420 + rnd(seed + 11) * 880);
    var pending = Math.round(65 + rnd(seed + 19) * 240);
    var balance = Math.max(0, totalInvested - Math.round(totalInvested * (0.38 + rnd(seed + 3) * 0.22)) - pending);

    return {
      investments: investments,
      totalInvested: totalInvested,
      vaultTotal: balance + pending,
      balance: balance,
      spent30d: spent30d,
      pending: pending,
      accountOpened: new Date(Date.now() - (180 + seed % 120) * 86400000).toISOString(),
    };
  }

  function periodConfig(period) {
    if (period === "7d") return { buckets: 7, label: "day", days: 7 };
    if (period === "90d") return { buckets: 12, label: "week", days: 90 };
    if (period === "12mo") return { buckets: 12, label: "month", days: 365 };
    return { buckets: 10, label: "3-day", days: 30 };
  }

  function buildSpendingSeries(team, period, spent30d) {
    var seed = hash((team.id || "team") + "::spend::" + period);
    var cfg = periodConfig(period);
    var totalTarget = spent30d;
    if (period === "7d") totalTarget = Math.round(spent30d * 0.28);
    if (period === "90d") totalTarget = Math.round(spent30d * 2.6);
    if (period === "12mo") totalTarget = Math.round(spent30d * 9.5);

    var raw = [];
    var sum = 0;
    for (var i = 0; i < cfg.buckets; i++) {
      var v = 40 + rnd(seed + i * 17) * 160;
      raw.push(v);
      sum += v;
    }

    var scale = totalTarget / (sum || 1);
    var series = raw.map(function (v, i) {
      return {
        label: cfg.label + " " + (i + 1),
        value: Math.round(v * scale),
      };
    });

    var categories = SPENDING_CATEGORIES.map(function (name, i) {
      var share = 0.12 + rnd(seed + i * 5) * 0.28;
      return { name: name, amount: Math.round(totalTarget * share) };
    });

    var catSum = categories.reduce(function (s, c) {
      return s + c.amount;
    }, 0);
    if (catSum !== totalTarget && categories.length) {
      categories[0].amount += totalTarget - catSum;
    }

    return { series: series, categories: categories, total: totalTarget, cfg: cfg };
  }

  function drawSpendingChart(series, cfg) {
    if (!el.spendingChart || !series.length) return;

    var w = 720;
    var h = 260;
    var l = 54;
    var r = 16;
    var t = 20;
    var b = 42;
    var cw = w - l - r;
    var ch = h - t - b;
    var vals = series.map(function (p) {
      return p.value;
    });
    var maxV = Math.max.apply(null, vals.concat([1]));
    var baseY = t + ch;

    function pointX(i) {
      if (series.length === 1) return l + cw / 2;
      return l + (i / (series.length - 1)) * cw;
    }

    function pointY(v) {
      return baseY - (v / maxV) * ch;
    }

    var grid = "";
    for (var g = 0; g <= 4; g++) {
      var gy = t + (ch * g) / 4;
      var gv = Math.round(maxV - (maxV * g) / 4);
      grid +=
        '<line x1="' +
        l +
        '" y1="' +
        gy +
        '" x2="' +
        (w - r) +
        '" y2="' +
        gy +
        '" stroke="#e5e5e5" stroke-width="1" />' +
        '<text x="' +
        (l - 8) +
        '" y="' +
        (gy + 4) +
        '" text-anchor="end" font-size="10" fill="#6b6280">$' +
        gv +
        "</text>";
    }

    var linePoints = series
      .map(function (pt, i) {
        return pointX(i).toFixed(1) + "," + pointY(pt.value).toFixed(1);
      })
      .join(" ");

    var areaPath =
      "M " +
      pointX(0).toFixed(1) +
      " " +
      baseY.toFixed(1) +
      " L " +
      linePoints +
      " L " +
      pointX(series.length - 1).toFixed(1) +
      " " +
      baseY.toFixed(1) +
      " Z";

    var labels = "";
    if (series.length <= 12) {
      labels = series
        .map(function (pt, i) {
          if (series.length > 8 && i % 2 !== 0 && series.length > 7) return "";
          return (
            '<text x="' +
            pointX(i).toFixed(1) +
            '" y="' +
            (h - 14) +
            '" text-anchor="middle" font-size="9" fill="#6b6280">' +
            (i + 1) +
            "</text>"
          );
        })
        .join("");
    }

    el.spendingChart.innerHTML =
      '<defs>' +
      '<linearGradient id="spendAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#000000" stop-opacity="0.55"/>' +
      '<stop offset="100%" stop-color="#000000" stop-opacity="0.18"/>' +
      "</linearGradient>" +
      '<linearGradient id="spendLineGrad" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0%" stop-color="#262626"/>' +
      '<stop offset="100%" stop-color="#000000"/>' +
      "</linearGradient>" +
      "</defs>" +
      grid +
      '<path d="' +
      areaPath +
      '" fill="url(#spendAreaGrad)" stroke="none" />' +
      '<polyline points="' +
      linePoints +
      '" fill="none" stroke="url(#spendLineGrad)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />' +
      series
        .map(function (pt, i) {
          return (
            '<circle cx="' +
            pointX(i).toFixed(1) +
            '" cy="' +
            pointY(pt.value).toFixed(1) +
            '" r="3.5" fill="#000000" stroke="#fff" stroke-width="1.5" />'
          );
        })
        .join("") +
      labels;

    if (el.spendingCaption) {
      el.spendingCaption.textContent =
        "Spending by " +
        cfg.label +
        " · total " +
        formatMoney(
          series.reduce(function (s, p) {
            return s + p.value;
          }, 0)
        );
    }
  }

  function firstMemberName(name) {
    var parts = String(name || "Member").trim().split(/\s+/);
    return parts[0] || "Member";
  }

  function renderInvestments(data) {
    if (!el.investmentsChart) return;
    var show = data.investments;
    var voteStats = teamVoteStats(show);

    if (el.investmentsVoteTotal) {
      el.investmentsVoteTotal.textContent =
        formatVoteWeight(voteStats.total) +
        " total votes · quadratic funding (√(deposit ÷ min))";
    }

    if (!show.length) {
      el.investmentsChart.innerHTML =
        '<p class="account-empty-note">No member investments yet. Contributions will appear here once members fund the team account.</p>';
      el.investmentsChart.setAttribute(
        "aria-label",
        "No member investments yet"
      );
      return;
    }

    var minDeposit = minTeamDeposit(show);
    var pcts = show.map(function (row) {
      return (row.amount / data.totalInvested) * 100;
    });
    var maxPct = Math.max.apply(null, pcts.concat([1]));
    el.investmentsChart.setAttribute(
      "aria-label",
      "Member investment share and vote weight for " + show.length + " members"
    );

    el.investmentsChart.innerHTML = show
      .map(function (row, index) {
        var pct = pcts[index];
        var pctLabel = pct < 10 ? pct.toFixed(1) : Math.round(pct).toString();
        var barHeight = Math.max(8, Math.round((pct / maxPct) * 100));
        var voteWeight =
          row.votes != null ? row.votes : quadraticVoteWeight(row.amount, minDeposit);
        var investTitle =
          escapeHtml(row.name) +
          ": " +
          formatMoney(row.amount) +
          " invested · " +
          formatVoteWeight(voteWeight) +
          " votes (√(" +
          row.amount +
          " ÷ " +
          minDeposit +
          "))";
        return (
          '<div class="account-invest-col" title="' +
          investTitle +
          '">' +
          '<div class="account-invest-col-chart">' +
          '<span class="account-invest-pct">' +
          pctLabel +
          "%</span>" +
          '<div class="account-invest-bar-track" aria-hidden="true">' +
          '<span class="account-invest-bar-fill" style="height:' +
          barHeight +
          '%"></span>' +
          "</div>" +
          '<span class="account-invest-votes" aria-label="' +
          formatVoteWeight(voteWeight) +
          ' votes">' +
          formatVoteWeight(voteWeight) +
          "v</span>" +
          "</div>" +
          '<div class="account-invest-name-wrap">' +
          '<span class="account-invest-avatar" style="background:' +
          escapeHtml(row.color) +
          '22" title="' +
          escapeHtml(row.name) +
          '">' +
          escapeHtml(row.emoji) +
          "</span>" +
          '<span class="account-invest-name" title="' +
          investTitle +
          '">' +
          escapeHtml(firstMemberName(row.name)) +
          "</span>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderSpendingBreakdown(categories) {
    if (!el.spendingBreakdown) return;
    el.spendingBreakdown.innerHTML = categories
      .map(function (cat) {
        return (
          '<div class="account-category-chip">' +
          "<span>" +
          escapeHtml(cat.name) +
          "</span>" +
          "<strong>" +
          formatMoney(cat.amount) +
          "</strong>" +
          "</div>"
        );
      })
      .join("");
  }

  function buildTransactions(team, data) {
    var adTxs = [];
    if (window.StarlingTeamVaults && window.StarlingTeamVaults.getVault) {
      var vault = window.StarlingTeamVaults.getVault(team);
      (vault.deposits || []).forEach(function (entry) {
        if (!entry) return;
        var wallet = String(entry.wallet || "");
        if (wallet.toLowerCase().indexOf("ad") === -1) return;
        adTxs.push({
          type: "credit",
          desc: "Feed ad payment — " + wallet.replace(/^Ad:\s*/i, ""),
          amount: Math.max(0, Math.round(Number(entry.amount) || 0)),
          date: entry.at || new Date().toISOString(),
          currency: "kas",
        });
      });
    }
    if (isUserCreatedTeam(team)) {
      return adTxs;
    }
    var seed = hash((team.id || "team") + "::tx");
    var txs = [
      {
        type: "credit",
        desc: "Weekly member contributions batch",
        amount: 340 + Math.round(rnd(seed) * 120),
        daysAgo: 2,
      },
      {
        type: "debit",
        desc: "Bulk flour & yeast order — Cherry Gardens pickup",
        amount: -(185 + Math.round(rnd(seed + 1) * 60)),
        daysAgo: 4,
      },
      {
        type: "debit",
        desc: "Shared delivery van fuel reimbursement",
        amount: -(48 + Math.round(rnd(seed + 2) * 25)),
        daysAgo: 7,
      },
      {
        type: "credit",
        desc: "Marcus Rivera — extra inventory top-up",
        amount: 120,
        daysAgo: 9,
      },
      {
        type: "debit",
        desc: "Packaging supplies (boxes, labels, liners)",
        amount: -(72 + Math.round(rnd(seed + 4) * 30)),
        daysAgo: 12,
      },
      {
        type: "debit",
        desc: "Neighborhood tasting event catering",
        amount: -(210 + Math.round(rnd(seed + 5) * 40)),
        daysAgo: 18,
      },
    ];

    return adTxs.concat(
      txs.map(function (tx) {
        return Object.assign({}, tx, {
          date: new Date(Date.now() - tx.daysAgo * 86400000).toISOString(),
        });
      })
    );
  }

  function renderActivity(transactions) {
    if (!el.activityList) return;
    if (!transactions.length) {
      el.activityList.innerHTML =
        '<li class="account-activity-empty">No transactions yet.</li>';
      return;
    }
    el.activityList.innerHTML = transactions
      .map(function (tx) {
        var isCredit = tx.amount > 0;
        var sign = isCredit ? "+" : "";
        var amountLabel =
          tx.currency === "kas" ? sign + formatKas(Math.abs(tx.amount)) : sign + formatMoney(Math.abs(tx.amount));
        return (
          '<li class="account-activity-item account-activity-item--' +
          (isCredit ? "credit" : "debit") +
          '">' +
          "<div>" +
          '<p class="account-activity-desc">' +
          escapeHtml(tx.desc) +
          "</p>" +
          '<p class="account-activity-meta">' +
          escapeHtml(formatDate(tx.date)) +
          "</p>" +
          "</div>" +
          '<span class="account-activity-amount ' +
          (isCredit ? "is-credit" : "is-debit") +
          '">' +
          amountLabel +
          "</span>" +
          "</li>"
        );
      })
      .join("");
  }

  function renderSummary(team, data) {
    if (el.teamEmoji) {
      if (window.StarlingUserTeams && window.StarlingUserTeams.applyTeamIcon) {
        window.StarlingUserTeams.applyTeamIcon(el.teamEmoji, team);
      } else {
        el.teamEmoji.textContent = team.emoji || "🐦";
      }
    }
    if (el.teamName) {
      el.teamName.textContent =
        window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(team)
          : team.groupName || team.name || "Team";
    }
    if (el.meta) {
      var memberCount =
        (team.members && team.members.length) || team.memberCount || 0;
      var openedLabel = isUserCreatedTeam(team)
        ? "New team account"
        : "Account opened " + formatDate(data.accountOpened);
      el.meta.textContent =
        openedLabel + " · " + memberCount + (memberCount === 1 ? " member" : " members");
    }
    if (el.back) el.back.href = teamPageUrl(team);
    if (el.statBalance) el.statBalance.textContent = formatMoney(data.balance);
    if (el.statInvested) el.statInvested.textContent = formatMoney(data.totalInvested);
    if (el.statSpent) el.statSpent.textContent = formatMoney(data.spent30d);
    if (el.statPending) el.statPending.textContent = formatMoney(data.pending);
    if (el.statBalanceHint) {
      el.statBalanceHint.textContent = data.totalInvested
        ? Math.round((data.balance / data.totalInvested) * 100) + "% of total pool"
        : "No funds in the pool yet";
    }
    if (el.statSpentHint) {
      el.statSpentHint.textContent = data.spent30d
        ? "Avg " + formatMoney(Math.round(data.spent30d / 30)) + " / day"
        : "No spending recorded yet";
    }
    renderVaultSummary(team);
  }

  function renderSpending(team, data, period) {
    if (isUserCreatedTeam(team) || !data.spent30d) {
      if (el.spendingChart) el.spendingChart.innerHTML = "";
      if (el.spendingCaption) {
        el.spendingCaption.textContent = "No spending recorded yet.";
      }
      if (el.spendingBreakdown) el.spendingBreakdown.innerHTML = "";
      return;
    }
    var spending = buildSpendingSeries(team, period, data.spent30d);
    drawSpendingChart(spending.series, spending.cfg);
    renderSpendingBreakdown(spending.categories);
  }

  function bindPeriodTabs(team, data) {
    el.periodTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var period = tab.getAttribute("data-period");
        CURRENT_PERIOD = period;
        el.periodTabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        renderSpending(team, data, period);
      });
    });
  }

  function init() {
    var team = loadTeam();
    if (!team) {
      window.location.href = "my-teams.html";
      return;
    }

    var data = buildAccountData(team);
    var transactions = buildTransactions(team, data);

    renderSummary(team, data);
    renderInvestments(data);
    renderSpending(team, data, CURRENT_PERIOD);
    renderActivity(transactions);
    bindPeriodTabs(team, data);
    bindVaultModal(team, data);
  }

  if (document.body && document.body.classList.contains("account-page")) {
    init();
  }
})();
