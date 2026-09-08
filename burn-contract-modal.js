(function () {
  var BURN_TYPE_IDS = { "proof-gated": true, burn: true };
  var DEFAULT_DEPOSIT_KAS = 250;
  var MAX_STAKER_FACES = 35;
  var TARGET_DEMO_STAKERS = 35;
  var STAKER_PORTRAITS = [
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=96&h=96&fit=crop&q=80",
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=96&h=96&fit=crop&q=80",
  ];
  var DEFAULT_TERMS =
    "Each member stakes cash and/or medallions on this agreement. If the team votes that they kept their end, the stake is returned automatically. If a majority votes that they failed, the stake is permanently burnt.";
  var MEDALLION_POOL = [
    {
      name: "Medallion #101 — Central Park",
      trait: "European starling",
      image: "European_starling_in_CP_(33849).jpg",
      rarity: "common",
    },
    {
      name: "Medallion #106 — Superb Starling",
      trait: "Lamprotornis superbus",
      image: "Superb_Starling_(Lamprotornis_superbus)_-_Flickr_-_Lip_Kee_(0).jpg",
      rarity: "uncommon",
    },
    {
      name: "Medallion #108 — Violet Back",
      trait: "Cinnyricinclus leucogaster",
      image: "Violet-backed_starling_(Cinnyricinclus_leucogaster_verreauxi)_female.jpg",
      rarity: "rare",
    },
    {
      name: "Medallion #110 — Hildebrandt",
      trait: "Tanzania",
      image: "Lamprotornis_hildebrandti_-Tanzania-8-2c.jpg",
      rarity: "common",
    },
    {
      name: "Medallion #112 — Cape Glossy",
      trait: "Lamprotornis nitens",
      image: "Cape Glossy Starling (Lamprotornis nitens) (31655330124).jpg",
      rarity: "uncommon",
    },
    {
      name: "Medallion #103 — Bodega Head",
      trait: "Sonoma coast",
      image: "Sturnus_vulgaris_(European_starling)_at_Bodega_Head-1209.jpg",
      rarity: "rare",
    },
  ];

  var el = {};
  var bound = false;
  var activeContract = null;
  var activeTeam = null;
  var onChange = null;
  var termsTimer = null;

  function isBurnType(typeId) {
    return !!BURN_TYPE_IDS[typeId];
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

  function formatKas(amount) {
    return Math.round(Math.max(0, Number(amount) || 0)).toLocaleString("en-US") + " KAS";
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

  function wikimediaPhoto(filename, width) {
    return (
      "https://commons.wikimedia.org/wiki/Special:FilePath/" +
      encodeURIComponent(filename) +
      "?width=" +
      (width || 120)
    );
  }

  function walletLabel(id) {
    if (id === "metamask") return "MetaMask";
    if (id === "trust") return "Trust Wallet";
    if (id === "walletconnect") return "WalletConnect";
    return "External wallet";
  }

  function isUserCreatedTeam(team) {
    return !!(
      team &&
      window.StarlingUserTeams &&
      window.StarlingUserTeams.isUserCreatedTeam &&
      window.StarlingUserTeams.isUserCreatedTeam(team)
    );
  }

  function teamMembers(team) {
    var members = (team && team.members && team.members.length
      ? team.members
      : [{ id: "u-self", name: "You", emoji: "🐦", color: "#000000" }]
    ).slice();
    return members.map(function (member, index) {
      return {
        id: member.id || "member-" + index,
        name: member.name || "Member",
        emoji: member.emoji || "👤",
        color: member.color || "#000000",
        photo: member.photo || member.avatar || member.picture || "",
      };
    });
  }

  function currentMember(team) {
    var members = teamMembers(team);
    var self = members.find(function (row) {
      return row.id === "u-self";
    });
    if (self) return self;
    if (window.StarlingSession && window.StarlingSession.getUser) {
      var user = window.StarlingSession.getUser();
      if (user && user.id) {
        var match = members.find(function (row) {
          return row.id === user.id;
        });
        if (match) return match;
        return {
          id: user.id,
          name: user.name || "You",
          emoji: "🐦",
          color: "#000000",
        };
      }
    }
    return members[0] || { id: "u-self", name: "You", emoji: "🐦", color: "#000000" };
  }

  function isFacePhotoUrl(url) {
    var s = String(url || "").toLowerCase();
    if (!s) return true;
    return (
      s.indexOf("randomuser.me") !== -1 ||
      s.indexOf("/portraits/") !== -1 ||
      s.indexOf("images.unsplash.com/photo-") !== -1 ||
      s.indexOf("data:image/svg+xml") === 0
    );
  }

  function memberPhotoUrl(member, stake) {
    var stored = stake && stake.memberPhoto;
    if (stored && !isFacePhotoUrl(stored)) return stored;
    if (member && (member.photo || member.avatar || member.picture)) {
      var url = member.photo || member.avatar || member.picture;
      if (url && !isFacePhotoUrl(url)) return url;
    }
    return "";
  }

  function stakeIsPlaced(stake) {
    if (!stake) return false;
    return (Number(stake.kas) || 0) > 0 || !!(stake.medallions && stake.medallions.length);
  }

  function placedStakers(contract, team) {
    var members = teamMembers(team);
    var seen = {};
    var stakers = [];
    (contract.burnStakes || []).forEach(function (stake) {
      if (!stakeIsPlaced(stake) || !stake.memberId || seen[stake.memberId]) return;
      seen[stake.memberId] = true;
      var member = members.find(function (row) {
        return row.id === stake.memberId;
      }) || {
        id: stake.memberId,
        name: stake.memberName,
        emoji: stake.memberEmoji,
        color: stake.memberColor,
        photo: stake.memberPhoto,
      };
      stakers.push({
        id: member.id,
        name: member.name || stake.memberName || "Member",
        emoji: member.emoji || stake.memberEmoji || "👤",
        color: member.color || stake.memberColor || "#000000",
        photo: memberPhotoUrl(member, stake),
        status: stake.status || "held",
      });
    });
    return stakers;
  }

  function firstName(name) {
    var parts = String(name || "Member").trim().split(/\s+/);
    return parts[0] || "Member";
  }

  function nextId(prefix) {
    return prefix + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  var NFT_LEVEL_RANK = { common: 1, uncommon: 2, rare: 3 };

  function normalizeNftLevel(level) {
    var key = String(level || "common").toLowerCase();
    return NFT_LEVEL_RANK[key] ? key : "common";
  }

  function nftLevelRank(level) {
    return NFT_LEVEL_RANK[normalizeNftLevel(level)] || 1;
  }

  function nftLevelLabel(level) {
    var key = normalizeNftLevel(level);
    return key.charAt(0).toUpperCase() + key.slice(1);
  }

  function minKasRequired(contract) {
    return Math.max(0, Math.round(Number(contract && contract.minKas) || 0));
  }

  function minNftRequired(contract) {
    return normalizeNftLevel(contract && contract.minNftLevel);
  }

  function pickMedallion(seed, minLevel) {
    var needed = nftLevelRank(minLevel);
    var pool = MEDALLION_POOL.filter(function (row) {
      return nftLevelRank(row.rarity) >= needed;
    });
    if (!pool.length) pool = MEDALLION_POOL;
    var tpl = pool[seed % pool.length];
    return {
      id: nextId("med-"),
      name: tpl.name,
      trait: tpl.trait,
      image: wikimediaPhoto(tpl.image, 120),
      rarity: normalizeNftLevel(tpl.rarity),
    };
  }

  function ensureBurnState(contract, team) {
    if (!contract) return contract;
    if (!Array.isArray(contract.burnStakes)) contract.burnStakes = [];
    if (!Array.isArray(contract.burnLedger)) contract.burnLedger = [];
    if (contract.termsLocked !== true) contract.termsLocked = true;
    if (typeof contract.terms !== "string" || !contract.terms.trim()) {
      contract.terms = DEFAULT_TERMS;
    }
    contract.minKas = minKasRequired(contract);
    contract.minNftLevel = minNftRequired(contract);
    seedDemoStakes(contract, team);
    (contract.burnStakes || []).forEach(function (stake) {
      if (!stake) return;
      if (isFacePhotoUrl(stake.memberPhoto)) stake.memberPhoto = "";
    });
    if (!isUserCreatedTeam(team)) contract.burnSeeded = true;
    contract.burnStakes.forEach(function (stake) {
      if (!stake.votes || typeof stake.votes !== "object") stake.votes = {};
      if (!Array.isArray(stake.medallions)) stake.medallions = [];
      if (!stake.status) stake.status = "held";
      maybeResolveStake(contract, stake, team, { silent: true });
    });
    return contract;
  }

  function seedDemoStakes(contract, team) {
    if (isUserCreatedTeam(team)) return;
    var members = teamMembers(team);
    if (!members.length) return;
    var me = currentMember(team);
    var subjects = members.filter(function (row) {
      return row.id !== me.id;
    });
    if (!subjects.length) subjects = members.slice();
    if (!Array.isArray(contract.burnStakes)) contract.burnStakes = [];
    if (!Array.isArray(contract.burnLedger)) contract.burnLedger = [];
    var taken = {};
    contract.burnStakes.forEach(function (stake, index) {
      if (stake && stake.memberId) taken[stake.memberId] = true;
      var kas = Number(stake.kas) || 0;
      var meds = stake.medallions || [];
      if (kas > 0 && meds.length) {
        if (index % 2 === 0) stake.medallions = [];
        else stake.kas = 0;
      }
    });
    var seed = hash((contract.id || "burn") + "::" + (team && team.id ? team.id : "team"));
    var now = new Date().toISOString();
    var minKas = minKasRequired(contract);
    var minNft = minNftRequired(contract);
    for (var i = 0; i < subjects.length && contract.burnStakes.length < TARGET_DEMO_STAKERS; i++) {
      var member = subjects[i];
      if (taken[member.id]) continue;
      var cashOnly = contract.burnStakes.length % 2 === 0;
      var kas = 0;
      var medallions = [];
      if (cashOnly) {
        kas = Math.max(minKas, minKas + Math.round(rnd(seed + i * 17) * 900));
        if (!kas) kas = Math.round(250 + rnd(seed + i * 19) * 750);
      } else {
        medallions = [pickMedallion(seed + i, minNft)];
      }
      var stake = {
        id: nextId("stk-"),
        memberId: member.id,
        memberName: member.name,
        memberEmoji: member.emoji,
        memberColor: member.color,
        memberPhoto: memberPhotoUrl(member),
        kas: kas,
        medallions: medallions,
        votes: {},
        status: "held",
        resolvedAt: null,
      };
      seedSwingVotes(
        stake,
        members,
        me.id,
        seed + i * 31,
        contract.burnStakes.length % 5 === 2 ? "no" : "yes"
      );
      contract.burnStakes.push(stake);
      contract.burnLedger.push({
        id: nextId("led-"),
        kind: "deposit",
        memberName: member.name,
        kas: kas,
        medallions: medallions.length,
        at: now,
      });
      taken[member.id] = true;
    }
  }

  function seedSwingVotes(stake, members, currentId, seed, lean) {
    var eligible = members.filter(function (row) {
      return row.id !== stake.memberId;
    });
    var needed = majorityNeeded(eligible.length);
    var toSeed = Math.max(0, needed - 1);
    var seeded = 0;
    var vote = lean === "no" ? "no" : "yes";
    for (var i = 0; i < eligible.length && seeded < toSeed; i++) {
      var voter = eligible[i];
      if (voter.id === currentId) continue;
      stake.votes[voter.id] = vote;
      seeded += 1;
    }
  }

  function majorityNeeded(eligibleCount) {
    return Math.floor(Math.max(0, eligibleCount) / 2) + 1;
  }

  function eligibleVoters(stake, team) {
    return teamMembers(team).filter(function (row) {
      return row.id !== stake.memberId;
    });
  }

  function tallyStake(stake, team) {
    var eligible = eligibleVoters(stake, team);
    var yes = 0;
    var no = 0;
    eligible.forEach(function (row) {
      var vote = stake.votes && stake.votes[row.id];
      if (vote === "yes") yes += 1;
      else if (vote === "no") no += 1;
    });
    return {
      eligible: eligible.length,
      yes: yes,
      no: no,
      needed: majorityNeeded(eligible.length),
    };
  }

  function appendLedger(contract, kind, stake) {
    contract.burnLedger.unshift({
      id: nextId("led-"),
      kind: kind,
      memberName: stake.memberName,
      kas: stake.kas || 0,
      medallions: (stake.medallions || []).length,
      at: new Date().toISOString(),
    });
  }

  function maybeResolveStake(contract, stake, team, options) {
    if (!stake || stake.status !== "held") return false;
    var tally = tallyStake(stake, team);
    if (tally.no >= tally.needed && tally.needed > 0) {
      stake.status = "burnt";
      stake.resolvedAt = new Date().toISOString();
      if (!options || !options.silent) appendLedger(contract, "burn", stake);
      return true;
    }
    if (tally.yes >= tally.needed && tally.needed > 0) {
      stake.status = "returned";
      stake.resolvedAt = new Date().toISOString();
      if (!options || !options.silent) appendLedger(contract, "return", stake);
      return true;
    }
    return false;
  }

  function holdingsTotals(contract) {
    var kas = 0;
    var medallions = [];
    (contract.burnStakes || []).forEach(function (stake) {
      if (stake.status !== "held") return;
      kas += Number(stake.kas) || 0;
      (stake.medallions || []).forEach(function (item) {
        medallions.push({
          name: item.name,
          trait: item.trait,
          image: item.image,
          ownerName: stake.memberName,
          ownerEmoji: stake.memberEmoji,
          ownerColor: stake.memberColor,
        });
      });
    });
    return { kas: kas, medallions: medallions };
  }

  function findOpenStake(contract, memberId) {
    return (contract.burnStakes || []).find(function (stake) {
      return stake.memberId === memberId && stake.status === "held";
    });
  }

  function addToStake(contract, member, patch) {
    var stake = findOpenStake(contract, member.id);
    if (!stake) {
      stake = {
        id: nextId("stk-"),
        memberId: member.id,
        memberName: member.name,
        memberEmoji: member.emoji,
        memberColor: member.color,
        memberPhoto: memberPhotoUrl(member),
        kas: 0,
        medallions: [],
        votes: {},
        status: "held",
        resolvedAt: null,
      };
      contract.burnStakes.unshift(stake);
    }
    if (patch.kas) stake.kas = (Number(stake.kas) || 0) + patch.kas;
    if (patch.medallion) stake.medallions.push(patch.medallion);
    appendLedger(contract, "deposit", {
      memberName: member.name,
      kas: patch.kas || 0,
      medallions: patch.medallion ? [patch.medallion] : [],
    });
    return stake;
  }

  function cacheElements() {
    el.modal = document.getElementById("burn-contract-modal");
    el.close = document.getElementById("burn-modal-close");
    el.team = document.getElementById("burn-modal-team");
    el.reqs = document.getElementById("burn-modal-reqs");
    el.reqKas = document.getElementById("burn-modal-req-kas");
    el.reqNft = document.getElementById("burn-modal-req-nft");
    el.stakers = document.getElementById("burn-modal-stakers");
    el.stakersFaces = document.getElementById("burn-modal-stakers-faces");
    el.stakersCaption = document.getElementById("burn-modal-stakers-caption");
    el.terms = document.getElementById("burn-modal-terms");
    el.kas = document.getElementById("burn-modal-kas");
    el.medallions = document.getElementById("burn-modal-medallions");
    el.medallionsList = document.getElementById("burn-modal-medallions-list");
    el.stakesList = document.getElementById("burn-stakes-list");
    el.ledger = document.getElementById("burn-modal-ledger");
    el.holdingsTabs = document.querySelectorAll("[data-burn-tab]");
    el.mainTabs = document.querySelectorAll("[data-burn-main-tab]");
    el.agreementPanel = document.getElementById("burn-main-panel-agreement");
    el.stakesPanel = document.getElementById("burn-main-panel-stakes");
    el.fundsPanel = document.getElementById("burn-holdings-panel-funds");
    el.medallionsPanel = document.getElementById("burn-holdings-panel-medallions");
    el.walletPicker = document.getElementById("burn-wallet-picker");
    el.depositKasBtn = document.getElementById("burn-deposit-kas-btn");
    el.depositMedallionBtn = document.getElementById("burn-deposit-medallion-btn");
    el.depositHint = document.getElementById("burn-deposit-hint");
    el.depositStatus = document.getElementById("burn-deposit-status");
    el.walletOptions = document.querySelectorAll("[data-burn-wallet]");
  }

  function switchMainTab(tabId) {
    var id = tabId === "stakes" ? "stakes" : "agreement";
    el.mainTabs.forEach(function (tab) {
      var on = tab.getAttribute("data-burn-main-tab") === id;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (el.agreementPanel) {
      el.agreementPanel.classList.toggle("is-active", id === "agreement");
      el.agreementPanel.hidden = id !== "agreement";
    }
    if (el.stakesPanel) {
      el.stakesPanel.classList.toggle("is-active", id === "stakes");
      el.stakesPanel.hidden = id !== "stakes";
    }
  }

  function switchHoldingsTab(tabId) {
    el.holdingsTabs.forEach(function (tab) {
      var on = tab.getAttribute("data-burn-tab") === tabId;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (el.fundsPanel) {
      el.fundsPanel.classList.toggle("is-active", tabId === "funds");
      el.fundsPanel.hidden = tabId !== "funds";
    }
    if (el.medallionsPanel) {
      el.medallionsPanel.classList.toggle("is-active", tabId === "medallions");
      el.medallionsPanel.hidden = tabId !== "medallions";
    }
  }

  function resetDepositUi() {
    if (el.walletPicker) el.walletPicker.hidden = true;
    if (el.depositHint) {
      var minKas = minKasRequired(activeContract);
      var minNft = minNftRequired(activeContract);
      el.depositHint.textContent =
        "Stake at least " +
        formatKas(minKas) +
        " or a " +
        nftLevelLabel(minNft) +
        " NFT or higher to enter.";
    }
    if (el.depositStatus) el.depositStatus.textContent = "";
    if (el.depositKasBtn) {
      el.depositKasBtn.textContent = "Deposit cash";
      el.depositKasBtn.disabled = false;
    }
    if (el.depositMedallionBtn) el.depositMedallionBtn.disabled = false;
  }

  function persist() {
    if (typeof onChange === "function" && activeContract) onChange(activeContract);
  }

  function renderStakers(contract, team) {
    if (!el.stakers || !el.stakersFaces) return;
    var stakers = placedStakers(contract, team);
    if (!stakers.length) {
      el.stakers.hidden = true;
      el.stakersFaces.innerHTML = "";
      if (el.stakersCaption) el.stakersCaption.textContent = "";
      return;
    }
    var visible = stakers.slice(0, MAX_STAKER_FACES);
    var extra = stakers.length - visible.length;
    el.stakers.hidden = false;
    el.stakersFaces.innerHTML =
      visible
        .map(function (staker, index) {
          return (
            '<li class="burn-stakers-face' +
            (staker.status === "burnt" ? " is-burnt" : "") +
            (staker.status === "returned" ? " is-returned" : "") +
            '" style="z-index:' +
            (index + 1) +
            '" title="' +
            escapeHtml(staker.name) +
            '">' +
            '<span class="burn-stakers-face-fallback" style="background:' +
            escapeHtml(staker.color || "#000000") +
            '">' +
            escapeHtml(staker.emoji || "🐦") +
            "</span>" +
            (staker.photo
              ? '<img src="' +
                escapeHtml(staker.photo) +
                '" alt="' +
                escapeHtml(staker.name) +
                '" width="38" height="38" loading="lazy" decoding="async" referrerpolicy="no-referrer" />'
              : "") +
            "</li>"
          );
        })
        .join("") +
      (extra
        ? '<li class="burn-stakers-more" title="' +
          extra +
          ' more">+' +
          extra +
          "</li>"
        : "");
    Array.prototype.forEach.call(el.stakersFaces.querySelectorAll("img"), function (img) {
      img.addEventListener("error", function () {
        img.hidden = true;
      });
    });
    if (el.stakersCaption) {
      el.stakersCaption.textContent =
        stakers.length === 1
          ? "1 member has staked"
          : stakers.length + " members have staked";
    }
  }

  function renderMedallions(items) {
    if (!el.medallionsList) return;
    if (!items.length) {
      el.medallionsList.innerHTML =
        '<li class="vault-medallion-item"><p class="vault-medallion-name">No medallions held yet.</p></li>';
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
          escapeHtml(item.trait || "") +
          "</p>" +
          "</div>" +
          '<div class="vault-medallion-owner" title="Staked by ' +
          escapeHtml(item.ownerName) +
          '">' +
          '<span class="vault-medallion-owner-avatar" style="background:' +
          escapeHtml(item.ownerColor || "#000") +
          '33">' +
          escapeHtml(item.ownerEmoji || "👤") +
          "</span>" +
          '<span class="vault-medallion-owner-name">' +
          escapeHtml(firstName(item.ownerName)) +
          "</span>" +
          "</div></li>"
        );
      })
      .join("");
  }

  function renderStakes(contract, team) {
    if (!el.stakesList) return;
    var stakes = contract.burnStakes || [];
    if (!stakes.length) {
      el.stakesList.innerHTML =
        '<li class="burn-stake-empty">No stakes yet. Deposit cash or a medallion to bind yourself to this agreement.</li>';
      return;
    }
    var me = currentMember(team);
    el.stakesList.innerHTML = stakes
      .map(function (stake) {
        var tally = tallyStake(stake, team);
        var myVote = stake.votes && stake.votes[me.id];
        var isOwner = stake.memberId === me.id;
        var locked = stake.status !== "held";
        var canVote = !locked && !isOwner;
        var statusLabel =
          stake.status === "burnt"
            ? "Burnt"
            : stake.status === "returned"
              ? "Returned"
              : "Held";
        var medCount = (stake.medallions || []).length;
        var kas = Number(stake.kas) || 0;
        var amountBits = [];
        if (kas > 0) amountBits.push(formatKas(kas));
        if (medCount) {
          amountBits.push(medCount + " medallion" + (medCount === 1 ? "" : "s"));
        }
        var amounts = amountBits.join(" · ") || "No stake";
        var voteRow = "";
        if (locked) {
          voteRow =
            '<p class="burn-vote-tally">' +
            (stake.status === "burnt"
              ? "Majority voted no. This investment was burnt."
              : "Majority voted yes. This investment was returned.") +
            "</p>";
        } else if (isOwner) {
          voteRow =
            '<p class="burn-vote-tally">Your team is voting on whether you kept this agreement. ' +
            tally.yes +
            " yes · " +
            tally.no +
            " no · " +
            tally.needed +
            " needed to decide.</p>";
        } else {
          voteRow =
            '<p class="burn-stake-question">Did ' +
            escapeHtml(firstName(stake.memberName)) +
            " keep their end of the agreement?</p>" +
            '<div class="burn-vote-row">' +
            '<button type="button" class="burn-vote-btn burn-vote-btn--yes' +
            (myVote === "yes" ? " is-selected" : "") +
            '" data-burn-vote="yes" data-stake-id="' +
            escapeHtml(stake.id) +
            '"' +
            (canVote ? "" : " disabled") +
            ' onclick="window.StarlingBurnContractModal.vote(this)">' +
            "Yes — return stake</button>" +
            '<button type="button" class="burn-vote-btn burn-vote-btn--no' +
            (myVote === "no" ? " is-selected" : "") +
            '" data-burn-vote="no" data-stake-id="' +
            escapeHtml(stake.id) +
            '"' +
            (canVote ? "" : " disabled") +
            ' onclick="window.StarlingBurnContractModal.vote(this)">' +
            "No — burn stake</button>" +
            "</div>" +
            '<p class="burn-vote-tally">' +
            tally.yes +
            " yes · " +
            tally.no +
            " no · majority is " +
            tally.needed +
            " of " +
            tally.eligible +
            "</p>";
        }
        return (
          '<li class="burn-stake' +
          (stake.status === "burnt" ? " is-burnt" : "") +
          (stake.status === "returned" ? " is-returned" : "") +
          '">' +
          '<div class="burn-stake-head">' +
          '<span class="burn-stake-avatar" style="background:' +
          escapeHtml(stake.memberColor || "#000") +
          '33">' +
          escapeHtml(stake.memberEmoji || "👤") +
          "</span>" +
          "<div>" +
          '<p class="burn-stake-name">' +
          escapeHtml(stake.memberName) +
          "</p>" +
          '<p class="burn-stake-amounts">' +
          escapeHtml(amounts) +
          "</p>" +
          "</div>" +
          '<span class="burn-stake-status">' +
          statusLabel +
          "</span>" +
          "</div>" +
          voteRow +
          "</li>"
        );
      })
      .join("");
    Array.prototype.forEach.call(el.stakesList.querySelectorAll("[data-burn-vote]"), function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        castVote(btn.getAttribute("data-stake-id"), btn.getAttribute("data-burn-vote"));
      });
    });
  }

  function renderLedger(contract) {
    if (!el.ledger) return;
    var rows = contract.burnLedger || [];
    if (!rows.length) {
      el.ledger.innerHTML = '<li class="vault-ledger-empty">No chamber activity yet.</li>';
      return;
    }
    el.ledger.innerHTML = rows
      .slice(0, 12)
      .map(function (row) {
        var kind = row.kind;
        var label =
          kind === "burn"
            ? "Burned — majority voted no"
            : kind === "return"
              ? "Returned — majority voted yes"
              : "Deposit";
        var itemClass =
          kind === "burn" ? "out" : kind === "return" ? "out" : "in";
        var amountBits = [];
        if (row.kas) amountBits.push((kind === "deposit" ? "+" : "−") + formatKas(row.kas));
        if (row.medallions) {
          amountBits.push(
            (kind === "deposit" ? "+" : "−") +
              row.medallions +
              " medallion" +
              (row.medallions === 1 ? "" : "s")
          );
        }
        return (
          '<li class="vault-ledger-item vault-ledger-item--' +
          itemClass +
          '">' +
          '<div class="vault-ledger-item-head">' +
          '<span class="vault-ledger-direction">' +
          escapeHtml(label) +
          "</span>" +
          "</div>" +
          '<p class="vault-ledger-label">' +
          escapeHtml(row.memberName || "Member") +
          "</p>" +
          '<div class="vault-ledger-item-foot">' +
          '<span class="vault-ledger-amount">' +
          escapeHtml(amountBits.join(" · ") || "—") +
          "</span>" +
          "</div>" +
          '<time class="vault-ledger-time" datetime="' +
          escapeHtml(row.at || "") +
          '">' +
          escapeHtml(formatDate(row.at)) +
          "</time>" +
          "</li>"
        );
      })
      .join("");
  }

  function render() {
    if (!activeContract || !activeTeam) return;
    ensureBurnState(activeContract, activeTeam);
    var totals = holdingsTotals(activeContract);
    if (el.team) {
      el.team.textContent =
        window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(activeTeam, "Team")
          : activeTeam.groupName || activeTeam.name || "Team";
    }
    if (el.reqs) {
      var minKas = minKasRequired(activeContract);
      var minNft = minNftRequired(activeContract);
      el.reqs.hidden = false;
      if (el.reqKas) el.reqKas.textContent = formatKas(minKas);
      if (el.reqNft) el.reqNft.textContent = nftLevelLabel(minNft);
    }
    if (el.terms && document.activeElement !== el.terms) {
      el.terms.value = activeContract.terms || DEFAULT_TERMS;
      el.terms.readOnly = true;
      el.terms.setAttribute("aria-readonly", "true");
    }
    if (el.kas) el.kas.textContent = formatKas(totals.kas);
    if (el.medallions) el.medallions.textContent = String(totals.medallions.length);
    renderStakers(activeContract, activeTeam);
    renderMedallions(totals.medallions);
    renderStakes(activeContract, activeTeam);
    renderLedger(activeContract);
  }

  function castVote(stakeId, vote) {
    if (!activeContract || !activeTeam) return;
    var me = currentMember(activeTeam);
    var stake = (activeContract.burnStakes || []).find(function (row) {
      return row.id === stakeId;
    });
    if (!stake || stake.status !== "held" || stake.memberId === me.id) return;
    if (!stake.votes) stake.votes = {};
    stake.votes[me.id] = vote === "no" ? "no" : "yes";
    maybeResolveStake(activeContract, stake, activeTeam);
    persist();
    render();
  }

  function depositKas(walletId) {
    if (!activeContract || !activeTeam) return;
    var me = currentMember(activeTeam);
    var existing = findOpenStake(activeContract, me.id);
    var already = existing ? Number(existing.kas) || 0 : 0;
    var needed = Math.max(0, minKasRequired(activeContract) - already);
    var amount = Math.max(DEFAULT_DEPOSIT_KAS, needed);
    if (!amount) amount = DEFAULT_DEPOSIT_KAS;
    addToStake(activeContract, me, { kas: amount });
    persist();
    render();
    if (el.depositStatus) {
      el.depositStatus.textContent =
        "Deposited " +
        formatKas(amount) +
        " from " +
        walletLabel(walletId) +
        " into this burn contract.";
    }
    if (el.depositHint) {
      el.depositHint.textContent = walletLabel(walletId) + " connected. You can stake again anytime.";
    }
  }

  function depositMedallion() {
    if (!activeContract || !activeTeam) return;
    var me = currentMember(activeTeam);
    var minNft = minNftRequired(activeContract);
    var seed = hash((activeContract.id || "burn") + "::" + me.id + "::" + Date.now());
    var medallion = pickMedallion(seed, minNft);
    addToStake(activeContract, me, { medallion: medallion });
    persist();
    render();
    switchHoldingsTab("medallions");
    if (el.depositStatus) {
      el.depositStatus.textContent =
        "A " +
        nftLevelLabel(medallion.rarity) +
        " medallion from your collection is now staked in this chamber.";
    }
  }

  function bindControls() {
    cacheElements();
    if (!el.modal) return;
    if (bound) return;
    bound = true;

    el.mainTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchMainTab(tab.getAttribute("data-burn-main-tab"));
      });
    });

    el.holdingsTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchHoldingsTab(tab.getAttribute("data-burn-tab"));
      });
    });

    if (el.close) el.close.addEventListener("click", close);

    if (el.modal) {
      el.modal.addEventListener("click", function (event) {
        if (event.target === el.modal) close();
      });
      el.modal.addEventListener("cancel", function (event) {
        event.preventDefault();
        close();
      });
    }

    if (el.stakesList) {
      el.stakesList.addEventListener("click", function (event) {
        var target = event.target;
        if (!target) return;
        var btn =
          target.getAttribute && target.getAttribute("data-burn-vote")
            ? target
            : target.closest
              ? target.closest("[data-burn-vote]")
              : null;
        if (!btn) return;
        event.preventDefault();
        castVote(btn.getAttribute("data-stake-id"), btn.getAttribute("data-burn-vote"));
      });
    }

    if (el.depositKasBtn) {
      el.depositKasBtn.addEventListener("click", function () {
        if (!el.walletPicker) return;
        var showing = !el.walletPicker.hidden;
        el.walletPicker.hidden = showing;
        if (!showing && el.depositHint) {
          el.depositHint.textContent = "Select MetaMask, Trust Wallet, or WalletConnect.";
        }
      });
    }

    el.walletOptions.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var walletId = btn.getAttribute("data-burn-wallet");
        if (el.walletPicker) el.walletPicker.hidden = true;
        if (el.depositKasBtn) {
          el.depositKasBtn.textContent = "Depositing…";
          el.depositKasBtn.disabled = true;
        }
        if (el.depositHint) {
          el.depositHint.textContent = "Confirm the deposit in " + walletLabel(walletId) + ".";
        }
        window.setTimeout(function () {
          if (el.depositKasBtn) {
            el.depositKasBtn.textContent = "Deposit cash";
            el.depositKasBtn.disabled = false;
          }
          depositKas(walletId);
        }, 900);
      });
    });

    if (el.depositMedallionBtn) {
      el.depositMedallionBtn.addEventListener("click", depositMedallion);
    }

    document.addEventListener("click", function (event) {
      var target = event.target;
      if (!target || !target.closest) return;
      var btn = target.closest("[data-burn-vote]");
      if (!btn || !btn.closest("#burn-stakes-list") || !activeContract) return;
      castVote(btn.getAttribute("data-stake-id"), btn.getAttribute("data-burn-vote"));
    });
  }

  function open(contract, team, options) {
    cacheElements();
    bindControls();
    if (!el.modal || !contract) return;
    options = options || {};
    activeContract = contract;
    activeTeam = team || {};
    onChange = typeof options.onChange === "function" ? options.onChange : null;
    ensureBurnState(activeContract, activeTeam);
    persist();
    resetDepositUi();
    switchMainTab("agreement");
    switchHoldingsTab("funds");
    render();
    if (typeof el.modal.showModal === "function") el.modal.showModal();
  }

  function close() {
    if (termsTimer) {
      window.clearTimeout(termsTimer);
      termsTimer = null;
      persist();
    }
    if (el.modal && typeof el.modal.close === "function" && el.modal.open) {
      el.modal.close();
    }
    resetDepositUi();
    activeContract = null;
    activeTeam = null;
    onChange = null;
  }

  function init() {
    cacheElements();
    if (!el.modal) return;
    bindControls();
  }

  function markerState(contract) {
    var stakes = (contract && contract.burnStakes) || [];
    var held = stakes.some(function (row) {
      return row.status === "held";
    });
    var burnt = stakes.some(function (row) {
      return row.status === "burnt";
    });
    var returned = stakes.some(function (row) {
      return row.status === "returned";
    });
    if (burnt) return "burning";
    if (!held && returned) return "cleared";
    return "holding";
  }

  window.StarlingBurnContractModal = {
    isBurnType: isBurnType,
    ensureState: ensureBurnState,
    markerState: markerState,
    init: init,
    open: open,
    close: close,
    vote: function (btn) {
      if (!btn) return;
      castVote(btn.getAttribute("data-stake-id"), btn.getAttribute("data-burn-vote"));
    },
  };
})();
