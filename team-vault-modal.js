(function () {
  var el = {};
  var bound = false;
  var activeOptions = null;

  var CONTRACT_MEDALLION_POOL = [
    {
      name: "Medallion #101 — Central Park",
      trait: "European starling",
      image: "European_starling_in_CP_(33849).jpg",
    },
    {
      name: "Medallion #106 — Superb Starling",
      trait: "Lamprotornis superbus",
      image: "Superb_Starling_(Lamprotornis_superbus)_-_Flickr_-_Lip_Kee_(0).jpg",
    },
    {
      name: "Medallion #108 — Violet Back",
      trait: "Cinnyricinclus leucogaster",
      image: "Violet-backed_starling_(Cinnyricinclus_leucogaster_verreauxi)_female.jpg",
    },
    {
      name: "Medallion #110 — Hildebrandt",
      trait: "Tanzania",
      image: "Lamprotornis_hildebrandti_-Tanzania-8-2c.jpg",
    },
    {
      name: "Medallion #112 — Cape Glossy",
      trait: "Lamprotornis nitens",
      image: "Cape Glossy Starling (Lamprotornis nitens) (31655330124).jpg",
    },
    {
      name: "Medallion #103 — Bodega Head",
      trait: "Sonoma coast",
      image: "Sturnus_vulgaris_(European_starling)_at_Bodega_Head-1209.jpg",
    },
  ];

  function cacheElements() {
    el.modal = document.getElementById("vault-contract-modal");
    el.close = document.getElementById("vault-modal-close");
    el.team = document.getElementById("vault-modal-team");
    el.address = document.getElementById("vault-modal-address");
    el.balance = document.getElementById("vault-modal-balance");
    el.balanceUsd = document.getElementById("vault-modal-balance-usd");
    el.medallions = document.getElementById("vault-modal-medallions");
    el.medallionsList = document.getElementById("vault-modal-medallions-list");
    el.holdingsTabs = document.querySelectorAll(".vault-holdings-tab");
    el.holdingsPanels = document.querySelectorAll(".vault-holdings-panel");
    el.voteThreshold = document.getElementById("vault-modal-vote-threshold");
    el.ledger = document.getElementById("vault-modal-ledger");
    el.depositBtn = document.getElementById("vault-deposit-btn");
    el.walletPicker = document.getElementById("vault-wallet-picker");
    el.depositHint = document.getElementById("vault-deposit-hint");
    el.depositStatus = document.getElementById("vault-deposit-status");
    el.walletOptions = document.querySelectorAll(".vault-wallet-option");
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

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function formatMoney(amount) {
    return "$" + Math.round(amount).toLocaleString("en-US");
  }

  function formatKas(amount) {
    return Math.round(amount).toLocaleString("en-US") + " KAS";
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

  function firstMemberName(name) {
    var parts = String(name || "Member").trim().split(/\s+/);
    return parts[0] || "Member";
  }

  function vaultContractAddress(team) {
    var seed = hash((team.id || "team") + "::multisig");
    var hex = (seed % 16777215).toString(16);
    while (hex.length < 6) hex = "0" + hex;
    return "kaspa:qz" + hex + "…multisig";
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

  function kasPerUsd(team) {
    var seed = hash((team.id || "team") + "::kas-rate");
    return 92 + Math.round(rnd(seed) * 36);
  }

  function isUserCreatedTeam(team) {
    return !!(
      team &&
      window.StarlingUserTeams &&
      window.StarlingUserTeams.isUserCreatedTeam &&
      window.StarlingUserTeams.isUserCreatedTeam(team)
    );
  }

  function vaultNamespace() {
    return activeOptions && activeOptions.namespace === "arbitration"
      ? "arbitration"
      : "team";
  }

  function vaultStoreOptions() {
    return { namespace: vaultNamespace() };
  }

  function vaultProductName() {
    return vaultNamespace() === "arbitration" ? "Arbitration Vault" : "Team Vault";
  }

  function vaultTreasuryFallback() {
    return vaultNamespace() === "arbitration"
      ? "Arbitration treasury"
      : "Team treasury";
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
    if (vaultNamespace() === "arbitration") return 0;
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

  function wikimediaPhoto(filename, width) {
    return (
      "https://commons.wikimedia.org/wiki/Special:FilePath/" +
      encodeURIComponent(filename) +
      "?width=" +
      (width || 120)
    );
  }

  function buildContractMedallions(team, count, investments) {
    var total = Math.max(0, Math.floor(count || 0));
    var seed = hash((team.id || "team") + "::contract-medallion-list");
    var owners = (investments || []).slice();
    if (!owners.length) {
      owners = [{ name: "You", emoji: "🐦", color: "#000000" }];
    }
    var out = [];
    for (var i = 0; i < total; i++) {
      var tpl = CONTRACT_MEDALLION_POOL[(seed + i * 3) % CONTRACT_MEDALLION_POOL.length];
      var owner = owners[(seed + i * 5) % owners.length];
      out.push({
        name: tpl.name,
        trait: tpl.trait,
        image: wikimediaPhoto(tpl.image, 120),
        ownerName: owner.name || "Member",
        ownerEmoji: owner.emoji || "👤",
        ownerColor: owner.color || "#000000",
      });
    }
    return out;
  }

  function fakeKaspaHex(seed, salt) {
    var hex = "";
    var i = 0;
    while (hex.length < 64) {
      var chunk = (hash(String(seed) + String(salt || "") + ":" + i) >>> 0).toString(16);
      while (chunk.length < 8) chunk = "0" + chunk;
      hex += chunk;
      i += 1;
    }
    return hex.slice(0, 64);
  }

  function shortenKaspaHex(hex) {
    if (!hex || hex.length <= 12) return hex || "";
    return hex.slice(0, 4) + "…" + hex.slice(-6);
  }

  function kaspaExplorerBlockUrl(blockHash) {
    return "https://explorer.kaspa.org/blocks/" + blockHash;
  }

  function kaspaExplorerTxUrl(txHash) {
    return "https://explorer.kaspa.org/txs/" + txHash;
  }

  function fakeWalletRef(seed, suffix) {
    var hex = (hash(String(seed) + suffix) % 16777215).toString(16);
    while (hex.length < 6) hex = "0" + hex;
    return "kaspa:qz" + hex + "…" + suffix;
  }

  function formatBlockNumber(seed) {
    return (1280000 + (hash(String(seed)) % 18500)).toLocaleString("en-US");
  }

  function buildVaultLedgerTxs(team) {
    var contractRef = vaultContractAddress(team);
    var depositEntries = [];
    if (window.StarlingTeamVaults && window.StarlingTeamVaults.getVault) {
      var vault = window.StarlingTeamVaults.getVault(team);
      (vault.deposits || []).forEach(function (entry, index) {
        if (!entry) return;
        var wallet = String(entry.wallet || "wallet");
        var isAd = wallet.toLowerCase().indexOf("ad") !== -1;
        var when = entry.at || new Date().toISOString();
        var txSeed = hash((team.id || "team") + "::deposit::" + when + "::" + index);
        var txHash = fakeKaspaHex(txSeed, "tx");
        depositEntries.push({
          direction: "in",
          label: isAd
            ? "Feed ad payment — " + wallet.replace(/^Ad:\s*/i, "")
            : "Deposit — " + walletLabel(wallet),
          from: wallet,
          to: contractRef,
          kas: Math.max(0, Math.round(Number(entry.amount) || 0)),
          txHash: txHash,
          txHashLabel: shortenKaspaHex(txHash),
          blockHash: fakeKaspaHex(txSeed, "block"),
          block: formatBlockNumber(txSeed),
          date: when,
        });
      });
    }

    if (isUserCreatedTeam(team)) {
      return depositEntries;
    }
    var seed = hash((team.id || "team") + "::multisig-ledger");
    var contractRef = vaultContractAddress(team);
    var entries = [
      {
        direction: "in",
        label: "Member deposit — weekly batch",
        from: fakeWalletRef(seed + 1, "a1"),
        to: contractRef,
        kas: 1840 + Math.round(rnd(seed + 2) * 420),
        daysAgo: 1,
        hoursAgo: 6,
      },
      {
        direction: "out",
        label: "Approved payout — packaging supplier",
        from: contractRef,
        to: fakeWalletRef(seed + 3, "b7"),
        kas: -(520 + Math.round(rnd(seed + 4) * 90)),
        daysAgo: 3,
        hoursAgo: 0,
      },
      {
        direction: "in",
        label: "Member deposit — Marcus Rivera",
        from: fakeWalletRef(seed + 5, "c2"),
        to: contractRef,
        kas: 640,
        daysAgo: 5,
        hoursAgo: 0,
      },
      {
        direction: "out",
        label: "Approved payout — shared delivery fuel",
        from: contractRef,
        to: fakeWalletRef(seed + 6, "d4"),
        kas: -(180 + Math.round(rnd(seed + 7) * 40)),
        daysAgo: 8,
        hoursAgo: 0,
      },
      {
        direction: "in",
        label: "Member deposit — Elena Torres",
        from: fakeWalletRef(seed + 8, "e8"),
        to: contractRef,
        kas: 910 + Math.round(rnd(seed + 9) * 120),
        daysAgo: 11,
        hoursAgo: 0,
      },
      {
        direction: "out",
        label: "Approved payout — bulk ingredients",
        from: contractRef,
        to: fakeWalletRef(seed + 10, "f1"),
        kas: -(760 + Math.round(rnd(seed + 11) * 110)),
        daysAgo: 14,
        hoursAgo: 0,
      },
      {
        direction: "in",
        label: "Multisig initialization — founding deposit",
        from: fakeWalletRef(seed + 12, "v0"),
        to: contractRef,
        kas: 2200 + Math.round(rnd(seed + 13) * 300),
        daysAgo: 21,
        hoursAgo: 0,
      },
    ];

    return depositEntries.concat(
      entries.map(function (entry, index) {
        var txSeed = seed + index * 31;
        var when = new Date(
          Date.now() - entry.daysAgo * 86400000 - (entry.hoursAgo || 0) * 3600000
        );
        var txHash = fakeKaspaHex(txSeed, "tx");
        return Object.assign({}, entry, {
          txHash: txHash,
          txHashLabel: shortenKaspaHex(txHash),
          blockHash: fakeKaspaHex(txSeed, "block"),
          block: formatBlockNumber(txSeed),
          date: when.toISOString(),
        });
      })
    );
  }

  function switchVaultHoldingsTab(tabId) {
    el.holdingsTabs.forEach(function (tab) {
      var active = tab.getAttribute("data-holdings-tab") === tabId;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
    });
    el.holdingsPanels.forEach(function (panel) {
      var match = panel.id === "vault-holdings-panel-" + tabId;
      panel.classList.toggle("is-active", match);
      panel.hidden = !match;
    });
  }

  function resetVaultHoldingsTab() {
    switchVaultHoldingsTab("funds");
  }

  function resetVaultDepositUi() {
    if (el.walletPicker) el.walletPicker.hidden = true;
    if (el.depositHint) {
      el.depositHint.textContent = "Connect an external wallet to add funds.";
    }
    if (el.depositStatus) el.depositStatus.textContent = "";
    if (el.depositBtn) {
      el.depositBtn.textContent = "Deposit to " + vaultProductName();
      el.depositBtn.disabled = false;
    }
  }

  function walletLabel(id) {
    if (id === "metamask") return "MetaMask";
    if (id === "trust") return "Trust Wallet";
    if (id === "walletconnect") return "WalletConnect";
    return "External wallet";
  }

  function renderVaultContractMedallions(team, count, investments) {
    if (!el.medallionsList) return;
    var items = buildContractMedallions(team, count, investments);
    if (!items.length) {
      el.medallionsList.innerHTML =
        '<li class="vault-medallion-item"><p class="vault-medallion-name">No medallions deposited yet.</p></li>';
      return;
    }
    el.medallionsList.innerHTML = items
      .map(function (item) {
        return (
          '<li class="vault-medallion-item">' +
          '<img class="vault-medallion-thumb" src="' +
          escapeHtml(item.image) +
          '" alt="" loading="lazy" decoding="async" />' +
          '<div class="vault-medallion-meta">' +
          '<p class="vault-medallion-name">' +
          escapeHtml(item.name) +
          "</p>" +
          '<p class="vault-medallion-trait">' +
          escapeHtml(item.trait) +
          "</p>" +
          "</div>" +
          '<div class="vault-medallion-owner" title="Deposited by ' +
          escapeHtml(item.ownerName) +
          '">' +
          '<span class="vault-medallion-owner-avatar" style="background:' +
          escapeHtml(item.ownerColor) +
          '33">' +
          escapeHtml(item.ownerEmoji) +
          "</span>" +
          '<span class="vault-medallion-owner-name">' +
          escapeHtml(firstMemberName(item.ownerName)) +
          "</span>" +
          "</div></li>"
        );
      })
      .join("");
  }

  function renderVaultLedger(team) {
    if (!el.ledger) return;
    var txs = buildVaultLedgerTxs(team);
    if (!txs.length) {
      el.ledger.innerHTML =
        '<li class="vault-ledger-empty">No vault transactions yet.</li>';
      return;
    }
    el.ledger.innerHTML = txs
      .map(function (tx) {
        var isIn = tx.direction === "in";
        var sign = isIn ? "+" : "−";
        var amount = formatKas(Math.abs(tx.kas));
        return (
          '<li class="vault-ledger-item vault-ledger-item--' +
          (isIn ? "in" : "out") +
          '">' +
          '<div class="vault-ledger-item-head">' +
          '<span class="vault-ledger-direction">' +
          (isIn ? "Inbound" : "Outbound") +
          "</span>" +
          '<span class="vault-ledger-status">Confirmed</span>' +
          "</div>" +
          '<p class="vault-ledger-label">' +
          escapeHtml(tx.label) +
          "</p>" +
          '<p class="vault-ledger-route">' +
          '<span class="vault-ledger-wallet">' +
          escapeHtml(tx.from) +
          "</span>" +
          '<span class="vault-ledger-arrow" aria-hidden="true">→</span>' +
          '<span class="vault-ledger-wallet">' +
          escapeHtml(tx.to) +
          "</span>" +
          "</p>" +
          '<div class="vault-ledger-item-foot">' +
          '<span class="vault-ledger-amount">' +
          sign +
          amount +
          "</span>" +
          '<span class="vault-ledger-meta">' +
          '<a class="vault-ledger-link" href="' +
          escapeHtml(kaspaExplorerBlockUrl(tx.blockHash)) +
          '" target="_blank" rel="noopener noreferrer" title="View block on Kaspa explorer">Block #' +
          escapeHtml(tx.block) +
          "</a>" +
          '<span class="vault-ledger-meta-sep" aria-hidden="true"> · </span>' +
          '<a class="vault-ledger-link" href="' +
          escapeHtml(kaspaExplorerTxUrl(tx.txHash)) +
          '" target="_blank" rel="noopener noreferrer" title="View transaction on Kaspa explorer">' +
          escapeHtml(tx.txHashLabel || shortenKaspaHex(tx.txHash)) +
          "</a>" +
          "</span>" +
          "</div>" +
          '<time class="vault-ledger-time" datetime="' +
          escapeHtml(tx.date) +
          '">' +
          escapeHtml(formatDate(tx.date)) +
          "</time>" +
          "</li>"
        );
      })
      .join("");
  }

  function buildVaultData(team) {
    if (isUserCreatedTeam(team)) {
      return { investments: [] };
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
        return {
          id: member.id,
          name: member.name || "Member",
          emoji: member.emoji || "👤",
          color: member.color || "#000000",
          amount: Math.round(base),
        };
      });
      investments = applyQuadraticVotes(investments);
    }

    investments.sort(function (a, b) {
      return b.amount - a.amount;
    });

    return { investments: investments };
  }

  function open(team, data) {
    if (!el.modal || !team) return;
    data = data || buildVaultData(team);
    var votes = teamVoteStats(data.investments);
    var contractKas = contractKasBalance(team);
    var medallionCount = contractMedallionCount(team);

    if (el.team) {
      el.team.textContent =
        window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(team, vaultTreasuryFallback())
          : team.groupName || team.name || vaultTreasuryFallback();
    }
    if (el.address) el.address.textContent = vaultContractAddress(team);
    var titleEl = document.getElementById("vault-modal-title");
    if (titleEl) titleEl.textContent = vaultProductName();
    var eyebrowEl = document.querySelector(".vault-contract-eyebrow");
    if (eyebrowEl) {
      eyebrowEl.textContent =
        vaultNamespace() === "arbitration" ? "Arbitration vault" : "Team vault";
    }
    if (el.balance) el.balance.textContent = formatKas(contractKas);
    if (el.balanceUsd) {
      el.balanceUsd.textContent = "≈ " + formatMoney(contractUsdFromKas(contractKas, team));
    }
    if (el.medallions) el.medallions.textContent = String(medallionCount);
    renderVaultContractMedallions(team, medallionCount, data.investments);
    if (el.voteThreshold) {
      el.voteThreshold.textContent =
        formatVoteWeight(votes.required) + " of " + formatVoteWeight(votes.total) + " votes";
    }
    renderVaultLedger(team);
    resetVaultHoldingsTab();
    resetVaultDepositUi();
    if (typeof el.modal.showModal === "function") {
      el.modal.showModal();
    }
  }

  function close() {
    if (!el.modal) return;
    resetVaultDepositUi();
    if (typeof el.modal.close === "function") {
      el.modal.close();
    }
  }

  function currentTeam() {
    return activeOptions && activeOptions.getTeam ? activeOptions.getTeam() : null;
  }

  function currentData() {
    return activeOptions && activeOptions.getData ? activeOptions.getData() : null;
  }

  function notifyVaultChanged(team, vault) {
    if (activeOptions && typeof activeOptions.onVaultChange === "function") {
      activeOptions.onVaultChange(team, vault);
    }
    try {
      window.dispatchEvent(
        new CustomEvent("starling-team-vault-change", {
          detail: {
            teamId: team && team.id,
            namespace: vaultNamespace(),
            vault: vault,
          },
        })
      );
    } catch (e) {
      /* ignore */
    }
  }

  function applyDeposit(walletId) {
    var team = currentTeam();
    if (!team || !team.id) return null;
    var amount =
      (window.StarlingTeamVaults && window.StarlingTeamVaults.DEFAULT_DEPOSIT_KAS) ||
      250;
    if (window.StarlingTeamVaults && window.StarlingTeamVaults.deposit) {
      return window.StarlingTeamVaults.deposit(
        team,
        amount,
        { wallet: walletId },
        vaultStoreOptions()
      );
    }
    return null;
  }

  function bindControls() {
    if (bound) return;
    bound = true;

    el.holdingsTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchVaultHoldingsTab(tab.getAttribute("data-holdings-tab"));
      });
    });

    if (el.close) {
      el.close.addEventListener("click", close);
    }

    if (el.modal) {
      el.modal.addEventListener("click", function (event) {
        if (event.target === el.modal) close();
      });
      el.modal.addEventListener("cancel", function (event) {
        event.preventDefault();
        close();
      });
    }

    if (el.depositBtn) {
      el.depositBtn.addEventListener("click", function () {
        if (!el.walletPicker) return;
        var showing = !el.walletPicker.hidden;
        el.walletPicker.hidden = showing;
        if (!showing) {
          if (el.depositHint) {
            el.depositHint.textContent = "Select MetaMask, Trust Wallet, or WalletConnect.";
          }
          el.walletPicker.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
      });
    }

    el.walletOptions.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var walletId = btn.getAttribute("data-wallet");
        var team = currentTeam();
        if (el.walletPicker) el.walletPicker.hidden = true;
        if (el.depositBtn) {
          el.depositBtn.textContent = "Depositing…";
          el.depositBtn.disabled = true;
        }
        if (el.depositHint) {
          el.depositHint.textContent = "Confirm the deposit in " + walletLabel(walletId) + ".";
        }
        window.setTimeout(function () {
          var vault = applyDeposit(walletId);
          if (el.depositBtn) {
            el.depositBtn.textContent = "Deposit to " + vaultProductName();
            el.depositBtn.disabled = false;
          }
          if (el.depositHint) {
            el.depositHint.textContent =
              walletLabel(walletId) + " connected. You can deposit again anytime.";
          }
          if (el.depositStatus) {
            el.depositStatus.textContent = vault
              ? "Deposited " +
                formatKas(
                  (window.StarlingTeamVaults &&
                    window.StarlingTeamVaults.DEFAULT_DEPOSIT_KAS) ||
                    250
                ) +
                " from " +
                walletLabel(walletId) +
                " into this " +
                (vaultNamespace() === "arbitration" ? "panel" : "team") +
                "'s vault only."
              : "Deposit request sent from " +
                walletLabel(walletId) +
                ". Funds will appear after on-chain confirmation.";
          }
          if (team && vault) {
            open(team, currentData());
            notifyVaultChanged(team, vault);
          }
        }, 1200);
      });
    });
  }

  function init(options) {
    cacheElements();
    if (!el.modal) return;
    activeOptions = options || {};
    if (activeOptions.trigger && !activeOptions.trigger.__starlingVaultBound) {
      activeOptions.trigger.__starlingVaultBound = true;
      activeOptions.trigger.addEventListener("click", function () {
        var team = currentTeam();
        var data = currentData();
        if (team) open(team, data);
      });
    }
    bindControls();
  }

  window.StarlingTeamVaultModal = {
    init: init,
    open: open,
    close: close,
    buildVaultData: buildVaultData,
    contractKasBalance: contractKasBalance,
    contractMedallionCount: contractMedallionCount,
  };
})();
