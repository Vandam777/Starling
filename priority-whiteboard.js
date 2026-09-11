(function () {
  var STORAGE_KEY = "starling-active-team";
  var GRID = 24;
  var MIN_ZOOM = 0.15;
  var MAX_ZOOM = 4;
  var SAVE_DELAY = 400;
  var TEXT_DEFAULT_W = 220;
  var TEXT_DEFAULT_H = 100;
  var TEXT_MIN_W = 48;
  var TEXT_MIN_H = 20;
  var TEXT_CHROME_H = 6;
  var TEXT_FONT_MIN = 6;
  var TEXT_FONT_MAX = 120;

  var CONSENSUS_SYSTEMS = [
    { id: "democratic-plus", label: "Democratic +", tagline: "70%+ rules, flexible voting" },
    { id: "democratic", label: "Democratic vote", tagline: "One member, one vote" },
    { id: "supermajority", label: "Supermajority", tagline: "Two-thirds or more" },
    { id: "fist-to-five", label: "Fist to five", tagline: "Quick confidence rating" },
    { id: "rotating", label: "Rotating leadership", tagline: "Turn-based authority" },
    { id: "dictatorship", label: "Dictatorship", tagline: "Benevolent leadership" },
  ];

  var CONSENSUS_ICON_PATHS = {
    "democratic-plus":
      '<circle cx="8" cy="9" r="2.75" stroke="currentColor" stroke-width="1.5"/>' +
      '<circle cx="16" cy="9" r="2.75" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M3.5 19c0-2.75 2-5 4.5-5s4.5 2 4.5 5M12.5 19c0-2.75 2-5 4.5-5s4.5 2 4.5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M17 4v3M18.5 5.5H15.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    democratic:
      '<circle cx="8" cy="9" r="2.75" stroke="currentColor" stroke-width="1.5"/>' +
      '<circle cx="16" cy="9" r="2.75" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M3.5 19c0-2.75 2-5 4.5-5s4.5 2 4.5 5M12.5 19c0-2.75 2-5 4.5-5s4.5 2 4.5 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    authoritarian:
      '<path d="M7 5h10v3.5l-5 2.5-5-2.5V5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M12 11.5v7.5M9.5 19h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    delegate:
      '<rect x="4.5" y="7" width="6.5" height="10" rx="1.25" stroke="currentColor" stroke-width="1.5"/>' +
      '<rect x="13" y="7" width="6.5" height="10" rx="1.25" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M7.5 12h2M15.5 12h2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    consensus:
      '<circle cx="12" cy="12" r="7.5" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M8.5 12l2 2L15.5 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
    supermajority:
      '<path d="M5 17V10l7-4.5 7 4.5v7" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M9.5 17v-4h5v4" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
    "fist-to-five":
      '<path d="M7 11V8a1.75 1.75 0 0 1 3.5 0v6M10.5 8V6.5a1.75 1.75 0 0 1 3.5 0v7.5M14 9.5V8a1.75 1.75 0 0 1 3.5 0v4.5M17.5 12.5v3a1.75 1.75 0 0 1-3.5 0v-1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M5.5 17.5h13" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    rotating:
      '<path d="M12 4.5v3.5M12 16v3.5M4.5 12h3.5M16 12h3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M7.5 7.5l2.5 2.5M14 14l2.5 2.5M16.5 7.5l-2.5 2.5M9.5 14l-2.5 2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
    dictatorship:
      '<path d="M7 5h10v3.5l-5 2.5-5-2.5V5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M12 11.5v7.5M9.5 19h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>',
  };

  var CONTRACT_SCROLL_ICON_SRC = "assets/contract-scroll-icon.png";
  var TEAM_VAULT_ICON_SRC = "assets/team-vault-icon.png";
  var TEAM_VAULT_OPEN_ICON_SRC = "assets/team-vault-icon-open.png";

  var TEAM_VAULT_TYPE = {
    id: "team-vault",
    label: "Team Vault",
    summary:
      "Shared team treasury for deposits, medallions, and group-approved spending from your team account.",
  };

  var CONTRACT_TYPES = (window.StarlingSmartContracts && window.StarlingSmartContracts.types) || [
    { id: "escrow", label: "Escrow contract", summary: "Locks payment until both sides confirm the deal is complete." },
    { id: "time-vault", label: "Time Vaults", summary: "Locks funds until a specific date or time arrives." },
    { id: "conditional-vault", label: "Conditional vaults", summary: "Holds funds until release conditions such as votes are met." },
    { id: "inheritance-tod", label: "Inheritance (ToD)", summary: "Transfers assets to beneficiaries after a verified event." },
    { id: "staged-release", label: "Staged release", summary: "Unlocks funds in phases as milestones are completed." },
    { id: "vesting", label: "Vesting Logic", summary: "Gradually releases funds or ownership over a schedule." },
    { id: "multisig", label: "Multisig (Shared Control)", summary: "Requires multiple signers to approve every transfer." },
    { id: "proof-gated", label: "Covenant", summary: "Stake cash and medallions that return if you keep the agreement, or burn if the team votes no." },
  ];

  var contractTypeHintEl = null;
  var contractTypeHintHideTimer = null;

  function isBurnContractType(typeId) {
    if (window.StarlingBurnContractModal && window.StarlingBurnContractModal.isBurnType) {
      return window.StarlingBurnContractModal.isBurnType(typeId);
    }
    return typeId === "proof-gated" || typeId === "burn";
  }

  function isBurnContract(item) {
    return !!(item && isBurnContractType(item.typeId));
  }

  function contractTypeIconHtml(typeId, size) {
    var iconSize = size || 20;
    if (typeId === TEAM_VAULT_TYPE.id) {
      return (
        '<img class="wb-contract-team-vault-icon" src="' +
        TEAM_VAULT_ICON_SRC +
        '" width="' +
        iconSize +
        '" height="' +
        iconSize +
        '" alt="" aria-hidden="true" draggable="false" />'
      );
    }
    return (
      '<img class="wb-contract-scroll-icon" src="' +
      CONTRACT_SCROLL_ICON_SRC +
      '" width="' +
      iconSize +
      '" height="' +
      iconSize +
      '" alt="" aria-hidden="true" draggable="false" />'
    );
  }

  function syncContractBtnIcon() {
    if (!el.contractBtnIcon) return;
    el.contractBtnIcon.innerHTML =
      '<img class="wb-contract-scroll-icon" src="' +
      CONTRACT_SCROLL_ICON_SRC +
      '" width="22" height="22" alt="" aria-hidden="true" draggable="false" />';
  }

  function openTeamVaultContract(contractId) {
    if (!team || !window.StarlingTeamVaultModal) return;
    if (contractId) selectContractMarker(contractId);
    var data = window.StarlingTeamVaultModal.buildVaultData(team);
    window.StarlingTeamVaultModal.open(team, data);
  }

  function openBurnContract(contractId) {
    if (!window.StarlingBurnContractModal) return;
    refreshTeamIdentity();
    var contract = contractId ? findContractItem(contractId) : null;
    if (contractId && !contract) return;
    if (contract) selectContractMarker(contract.id);
    if (contract && window.StarlingBurnContractModal.ensureState) {
      window.StarlingBurnContractModal.ensureState(contract, team);
      refreshBurnMarkerState(contract);
    }
    window.StarlingBurnContractModal.open(
      contract || { typeId: "proof-gated", burnStakes: [], burnLedger: [] },
      team,
      {
        onChange: function (updated) {
          if (!updated) return;
          refreshBurnMarkerState(updated);
          scheduleSave();
        },
      }
    );
  }

  function smartContractsGuideLink(typeId) {
    if (typeId === TEAM_VAULT_TYPE.id) return "#";
    if (window.StarlingSmartContracts && window.StarlingSmartContracts.guideLink) {
      return window.StarlingSmartContracts.guideLink(typeId);
    }
    return typeId ? "smart-contracts.html#" + encodeURIComponent(typeId) : "smart-contracts.html";
  }

  function ensureContractTypeHintEl() {
    if (contractTypeHintEl) return contractTypeHintEl;
    contractTypeHintEl = document.createElement("div");
    contractTypeHintEl.id = "wb-contract-type-hint";
    contractTypeHintEl.className = "wb-contract-type-hint";
    contractTypeHintEl.hidden = true;
    contractTypeHintEl.innerHTML =
      '<p class="wb-contract-type-hint-title"></p>' +
      '<p class="wb-contract-type-hint-text"></p>' +
      '<a class="wb-contract-type-hint-link" href="smart-contracts.html">More information</a>';
    document.body.appendChild(contractTypeHintEl);

    contractTypeHintEl.addEventListener("mouseenter", function () {
      if (contractTypeHintHideTimer) {
        window.clearTimeout(contractTypeHintHideTimer);
        contractTypeHintHideTimer = null;
      }
    });
    contractTypeHintEl.addEventListener("mouseleave", function () {
      scheduleHideContractTypeHint();
    });
    contractTypeHintEl.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    return contractTypeHintEl;
  }

  function positionContractTypeHint(anchorBtn) {
    var hint = ensureContractTypeHintEl();
    if (!anchorBtn) return;

    hint.hidden = false;
    var clip = getFloatPopoverClipRect();
    var anchorRect = anchorBtn.getBoundingClientRect();
    var hintRect = hint.getBoundingClientRect();
    var gap = 10;
    var left = anchorRect.right + gap;
    var top = anchorRect.top + anchorRect.height / 2 - hintRect.height / 2;

    if (left + hintRect.width > clip.right) {
      left = anchorRect.left - hintRect.width - gap;
    }
    if (left < clip.left) {
      left = clip.left;
    }
    if (top < clip.top) {
      top = clip.top;
    } else if (top + hintRect.height > clip.bottom) {
      top = Math.max(clip.top, clip.bottom - hintRect.height);
    }

    hint.style.left = left + "px";
    hint.style.top = top + "px";
  }

  function showContractTypeHint(btn, type) {
    if (!btn || !type) return;
    if (burnSetupPopoverOpen && isBurnContractType(type.id)) return;
    if (contractTypeHintHideTimer) {
      window.clearTimeout(contractTypeHintHideTimer);
      contractTypeHintHideTimer = null;
    }
    var hint = ensureContractTypeHintEl();
    var titleEl = hint.querySelector(".wb-contract-type-hint-title");
    var textEl = hint.querySelector(".wb-contract-type-hint-text");
    var linkEl = hint.querySelector(".wb-contract-type-hint-link");
    if (titleEl) titleEl.textContent = type.label;
    if (textEl) {
      textEl.textContent = type.summary || "Learn how this smart contract type works on the whiteboard.";
    }
    if (linkEl) {
      if (type.id === TEAM_VAULT_TYPE.id) {
        linkEl.href = "#";
        linkEl.textContent = "View vault contract";
        linkEl.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          openTeamVaultContract();
        };
      } else if (isBurnContractType(type.id)) {
        linkEl.href = "#";
        linkEl.textContent = "Open burn contract";
        linkEl.onclick = function (e) {
          e.preventDefault();
          e.stopPropagation();
          var selected = selectedContractId ? findContractItem(selectedContractId) : null;
          var burnItem = isBurnContract(selected)
            ? selected
            : (board.contracts || []).find(isBurnContract);
          openBurnContract(burnItem ? burnItem.id : null);
        };
      } else {
        linkEl.onclick = null;
        linkEl.href = smartContractsGuideLink(type.id);
        linkEl.textContent = "More information";
      }
    }
    hint.hidden = false;
    window.requestAnimationFrame(function () {
      positionContractTypeHint(btn);
    });
  }

  function scheduleHideContractTypeHint() {
    if (contractTypeHintHideTimer) window.clearTimeout(contractTypeHintHideTimer);
    contractTypeHintHideTimer = window.setTimeout(function () {
      contractTypeHintHideTimer = null;
      hideContractTypeHint();
    }, 120);
  }

  function hideContractTypeHint() {
    if (contractTypeHintEl) contractTypeHintEl.hidden = true;
  }

  function getContractTypeLabel(typeId) {
    if (typeId === TEAM_VAULT_TYPE.id) return TEAM_VAULT_TYPE.label;
    for (var i = 0; i < CONTRACT_TYPES.length; i++) {
      if (CONTRACT_TYPES[i].id === typeId) return CONTRACT_TYPES[i].label;
    }
    return "Contract";
  }

  function getContractTypeMeta(typeId) {
    if (typeId === TEAM_VAULT_TYPE.id) return TEAM_VAULT_TYPE;
    if (window.StarlingSmartContracts && window.StarlingSmartContracts.getTypeById) {
      return window.StarlingSmartContracts.getTypeById(typeId);
    }
    for (var i = 0; i < CONTRACT_TYPES.length; i++) {
      if (CONTRACT_TYPES[i].id === typeId) return CONTRACT_TYPES[i];
    }
    return null;
  }

  function getContractCounterpartyLabel(contract) {
    if (!contract) return "";
    var staffTile = getLinkedStaffTileForContract(contract);
    if (staffTile) {
      if (
        staffTile.proId &&
        window.StarlingHire &&
        window.StarlingHire.getPro
      ) {
        var pro = window.StarlingHire.getPro(staffTile.proId);
        if (pro && pro.name) return pro.name;
      }
      if (staffTile.name) return staffTile.name;
    }
    if (contract.counterpartyName) return contract.counterpartyName;
    return "";
  }

  function hashContractSeed(str) {
    var h = 0;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function partyATreasuryWallet() {
    var seed = hashContractSeed((team && team.id ? team.id : "team") + "::multisig");
    var hex = (seed % 16777215).toString(16);
    while (hex.length < 6) hex = "0" + hex;
    var full = "kaspa:qz" + hex + "multisig";
    return {
      full: full,
      display: "kaspa:qz" + hex + "…multisig",
    };
  }

  function partyBKaspaWallet(profile) {
    var key = (
      profile.proId ||
      profile.participantId ||
      profile.name ||
      "counterparty"
    ).toLowerCase();
    var seed = hashContractSeed((team && team.id ? team.id : "team") + "::party-b-wallet::" + key);
    var hex = (seed % 16777215).toString(16);
    while (hex.length < 6) hex = "0" + hex;
    var suffix = ((seed >> 8) % 4095).toString(16);
    while (suffix.length < 3) suffix = "0" + suffix;
    var full = "kaspa:qz" + hex + suffix + "pay";
    return {
      full: full,
      display: "kaspa:qz" + hex + "…pay",
    };
  }

  function kaspaAddressExplorerUrl(address) {
    return "https://explorer.kaspa.org/addresses/" + encodeURIComponent(address);
  }

  function resolvePartyBProfile(contract) {
    var staffTile = contract ? getLinkedStaffTileForContract(contract) : null;
    var counterpartyName = getContractCounterpartyLabel(contract);
    var pro =
      staffTile && staffTile.proId && window.StarlingHire && window.StarlingHire.getPro
        ? window.StarlingHire.getPro(staffTile.proId)
        : null;
    var name = counterpartyName || (staffTile && staffTile.name) || (pro && pro.name) || "";
    var profile = {
      name: name,
      avatar: (staffTile && staffTile.avatar) || (pro && pro.avatar) || "",
      thumb: staffTile && staffTile.thumb,
      emoji: (staffTile && staffTile.emoji) || null,
      emojiColor: (staffTile && staffTile.emojiColor) || "#f5f5f5",
      proId: staffTile && staffTile.proId,
      participantId: staffTile && staffTile.participantId,
      profileUrl: "#",
      hasProfile: false,
    };

    if (staffTile) {
      profile.profileUrl = staffTileProfileUrl(staffTile);
      profile.hasProfile = profile.profileUrl !== "#";
    } else if (pro) {
      profile.profileUrl = hireNomineeProfileUrl(pro.id);
      profile.hasProfile = true;
    }

    var wallet = partyBKaspaWallet(profile);
    profile.walletFull = wallet.full;
    profile.walletDisplay = wallet.display;
    return profile;
  }

  function partyBAvatarHtml(profile) {
    if (profile.avatar) {
      return (
        '<img src="' +
        escapeHtml(profile.avatar) +
        '" alt="" width="32" height="32" loading="lazy" decoding="async" referrerpolicy="no-referrer" />'
      );
    }
    if (profile.thumb) {
      return (
        '<span class="wb-contract-doc-party-b-avatar-emoji" aria-hidden="true">' +
        escapeHtml(profile.thumb) +
        "</span>"
      );
    }
    if (profile.emoji) {
      return (
        '<span class="wb-contract-doc-party-b-avatar-emoji" style="background:' +
        escapeHtml(profile.emojiColor || "#f5f5f5") +
        '" aria-hidden="true">' +
        escapeHtml(profile.emoji) +
        "</span>"
      );
    }
    var initial = (profile.name || "?").trim().charAt(0).toUpperCase() || "?";
    return (
      '<span class="wb-contract-doc-party-b-avatar-initial" aria-hidden="true">' +
      escapeHtml(initial) +
      "</span>"
    );
  }

  function renderPartyAPaymentSource() {
    var wallet = partyATreasuryWallet();
    if (el.contractDocPartyAWalletLink) {
      el.contractDocPartyAWalletLink.href = kaspaAddressExplorerUrl(wallet.full);
      el.contractDocPartyAWalletLink.textContent = wallet.display;
      el.contractDocPartyAWalletLink.title =
        "Team treasury multisig wallet — " + wallet.full;
    }
  }

  function partyBProfileLabel(profile) {
    if (profile.proId) return "View professional profile";
    if (profile.participantId) return "View member profile";
    return "View profile";
  }

  function renderPartyBProfile(contract) {
    var profile = resolvePartyBProfile(contract);

    if (el.contractDocPartyBAvatar) {
      el.contractDocPartyBAvatar.innerHTML = partyBAvatarHtml(profile);
      el.contractDocPartyBAvatar.href = profile.hasProfile ? profile.profileUrl : "#";
      el.contractDocPartyBAvatar.setAttribute(
        "aria-disabled",
        profile.hasProfile ? "false" : "true"
      );
      el.contractDocPartyBAvatar.tabIndex = profile.hasProfile ? 0 : -1;
      el.contractDocPartyBAvatar.setAttribute("aria-label", partyBProfileLabel(profile));
      el.contractDocPartyBAvatar.title = profile.hasProfile ? partyBProfileLabel(profile) : "";
    }
    if (el.contractDocPartyBName) {
      el.contractDocPartyBName.textContent = profile.name || "Counterparty";
    }
    if (el.contractDocPartyBWalletLink) {
      el.contractDocPartyBWalletLink.href = kaspaAddressExplorerUrl(profile.walletFull);
      el.contractDocPartyBWalletLink.textContent = profile.walletDisplay;
      el.contractDocPartyBWalletLink.title =
        "Kaspa payment wallet — " + profile.walletFull;
    }
    updateContractSignatureLabels();
  }

  function consensusSystemIconHtml(systemId, size) {
    var iconSize = size || 20;
    var paths =
      CONSENSUS_ICON_PATHS[systemId] ||
      '<rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="m8 12 3 3 5-5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
    return (
      '<svg class="wb-consensus-system-icon-svg" width="' +
      iconSize +
      '" height="' +
      iconSize +
      '" viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      paths +
      "</svg>"
    );
  }

  function getConsensusSystemLabel(systemId) {
    for (var i = 0; i < CONSENSUS_SYSTEMS.length; i++) {
      if (CONSENSUS_SYSTEMS[i].id === systemId) return CONSENSUS_SYSTEMS[i].label;
    }
    return "Consensus";
  }

  var CONTRACT_MARKER_W = 72;
  var CONTRACT_MARKER_H = 70;
  var CONTRACT_MARKER_ICON = 35;
  var TEAM_VAULT_MARKER_ICON = 128;
  var TEAM_VAULT_MARKER_LABEL = 12;
  var TEAM_VAULT_MARKER_W = TEAM_VAULT_MARKER_ICON + 4;
  var TEAM_VAULT_MARKER_H = TEAM_VAULT_MARKER_ICON + 20;
  var AGREEMENT_BUBBLE_GAP = 22;
  var AGREEMENT_STAFF_PAD = 7;
  var AGREEMENT_CONTRACT_PAD = 6;
  var AGREEMENT_TILE_RADIUS = 10;

  var FOLDER_MARKER_W = 88;
  var FOLDER_MARKER_H = 96;
  var FOLDER_MIN_W = 56;
  var FOLDER_MIN_H = 48;

  var DOCUMENT_MARKER_W = 80;
  var DOCUMENT_MARKER_H = 96;
  var DOCUMENT_MIN_W = 52;
  var DOCUMENT_MIN_H = 56;

  var CONSENSUS_MARKER_W = 176;
  var CONSENSUS_MARKER_H = 96;
  var CONSENSUS_MIN_W = 56;
  var CONSENSUS_MIN_H = 24;

  var DEMOCRATIC_VOTE_CARD_W = 88;
  var DEMOCRATIC_VOTE_CARD_GAP = 8;
  var DEMOCRATIC_VOTE_HEADER_H = 44;
  var DEMOCRATIC_VOTE_FOOTER_H = 36;
  var DEMOCRATIC_VOTE_CARD_H = 158;
  var DEMOCRATIC_VOTE_PAD = 14;
  var DEMOCRATIC_VOTE_DEFAULT_W = 480;
  var DEMOCRATIC_VOTE_DEFAULT_H = 252;
  var DEMOCRATIC_VOTE_MIN_W = 100;
  var DEMOCRATIC_VOTE_MIN_H = 72;
  var DEMOCRATIC_VOTE_ADD_COL_W = 36;
  var CONSENSUS_IMAGE_MAX_BYTES = 1500000;
  var BOARD_IMAGE_MAX_BYTES = 1500000;
  var PHOTO_DEFAULT_MAX_DIM = 400;
  var PHOTO_MIN_W = 60;
  var PHOTO_MIN_H = 60;

  var CANDIDATE_CARD_COLORS = [
    "#8b2e2e",
    "#e8a090",
    "#d45030",
    "#6b2d2d",
    "#c45c3e",
    "#a83838",
    "#b84a2f",
    "#9c3d35",
  ];

  var POLL_DEFAULT_W = 360;
  var POLL_DEFAULT_H = 300;
  var POLL_MIN_W = 100;
  var POLL_MIN_H = 72;
  var POLL_MIN_OPTIONS = 2;

  var HEATMAP_DEFAULT_W = 400;
  var HEATMAP_DEFAULT_H = 360;
  var HEATMAP_MIN_W = 100;
  var HEATMAP_MIN_H = 72;
  var HEATMAP_NATURAL_W = 420;
  var HEATMAP_NATURAL_H = 560;
  var HEATMAP_COMPACT_W = 240;
  var HEATMAP_COMPACT_H = 200;
  var HEATMAP_START_HOUR = 0;
  var HEATMAP_END_HOUR = 24;
  var HEATMAP_DAYS = 7;
  var HEATMAP_WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var HEATMAP_LEGEND = [
    { label: "0%", color: "#ffffff", border: true },
    { label: "1% – 33%", color: "#c8e6c9" },
    { label: "34% – 66%", color: "#81c784" },
    { label: "67% – 99%", color: "#43a047" },
    { label: "100%", color: "#2e7d32" },
  ];
  var POLL_HEADER_H = 72;
  var POLL_ROW_H = 52;
  var HIRE_DEFAULT_W = 360;
  var HIRE_DEFAULT_H = 220;
  var HIRE_MIN_W = 240;
  var HIRE_MIN_H = 160;
  var HIRE_HEADER_H = 72;
  var HIRE_ROW_H = 56;
  var HIRE_FOOTER_H = 52;
  var HIRE_EMPTY_H = 36;

  var STAFF_DEFAULT_W = 360;
  var STAFF_DEFAULT_H = 280;
  var STAFF_MIN_W = 240;
  var STAFF_MIN_H = 160;
  var STAFF_HEADER_H = 72;
  var STAFF_ROW_H = 64;
  var STAFF_TILE_DEFAULT_W = 132;
  var STAFF_TILE_DEFAULT_H = 148;
  var STAFF_TILE_MIN_W = 108;
  var STAFF_TILE_MIN_H = 120;

  var DEFAULT_STAFF_ROSTER = [
    {
      id: "staff-alex",
      proId: "pro-alex-ramirez",
      name: "Alex Ramirez",
      title: "Baker assistant — dough prep, scaling & oven loading",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=80",
      contract: "Under contract",
    },
    {
      id: "staff-jordan",
      proId: "pro-jordan-lee",
      name: "Jordan Lee",
      title: "Baker assistant — pastry finishing & display",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&q=80",
      contract: "Under contract",
    },
    {
      id: "staff-sam",
      proId: "pro-sam-okafor",
      name: "Sam Okafor",
      title: "Baker assistant — packaging, labeling & delivery prep",
      avatar:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&h=120&fit=crop&q=80",
      contract: "Under contract",
    },
    {
      id: "staff-taylor",
      proId: "pro-taylor-nguyen",
      name: "Taylor Nguyen",
      title: "Baker assistant — sanitation, inventory & prep lists",
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&q=80",
      contract: "Under contract",
    },
  ];

  var MEETING_MARKER_W = 100;
  var MEETING_MARKER_H = 88;
  var MEETING_TILE_IMG = "assets/video-meeting-tile.png";
  var MEETING_MIN_W = 56;
  var MEETING_MIN_H = 40;
  var RSVP_CYCLE = ["yes", "maybe", "no", "pending"];

  var RESIZE_HANDLE_POSITIONS = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];

  function resizeHandlesHtml(prefix) {
    return RESIZE_HANDLE_POSITIONS.map(function (pos) {
      return (
        '<span class="' +
        prefix +
        "-handle " +
        prefix +
        "-handle--" +
        pos +
        '" data-handle="' +
        pos +
        '" aria-hidden="true"></span>'
      );
    }).join("");
  }

  function objectMoveBarHtml() {
    return (
      '<div class="wb-object-move" aria-hidden="true" title="Drag to move">' +
      '<span class="wb-object-move-grip"></span>' +
      "</div>"
    );
  }

  function bindObjectMoveBar(containerEl, item, config) {
    if (!containerEl) return;
    var moveBar = containerEl.querySelector(".wb-object-move");
    if (!moveBar) return;
    moveBar.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      if (config.select) config.select(item.id);
      if (config.startDrag) config.startDrag(e, item, containerEl);
    });
  }

  function applyObjectMoveBarScale(containerEl, scale) {
    if (!containerEl) return;
    var s = scale;
    if (s == null || isNaN(s)) s = 1;
    s = Math.max(0.15, Math.min(1, s));
    containerEl.style.setProperty("--wb-object-move-scale", String(s));
  }

  var team = null;
  var priority = null;
  var board = null;

  function delegationApi() {
    return window.StarlingUserTeams || null;
  }

  function blockIfDelegated(context) {
    var api = delegationApi();
    if (!api || !team || !api.canCastInContext) return false;
    if (api.canCastInContext(team, context, "u-self")) return false;
    var message =
      (api.describeDelegationBlock &&
        api.describeDelegationBlock(team, context, "u-self")) ||
      "You delegated this issue type to another member.";
    window.alert(message);
    return true;
  }

  function controlledVoterCount(context, casterId) {
    var api = delegationApi();
    if (!api || !api.controlledVoterIds || !team) return 1;
    return Math.max(1, api.controlledVoterIds(team, context, casterId || "u-self").length);
  }

  function applyProxyBallots(ballots, context, casterId, candidateId) {
    var api = delegationApi();
    var voterIds =
      api && api.controlledVoterIds && team
        ? api.controlledVoterIds(team, context, casterId)
        : [casterId];
    if (!ballots) ballots = {};
    var previousCasterVote = ballots[casterId];
    voterIds.forEach(function (voterId) {
      if (voterId === casterId) {
        ballots[voterId] = candidateId;
        return;
      }
      // Direct vote wins: keep ballots that were not following this caster.
      if (ballots[voterId] && ballots[voterId] !== previousCasterVote) {
        return;
      }
      ballots[voterId] = candidateId;
    });
    return ballots;
  }

  var tool = "pan";
  var floatShape = null;
  var color = "#111827";
  var fontFamily = '"Source Sans 3", system-ui, sans-serif';
  var drawing = false;
  var panning = false;
  var spaceHeld = false;
  var currentStroke = null;
  var lastPan = { x: 0, y: 0 };
  var saveTimer = null;
  var selectedTextId = null;
  var textDrag = null;
  var textResize = null;
  var selectedContractType = null;
  var contractPopoverOpen = false;
  var burnSetupPopoverOpen = false;
  var pendingBurnDraft = null;
  var selectedContractId = null;
  var contractDrag = null;
  var suppressContractLinkClick = false;
  var activeContractDocId = null;
  var selectedConsensusSystem = "democratic-plus";
  var consensusPopoverOpen = false;
  var pendingConsensusDraft = null;
  var consensusDraftAim = "";
  var consensusDraftSubjectType = "";
  var consensusDraftOptions = [];
  var consensusDraftDurationMs = 86400000;
  var consensusPopoverStep = "aim";
  var CONSENSUS_VOTE_DURATION_MIN_MS = 900000;
  var CONSENSUS_VOTE_DURATION_MAX_MS = 604800000;
  var CONSENSUS_DEFAULT_VOTE_DURATION_MS = 86400000;
  var consensusExpiryTimer = null;
  var CONSENSUS_MIN_OPTIONS = 2;
  var selectedConsensusId = null;
  var consensusDrag = null;
  var consensusResize = null;
  var suppressConsensusChipClick = false;
  var pollPopoverOpen = false;
  var pendingPollDraft = null;
  var selectedPollId = null;
  var pollDrag = null;
  var pollResize = null;
  var selectedHeatMapId = null;
  var heatMapDrag = null;
  var heatMapResize = null;
  var pendingPhotoDraft = null;
  var selectedPhotoId = null;
  var photoDrag = null;
  var photoResize = null;
  var hirePopoverOpen = false;
  var hirePopoverStep = "type";
  var hireDraftType = "";
  var pendingHireDraft = null;
  var selectedHireId = null;
  var hireDrag = null;
  var suppressHireLinkClick = false;
  var hireResize = null;
  var staffPopoverOpen = false;
  var selectedStaffId = null;
  var staffDrag = null;
  var staffResize = null;
  var pendingStaffTileDraft = null;
  var selectedStaffTileId = null;
  var staffTileDrag = null;
  var staffTileResize = null;
  var meetingPopoverOpen = false;
  var pendingMeetingDraft = null;
  var selectedMeetingId = null;
  var meetingDrag = null;
  var meetingResize = null;

  var selectedFolderId = null;
  var folderDrag = null;
  var folderResize = null;
  var selectedDocumentId = null;
  var documentDrag = null;
  var documentResize = null;
  var suppressDocumentBodyClick = false;
  var pendingFolderPos = null;
  var pendingRenameFolderId = null;
  var pendingRenameType = "folder";
  var expandedMeetingId = null;
  var suppressMeetingChipClick = false;
  var connectorPopoverOpen = false;
  var connectorKind = "flow";
  var connectorPathStyle = "straight";
  var connectorWidth = 2;
  var connectorDraft = null;
  var CONNECTOR_MIN_LENGTH = 12;
  var CONNECTOR_PENCIL_POINT_DIST = 3;
  var CONNECTOR_PENCIL_SMOOTH_PASSES = 2;
  var CONNECTOR_PENCIL_CURVE_TENSION = 1.85;
  var CONNECTOR_WIDTH_DEFAULT = 2;
  var CONNECTOR_WIDTH_MIN = 1;
  var CONNECTOR_WIDTH_MAX = 8;
  var selectedConnectorId = null;
  var selectedStrokeId = null;
  var strokeDrag = null;
  var redoStack = [];

  var CONNECTOR_SNAP_SCREEN = 16;
  var CONNECTOR_HIT_SCREEN = 22;

  var el = {
    back: document.getElementById("wb-back"),
    title: document.getElementById("wb-title"),
    subtitle: document.getElementById("wb-subtitle"),
    thumb: document.getElementById("wb-thumb"),
    viewport: document.getElementById("wb-viewport"),
    canvas: document.getElementById("wb-canvas"),
    strokesLayer: document.getElementById("wb-strokes-layer"),
    strokesRoot: document.getElementById("wb-strokes-root"),
    textLayer: document.getElementById("wb-text-layer"),
    agreementsLayer: document.getElementById("wb-agreements-layer"),
    contractsLayer: document.getElementById("wb-contracts-layer"),
    fontSelect: document.getElementById("wb-font"),
    zoomLabel: document.getElementById("wb-zoom-label"),
    zoomIn: document.getElementById("wb-zoom-in"),
    zoomOut: document.getElementById("wb-zoom-out"),
    zoomReset: document.getElementById("wb-zoom-reset"),
    undo: document.getElementById("wb-undo"),
    redo: document.getElementById("wb-redo"),
    contractBtn: document.getElementById("wb-contract-btn"),
    contractBtnIcon: document.getElementById("wb-contract-btn-icon"),
    contractPopover: document.getElementById("wb-contract-popover"),
    burnSetupPopover: document.getElementById("wb-burn-setup-popover"),
    burnSetupForm: document.getElementById("wb-burn-setup-form"),
    burnMinCashInput: document.getElementById("wb-burn-min-cash"),
    burnMinNftSelect: document.getElementById("wb-burn-min-nft"),
    burnAgreementInput: document.getElementById("wb-burn-agreement"),
    contractVaultList: document.getElementById("wb-contract-vault-list"),
    contractTypesList: document.getElementById("wb-contract-types"),
    consensusBtn: document.getElementById("wb-consensus-btn"),
    consensusPopover: document.getElementById("wb-consensus-popover"),
    consensusAimForm: document.getElementById("wb-consensus-aim-form"),
    consensusAimInput: document.getElementById("wb-consensus-aim"),
    consensusDurationSelect: document.getElementById("wb-consensus-duration"),
    consensusStepAim: document.getElementById("wb-consensus-step-aim"),
    consensusStepSubject: document.getElementById("wb-consensus-step-subject"),
    consensusStepOptions: document.getElementById("wb-consensus-step-options"),
    consensusStepSystem: document.getElementById("wb-consensus-step-system"),
    consensusSubjectOptions: document.getElementById("wb-consensus-subject-options"),
    consensusSubjectContinue: document.getElementById("wb-consensus-subject-continue"),
    consensusSubjectBackBtn: document.getElementById("wb-consensus-subject-back-btn"),
    consensusSubjectAimPreview: document.getElementById("wb-consensus-subject-aim-preview"),
    consensusOptionsForm: document.getElementById("wb-consensus-options-form"),
    consensusOptionsEditor: document.getElementById("wb-consensus-options-editor"),
    consensusAddOption: document.getElementById("wb-consensus-add-option"),
    consensusOptionsBackBtn: document.getElementById("wb-consensus-options-back-btn"),
    consensusOptionsAimPreview: document.getElementById("wb-consensus-options-aim-preview"),
    consensusAimPreview: document.getElementById("wb-consensus-aim-preview"),
    consensusBackBtn: document.getElementById("wb-consensus-back-btn"),
    consensusSystemsList: document.getElementById("wb-consensus-systems"),
    consensusLayer: document.getElementById("wb-consensus-layer"),
    pollBtn: document.getElementById("wb-poll-btn"),
    pollPopover: document.getElementById("wb-poll-popover"),
    pollForm: document.getElementById("wb-poll-form"),
    pollTitleInput: document.getElementById("wb-poll-title"),
    pollSelectAllQualifying: document.getElementById("wb-poll-select-all-qualifying"),
    pollSelectionCountWrap: document.getElementById("wb-poll-selection-count-wrap"),
    pollSelectionCountInput: document.getElementById("wb-poll-selection-count"),
    pollOptionsEditor: document.getElementById("wb-poll-options-editor"),
    pollAddOption: document.getElementById("wb-poll-add-option"),
    pollsLayer: document.getElementById("wb-polls-layer"),
    heatMapBtn: document.getElementById("wb-heatmap-btn"),
    heatMapsLayer: document.getElementById("wb-heatmaps-layer"),
    photoBtn: document.getElementById("wb-photo-btn"),
    photoFileInput: document.getElementById("wb-photo-file-input"),
    imagesLayer: document.getElementById("wb-images-layer"),
    hireBtn: document.getElementById("wb-hire-btn"),
    hirePopover: document.getElementById("wb-hire-popover"),
    hireStepType: document.getElementById("wb-hire-step-type"),
    hireTypeOptions: document.getElementById("wb-hire-type-options"),
    hireTypeContinue: document.getElementById("wb-hire-type-continue"),
    hireFormService: document.getElementById("wb-hire-form-service"),
    hireFormGood: document.getElementById("wb-hire-form-good"),
    hireServiceBack: document.getElementById("wb-hire-service-back"),
    hireGoodBack: document.getElementById("wb-hire-good-back"),
    hireRoleInput: document.getElementById("wb-hire-role"),
    hireGoodQueryInput: document.getElementById("wb-hire-good-query"),
    hireSelectAllQualifying: document.getElementById("wb-hire-select-all-qualifying"),
    hireSelectionCountWrap: document.getElementById("wb-hire-selection-count-wrap"),
    hireSelectionCountInput: document.getElementById("wb-hire-selection-count"),
    hireGoodSelectAllQualifying: document.getElementById("wb-hire-good-select-all-qualifying"),
    hireGoodSelectionCountWrap: document.getElementById("wb-hire-good-selection-count-wrap"),
    hireGoodSelectionCountInput: document.getElementById("wb-hire-good-selection-count"),
    hiresLayer: document.getElementById("wb-hires-layer"),
    staffBtn: document.getElementById("wb-staff-btn"),
    staffRosterPopover: document.getElementById("wb-staff-roster-popover"),
    staffRosterList: document.getElementById("wb-staff-roster-list"),
    staffRosterEmpty: document.getElementById("wb-staff-roster-empty"),
    staffLayer: document.getElementById("wb-staff-layer"),
    videoBtn: document.getElementById("wb-video-btn"),
    meetingPopover: document.getElementById("wb-meeting-popover"),
    meetingForm: document.getElementById("wb-meeting-form"),
    meetingTitleInput: document.getElementById("wb-meeting-title"),
    meetingStartInput: document.getElementById("wb-meeting-start"),
    meetingEndInput: document.getElementById("wb-meeting-end"),
    meetingLinkInput: document.getElementById("wb-meeting-link"),
    meetingsLayer: document.getElementById("wb-meetings-layer"),
    foldersLayer: document.getElementById("wb-folders-layer"),
    documentsLayer: document.getElementById("wb-documents-layer"),
    connectorBtn: document.getElementById("wb-connector-btn"),
    connectorPopover: document.getElementById("wb-connector-popover"),
    connectorWidthInput: document.getElementById("wb-connector-width"),
    connectorWidthValue: document.getElementById("wb-connector-width-value"),
    connectorsLayer: document.getElementById("wb-connectors-layer"),
    connectorsRoot: document.getElementById("wb-connectors-root"),
    contextMenu: document.getElementById("wb-context-menu"),
    contextDelete: document.getElementById("wb-context-delete"),
    contextNewFolder: document.getElementById("wb-context-new-folder"),
    contextRenameFolder: document.getElementById("wb-context-rename-folder"),
    folderRenameDialog: document.getElementById("wb-folder-rename-dialog"),
    folderRenameForm: document.getElementById("wb-folder-rename-form"),
    folderRenameTitle: document.getElementById("wb-folder-rename-title"),
    folderRenameLabel: document.querySelector('label[for="wb-folder-rename-input"]'),
    folderRenameInput: document.getElementById("wb-folder-rename-input"),
    folderRenameCancel: document.getElementById("wb-folder-rename-cancel"),
    contractDocDialog: document.getElementById("wb-contract-doc-dialog"),
    contractDocForm: document.getElementById("wb-contract-doc-form"),
    contractDocTitle: document.getElementById("wb-contract-doc-title"),
    contractDocSummary: document.getElementById("wb-contract-doc-summary"),
    contractDocTeam: document.getElementById("wb-contract-doc-team"),
    contractDocPartyAWalletLink: document.getElementById("wb-contract-doc-party-a-wallet-link"),
    contractDocPartyBName: document.getElementById("wb-contract-doc-party-b-name"),
    contractDocPartyBAvatar: document.getElementById("wb-contract-doc-party-b-avatar"),
    contractDocPartyBWalletLink: document.getElementById("wb-contract-doc-party-b-wallet-link"),
    contractDocChatLog: document.getElementById("wb-contract-doc-chat-log"),
    contractDocChatEmpty: document.getElementById("wb-contract-doc-chat-empty"),
    contractDocChatInput: document.getElementById("wb-contract-doc-chat-input"),
    contractDocChatSend: document.getElementById("wb-contract-doc-chat-send"),
    contractDocTerms: document.getElementById("wb-contract-doc-terms"),
    contractDocArbPartyA: document.getElementById("wb-contract-doc-arb-party-a"),
    contractDocArbPartyB: document.getElementById("wb-contract-doc-arb-party-b"),
    contractDocArbSlider: document.getElementById("wb-contract-doc-arb-slider"),
    contractDocArbModeHint: document.getElementById("wb-contract-doc-arb-mode-hint"),
    contractDocArbExpertise: document.getElementById("wb-contract-doc-arb-expertise"),
    contractDocArbitrationManual: document.getElementById("wb-contract-doc-arbitration-manual"),
    contractDocArbResolved: document.getElementById("wb-contract-doc-arb-resolved"),
    contractDocArbResolvedName: document.getElementById("wb-contract-doc-arb-resolved-name"),
    contractDocArbResolvedMethod: document.getElementById("wb-contract-doc-arb-resolved-method"),
    contractDocClose: document.getElementById("wb-contract-doc-close"),
    contractDocCancel: document.getElementById("wb-contract-doc-cancel"),
    contractDocPartyASlots: document.getElementById("wb-contract-doc-party-a-slots"),
    contractDocAddSignature: document.getElementById("wb-contract-doc-add-signature"),
    contractDocSignPrepared: document.getElementById("wb-contract-doc-sign-prepared"),
    contractDocSignHint: document.getElementById("wb-contract-doc-sign-hint"),
    contractDocEditSignature: document.getElementById("wb-contract-doc-edit-signature"),
    contractDocSignNowB: document.getElementById("wb-contract-doc-sign-now-b"),
    contractDocVoteTrack: document.getElementById("wb-contract-doc-vote-track"),
    contractDocVoteFill: document.getElementById("wb-contract-doc-vote-fill"),
    contractDocVoteText: document.getElementById("wb-contract-doc-vote-text"),
    contractDocSignatureB: document.getElementById("wb-contract-doc-signature-b"),
    contractDocPartyBLock: document.getElementById("wb-contract-doc-party-b-lock"),
    contractDocSigB: document.getElementById("wb-contract-doc-sig-b"),
    contractDocSigBName: document.getElementById("wb-contract-doc-sig-b-name"),
    contractDocSigBStatus: document.getElementById("wb-contract-doc-sig-b-status"),
    contractDocSigBPlaceholder: document.getElementById("wb-contract-doc-sig-b-placeholder"),
    contractDocBlockchainBtn: document.getElementById("wb-contract-doc-blockchain-btn"),
    contractDocBlockchainStatus: document.getElementById("wb-contract-doc-blockchain-status"),
    signatureEditorDialog: document.getElementById("wb-signature-editor-dialog"),
    signatureEditorForm: document.getElementById("wb-signature-editor-form"),
    signatureEditorPreview: document.getElementById("wb-signature-editor-preview"),
    signatureEditorFont: document.getElementById("wb-signature-editor-font"),
    signatureEditorClose: document.getElementById("wb-signature-editor-close"),
    signatureEditorCancel: document.getElementById("wb-signature-editor-cancel"),
    signatureEditorSave: document.getElementById("wb-signature-editor-save"),
  };

  var contextMenuTarget = null;
  var partyASignaturePads = {};
  var partyBSignaturePad = null;

  var SIGNATURE_FONTS = [
    { id: "source-sans", label: "Source Sans 3", family: '"Source Sans 3", sans-serif', group: "standard" },
    { id: "georgia", label: "Georgia", family: "Georgia, serif", group: "standard" },
    { id: "libre-baskerville", label: "Libre Baskerville", family: '"Libre Baskerville", serif', group: "standard" },
    { id: "playfair", label: "Playfair Display", family: '"Playfair Display", serif', group: "fancy" },
    { id: "cormorant", label: "Cormorant Garamond", family: '"Cormorant Garamond", serif', group: "fancy" },
    { id: "cinzel", label: "Cinzel", family: "Cinzel, serif", group: "fancy" },
    { id: "great-vibes", label: "Great Vibes", family: '"Great Vibes", cursive', group: "fancy" },
    { id: "dancing-script", label: "Dancing Script", family: '"Dancing Script", cursive', group: "fancy" },
    { id: "sacramento", label: "Sacramento", family: "Sacramento, cursive", group: "fancy" },
    { id: "pacifico", label: "Pacifico", family: "Pacifico, cursive", group: "fancy" },
  ];

  var DEFAULT_SIGNATURE_FONT_ID = "great-vibes";

  var ctx = el.canvas ? el.canvas.getContext("2d") : null;

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function getParams() {
    try {
      var params = new URLSearchParams(window.location.search);
      return {
        teamId: params.get("id"),
        priorityId: params.get("priority"),
      };
    } catch (e) {
      return { teamId: null, priorityId: null };
    }
  }

  function loadTeam(teamId) {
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

  function refreshTeamIdentity() {
    if (!team || !team.id || !window.StarlingUserTeams || !window.StarlingUserTeams.getTeamById) {
      return;
    }
    var latest = window.StarlingUserTeams.getTeamById(team.id);
    if (!latest) return;
    team.name = latest.name;
    team.groupName = latest.groupName;
    team.mission = latest.mission;
    team.emoji = latest.emoji;
    team.color = latest.color;
    team.isPublic = latest.isPublic;
    team.rankLabels = latest.rankLabels;
    team.settingsUpdatedAt = latest.settingsUpdatedAt;
    if (el.subtitle) {
      el.subtitle.textContent = teamDisplayName("Team") + " · collaborative board";
    }
  }

  function saveTeam() {
    if (!team) return;
    if (window.StarlingUserTeams) {
      window.StarlingUserTeams.upsertTeam(team);
      return;
    }
    writeStorage(STORAGE_KEY, JSON.stringify(team));
  }

  function persistBoardNow() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    if (
      board &&
      window.StarlingWhiteboardLayoutMap &&
      typeof window.StarlingWhiteboardLayoutMap.freezeBoardLayout === "function"
    ) {
      window.StarlingWhiteboardLayoutMap.freezeBoardLayout(board);
    }
    var saved = false;
    if (
      team &&
      priority &&
      board &&
      window.StarlingPriorities &&
      typeof window.StarlingPriorities.saveWhiteboard === "function"
    ) {
      saved = window.StarlingPriorities.saveWhiteboard(team, priority.id, board);
    }
    if (!saved) saveTeam();
    if (window.StarlingStore && typeof window.StarlingStore.flush === "function") {
      window.StarlingStore.flush();
    }
  }

  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      persistBoardNow();
    }, SAVE_DELAY);
  }

  function viewportSize() {
    var rect = el.viewport.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    return { width: rect.width, height: rect.height, dpr: dpr };
  }

  function resizeCanvas() {
    if (!el.canvas || !el.viewport) return;
    var size = viewportSize();
    if (size.width < 1 || size.height < 1) return;
    el.canvas.width = Math.floor(size.width * size.dpr);
    el.canvas.height = Math.floor(size.height * size.dpr);
    el.canvas.style.width = size.width + "px";
    el.canvas.style.height = size.height + "px";
    redraw();
  }

  function refreshBoardLayout() {
    if (!board) return;

    (board.texts || []).forEach(function (item) {
      var boxEl = el.textLayer && el.textLayer.querySelector('[data-id="' + item.id + '"]');
      if (boxEl) applyTextBoxStyles(boxEl, item);
    });

    (board.contracts || []).forEach(function (item) {
      var markerEl =
        el.contractsLayer && el.contractsLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyContractMarkerStyles(markerEl, item);
    });

    (board.consensus || []).forEach(function (item) {
      var markerEl =
        el.consensusLayer && el.consensusLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyConsensusMarkerStyles(markerEl, item);
    });

    (board.polls || []).forEach(function (item) {
      var pollEl = el.pollsLayer && el.pollsLayer.querySelector('[data-id="' + item.id + '"]');
      if (pollEl) applyPollWidgetGeometry(pollEl, item);
    });

    (board.hires || []).forEach(function (item) {
      var hireEl = el.hiresLayer && el.hiresLayer.querySelector('[data-id="' + item.id + '"]');
      if (hireEl) applyHireWidgetGeometry(hireEl, item);
    });

    (board.staff || []).forEach(function (item) {
      var staffEl = el.staffLayer && el.staffLayer.querySelector('[data-id="' + item.id + '"]');
      if (staffEl) applyStaffWidgetGeometry(staffEl, item);
    });

    (board.staffTiles || []).forEach(function (item) {
      var tileEl =
        el.staffLayer &&
        el.staffLayer.querySelector('.wb-staff-tile[data-id="' + item.id + '"]');
      if (tileEl) applyStaffTileStyles(tileEl, item);
    });

    (board.meetings || []).forEach(function (item) {
      var markerEl =
        el.meetingsLayer && el.meetingsLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyMeetingMarkerGeometry(markerEl, item);
    });

    (board.folders || []).forEach(function (item) {
      var markerEl = el.foldersLayer && el.foldersLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyFolderMarkerStyles(markerEl, item);
    });

    (board.strokes || []).forEach(function (item) {
      if (isSelectablePenStroke(item) && item.id) syncStrokeOverlayGeometry(item);
    });

    renderAllConnectors();
    renderAllAgreementBubbles();
    syncOverlayLayersTransform();
    redraw();
  }

  function scheduleBoardLayoutRefresh() {
    requestAnimationFrame(function () {
      requestAnimationFrame(refreshBoardLayout);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshBoardLayout);
    }
  }

  function screenToWorld(sx, sy) {
    var rect = el.viewport.getBoundingClientRect();
    var cx = sx - rect.left;
    var cy = sy - rect.top;
    return {
      x: (cx - board.panX) / board.zoom,
      y: (cy - board.panY) / board.zoom,
    };
  }

  function drawGrid(c) {
    var rect = el.viewport.getBoundingClientRect();
    var w = rect.width;
    var h = rect.height;

    var left = (-board.panX) / board.zoom;
    var top = (-board.panY) / board.zoom;
    var right = left + w / board.zoom;
    var bottom = top + h / board.zoom;

    var startX = Math.floor(left / GRID) * GRID;
    var startY = Math.floor(top / GRID) * GRID;

    c.save();
    c.strokeStyle = "#eceef1";
    c.lineWidth = 1 / board.zoom;
    c.beginPath();
    for (var x = startX; x <= right; x += GRID) {
      c.moveTo(x, top);
      c.lineTo(x, bottom);
    }
    for (var y = startY; y <= bottom; y += GRID) {
      c.moveTo(left, y);
      c.lineTo(right, y);
    }
    c.stroke();

    c.fillStyle = "#e2e5e9";
    var dotStep = GRID * 4;
    var dotStartX = Math.floor(left / dotStep) * dotStep;
    var dotStartY = Math.floor(top / dotStep) * dotStep;
    for (var dx = dotStartX; dx <= right; dx += dotStep) {
      for (var dy = dotStartY; dy <= bottom; dy += dotStep) {
        c.beginPath();
        c.arc(dx, dy, 1.2 / board.zoom, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  }

  function drawStroke(c, stroke) {
    if (!stroke.points || stroke.points.length < 2) return;
    if (stroke.tool === "eraser") return;

    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";

    if (stroke.tool === "highlighter") {
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = stroke.color || color;
      c.globalAlpha = 0.35;
      c.lineWidth = stroke.width || 18;
    } else {
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = stroke.color || "#111827";
      c.lineWidth = stroke.width || 3;
    }

    c.beginPath();
    c.moveTo(stroke.points[0].x, stroke.points[0].y);
    for (var i = 1; i < stroke.points.length; i++) {
      c.lineTo(stroke.points[i].x, stroke.points[i].y);
    }
    c.stroke();
    c.restore();
  }

  function redraw() {
    if (!ctx || !el.viewport) return;

    var size = viewportSize();
    ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size.width, size.height);

    ctx.save();
    ctx.translate(board.panX, board.panY);
    ctx.scale(board.zoom, board.zoom);

    drawGrid(ctx);

    (board.strokes || []).forEach(function (stroke) {
      drawStroke(ctx, stroke);
    });

    if (currentStroke) {
      drawStroke(ctx, currentStroke);
    }

    ctx.restore();

    if (el.zoomLabel) {
      el.zoomLabel.textContent = Math.round(board.zoom * 100) + "%";
    }

    syncOverlayLayersTransform();
  }

  function syncOverlayLayersTransform() {
    var transform =
      "translate(" + board.panX + "px, " + board.panY + "px) scale(" + board.zoom + ")";
    if (el.textLayer) el.textLayer.style.transform = transform;
    if (el.agreementsLayer) el.agreementsLayer.style.transform = transform;
    if (el.strokesLayer) el.strokesLayer.style.transform = transform;
    if (el.contractsLayer) el.contractsLayer.style.transform = transform;
    if (el.consensusLayer) el.consensusLayer.style.transform = transform;
    if (el.pollsLayer) el.pollsLayer.style.transform = transform;
    if (el.heatMapsLayer) el.heatMapsLayer.style.transform = transform;
    if (el.imagesLayer) el.imagesLayer.style.transform = transform;
    if (el.hiresLayer) el.hiresLayer.style.transform = transform;
    if (el.staffLayer) el.staffLayer.style.transform = transform;
    if (el.meetingsLayer) el.meetingsLayer.style.transform = transform;
    if (el.foldersLayer) el.foldersLayer.style.transform = transform;
    if (el.documentsLayer) el.documentsLayer.style.transform = transform;
    if (el.connectorsLayer) el.connectorsLayer.style.transform = transform;
  }

  function generateConnectorId() {
    return "conn-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findConnectorItem(id) {
    return (board.connectors || []).find(function (c) {
      return c.id === id;
    });
  }

  function connectorEndpointKey(ref) {
    if (!ref) return "";
    if (ref.type === "point") {
      return "point:" + Math.round(ref.x) + ":" + Math.round(ref.y);
    }
    return ref.type + ":" + ref.id + ":" + ref.side;
  }

  function connectorEndpointsEqual(a, b) {
    if (!a || !b) return false;
    if (a.type === "point" && b.type === "point") {
      return Math.hypot(a.x - b.x, a.y - b.y) < 6;
    }
    return connectorEndpointKey(a) === connectorEndpointKey(b);
  }

  function connectorRefFromPoint(x, y) {
    return { type: "point", x: x, y: y };
  }

  function getBoardObjectByRef(ref) {
    if (!ref) return null;
    if (ref.type === "point") return null;
    if (ref.type === "text") return findTextItem(ref.id);
    if (ref.type === "contract") return findContractItem(ref.id);
    if (ref.type === "consensus") return findConsensusItem(ref.id);
    if (ref.type === "poll") return findPollItem(ref.id);
    if (ref.type === "heat-map") return findHeatMapItem(ref.id);
    if (ref.type === "photo") return findPhotoItem(ref.id);
    if (ref.type === "hire") return findHireItem(ref.id);
    if (ref.type === "staff") return findStaffItem(ref.id);
    if (ref.type === "staff-tile") return findStaffTileItem(ref.id);
    if (ref.type === "meeting") return findMeetingItem(ref.id);
    if (ref.type === "folder") return findFolderItem(ref.id);
    if (ref.type === "document") return findDocumentItem(ref.id);
    return null;
  }

  function getBoardObjectBounds(item, type) {
    if (!item) return null;
    if (type === "text") {
      return { x: item.x, y: item.y, width: item.width, height: item.height };
    }
    if (type === "contract") {
      var contractBounds = contractMarkerBounds(item);
      return {
        x: item.x,
        y: item.y,
        width: item.width || contractBounds.w,
        height: item.height || contractBounds.h,
      };
    }
    if (type === "consensus") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || CONSENSUS_MARKER_W,
        height: item.height || CONSENSUS_MARKER_H,
      };
    }
    if (type === "poll") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || POLL_DEFAULT_W,
        height: item.height || POLL_DEFAULT_H,
      };
    }
    if (type === "heat-map") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || HEATMAP_DEFAULT_W,
        height: item.height || HEATMAP_DEFAULT_H,
      };
    }
    if (type === "photo") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || PHOTO_DEFAULT_MAX_DIM,
        height: item.height || PHOTO_DEFAULT_MAX_DIM,
      };
    }
    if (type === "hire") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || HIRE_DEFAULT_W,
        height: item.height || HIRE_DEFAULT_H,
      };
    }
    if (type === "staff") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || STAFF_DEFAULT_W,
        height: item.height || STAFF_DEFAULT_H,
      };
    }
    if (type === "staff-tile") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || STAFF_TILE_DEFAULT_W,
        height: item.height || STAFF_TILE_DEFAULT_H,
      };
    }
    if (type === "meeting") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || MEETING_MARKER_W,
        height: item.height || MEETING_MARKER_H,
      };
    }
    if (type === "folder") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || FOLDER_MARKER_W,
        height: item.height || FOLDER_MARKER_H,
      };
    }
    if (type === "document") {
      return {
        x: item.x,
        y: item.y,
        width: item.width || DOCUMENT_MARKER_W,
        height: item.height || DOCUMENT_MARKER_H,
      };
    }
    return null;
  }

  function anchorPointFromBounds(bounds, side, t) {
    var x = bounds.x;
    var y = bounds.y;
    var w = bounds.width;
    var h = bounds.height;
    var along = typeof t === "number" ? Math.max(0, Math.min(1, t)) : 0.5;
    if (side === "n") return { x: x + w * along, y: y };
    if (side === "s") return { x: x + w * along, y: y + h };
    if (side === "e") return { x: x + w, y: y + h * along };
    if (side === "w") return { x: x, y: y + h * along };
    return { x: x + w * 0.5, y: y + h * 0.5 };
  }

  function snapPointOnSide(bounds, side, px, py) {
    var x = bounds.x;
    var y = bounds.y;
    var w = bounds.width;
    var h = bounds.height;
    if (side === "n") {
      var tN = w > 0 ? (px - x) / w : 0.5;
      tN = Math.max(0, Math.min(1, tN));
      return { x: x + w * tN, y: y, t: tN };
    }
    if (side === "s") {
      var tS = w > 0 ? (px - x) / w : 0.5;
      tS = Math.max(0, Math.min(1, tS));
      return { x: x + w * tS, y: y + h, t: tS };
    }
    if (side === "e") {
      var tE = h > 0 ? (py - y) / h : 0.5;
      tE = Math.max(0, Math.min(1, tE));
      return { x: x + w, y: y + h * tE, t: tE };
    }
    if (side === "w") {
      var tW = h > 0 ? (py - y) / h : 0.5;
      tW = Math.max(0, Math.min(1, tW));
      return { x: x, y: y + h * tW, t: tW };
    }
    return { x: x + w * 0.5, y: y + h * 0.5, t: 0.5 };
  }

  function forEachBoardObject(fn) {
    (board.texts || []).forEach(function (item) {
      fn(item, "text");
    });
    (board.contracts || []).forEach(function (item) {
      fn(item, "contract");
    });
    (board.consensus || []).forEach(function (item) {
      fn(item, "consensus");
    });
    (board.polls || []).forEach(function (item) {
      fn(item, "poll");
    });
    (board.heatMaps || []).forEach(function (item) {
      fn(item, "heat-map");
    });
    (board.images || []).forEach(function (item) {
      fn(item, "photo");
    });
    (board.hires || []).forEach(function (item) {
      fn(item, "hire");
    });
    (board.staff || []).forEach(function (item) {
      fn(item, "staff");
    });
    (board.staffTiles || []).forEach(function (item) {
      fn(item, "staff-tile");
    });
    (board.meetings || []).forEach(function (item) {
      fn(item, "meeting");
    });
    (board.folders || []).forEach(function (item) {
      fn(item, "folder");
    });
    (board.documents || []).forEach(function (item) {
      fn(item, "document");
    });
  }

  function snapToObjectEdge(worldX, worldY, excludeRef) {
    var best = null;
    var bestDist = CONNECTOR_SNAP_SCREEN / (board.zoom || 1);
    var sides = ["n", "e", "s", "w"];

    forEachBoardObject(function (item, type) {
      if (excludeRef && excludeRef.type === type && excludeRef.id === item.id) return;
      var bounds = getBoardObjectBounds(item, type);
      if (!bounds || bounds.width <= 0 || bounds.height <= 0) return;

      sides.forEach(function (side) {
        var snap = snapPointOnSide(bounds, side, worldX, worldY);
        var dist = Math.hypot(worldX - snap.x, worldY - snap.y);
        if (dist < bestDist) {
          bestDist = dist;
          best = {
            type: type,
            id: item.id,
            side: side,
            t: snap.t,
            x: snap.x,
            y: snap.y,
          };
        }
      });
    });

    return best;
  }

  function connectorRefFromSnap(snap) {
    return {
      type: snap.type,
      id: snap.id,
      side: snap.side,
      t: snap.t,
    };
  }

  function resolveConnectorEndpoint(ref) {
    if (!ref) return null;
    if (ref.type === "point") {
      return { x: ref.x, y: ref.y };
    }
    var item = getBoardObjectByRef(ref);
    if (item) {
      var bounds = getBoardObjectBounds(item, ref.type);
      if (bounds) return anchorPointFromBounds(bounds, ref.side, ref.t);
    }
    if (ref.x != null && ref.y != null) {
      return { x: Number(ref.x) || 0, y: Number(ref.y) || 0 };
    }
    if (
      window.StarlingWhiteboardLayoutMap &&
      typeof window.StarlingWhiteboardLayoutMap.resolveEndpoint === "function"
    ) {
      return window.StarlingWhiteboardLayoutMap.resolveEndpoint(board, ref);
    }
    return null;
  }

  function removeConnectorsLinkedToObject(type, id) {
    if (!board.connectors || !board.connectors.length) return;
    var removed = false;
    board.connectors = board.connectors.filter(function (conn) {
      var drop =
        (conn.from && conn.from.type === type && conn.from.id === id) ||
        (conn.to && conn.to.type === type && conn.to.id === id);
      if (drop) {
        removed = true;
        if (selectedConnectorId === conn.id) selectedConnectorId = null;
      }
      return !drop;
    });
    if (removed) renderAllConnectors();
  }

  function deleteBoardConnector(id) {
    if (!board.connectors) return;
    var idx = board.connectors.findIndex(function (c) {
      return c.id === id;
    });
    if (idx < 0) return;
    board.connectors.splice(idx, 1);
    if (selectedConnectorId === id) selectedConnectorId = null;
    renderAllConnectors();
    scheduleSave();
  }

  function connectorLineWidth(source) {
    var w = source && source.width != null ? source.width : connectorWidth;
    w = Number(w);
    if (!w || isNaN(w)) w = CONNECTOR_WIDTH_DEFAULT;
    return Math.max(CONNECTOR_WIDTH_MIN, Math.min(CONNECTOR_WIDTH_MAX, w));
  }

  function syncConnectorWidthControl(width) {
    var w = connectorLineWidth({ width: width });
    connectorWidth = w;
    if (el.connectorWidthInput) el.connectorWidthInput.value = String(w);
    if (el.connectorWidthValue) el.connectorWidthValue.textContent = w + "px";
  }

  function setConnectorWidth(next) {
    var w = Math.round(Number(next));
    if (isNaN(w)) w = CONNECTOR_WIDTH_DEFAULT;
    w = Math.max(CONNECTOR_WIDTH_MIN, Math.min(CONNECTOR_WIDTH_MAX, w));
    syncConnectorWidthControl(w);
    if (selectedConnectorId) {
      var conn = findConnectorItem(selectedConnectorId);
      if (conn) {
        conn.width = w;
        renderAllConnectors();
        scheduleSave();
      }
    }
    if (connectorDraft && connectorDraft.active) renderConnectorDraft();
  }

  function selectConnector(id) {
    selectedConnectorId = id;
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    var item = findConnectorItem(id);
    if (item) syncConnectorWidthControl(item.width);
    renderAllConnectors();
  }

  function deselectConnector() {
    if (!selectedConnectorId) return;
    selectedConnectorId = null;
    renderAllConnectors();
  }

  function placeConnector(fromRef, toRef, kind, pathStyle, points, opts) {
    opts = opts || {};
    if (!fromRef || !toRef) return false;
    if (connectorEndpointsEqual(fromRef, toRef)) return false;
    var fromPt = resolveConnectorEndpoint(fromRef);
    var toPt = resolveConnectorEndpoint(toRef);
    if (!fromPt || !toPt) return false;
    var style = pathStyle || connectorPathStyle || "straight";
    if (style === "pencil") {
      points = simplifyConnectorPoints(points, CONNECTOR_PENCIL_POINT_DIST);
      if (!points || points.length < 2) return false;
      var pathLen = 0;
      for (var i = 1; i < points.length; i++) {
        pathLen += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      }
      if (pathLen < CONNECTOR_MIN_LENGTH) return false;
    } else if (Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y) < CONNECTOR_MIN_LENGTH) {
      return false;
    }
    var item = {
      id: generateConnectorId(),
      from: fromRef,
      to: toRef,
      kind: kind || connectorKind || "flow",
      pathStyle: style,
      color: color,
      width: connectorLineWidth(null),
    };
    if (opts.hideStartMarker) item.hideStartMarker = true;
    if (style === "pencil") {
      item.points = points.map(function (pt) {
        return { x: pt.x, y: pt.y };
      });
    }
    if (!board.connectors) board.connectors = [];
    board.connectors.push(item);
    pushHistory("connector");
    renderAllConnectors();
    scheduleSave();
    return true;
  }

  function simplifyConnectorPoints(points, minDist) {
    if (!points || points.length < 2) return points || [];
    var out = [{ x: points[0].x, y: points[0].y }];
    for (var i = 1; i < points.length; i++) {
      var prev = out[out.length - 1];
      if (Math.hypot(points[i].x - prev.x, points[i].y - prev.y) >= minDist) {
        out.push({ x: points[i].x, y: points[i].y });
      }
    }
    var last = points[points.length - 1];
    var tail = out[out.length - 1];
    if (tail.x !== last.x || tail.y !== last.y) {
      out.push({ x: last.x, y: last.y });
    }
    return out.length >= 2 ? out : points;
  }

  function connectorPencilPointDist() {
    return Math.max(CONNECTOR_PENCIL_POINT_DIST, CONNECTOR_PENCIL_POINT_DIST / (board.zoom || 1));
  }

  function softenConnectorPoints(points, passes) {
    if (!points || points.length < 3) return points || [];
    passes = passes == null ? CONNECTOR_PENCIL_SMOOTH_PASSES : passes;
    var result = points.map(function (pt) {
      return { x: pt.x, y: pt.y };
    });
    for (var pass = 0; pass < passes; pass++) {
      var next = [{ x: result[0].x, y: result[0].y }];
      for (var i = 0; i < result.length - 1; i++) {
        var a = result[i];
        var b = result[i + 1];
        if (i > 0) {
          next.push({ x: 0.75 * a.x + 0.25 * b.x, y: 0.75 * a.y + 0.25 * b.y });
        }
        if (i < result.length - 2) {
          next.push({ x: 0.25 * a.x + 0.75 * b.x, y: 0.25 * a.y + 0.75 * b.y });
        }
      }
      next.push({ x: result[result.length - 1].x, y: result[result.length - 1].y });
      result = next;
    }
    return result;
  }

  function catmullRomSegments(points, tension) {
    tension = tension == null ? CONNECTOR_PENCIL_CURVE_TENSION : tension;
    if (!points || points.length < 2) return [];
    if (points.length === 2) {
      return [
        {
          start: points[0],
          cp1: points[0],
          cp2: points[1],
          end: points[1],
          line: true,
        },
      ];
    }
    var divisor = 6 / tension;
    var segments = [];
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i === 0 ? i : i - 1];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2 < points.length ? i + 2 : i + 1];
      segments.push({
        start: p1,
        cp1: { x: p1.x + (p2.x - p0.x) / divisor, y: p1.y + (p2.y - p0.y) / divisor },
        cp2: { x: p2.x - (p3.x - p1.x) / divisor, y: p2.y - (p3.y - p1.y) / divisor },
        end: p2,
      });
    }
    return segments;
  }

  function catmullRomToPathD(points, tension) {
    var segments = catmullRomSegments(points, tension);
    if (!segments.length) return "";
    var d = "M " + segments[0].start.x + " " + segments[0].start.y;
    segments.forEach(function (seg) {
      if (seg.line) {
        d += " L " + seg.end.x + " " + seg.end.y;
      } else {
        d +=
          " C " +
          seg.cp1.x +
          " " +
          seg.cp1.y +
          " " +
          seg.cp2.x +
          " " +
          seg.cp2.y +
          " " +
          seg.end.x +
          " " +
          seg.end.y;
      }
    });
    return d;
  }

  function cubicBezierPoint(p0, p1, p2, p3, t) {
    var mt = 1 - t;
    var mt2 = mt * mt;
    var mt3 = mt2 * mt;
    var t2 = t * t;
    var t3 = t2 * t;
    return {
      x: mt3 * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t3 * p3.x,
      y: mt3 * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t3 * p3.y,
    };
  }

  function flattenSmoothConnectorPath(points, steps) {
    steps = steps || 12;
    if (!points || points.length < 2) return points || [];
    var smoothed = softenConnectorPoints(points, CONNECTOR_PENCIL_SMOOTH_PASSES);
    var segments = catmullRomSegments(smoothed);
    if (!segments.length) return points;
    if (segments.length === 1 && segments[0].line) {
      return [segments[0].start, segments[0].end];
    }

    var flat = [];
    segments.forEach(function (seg) {
      if (seg.line) {
        flat.push(seg.end);
        return;
      }
      if (!flat.length) flat.push({ x: seg.start.x, y: seg.start.y });
      for (var s = 1; s <= steps; s++) {
        flat.push(cubicBezierPoint(seg.start, seg.cp1, seg.cp2, seg.end, s / steps));
      }
    });
    return flat;
  }

  function connectorPointsToPathD(points) {
    if (!points || points.length < 2) return "";
    return catmullRomToPathD(softenConnectorPoints(points, CONNECTOR_PENCIL_SMOOTH_PASSES));
  }

  function getConnectorVertexPoints(item) {
    if (!item) return null;
    var fromPt = resolveConnectorEndpoint(item.from);
    var toPt = resolveConnectorEndpoint(item.to);
    if (!fromPt || !toPt) return null;
    if (item.pathStyle === "straight" && item.points && item.points.length >= 2) {
      var straightVerts = item.points.map(function (pt) {
        return { x: pt.x, y: pt.y };
      });
      straightVerts[0] = { x: fromPt.x, y: fromPt.y };
      straightVerts[straightVerts.length - 1] = { x: toPt.x, y: toPt.y };
      return straightVerts;
    }
    return [
      { x: fromPt.x, y: fromPt.y },
      { x: toPt.x, y: toPt.y },
    ];
  }

  function resolveConnectorPathPoints(item) {
    if (!item) return null;
    if (item.pathStyle === "straight") return getConnectorVertexPoints(item);
    if (item.pathStyle !== "pencil") return null;
    var points = item.points;
    if (!points || points.length < 2) return null;
    var fromPt = resolveConnectorEndpoint(item.from);
    var toPt = resolveConnectorEndpoint(item.to);
    var resolved = points.map(function (pt) {
      return { x: pt.x, y: pt.y };
    });
    if (fromPt) resolved[0] = { x: fromPt.x, y: fromPt.y };
    if (toPt) resolved[resolved.length - 1] = { x: toPt.x, y: toPt.y };
    return resolved;
  }

  function projectPointOntoSegment(px, py, x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return { x: x1, y: y1 };
    var t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    return { x: x1 + t * dx, y: y1 + t * dy };
  }

  function projectPointOntoConnector(item, worldX, worldY) {
    if (!item) return null;
    var pathPoints = resolveConnectorPathPoints(item) || getConnectorVertexPoints(item);
    if (!pathPoints || pathPoints.length < 2) return null;
    var bestPt = null;
    var bestDist = Infinity;
    for (var i = 1; i < pathPoints.length; i++) {
      var a = pathPoints[i - 1];
      var b = pathPoints[i];
      var proj = projectPointOntoSegment(worldX, worldY, a.x, a.y, b.x, b.y);
      var dist = Math.hypot(worldX - proj.x, worldY - proj.y);
      if (dist < bestDist) {
        bestDist = dist;
        bestPt = proj;
      }
    }
    return bestPt;
  }

  function findConnectorBranchHit(connector, worldX, worldY) {
    if (!connector || connector.pathStyle !== "straight") return null;
    var vertices = getConnectorVertexPoints(connector);
    if (!vertices || vertices.length < 2) return null;
    var endPt = vertices[vertices.length - 1];
    var snapDist = CONNECTOR_SNAP_SCREEN / (board.zoom || 1);
    var atArrowEnd = Math.hypot(worldX - endPt.x, worldY - endPt.y) <= snapDist;
    var branchPt = atArrowEnd
      ? { x: endPt.x, y: endPt.y }
      : projectPointOntoConnector(connector, worldX, worldY);
    if (!branchPt) return null;
    return {
      connector: connector,
      point: branchPt,
      atArrowEnd: atArrowEnd,
    };
  }

  function startConnectorBranchDraft(branchHit) {
    if (branchHit.atArrowEnd) {
      branchHit.connector.hideEndMarker = true;
    }
    connectorDraft = {
      active: true,
      from: connectorRefFromPoint(branchHit.point.x, branchHit.point.y),
      fromX: branchHit.point.x,
      fromY: branchHit.point.y,
      toX: branchHit.point.x,
      toY: branchHit.point.y,
      toSnap: null,
      branchFromLine: true,
      branchSourceId: branchHit.connector.id,
      branchAtArrowEnd: branchHit.atArrowEnd,
      points: [{ x: branchHit.point.x, y: branchHit.point.y }],
    };
    deselectConnector();
    renderAllConnectors();
  }

  function distancePointToConnector(px, py, fromPt, toPt, pathStyle, points) {
    if (pathStyle === "pencil" && points && points.length >= 2) {
      return distancePointToPolyline(px, py, flattenSmoothConnectorPath(points));
    }
    if (pathStyle === "straight" && points && points.length >= 2) {
      return distancePointToPolyline(px, py, points);
    }
    return distancePointToSegment(px, py, fromPt.x, fromPt.y, toPt.x, toPt.y);
  }

  function createConnectorShapeEl(fromPt, toPt, opts) {
    opts = opts || {};
    var width = connectorLineWidth(opts);
    var strokeW = opts.hitTarget
      ? opts.hitWidth || CONNECTOR_HIT_SCREEN
      : opts.selected
        ? width + 1
        : width;
    var pathStyle = opts.pathStyle || connectorPathStyle || "straight";
    var points = opts.points;
    var shape;
    if (pathStyle === "pencil" && points && points.length >= 2) {
      shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
      shape.setAttribute("d", connectorPointsToPathD(points));
      shape.setAttribute("fill", "none");
    } else if (pathStyle === "straight" && points && points.length >= 2) {
      shape = document.createElementNS("http://www.w3.org/2000/svg", "path");
      shape.setAttribute("d", strokePointsToPathD(points));
      shape.setAttribute("fill", "none");
    } else {
      shape = document.createElementNS("http://www.w3.org/2000/svg", "line");
      shape.setAttribute("x1", fromPt.x);
      shape.setAttribute("y1", fromPt.y);
      shape.setAttribute("x2", toPt.x);
      shape.setAttribute("y2", toPt.y);
    }
    shape.setAttribute("class", opts.className || "wb-connector-line");
    shape.setAttribute("stroke", opts.stroke || color);
    shape.setAttribute("stroke-width", strokeW);
    shape.setAttribute("stroke-linecap", "round");
    shape.setAttribute("stroke-linejoin", "round");
    if (!opts.hitTarget) {
      if (!opts.hideStartMarker) {
        shape.setAttribute("marker-start", "url(#wb-connector-circle)");
      }
      if (!opts.hideEndMarker) {
        shape.setAttribute("marker-end", "url(#wb-connector-arrowhead)");
      }
    }
    if (opts.id) shape.setAttribute("data-id", opts.id);
    return shape;
  }

  function distancePointToSegment(px, py, x1, y1, x2, y2) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return Math.hypot(px - x1, py - y1);
    var t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    var cx = x1 + t * dx;
    var cy = y1 + t * dy;
    return Math.hypot(px - cx, py - cy);
  }

  function findConnectorNearWorld(worldX, worldY) {
    var maxDist = CONNECTOR_HIT_SCREEN / (board.zoom || 1);
    var best = null;
    var bestDist = maxDist;
    (board.connectors || []).forEach(function (item) {
      var fromPt = resolveConnectorEndpoint(item.from);
      var toPt = resolveConnectorEndpoint(item.to);
      if (!fromPt || !toPt) return;
      var pathPoints = resolveConnectorPathPoints(item);
      var dist = distancePointToConnector(
        worldX,
        worldY,
        fromPt,
        toPt,
        item.pathStyle || "straight",
        pathPoints
      );
      if (dist < bestDist) {
        bestDist = dist;
        best = item;
      }
    });
    return best;
  }

  function generateStrokeId() {
    return "str-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function isSelectablePenStroke(stroke) {
    if (!stroke || !stroke.points || stroke.points.length < 2) return false;
    var toolName = stroke.tool || "pen";
    return toolName === "pen";
  }

  function ensurePenStrokeIds() {
    var changed = false;
    (board.strokes || []).forEach(function (stroke) {
      if (isSelectablePenStroke(stroke) && !stroke.id) {
        stroke.id = generateStrokeId();
        changed = true;
      }
    });
    if (changed) scheduleSave();
  }

  function findStrokeItem(id) {
    return (board.strokes || []).find(function (stroke) {
      return stroke.id === id;
    });
  }

  function distancePointToPolyline(px, py, points) {
    var min = Infinity;
    for (var i = 1; i < points.length; i++) {
      var dist = distancePointToSegment(
        px,
        py,
        points[i - 1].x,
        points[i - 1].y,
        points[i].x,
        points[i].y
      );
      if (dist < min) min = dist;
    }
    return min;
  }

  function findStrokeNearWorld(worldX, worldY) {
    var maxDist = Math.max(8, CONNECTOR_HIT_SCREEN / (board.zoom || 1));
    var strokes = board.strokes || [];
    for (var i = strokes.length - 1; i >= 0; i--) {
      var stroke = strokes[i];
      if (!isSelectablePenStroke(stroke) || !stroke.id) continue;
      var dist = distancePointToPolyline(worldX, worldY, stroke.points);
      var hitDist = maxDist + (stroke.width || 3) * 0.5;
      if (dist <= hitDist) return stroke;
    }
    return null;
  }

  function strokePointsToPathD(points) {
    if (!points || points.length < 2) return "";
    var d = "M " + points[0].x + " " + points[0].y;
    for (var i = 1; i < points.length; i++) {
      d += " L " + points[i].x + " " + points[i].y;
    }
    return d;
  }

  function strokeOverlayHitWidth(stroke) {
    return Math.max(stroke.width || 3, 12);
  }

  function syncStrokeOverlayGeometry(stroke) {
    if (!el.strokesRoot || !stroke || !stroke.id) return;
    var group = el.strokesRoot.querySelector('[data-id="' + stroke.id + '"]');
    if (!group) return;
    var d = strokePointsToPathD(stroke.points);
    var hit = group.querySelector(".wb-stroke-hit");
    var highlight = group.querySelector(".wb-stroke-highlight");
    if (hit) {
      hit.setAttribute("d", d);
      hit.setAttribute("stroke-width", strokeOverlayHitWidth(stroke));
    }
    if (highlight) {
      highlight.setAttribute("d", d);
      highlight.setAttribute("stroke-width", (stroke.width || 3) + 4);
    }
  }

  function bindStrokeOverlay(groupEl, stroke) {
    groupEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      var item = findStrokeItem(stroke.id);
      if (!item) return;
      selectStroke(item.id);
      strokeDrag = {
        id: item.id,
        startX: e.clientX,
        startY: e.clientY,
        origPoints: item.points.map(function (pt) {
          return { x: pt.x, y: pt.y };
        }),
        moved: false,
      };
    });
  }

  function createStrokeOverlayEl(stroke) {
    var d = strokePointsToPathD(stroke.points);
    var group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("class", "wb-stroke-group");
    group.setAttribute("data-id", stroke.id);
    if (selectedStrokeId === stroke.id) group.classList.add("is-selected");

    var hit = document.createElementNS("http://www.w3.org/2000/svg", "path");
    hit.setAttribute("class", "wb-stroke-hit");
    hit.setAttribute("d", d);
    hit.setAttribute("stroke-width", strokeOverlayHitWidth(stroke));

    var highlight = document.createElementNS("http://www.w3.org/2000/svg", "path");
    highlight.setAttribute("class", "wb-stroke-highlight");
    highlight.setAttribute("d", d);
    highlight.setAttribute("stroke-width", (stroke.width || 3) + 4);

    group.appendChild(hit);
    group.appendChild(highlight);
    bindStrokeOverlay(group, stroke);
    return group;
  }

  function removeStrokeOverlayEl(id) {
    if (!el.strokesRoot) return;
    var node = el.strokesRoot.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderStrokeOverlay(stroke) {
    if (!el.strokesRoot || !stroke || !stroke.id) return;
    removeStrokeOverlayEl(stroke.id);
    el.strokesRoot.appendChild(createStrokeOverlayEl(stroke));
  }

  function renderAllStrokeOverlays() {
    if (!el.strokesRoot) return;
    el.strokesRoot.innerHTML = "";
    (board.strokes || []).forEach(function (stroke) {
      if (isSelectablePenStroke(stroke) && stroke.id) {
        renderStrokeOverlay(stroke);
      }
    });
    if (selectedStrokeId && !findStrokeItem(selectedStrokeId)) {
      deselectStroke();
    } else if (selectedStrokeId) {
      selectStroke(selectedStrokeId);
    }
  }

  function selectStroke(id) {
    selectedStrokeId = id;
    deselectConnector();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    document.querySelectorAll(".wb-stroke-group").forEach(function (group) {
      group.classList.toggle("is-selected", group.getAttribute("data-id") === id);
    });
  }

  function deselectStroke() {
    if (!selectedStrokeId) return;
    selectedStrokeId = null;
    document.querySelectorAll(".wb-stroke-group").forEach(function (group) {
      group.classList.remove("is-selected");
    });
  }

  function deleteBoardStroke(id) {
    if (!board.strokes) return;
    var idx = board.strokes.findIndex(function (stroke) {
      return stroke.id === id;
    });
    if (idx < 0) return;
    board.strokes.splice(idx, 1);
    if (selectedStrokeId === id) deselectStroke();
    removeStrokeOverlayEl(id);
    redraw();
    scheduleSave();
  }

  function onStrokePointerMove(e) {
    if (!strokeDrag) return;
    var item = findStrokeItem(strokeDrag.id);
    if (!item) return;
    var dx = (e.clientX - strokeDrag.startX) / board.zoom;
    var dy = (e.clientY - strokeDrag.startY) / board.zoom;
    if (!strokeDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
      strokeDrag.moved = true;
    }
    item.points = strokeDrag.origPoints.map(function (pt) {
      return { x: pt.x + dx, y: pt.y + dy };
    });
    syncStrokeOverlayGeometry(item);
    redraw();
    scheduleSave();
  }

  function endStrokeInteraction() {
    strokeDrag = null;
  }

  function renderConnectorEl(item) {
    var fromPt = resolveConnectorEndpoint(item.from);
    var toPt = resolveConnectorEndpoint(item.to);
    if (!fromPt || !toPt) return null;

    var selected = selectedConnectorId === item.id;
    var group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("class", "wb-connector-group");
    group.setAttribute("data-id", item.id);
    if (selected) group.classList.add("is-selected");

    var pathPoints = resolveConnectorPathPoints(item);
    var hitLine = createConnectorShapeEl(fromPt, toPt, {
      className: "wb-connector-hit",
      pathStyle: item.pathStyle,
      points: pathPoints,
      hitTarget: true,
      stroke: "transparent",
    });
    var line = createConnectorShapeEl(fromPt, toPt, {
      className: "wb-connector-line",
      pathStyle: item.pathStyle,
      points: pathPoints,
      stroke: item.color || color,
      width: item.width,
      selected: selected,
      hideStartMarker: !!item.hideStartMarker,
      hideEndMarker: !!item.hideEndMarker,
    });

    group.appendChild(hitLine);
    group.appendChild(line);

    function onConnectorPointerDown(e) {
      if (e.button === 0) {
        e.stopPropagation();
        if (floatShape === "connector" && connectorPathStyle === "straight") {
          var hitWorld = screenToWorld(e.clientX, e.clientY);
          var branchHit = findConnectorBranchHit(item, hitWorld.x, hitWorld.y);
          if (branchHit) {
            startConnectorBranchDraft(branchHit);
            return;
          }
        }
        selectConnector(item.id);
        return;
      }
      if (e.button === 2) {
        e.stopPropagation();
        selectConnector(item.id);
        showBoardContextMenu(e);
      }
    }

    group.addEventListener("mousedown", onConnectorPointerDown);
    group.addEventListener("contextmenu", function (e) {
      e.preventDefault();
      e.stopPropagation();
      selectConnector(item.id);
      showBoardContextMenu(e);
    });

    return group;
  }

  function renderConnectorDraft() {
    if (!el.connectorsRoot || !connectorDraft) return;
    var preview = el.connectorsRoot.querySelector(".wb-connector-preview-line");
    var dotStart = el.connectorsRoot.querySelector(".wb-connector-snap-dot--start");
    var dotEnd = el.connectorsRoot.querySelector(".wb-connector-snap-dot--end");

    if (!connectorDraft.active) {
      if (preview) preview.remove();
      if (dotStart) dotStart.remove();
      if (dotEnd) dotEnd.remove();
      return;
    }

    var fromPt = resolveConnectorEndpoint(connectorDraft.from) || {
      x: connectorDraft.fromX,
      y: connectorDraft.fromY,
    };
    var toPt = connectorDraft.toSnap
      ? { x: connectorDraft.toSnap.x, y: connectorDraft.toSnap.y }
      : { x: connectorDraft.toX, y: connectorDraft.toY };

    var previewPoints =
      connectorPathStyle === "pencil" && connectorDraft.points && connectorDraft.points.length >= 2
        ? connectorDraft.points
        : null;
    var hideStartMarker = !!connectorDraft.branchFromLine;
    if (!preview) {
      preview = createConnectorShapeEl(fromPt, toPt, {
        className: "wb-connector-preview wb-connector-preview-line",
        pathStyle: connectorPathStyle,
        points: previewPoints,
        stroke: color,
        width: connectorWidth,
        hideStartMarker: hideStartMarker,
      });
      el.connectorsRoot.appendChild(preview);
    } else {
      var nextPreview = createConnectorShapeEl(fromPt, toPt, {
        className: "wb-connector-preview wb-connector-preview-line",
        pathStyle: connectorPathStyle || "straight",
        points: previewPoints,
        stroke: color,
        width: connectorWidth,
        hideStartMarker: hideStartMarker,
      });
      preview.replaceWith(nextPreview);
      preview = nextPreview;
    }

    function upsertDot(className, x, y) {
      var dot = el.connectorsRoot.querySelector("." + className);
      if (!dot) {
        dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dot.setAttribute("class", "wb-connector-snap-dot " + className);
        dot.setAttribute("r", "5");
        el.connectorsRoot.appendChild(dot);
      }
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", y);
    }

    if (!connectorDraft.branchFromLine) {
      upsertDot("wb-connector-snap-dot--start", fromPt.x, fromPt.y);
    } else if (dotStart) {
      dotStart.remove();
    }
    upsertDot("wb-connector-snap-dot--end", toPt.x, toPt.y);
  }

  function renderAllConnectors() {
    if (!el.connectorsRoot) return;
    el.connectorsRoot.innerHTML = "";
    (board.connectors || []).forEach(function (item) {
      var line = renderConnectorEl(item);
      if (line) el.connectorsRoot.appendChild(line);
    });
    renderConnectorDraft();
  }

  function cancelConnectorDraft(keepBranchChanges) {
    if (
      !keepBranchChanges &&
      connectorDraft &&
      connectorDraft.branchAtArrowEnd &&
      connectorDraft.branchSourceId
    ) {
      var source = findConnectorItem(connectorDraft.branchSourceId);
      if (source) {
        delete source.hideEndMarker;
        renderAllConnectors();
      }
    }
    connectorDraft = null;
    renderConnectorDraft();
  }

  function handleConnectorPointerDown(e) {
    if (floatShape !== "connector" || e.button !== 0) return false;
    if (e.target.closest(".wb-float-sidebar")) return false;
    if (e.target.closest(".wb-connector-popover")) return false;

    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();

    var world = screenToWorld(e.clientX, e.clientY);
    if (connectorPathStyle === "straight") {
      var nearConn = findConnectorNearWorld(world.x, world.y);
      if (nearConn) {
        var branchHit = findConnectorBranchHit(nearConn, world.x, world.y);
        if (branchHit) {
          startConnectorBranchDraft(branchHit);
          return true;
        }
      }
    }

    var lineHit = e.target.closest && e.target.closest(".wb-connector-group");
    if (lineHit && lineHit.getAttribute("data-id")) {
      selectConnector(lineHit.getAttribute("data-id"));
      return true;
    }

    var snap = snapToObjectEdge(world.x, world.y, null);
    var fromRef = snap ? connectorRefFromSnap(snap) : connectorRefFromPoint(world.x, world.y);
    var fromX = snap ? snap.x : world.x;
    var fromY = snap ? snap.y : world.y;

    connectorDraft = {
      active: true,
      from: fromRef,
      fromX: fromX,
      fromY: fromY,
      toX: fromX,
      toY: fromY,
      toSnap: null,
      points: [{ x: fromX, y: fromY }],
    };
    deselectConnector();
    renderConnectorDraft();
    return true;
  }

  function handleConnectorPointerMove(e) {
    if (!connectorDraft || !connectorDraft.active) return;
    var world = screenToWorld(e.clientX, e.clientY);
    connectorDraft.toX = world.x;
    connectorDraft.toY = world.y;
    connectorDraft.toSnap = snapToObjectEdge(world.x, world.y, connectorDraft.from);
    if (connectorPathStyle === "pencil") {
      var pts = connectorDraft.points || [];
      var last = pts[pts.length - 1];
      var minDist = connectorPencilPointDist();
      if (!last || Math.hypot(world.x - last.x, world.y - last.y) >= minDist) {
        pts.push({ x: world.x, y: world.y });
      }
      connectorDraft.points = pts;
    }
    renderConnectorDraft();
  }

  function handleConnectorPointerUp() {
    if (!connectorDraft || !connectorDraft.active) return;
    var draft = connectorDraft;
    var toRef = draft.toSnap
      ? connectorRefFromSnap(draft.toSnap)
      : connectorRefFromPoint(draft.toX, draft.toY);
    var placed = false;
    if (!connectorEndpointsEqual(draft.from, toRef)) {
      if (connectorPathStyle === "pencil") {
        var endX = draft.toSnap ? draft.toSnap.x : draft.toX;
        var endY = draft.toSnap ? draft.toSnap.y : draft.toY;
        var points = (draft.points || []).map(function (pt) {
          return { x: pt.x, y: pt.y };
        });
        if (!points.length) {
          points.push({ x: draft.fromX, y: draft.fromY });
        }
        var tail = points[points.length - 1];
        if (Math.hypot(endX - tail.x, endY - tail.y) >= connectorPencilPointDist()) {
          points.push({ x: endX, y: endY });
        }
        placed = placeConnector(draft.from, toRef, connectorKind, "pencil", points);
        if (placed) activatePanAfterFloatUse();
      } else {
        placed = placeConnector(draft.from, toRef, connectorKind, connectorPathStyle, null, {
          hideStartMarker: !!draft.branchFromLine,
        });
      }
    }
    cancelConnectorDraft(placed && !!draft.branchAtArrowEnd);
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function teamDisplayName(fallback) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName) {
      return window.StarlingUserTeams.displayGroupName(team, fallback);
    }
    return (team && (team.groupName || team.name)) || fallback || "Team";
  }

  function findTextItem(id) {
    return (board.texts || []).find(function (t) {
      return t.id === id;
    });
  }

  function generateTextId() {
    return "txt-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function generateContractId() {
    return "ctr-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findContractItem(id) {
    return (board.contracts || []).find(function (c) {
      return c.id === id;
    });
  }

  function contractMarkerBounds(item) {
    var typeId = item && item.typeId;
    if (typeId === TEAM_VAULT_TYPE.id) {
      return { w: TEAM_VAULT_MARKER_W, h: TEAM_VAULT_MARKER_H };
    }
    return { w: CONTRACT_MARKER_W, h: CONTRACT_MARKER_H };
  }

  function beginContractMarkerDrag(e, item) {
    var linkedStaffTile = getLinkedStaffTileForContract(item);
    contractDrag = {
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
      moved: false,
      linkedStaffTileId: linkedStaffTile ? linkedStaffTile.id : null,
      linkedStaffOrigX: linkedStaffTile ? linkedStaffTile.x : null,
      linkedStaffOrigY: linkedStaffTile ? linkedStaffTile.y : null,
    };
  }

  function normalizeContractItem(item) {
    var bounds = contractMarkerBounds(item);
    var changed = item.width !== bounds.w || item.height !== bounds.h;
    item.width = bounds.w;
    item.height = bounds.h;
    return changed;
  }

  function contractMarkerIconSize(typeId) {
    if (typeId === TEAM_VAULT_TYPE.id) return TEAM_VAULT_MARKER_ICON;
    return CONTRACT_MARKER_ICON;
  }

  function contractMarkerLabelSize(typeId) {
    if (typeId === TEAM_VAULT_TYPE.id) return TEAM_VAULT_MARKER_LABEL;
    return 7;
  }

  function applyContractMarkerStyles(markerEl, item) {
    normalizeContractItem(item);
    var bounds = contractMarkerBounds(item);
    markerEl.style.left = item.x + "px";
    markerEl.style.top = item.y + "px";
    markerEl.style.width = bounds.w + "px";
    markerEl.style.height = bounds.h + "px";
    var shellEl = markerEl.querySelector(".wb-contract-shell");
    if (shellEl && item.typeId !== TEAM_VAULT_TYPE.id) {
      applyObjectMoveBarScale(
        shellEl,
        Math.max(
          0.22,
          Math.min(
            1,
            (item.width || bounds.w) / CONTRACT_MARKER_W,
            (item.height || bounds.h) / CONTRACT_MARKER_H
          )
        )
      );
    }
    var iconImg = markerEl.querySelector(".wb-contract-link-icon img");
    if (iconImg) {
      var iconSize = contractMarkerIconSize(item.typeId || CONTRACT_TYPES[0].id);
      iconImg.width = iconSize;
      iconImg.height = iconSize;
    }
    var labelEl = markerEl.querySelector(".wb-contract-link-label");
    if (labelEl) {
      labelEl.textContent = getContractTypeLabel(item.typeId || CONTRACT_TYPES[0].id);
      labelEl.style.fontSize =
        contractMarkerLabelSize(item.typeId || CONTRACT_TYPES[0].id) + "px";
    }
    if (item.typeId === TEAM_VAULT_TYPE.id) {
      var open = isVaultOpen(item);
      markerEl.classList.toggle("is-vault-open", open);
      var vaultImg = markerEl.querySelector(".wb-contract-team-vault-icon");
      if (vaultImg) {
        var nextSrc = open ? TEAM_VAULT_OPEN_ICON_SRC : TEAM_VAULT_ICON_SRC;
        if (vaultImg.getAttribute("src") !== nextSrc) {
          vaultImg.setAttribute("src", nextSrc);
        }
      }
      var linkEl = markerEl.querySelector(".wb-contract-link");
      if (linkEl) {
        linkEl.title =
          getContractTypeLabel(item.typeId) +
          (open ? " — Open, unlocked by an approved vote" : " — Secured, not yet accessible");
      }
    }
    if (isBurnContract(item)) {
      var burnState =
        window.StarlingBurnContractModal && window.StarlingBurnContractModal.markerState
          ? window.StarlingBurnContractModal.markerState(item)
          : "holding";
      markerEl.classList.toggle("is-burning", burnState === "burning");
      markerEl.classList.toggle("is-cleared", burnState === "cleared");
      var burnLink = markerEl.querySelector(".wb-contract-link");
      if (burnLink) {
        burnLink.title =
          burnState === "burning"
            ? "Covenant — majority voted no; a stake was destroyed"
            : burnState === "cleared"
              ? "Covenant — stakes returned after yes votes"
              : "Covenant — stake cash and medallions; majority no burns them";
      }
    }
  }

  function selectContractMarker(id) {
    selectedContractId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    document.querySelectorAll(".wb-contract-marker").forEach(function (marker) {
      marker.classList.toggle("is-selected", marker.getAttribute("data-id") === id);
    });
  }

  function deselectContractMarker() {
    selectedContractId = null;
    document.querySelectorAll(".wb-contract-marker").forEach(function (marker) {
      marker.classList.remove("is-selected");
    });
  }

  function bindContractMarker(markerEl, item) {
    var link = markerEl.querySelector(".wb-contract-link");
    if (!link) return;
    var isTeamVault = item.typeId === TEAM_VAULT_TYPE.id;
    var isBurn = isBurnContract(item);

    function onMarkerPointerDown(e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      if (isTeamVault) e.preventDefault();
      selectContractMarker(item.id);
      if (isTeamVault) beginContractMarkerDrag(e, item);
    }

    markerEl.addEventListener("mousedown", onMarkerPointerDown);
    link.addEventListener("mousedown", onMarkerPointerDown);

    link.addEventListener("click", function (e) {
      if (suppressContractLinkClick) {
        e.preventDefault();
        return;
      }
      if (isTeamVault) {
        e.preventDefault();
        openTeamVaultContract(item.id);
        return;
      }
      if (isBurn) {
        e.preventDefault();
        openBurnContract(item.id);
        return;
      }
      e.preventDefault();
      openContractDocument(item.id);
    });

    if (!isTeamVault) {
      bindObjectMoveBar(markerEl, item, {
        select: selectContractMarker,
        startDrag: function (e) {
          beginContractMarkerDrag(e, item);
        },
      });
    }
  }

  function createContractMarkerEl(item) {
    var typeId = item.typeId || CONTRACT_TYPES[0].id;
    var href = item.href || "#";
    var label = getContractTypeLabel(typeId);
    var markerEl = document.createElement("div");
    markerEl.className = "wb-contract-marker";
    if (typeId === TEAM_VAULT_TYPE.id) {
      markerEl.classList.add("wb-contract-marker--team-vault");
    }
    markerEl.setAttribute("data-id", item.id);
    var linkTitle =
      typeId === TEAM_VAULT_TYPE.id
        ? label + " — Secured, not yet accessible"
        : isBurnContractType(typeId)
          ? label + " — stake cash and medallions; majority no burns them"
          : label;
    markerEl.innerHTML =
      '<div class="wb-contract-shell">' +
      (typeId === TEAM_VAULT_TYPE.id ? "" : objectMoveBarHtml()) +
      '<a href="' +
      href +
      '" class="wb-contract-link" title="' +
      linkTitle.replace(/"/g, "&quot;") +
      '">' +
      '<span class="wb-contract-link-icon">' +
      contractTypeIconHtml(typeId, contractMarkerIconSize(typeId)) +
      "</span>" +
      '<span class="wb-contract-link-label"></span>' +
      (typeId === TEAM_VAULT_TYPE.id
        ? '<span class="wb-contract-vault-safety-light" aria-hidden="true"></span>'
        : "") +
      "</a>" +
      "</div>";
    applyContractMarkerStyles(markerEl, item);
    bindContractMarker(markerEl, item);
    return markerEl;
  }

  function removeContractMarkerEl(id) {
    if (!el.contractsLayer) return;
    var node = el.contractsLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function generateFolderId() {
    return "fld-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findFolderItem(id) {
    return (board.folders || []).find(function (f) {
      return f.id === id;
    });
  }

  function uniqueFolderName() {
    var folders = board.folders || [];
    var base = "New folder";
    var names = folders.map(function (f) {
      return (f.name || "").toLowerCase();
    });
    if (names.indexOf(base.toLowerCase()) === -1) return base;
    var n = 2;
    while (names.indexOf((base + " (" + n + ")").toLowerCase()) !== -1) n++;
    return base + " (" + n + ")";
  }

  function folderMarkerIconWidth(item) {
    var w = item.width || FOLDER_MARKER_W;
    return Math.max(32, Math.round(w * 0.636));
  }

  function folderMarkerIconHeight(item) {
    var h = item.height || FOLDER_MARKER_H;
    return Math.max(24, Math.round(h * 0.458));
  }

  function folderMarkerLabelSize(item) {
    var h = item.height || FOLDER_MARKER_H;
    return Math.max(9, Math.round(h * 0.125));
  }

  function folderMarkerIconHtml(item) {
    var gid = "wb-folder-grad-" + String(item.id || "new").replace(/[^a-zA-Z0-9_-]/g, "");
    return (
      '<span class="wb-folder-icon" aria-hidden="true">' +
      '<svg class="wb-folder-icon-svg" viewBox="0 0 56 52" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      "<defs>" +
      '<linearGradient id="' +
      gid +
      '-tab" x1="24" y1="6" x2="24" y2="18" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#FFE566"/>' +
      '<stop offset="1" stop-color="#F5A623"/>' +
      "</linearGradient>" +
      '<linearGradient id="' +
      gid +
      '-back" x1="28" y1="14" x2="28" y2="48" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#FFD84D"/>' +
      '<stop offset="0.45" stop-color="#FBBF24"/>' +
      '<stop offset="1" stop-color="#E8940A"/>' +
      "</linearGradient>" +
      '<linearGradient id="' +
      gid +
      '-front" x1="28" y1="26" x2="28" y2="50" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#FFCF40"/>' +
      '<stop offset="0.55" stop-color="#F59E0B"/>' +
      '<stop offset="1" stop-color="#D97706"/>' +
      "</linearGradient>" +
      "</defs>" +
      '<ellipse cx="28" cy="49.5" rx="18" ry="2.4" fill="#000" fill-opacity="0.18"/>' +
      '<path d="M6 18V11.2C6 8.9 7.8 7.2 10 7.2H18.6L22.6 11.2H40.4C42.7 11.2 44.5 13 44.5 15.3V18H6Z" fill="url(#' +
      gid +
      '-tab)"/>' +
      '<path d="M5 18H45.5V43.2C45.5 45.5 43.7 47.2 41.5 47.2H8.5C6.3 47.2 4.5 45.5 4.5 43.2V18H5Z" fill="url(#' +
      gid +
      '-back)"/>' +
      '<path d="M6.5 18.4H44" stroke="#B45309" stroke-opacity="0.28" stroke-width="0.65" stroke-linecap="round"/>' +
      '<rect x="8.5" y="14.2" width="37.5" height="5.8" rx="1" fill="#FFFFFF"/>' +
      '<rect x="9.5" y="16.5" width="35.5" height="5" rx="0.85" fill="#FAFAFA"/>' +
      '<rect x="10.5" y="18.5" width="33.5" height="4.4" rx="0.75" fill="#EDEDED"/>' +
      '<path d="M7 28.2H36.5C43.5 28.2 49.5 31.4 49.5 37.2V44.2C49.5 46.5 47.7 48.2 45.5 48.2H8.5C6.3 48.2 4.5 46.5 4.5 44.2V31.8C4.5 29.6 5.8 28.2 7 28.2Z" fill="url(#' +
      gid +
      '-front)"/>' +
      '<path d="M8.2 8.4H17.2" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="0.85" stroke-linecap="round"/>' +
      '<path d="M8.5 29H35.5" stroke="#FFFFFF" stroke-opacity="0.42" stroke-width="0.9" stroke-linecap="round"/>' +
      '<path d="M49 37.5V44" stroke="#92400E" stroke-opacity="0.18" stroke-width="0.55" stroke-linecap="round"/>' +
      "</svg></span>"
    );
  }

  function applyFolderMarkerStyles(markerEl, item) {
    var width = item.width || FOLDER_MARKER_W;
    var height = item.height || FOLDER_MARKER_H;
    markerEl.style.left = item.x + "px";
    markerEl.style.top = item.y + "px";
    markerEl.style.width = width + "px";
    markerEl.style.height = height + "px";
    var iconEl = markerEl.querySelector(".wb-folder-icon");
    if (iconEl) {
      iconEl.style.width = folderMarkerIconWidth(item) + "px";
      iconEl.style.height = folderMarkerIconHeight(item) + "px";
    }
    var nameEl = markerEl.querySelector(".wb-folder-name");
    if (nameEl) {
      nameEl.textContent = item.name || "New folder";
      nameEl.style.fontSize = folderMarkerLabelSize(item) + "px";
    }
    var bodyEl = markerEl.querySelector(".wb-folder-body");
    if (bodyEl) bodyEl.setAttribute("aria-label", item.name || "New folder");
  }

  function createFolderMarkerEl(item) {
    var markerEl = document.createElement("div");
    markerEl.className = "wb-folder-marker";
    markerEl.setAttribute("data-id", item.id);
    markerEl.innerHTML =
      '<div class="wb-folder-shell">' +
      objectMoveBarHtml() +
      '<button type="button" class="wb-folder-body" aria-label="' +
      escapeHtml(item.name || "New folder") +
      '">' +
      folderMarkerIconHtml(item) +
      '<span class="wb-folder-name">' +
      escapeHtml(item.name || "New folder") +
      "</span>" +
      "</button>" +
      "</div>" +
      resizeHandlesHtml("wb-folder");
    applyFolderMarkerStyles(markerEl, item);
    bindFolderMarker(markerEl, item);
    return markerEl;
  }

  function bindFolderMarker(markerEl, item) {
    var bodyEl = markerEl.querySelector(".wb-folder-body");
    if (!bodyEl) return;

    markerEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      selectFolderMarker(item.id);
    });

    bodyEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-folder-handle")) return;
      e.stopPropagation();
      selectFolderMarker(item.id);
    });

    bindObjectMoveBar(markerEl, item, {
      select: selectFolderMarker,
      startDrag: function (e) {
        folderDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
        };
      },
    });

    markerEl.querySelectorAll(".wb-folder-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectFolderMarker(item.id);
        folderResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || FOLDER_MARKER_W,
          origH: item.height || FOLDER_MARKER_H,
        };
      });
    });
  }

  function selectFolderMarker(id) {
    selectedFolderId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectDocumentMarker();
    document.querySelectorAll(".wb-folder-marker").forEach(function (marker) {
      marker.classList.toggle("is-selected", marker.getAttribute("data-id") === id);
    });
  }

  function deselectFolderMarker() {
    selectedFolderId = null;
    document.querySelectorAll(".wb-folder-marker").forEach(function (marker) {
      marker.classList.remove("is-selected");
    });
  }

  function removeFolderMarkerEl(id) {
    if (!el.foldersLayer) return;
    var node = el.foldersLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderFolderMarker(item) {
    if (!el.foldersLayer) return;
    removeFolderMarkerEl(item.id);
    el.foldersLayer.appendChild(createFolderMarkerEl(item));
  }

  function renderAllFolderMarkers() {
    if (!el.foldersLayer) return;
    el.foldersLayer.innerHTML = "";
    (board.folders || []).forEach(renderFolderMarker);
    if (selectedFolderId && findFolderItem(selectedFolderId)) {
      selectFolderMarker(selectedFolderId);
    } else {
      deselectFolderMarker();
    }
  }

  function placeFolderMarker(worldX, worldY) {
    var item = {
      id: generateFolderId(),
      name: uniqueFolderName(),
      x: worldX - FOLDER_MARKER_W / 2,
      y: worldY - FOLDER_MARKER_H / 2,
      width: FOLDER_MARKER_W,
      height: FOLDER_MARKER_H,
    };
    if (!board.folders) board.folders = [];
    board.folders.push(item);
    pushHistory("folder");
    renderFolderMarker(item);
    selectFolderMarker(item.id);
    scheduleSave();
    activatePanAfterFloatUse();
  }

  function deleteBoardFolder(id) {
    if (!board.folders) return;
    var idx = board.folders.findIndex(function (f) {
      return f.id === id;
    });
    if (idx < 0) return;
    board.folders.splice(idx, 1);
    if (selectedFolderId === id) deselectFolderMarker();
    removeFolderMarkerEl(id);
    scheduleSave();
  }

  function onFolderPointerMove(e) {
    if (folderDrag) {
      var item = findFolderItem(folderDrag.id);
      if (!item) return;
      var dx = (e.clientX - folderDrag.startX) / board.zoom;
      var dy = (e.clientY - folderDrag.startY) / board.zoom;
      if (!folderDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        folderDrag.moved = true;
      }
      item.x = folderDrag.origX + dx;
      item.y = folderDrag.origY + dy;
      var markerEl = el.foldersLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyFolderMarkerStyles(markerEl, item);
      scheduleSave();
      return;
    }

    if (folderResize) {
      var rItem = findFolderItem(folderResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - folderResize.startX) / board.zoom;
      var rdy = (e.clientY - folderResize.startY) / board.zoom;
      var x = folderResize.origX;
      var y = folderResize.origY;
      var w = folderResize.origW;
      var h = folderResize.origH;

      if (folderResize.corner.indexOf("e") >= 0) w = folderResize.origW + rdx;
      if (folderResize.corner.indexOf("w") >= 0) {
        w = folderResize.origW - rdx;
        x = folderResize.origX + rdx;
      }
      if (folderResize.corner.indexOf("s") >= 0) h = folderResize.origH + rdy;
      if (folderResize.corner.indexOf("n") >= 0) {
        h = folderResize.origH - rdy;
        y = folderResize.origY + rdy;
      }

      if (w < FOLDER_MIN_W) {
        if (folderResize.corner.indexOf("w") >= 0) x -= FOLDER_MIN_W - w;
        w = FOLDER_MIN_W;
      }
      if (h < FOLDER_MIN_H) {
        if (folderResize.corner.indexOf("n") >= 0) y -= FOLDER_MIN_H - h;
        h = FOLDER_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rMarker = el.foldersLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rMarker) applyFolderMarkerStyles(rMarker, rItem);
      scheduleSave();
    }
  }

  function endFolderInteraction() {
    folderDrag = null;
    folderResize = null;
  }

  function generateDocumentId() {
    return "doc-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findDocumentItem(id) {
    return (board.documents || []).find(function (d) {
      return d.id === id;
    });
  }

  function uniqueDocumentName() {
    var documents = board.documents || [];
    var base = "Document";
    var names = documents.map(function (d) {
      return (d.name || "").toLowerCase();
    });
    if (names.indexOf(base.toLowerCase()) === -1) return base;
    var n = 2;
    while (names.indexOf((base + " (" + n + ")").toLowerCase()) !== -1) n++;
    return base + " (" + n + ")";
  }

  function documentMarkerIconWidth(item) {
    var w = item.width || DOCUMENT_MARKER_W;
    var h = item.height || DOCUMENT_MARKER_H;
    var iconH = documentMarkerIconHeight(item);
    return Math.max(14, Math.min(Math.round(w * 0.55), Math.round(iconH * 0.85)));
  }

  function documentMarkerIconHeight(item) {
    var w = item.width || DOCUMENT_MARKER_W;
    var h = item.height || DOCUMENT_MARKER_H;
    var scale = documentMarkerScale(item);
    var moveApprox = 18 * Math.max(0.55, Math.min(1, scale));
    var labelPx = documentMarkerLabelSize(item);
    var bodyPad = Math.max(4, Math.round(10 * scale));
    var gap = Math.max(2, Math.round(6 * scale));
    var avail = h - moveApprox - bodyPad - gap - labelPx * 1.25 - 4;
    return Math.max(14, Math.min(Math.round(h * 0.45), Math.floor(avail)));
  }

  function documentMarkerScale(item) {
    var w = item.width || DOCUMENT_MARKER_W;
    var h = item.height || DOCUMENT_MARKER_H;
    return Math.max(0.4, Math.min(1.4, Math.min(w / DOCUMENT_MARKER_W, h / DOCUMENT_MARKER_H)));
  }

  function documentMarkerLabelSize(item) {
    var w = item.width || DOCUMENT_MARKER_W;
    var scale = documentMarkerScale(item);
    var byScale = Math.round(11 * scale);
    var byWidth = Math.floor(w * 0.135);
    return Math.max(6, Math.min(15, byScale, byWidth));
  }

  function documentMarkerIconHtml(item) {
    var gid = "wb-doc-grad-" + String(item.id || "new").replace(/[^a-zA-Z0-9_-]/g, "");
    return (
      '<span class="wb-document-icon" aria-hidden="true">' +
      '<svg class="wb-document-icon-svg" viewBox="0 0 48 58" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      "<defs>" +
      '<linearGradient id="' +
      gid +
      '-page" x1="24" y1="2" x2="24" y2="56" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#FFFFFF"/>' +
      '<stop offset="1" stop-color="#F1F5F9"/>' +
      "</linearGradient>" +
      '<linearGradient id="' +
      gid +
      '-fold" x1="34" y1="2" x2="46" y2="14" gradientUnits="userSpaceOnUse">' +
      '<stop stop-color="#BFDBFE"/>' +
      '<stop offset="1" stop-color="#60A5FA"/>' +
      "</linearGradient>" +
      "</defs>" +
      '<path d="M8 4H30L42 16V52C42 53.1046 41.1046 54 40 54H8C6.89543 54 6 53.1046 6 52V6C6 4.89543 6.89543 4 8 4Z" fill="url(#' +
      gid +
      '-page)" stroke="#334155" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M30 4V14C30 15.1046 30.8954 16 32 16H42" fill="url(#' +
      gid +
      '-fold)" stroke="#334155" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M14 24H34" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M14 31H34" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>' +
      '<path d="M14 38H28" stroke="#64748B" stroke-width="1.6" stroke-linecap="round"/>' +
      "</svg></span>"
    );
  }

  function applyDocumentMarkerStyles(markerEl, item) {
    var width = item.width || DOCUMENT_MARKER_W;
    var height = item.height || DOCUMENT_MARKER_H;
    var scale = documentMarkerScale(item);
    var moveScale = Math.max(0.55, Math.min(1, scale));
    var labelPx = documentMarkerLabelSize(item);
    markerEl.style.left = item.x + "px";
    markerEl.style.top = item.y + "px";
    markerEl.style.width = width + "px";
    markerEl.style.height = height + "px";

    var shellEl = markerEl.querySelector(".wb-document-shell");
    if (shellEl) {
      shellEl.style.setProperty("--wb-object-move-scale", String(moveScale));
    }

    var bodyEl = markerEl.querySelector(".wb-document-body");
    if (bodyEl) {
      bodyEl.setAttribute("aria-label", item.name || "Document");
      bodyEl.style.gap = Math.max(2, Math.round(6 * scale)) + "px";
      bodyEl.style.padding =
        Math.max(2, Math.round(5 * scale)) +
        "px " +
        Math.max(2, Math.round(4 * scale)) +
        "px " +
        Math.max(3, Math.round(7 * scale)) +
        "px";
    }

    var iconEl = markerEl.querySelector(".wb-document-icon");
    if (iconEl) {
      iconEl.style.width = documentMarkerIconWidth(item) + "px";
      iconEl.style.height = documentMarkerIconHeight(item) + "px";
    }
    var nameEl = markerEl.querySelector(".wb-document-name");
    if (nameEl) {
      nameEl.textContent = item.name || "Document";
      nameEl.style.fontSize = labelPx + "px";
      nameEl.style.lineHeight = "1.15";
    }
  }

  function createDocumentMarkerEl(item) {
    var markerEl = document.createElement("div");
    markerEl.className = "wb-document-marker";
    markerEl.setAttribute("data-id", item.id);
    markerEl.innerHTML =
      '<div class="wb-document-shell">' +
      objectMoveBarHtml() +
      '<button type="button" class="wb-document-body" aria-label="' +
      escapeHtml(item.name || "Document") +
      '">' +
      documentMarkerIconHtml(item) +
      '<span class="wb-document-name">' +
      escapeHtml(item.name || "Document") +
      "</span>" +
      "</button>" +
      "</div>" +
      resizeHandlesHtml("wb-document");
    applyDocumentMarkerStyles(markerEl, item);
    bindDocumentMarker(markerEl, item);
    return markerEl;
  }

  function bindDocumentMarker(markerEl, item) {
    var bodyEl = markerEl.querySelector(".wb-document-body");
    if (!bodyEl) return;

    markerEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      selectDocumentMarker(item.id);
    });

    bodyEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-document-handle")) return;
      e.stopPropagation();
      selectDocumentMarker(item.id);
    });

    bodyEl.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (suppressDocumentBodyClick) return;
      openBoardDocument(item.id);
    });

    bindObjectMoveBar(markerEl, item, {
      select: selectDocumentMarker,
      startDrag: function (e) {
        documentDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
        };
      },
    });

    markerEl.querySelectorAll(".wb-document-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectDocumentMarker(item.id);
        documentResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || DOCUMENT_MARKER_W,
          origH: item.height || DOCUMENT_MARKER_H,
        };
      });
    });
  }

  function selectDocumentMarker(id) {
    selectedDocumentId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    document.querySelectorAll(".wb-document-marker").forEach(function (marker) {
      marker.classList.toggle("is-selected", marker.getAttribute("data-id") === id);
    });
  }

  function deselectDocumentMarker() {
    selectedDocumentId = null;
    document.querySelectorAll(".wb-document-marker").forEach(function (marker) {
      marker.classList.remove("is-selected");
    });
  }

  function removeDocumentMarkerEl(id) {
    if (!el.documentsLayer) return;
    var node = el.documentsLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderDocumentMarker(item) {
    if (!el.documentsLayer) return;
    removeDocumentMarkerEl(item.id);
    el.documentsLayer.appendChild(createDocumentMarkerEl(item));
  }

  function renderAllDocumentMarkers() {
    if (!el.documentsLayer) return;
    el.documentsLayer.innerHTML = "";
    (board.documents || []).forEach(renderDocumentMarker);
    if (selectedDocumentId && findDocumentItem(selectedDocumentId)) {
      selectDocumentMarker(selectedDocumentId);
    } else {
      deselectDocumentMarker();
    }
  }

  function placeDocumentMarker(worldX, worldY) {
    var item = {
      id: generateDocumentId(),
      name: uniqueDocumentName(),
      body: "",
      x: worldX - DOCUMENT_MARKER_W / 2,
      y: worldY - DOCUMENT_MARKER_H / 2,
      width: DOCUMENT_MARKER_W,
      height: DOCUMENT_MARKER_H,
    };
    if (!board.documents) board.documents = [];
    board.documents.push(item);
    pushHistory("document");
    renderDocumentMarker(item);
    selectDocumentMarker(item.id);
    scheduleSave();
    activatePanAfterFloatUse();
  }

  function deleteBoardDocument(id) {
    if (!board.documents) return;
    var idx = board.documents.findIndex(function (d) {
      return d.id === id;
    });
    if (idx < 0) return;
    board.documents.splice(idx, 1);
    if (selectedDocumentId === id) deselectDocumentMarker();
    removeDocumentMarkerEl(id);
    removeConnectorsLinkedToObject("document", id);
    scheduleSave();
  }

  function onDocumentPointerMove(e) {
    if (documentDrag) {
      var item = findDocumentItem(documentDrag.id);
      if (!item) return;
      var dx = (e.clientX - documentDrag.startX) / board.zoom;
      var dy = (e.clientY - documentDrag.startY) / board.zoom;
      if (!documentDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        documentDrag.moved = true;
      }
      item.x = documentDrag.origX + dx;
      item.y = documentDrag.origY + dy;
      var markerEl = el.documentsLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyDocumentMarkerStyles(markerEl, item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (documentResize) {
      var rItem = findDocumentItem(documentResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - documentResize.startX) / board.zoom;
      var rdy = (e.clientY - documentResize.startY) / board.zoom;
      var x = documentResize.origX;
      var y = documentResize.origY;
      var w = documentResize.origW;
      var h = documentResize.origH;

      if (documentResize.corner.indexOf("e") >= 0) w = documentResize.origW + rdx;
      if (documentResize.corner.indexOf("w") >= 0) {
        w = documentResize.origW - rdx;
        x = documentResize.origX + rdx;
      }
      if (documentResize.corner.indexOf("s") >= 0) h = documentResize.origH + rdy;
      if (documentResize.corner.indexOf("n") >= 0) {
        h = documentResize.origH - rdy;
        y = documentResize.origY + rdy;
      }

      if (w < DOCUMENT_MIN_W) {
        if (documentResize.corner.indexOf("w") >= 0) x -= DOCUMENT_MIN_W - w;
        w = DOCUMENT_MIN_W;
      }
      if (h < DOCUMENT_MIN_H) {
        if (documentResize.corner.indexOf("n") >= 0) y -= DOCUMENT_MIN_H - h;
        h = DOCUMENT_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rMarker = el.documentsLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rMarker) applyDocumentMarkerStyles(rMarker, rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endDocumentInteraction() {
    if (documentDrag && documentDrag.moved) {
      suppressDocumentBodyClick = true;
      window.setTimeout(function () {
        suppressDocumentBodyClick = false;
      }, 0);
    }
    documentDrag = null;
    documentResize = null;
  }

  function boardDocumentUrl(docId) {
    if (!team || !priority || !docId) return "board-document.html";
    return (
      "board-document.html?id=" +
      encodeURIComponent(team.id) +
      "&priority=" +
      encodeURIComponent(priority.id) +
      "&doc=" +
      encodeURIComponent(docId)
    );
  }

  function openBoardDocument(docId) {
    if (!findDocumentItem(docId)) return;
    persistBoardNow();
    window.location.href = boardDocumentUrl(docId);
  }

  function handleNewFolderFromMenu() {
    var pos = pendingFolderPos;
    closeContextMenu();
    if (!pos) return;
    placeFolderMarker(pos.x, pos.y);
  }

  function isBoardOpenSpace(event) {
    if (!el.viewport || !el.viewport.contains(event.target)) return false;
    if (event.target.closest(".wb-float-sidebar")) return false;
    if (event.target.closest(".wb-connector-popover")) return false;
    if (event.target.closest(".wb-contract-popover")) return false;
    if (event.target.closest(".wb-burn-setup-popover")) return false;
    if (event.target.closest(".wb-consensus-popover")) return false;
    if (event.target.closest(".wb-poll-popover")) return false;
    if (event.target.closest(".wb-hire-popover")) return false;
    if (event.target.closest(".wb-staff-roster-popover")) return false;
    if (event.target.closest(".wb-meeting-popover")) return false;
    if (event.target.closest(".wb-context-menu")) return false;
    if (findBoardContextTarget(event)) return false;
    return true;
  }

  function deselectAllBoardObjects() {
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
  }

  function handleBoardOpenSpaceClick(event) {
    if (event.button !== 0 || spaceHeld) return false;
    if (!isBoardOpenSpace(event)) return false;
    if (canDraw()) return false;
    if (tool === "text") return false;
    deselectAllBoardObjects();
    closeAllMeetingDetails();
    closeContextMenu();
    if (!isPanMode()) setTool("pan");
    return false;
  }

  function tryPlaceTextBox(event) {
    if (event.button !== 0 || tool !== "text" || spaceHeld) return false;
    if (!isBoardOpenSpace(event)) return false;
    var world = screenToWorld(event.clientX, event.clientY);
    deselectAllBoardObjects();
    closeAllMeetingDetails();
    closeContextMenu();
    placeTextBox(world.x, world.y);
    return true;
  }

  function applyFolderName(folder, name) {
    if (!folder) return;
    var next = (name || "").trim();
    if (!next) return;
    folder.name = next;
    var markerEl =
      el.foldersLayer && el.foldersLayer.querySelector('[data-id="' + folder.id + '"]');
    if (markerEl) {
      applyFolderMarkerStyles(markerEl, folder);
      markerEl.setAttribute("aria-label", next);
    }
    scheduleSave();
  }

  function applyDocumentName(doc, name) {
    if (!doc) return;
    var next = (name || "").trim();
    if (!next) return;
    doc.name = next;
    var markerEl =
      el.documentsLayer && el.documentsLayer.querySelector('[data-id="' + doc.id + '"]');
    if (markerEl) {
      applyDocumentMarkerStyles(markerEl, doc);
      var bodyEl = markerEl.querySelector(".wb-document-body");
      if (bodyEl) bodyEl.setAttribute("aria-label", next);
    }
    scheduleSave();
  }

  function openFolderRenameDialog(folderId) {
    openBoardRenameDialog("folder", folderId);
  }

  function openBoardRenameDialog(type, id) {
    var item =
      type === "document" ? findDocumentItem(id) : findFolderItem(id);
    if (!item || !el.folderRenameDialog) return;
    pendingRenameType = type === "document" ? "document" : "folder";
    pendingRenameFolderId = id;
    closeContextMenu();
    var isDocument = pendingRenameType === "document";
    if (el.folderRenameTitle) {
      el.folderRenameTitle.textContent = isDocument ? "Rename document" : "Rename folder";
    }
    if (el.folderRenameLabel) {
      el.folderRenameLabel.textContent = isDocument ? "Document name" : "Folder name";
    }
    if (el.folderRenameInput) {
      el.folderRenameInput.value =
        item.name || (isDocument ? "Document" : "New folder");
    }
    if (typeof el.folderRenameDialog.showModal !== "function") return;
    el.folderRenameDialog.showModal();
    window.setTimeout(function () {
      if (!el.folderRenameInput) return;
      el.folderRenameInput.focus();
      el.folderRenameInput.select();
    }, 0);
  }

  function closeFolderRenameDialog() {
    pendingRenameFolderId = null;
    pendingRenameType = "folder";
    if (el.folderRenameDialog && el.folderRenameDialog.open) {
      el.folderRenameDialog.close();
    }
  }

  function submitFolderRename() {
    if (!pendingRenameFolderId) return;
    var type = pendingRenameType;
    var id = pendingRenameFolderId;
    var name = el.folderRenameInput ? el.folderRenameInput.value : "";
    pendingRenameFolderId = null;
    pendingRenameType = "folder";
    closeFolderRenameDialog();
    if (type === "document") {
      applyDocumentName(findDocumentItem(id), name);
    } else {
      applyFolderName(findFolderItem(id), name);
    }
  }

  function bindFolderRenameDialog() {
    if (el.folderRenameCancel) {
      el.folderRenameCancel.addEventListener("click", function () {
        closeFolderRenameDialog();
      });
    }
    if (el.folderRenameForm) {
      el.folderRenameForm.addEventListener("submit", function (event) {
        event.preventDefault();
        submitFolderRename();
      });
    }
    if (el.folderRenameDialog) {
      el.folderRenameDialog.addEventListener("cancel", function () {
        pendingRenameFolderId = null;
        pendingRenameType = "folder";
      });
    }
  }

  var CONTRACT_ARBITRATION_CATEGORIES = {
    escrow: ["business", "consumer"],
    "time-vault": ["business"],
    "conditional-vault": ["business", "labor"],
    "inheritance-tod": ["business", "other"],
    "staged-release": ["business"],
    vesting: ["business", "labor"],
    multisig: ["business", "labor"],
    "proof-gated": ["business", "software"],
  };

  function getArbitrationTeamsData() {
    return window.StarlingArbitrationTeams || null;
  }

  function getContractArbitrationCategories(typeId) {
    return (
      CONTRACT_ARBITRATION_CATEGORIES[typeId] ||
      CONTRACT_ARBITRATION_CATEGORIES.escrow ||
      ["business"]
    );
  }

  function hashSeedString(seed) {
    var hash = 0;
    for (var i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  function pickTeamFromPool(pool, seed) {
    if (!pool.length) return null;
    var idx = hashSeedString(seed) % pool.length;
    return pool[idx];
  }

  function getArbitrationAutoLevel() {
    if (!el.contractDocArbSlider) return 0;
    return Math.max(0, Math.min(100, parseInt(el.contractDocArbSlider.value, 10) || 0));
  }

  function isArbitrationAutoMode() {
    return getArbitrationAutoLevel() > 0;
  }

  function resolveArbitrationByExpertise(typeId, contractId) {
    var arbData = getArbitrationTeamsData();
    if (!arbData || !arbData.teams || !arbData.teams.length) {
      return { teamId: null, method: null, team: null, categories: [] };
    }

    var categories = getContractArbitrationCategories(typeId);
    var candidates = arbData.teams.filter(function (team) {
      return categories.some(function (categoryId) {
        return arbData.teamHasCategory(team, categoryId);
      });
    });
    if (!candidates.length) {
      candidates = arbData.teams.slice();
    }

    var seed =
      String(contractId || "contract") + "|expertise|" + categories.slice().sort().join(",");
    var picked = pickTeamFromPool(candidates, seed);
    return {
      teamId: picked ? picked.id : null,
      method: "auto-expertise",
      team: picked || null,
      categories: categories,
    };
  }

  function getSelectedArbitrationTeamIds(partyKey) {
    var container =
      partyKey === "b" ? el.contractDocArbPartyB : el.contractDocArbPartyA;
    if (!container) return [];
    return Array.prototype.slice
      .call(container.querySelectorAll(".wb-contract-doc-arb-checkbox:checked"))
      .map(function (input) {
        return input.value;
      });
  }

  function resolveArbitrationTeam(partyAIds, partyBIds, contractId) {
    var arbData = getArbitrationTeamsData();
    if (!arbData || !arbData.teams || !arbData.teams.length) {
      return { teamId: null, method: null, team: null };
    }

    var setB = {};
    partyBIds.forEach(function (id) {
      setB[id] = true;
    });
    var shared = partyAIds.filter(function (id) {
      return setB[id];
    });

    if (shared.length) {
      var best = null;
      shared.forEach(function (id) {
        var team = arbData.getById(id);
        if (!team) return;
        if (
          !best ||
          team.rating > best.rating ||
          (team.rating === best.rating && team.rank < best.rank)
        ) {
          best = team;
        }
      });
      if (best) {
        return { teamId: best.id, method: "mutual", team: best };
      }
    }

    var union = [];
    var seen = {};
    partyAIds.concat(partyBIds).forEach(function (id) {
      if (!seen[id]) {
        seen[id] = true;
        union.push(id);
      }
    });
    var pool = union.length
      ? union
      : arbData.teams.map(function (team) {
          return team.id;
        });

    var seed =
      String(contractId || "contract") +
      "|" +
      partyAIds.slice().sort().join(",") +
      "|" +
      partyBIds.slice().sort().join(",");
    var picked = pickTeamFromPool(
      pool.map(function (id) {
        return arbData.getById(id);
      }).filter(Boolean),
      seed
    );
    return {
      teamId: picked ? picked.id : null,
      method: "random",
      team: picked || null,
    };
  }

  function renderArbitrationTeamOptions(container, partyKey, selectedIds) {
    var arbData = getArbitrationTeamsData();
    if (!container || !arbData) return;
    var selected = {};
    (selectedIds || []).forEach(function (id) {
      selected[id] = true;
    });

    container.innerHTML = arbData.teams
      .map(function (team) {
        var checked = selected[team.id] ? " checked" : "";
        return (
          '<label class="wb-contract-doc-arb-option">' +
          '<input type="checkbox" class="wb-contract-doc-arb-checkbox" data-party="' +
          partyKey +
          '" value="' +
          escapeHtml(team.id) +
          '"' +
          checked +
          " />" +
          '<span class="wb-contract-doc-arb-option-name">' +
          escapeHtml(team.name) +
          "</span>" +
          '<span class="wb-contract-doc-arb-option-rating">' +
          team.rating.toFixed(1) +
          " ★</span>" +
          "</label>"
        );
      })
      .join("");
  }

  function formatArbitrationCategoryLabels(categoryIds) {
    var arbData = getArbitrationTeamsData();
    if (!arbData) return "";
    return categoryIds
      .map(function (id) {
        return arbData.getCategoryLabel(id);
      })
      .join(", ");
  }

  function syncArbitrationModeUI(contract, typeId) {
    var autoLevel = getArbitrationAutoLevel();
    var autoMode = autoLevel > 0;
    var resolvedTypeId =
      typeId ||
      (contract && contract.typeId) ||
      CONTRACT_TYPES[0].id;

    if (el.contractDocArbSlider) {
      el.contractDocArbSlider.setAttribute("aria-valuenow", String(autoLevel));
    }

    var manualLabel = document.querySelector(".wb-contract-doc-arb-mode-label--manual");
    var autoLabel = document.querySelector(".wb-contract-doc-arb-mode-label--auto");
    if (manualLabel) manualLabel.classList.toggle("is-active", !autoMode);
    if (autoLabel) autoLabel.classList.toggle("is-active", autoMode);

    if (el.contractDocArbitrationManual) {
      el.contractDocArbitrationManual.classList.toggle("is-hidden", autoMode);
    }

    if (el.contractDocArbModeHint) {
      el.contractDocArbModeHint.textContent = autoMode
        ? "An arbitrator matching this agreement’s expertise will be assigned privately."
        : "Select trusted arbitration teams below.";
    }

    if (el.contractDocArbExpertise) {
      if (autoMode) {
        var categories = getContractArbitrationCategories(resolvedTypeId);
        el.contractDocArbExpertise.textContent =
          "Matching expertise: " + formatArbitrationCategoryLabels(categories);
        el.contractDocArbExpertise.hidden = false;
      } else {
        el.contractDocArbExpertise.textContent = "";
        el.contractDocArbExpertise.hidden = true;
      }
    }
  }

  function setArbitrationResolvedVisible(visible) {
    if (!el.contractDocArbResolved) return;
    el.contractDocArbResolved.hidden = !visible;
    el.contractDocArbResolved.classList.toggle("is-hidden", !visible);
    if (!visible) {
      if (el.contractDocArbResolvedName) el.contractDocArbResolvedName.textContent = "";
      if (el.contractDocArbResolvedMethod) el.contractDocArbResolvedMethod.textContent = "";
    }
  }

  function updateArbitrationResolutionPreview(contract) {
    if (!el.contractDocArbResolved) return;
    var contractId = (contract && contract.id) || activeContractDocId || "preview";
    var typeId = (contract && contract.typeId) || CONTRACT_TYPES[0].id;
    syncArbitrationModeUI(contract, typeId);

    // Auto-by-expertise: keep the assignment private — do not reveal which organisation
    // will be chosen until dispute time / after the contract is live.
    if (isArbitrationAutoMode()) {
      setArbitrationResolvedVisible(false);
      return;
    }

    var partyAIds = getSelectedArbitrationTeamIds("a");
    var partyBIds = getSelectedArbitrationTeamIds("b");
    if (!partyAIds.length && !partyBIds.length) {
      setArbitrationResolvedVisible(false);
      return;
    }

    var resolved = resolveArbitrationTeam(partyAIds, partyBIds, contractId);

    if (!resolved.team) {
      setArbitrationResolvedVisible(false);
      return;
    }

    setArbitrationResolvedVisible(true);
    if (el.contractDocArbResolvedName) {
      el.contractDocArbResolvedName.textContent = resolved.team.name;
    }
    if (el.contractDocArbResolvedMethod) {
      if (resolved.method === "mutual") {
        el.contractDocArbResolvedMethod.textContent =
          "Mutually trusted by both parties";
      } else {
        el.contractDocArbResolvedMethod.textContent =
          "Assigned randomly — no shared trusted team";
      }
    }
  }

  function renderContractArbitrationPickers(contract) {
    if (el.contractDocArbSlider) {
      el.contractDocArbSlider.value = String(
        contract && typeof contract.arbitrationAutoLevel === "number"
          ? contract.arbitrationAutoLevel
          : 0
      );
    }
    renderArbitrationTeamOptions(
      el.contractDocArbPartyA,
      "a",
      contract && contract.partyAArbitrationTeamIds
    );
    renderArbitrationTeamOptions(
      el.contractDocArbPartyB,
      "b",
      contract && contract.partyBArbitrationTeamIds
    );
    updateArbitrationResolutionPreview(contract);
  }

  function bindContractArbitrationPickers() {
    function onArbitrationChange(event) {
      if (!event.target || !event.target.classList.contains("wb-contract-doc-arb-checkbox")) {
        return;
      }
      updateArbitrationResolutionPreview(
        activeContractDocId ? findContractItem(activeContractDocId) : null
      );
    }
    if (el.contractDocArbPartyA) {
      el.contractDocArbPartyA.addEventListener("change", onArbitrationChange);
    }
    if (el.contractDocArbPartyB) {
      el.contractDocArbPartyB.addEventListener("change", onArbitrationChange);
    }
    if (el.contractDocArbSlider) {
      el.contractDocArbSlider.addEventListener("input", function () {
        updateArbitrationResolutionPreview(
          activeContractDocId ? findContractItem(activeContractDocId) : null
        );
      });
    }
  }

  function formatSignatureDate(isoString) {
    if (!isoString) return "";
    try {
      var date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (err) {
      return "";
    }
  }

  function formatContractVoteWeight(votes) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.formatQuadraticVoteWeight) {
      return window.StarlingUserTeams.formatQuadraticVoteWeight(votes);
    }
    var value = Number(votes) || 0;
    if (Math.abs(value - Math.round(value)) < 0.05) return String(Math.round(value));
    return value.toFixed(1);
  }

  function getContractTeamMembers() {
    if (!team) return [{ id: "u-self", name: "You", emoji: "🐦", votes: 1 }];
    var investments = [];
    if (window.StarlingUserTeams && window.StarlingUserTeams.buildMemberInvestments) {
      investments = window.StarlingUserTeams.buildMemberInvestments(team);
    } else {
      var members = (team.members && team.members.length ? team.members : [{ id: "u-self", name: "You", emoji: "🐦" }]).slice();
      investments = members.map(function (member) {
        return {
          id: member.id,
          name: member.name || "Member",
          emoji: member.emoji || "👤",
          votes: 1,
        };
      });
    }
    return investments;
  }

  function generateSignatureSlotId() {
    return "sig-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function getNextAvailableSignerMember(contract, excludeSlotId) {
    var members = getContractTeamMembers();
    var usedMemberIds = {};
    (contract.partyASignatureSlots || []).forEach(function (slot) {
      if (slot.id === excludeSlotId) return;
      if (slot.signature && slot.memberId) usedMemberIds[slot.memberId] = true;
      (slot.coveredMemberIds || []).forEach(function (id) {
        if (id) usedMemberIds[id] = true;
      });
    });
    for (var i = 0; i < members.length; i++) {
      if (!usedMemberIds[members[i].id]) return members[i];
    }
    return members[0] || { id: "u-self", votes: 1 };
  }

  function ensurePartyASignatureSlots(contract) {
    if (!contract) return;
    if (!contract.partyASignatureSlots || !contract.partyASignatureSlots.length) {
      contract.partyASignatureSlots = [];
      if (contract.partyASignatures && typeof contract.partyASignatures === "object") {
        Object.keys(contract.partyASignatures).forEach(function (memberId) {
          var entry = contract.partyASignatures[memberId];
          if (entry && entry.signature) {
            contract.partyASignatureSlots.push({
              id: generateSignatureSlotId(),
              signature: entry.signature,
              signedAt: entry.signedAt || new Date().toISOString(),
              memberId: memberId,
              votes: entry.votes,
            });
          }
        });
      } else if (contract.partyASignature) {
        var selfMember = getContractTeamMembers().find(function (row) {
          return row.id === "u-self";
        });
        contract.partyASignatureSlots.push({
          id: generateSignatureSlotId(),
          signature: contract.partyASignature,
          signedAt: contract.partyASignedAt || new Date().toISOString(),
          memberId: "u-self",
          votes: selfMember ? selfMember.votes : 1,
        });
      }
      if (!contract.partyASignatureSlots.length) {
        contract.partyASignatureSlots.push({
          id: generateSignatureSlotId(),
          signature: null,
          signedAt: null,
          memberId: null,
          votes: 0,
        });
      }
    }
  }

  function allPartyASlotsSigned(contract) {
    ensurePartyASignatureSlots(contract);
    return (contract.partyASignatureSlots || []).every(function (slot) {
      return !!(slot && slot.signature);
    });
  }

  function shouldShowAddSignatureLink(contract) {
    if (!contract || isPartyAFullyApproved(contract)) return false;
    ensurePartyASignatureSlots(contract);
    return allPartyASlotsSigned(contract);
  }

  function addPartyASignatureSlot(contract) {
    ensurePartyASignatureSlots(contract);
    contract.partyASignatureSlots.push({
      id: generateSignatureSlotId(),
      signature: null,
      signedAt: null,
      memberId: null,
      votes: 0,
    });
  }

  function getContractVoteStats(contract) {
    var members = getContractTeamMembers();
    var totalVotes = members.reduce(function (sum, row) {
      return sum + (Number(row.votes) || 0);
    }, 0);
    var requiredVotes = Math.ceil(totalVotes * (2 / 3));
    ensurePartyASignatureSlots(contract);
    var signedVotes = 0;
    var signedCount = 0;
    (contract.partyASignatureSlots || []).forEach(function (slot) {
      if (slot && slot.signature) {
        signedVotes += Number(slot.votes) || 0;
        signedCount += 1;
      }
    });
    return {
      members: members,
      totalVotes: totalVotes,
      requiredVotes: requiredVotes,
      signedVotes: signedVotes,
      signedCount: signedCount,
      isApproved: signedVotes >= requiredVotes,
    };
  }

  function isPartyAFullyApproved(contract) {
    return getContractVoteStats(contract).isApproved;
  }

  function getPartyASignerName() {
    return teamDisplayName("Organizing team");
  }

  function getPartyBSignerName() {
    if (activeContractDocId) {
      var name = getContractCounterpartyLabel(findContractItem(activeContractDocId));
      if (name) return name;
    }
    if (el.contractDocPartyBName && el.contractDocPartyBName.textContent.trim()) {
      return el.contractDocPartyBName.textContent.trim();
    }
    return "Counterparty";
  }

  function updateContractSignatureLabels() {
    if (el.contractDocSigBName) {
      el.contractDocSigBName.textContent = getPartyBSignerName();
    }
  }

  function updateAddSignatureLink(contract) {
    if (!el.contractDocAddSignature) return;
    el.contractDocAddSignature.hidden = !shouldShowAddSignatureLink(contract);
  }

  function updatePartyAVoteTrack(contract) {
    var stats = getContractVoteStats(contract);
    var pct = stats.totalVotes > 0 ? Math.min(100, (stats.signedVotes / stats.totalVotes) * 100) : 0;
    if (el.contractDocVoteFill) {
      el.contractDocVoteFill.style.width = pct + "%";
    }
    if (el.contractDocVoteText) {
      el.contractDocVoteText.textContent =
        formatContractVoteWeight(stats.signedVotes) +
        " / " +
        formatContractVoteWeight(stats.totalVotes) +
        " votes signed · " +
        formatContractVoteWeight(stats.requiredVotes) +
        " required (2/3)" +
        (stats.isApproved ? " · Team approved" : "");
    }
    if (el.contractDocVoteTrack) {
      el.contractDocVoteTrack.classList.toggle("is-approved", stats.isApproved);
    }
    if (contract && stats.isApproved && !contract.partyAApprovedAt) {
      contract.partyAApprovedAt = new Date().toISOString();
    }
    if (contract && !stats.isApproved && contract.partyAApprovedAt) {
      contract.partyAApprovedAt = null;
    }
    updateAddSignatureLink(contract);
  }

  function updatePartyBLockState(contract) {
    var approved = isPartyAFullyApproved(contract);
    if (el.contractDocSignatureB) {
      el.contractDocSignatureB.classList.toggle("is-locked", !approved);
    }
    if (el.contractDocPartyBLock) {
      el.contractDocPartyBLock.hidden = approved;
    }
    updateSignNowButtons(contract);
  }

  function updateBlockchainControls(contract) {
    var approved = isPartyAFullyApproved(contract);
    var partyBSigned = !!(contract && contract.partyBSignature);
    var pushed = !!(contract && contract.blockchainPushedAt);
    if (el.contractDocBlockchainBtn) {
      el.contractDocBlockchainBtn.hidden = pushed;
      el.contractDocBlockchainBtn.disabled = !approved || !partyBSigned;
    }
    if (el.contractDocBlockchainStatus) {
      if (pushed) {
        el.contractDocBlockchainStatus.textContent =
          "On blockchain since " + formatSignatureDate(contract.blockchainPushedAt);
      } else if (approved && partyBSigned) {
        el.contractDocBlockchainStatus.textContent = "Both parties signed — ready to push on-chain.";
      } else if (approved) {
        el.contractDocBlockchainStatus.textContent = "Party A approved — awaiting Party B signature.";
      } else {
        el.contractDocBlockchainStatus.textContent = "";
      }
    }
  }

  function updateContractSignatureStatus(partyKey, contract) {
    if (partyKey !== "b") return;
    var statusEl = el.contractDocSigBStatus;
    if (!statusEl) return;
    var signedAt = contract && contract.partyBSignedAt;
    var signature = contract && contract.partyBSignature;
    statusEl.textContent =
      signature && signedAt ? "Signed " + formatSignatureDate(signedAt) : "";
  }

  function hasPreparedDigitalSignature() {
    return !!(window.StarlingSession && window.StarlingSession.hasPreparedSignature
      ? window.StarlingSession.hasPreparedSignature()
      : false);
  }

  function getPreparedDigitalSignature() {
    if (window.StarlingSession && window.StarlingSession.getPreparedSignature) {
      return window.StarlingSession.getPreparedSignature();
    }
    return null;
  }

  function savePreparedDigitalSignature(dataUrl, fontId) {
    if (window.StarlingSession && window.StarlingSession.setPreparedSignature) {
      window.StarlingSession.setPreparedSignature(dataUrl, fontId);
    }
  }

  function getSavedSignatureFontId() {
    if (window.StarlingSession && window.StarlingSession.getSignatureFont) {
      return window.StarlingSession.getSignatureFont() || DEFAULT_SIGNATURE_FONT_ID;
    }
    return DEFAULT_SIGNATURE_FONT_ID;
  }

  function getSignatureFontById(fontId) {
    for (var i = 0; i < SIGNATURE_FONTS.length; i++) {
      if (SIGNATURE_FONTS[i].id === fontId) return SIGNATURE_FONTS[i];
    }
    return SIGNATURE_FONTS[0];
  }

  function getSignatureProfile() {
    var user =
      window.StarlingSession && window.StarlingSession.getUser
        ? window.StarlingSession.getUser()
        : null;
    var member = findSelfTeamMember();
    return {
      name: (user && user.name) || (member && member.name) || "You",
      emoji: (member && member.emoji) || "🐦",
      color: (member && member.color) || "#000000",
    };
  }

  function fitSignatureFontSize(ctx, text, fontFamily, maxWidth, startSize, minSize) {
    var size = startSize;
    var min = minSize || 14;
    while (size >= min) {
      ctx.font = size + "px " + fontFamily;
      if (ctx.measureText(text).width <= maxWidth) return size;
      size -= 1;
    }
    return min;
  }

  function renderProfileSignatureCanvas(canvas, fontId, onComplete, fixedSize) {
    if (!canvas) {
      if (onComplete) onComplete();
      return;
    }
    var profile = getSignatureProfile();
    var fontSpec = getSignatureFontById(fontId || DEFAULT_SIGNATURE_FONT_ID);
    var ctx = canvas.getContext("2d");
    var ratio = fixedSize ? 2 : window.devicePixelRatio || 1;
    var width;
    var height;
    if (fixedSize) {
      width = fixedSize.width;
      height = fixedSize.height;
    } else {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
    }
    canvas.width = Math.max(1, Math.floor(width * ratio));
    canvas.height = Math.max(1, Math.floor(height * ratio));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(ratio, ratio);

    var avatarDiameter = fixedSize ? 32 : 28;
    var avatarPad = fixedSize ? 10 : 8;
    var avatarRadius = avatarDiameter / 2;
    var avatarCx = width - avatarPad - avatarRadius;
    var avatarCy = height - avatarPad - avatarRadius;
    var namePadX = fixedSize ? 18 : 14;
    var nameMaxWidth = Math.max(40, width - avatarDiameter - avatarPad * 2 - namePadX - 8);
    var startFontSize = fontSpec.group === "fancy" ? (fixedSize ? 48 : 42) : fixedSize ? 34 : 30;

    function draw() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      var fontSize = fitSignatureFontSize(
        ctx,
        profile.name,
        fontSpec.family,
        nameMaxWidth,
        startFontSize,
        14
      );
      ctx.font = fontSize + "px " + fontSpec.family;
      ctx.fillStyle = "#1f2937";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(profile.name, namePadX, height * 0.46);

      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarRadius, 0, Math.PI * 2);
      ctx.fillStyle = profile.color;
      ctx.globalAlpha = 0.18;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = profile.color;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = Math.round(avatarDiameter * 0.52) + "px serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#1f2937";
      ctx.fillText(profile.emoji, avatarCx, avatarCy + 1);

      if (onComplete) onComplete();
    }

    if (document.fonts && document.fonts.load) {
      document.fonts
        .load(startFontSize + "px " + fontSpec.family)
        .then(draw)
        .catch(draw);
    } else {
      draw();
    }
  }

  function renderSignatureEditorFontOptions() {
    if (!el.signatureEditorFont) return;
    var groups = {
      standard: "Standard",
      fancy: "Fancy signature styles",
    };
    var html = "";
    ["standard", "fancy"].forEach(function (groupKey) {
      html += '<optgroup label="' + escapeHtml(groups[groupKey]) + '">';
      SIGNATURE_FONTS.filter(function (font) {
        return font.group === groupKey;
      }).forEach(function (font) {
        html +=
          '<option value="' +
          escapeHtml(font.id) +
          '">' +
          escapeHtml(font.label) +
          "</option>";
      });
      html += "</optgroup>";
    });
    el.signatureEditorFont.innerHTML = html;
  }

  function getSelectedSignatureFontId() {
    if (!el.signatureEditorFont) return DEFAULT_SIGNATURE_FONT_ID;
    return el.signatureEditorFont.value || DEFAULT_SIGNATURE_FONT_ID;
  }

  function refreshSignatureEditorPreview(onComplete) {
    renderProfileSignatureCanvas(
      el.signatureEditorPreview,
      getSelectedSignatureFontId(),
      onComplete
    );
  }

  function exportSignaturePreviewDataUrl(onComplete) {
    var exportCanvas = document.createElement("canvas");
    renderProfileSignatureCanvas(
      exportCanvas,
      getSelectedSignatureFontId(),
      function () {
        if (onComplete) onComplete(exportCanvas.toDataURL("image/png"));
      },
      { width: 480, height: 96 }
    );
  }

  function buildPreparedSignatureDataUrl(onComplete) {
    if (!hasPreparedDigitalSignature()) {
      if (onComplete) onComplete(null);
      return;
    }
    var exportCanvas = document.createElement("canvas");
    renderProfileSignatureCanvas(
      exportCanvas,
      getSavedSignatureFontId(),
      function () {
        if (onComplete) onComplete(exportCanvas.toDataURL("image/png"));
      },
      { width: 480, height: 96 }
    );
  }

  function updatePreparedSignatureUi(contract) {
    var ready = hasPreparedDigitalSignature();
    if (el.contractDocSignPrepared) {
      el.contractDocSignPrepared.classList.toggle("is-ready", ready);
    }
    if (el.contractDocSignHint) {
      el.contractDocSignHint.textContent = ready
        ? "Your digital signature is ready to apply."
        : "Design your digital signature before you can use Sign Now.";
    }
    updateSignNowButtons(contract);
  }

  function updateSignNowButtons(contract) {
    var ready = hasPreparedDigitalSignature();
    var partyBLocked = contract ? !isPartyAFullyApproved(contract) : true;
    var partyBSigned = !!(contract && contract.partyBSignature);

    if (el.contractDocSignNowB) {
      el.contractDocSignNowB.disabled = !ready || partyBLocked || partyBSigned;
    }

    if (!el.contractDocPartyASlots) return;
    el.contractDocPartyASlots.querySelectorAll(".wb-contract-doc-sign-now").forEach(function (button) {
      var slotId = button.getAttribute("data-slot-id");
      var slot = contract && contract.partyASignatureSlots
        ? contract.partyASignatureSlots.find(function (row) {
            return row.id === slotId;
          })
        : null;
      var signed = !!(slot && slot.signature);
      button.disabled = !ready || signed;
    });
  }

  function createSignaturePad(canvas, padKey, placeholderEl, options) {
    if (!canvas) return null;
    options = options || {};
    var readOnly = !!options.readOnly;
    var onPersist = options.onPersist;
    var onClear = options.onClear;
    var onChange = options.onChange;
    var ctx = canvas.getContext("2d");
    var drawing = false;
    var hasStroke = false;
    var lastPoint = null;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var ratio = window.devicePixelRatio || 1;
      var image = hasStroke ? canvas.toDataURL("image/png") : "";
      canvas.width = Math.max(1, Math.floor(rect.width * ratio));
      canvas.height = Math.max(1, Math.floor(rect.height * ratio));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(ratio, ratio);
      ctx.strokeStyle = "#1f2937";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (image) {
        var img = new Image();
        img.onload = function () {
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
        };
        img.src = image;
      }
    }

    function updatePlaceholder() {
      if (!placeholderEl) return;
      placeholderEl.classList.toggle("is-hidden", hasStroke);
    }

    function getPoint(event) {
      var rect = canvas.getBoundingClientRect();
      var clientX =
        event.clientX !== undefined
          ? event.clientX
          : event.touches && event.touches[0]
            ? event.touches[0].clientX
            : 0;
      var clientY =
        event.clientY !== undefined
          ? event.clientY
          : event.touches && event.touches[0]
            ? event.touches[0].clientY
            : 0;
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function startStroke(event) {
      if (readOnly) return;
      if (event.cancelable) event.preventDefault();
      drawing = true;
      lastPoint = getPoint(event);
    }

    function drawStroke(event) {
      if (readOnly || !drawing || !lastPoint) return;
      if (event.cancelable) event.preventDefault();
      var point = getPoint(event);
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
      lastPoint = point;
      if (!hasStroke) {
        hasStroke = true;
        updatePlaceholder();
        if (onChange) onChange();
      }
    }

    function endStroke() {
      if (readOnly || !drawing) return;
      drawing = false;
      lastPoint = null;
      if (hasStroke && onPersist) {
        onPersist();
      }
    }

    function resetCanvas() {
      var rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      hasStroke = false;
      updatePlaceholder();
    }

    function clear() {
      resetCanvas();
      if (onClear) onClear();
      if (onChange) onChange();
    }

    function isEmpty() {
      return !hasStroke;
    }

    function loadDataUrl(dataUrl, onLoaded) {
      if (!dataUrl) {
        resetCanvas();
        if (onLoaded) onLoaded();
        return;
      }
      var img = new Image();
      img.onload = function () {
        var rect = canvas.getBoundingClientRect();
        ctx.clearRect(0, 0, rect.width, rect.height);
        ctx.drawImage(img, 0, 0, rect.width, rect.height);
        hasStroke = true;
        updatePlaceholder();
        if (onLoaded) onLoaded();
      };
      img.src = dataUrl;
    }

    if (!readOnly) {
      canvas.addEventListener("mousedown", startStroke);
      canvas.addEventListener("mousemove", drawStroke);
      canvas.addEventListener("mouseup", endStroke);
      canvas.addEventListener("mouseleave", endStroke);
      canvas.addEventListener("touchstart", startStroke, { passive: false });
      canvas.addEventListener("touchmove", drawStroke, { passive: false });
      canvas.addEventListener("touchend", endStroke);
      canvas.addEventListener("touchcancel", endStroke);
    }

    resize();
    updatePlaceholder();

    return {
      padKey: padKey,
      resize: resize,
      clear: clear,
      isEmpty: isEmpty,
      loadDataUrl: loadDataUrl,
      toDataUrl: function () {
        return hasStroke ? canvas.toDataURL("image/png") : "";
      },
    };
  }

  function destroyPartyASignaturePads() {
    partyASignaturePads = {};
  }

  function applyPreparedSignatureToPad(pad, onApplied) {
    if (!pad) return false;
    buildPreparedSignatureDataUrl(function (dataUrl) {
      if (!dataUrl) return;
      pad.loadDataUrl(dataUrl, function () {
        if (onApplied) onApplied(dataUrl);
      });
    });
    return true;
  }

  function renderPartyASignatureSlots(contract) {
    if (!el.contractDocPartyASlots) return;
    ensurePartyASignatureSlots(contract);
    el.contractDocPartyASlots.innerHTML = (contract.partyASignatureSlots || [])
      .map(function (slot, index) {
        var signed = !!(slot && slot.signature);
        var slotId = escapeHtml(slot.id || "");
        var slotLabel = "Party A signature " + (index + 1);
        var statusText =
          signed && slot.signedAt ? "Signed " + formatSignatureDate(slot.signedAt) : "";
        return (
          '<div class="wb-contract-doc-party-a-slot' +
          (signed ? " is-signed" : "") +
          '" data-slot-id="' +
          slotId +
          '">' +
          '<div class="wb-contract-doc-signature-pad-wrap wb-contract-doc-signature-pad-wrap--display">' +
          '<canvas class="wb-contract-doc-signature-pad wb-contract-doc-party-a-slot-pad" data-slot-id="' +
          slotId +
          '" aria-label="' +
          escapeHtml(slotLabel) +
          '"></canvas>' +
          '<p class="wb-contract-doc-signature-placeholder wb-contract-doc-party-a-slot-placeholder">Awaiting signature</p>' +
          "</div>" +
          '<div class="wb-contract-doc-sign-controls">' +
          '<button type="button" class="wb-contract-doc-sign-now" data-slot-id="' +
          slotId +
          '" disabled>Sign Now</button>' +
          "</div>" +
          '<div class="wb-contract-doc-signature-actions">' +
          '<button type="button" class="wb-contract-doc-signature-clear wb-contract-doc-party-a-slot-clear" data-slot-id="' +
          slotId +
          '"' +
          (signed ? "" : " hidden") +
          ">Clear</button>" +
          '<p class="wb-contract-doc-party-a-slot-status">' +
          escapeHtml(statusText) +
          "</p>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    destroyPartyASignaturePads();
    el.contractDocPartyASlots.querySelectorAll(".wb-contract-doc-party-a-slot-pad").forEach(function (canvas) {
      var slotId = canvas.getAttribute("data-slot-id");
      if (!slotId) return;
      var slotEl = canvas.closest(".wb-contract-doc-party-a-slot");
      var placeholderEl = slotEl ? slotEl.querySelector(".wb-contract-doc-party-a-slot-placeholder") : null;
      partyASignaturePads[slotId] = createSignaturePad(canvas, slotId, placeholderEl, {
        readOnly: true,
        onClear: function () {
          clearPartyASlotSignature(slotId);
        },
      });
      var slot = (contract.partyASignatureSlots || []).find(function (row) {
        return row.id === slotId;
      });
      partyASignaturePads[slotId].resize();
      partyASignaturePads[slotId].loadDataUrl(slot && slot.signature);
    });

    el.contractDocPartyASlots.querySelectorAll(".wb-contract-doc-party-a-slot-clear").forEach(function (button) {
      button.addEventListener("click", function () {
        var slotId = button.getAttribute("data-slot-id");
        var pad = slotId ? partyASignaturePads[slotId] : null;
        if (pad) pad.clear();
      });
    });

    el.contractDocPartyASlots.querySelectorAll(".wb-contract-doc-sign-now").forEach(function (button) {
      button.addEventListener("click", function () {
        var slotId = button.getAttribute("data-slot-id");
        if (slotId) signNowPartyASlot(slotId);
      });
    });

    updateAddSignatureLink(contract);
    updatePreparedSignatureUi(contract);
  }

  function ensurePartyBSignaturePad() {
    if (!partyBSignaturePad && el.contractDocSigB) {
      partyBSignaturePad = createSignaturePad(el.contractDocSigB, "b", el.contractDocSigBPlaceholder, {
        readOnly: true,
        onClear: function () {
          clearContractSignature("b");
        },
      });
    }
  }

  function renderContractSignatures(contract) {
    ensurePartyASignatureSlots(contract);
    renderPartyASignatureSlots(contract);
    ensurePartyBSignaturePad();
    updateContractSignatureLabels();
    if (partyBSignaturePad) {
      partyBSignaturePad.resize();
      partyBSignaturePad.loadDataUrl(contract && contract.partyBSignature);
    }
    updateContractSignatureStatus("b", contract);
    updatePartyAVoteTrack(contract);
    updatePartyBLockState(contract);
    updateBlockchainControls(contract);
    updatePreparedSignatureUi(contract);
  }

  function refreshContractSignatureUi(contract) {
    renderPartyASignatureSlots(contract);
    updatePartyAVoteTrack(contract);
    updatePartyBLockState(contract);
    updateContractSignatureStatus("b", contract);
    updateBlockchainControls(contract);
    updatePreparedSignatureUi(contract);
  }

  function persistPartyASlotSignature(slotId, signatureDataUrl) {
    if (!activeContractDocId || !slotId) return;
    var contract = findContractItem(activeContractDocId);
    if (!contract) return;
    var dataUrl = signatureDataUrl || (partyASignaturePads[slotId] && partyASignaturePads[slotId].toDataUrl());
    if (!dataUrl) return;

    ensurePartyASignatureSlots(contract);
    var slot = (contract.partyASignatureSlots || []).find(function (row) {
      return row.id === slotId;
    });
    if (!slot) return;

    var signer = getNextAvailableSignerMember(contract, slotId);
    var api = delegationApi();
    if (
      api &&
      api.canCastInContext &&
      !api.canCastInContext(team, "contracts", signer.id)
    ) {
      var message =
        (api.describeDelegationBlock &&
          api.describeDelegationBlock(team, "contracts", signer.id)) ||
        "This member delegated contracts to someone else.";
      window.alert(message);
      return;
    }

    var usedMemberIds = {};
    (contract.partyASignatureSlots || []).forEach(function (row) {
      if (row.id === slotId) return;
      if (row.signature && row.memberId) usedMemberIds[row.memberId] = true;
      (row.coveredMemberIds || []).forEach(function (id) {
        if (id) usedMemberIds[id] = true;
      });
    });

    var covered =
      api && api.controlledVoterIds
        ? api.controlledVoterIds(team, "contracts", signer.id)
        : [signer.id];
    covered = covered.filter(function (id) {
      return id === signer.id || !usedMemberIds[id];
    });
    if (covered.indexOf(signer.id) === -1) covered.unshift(signer.id);

    var weightsById = {};
    getContractTeamMembers().forEach(function (row) {
      if (row && row.id) weightsById[row.id] = Number(row.votes) || 1;
    });
    var coveredVotes = covered.reduce(function (sum, id) {
      return sum + (weightsById[id] || 1);
    }, 0);

    var now = new Date().toISOString();
    slot.signature = dataUrl;
    slot.signedAt = now;
    slot.memberId = signer.id;
    slot.coveredMemberIds = covered;
    slot.votes = coveredVotes;
    contract.partyASignature = null;
    contract.partyASignerName = null;
    contract.partyASignedAt = null;
    contract.partyASignatures = null;
    refreshContractSignatureUi(contract);
    persistContractDocument(false);
  }

  function signNowPartyASlot(slotId) {
    if (!hasPreparedDigitalSignature()) {
      openSignatureEditor();
      return;
    }
    var pad = partyASignaturePads[slotId];
    if (!pad) return;
    applyPreparedSignatureToPad(pad, function (dataUrl) {
      persistPartyASlotSignature(slotId, dataUrl);
    });
  }

  function signNowPartyB() {
    if (!activeContractDocId) return;
    var contract = findContractItem(activeContractDocId);
    if (!contract || !isPartyAFullyApproved(contract)) return;
    if (!hasPreparedDigitalSignature()) {
      openSignatureEditor();
      return;
    }
    if (!partyBSignaturePad) return;
    applyPreparedSignatureToPad(partyBSignaturePad, function (dataUrl) {
      persistContractSignature("b", dataUrl);
    });
  }

  function clearPartyASlotSignature(slotId) {
    if (!activeContractDocId || !slotId) return;
    var contract = findContractItem(activeContractDocId);
    if (!contract || !contract.partyASignatureSlots) return;
    var slot = contract.partyASignatureSlots.find(function (row) {
      return row.id === slotId;
    });
    if (!slot) return;
    slot.signature = null;
    slot.signedAt = null;
    slot.memberId = null;
    slot.coveredMemberIds = [];
    slot.votes = 0;
    refreshContractSignatureUi(contract);
    persistContractDocument(false);
  }

  function handleAddPartyASignature() {
    if (!activeContractDocId) return;
    var contract = findContractItem(activeContractDocId);
    if (!contract || !shouldShowAddSignatureLink(contract)) return;
    addPartyASignatureSlot(contract);
    renderPartyASignatureSlots(contract);
    persistContractDocument(false);
  }

  function persistContractSignature(partyKey, signatureDataUrl) {
    if (!activeContractDocId || partyKey !== "b") return;
    if (!isPartyAFullyApproved(findContractItem(activeContractDocId))) return;
    var contract = findContractItem(activeContractDocId);
    if (!contract) return;
    var dataUrl =
      signatureDataUrl || (partyBSignaturePad && partyBSignaturePad.toDataUrl());
    if (!dataUrl) return;

    var now = new Date().toISOString();
    contract.partyBSignature = dataUrl;
    contract.partyBSignerName = getPartyBSignerName();
    contract.partyBSignedAt = now;
    updateContractSignatureStatus("b", contract);
    updateBlockchainControls(contract);
    updatePreparedSignatureUi(contract);
    persistContractDocument(false);
  }

  function clearContractSignature(partyKey) {
    if (!activeContractDocId || partyKey !== "b") return;
    var contract = findContractItem(activeContractDocId);
    if (!contract) return;
    contract.partyBSignature = null;
    contract.partyBSignerName = null;
    contract.partyBSignedAt = null;
    updateContractSignatureStatus("b", contract);
    updateBlockchainControls(contract);
    updatePreparedSignatureUi(contract);
    persistContractDocument(false);
  }

  function pushContractToBlockchain() {
    if (!activeContractDocId) return;
    var contract = findContractItem(activeContractDocId);
    if (!contract) return;
    if (!isPartyAFullyApproved(contract) || !contract.partyBSignature) return;
    contract.blockchainPushedAt = new Date().toISOString();
    updateBlockchainControls(contract);
    persistContractDocument(false);
  }

  function openSignatureEditor() {
    if (!el.signatureEditorDialog) return;
    renderSignatureEditorFontOptions();
    if (el.signatureEditorFont) {
      el.signatureEditorFont.value = getSavedSignatureFontId();
    }
    refreshSignatureEditorPreview();
    if (typeof el.signatureEditorDialog.showModal === "function") {
      el.signatureEditorDialog.showModal();
      window.setTimeout(function () {
        refreshSignatureEditorPreview();
      }, 0);
    }
  }

  function closeSignatureEditor() {
    if (el.signatureEditorDialog && el.signatureEditorDialog.open) {
      el.signatureEditorDialog.close();
    }
  }

  function saveSignatureEditor() {
    var fontId = getSelectedSignatureFontId();
    exportSignaturePreviewDataUrl(function (dataUrl) {
      if (!dataUrl) return;
      savePreparedDigitalSignature(dataUrl, fontId);
      closeSignatureEditor();
      var contract = activeContractDocId ? findContractItem(activeContractDocId) : null;
      updatePreparedSignatureUi(contract);
    });
  }

  function bindSignatureEditor() {
    renderSignatureEditorFontOptions();
    if (el.signatureEditorFont) {
      el.signatureEditorFont.addEventListener("change", function () {
        refreshSignatureEditorPreview();
      });
    }
    if (el.signatureEditorClose) {
      el.signatureEditorClose.addEventListener("click", closeSignatureEditor);
    }
    if (el.signatureEditorCancel) {
      el.signatureEditorCancel.addEventListener("click", closeSignatureEditor);
    }
    if (el.signatureEditorForm) {
      el.signatureEditorForm.addEventListener("submit", function (event) {
        event.preventDefault();
        saveSignatureEditor();
      });
    }
    if (el.signatureEditorDialog) {
      el.signatureEditorDialog.addEventListener("cancel", function (event) {
        event.preventDefault();
        closeSignatureEditor();
      });
    }
  }

  function bindContractSignatures() {
    document.querySelectorAll(".wb-contract-doc-signature-clear[data-signature-party]").forEach(function (button) {
      button.addEventListener("click", function () {
        var partyKey = button.getAttribute("data-signature-party");
        if (partyKey === "b" && partyBSignaturePad) partyBSignaturePad.clear();
      });
    });
    if (el.contractDocBlockchainBtn) {
      el.contractDocBlockchainBtn.addEventListener("click", pushContractToBlockchain);
    }
    if (el.contractDocAddSignature) {
      el.contractDocAddSignature.addEventListener("click", handleAddPartyASignature);
    }
    if (el.contractDocEditSignature) {
      el.contractDocEditSignature.addEventListener("click", function (event) {
        event.preventDefault();
        openSignatureEditor();
      });
    }
    if (el.contractDocSignNowB) {
      el.contractDocSignNowB.addEventListener("click", signNowPartyB);
    }
    bindSignatureEditor();
  }

  function getContractChatMessages(contract) {
    if (!contract) return [];
    if (!Array.isArray(contract.discussionMessages)) contract.discussionMessages = [];
    return contract.discussionMessages;
  }

  function getContractChatCurrentUser() {
    if (window.StarlingSession && window.StarlingSession.getUser) {
      var user = window.StarlingSession.getUser();
      if (user) return user;
    }
    return { id: "u-self", name: "You" };
  }

  function getContractChatAuthorName() {
    var user = getContractChatCurrentUser();
    return (user && user.name) || "You";
  }

  function getContractChatAuthorId() {
    var user = getContractChatCurrentUser();
    return (user && user.id) || "u-self";
  }

  function isContractChatMine(msg) {
    if (!msg) return false;
    var myId = getContractChatAuthorId();
    if (msg.authorId) return msg.authorId === myId;
    // Legacy messages without authorId: treat Party A / team messages as mine.
    return msg.party !== "b";
  }

  function formatContractChatTime(iso) {
    if (!iso) return "";
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function renderContractChat(contract) {
    if (!el.contractDocChatLog) return;
    var messages = getContractChatMessages(contract);
    el.contractDocChatLog.innerHTML = "";
    el.contractDocChatLog.classList.toggle("is-empty", messages.length === 0);
    if (el.contractDocChatEmpty) {
      el.contractDocChatEmpty.classList.toggle("is-hidden", messages.length > 0);
    }

    messages.forEach(function (msg) {
      if (!msg || !msg.text) return;
      var mine = isContractChatMine(msg);
      var article = document.createElement("article");
      article.className =
        "wb-contract-doc-chat-msg wb-contract-doc-chat-msg--" + (mine ? "me" : "them");

      if (!mine) {
        var author = document.createElement("span");
        author.className = "wb-contract-doc-chat-msg-author";
        author.textContent = msg.authorName || "Counterparty";
        article.appendChild(author);
      }

      var text = document.createElement("p");
      text.className = "wb-contract-doc-chat-msg-text";
      text.textContent = msg.text;
      article.appendChild(text);

      var time = document.createElement("span");
      time.className = "wb-contract-doc-chat-msg-time";
      time.textContent = formatContractChatTime(msg.createdAt);
      article.appendChild(time);

      el.contractDocChatLog.appendChild(article);
    });

    if (messages.length) {
      el.contractDocChatLog.scrollTop = el.contractDocChatLog.scrollHeight;
    }
  }

  function sendContractChatMessage() {
    if (!activeContractDocId || !el.contractDocChatInput) return;
    var contract = findContractItem(activeContractDocId);
    if (!contract) return;
    var text = el.contractDocChatInput.value.trim();
    if (!text) return;

    var messages = getContractChatMessages(contract);
    messages.push({
      id: "chat-" + Date.now().toString(36),
      authorId: getContractChatAuthorId(),
      authorName: getContractChatAuthorName(),
      party: "a",
      text: text,
      createdAt: new Date().toISOString(),
    });
    contract.discussionMessages = messages;
    el.contractDocChatInput.value = "";
    renderContractChat(contract);
    scheduleSave();
  }

  function bindContractChat() {
    if (el.contractDocChatSend) {
      el.contractDocChatSend.addEventListener("click", function () {
        sendContractChatMessage();
      });
    }
    if (el.contractDocChatInput) {
      el.contractDocChatInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter" && !event.shiftKey) {
          event.preventDefault();
          sendContractChatMessage();
        }
      });
    }
  }

  function openContractDocument(contractId) {
    var contract = findContractItem(contractId);
    if (!contract || !el.contractDocDialog) return;
    refreshTeamIdentity();
    if (isBurnContract(contract)) {
      openBurnContract(contract.id);
      return;
    }
    var typeId = contract.typeId || CONTRACT_TYPES[0].id;
    var meta = getContractTypeMeta(typeId);
    activeContractDocId = contractId;
    selectContractMarker(contractId);
    if (el.contractDocTitle) {
      el.contractDocTitle.textContent = getContractTypeLabel(typeId);
    }
    if (el.contractDocSummary) {
      el.contractDocSummary.textContent =
        (meta && meta.summary) ||
        "Agreement between your team and the counterparty.";
    }
    if (el.contractDocTeam) {
      el.contractDocTeam.textContent = teamDisplayName("Team");
    }
    renderPartyAPaymentSource();
    renderPartyBProfile(contract);
    renderContractChat(contract);
    if (el.contractDocChatInput) el.contractDocChatInput.value = "";
    if (el.contractDocTerms) {
      el.contractDocTerms.value = contract.terms || "";
    }
    renderContractArbitrationPickers(contract);
    if (typeof el.contractDocDialog.showModal !== "function") return;
    el.contractDocDialog.showModal();
    window.setTimeout(function () {
      renderContractSignatures(contract);
    }, 0);
  }

  function closeContractDocument() {
    if (activeContractDocId) {
      persistContractDocument(false);
    }
    activeContractDocId = null;
    if (el.contractDocDialog && el.contractDocDialog.open) {
      el.contractDocDialog.close();
    }
  }

  function persistContractDocument(shouldClose) {
    if (!activeContractDocId) return;
    var contract = findContractItem(activeContractDocId);
    if (!contract) return;
    contract.counterpartyName = getContractCounterpartyLabel(contract);
    contract.terms = el.contractDocTerms ? el.contractDocTerms.value.trim() : "";
    contract.arbitrationAutoLevel = getArbitrationAutoLevel();

    if (isArbitrationAutoMode()) {
      contract.partyAArbitrationTeamIds = [];
      contract.partyBArbitrationTeamIds = [];
      var autoResolved = resolveArbitrationByExpertise(
        contract.typeId || CONTRACT_TYPES[0].id,
        contract.id
      );
      contract.arbitrationTeamId = autoResolved.teamId;
      contract.arbitrationResolutionMethod = autoResolved.method;
    } else {
      contract.partyAArbitrationTeamIds = getSelectedArbitrationTeamIds("a");
      contract.partyBArbitrationTeamIds = getSelectedArbitrationTeamIds("b");
      if (contract.partyAArbitrationTeamIds.length || contract.partyBArbitrationTeamIds.length) {
        var resolved = resolveArbitrationTeam(
          contract.partyAArbitrationTeamIds,
          contract.partyBArbitrationTeamIds,
          contract.id
        );
        contract.arbitrationTeamId = resolved.teamId;
        contract.arbitrationResolutionMethod = resolved.method;
      } else {
        contract.arbitrationTeamId = null;
        contract.arbitrationResolutionMethod = null;
      }
    }
    scheduleSave();
    if (shouldClose) {
      activeContractDocId = null;
      if (el.contractDocDialog && el.contractDocDialog.open) {
        el.contractDocDialog.close();
      }
    }
  }

  function bindContractDocumentDialog() {
    bindContractArbitrationPickers();
    bindContractSignatures();
    bindContractChat();
    if (el.contractDocClose) {
      el.contractDocClose.addEventListener("click", function () {
        closeContractDocument();
      });
    }
    if (el.contractDocCancel) {
      el.contractDocCancel.addEventListener("click", function () {
        closeContractDocument();
      });
    }
    if (el.contractDocForm) {
      el.contractDocForm.addEventListener("submit", function (event) {
        event.preventDefault();
        persistContractDocument(true);
      });
    }
    if (el.contractDocDialog) {
      el.contractDocDialog.addEventListener("cancel", function (event) {
        event.preventDefault();
        closeContractDocument();
      });
    }
  }

  function ensureContextMenu() {
    if (!el.contextMenu) return;
    if (el.contextMenu.parentNode !== document.body) {
      document.body.appendChild(el.contextMenu);
    }
  }

  function closeContextMenu() {
    contextMenuTarget = null;
    pendingFolderPos = null;
    if (!el.contextMenu) return;
    el.contextMenu.classList.remove("is-open");
    el.contextMenu.setAttribute("hidden", "");
    el.contextMenu.style.left = "";
    el.contextMenu.style.top = "";
    if (el.contextDelete) el.contextDelete.hidden = true;
    if (el.contextNewFolder) el.contextNewFolder.hidden = true;
    if (el.contextRenameFolder) el.contextRenameFolder.hidden = true;
  }

  function positionContextMenu(clientX, clientY) {
    if (!el.contextMenu) return;
    el.contextMenu.style.left = clientX + "px";
    el.contextMenu.style.top = clientY + "px";

    requestAnimationFrame(function () {
      if (!el.contextMenu || !el.contextMenu.classList.contains("is-open")) return;
      var menuRect = el.contextMenu.getBoundingClientRect();
      var left = clientX;
      var top = clientY;
      var maxLeft = window.innerWidth - menuRect.width - 8;
      var maxTop = window.innerHeight - menuRect.height - 8;
      if (left > maxLeft) left = Math.max(8, maxLeft);
      if (top > maxTop) top = Math.max(8, maxTop);
      el.contextMenu.style.left = left + "px";
      el.contextMenu.style.top = top + "px";
    });
  }

  function openItemContextMenu(clientX, clientY, target) {
    if (!el.contextMenu || !target || !target.id) return;
    ensureContextMenu();
    contextMenuTarget = target;
    pendingFolderPos = null;
    if (el.contextDelete) el.contextDelete.hidden = false;
    if (el.contextNewFolder) el.contextNewFolder.hidden = true;
    if (el.contextRenameFolder) {
      el.contextRenameFolder.hidden =
        target.type !== "folder" && target.type !== "document";
    }
    el.contextMenu.classList.add("is-open");
    el.contextMenu.removeAttribute("hidden");
    positionContextMenu(clientX, clientY);
  }

  function openEmptyContextMenu(clientX, clientY, worldX, worldY) {
    if (!el.contextMenu) return;
    ensureContextMenu();
    contextMenuTarget = null;
    pendingFolderPos = { x: worldX, y: worldY };
    if (el.contextDelete) el.contextDelete.hidden = true;
    if (el.contextNewFolder) el.contextNewFolder.hidden = false;
    if (el.contextRenameFolder) el.contextRenameFolder.hidden = true;
    el.contextMenu.classList.add("is-open");
    el.contextMenu.removeAttribute("hidden");
    positionContextMenu(clientX, clientY);
  }

  function findBoardContextTarget(event) {
    var textEl = event.target.closest(".wb-textbox");
    if (textEl) {
      return { type: "text", id: textEl.getAttribute("data-id"), el: textEl };
    }
    var contractEl = event.target.closest(".wb-contract-marker");
    if (contractEl) {
      return { type: "contract", id: contractEl.getAttribute("data-id"), el: contractEl };
    }
    var consensusEl = event.target.closest(".wb-consensus-marker");
    if (consensusEl) {
      return { type: "consensus", id: consensusEl.getAttribute("data-id"), el: consensusEl };
    }
    var pollEl = event.target.closest(".wb-poll-widget");
    if (pollEl) {
      return { type: "poll", id: pollEl.getAttribute("data-id"), el: pollEl };
    }
    var heatMapEl = event.target.closest(".wb-heatmap-widget");
    if (heatMapEl) {
      return { type: "heat-map", id: heatMapEl.getAttribute("data-id"), el: heatMapEl };
    }
    var photoEl = event.target.closest(".wb-photo-widget");
    if (photoEl) {
      return { type: "photo", id: photoEl.getAttribute("data-id"), el: photoEl };
    }
    var hireEl = event.target.closest(".wb-hire-widget");
    if (hireEl) {
      return { type: "hire", id: hireEl.getAttribute("data-id"), el: hireEl };
    }
    var staffEl = event.target.closest(".wb-staff-widget");
    if (staffEl) {
      return { type: "staff", id: staffEl.getAttribute("data-id"), el: staffEl };
    }
    var staffTileEl = event.target.closest(".wb-staff-tile");
    if (staffTileEl) {
      return { type: "staff-tile", id: staffTileEl.getAttribute("data-id"), el: staffTileEl };
    }
    var meetingEl = event.target.closest(".wb-meeting-marker");
    if (meetingEl) {
      return { type: "meeting", id: meetingEl.getAttribute("data-id"), el: meetingEl };
    }
    var folderEl = event.target.closest(".wb-folder-marker");
    if (folderEl) {
      return { type: "folder", id: folderEl.getAttribute("data-id"), el: folderEl };
    }
    var documentEl = event.target.closest(".wb-document-marker");
    if (documentEl) {
      return { type: "document", id: documentEl.getAttribute("data-id"), el: documentEl };
    }
    var connectorEl = event.target.closest(".wb-connector-group");
    if (connectorEl) {
      return { type: "connector", id: connectorEl.getAttribute("data-id"), el: connectorEl };
    }
    var strokeEl = event.target.closest(".wb-stroke-group");
    if (strokeEl) {
      return { type: "stroke", id: strokeEl.getAttribute("data-id"), el: strokeEl };
    }
    return null;
  }

  function showBoardContextMenu(event) {
    if (event.target.closest(".wb-float-sidebar") || event.target.closest(".wb-connector-popover")) {
      return;
    }
    var target = findBoardContextTarget(event);
    if ((!target || !target.id) && el.viewport && el.viewport.contains(event.target)) {
      var world = screenToWorld(event.clientX, event.clientY);
      var nearConnector = findConnectorNearWorld(world.x, world.y);
      if (nearConnector) {
        target = { type: "connector", id: nearConnector.id, el: null };
      }
      if (!target) {
        var nearStroke = findStrokeNearWorld(world.x, world.y);
        if (nearStroke) {
          target = { type: "stroke", id: nearStroke.id, el: null };
        }
      }
    }
    if (target && target.id) {
      event.preventDefault();
      event.stopPropagation();
      if (target.type === "text") selectTextBox(target.id);
      else if (target.type === "contract") selectContractMarker(target.id);
      else if (target.type === "consensus") selectConsensusMarker(target.id);
      else if (target.type === "poll") selectPollWidget(target.id);
      else if (target.type === "heat-map") selectHeatMapWidget(target.id);
      else if (target.type === "photo") selectPhotoWidget(target.id);
      else if (target.type === "hire") selectHireWidget(target.id);
      else if (target.type === "staff") selectStaffWidget(target.id);
      else if (target.type === "staff-tile") selectStaffTile(target.id);
      else if (target.type === "meeting") selectMeetingMarker(target.id);
      else if (target.type === "folder") selectFolderMarker(target.id);
      else if (target.type === "document") selectDocumentMarker(target.id);
      else if (target.type === "connector") selectConnector(target.id);
      else if (target.type === "stroke") selectStroke(target.id);
      openItemContextMenu(event.clientX, event.clientY, target);
      return;
    }
    if (isBoardOpenSpace(event)) {
      event.preventDefault();
      event.stopPropagation();
      var worldPos = screenToWorld(event.clientX, event.clientY);
      openEmptyContextMenu(event.clientX, event.clientY, worldPos.x, worldPos.y);
    }
  }

  function deleteBoardText(id) {
    if (!board.texts) return;
    var idx = board.texts.findIndex(function (t) {
      return t.id === id;
    });
    if (idx < 0) return;
    board.texts.splice(idx, 1);
    if (selectedTextId === id) deselectTextBox();
    removeTextBoxEl(id);
    removeConnectorsLinkedToObject("text", id);
    scheduleSave();
  }

  function deleteBoardContract(id) {
    if (!board.contracts) return;
    var idx = board.contracts.findIndex(function (c) {
      return c.id === id;
    });
    if (idx < 0) return;
    var contract = board.contracts[idx];
    unlinkAgreementsForContract(contract);
    board.contracts.splice(idx, 1);
    if (selectedContractId === id) deselectContractMarker();
    removeContractMarkerEl(id);
    removeConnectorsLinkedToObject("contract", id);
    scheduleSave();
  }

  function deleteContextTarget() {
    if (!contextMenuTarget) return;
    if (contextMenuTarget.type === "text") deleteBoardText(contextMenuTarget.id);
    else if (contextMenuTarget.type === "contract") deleteBoardContract(contextMenuTarget.id);
    else if (contextMenuTarget.type === "consensus") deleteBoardConsensus(contextMenuTarget.id);
    else if (contextMenuTarget.type === "poll") deleteBoardPoll(contextMenuTarget.id);
    else if (contextMenuTarget.type === "heat-map") deleteBoardHeatMap(contextMenuTarget.id);
    else if (contextMenuTarget.type === "photo") deleteBoardPhoto(contextMenuTarget.id);
    else if (contextMenuTarget.type === "hire") deleteBoardHire(contextMenuTarget.id);
    else if (contextMenuTarget.type === "staff") deleteBoardStaff(contextMenuTarget.id);
    else if (contextMenuTarget.type === "staff-tile") deleteBoardStaffTile(contextMenuTarget.id);
    else if (contextMenuTarget.type === "meeting") deleteBoardMeeting(contextMenuTarget.id);
    else if (contextMenuTarget.type === "folder") deleteBoardFolder(contextMenuTarget.id);
    else if (contextMenuTarget.type === "document") deleteBoardDocument(contextMenuTarget.id);
    else if (contextMenuTarget.type === "connector") deleteBoardConnector(contextMenuTarget.id);
    else if (contextMenuTarget.type === "stroke") deleteBoardStroke(contextMenuTarget.id);
    closeContextMenu();
  }

  function renameContextTarget() {
    if (!contextMenuTarget) return;
    if (contextMenuTarget.type === "folder" || contextMenuTarget.type === "document") {
      openBoardRenameDialog(contextMenuTarget.type, contextMenuTarget.id);
    }
  }

  function bindOverlayContextMenus() {
    var layers = [
      el.strokesLayer,
      el.textLayer,
      el.contractsLayer,
      el.consensusLayer,
      el.pollsLayer,
      el.heatMapsLayer,
      el.imagesLayer,
      el.hiresLayer,
      el.staffLayer,
      el.meetingsLayer,
      el.foldersLayer,
      el.documentsLayer,
      el.connectorsLayer,
    ];
    layers.forEach(function (layer) {
      if (!layer) return;
      layer.addEventListener("contextmenu", showBoardContextMenu);
      layer.addEventListener("pointerdown", function (event) {
        if (event.button !== 2) return;
        showBoardContextMenu(event);
      });
    });
    if (el.viewport) {
      el.viewport.addEventListener("contextmenu", showBoardContextMenu);
      el.viewport.addEventListener("pointerdown", function (event) {
        if (event.button !== 2) return;
        showBoardContextMenu(event);
      });
    }
  }

  function bindContextMenuDismiss() {
    document.addEventListener("mousedown", function (event) {
      if (!el.contextMenu || !el.contextMenu.classList.contains("is-open")) return;
      if (event.button !== 0) return;
      if (!el.contextMenu.contains(event.target)) closeContextMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeContextMenu();
    });
    window.addEventListener("resize", closeContextMenu);
    window.addEventListener("scroll", closeContextMenu, true);
    if (el.contextDelete) {
      el.contextDelete.addEventListener("click", function () {
        deleteContextTarget();
      });
    }
    if (el.contextNewFolder) {
      el.contextNewFolder.addEventListener("click", function () {
        handleNewFolderFromMenu();
      });
    }
    if (el.contextRenameFolder) {
      el.contextRenameFolder.addEventListener("click", function () {
        renameContextTarget();
      });
    }
  }

  function renderContractMarker(item) {
    if (!el.contractsLayer) return;
    removeContractMarkerEl(item.id);
    el.contractsLayer.appendChild(createContractMarkerEl(item));
  }

  function renderAllContractMarkers() {
    if (!el.contractsLayer) return;
    el.contractsLayer.innerHTML = "";
    (board.contracts || []).forEach(renderContractMarker);
    if (selectedContractId && findContractItem(selectedContractId)) {
      selectContractMarker(selectedContractId);
    } else {
      deselectContractMarker();
    }
  }

  function placeContractMarker(worldX, worldY) {
    var typeId = selectedContractType || CONTRACT_TYPES[0].id;
    var bounds = contractMarkerBounds({ typeId: typeId });
    var item = {
      id: generateContractId(),
      x: worldX - bounds.w / 2,
      y: worldY - bounds.h / 2,
      width: bounds.w,
      height: bounds.h,
      typeId: typeId,
      href: "#",
    };
    if (isBurnContract(item) && pendingBurnDraft) {
      item.minKas = pendingBurnDraft.minKas;
      item.minNftLevel = pendingBurnDraft.minNftLevel;
      if (typeof pendingBurnDraft.terms === "string" && pendingBurnDraft.terms.trim()) {
        item.terms = pendingBurnDraft.terms.trim();
      }
      item.termsLocked = true;
    }
    if (!board.contracts) board.contracts = [];
    if (isBurnContract(item) && window.StarlingBurnContractModal && window.StarlingBurnContractModal.ensureState) {
      window.StarlingBurnContractModal.ensureState(item, team);
    }
    board.contracts.push(item);
    pushHistory("contract");
    renderContractMarker(item);
    selectContractMarker(item.id);
    scheduleSave();
    activatePanAfterFloatUse();
  }

  function onContractPointerMove(e) {
    if (contractDrag) {
      var item = findContractItem(contractDrag.id);
      if (!item) return;
      var dx = (e.clientX - contractDrag.startX) / board.zoom;
      var dy = (e.clientY - contractDrag.startY) / board.zoom;
      if (!contractDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        contractDrag.moved = true;
      }
      item.x = contractDrag.origX + dx;
      item.y = contractDrag.origY + dy;
      var markerEl = el.contractsLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyContractMarkerStyles(markerEl, item);
      if (item.linkedStaffTileId || item.linkedConsensusId) {
        renderAgreementBubble(item.id);
      } else {
        updateContractAgreementDragPreview(item);
      }
      renderAllConnectors();
      scheduleSave();
      return;
    }
  }

  function endContractInteraction() {
    if (contractDrag && contractDrag.moved) {
      suppressContractLinkClick = true;
      setTimeout(function () {
        suppressContractLinkClick = false;
      }, 0);
      var draggedContract = findContractItem(contractDrag.id);
      if (draggedContract) {
        tryContractAgreementDrop(draggedContract);
      }
    }
    clearContractDropTargetHighlight();
    contractDrag = null;
  }

  function clearContractDropTargetHighlight() {
    document
      .querySelectorAll(
        ".wb-staff-tile.is-agreement-drop-target, .wb-consensus-marker.is-agreement-drop-target"
      )
      .forEach(function (node) {
        node.classList.remove("is-agreement-drop-target");
      });
  }

  function setContractDropTargetHighlight(staffTileId) {
    clearContractDropTargetHighlight();
    if (!staffTileId || !el.staffLayer) return;
    var tileEl = el.staffLayer.querySelector('.wb-staff-tile[data-id="' + staffTileId + '"]');
    if (tileEl) tileEl.classList.add("is-agreement-drop-target");
  }

  function setConsensusDropTargetHighlight(consensusId) {
    clearContractDropTargetHighlight();
    if (!consensusId || !el.consensusLayer) return;
    var markerEl = el.consensusLayer.querySelector(
      '.wb-consensus-marker[data-id="' + consensusId + '"]'
    );
    if (markerEl) markerEl.classList.add("is-agreement-drop-target");
  }

  function getLinkedStaffTileForContract(contract) {
    if (!contract || !contract.linkedStaffTileId) return null;
    return findStaffTileItem(contract.linkedStaffTileId);
  }

  function getLinkedContractForStaffTile(staffTile) {
    if (!staffTile || !staffTile.linkedContractId) return null;
    return findContractItem(staffTile.linkedContractId);
  }

  function isVaultContract(contract) {
    return !!contract && contract.typeId === TEAM_VAULT_TYPE.id;
  }

  function getLinkedConsensusForContract(contract) {
    if (!contract || !contract.linkedConsensusId) return null;
    return findConsensusItem(contract.linkedConsensusId);
  }

  function getLinkedVaultForConsensus(consensus) {
    if (!consensus || !consensus.linkedVaultId) return null;
    return findContractItem(consensus.linkedVaultId);
  }

  // The curved-line "agreement" partner can be a person profile tile (for
  // regular contracts) or a voting tile / consensus marker (for team vaults).
  function getContractAgreementPartner(contract) {
    if (!contract) return null;
    if (contract.linkedStaffTileId) {
      var staffTile = findStaffTileItem(contract.linkedStaffTileId);
      if (staffTile) return { item: staffTile, type: "staff-tile" };
    }
    if (contract.linkedConsensusId) {
      var consensus = findConsensusItem(contract.linkedConsensusId);
      if (consensus) return { item: consensus, type: "consensus" };
    }
    return null;
  }

  function isConsensusApproved(consensus) {
    if (!consensus) return false;
    ensureConsensusVoteClosed(consensus);
    return isConsensusVoteClosed(consensus) && !!consensus.approvedCandidateId;
  }

  // A team vault stays "closed" while linked to a voting tile, and only counts
  // as "open" once that vote has closed with an approved result.
  function isVaultOpen(contract) {
    if (!isVaultContract(contract)) return false;
    return isConsensusApproved(getLinkedConsensusForContract(contract));
  }

  function refreshVaultMarkerState(contract) {
    if (!contract || !el.contractsLayer) return;
    var markerEl = el.contractsLayer.querySelector('[data-id="' + contract.id + '"]');
    if (markerEl) applyContractMarkerStyles(markerEl, contract);
  }

  function refreshBurnMarkerState(contract) {
    refreshVaultMarkerState(contract);
  }

  function refreshLinkedVaultForConsensus(consensus) {
    if (!consensus) return;
    var vault = getLinkedVaultForConsensus(consensus);
    if (vault) refreshVaultMarkerState(vault);
  }

  function detectAgreementSide(partnerItem, partnerType, centerX, centerY) {
    if (!partnerItem) return "right";
    var bounds = getBoardObjectBounds(partnerItem, partnerType || "staff-tile");
    if (!bounds) return "right";
    var tileCx = bounds.x + bounds.width / 2;
    var tileCy = bounds.y + bounds.height / 2;
    var dx = centerX - tileCx;
    var dy = centerY - tileCy;
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx >= 0 ? "right" : "left";
    }
    return dy >= 0 ? "bottom" : "top";
  }

  function unlinkContractAgreement(contract, staffTile) {
    if (!contract && staffTile) {
      contract = getLinkedContractForStaffTile(staffTile);
    }
    if (!staffTile && contract) {
      staffTile = getLinkedStaffTileForContract(contract);
    }
    var consensus = contract ? getLinkedConsensusForContract(contract) : null;
    if (contract) {
      contract.linkedStaffTileId = null;
      contract.linkedConsensusId = null;
      contract.agreementSide = null;
      contract.agreementOffsetX = null;
      contract.agreementOffsetY = null;
    }
    if (staffTile) {
      staffTile.linkedContractId = null;
    }
    if (consensus) {
      consensus.linkedVaultId = null;
      refreshVaultMarkerState(contract);
    }
    removeAgreementBubbleEl(contract && contract.id);
    syncAgreementLinkedClasses();
  }

  function unlinkAgreementsForStaffTile(staffTileId) {
    var staffTile = findStaffTileItem(staffTileId);
    if (!staffTile) return;
    unlinkContractAgreement(getLinkedContractForStaffTile(staffTile), staffTile);
  }

  function unlinkAgreementsForConsensus(consensusId) {
    var consensus = findConsensusItem(consensusId);
    if (!consensus) return;
    var vault = getLinkedVaultForConsensus(consensus);
    if (vault) {
      unlinkContractAgreement(vault);
    } else {
      consensus.linkedVaultId = null;
    }
  }

  function unlinkAgreementsForContract(contractOrId) {
    var contract =
      contractOrId && typeof contractOrId === "object"
        ? contractOrId
        : findContractItem(contractOrId);
    var contractId = contract ? contract.id : contractOrId;
    if (contract) {
      unlinkContractAgreement(contract, getLinkedStaffTileForContract(contract));
      return;
    }
    if (contractId) {
      removeAgreementBubbleEl(contractId);
      syncAgreementLinkedClasses();
    }
  }

  function layoutContractAgreementGroup(contract, partnerItem, partnerType, side) {
    if (!contract || !partnerItem) return;
    var partnerBounds = getBoardObjectBounds(partnerItem, partnerType || "staff-tile");
    if (!partnerBounds) return;
    var tileW = partnerBounds.width;
    var tileH = partnerBounds.height;
    var cw = contract.width || CONTRACT_MARKER_W;
    var ch = contract.height || CONTRACT_MARKER_H;
    var gap = AGREEMENT_BUBBLE_GAP;
    side = side || contract.agreementSide || "right";
    var offsetX;
    var offsetY;
    if (side === "left") {
      offsetX = -(cw + gap);
      offsetY = (tileH - ch) / 2;
    } else if (side === "top") {
      offsetX = (tileW - cw) / 2;
      offsetY = -(ch + gap);
    } else if (side === "bottom") {
      offsetX = (tileW - cw) / 2;
      offsetY = tileH + gap;
    } else {
      offsetX = tileW + gap;
      offsetY = (tileH - ch) / 2;
    }
    contract.agreementSide = side;
    contract.agreementOffsetX = offsetX;
    contract.agreementOffsetY = offsetY;
    contract.x = partnerBounds.x + offsetX;
    contract.y = partnerBounds.y + offsetY;
  }

  function syncContractToLinkedStaffTile(staffTile) {
    var contract = getLinkedContractForStaffTile(staffTile);
    if (!contract) return null;
    layoutContractAgreementGroup(contract, staffTile, "staff-tile", contract.agreementSide || "right");
    var markerEl = el.contractsLayer && el.contractsLayer.querySelector('[data-id="' + contract.id + '"]');
    if (markerEl) applyContractMarkerStyles(markerEl, contract);
    renderAgreementBubble(contract.id);
    return contract;
  }

  function syncVaultToLinkedConsensus(consensus) {
    var vault = getLinkedVaultForConsensus(consensus);
    if (!vault) return null;
    layoutContractAgreementGroup(vault, consensus, "consensus", vault.agreementSide || "right");
    refreshVaultMarkerState(vault);
    renderAgreementBubble(vault.id);
    return vault;
  }

  function agreementPaddedRects(contract, partnerItem, partnerType) {
    var tileBounds = getBoardObjectBounds(partnerItem, partnerType || "staff-tile");
    var contractBounds = getBoardObjectBounds(contract, "contract");
    if (!tileBounds || !contractBounds) return null;
    var staff = {
      x: tileBounds.x - AGREEMENT_STAFF_PAD,
      y: tileBounds.y - AGREEMENT_STAFF_PAD,
      w: tileBounds.width + AGREEMENT_STAFF_PAD * 2,
      h: tileBounds.height + AGREEMENT_STAFF_PAD * 2,
      r: AGREEMENT_TILE_RADIUS + AGREEMENT_STAFF_PAD,
    };
    var ctr = {
      x: contractBounds.x - AGREEMENT_CONTRACT_PAD,
      y: contractBounds.y - AGREEMENT_CONTRACT_PAD,
      w: contractBounds.width + AGREEMENT_CONTRACT_PAD * 2,
      h: contractBounds.height + AGREEMENT_CONTRACT_PAD * 2,
      r: AGREEMENT_TILE_RADIUS + AGREEMENT_CONTRACT_PAD,
    };
    return { staff: staff, contract: ctr };
  }

  function agreementGroupBounds(contract, partnerItem, partnerType) {
    var rects = agreementPaddedRects(contract, partnerItem, partnerType);
    if (!rects) return null;
    var margin = 4;
    var minX = Math.min(rects.staff.x, rects.contract.x) - margin;
    var minY = Math.min(rects.staff.y, rects.contract.y) - margin;
    var maxX = Math.max(rects.staff.x + rects.staff.w, rects.contract.x + rects.contract.w) + margin;
    var maxY = Math.max(rects.staff.y + rects.staff.h, rects.contract.y + rects.contract.h) + margin;
    return {
      x: minX,
      y: minY,
      width: maxX - minX,
      height: maxY - minY,
    };
  }

  function roundedRectPathString(x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    return (
      "M " + (x + r) + " " + y +
      " L " + (x + w - r) + " " + y +
      " Q " + (x + w) + " " + y + " " + (x + w) + " " + (y + r) +
      " L " + (x + w) + " " + (y + h - r) +
      " Q " + (x + w) + " " + (y + h) + " " + (x + w - r) + " " + (y + h) +
      " L " + (x + r) + " " + (y + h) +
      " Q " + x + " " + (y + h) + " " + x + " " + (y + h - r) +
      " L " + x + " " + (y + r) +
      " Q " + x + " " + y + " " + (x + r) + " " + y +
      " Z"
    );
  }

  function getAgreementOrientation(staffRect, contractRect) {
    var staffCx = staffRect.x + staffRect.w / 2;
    var staffCy = staffRect.y + staffRect.h / 2;
    var contractCx = contractRect.x + contractRect.w / 2;
    var contractCy = contractRect.y + contractRect.h / 2;
    var dx = contractCx - staffCx;
    var dy = contractCy - staffCy;
    if (Math.abs(dx) > Math.abs(dy)) {
      return dx >= 0 ? "right" : "left";
    }
    return dy >= 0 ? "bottom" : "top";
  }

  // Horizontal metaball neck: left rect A's right edge flows into right rect B.
  function buildHorizontalRightBlob(rectA, rectB, ox, oy) {
    var A = rectA;
    var B = rectB;
    if (A.x > B.x) {
      var swap = A;
      A = B;
      B = swap;
    }
    var f = function (x) {
      return Math.round((x - ox) * 100) / 100;
    };
    var g = function (y) {
      return Math.round((y - oy) * 100) / 100;
    };
    var clamp = function (v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    };

    var Ar = Math.min(A.r, A.w / 2, A.h / 2);
    var Br = Math.min(B.r, B.w / 2, B.h / 2);
    var ALeft = A.x;
    var ARight = A.x + A.w;
    var ATop = A.y;
    var ABot = A.y + A.h;
    var BLeft = B.x;
    var BRight = B.x + B.w;
    var BTop = B.y;
    var BBot = B.y + B.h;

    var overlapTop = Math.max(ATop, BTop);
    var overlapBot = Math.min(ABot, BBot);

    // If the rects overlap horizontally or barely share a vertical band, just
    // wrap their union as one rounded rectangle.
    if (BLeft <= ARight - 2 || overlapBot - overlapTop < 10) {
      var minX = Math.min(ALeft, BLeft);
      var minY = Math.min(ATop, BTop);
      var maxX = Math.max(ARight, BRight);
      var maxY = Math.max(ABot, BBot);
      return roundedRectPathString(
        f(minX),
        g(minY),
        maxX - minX,
        maxY - minY,
        14
      );
    }

    var gap = BLeft - ARight;
    // Relaxed necks: connect tile A's right edge to the contract's top and
    // bottom EDGES (wrapping its corners), easing horizontally so the join
    // flows like merging liquid instead of pinching to a narrow waist.
    var flare = clamp((overlapBot - overlapTop) * 0.05 + 2, 2, 7);
    var topA = clamp(BTop - flare, ATop + Ar, ABot - Ar);
    var botA = clamp(BBot + flare, ATop + Ar, ABot - Ar);
    if (topA > botA) {
      var mid = (topA + botA) / 2;
      topA = mid;
      botA = mid;
    }
    var ease = Math.max(gap, 12);
    var bJoin = Math.min(BLeft + Br, BRight - Br);

    var d = [];
    d.push("M " + f(ALeft + Ar) + " " + g(ATop));
    d.push("L " + f(ARight - Ar) + " " + g(ATop));
    d.push("Q " + f(ARight) + " " + g(ATop) + " " + f(ARight) + " " + g(ATop + Ar));
    d.push("L " + f(ARight) + " " + g(topA));
    // top neck: gentle shoulder flowing onto the contract's top edge
    d.push(
      "C " +
        f(ARight + ease * 0.7) + " " + g(topA) + " " +
        f(bJoin - ease * 0.45) + " " + g(BTop) + " " +
        f(bJoin) + " " + g(BTop)
    );
    d.push("L " + f(BRight - Br) + " " + g(BTop));
    d.push("Q " + f(BRight) + " " + g(BTop) + " " + f(BRight) + " " + g(BTop + Br));
    d.push("L " + f(BRight) + " " + g(BBot - Br));
    d.push("Q " + f(BRight) + " " + g(BBot) + " " + f(BRight - Br) + " " + g(BBot));
    d.push("L " + f(bJoin) + " " + g(BBot));
    // bottom neck: gentle shoulder flowing from the contract's bottom edge
    d.push(
      "C " +
        f(bJoin - ease * 0.45) + " " + g(BBot) + " " +
        f(ARight + ease * 0.7) + " " + g(botA) + " " +
        f(ARight) + " " + g(botA)
    );
    d.push("L " + f(ARight) + " " + g(ABot - Ar));
    d.push("Q " + f(ARight) + " " + g(ABot) + " " + f(ARight - Ar) + " " + g(ABot));
    d.push("L " + f(ALeft + Ar) + " " + g(ABot));
    d.push("Q " + f(ALeft) + " " + g(ABot) + " " + f(ALeft) + " " + g(ABot - Ar));
    d.push("L " + f(ALeft) + " " + g(ATop + Ar));
    d.push("Q " + f(ALeft) + " " + g(ATop) + " " + f(ALeft + Ar) + " " + g(ATop));
    d.push("Z");
    return d.join(" ");
  }

  // Vertical metaball neck: top rect A's bottom edge flows into bottom rect B.
  function buildVerticalBottomBlob(topRect, bottomRect, ox, oy) {
    var A = topRect;
    var B = bottomRect;
    if (A.y > B.y) {
      var swap = A;
      A = B;
      B = swap;
    }
    var f = function (x) {
      return Math.round((x - ox) * 100) / 100;
    };
    var g = function (y) {
      return Math.round((y - oy) * 100) / 100;
    };
    var clamp = function (v, lo, hi) {
      return Math.max(lo, Math.min(hi, v));
    };

    var Ar = Math.min(A.r, A.w / 2, A.h / 2);
    var Br = Math.min(B.r, B.w / 2, B.h / 2);
    var ALeft = A.x;
    var ARight = A.x + A.w;
    var ATop = A.y;
    var ABot = A.y + A.h;
    var BLeft = B.x;
    var BRight = B.x + B.w;
    var BTop = B.y;
    var BBot = B.y + B.h;

    var overlapLeft = Math.max(ALeft, BLeft);
    var overlapRight = Math.min(ARight, BRight);

    if (BBot <= ABot - 2 || overlapRight - overlapLeft < 10) {
      var minX = Math.min(ALeft, BLeft);
      var minY = Math.min(ATop, BTop);
      var maxX = Math.max(ARight, BRight);
      var maxY = Math.max(ABot, BBot);
      return roundedRectPathString(
        f(minX),
        g(minY),
        maxX - minX,
        maxY - minY,
        14
      );
    }

    var gap = BTop - ABot;
    var flare = clamp((overlapRight - overlapLeft) * 0.05 + 2, 2, 7);
    var leftA = clamp(BLeft - flare, ALeft + Ar, ARight - Ar);
    var rightA = clamp(BRight + flare, ALeft + Ar, ARight - Ar);
    if (leftA > rightA) {
      var mid = (leftA + rightA) / 2;
      leftA = mid;
      rightA = mid;
    }
    var ease = Math.max(gap, 12);
    var bJoin = Math.min(BTop + Br, BBot - Br);

    var d = [];
    d.push("M " + f(ALeft + Ar) + " " + g(ATop));
    d.push("L " + f(ARight - Ar) + " " + g(ATop));
    d.push("Q " + f(ARight) + " " + g(ATop) + " " + f(ARight) + " " + g(ATop + Ar));
    d.push("L " + f(ARight) + " " + g(ABot - Ar));
    d.push("Q " + f(ARight) + " " + g(ABot) + " " + f(ARight - Ar) + " " + g(ABot));
    d.push("L " + f(rightA) + " " + g(ABot));
    d.push(
      "C " +
        f(rightA) + " " + g(ABot + ease * 0.7) + " " +
        f(BRight) + " " + g(bJoin - ease * 0.45) + " " +
        f(BRight) + " " + g(bJoin)
    );
    d.push("L " + f(BRight) + " " + g(BBot - Br));
    d.push("Q " + f(BRight) + " " + g(BBot) + " " + f(BRight - Br) + " " + g(BBot));
    d.push("L " + f(BLeft + Br) + " " + g(BBot));
    d.push("Q " + f(BLeft) + " " + g(BBot) + " " + f(BLeft) + " " + g(BBot - Br));
    d.push("L " + f(BLeft) + " " + g(bJoin));
    d.push(
      "C " +
        f(BLeft) + " " + g(bJoin - ease * 0.45) + " " +
        f(leftA) + " " + g(ABot + ease * 0.7) + " " +
        f(leftA) + " " + g(ABot)
    );
    d.push("L " + f(ALeft + Ar) + " " + g(ABot));
    d.push("Q " + f(ALeft) + " " + g(ABot) + " " + f(ALeft) + " " + g(ABot - Ar));
    d.push("L " + f(ALeft) + " " + g(ATop + Ar));
    d.push("Q " + f(ALeft) + " " + g(ATop) + " " + f(ALeft + Ar) + " " + g(ATop));
    d.push("Z");
    return d.join(" ");
  }

  // Builds a single merged "liquid blob" outline that hugs both rounded
  // rectangles, joined by concave meniscus necks across the gap between them.
  function buildAgreementBlobPath(staffRect, contractRect, ox, oy) {
    var orientation = getAgreementOrientation(staffRect, contractRect);
    if (orientation === "right") {
      return buildHorizontalRightBlob(staffRect, contractRect, ox, oy);
    }
    if (orientation === "left") {
      return buildHorizontalRightBlob(contractRect, staffRect, ox, oy);
    }
    if (orientation === "bottom") {
      return buildVerticalBottomBlob(staffRect, contractRect, ox, oy);
    }
    return buildVerticalBottomBlob(contractRect, staffRect, ox, oy);
  }

  function removeAgreementBubbleEl(contractId) {
    if (!el.agreementsLayer || !contractId) return;
    var node = el.agreementsLayer.querySelector('[data-contract-id="' + contractId + '"]');
    if (node) node.remove();
  }

  function renderAgreementBubble(contractId) {
    if (!el.agreementsLayer) return;
    var contract = findContractItem(contractId);
    var partner = contract && getContractAgreementPartner(contract);
    if (!contract || !partner) {
      removeAgreementBubbleEl(contractId);
      return;
    }
    var rects = agreementPaddedRects(contract, partner.item, partner.type);
    var bounds = agreementGroupBounds(contract, partner.item, partner.type);
    if (!rects || !bounds) return;
    var pathD = buildAgreementBlobPath(rects.staff, rects.contract, bounds.x, bounds.y);

    var bubbleEl = el.agreementsLayer.querySelector('[data-contract-id="' + contractId + '"]');
    if (!bubbleEl) {
      bubbleEl = document.createElement("div");
      bubbleEl.className = "wb-agreement-bubble";
      bubbleEl.setAttribute("data-contract-id", contractId);
      bubbleEl.setAttribute("aria-hidden", "true");
      bubbleEl.innerHTML =
        '<svg class="wb-agreement-bubble-svg" xmlns="http://www.w3.org/2000/svg">' +
        '<path class="wb-agreement-bubble-fill"></path>' +
        '<path class="wb-agreement-bubble-outline"></path>' +
        "</svg>";
      el.agreementsLayer.appendChild(bubbleEl);
    }
    bubbleEl.style.left = bounds.x + "px";
    bubbleEl.style.top = bounds.y + "px";
    bubbleEl.style.width = bounds.width + "px";
    bubbleEl.style.height = bounds.height + "px";

    var svg = bubbleEl.querySelector("svg");
    if (svg) {
      svg.setAttribute("width", String(bounds.width));
      svg.setAttribute("height", String(bounds.height));
      svg.setAttribute("viewBox", "0 0 " + bounds.width + " " + bounds.height);
      var paths = bubbleEl.querySelectorAll("path");
      for (var i = 0; i < paths.length; i++) {
        paths[i].setAttribute("d", pathD);
      }
    }
  }

  function renderAllAgreementBubbles() {
    if (!el.agreementsLayer) return;
    el.agreementsLayer.innerHTML = "";
    (board.contracts || []).forEach(function (contract) {
      if (contract.linkedStaffTileId || contract.linkedConsensusId) {
        renderAgreementBubble(contract.id);
      }
    });
    syncAgreementLinkedClasses();
  }

  function syncAgreementLinkedClasses() {
    document.querySelectorAll(".wb-contract-marker.is-agreement-linked").forEach(function (marker) {
      marker.classList.remove("is-agreement-linked");
    });
    document.querySelectorAll(".wb-staff-tile.is-agreement-linked").forEach(function (tile) {
      tile.classList.remove("is-agreement-linked");
    });
    document.querySelectorAll(".wb-consensus-marker.is-agreement-linked").forEach(function (marker) {
      marker.classList.remove("is-agreement-linked");
    });
    (board.contracts || []).forEach(function (contract) {
      if (contract.linkedStaffTileId) {
        var markerEl =
          el.contractsLayer && el.contractsLayer.querySelector('[data-id="' + contract.id + '"]');
        if (markerEl) markerEl.classList.add("is-agreement-linked");
        var tileEl =
          el.staffLayer &&
          el.staffLayer.querySelector('.wb-staff-tile[data-id="' + contract.linkedStaffTileId + '"]');
        if (tileEl) tileEl.classList.add("is-agreement-linked");
      }
      if (contract.linkedConsensusId) {
        var vaultEl =
          el.contractsLayer && el.contractsLayer.querySelector('[data-id="' + contract.id + '"]');
        if (vaultEl) vaultEl.classList.add("is-agreement-linked");
        var consensusEl =
          el.consensusLayer &&
          el.consensusLayer.querySelector('.wb-consensus-marker[data-id="' + contract.linkedConsensusId + '"]');
        if (consensusEl) consensusEl.classList.add("is-agreement-linked");
      }
    });
  }

  function contractAgreementCenter(contract) {
    var cw = contract.width || CONTRACT_MARKER_W;
    var ch = contract.height || CONTRACT_MARKER_H;
    return {
      x: contract.x + cw / 2,
      y: contract.y + ch / 2,
    };
  }

  function findStaffTileAtPoint(worldX, worldY, opts) {
    opts = opts || {};
    var match = null;
    (board.staffTiles || []).forEach(function (tile) {
      if (opts.excludeStaffTileId && tile.id === opts.excludeStaffTileId) return;
      var bounds = getBoardObjectBounds(tile, "staff-tile");
      if (!bounds) return;
      if (
        worldX >= bounds.x &&
        worldX <= bounds.x + bounds.width &&
        worldY >= bounds.y &&
        worldY <= bounds.y + bounds.height
      ) {
        match = tile;
      }
    });
    return match;
  }

  function findConsensusAtPoint(worldX, worldY, opts) {
    opts = opts || {};
    var match = null;
    (board.consensus || []).forEach(function (consensus) {
      if (opts.excludeConsensusId && consensus.id === opts.excludeConsensusId) return;
      var bounds = getBoardObjectBounds(consensus, "consensus");
      if (!bounds) return;
      if (
        worldX >= bounds.x &&
        worldX <= bounds.x + bounds.width &&
        worldY >= bounds.y &&
        worldY <= bounds.y + bounds.height
      ) {
        match = consensus;
      }
    });
    return match;
  }

  function linkContractToStaffTile(contract, staffTile) {
    if (!contract || !staffTile) return false;
    var center = contractAgreementCenter(contract);
    var side = detectAgreementSide(staffTile, "staff-tile", center.x, center.y);
    if (contract.linkedStaffTileId === staffTile.id) {
      layoutContractAgreementGroup(contract, staffTile, "staff-tile", side);
      renderAgreementBubble(contract.id);
      return true;
    }

    unlinkAgreementsForContract(contract.id);
    unlinkAgreementsForStaffTile(staffTile.id);

    contract.linkedStaffTileId = staffTile.id;
    staffTile.linkedContractId = contract.id;
    layoutContractAgreementGroup(contract, staffTile, "staff-tile", side);

    var markerEl = el.contractsLayer && el.contractsLayer.querySelector('[data-id="' + contract.id + '"]');
    if (markerEl) applyContractMarkerStyles(markerEl, contract);
    renderAgreementBubble(contract.id);
    syncAgreementLinkedClasses();
    scheduleSave();
    return true;
  }

  function linkVaultToConsensus(vault, consensus) {
    if (!vault || !consensus) return false;
    var center = contractAgreementCenter(vault);
    var side = detectAgreementSide(consensus, "consensus", center.x, center.y);
    if (vault.linkedConsensusId === consensus.id) {
      layoutContractAgreementGroup(vault, consensus, "consensus", side);
      renderAgreementBubble(vault.id);
      return true;
    }

    unlinkAgreementsForContract(vault.id);
    unlinkAgreementsForConsensus(consensus.id);

    vault.linkedConsensusId = consensus.id;
    consensus.linkedVaultId = vault.id;
    layoutContractAgreementGroup(vault, consensus, "consensus", side);

    refreshVaultMarkerState(vault);
    renderAgreementBubble(vault.id);
    syncAgreementLinkedClasses();
    scheduleSave();
    return true;
  }

  function isContractGroupedWithPartner(contract, partnerItem, partnerType) {
    if (!contract || !partnerItem) return false;
    var bounds = agreementGroupBounds(contract, partnerItem, partnerType);
    if (!bounds) return false;
    var center = contractAgreementCenter(contract);
    return (
      center.x >= bounds.x &&
      center.x <= bounds.x + bounds.width &&
      center.y >= bounds.y &&
      center.y <= bounds.y + bounds.height
    );
  }

  function tryContractAgreementDrop(contract) {
    if (!contract) return false;
    var center = contractAgreementCenter(contract);

    // Team vaults connect to voting tiles (consensus markers) the same way
    // contracts connect to people profile tiles.
    if (isVaultContract(contract)) {
      var consensus = findConsensusAtPoint(center.x, center.y);
      if (consensus) {
        return linkVaultToConsensus(contract, consensus);
      }
      if (contract.linkedConsensusId) {
        var linkedConsensus = getLinkedConsensusForContract(contract);
        if (linkedConsensus) {
          if (isContractGroupedWithPartner(contract, linkedConsensus, "consensus")) {
            var snapSide = detectAgreementSide(linkedConsensus, "consensus", center.x, center.y);
            layoutContractAgreementGroup(contract, linkedConsensus, "consensus", snapSide);
            refreshVaultMarkerState(contract);
            renderAgreementBubble(contract.id);
            scheduleSave();
            return true;
          }
          unlinkContractAgreement(contract, null);
          scheduleSave();
          return true;
        }
      }
    }

    var staffTile = findStaffTileAtPoint(center.x, center.y);
    if (staffTile) {
      return linkContractToStaffTile(contract, staffTile);
    }
    if (contract.linkedStaffTileId) {
      var linkedTile = getLinkedStaffTileForContract(contract);
      if (linkedTile) {
        if (isContractGroupedWithPartner(contract, linkedTile, "staff-tile")) {
          var snapCenter = contractAgreementCenter(contract);
          var staffSnapSide = detectAgreementSide(linkedTile, "staff-tile", snapCenter.x, snapCenter.y);
          layoutContractAgreementGroup(contract, linkedTile, "staff-tile", staffSnapSide);
          renderAgreementBubble(contract.id);
          var markerEl =
            el.contractsLayer && el.contractsLayer.querySelector('[data-id="' + contract.id + '"]');
          if (markerEl) applyContractMarkerStyles(markerEl, contract);
          scheduleSave();
          return true;
        }
        unlinkContractAgreement(contract, linkedTile);
        scheduleSave();
        return true;
      }
    }
    return false;
  }

  function updateContractAgreementDragPreview(contract) {
    if (!contract || !contractDrag || !contractDrag.moved) {
      clearContractDropTargetHighlight();
      return;
    }
    if (contract.linkedStaffTileId || contract.linkedConsensusId) {
      clearContractDropTargetHighlight();
      return;
    }
    var center = contractAgreementCenter(contract);
    if (isVaultContract(contract)) {
      var consensus = findConsensusAtPoint(center.x, center.y);
      if (consensus) {
        setConsensusDropTargetHighlight(consensus.id);
        return;
      }
    }
    var targetTile = findStaffTileAtPoint(center.x, center.y);
    setContractDropTargetHighlight(targetTile && targetTile.id);
  }

  function generateConsensusId() {
    return "cns-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findConsensusItem(id) {
    return (board.consensus || []).find(function (c) {
      return c.id === id;
    });
  }

  function isDemocraticVoteSystem(systemId) {
    return systemId === "democratic-plus" || systemId === "democratic";
  }

  function isOtherSubjectVote(item) {
    return !!(item && item.voteSubjectType === "other");
  }

  function consensusCandidateCount(item) {
    if (isOtherSubjectVote(item)) {
      return Math.max(1, (item.voteOptions || []).length);
    }
    return Math.max(1, (item.participants || []).length);
  }

  function ensureConsensusParticipants(item) {
    if (!item.participants) item.participants = [];
    if (!item.ballots) item.ballots = {};
    return item.participants;
  }

  function findSelfTeamMember() {
    if (!team || !team.members) return null;
    for (var i = 0; i < team.members.length; i++) {
      if (team.members[i].id === "u-self") return team.members[i];
    }
    return null;
  }

  function participantReputationLabel(participant) {
    var rankLabel = "";
    if (window.StarlingSession && window.StarlingSession.getRankLabel) {
      rankLabel = window.StarlingSession.getRankLabel({ rank: participant.rank });
    }
    if (!rankLabel) rankLabel = "Member";
    if (window.StarlingCredibility && participant.credibility) {
      var cred = window.StarlingCredibility.normalize(participant.credibility);
      if (cred.stars > 0) {
        var tierName =
          window.StarlingCredibility.TIER_LABELS &&
          window.StarlingCredibility.TIER_LABELS[cred.tier]
            ? window.StarlingCredibility.TIER_LABELS[cred.tier]
            : cred.tier;
        return rankLabel + " · " + cred.stars + " " + tierName + " star" + (cred.stars === 1 ? "" : "s");
      }
    }
    return rankLabel;
  }

  function buildParticipantFromSession() {
    if (!window.StarlingSession || !window.StarlingSession.getUser) return null;
    var user = window.StarlingSession.getUser();
    if (!user || !user.name) return null;
    var member = findSelfTeamMember();
    var emoji = member && member.emoji ? member.emoji : user.name.charAt(0).toUpperCase();
    return {
      id: "u-self",
      name: user.name,
      emoji: emoji,
      color: (member && member.color) || "#000000",
      rank: user.rank || (window.StarlingSession.DEFAULT_RANK || "voter"),
      credibility: user.credibility || null,
      joinedAt: new Date().toISOString(),
    };
  }

  function isCurrentUserParticipant(item) {
    return ensureConsensusParticipants(item).some(function (p) {
      return p.id === "u-self";
    });
  }

  function participantFromDemoMember(member) {
    return {
      id: member.id,
      name: member.name,
      emoji: member.emoji,
      color: member.color,
      rank: member.rank,
      credibility: member.credibility,
      joinedAt: new Date().toISOString(),
    };
  }

  function seedConsensusDemoParticipants(item) {
    if (!item || !isDemocraticVoteSystem(item.systemId)) return false;
    var participants = ensureConsensusParticipants(item);
    if (!participants.length) return false;

    var demoMembers = [];
    if (window.StarlingUserTeams && window.StarlingUserTeams.getDemoChatMembers) {
      demoMembers = window.StarlingUserTeams.getDemoChatMembers();
    }
    if (!demoMembers.length) return false;

    var changed = false;
    var added = 0;
    for (var i = 0; i < demoMembers.length && added < 4; i++) {
      var member = demoMembers[i];
      if (!member || !member.id || member.id === "u-self") continue;
      if (
        participants.some(function (p) {
          return p.id === member.id;
        })
      ) {
        continue;
      }
      participants.push(participantFromDemoMember(member));
      added++;
      changed = true;
    }
    if (changed) expandDemocraticVoteMarker(item);
    return changed;
  }

  function addParticipantToConsensus(item, participant) {
    if (!item || !participant || !participant.id) return false;
    var participants = ensureConsensusParticipants(item);
    if (
      participants.some(function (p) {
        return p.id === participant.id;
      })
    ) {
      return false;
    }
    participants.push(participant);
    seedConsensusDemoParticipants(item);
    expandDemocraticVoteMarker(item);
    scheduleSave();
    return true;
  }

  function consensusSignupUrl(consensusId) {
    var params = new URLSearchParams();
    params.set("return", "priority-whiteboard.html");
    var wb = getParams();
    if (wb.teamId) params.set("id", wb.teamId);
    if (wb.priorityId) params.set("priority", wb.priorityId);
    if (consensusId) params.set("consensus", consensusId);
    return "auth.html?" + params.toString() + "#signup";
  }

  function handleConsensusSignup(item) {
    if (!item || !isDemocraticVoteSystem(item.systemId)) return false;
    ensureConsensusVoteClosed(item);
    if (isConsensusVoteClosed(item)) return false;
    var participant = buildParticipantFromSession();
    if (participant) {
      if (addParticipantToConsensus(item, participant)) {
        renderConsensusMarker(item);
        selectConsensusMarker(item.id);
      }
      return true;
    }
    window.location.href = consensusSignupUrl(item.id);
    return true;
  }

  function processConsensusSignupReturn() {
    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch (e) {
      return false;
    }
    var consensusId = params.get("consensus");
    if (!consensusId) return false;
    var participant = buildParticipantFromSession();
    if (!participant) return false;
    var item = findConsensusItem(consensusId);
    if (!item || !isDemocraticVoteSystem(item.systemId)) return false;
    var changed = addParticipantToConsensus(item, participant);
    if (changed) {
      renderConsensusMarker(item);
      selectConsensusMarker(item.id);
      scheduleSave();
    }
    params.delete("consensus");
    var newQs = params.toString();
    history.replaceState(null, "", window.location.pathname + (newQs ? "?" + newQs : ""));
    return changed;
  }

  function democraticVotePanelWidth(item) {
    var count = consensusCandidateCount(item);
    var addCol = isOtherSubjectVote(item) ? DEMOCRATIC_VOTE_ADD_COL_W + DEMOCRATIC_VOTE_CARD_GAP : 0;
    return Math.max(
      DEMOCRATIC_VOTE_MIN_W,
      DEMOCRATIC_VOTE_PAD * 2 +
        count * DEMOCRATIC_VOTE_CARD_W +
        (count - 1) * DEMOCRATIC_VOTE_CARD_GAP +
        addCol
    );
  }

  function democraticVotePanelHeight() {
    return (
      DEMOCRATIC_VOTE_HEADER_H +
      DEMOCRATIC_VOTE_CARD_H +
      DEMOCRATIC_VOTE_FOOTER_H +
      DEMOCRATIC_VOTE_PAD
    );
  }

  function democraticVotePanelScale(item) {
    var naturalW = democraticVotePanelWidth(item);
    var naturalH = democraticVotePanelHeight();
    var w = item.width || naturalW;
    var h = item.height || naturalH;
    if (!naturalW || !naturalH) return 1;
    return Math.min(1, w / naturalW, h / naturalH);
  }

  function consensusMarkerScale(item) {
    var w = item.width || CONSENSUS_MARKER_W;
    var h = item.height || CONSENSUS_MARKER_H;
    return Math.max(0.22, Math.min(1, w / CONSENSUS_MARKER_W, h / CONSENSUS_MARKER_H));
  }

  function applyConsensusVotePanelScale(markerEl, item) {
    var scale = democraticVotePanelScale(item);
    var shell = markerEl.querySelector(".wb-consensus-shell");
    if (!shell) return;
    shell.style.setProperty("--wb-vote-scale", String(scale));
    applyObjectMoveBarScale(shell, scale);

    var iconWrap = markerEl.querySelector(".wb-consensus-vote-header-icon");
    if (iconWrap) {
      var svg = iconWrap.querySelector("svg");
      if (svg) {
        var iconSize = Math.max(11, Math.round(18 * scale));
        svg.setAttribute("width", String(iconSize));
        svg.setAttribute("height", String(iconSize));
      }
    }
  }

  function shouldShowDemocraticVotePanel(item) {
    if (!isDemocraticVoteSystem(item.systemId)) return false;
    if (isOtherSubjectVote(item)) {
      return (item.voteOptions || []).length > 0;
    }
    return (item.participants || []).length > 0;
  }

  function expandDemocraticVoteMarker(item) {
    if (!shouldShowDemocraticVotePanel(item)) return;
    item.width = democraticVotePanelWidth(item);
    item.height = democraticVotePanelHeight();
  }

  function getConsensusVoteCounts(item) {
    var counts = {};
    if (isOtherSubjectVote(item)) {
      (item.voteOptions || []).forEach(function (option) {
        if (option && option.id) counts[option.id] = 0;
      });
    } else {
      ensureConsensusParticipants(item).forEach(function (p) {
        counts[p.id] = 0;
      });
    }
    Object.keys(item.ballots || {}).forEach(function (voterId) {
      var candidateId = item.ballots[voterId];
      if (counts[candidateId] !== undefined) counts[candidateId]++;
    });
    return counts;
  }

  function getConsensusTotalVotes(item) {
    return Object.keys(item.ballots || {}).length;
  }

  function clampConsensusVoteDurationMs(ms) {
    var value = parseInt(ms, 10);
    if (isNaN(value)) value = CONSENSUS_DEFAULT_VOTE_DURATION_MS;
    return Math.max(
      CONSENSUS_VOTE_DURATION_MIN_MS,
      Math.min(CONSENSUS_VOTE_DURATION_MAX_MS, value)
    );
  }

  function getConsensusVoteClosesAt(item) {
    if (!item || !item.voteStartsAt || !item.voteDurationMs) return null;
    return new Date(new Date(item.voteStartsAt).getTime() + item.voteDurationMs);
  }

  function isConsensusVoteClosed(item) {
    if (!item) return false;
    if (item.voteClosed) return true;
    var closesAt = getConsensusVoteClosesAt(item);
    if (!closesAt) return false;
    return Date.now() >= closesAt.getTime();
  }

  function resolveConsensusApprovedCandidateId(item) {
    var voteCounts = getConsensusVoteCounts(item);
    var totalVotes = getConsensusTotalVotes(item);
    if (!totalVotes) return null;

    var candidateIds = [];
    if (isOtherSubjectVote(item)) {
      (item.voteOptions || []).forEach(function (option) {
        if (option && option.id) candidateIds.push(option.id);
      });
    } else {
      ensureConsensusParticipants(item).forEach(function (participant) {
        if (participant && participant.id) candidateIds.push(participant.id);
      });
    }

    var thresholdWinners = candidateIds.filter(function (candidateId) {
      return isConsensusVoteWinner(
        voteCounts[candidateId] || 0,
        totalVotes,
        item.systemId
      );
    });
    if (thresholdWinners.length === 1) return thresholdWinners[0];

    var bestId = null;
    var bestCount = -1;
    candidateIds.forEach(function (candidateId) {
      var count = voteCounts[candidateId] || 0;
      if (count > bestCount) {
        bestCount = count;
        bestId = candidateId;
      }
    });
    return bestCount > 0 ? bestId : null;
  }

  function ensureConsensusVoteClosed(item) {
    if (!item || item.voteClosed || !isConsensusVoteClosed(item)) return false;
    item.voteClosed = true;
    item.voteClosedAt = new Date().toISOString();
    item.approvedCandidateId = resolveConsensusApprovedCandidateId(item);
    if (item.linkedVaultId) refreshLinkedVaultForConsensus(item);
    scheduleSave();
    return true;
  }

  function consensusVoteShowsResults(item) {
    ensureConsensusVoteClosed(item);
    return isConsensusVoteClosed(item) || currentUserHasVoted(item);
  }

  function consensusVoteCanCast(item) {
    ensureConsensusVoteClosed(item);
    return !isConsensusVoteClosed(item) && !currentUserHasVoted(item);
  }

  function formatConsensusVoteDuration(ms) {
    if (ms < 3600000) {
      var minutes = Math.max(1, Math.round(ms / 60000));
      return minutes + " minute" + (minutes === 1 ? "" : "s");
    }
    if (ms < 86400000) {
      var hours = Math.floor(ms / 3600000);
      var mins = Math.round((ms % 3600000) / 60000);
      if (!mins) return hours + " hour" + (hours === 1 ? "" : "s");
      return hours + "h " + mins + "m";
    }
    var days = Math.round(ms / 86400000);
    return days + " day" + (days === 1 ? "" : "s");
  }

  function formatConsensusVoteRemaining(ms) {
    return "Closes in " + formatConsensusVoteDuration(ms);
  }

  function updateConsensusVoteDeadlineEl(markerEl, item) {
    var deadlineEl = markerEl.querySelector(".wb-consensus-vote-deadline");
    if (!deadlineEl) return;
    ensureConsensusVoteClosed(item);
    if (isConsensusVoteClosed(item)) {
      deadlineEl.textContent = item.approvedCandidateId
        ? "Voting closed · result approved"
        : "Voting closed";
      deadlineEl.classList.add("is-closed");
      deadlineEl.hidden = false;
      return;
    }
    deadlineEl.classList.remove("is-closed");
    var closesAt = getConsensusVoteClosesAt(item);
    if (!closesAt) {
      deadlineEl.textContent = "";
      deadlineEl.hidden = true;
      return;
    }
    var remaining = closesAt.getTime() - Date.now();
    if (remaining <= 0) {
      deadlineEl.textContent = "Voting closed";
      deadlineEl.hidden = false;
      return;
    }
    deadlineEl.textContent = formatConsensusVoteRemaining(remaining);
    deadlineEl.hidden = false;
  }

  function tickConsensusVoteExpiry() {
    if (!board || !board.consensus || !board.consensus.length) return;
    var changed = false;
    board.consensus.forEach(function (item) {
      if (ensureConsensusVoteClosed(item)) changed = true;
    });
    if (!changed) {
      (board.consensus || []).forEach(function (item) {
        if (!item || !item.voteStartsAt || isConsensusVoteClosed(item)) return;
        var markerEl = el.consensusLayer
          ? el.consensusLayer.querySelector('[data-id="' + item.id + '"]')
          : null;
        if (markerEl) updateConsensusVoteDeadlineEl(markerEl, item);
      });
      return;
    }
    renderAllConsensusMarkers();
  }

  function startConsensusExpiryTimer() {
    if (consensusExpiryTimer) return;
    consensusExpiryTimer = window.setInterval(tickConsensusVoteExpiry, 30000);
  }

  function currentUserHasVoted(item) {
    return !!(item.ballots && item.ballots["u-self"]);
  }

  function castConsensusVote(item, candidateId) {
    if (!item || !candidateId) return false;
    if (blockIfDelegated("consensus")) return false;
    ensureConsensusVoteClosed(item);
    if (isConsensusVoteClosed(item)) return false;
    if (isOtherSubjectVote(item)) {
      if (
        !(item.voteOptions || []).some(function (option) {
          return option && option.id === candidateId;
        })
      ) {
        return false;
      }
    } else {
      if (!isCurrentUserParticipant(item)) return false;
      if (
        !ensureConsensusParticipants(item).some(function (p) {
          return p.id === candidateId;
        })
      ) {
        return false;
      }
    }
    if (!item.ballots) item.ballots = {};
    item.ballots = applyProxyBallots(item.ballots, "consensus", "u-self", candidateId);
    scheduleSave();
    return true;
  }

  function consensusOptionMediaHtml(option) {
    if (option && option.image) {
      return (
        '<img class="wb-consensus-candidate-option-photo" src="' +
        escapeHtml(option.image) +
        '" alt="" loading="lazy" decoding="async" />'
      );
    }
    return (
      '<span class="wb-consensus-candidate-avatar" style="background:#000000">' +
      escapeHtml(pollOptionThumb(option)) +
      "</span>"
    );
  }

  function consensusOptionPhotoBtnHtml(option, allowEdit) {
    if (!allowEdit) return consensusOptionMediaHtml(option);
    var label = escapeHtml(option.title || "Option");
    return (
      '<button type="button" class="wb-consensus-option-photo-btn" data-option-id="' +
      escapeHtml(option.id) +
      '" aria-label="Change photo for ' +
      label +
      '" title="Change photo">' +
      consensusOptionMediaHtml(option) +
      '<span class="wb-consensus-option-photo-edit" aria-hidden="true">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>' +
      '<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>' +
      "</svg>" +
      "</span>" +
      "</button>"
    );
  }

  function readConsensusImageFile(file, onLoad) {
    if (!file || !onLoad) return;
    if (!file.type || file.type.indexOf("image/") !== 0) return;
    if (file.size > CONSENSUS_IMAGE_MAX_BYTES) {
      window.alert("Please choose an image under 1.5 MB.");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      onLoad(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function ensureConsensusVoteOptions(item) {
    if (!item.voteOptions) item.voteOptions = [];
    return item.voteOptions;
  }

  function addConsensusVoteOption(item, title, imageData) {
    ensureConsensusVoteClosed(item);
    if (isConsensusVoteClosed(item)) return null;
    var id = generatePollOptionId();
    var option = {
      id: id,
      title: title,
      description: "",
      thumb: pollOptionThumb({ id: id }),
    };
    if (imageData) option.image = imageData;
    ensureConsensusVoteOptions(item).push(option);
    expandDemocraticVoteMarker(item);
    scheduleSave();
    return option;
  }

  function updateConsensusVoteOptionImage(item, optionId, imageData) {
    var option = ensureConsensusVoteOptions(item).find(function (opt) {
      return opt && opt.id === optionId;
    });
    if (!option) return false;
    if (imageData) option.image = imageData;
    else delete option.image;
    scheduleSave();
    return true;
  }

  function consensusAddOptionFormHtml() {
    return (
      '<form class="wb-consensus-add-option-form" hidden>' +
      '<label class="wb-consensus-add-option-photo" title="Add picture">' +
      '<input type="file" class="wb-consensus-add-option-photo-input" accept="image/*" hidden />' +
      '<span class="wb-consensus-add-option-photo-preview" aria-hidden="true">🖼</span>' +
      "</label>" +
      '<input type="text" class="wb-consensus-add-option-title" placeholder="Option name" required maxlength="80" />' +
      '<div class="wb-consensus-add-option-actions">' +
      '<button type="submit" class="wb-consensus-add-option-submit">Add</button>' +
      '<button type="button" class="wb-consensus-add-option-cancel" aria-label="Cancel">×</button>' +
      "</div>" +
      "</form>" +
      '<button type="button" class="wb-consensus-add-option-btn" aria-label="Add vote option" title="Add option">+</button>' +
      '<input type="file" class="wb-consensus-option-photo-input" accept="image/*" hidden />'
    );
  }

  function renderConsensusOptionCards(listEl, item) {
    var voteCounts = getConsensusVoteCounts(item);
    var totalVotes = getConsensusTotalVotes(item);
    var showResults = consensusVoteShowsResults(item);
    var userVote = item.ballots && item.ballots["u-self"];
    var canVote = consensusVoteCanCast(item);
    var closed = isConsensusVoteClosed(item);
    var allowPhotoEdit = !closed;

    (item.voteOptions || []).forEach(function (option, index) {
      if (!option || !option.id) return;
      var card = document.createElement("article");
      card.className = "wb-consensus-candidate-card";
      if (showResults && userVote === option.id) card.classList.add("is-user-choice");
      card.setAttribute("data-participant-id", option.id);
      card.style.background = candidateCardColor(index);

      var voteCount = voteCounts[option.id] || 0;
      var pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
      var isApproved = closed && item.approvedCandidateId === option.id;
      var isWinner = isApproved
        ? true
        : showResults && isConsensusVoteWinner(voteCount, totalVotes, item.systemId);
      if (isWinner) card.classList.add("is-winner");

      card.innerHTML =
        (isWinner ? winnerTickHtml(isApproved ? "Approved" : "Winner") : "") +
        '<div class="wb-consensus-candidate-photo">' +
        consensusOptionPhotoBtnHtml(option, allowPhotoEdit) +
        "</div>" +
        '<p class="wb-consensus-candidate-name">' +
        escapeHtml(option.title || "Option") +
        "</p>" +
        '<p class="wb-consensus-candidate-rep">Vote option</p>' +
        (canVote
          ? '<button type="button" class="wb-consensus-vote-btn">Vote</button>'
          : "") +
        (showResults
          ? '<div class="wb-consensus-vote-results">' +
            '<span class="wb-consensus-vote-pct">' +
            escapeHtml(String(pct)) +
            "%</span>" +
            '<span class="wb-consensus-vote-count">' +
            escapeHtml(String(voteCount)) +
            " vote" +
            (voteCount === 1 ? "" : "s") +
            "</span>" +
            "</div>"
          : "");

      listEl.appendChild(card);
    });
  }

  function candidateCardColor(index) {
    return CANDIDATE_CARD_COLORS[index % CANDIDATE_CARD_COLORS.length];
  }

  function isConsensusVoteWinner(voteCount, totalVotes, systemId) {
    if (!totalVotes) return false;
    var pct = (voteCount / totalVotes) * 100;
    if (systemId === "democratic-plus") return pct >= 70;
    return pct > 50;
  }

  function winnerTickHtml(label) {
    return (
      '<span class="wb-winner-tick" aria-label="' +
      escapeHtml(label || "Winner") +
      '">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M20 6 9 17l-5-5"/>' +
      "</svg>" +
      "</span>"
    );
  }

  function renderConsensusCandidates(markerEl, item) {
    var listEl = markerEl.querySelector(".wb-consensus-candidates");
    if (!listEl) return;

    if (isOtherSubjectVote(item)) {
      listEl.innerHTML = "";
      renderConsensusOptionCards(listEl, item);
      var signupBtnOther = markerEl.querySelector(".wb-consensus-signup-btn");
      if (signupBtnOther) signupBtnOther.hidden = true;
      var optionsActions = markerEl.querySelector(".wb-consensus-options-actions");
      if (optionsActions) optionsActions.hidden = isConsensusVoteClosed(item);
      return;
    }

    var participants = ensureConsensusParticipants(item);
    var voteCounts = getConsensusVoteCounts(item);
    var totalVotes = getConsensusTotalVotes(item);
    var showResults = consensusVoteShowsResults(item);
    var userVote = item.ballots && item.ballots["u-self"];
    var canVote = consensusVoteCanCast(item) && isCurrentUserParticipant(item);
    var closed = isConsensusVoteClosed(item);

    listEl.innerHTML = "";
    participants.forEach(function (participant, index) {
      var card = document.createElement("article");
      card.className = "wb-consensus-candidate-card";
      if (showResults && userVote === participant.id) card.classList.add("is-user-choice");
      card.setAttribute("data-participant-id", participant.id);
      card.style.background = candidateCardColor(index);

      var avatarHtml = "";
      if (window.StarlingCredibility && window.StarlingCredibility.buildAvatarHtml) {
        avatarHtml = window.StarlingCredibility.buildAvatarHtml({
          emoji: participant.emoji,
          background: participant.color || "#000000",
          credibility: participant.credibility,
          size: "md",
          className: "wb-consensus-candidate-avatar",
        });
      } else {
        avatarHtml =
          '<span class="wb-consensus-candidate-avatar" style="background:' +
          escapeHtml(participant.color || "#000000") +
          '">' +
          escapeHtml(participant.emoji || "?") +
          "</span>";
      }

      var voteCount = voteCounts[participant.id] || 0;
      var pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
      var isApproved = closed && item.approvedCandidateId === participant.id;
      var isWinner = isApproved
        ? true
        : showResults && isConsensusVoteWinner(voteCount, totalVotes, item.systemId);
      if (isWinner) card.classList.add("is-winner");

      card.innerHTML =
        (isWinner ? winnerTickHtml(isApproved ? "Approved" : "Winner") : "") +
        '<div class="wb-consensus-candidate-photo">' +
        avatarHtml +
        "</div>" +
        '<p class="wb-consensus-candidate-name">' +
        escapeHtml(participant.name || "Member") +
        "</p>" +
        '<p class="wb-consensus-candidate-rep">' +
        escapeHtml(participantReputationLabel(participant)) +
        "</p>" +
        (canVote
          ? '<button type="button" class="wb-consensus-vote-btn">Vote</button>'
          : "") +
        (showResults
          ? '<div class="wb-consensus-vote-results">' +
            '<span class="wb-consensus-vote-pct">' +
            escapeHtml(String(pct)) +
            "%</span>" +
            '<span class="wb-consensus-vote-count">' +
            escapeHtml(String(voteCount)) +
            " vote" +
            (voteCount === 1 ? "" : "s") +
            "</span>" +
            "</div>"
          : "");

      listEl.appendChild(card);
    });

    var signupBtn = markerEl.querySelector(".wb-consensus-signup-btn");
    if (signupBtn) {
      var joined = isCurrentUserParticipant(item);
      if (closed) {
        signupBtn.hidden = true;
      } else {
        signupBtn.hidden = false;
        if (joined) {
          signupBtn.textContent = "Joined";
          signupBtn.classList.add("is-joined");
          signupBtn.setAttribute("aria-disabled", "true");
        } else {
          signupBtn.textContent = "Sign up";
          signupBtn.classList.remove("is-joined");
          signupBtn.removeAttribute("aria-disabled");
        }
      }
    }
  }

  function ensureConsensusMarkerLayout(item) {
    if (!item) return;
    if (shouldShowDemocraticVotePanel(item)) {
      if (!item.width || item.width < DEMOCRATIC_VOTE_MIN_W) {
        item.width = democraticVotePanelWidth(item);
      }
      if (!item.height || item.height < DEMOCRATIC_VOTE_MIN_H) {
        item.height = democraticVotePanelHeight();
      }
      return;
    }
    if (!item.height || item.height < CONSENSUS_MARKER_H) {
      item.height = CONSENSUS_MARKER_H;
    }
    if (!item.width) item.width = CONSENSUS_MARKER_W;
  }

  function consensusMarkerIconSize(item) {
    var h = item.height || CONSENSUS_MARKER_H;
    return Math.max(16, Math.round(h * 0.62));
  }

  function consensusMarkerTitleSize(item) {
    var h = item.height || CONSENSUS_MARKER_H;
    return Math.max(9, Math.round(h * 0.22));
  }

  function consensusMarkerVoteSize(item) {
    var h = item.height || CONSENSUS_MARKER_H;
    return Math.max(8, Math.round(h * 0.18));
  }

  function applyConsensusMarkerStyles(markerEl, item) {
    var isVotePanel = shouldShowDemocraticVotePanel(item);
    var width = item.width || (isVotePanel ? democraticVotePanelWidth(item) : CONSENSUS_MARKER_W);
    var height = item.height || (isVotePanel ? democraticVotePanelHeight() : CONSENSUS_MARKER_H);
    markerEl.style.left = item.x + "px";
    markerEl.style.top = item.y + "px";
    markerEl.style.width = width + "px";
    markerEl.style.height = height + "px";
    markerEl.classList.toggle("wb-consensus-marker--vote-panel", isVotePanel);

    var systemId = item.systemId || CONSENSUS_SYSTEMS[0].id;

    if (isVotePanel) {
      var aimEl = markerEl.querySelector(".wb-consensus-vote-aim");
      if (aimEl) {
        aimEl.textContent = (item.aim || "").trim() || getConsensusSystemLabel(systemId);
      }
      var systemEl = markerEl.querySelector(".wb-consensus-vote-system");
      if (systemEl) {
        systemEl.textContent = getConsensusSystemLabel(systemId);
      }
      applyConsensusVotePanelScale(markerEl, item);
      renderConsensusCandidates(markerEl, item);
      updateConsensusVoteDeadlineEl(markerEl, item);
      return;
    }

    var svg = markerEl.querySelector(".wb-consensus-system-icon-svg");
    if (svg) {
      var iconSize = consensusMarkerIconSize(item);
      svg.setAttribute("width", iconSize);
      svg.setAttribute("height", iconSize);
    }
    var titleSize = consensusMarkerTitleSize(item);
    var shellEl = markerEl.querySelector(".wb-consensus-shell");
    if (shellEl) {
      shellEl.style.setProperty("--wb-consensus-title-size", titleSize + "px");
    }
    var titleEl = markerEl.querySelector(".wb-consensus-chip-title");
    if (titleEl) {
      titleEl.textContent = (item.aim || "").trim() || getConsensusSystemLabel(systemId);
      titleEl.style.fontSize = titleSize + "px";
    }
    var voteEl = markerEl.querySelector(".wb-consensus-chip-vote");
    if (voteEl) {
      voteEl.textContent = getConsensusSystemLabel(systemId);
      voteEl.style.fontSize = consensusMarkerVoteSize(item) + "px";
    }
    var signupBtn = markerEl.querySelector(".wb-consensus-signup-btn");
    if (signupBtn) {
      signupBtn.style.fontSize = titleSize + "px";
      signupBtn.style.padding =
        Math.max(2, Math.round(titleSize * 0.18)) +
        "px " +
        Math.max(6, Math.round(titleSize * 0.42)) +
        "px";
      if (isDemocraticVoteSystem(systemId)) {
        signupBtn.href = consensusSignupUrl(item.id);
      }
    }
    var shellEl = markerEl.querySelector(".wb-consensus-shell");
    if (shellEl) applyObjectMoveBarScale(shellEl, consensusMarkerScale(item));
  }

  function selectConsensusMarker(id) {
    selectedConsensusId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    document.querySelectorAll(".wb-consensus-marker").forEach(function (marker) {
      marker.classList.toggle("is-selected", marker.getAttribute("data-id") === id);
    });
  }

  function deselectConsensusMarker() {
    selectedConsensusId = null;
    document.querySelectorAll(".wb-consensus-marker").forEach(function (marker) {
      marker.classList.remove("is-selected");
    });
  }

  function bindConsensusOptionControls(markerEl, item) {
    var voteBody = markerEl.querySelector(".wb-consensus-vote-body");
    var addBtn = markerEl.querySelector(".wb-consensus-add-option-btn");
    var addForm = markerEl.querySelector(".wb-consensus-add-option-form");
    var addCancel = markerEl.querySelector(".wb-consensus-add-option-cancel");
    var addPhotoInput = markerEl.querySelector(".wb-consensus-add-option-photo-input");
    var addPhotoPreview = markerEl.querySelector(".wb-consensus-add-option-photo-preview");
    var sharedPhotoInput = markerEl.querySelector(".wb-consensus-option-photo-input");
    var pendingPhotoOptionId = null;
    var pendingAddImage = "";

    function voteEditingAllowed() {
      ensureConsensusVoteClosed(item);
      return !isConsensusVoteClosed(item);
    }

    function resetAddForm() {
      if (!addForm) return;
      addForm.hidden = true;
      var titleInput = addForm.querySelector(".wb-consensus-add-option-title");
      if (titleInput) titleInput.value = "";
      pendingAddImage = "";
      if (addPhotoInput) addPhotoInput.value = "";
      if (addPhotoPreview) {
        addPhotoPreview.innerHTML = "";
        addPhotoPreview.textContent = "🖼";
        addPhotoPreview.classList.remove("has-image");
      }
      if (addBtn) addBtn.hidden = false;
    }

    function showAddForm() {
      if (!addForm || !addBtn) return;
      addForm.hidden = false;
      addBtn.hidden = true;
      var titleInput = addForm.querySelector(".wb-consensus-add-option-title");
      if (titleInput) {
        window.setTimeout(function () {
          titleInput.focus();
        }, 0);
      }
    }

    if (addBtn) {
      addBtn.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
      });
      addBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!voteEditingAllowed()) return;
        showAddForm();
      });
    }

    if (addCancel) {
      addCancel.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
      });
      addCancel.addEventListener("click", function (e) {
        e.stopPropagation();
        resetAddForm();
      });
    }

    if (addPhotoInput && addPhotoPreview) {
      addPhotoInput.addEventListener("change", function () {
        var file = addPhotoInput.files && addPhotoInput.files[0];
        readConsensusImageFile(file, function (dataUrl) {
          pendingAddImage = dataUrl;
          addPhotoPreview.innerHTML =
            '<img src="' +
            escapeHtml(dataUrl) +
            '" alt="" width="32" height="32" decoding="async" />';
          addPhotoPreview.classList.add("has-image");
        });
        addPhotoInput.value = "";
      });
    }

    if (addForm) {
      addForm.addEventListener("mousedown", function (e) {
        e.stopPropagation();
      });
      addForm.addEventListener("submit", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (!voteEditingAllowed()) return;
        var titleInput = addForm.querySelector(".wb-consensus-add-option-title");
        var title = titleInput ? titleInput.value.trim() : "";
        if (!title) return;
        addConsensusVoteOption(item, title, pendingAddImage);
        resetAddForm();
        applyConsensusMarkerStyles(markerEl, item);
      });
    }

    if (voteBody && sharedPhotoInput) {
      voteBody.addEventListener("click", function (e) {
        var photoBtn = e.target.closest(".wb-consensus-option-photo-btn");
        if (!photoBtn) return;
        e.stopPropagation();
        if (!voteEditingAllowed()) return;
        pendingPhotoOptionId = photoBtn.getAttribute("data-option-id");
        sharedPhotoInput.value = "";
        sharedPhotoInput.click();
      });
    }

    if (sharedPhotoInput) {
      sharedPhotoInput.addEventListener("change", function () {
        var file = sharedPhotoInput.files && sharedPhotoInput.files[0];
        var optionId = pendingPhotoOptionId;
        pendingPhotoOptionId = null;
        if (!optionId || !file) return;
        readConsensusImageFile(file, function (dataUrl) {
          if (updateConsensusVoteOptionImage(item, optionId, dataUrl)) {
            renderConsensusCandidates(markerEl, item);
          }
        });
        sharedPhotoInput.value = "";
      });
    }
  }

  function bindConsensusMarker(markerEl, item) {
    var chip = markerEl.querySelector(".wb-consensus-chip");
    var voteBody = markerEl.querySelector(".wb-consensus-vote-body");

    markerEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-consensus-signup-btn")) return;
      if (e.target.closest(".wb-consensus-vote-btn")) return;
      if (e.target.closest(".wb-consensus-add-option-btn")) return;
      if (e.target.closest(".wb-consensus-add-option-form")) return;
      if (e.target.closest(".wb-consensus-option-photo-btn")) return;
      e.stopPropagation();
      selectConsensusMarker(item.id);
    });

    if (chip) {
      chip.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        if (e.target.closest(".wb-consensus-handle")) return;
        if (e.target.closest(".wb-consensus-signup-btn")) return;
        e.stopPropagation();
        selectConsensusMarker(item.id);
      });

      chip.addEventListener("click", function (e) {
        if (suppressConsensusChipClick) {
          e.preventDefault();
        }
      });
    }

    if (voteBody) {
      voteBody.addEventListener("click", function (e) {
        if (e.target.closest(".wb-consensus-option-photo-btn")) return;
        if (e.target.closest(".wb-consensus-add-option-btn")) return;
        if (e.target.closest(".wb-consensus-add-option-form")) return;
        var voteBtn = e.target.closest(".wb-consensus-vote-btn");
        if (!voteBtn) return;
        e.stopPropagation();
        var card = voteBtn.closest(".wb-consensus-candidate-card");
        if (!card) return;
        var candidateId = card.getAttribute("data-participant-id");
        if (!candidateId) return;
        if (castConsensusVote(item, candidateId)) {
          renderConsensusCandidates(markerEl, item);
        }
      });
    }

    if (isOtherSubjectVote(item)) {
      bindConsensusOptionControls(markerEl, item);
    }

    var signupBtn = markerEl.querySelector(".wb-consensus-signup-btn");
    if (signupBtn) {
      signupBtn.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
      });
      signupBtn.addEventListener("click", function (e) {
        if (suppressConsensusChipClick) {
          e.preventDefault();
          return;
        }
        e.stopPropagation();
        if (!isDemocraticVoteSystem(item.systemId)) return;
        ensureConsensusVoteClosed(item);
        if (isConsensusVoteClosed(item)) {
          e.preventDefault();
          return;
        }
        if (isCurrentUserParticipant(item)) {
          e.preventDefault();
          return;
        }
        if (buildParticipantFromSession()) {
          e.preventDefault();
          handleConsensusSignup(item);
        }
      });
    }

    bindObjectMoveBar(markerEl, item, {
      select: selectConsensusMarker,
      startDrag: function (e) {
        consensusDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
        };
      },
    });

    markerEl.querySelectorAll(".wb-consensus-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectConsensusMarker(item.id);
        consensusResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || CONSENSUS_MARKER_W,
          origH: item.height || CONSENSUS_MARKER_H,
        };
      });
    });
  }

  function createConsensusMarkerEl(item) {
    ensureConsensusMarkerLayout(item);
    var systemId = item.systemId || CONSENSUS_SYSTEMS[0].id;
    var aim = (item.aim || "").trim();
    var label = aim || getConsensusSystemLabel(systemId);
    var markerEl = document.createElement("div");
    markerEl.className = "wb-consensus-marker";
    markerEl.setAttribute("data-id", item.id);

    if (shouldShowDemocraticVotePanel(item)) {
      markerEl.innerHTML =
        '<div class="wb-consensus-shell">' +
        objectMoveBarHtml() +
        '<header class="wb-consensus-vote-header">' +
        '<span class="wb-consensus-vote-header-icon">' +
        consensusSystemIconHtml(systemId, 20) +
        "</span>" +
        '<div class="wb-consensus-vote-header-text">' +
        '<h3 class="wb-consensus-vote-aim"></h3>' +
        '<p class="wb-consensus-vote-system"></p>' +
        '<p class="wb-consensus-vote-deadline" hidden></p>' +
        "</div>" +
        "</header>" +
        '<div class="wb-consensus-vote-body">' +
        (isOtherSubjectVote(item)
          ? '<div class="wb-consensus-vote-options-row">' +
            '<div class="wb-consensus-candidates" role="list" aria-label="Vote options"></div>' +
            '<div class="wb-consensus-options-actions">' +
            consensusAddOptionFormHtml() +
            "</div>" +
            "</div>"
          : '<div class="wb-consensus-candidates" role="list" aria-label="Signed-up voters"></div>' +
            '<a class="wb-consensus-signup-btn" href="' +
            escapeHtml(consensusSignupUrl(item.id)) +
            '">Sign up</a>') +
        "</div>" +
        "</div>" +
        resizeHandlesHtml("wb-consensus");
    } else {
      var signupHref = isDemocraticVoteSystem(systemId)
        ? consensusSignupUrl(item.id)
        : "auth.html#signup";
      markerEl.innerHTML =
        '<div class="wb-consensus-shell">' +
        objectMoveBarHtml() +
        '<div class="wb-consensus-chip" title="' +
        escapeHtml(label) +
        '">' +
        '<span class="wb-consensus-chip-icon">' +
        consensusSystemIconHtml(systemId, consensusMarkerIconSize(item)) +
        "</span>" +
        '<span class="wb-consensus-chip-text">' +
        '<span class="wb-consensus-chip-title"></span>' +
        '<span class="wb-consensus-chip-vote">Vote</span>' +
        "</span>" +
        "</div>" +
        (isDemocraticVoteSystem(systemId)
          ? '<a class="wb-consensus-signup-btn" href="' +
            escapeHtml(signupHref) +
            '">Sign up</a>'
          : "") +
        "</div>" +
        resizeHandlesHtml("wb-consensus");
    }

    applyConsensusMarkerStyles(markerEl, item);
    bindConsensusMarker(markerEl, item);
    return markerEl;
  }

  function removeConsensusMarkerEl(id) {
    if (!el.consensusLayer) return;
    var node = el.consensusLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderConsensusMarker(item) {
    if (!el.consensusLayer) return;
    ensureConsensusMarkerLayout(item);
    removeConsensusMarkerEl(item.id);
    el.consensusLayer.appendChild(createConsensusMarkerEl(item));
  }

  function renderAllConsensusMarkers() {
    if (!el.consensusLayer) return;
    el.consensusLayer.innerHTML = "";
    (board.consensus || []).forEach(renderConsensusMarker);
    if (selectedConsensusId && findConsensusItem(selectedConsensusId)) {
      selectConsensusMarker(selectedConsensusId);
    } else {
      deselectConsensusMarker();
    }
    syncAgreementLinkedClasses();
  }

  function placeConsensusMarker(worldX, worldY) {
    if (!pendingConsensusDraft || !pendingConsensusDraft.aim) return;
    var systemId =
      pendingConsensusDraft.systemId || selectedConsensusSystem || CONSENSUS_SYSTEMS[0].id;
    var item = {
      id: generateConsensusId(),
      x: worldX - CONSENSUS_MARKER_W / 2,
      y: worldY - CONSENSUS_MARKER_H / 2,
      width: CONSENSUS_MARKER_W,
      height: CONSENSUS_MARKER_H,
      systemId: systemId,
      aim: pendingConsensusDraft.aim,
      voteSubjectType: pendingConsensusDraft.voteSubjectType || "people",
      voteOptions: (pendingConsensusDraft.voteOptions || []).map(function (option) {
        return {
          id: option.id,
          title: option.title,
          image: option.image || "",
          thumb: option.thumb,
          description: option.description || "",
        };
      }),
      voteStartsAt: new Date().toISOString(),
      voteDurationMs: clampConsensusVoteDurationMs(pendingConsensusDraft.voteDurationMs),
      voteClosed: false,
    };
    if (
      isDemocraticVoteSystem(systemId) &&
      isOtherSubjectVote(item) &&
      item.voteOptions.length
    ) {
      expandDemocraticVoteMarker(item);
    }
    if (!board.consensus) board.consensus = [];
    board.consensus.push(item);
    pushHistory("consensus");
    renderConsensusMarker(item);
    selectConsensusMarker(item.id);
    pendingConsensusDraft = null;
    scheduleSave();
    activatePanAfterFloatUse();
  }

  function onConsensusPointerMove(e) {
    if (consensusDrag) {
      var item = findConsensusItem(consensusDrag.id);
      if (!item) return;
      var dx = (e.clientX - consensusDrag.startX) / board.zoom;
      var dy = (e.clientY - consensusDrag.startY) / board.zoom;
      if (!consensusDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        consensusDrag.moved = true;
      }
      item.x = consensusDrag.origX + dx;
      item.y = consensusDrag.origY + dy;
      var markerEl = el.consensusLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyConsensusMarkerStyles(markerEl, item);
      if (item.linkedVaultId) syncVaultToLinkedConsensus(item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (consensusResize) {
      var rItem = findConsensusItem(consensusResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - consensusResize.startX) / board.zoom;
      var rdy = (e.clientY - consensusResize.startY) / board.zoom;
      var x = consensusResize.origX;
      var y = consensusResize.origY;
      var w = consensusResize.origW;
      var h = consensusResize.origH;

      if (consensusResize.corner.indexOf("e") >= 0) w = consensusResize.origW + rdx;
      if (consensusResize.corner.indexOf("w") >= 0) {
        w = consensusResize.origW - rdx;
        x = consensusResize.origX + rdx;
      }
      if (consensusResize.corner.indexOf("s") >= 0) h = consensusResize.origH + rdy;
      if (consensusResize.corner.indexOf("n") >= 0) {
        h = consensusResize.origH - rdy;
        y = consensusResize.origY + rdy;
      }

      if (w < CONSENSUS_MIN_W) {
        if (consensusResize.corner.indexOf("w") >= 0) x -= CONSENSUS_MIN_W - w;
        w = CONSENSUS_MIN_W;
      }
      if (h < CONSENSUS_MIN_H) {
        if (consensusResize.corner.indexOf("n") >= 0) y -= CONSENSUS_MIN_H - h;
        h = CONSENSUS_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rMarker = el.consensusLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rMarker) applyConsensusMarkerStyles(rMarker, rItem);
      if (rItem.linkedVaultId) syncVaultToLinkedConsensus(rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endConsensusInteraction() {
    if ((consensusDrag && consensusDrag.moved) || consensusResize) {
      suppressConsensusChipClick = true;
      setTimeout(function () {
        suppressConsensusChipClick = false;
      }, 0);
    }
    consensusDrag = null;
    consensusResize = null;
  }

  function deleteBoardConsensus(id) {
    if (!board.consensus) return;
    var idx = board.consensus.findIndex(function (c) {
      return c.id === id;
    });
    if (idx < 0) return;
    unlinkAgreementsForConsensus(id);
    board.consensus.splice(idx, 1);
    if (selectedConsensusId === id) deselectConsensusMarker();
    removeConsensusMarkerEl(id);
    removeConnectorsLinkedToObject("consensus", id);
    scheduleSave();
  }

  function generatePollId() {
    return "poll-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function generatePollOptionId() {
    return "opt-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1000);
  }

  function pollOptionThumb(option) {
    if (option.thumb) return option.thumb;
    if (window.StarlingPriorities && window.StarlingPriorities.ensureItemThumb) {
      return window.StarlingPriorities.ensureItemThumb(option);
    }
    return "📋";
  }

  function pollOptionMediaHtml(option) {
    if (option && option.image) {
      return (
        '<img class="wb-poll-ranker-photo" src="' +
        escapeHtml(option.image) +
        '" alt="" width="36" height="36" loading="lazy" decoding="async" />'
      );
    }
    return (
      '<span class="wb-poll-ranker-thumb" aria-hidden="true">' +
      escapeHtml(pollOptionThumb(option)) +
      "</span>"
    );
  }

  var POLL_OPTION_IMAGE_MAX_BYTES = 1500000;

  function sortPollOptions(options) {
    if (window.StarlingPriorities && window.StarlingPriorities.sortByVotes) {
      return window.StarlingPriorities.sortByVotes(options);
    }
    return options.slice().sort(function (a, b) {
      if (b.votes !== a.votes) return b.votes - a.votes;
      return a.id.localeCompare(b.id);
    });
  }

  function findPollItem(id) {
    return (board.polls || []).find(function (p) {
      return p.id === id;
    });
  }

  function votePollOption(poll, optionId, delta) {
    if (!poll || !poll.options) return;
    if (blockIfDelegated("polls")) return;
    var idx = poll.options.findIndex(function (o) {
      return o.id === optionId;
    });
    if (idx < 0) return;
    var applied = delta * controlledVoterCount("polls", "u-self");
    poll.options[idx].votes = Math.max(0, (poll.options[idx].votes || 0) + applied);
    poll.options = sortPollOptions(poll.options);
    scheduleSave();
  }

  function getTeamMemberCount() {
    if (!team) return 1;
    if (typeof team.memberCount === "number" && team.memberCount > 0) return team.memberCount;
    if (team.members && team.members.length) return team.members.length;
    return 1;
  }

  function getPollVoteThreshold(memberCount) {
    return Math.ceil(Math.max(1, memberCount) * 0.51);
  }

  function getRankedSelectionWinnerIds(config) {
    var threshold = getPollVoteThreshold(getTeamMemberCount());
    var sorted = config.sortedItems || [];
    var winnerIds = {};
    var selectAll = !!config.selectAllQualifying;

    if (selectAll) {
      sorted.forEach(function (entry) {
        if ((entry.votes || 0) >= threshold) winnerIds[entry.id] = true;
      });
      return winnerIds;
    }

    var selectionCount = Math.max(1, config.selectionCount || 1);
    for (var i = 0; i < sorted.length && i < selectionCount; i++) {
      if ((sorted[i].votes || 0) >= threshold) {
        winnerIds[sorted[i].id] = true;
      }
    }
    return winnerIds;
  }

  function getPollWinnerIds(item) {
    return getRankedSelectionWinnerIds({
      sortedItems: sortPollOptions(item.options || []),
      selectionCount: item.selectionCount,
      selectAllQualifying: item.selectAllQualifying,
    });
  }

  function getHireWinnerIds(item) {
    item = normalizeHireItem(item);
    var sortedItems =
      item.hireType === "good"
        ? sortHireSources(ensureHireSources(item))
        : sortHireNominees(ensureHireNominees(item));
    return getRankedSelectionWinnerIds({
      sortedItems: sortedItems,
      selectionCount: item.selectionCount,
      selectAllQualifying: item.selectAllQualifying,
    });
  }

  function getConsensusWinnerIds(item) {
    var voteCounts = getConsensusVoteCounts(item);
    var totalVotes = getConsensusTotalVotes(item);
    var winnerIds = {};
    if (!totalVotes) return winnerIds;
    Object.keys(voteCounts).forEach(function (participantId) {
      if (isConsensusVoteWinner(voteCounts[participantId], totalVotes, item.systemId)) {
        winnerIds[participantId] = true;
      }
    });
    return winnerIds;
  }

  function personSelectionKey(proId, name, participantId) {
    if (proId) return "pro:" + proId;
    if (participantId) return "participant:" + participantId;
    return "name:" + (name || "").trim().toLowerCase();
  }

  function upsertSelectedPerson(list, keyMap, person) {
    var existing = keyMap[person.key];
    if (existing) {
      if (person.votes > existing.votes) {
        var idx = list.indexOf(existing);
        if (idx >= 0) list[idx] = person;
        keyMap[person.key] = person;
      }
      return;
    }
    keyMap[person.key] = person;
    list.push(person);
  }

  function collectTeamSelectedPeople() {
    var votePeople = [];
    var hirePeople = [];
    var voteKeyMap = {};
    var hireKeyMap = {};

    if (!team || !window.StarlingPriorities) {
      return { vote: votePeople, hire: hirePeople };
    }

    window.StarlingPriorities.ensurePriorities(team);
    (team.priorities || []).forEach(function (priority) {
      var wb = window.StarlingPriorities.ensureWhiteboard(priority);

      (wb.consensus || []).forEach(function (consensusItem) {
        if (!isDemocraticVoteSystem(consensusItem.systemId)) return;
        var winnerIds = getConsensusWinnerIds(consensusItem);
        ensureConsensusParticipants(consensusItem).forEach(function (participant) {
          if (!winnerIds[participant.id]) return;
          var voteCounts = getConsensusVoteCounts(consensusItem);
          upsertSelectedPerson(votePeople, voteKeyMap, {
            key: personSelectionKey(null, participant.name, participant.id),
            name: participant.name || "Member",
            title:
              (consensusItem.aim || "").trim() ||
              getConsensusSystemLabel(consensusItem.systemId),
            avatar: "",
            thumb: "",
            emoji: participant.emoji || "?",
            emojiColor: participant.color || "#000000",
            participantId: participant.id || "",
            proId: "",
            votes: voteCounts[participant.id] || 0,
          });
        });
      });

      (wb.hires || []).forEach(function (hireItem) {
        hireItem = normalizeHireItem(hireItem);
        var winnerIds = getHireWinnerIds(hireItem);
        if (hireItem.hireType === "good") {
          sortHireSources(ensureHireSources(hireItem)).forEach(function (source) {
            if (!winnerIds[source.id]) return;
            var productNote = source.productName || "";
            if (source.productPrice) {
              productNote += (productNote ? " · $" : "$") + source.productPrice;
            }
            upsertSelectedPerson(hirePeople, hireKeyMap, {
              key: "source:" + source.bizId + "::" + (source.productName || ""),
              name: source.organization || "Seller",
              title: hireItem.role || "Sourced good",
              productNote: productNote,
              organization: source.organization || "",
              productName: source.productName || "",
              productPrice: source.productPrice || "",
              bizId: source.bizId || "",
              kind: "source",
              avatar: source.avatar || "",
              thumb: "",
              emoji: "",
              emojiColor: "",
              participantId: "",
              proId: "",
              votes: source.votes || 0,
            });
          });
          return;
        }
        sortHireNominees(ensureHireNominees(hireItem)).forEach(function (nominee) {
          if (!winnerIds[nominee.id]) return;
          var key = personSelectionKey(nominee.proId, nominee.name, null);
          if (voteKeyMap[key]) return;
          upsertSelectedPerson(hirePeople, hireKeyMap, {
            key: key,
            name: nominee.name || "Professional",
            title: hireItem.role || "Professional",
            productNote: hireItem.role || "",
            organization: nominee.name || "",
            productName: "",
            kind: "service",
            avatar: nominee.avatar || "",
            thumb: "",
            emoji: "",
            emojiColor: "",
            participantId: "",
            proId: nominee.proId || "",
            votes: nominee.votes || 0,
          });
        });
      });
    });

    votePeople.sort(function (a, b) {
      return b.votes - a.votes || a.name.localeCompare(b.name);
    });
    hirePeople.sort(function (a, b) {
      return b.votes - a.votes || a.name.localeCompare(b.name);
    });

    return { vote: votePeople, hire: hirePeople };
  }

  function staffRosterAvatarHtml(person) {
    if (person.avatar) {
      return (
        '<img class="wb-staff-roster-photo" src="' +
        escapeHtml(person.avatar) +
        '" alt="" width="36" height="36" loading="lazy" decoding="async" referrerpolicy="no-referrer" />'
      );
    }
    if (person.thumb) {
      return (
        '<span class="wb-staff-roster-thumb" aria-hidden="true">' + escapeHtml(person.thumb) + "</span>"
      );
    }
    return (
      '<span class="wb-staff-roster-emoji" style="background:' +
      escapeHtml(person.emojiColor || "#f5f5f5") +
      '">' +
      escapeHtml(person.emoji || "?") +
      "</span>"
    );
  }

  function renderStaffRosterPopover() {
    if (!el.staffRosterList) return;
    var groups = collectTeamSelectedPeople();
    var people = groups.vote.concat(groups.hire);
    el.staffRosterList.innerHTML = "";

    if (!people.length) {
      el.staffRosterList.hidden = true;
      if (el.staffRosterEmpty) el.staffRosterEmpty.hidden = false;
      if (staffPopoverOpen) scheduleFloatPopoverFit(el.staffRosterPopover);
      return;
    }

    el.staffRosterList.hidden = false;
    if (el.staffRosterEmpty) el.staffRosterEmpty.hidden = true;

    people.forEach(function (person, index) {
      var isHire = index >= groups.vote.length;
      var li = document.createElement("li");
      li.className = "wb-staff-roster-item is-actionable";
      if (isHire) li.classList.add("is-hire-selection");
      else li.classList.add("is-vote-selection");
      if (person.kind === "source") li.classList.add("is-source-selection");
      if (isHire && index === groups.vote.length && groups.vote.length > 0) {
        li.classList.add("is-hire-divider");
      }
      li.setAttribute("role", "button");
      li.setAttribute("tabindex", "0");
      li.setAttribute(
        "aria-label",
        "Place " + (person.name || "team member") + " on the board"
      );
      var bodyHtml = "";
      if (person.kind === "source") {
        bodyHtml =
          '<p class="wb-staff-roster-name">' +
          escapeHtml(person.organization || person.name) +
          "</p>" +
          (person.productName
            ? '<p class="wb-staff-roster-product">' +
              escapeHtml(person.productName) +
              (person.productPrice ? " · $" + escapeHtml(person.productPrice) : "") +
              "</p>"
            : "") +
          '<p class="wb-staff-roster-title">' +
          escapeHtml(person.title || "Sourced good") +
          "</p>";
      } else {
        bodyHtml =
          '<p class="wb-staff-roster-name">' +
          escapeHtml(person.organization || person.name) +
          "</p>" +
          '<p class="wb-staff-roster-title">' +
          escapeHtml(person.productNote || person.title || "—") +
          "</p>";
      }
      li.innerHTML =
        staffRosterAvatarHtml(person) +
        '<div class="wb-staff-roster-body">' +
        bodyHtml +
        "</div>";
      li.addEventListener("click", function (e) {
        e.stopPropagation();
        beginStaffTilePlacement(person);
      });
      li.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        beginStaffTilePlacement(person);
      });
      el.staffRosterList.appendChild(li);
    });
    if (staffPopoverOpen) scheduleFloatPopoverFit(el.staffRosterPopover);
  }

  function closeStaffRosterPopover() {
    if (!el.staffRosterPopover) return;
    el.staffRosterPopover.hidden = true;
    resetFloatPopoverPosition(el.staffRosterPopover);
    staffPopoverOpen = false;
    if (el.staffBtn) {
      el.staffBtn.setAttribute("aria-expanded", "false");
      el.staffBtn.classList.remove("has-popover-open");
    }
  }

  function openStaffRosterPopover() {
    if (!el.staffRosterPopover) return;
    closeMeetingPopover();
    closeConsensusPopover();
    closeConnectorPopover();
    closePollPopover();
    closeHirePopover();
    closeContractPopover();
    renderStaffRosterPopover();
    el.staffRosterPopover.hidden = false;
    staffPopoverOpen = true;
    if (el.staffBtn) {
      el.staffBtn.setAttribute("aria-expanded", "true");
      el.staffBtn.classList.add("has-popover-open");
    }
    scheduleFloatPopoverFit(el.staffRosterPopover);
  }

  function toggleStaffRosterPopover() {
    if (staffPopoverOpen) closeStaffRosterPopover();
    else openStaffRosterPopover();
  }

  function bindStaffRosterPopover() {
    if (el.staffRosterPopover) {
      el.staffRosterPopover.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }
    document.addEventListener("mousedown", function (e) {
      if (!staffPopoverOpen) return;
      if (el.staffRosterPopover && el.staffRosterPopover.contains(e.target)) return;
      if (el.staffBtn && el.staffBtn.contains(e.target)) return;
      closeStaffRosterPopover();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && staffPopoverOpen) closeStaffRosterPopover();
    });
  }

  var FLOAT_POPOVER_VIEW_MARGIN = 10;

  function getFloatPopoverClipRect() {
    var margin = FLOAT_POPOVER_VIEW_MARGIN;
    var bounds = el.viewport
      ? el.viewport.getBoundingClientRect()
      : { top: 0, left: 0, right: window.innerWidth, bottom: window.innerHeight };
    return {
      top: bounds.top + margin,
      left: bounds.left + margin,
      right: bounds.right - margin,
      bottom: bounds.bottom - margin,
    };
  }

  function resetFloatPopoverPosition(popover) {
    if (!popover) return;
    popover.style.left = "";
    popover.style.top = "";
    popover.style.right = "";
    popover.style.bottom = "";
    popover.style.transform = "";
    popover.style.maxHeight = "";
    popover.style.maxWidth = "";
    popover.style.overflowY = "";
  }

  function fitFloatPopoverToViewport(popover) {
    if (!popover || popover.hidden) return;

    var parent = popover.offsetParent;
    if (!parent) return;

    resetFloatPopoverPosition(popover);

    var clip = getFloatPopoverClipRect();
    var parentRect = parent.getBoundingClientRect();
    var maxW = Math.max(120, clip.right - clip.left);
    var maxH = Math.max(120, clip.bottom - clip.top);
    var rect = popover.getBoundingClientRect();

    if (rect.width > maxW) {
      popover.style.maxWidth = maxW + "px";
      rect = popover.getBoundingClientRect();
    }
    if (rect.height > maxH) {
      popover.style.maxHeight = maxH + "px";
      popover.style.overflowY = "auto";
      rect = popover.getBoundingClientRect();
    }

    var anchor = parent.querySelector(".wb-float-icon") || parent.querySelector("button");
    var anchorRect = anchor ? anchor.getBoundingClientRect() : parentRect;

    var viewportTop = anchorRect.top + anchorRect.height / 2 - rect.height / 2;
    viewportTop = Math.max(clip.top, Math.min(viewportTop, clip.bottom - rect.height));

    var viewportLeft = rect.left;
    if (viewportLeft < clip.left) {
      viewportLeft = clip.left;
    } else if (viewportLeft + rect.width > clip.right) {
      viewportLeft = Math.max(clip.left, clip.right - rect.width);
    }

    popover.style.top = viewportTop - parentRect.top + "px";
    popover.style.left = viewportLeft - parentRect.left + "px";
    popover.style.transform = "none";
  }

  function scheduleFloatPopoverFit(popover) {
    if (!popover) return;
    window.requestAnimationFrame(function () {
      fitFloatPopoverToViewport(popover);
      window.requestAnimationFrame(function () {
        fitFloatPopoverToViewport(popover);
      });
    });
  }

  function refitOpenFloatPopovers() {
    if (contractPopoverOpen && el.contractPopover) scheduleFloatPopoverFit(el.contractPopover);
    if (burnSetupPopoverOpen) {
      window.requestAnimationFrame(function () {
        positionBurnSetupPopover();
      });
    }
    if (connectorPopoverOpen && el.connectorPopover) scheduleFloatPopoverFit(el.connectorPopover);
    if (consensusPopoverOpen && el.consensusPopover) scheduleFloatPopoverFit(el.consensusPopover);
    if (pollPopoverOpen && el.pollPopover) scheduleFloatPopoverFit(el.pollPopover);
    if (hirePopoverOpen && el.hirePopover) scheduleFloatPopoverFit(el.hirePopover);
    if (staffPopoverOpen && el.staffRosterPopover) scheduleFloatPopoverFit(el.staffRosterPopover);
    if (meetingPopoverOpen && el.meetingPopover) scheduleFloatPopoverFit(el.meetingPopover);
  }

  function renderPollRankerList(pollEl, item) {
    var listEl = pollEl.querySelector(".wb-poll-ranker-list");
    if (!listEl) return;
    var sorted = sortPollOptions(item.options || []);
    var winnerIds = getPollWinnerIds(item);
    listEl.innerHTML = "";

    sorted.forEach(function (option, index) {
      var isWinner = !!winnerIds[option.id];
      var li = document.createElement("li");
      li.className = "wb-poll-ranker-item";
      if (isWinner) li.classList.add("is-winner");
      li.dataset.optionId = option.id;
      li.innerHTML =
        (isWinner ? winnerTickHtml("Selected") : "") +
        '<span class="wb-poll-ranker-rank" aria-label="Rank ' +
        (index + 1) +
        '">' +
        (index + 1) +
        "</span>" +
        '<span class="wb-poll-ranker-media">' +
        pollOptionMediaHtml(option) +
        "</span>" +
        '<div class="wb-poll-ranker-body">' +
        '<p class="wb-poll-ranker-option-title">' +
        escapeHtml(option.title || "Option") +
        "</p>" +
        "</div>" +
        '<div class="wb-poll-ranker-vote">' +
        '<button type="button" class="wb-poll-ranker-vote-btn" data-vote="up" aria-label="Vote up">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>' +
        "</button>" +
        '<span class="wb-poll-ranker-vote-score">' +
        escapeHtml(String(option.votes || 0)) +
        "</span>" +
        '<button type="button" class="wb-poll-ranker-vote-btn" data-vote="down" aria-label="Vote down">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>' +
        "</button>" +
        "</div>";
      listEl.appendChild(li);
    });
  }

  function estimatePollContentHeight(item) {
    var optionCount = Math.max(1, (item.options || []).length);
    return POLL_HEADER_H + optionCount * POLL_ROW_H;
  }

  function measurePollContentHeight(pollEl) {
    var inner = pollEl.querySelector(".wb-poll-widget-inner");
    if (!inner) return POLL_DEFAULT_H;
    var prevTransform = inner.style.transform;
    var prevHeight = inner.style.height;
    inner.style.transform = "none";
    inner.style.width = POLL_DEFAULT_W + "px";
    inner.style.height = "auto";
    var contentH = inner.scrollHeight;
    inner.style.height = prevHeight;
    inner.style.transform = prevTransform;
    return Math.max(contentH, POLL_HEADER_H + POLL_ROW_H);
  }

  function applyPollWidgetGeometry(pollEl, item) {
    var width = item.width || POLL_DEFAULT_W;
    var height = item.height || POLL_DEFAULT_H;
    pollEl.style.left = item.x + "px";
    pollEl.style.top = item.y + "px";
    pollEl.style.width = width + "px";
    pollEl.style.height = height + "px";

    var inner = pollEl.querySelector(".wb-poll-widget-inner");
    if (!inner) return;

    inner.style.transform = "none";
    inner.style.width = POLL_DEFAULT_W + "px";
    inner.style.height = "auto";

    var contentH = measurePollContentHeight(pollEl);
    inner.style.height = contentH + "px";

    var border = getWidgetBorderInsets(pollEl);
    var scaleX = (width - border.x) / POLL_DEFAULT_W;
    var scaleY = (height - border.y) / contentH;
    inner.style.transform = "scale(" + scaleX + ", " + scaleY + ")";
  }

  function applyPollWidgetStyles(pollEl, item, opts) {
    var titleEl = pollEl.querySelector(".wb-poll-widget-title");
    if (titleEl) titleEl.textContent = item.title || "Poll";
    if (!opts || !opts.skipListRender) {
      renderPollRankerList(pollEl, item);
    }
    applyPollWidgetGeometry(pollEl, item);
  }

  function selectPollWidget(id) {
    selectedPollId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    document.querySelectorAll(".wb-poll-widget").forEach(function (widget) {
      widget.classList.toggle("is-selected", widget.getAttribute("data-id") === id);
    });
  }

  function deselectPollWidget() {
    selectedPollId = null;
    document.querySelectorAll(".wb-poll-widget").forEach(function (widget) {
      widget.classList.remove("is-selected");
    });
  }

  function bindPollWidget(pollEl, item) {
    var header = pollEl.querySelector(".wb-poll-widget-header");
    var body = pollEl.querySelector(".wb-poll-widget-body");

    pollEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      selectPollWidget(item.id);
    });

    if (header) {
      header.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        if (e.target.closest(".wb-poll-ranker-vote-btn")) return;
        e.stopPropagation();
        selectPollWidget(item.id);
        pollDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
        };
      });
    }

    if (body) {
      body.addEventListener("click", function (e) {
        var voteBtn = e.target.closest("[data-vote]");
        if (!voteBtn) return;
        e.stopPropagation();
        var row = voteBtn.closest(".wb-poll-ranker-item");
        if (!row) return;
        var optionId = row.getAttribute("data-option-id");
        if (!optionId) return;
        var delta = voteBtn.getAttribute("data-vote") === "up" ? 1 : -1;
        votePollOption(item, optionId, delta);
        renderPollRankerList(pollEl, item);
        applyPollWidgetGeometry(pollEl, item);
      });
    }

    pollEl.querySelectorAll(".wb-poll-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectPollWidget(item.id);
        pollResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || POLL_DEFAULT_W,
          origH: item.height || POLL_DEFAULT_H,
        };
      });
    });
  }

  function createPollWidgetEl(item) {
    var pollEl = document.createElement("div");
    pollEl.className = "wb-poll-widget";
    pollEl.setAttribute("data-id", item.id);
    pollEl.innerHTML =
      '<div class="wb-poll-widget-clip">' +
      '<div class="wb-poll-widget-inner">' +
      '<header class="wb-poll-widget-header wb-object-move">' +
      '<span class="wb-object-move-grip"></span>' +
      '<span class="wb-poll-widget-badge">Poll</span>' +
      '<h3 class="wb-poll-widget-title"></h3>' +
      "</header>" +
      '<div class="wb-poll-widget-body">' +
      '<ol class="wb-poll-ranker-list" aria-label="Poll rankings"></ol>' +
      "</div>" +
      "</div>" +
      "</div>" +
      resizeHandlesHtml("wb-poll");
    applyPollWidgetStyles(pollEl, item);
    bindPollWidget(pollEl, item);
    return pollEl;
  }

  function removePollWidgetEl(id) {
    if (!el.pollsLayer) return;
    var node = el.pollsLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderPollWidget(item) {
    if (!el.pollsLayer) return;
    removePollWidgetEl(item.id);
    el.pollsLayer.appendChild(createPollWidgetEl(item));
  }

  function renderAllPollWidgets() {
    if (!el.pollsLayer) return;
    el.pollsLayer.innerHTML = "";
    (board.polls || []).forEach(renderPollWidget);
    if (selectedPollId && findPollItem(selectedPollId)) {
      selectPollWidget(selectedPollId);
    } else {
      deselectPollWidget();
    }
  }

  function clonePollDraft(draft) {
    return {
      title: draft.title,
      selectionCount: draft.selectionCount,
      selectAllQualifying: !!draft.selectAllQualifying,
      options: (draft.options || []).map(function (opt) {
        return {
          id: opt.id,
          title: opt.title,
          description: opt.description || "",
          votes: opt.votes || 0,
          thumb: opt.thumb,
          image: opt.image || "",
        };
      }),
    };
  }

  function placePollWidget(worldX, worldY) {
    if (!pendingPollDraft) return;
    var draft = clonePollDraft(pendingPollDraft);
    var naturalH = estimatePollContentHeight({ options: draft.options });
    var item = {
      id: generatePollId(),
      x: worldX - POLL_DEFAULT_W / 2,
      y: worldY - naturalH / 2,
      width: POLL_DEFAULT_W,
      height: Math.max(POLL_DEFAULT_H, naturalH),
      title: draft.title,
      selectionCount: draft.selectionCount,
      selectAllQualifying: !!draft.selectAllQualifying,
      options: draft.options,
    };
    if (!board.polls) board.polls = [];
    board.polls.push(item);
    pushHistory("poll");
    renderPollWidget(item);
    var placedEl = el.pollsLayer && el.pollsLayer.querySelector('[data-id="' + item.id + '"]');
    if (placedEl) {
      item.height = measurePollContentHeight(placedEl);
      applyPollWidgetGeometry(placedEl, item);
      item.y = worldY - item.height / 2;
      applyPollWidgetGeometry(placedEl, item);
    }
    selectPollWidget(item.id);
    pendingPollDraft = null;
    persistBoardNow();
    activatePanAfterFloatUse();
  }

  function onPollPointerMove(e) {
    if (pollDrag) {
      var item = findPollItem(pollDrag.id);
      if (!item) return;
      var dx = (e.clientX - pollDrag.startX) / board.zoom;
      var dy = (e.clientY - pollDrag.startY) / board.zoom;
      if (!pollDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        pollDrag.moved = true;
      }
      item.x = pollDrag.origX + dx;
      item.y = pollDrag.origY + dy;
      var pollEl = el.pollsLayer.querySelector('[data-id="' + item.id + '"]');
      if (pollEl) applyPollWidgetGeometry(pollEl, item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (pollResize) {
      var rItem = findPollItem(pollResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - pollResize.startX) / board.zoom;
      var rdy = (e.clientY - pollResize.startY) / board.zoom;
      var x = pollResize.origX;
      var y = pollResize.origY;
      var w = pollResize.origW;
      var h = pollResize.origH;

      if (pollResize.corner.indexOf("e") >= 0) w = pollResize.origW + rdx;
      if (pollResize.corner.indexOf("w") >= 0) {
        w = pollResize.origW - rdx;
        x = pollResize.origX + rdx;
      }
      if (pollResize.corner.indexOf("s") >= 0) h = pollResize.origH + rdy;
      if (pollResize.corner.indexOf("n") >= 0) {
        h = pollResize.origH - rdy;
        y = pollResize.origY + rdy;
      }

      if (w < POLL_MIN_W) {
        if (pollResize.corner.indexOf("w") >= 0) x -= POLL_MIN_W - w;
        w = POLL_MIN_W;
      }
      if (h < POLL_MIN_H) {
        if (pollResize.corner.indexOf("n") >= 0) y -= POLL_MIN_H - h;
        h = POLL_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rPollEl = el.pollsLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rPollEl) applyPollWidgetGeometry(rPollEl, rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endPollInteraction() {
    pollDrag = null;
    pollResize = null;
  }

  function deleteBoardPoll(id) {
    if (!board.polls) return;
    var idx = board.polls.findIndex(function (p) {
      return p.id === id;
    });
    if (idx < 0) return;
    board.polls.splice(idx, 1);
    if (selectedPollId === id) deselectPollWidget();
    removePollWidgetEl(id);
    removeConnectorsLinkedToObject("poll", id);
    scheduleSave();
  }

  function generateHeatMapId() {
    return "heatmap-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findHeatMapItem(id) {
    if (!board.heatMaps) return null;
    for (var i = 0; i < board.heatMaps.length; i++) {
      if (board.heatMaps[i].id === id) return board.heatMaps[i];
    }
    return null;
  }

  function formatHeatMapHourLabel(hour) {
    if (hour === 0) return "12:00 am";
    if (hour < 12) return hour + ":00 am";
    if (hour === 12) return "12:00 pm";
    return hour - 12 + ":00 pm";
  }

  function heatMapHash01(str) {
    var h = 0;
    var s = String(str || "");
    var i;
    for (i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return (Math.abs(h) % 10000) / 10000;
  }

  function heatMapOccupancyFraction(day, hour, quarter, seed) {
    var weekend = day >= 5;
    var saturday = day === 5;
    var base;
    if (hour < 6) base = weekend ? 0.12 : 0.16;
    else if (hour < 8) base = weekend ? 0.2 : 0.36;
    else if (hour === 8) base = weekend ? 0.28 : 0.56;
    else if (hour < 12) base = weekend ? (saturday ? 0.46 : 0.34) : 0.84;
    else if (hour === 12) base = weekend ? 0.36 : 0.64;
    else if (hour < 17) base = weekend ? 0.38 : 0.78;
    else if (hour < 19) base = weekend ? 0.44 : 0.5;
    else if (hour < 22) base = weekend ? (saturday ? 0.5 : 0.34) : 0.3;
    else base = weekend ? 0.18 : 0.18;
    if (!weekend && hour === 10) base = 0.96;
    if (!weekend && hour === 11) base = 0.9;

    var n = heatMapHash01(seed + ":" + day + ":" + hour + ":" + quarter);
    if (weekend && hour < 5 && n < 0.12) return 0;
    return Math.max(0.06, Math.min(1, base + (n - 0.5) * 0.22));
  }

  function aggregateTeamAvailability() {
    var members = getTeamMembersForMeeting();
    var total = members.length || 1;
    var slotCounts = {};
    var gridApi = window.StarlingAvailabilityGrid;
    var slotsPerHour = gridApi && gridApi.SLOTS_PER_HOUR ? gridApi.SLOTS_PER_HOUR : 4;
    var seed = (team && team.id) || "team";
    var day;
    var hour;
    var quarter;
    for (day = 0; day < HEATMAP_DAYS; day += 1) {
      for (hour = HEATMAP_START_HOUR; hour < HEATMAP_END_HOUR; hour += 1) {
        for (quarter = 0; quarter < slotsPerHour; quarter += 1) {
          var frac = heatMapOccupancyFraction(day, hour, quarter, seed);
          var count = Math.round(frac * total);
          if (frac > 0 && count < 1) count = 1;
          if (count > total) count = total;
          slotCounts[day + ":" + (hour * slotsPerHour + quarter)] = count;
        }
      }
    }
    return { total: total, slotCounts: slotCounts, memberCount: members.length };
  }

  function heatMapSlotColor(pct) {
    if (pct <= 0) return "#ffffff";
    if (pct <= 33) return "#c8e6c9";
    if (pct <= 66) return "#81c784";
    if (pct < 100) return "#43a047";
    return "#2e7d32";
  }

  function renderHeatMapGridContent(container) {
    if (!container) return;
    var agg = aggregateTeamAvailability();
    var slotsPerHour = window.StarlingAvailabilityGrid
      ? window.StarlingAvailabilityGrid.SLOTS_PER_HOUR
      : 4;

    container.innerHTML = "";

    var legend = document.createElement("div");
    legend.className = "wb-heatmap-legend";
    legend.setAttribute("aria-hidden", "true");
    HEATMAP_LEGEND.forEach(function (entry) {
      var item = document.createElement("div");
      item.className = "wb-heatmap-legend-item";
      var swatch = document.createElement("span");
      swatch.className = "wb-heatmap-legend-swatch";
      swatch.style.backgroundColor = entry.color;
      if (entry.border) swatch.classList.add("wb-heatmap-legend-swatch--bordered");
      var label = document.createElement("span");
      label.className = "wb-heatmap-legend-label";
      label.textContent = entry.label;
      item.appendChild(swatch);
      item.appendChild(label);
      legend.appendChild(item);
    });
    container.appendChild(legend);

    var grid = document.createElement("div");
    grid.className = "wb-heatmap-grid";
    grid.setAttribute("role", "img");
    grid.setAttribute(
      "aria-label",
      "Weekly team availability heat map based on " + agg.memberCount + " members"
    );

    var header = document.createElement("div");
    header.className = "wb-heatmap-grid-header";
    var headerGutter = document.createElement("div");
    headerGutter.className = "wb-heatmap-grid-gutter";
    header.appendChild(headerGutter);
    for (var dayLabelIdx = 0; dayLabelIdx < HEATMAP_DAYS; dayLabelIdx += 1) {
      var dayLabel = document.createElement("div");
      dayLabel.className = "wb-heatmap-day-label";
      dayLabel.textContent =
        HEATMAP_WEEKDAY_LABELS[dayLabelIdx] || "Day " + (dayLabelIdx + 1);
      header.appendChild(dayLabel);
    }
    grid.appendChild(header);

    var body = document.createElement("div");
    body.className = "wb-heatmap-grid-body";

    for (var hour = HEATMAP_START_HOUR; hour < HEATMAP_END_HOUR; hour += 1) {
      var row = document.createElement("div");
      row.className = "wb-heatmap-hour-row";

      var timeLabel = document.createElement("div");
      timeLabel.className = "wb-heatmap-time-label";
      timeLabel.textContent = formatHeatMapHourLabel(hour);
      row.appendChild(timeLabel);

      for (var day = 0; day < HEATMAP_DAYS; day += 1) {
        var col = document.createElement("div");
        col.className = "wb-heatmap-day-col";

        for (var quarter = 0; quarter < slotsPerHour; quarter += 1) {
          var slotIndex = hour * slotsPerHour + quarter;
          var key = day + ":" + slotIndex;
          var count = agg.slotCounts[key] || 0;
          var pct = Math.round((count / agg.total) * 100);
          var cell = document.createElement("div");
          cell.className = "wb-heatmap-slot";
          cell.style.backgroundColor = heatMapSlotColor(pct);
          cell.title = pct + "% available (" + count + " of " + agg.total + ")";
          col.appendChild(cell);
        }
        row.appendChild(col);
      }
      body.appendChild(row);
    }
    grid.appendChild(body);
    container.appendChild(grid);
  }

  function measureHeatMapContentHeight(heatMapEl) {
    var inner = heatMapEl.querySelector(".wb-heatmap-widget-inner");
    if (!inner) return HEATMAP_NATURAL_H;
    inner.style.transform = "none";
    inner.style.width = HEATMAP_NATURAL_W + "px";
    inner.style.height = "auto";
    var measured = inner.offsetHeight;
    return Math.max(HEATMAP_MIN_H, measured || HEATMAP_NATURAL_H);
  }

  function applyHeatMapWidgetGeometry(heatMapEl, item) {
    if (!heatMapEl || !item) return;
    var width = item.width || HEATMAP_DEFAULT_W;
    var height = item.height || HEATMAP_DEFAULT_H;
    heatMapEl.style.left = item.x + "px";
    heatMapEl.style.top = item.y + "px";
    heatMapEl.style.width = width + "px";
    heatMapEl.style.height = height + "px";

    var compact =
      width < HEATMAP_COMPACT_W || height < HEATMAP_COMPACT_H;
    heatMapEl.classList.toggle("wb-heatmap-widget--compact", compact);

    var inner = heatMapEl.querySelector(".wb-heatmap-widget-inner");
    if (!inner) return;

    var contentH = measureHeatMapContentHeight(heatMapEl);
    inner.style.width = HEATMAP_NATURAL_W + "px";
    inner.style.height = contentH + "px";
    inner.style.transformOrigin = "0 0";

    var border = getWidgetBorderInsets(heatMapEl);
    var scaleX = (width - border.x) / HEATMAP_NATURAL_W;
    var scaleY = (height - border.y) / contentH;
    inner.style.transform = "scale(" + scaleX + ", " + scaleY + ")";
  }

  function applyHeatMapWidgetStyles(heatMapEl, item) {
    var subtitleEl = heatMapEl.querySelector(".wb-heatmap-widget-subtitle");
    if (subtitleEl) {
      var agg = aggregateTeamAvailability();
      var memberLine =
        agg.memberCount === 1
          ? "1 team member"
          : agg.memberCount + " team members";
      subtitleEl.textContent = "Weekly availability · Based on " + memberLine;
    }
    var gridHost = heatMapEl.querySelector(".wb-heatmap-grid-host");
    if (gridHost) renderHeatMapGridContent(gridHost);
    applyHeatMapWidgetGeometry(heatMapEl, item);
  }

  function selectHeatMapWidget(id) {
    selectedHeatMapId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectPollWidget();
    deselectPhotoWidget();
    document.querySelectorAll(".wb-heatmap-widget").forEach(function (widget) {
      widget.classList.toggle("is-selected", widget.getAttribute("data-id") === id);
    });
  }

  function deselectHeatMapWidget() {
    selectedHeatMapId = null;
    document.querySelectorAll(".wb-heatmap-widget").forEach(function (widget) {
      widget.classList.remove("is-selected");
    });
  }

  function bindHeatMapWidget(heatMapEl, item) {
    var header = heatMapEl.querySelector(".wb-heatmap-widget-header");

    heatMapEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      selectHeatMapWidget(item.id);
    });

    if (header) {
      header.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        selectHeatMapWidget(item.id);
        heatMapDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
        };
      });
    }

    heatMapEl.querySelectorAll(".wb-heatmap-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectHeatMapWidget(item.id);
        heatMapResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || HEATMAP_DEFAULT_W,
          origH: item.height || HEATMAP_DEFAULT_H,
        };
      });
    });
  }

  function createHeatMapWidgetEl(item) {
    var heatMapEl = document.createElement("div");
    heatMapEl.className = "wb-heatmap-widget";
    heatMapEl.setAttribute("data-id", item.id);
    heatMapEl.innerHTML =
      '<div class="wb-heatmap-widget-clip">' +
      '<div class="wb-heatmap-widget-inner">' +
      '<header class="wb-heatmap-widget-header wb-object-move">' +
      '<span class="wb-object-move-grip"></span>' +
      '<span class="wb-heatmap-widget-badge">Heat map</span>' +
      '<p class="wb-heatmap-widget-subtitle"></p>' +
      "</header>" +
      '<div class="wb-heatmap-grid-host"></div>' +
      "</div>" +
      "</div>" +
      resizeHandlesHtml("wb-heatmap");
    applyHeatMapWidgetStyles(heatMapEl, item);
    bindHeatMapWidget(heatMapEl, item);
    return heatMapEl;
  }

  function removeHeatMapWidgetEl(id) {
    if (!el.heatMapsLayer) return;
    var node = el.heatMapsLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderHeatMapWidget(item) {
    if (!el.heatMapsLayer) return;
    removeHeatMapWidgetEl(item.id);
    el.heatMapsLayer.appendChild(createHeatMapWidgetEl(item));
  }

  function renderAllHeatMapWidgets() {
    if (!el.heatMapsLayer) return;
    el.heatMapsLayer.innerHTML = "";
    (board.heatMaps || []).forEach(renderHeatMapWidget);
    if (selectedHeatMapId && findHeatMapItem(selectedHeatMapId)) {
      selectHeatMapWidget(selectedHeatMapId);
    } else {
      deselectHeatMapWidget();
    deselectPhotoWidget();
    }
  }

  function placeHeatMapWidget(worldX, worldY) {
    var item = {
      id: generateHeatMapId(),
      x: worldX - HEATMAP_DEFAULT_W / 2,
      y: worldY - HEATMAP_DEFAULT_H / 2,
      width: HEATMAP_DEFAULT_W,
      height: HEATMAP_DEFAULT_H,
    };
    if (!board.heatMaps) board.heatMaps = [];
    board.heatMaps.push(item);
    pushHistory("heat-map");
    renderHeatMapWidget(item);
    selectHeatMapWidget(item.id);
    scheduleSave();
    activatePanAfterFloatUse();
  }

  function onHeatMapPointerMove(e) {
    if (heatMapDrag) {
      var item = findHeatMapItem(heatMapDrag.id);
      if (!item) return;
      var dx = (e.clientX - heatMapDrag.startX) / board.zoom;
      var dy = (e.clientY - heatMapDrag.startY) / board.zoom;
      if (!heatMapDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        heatMapDrag.moved = true;
      }
      item.x = heatMapDrag.origX + dx;
      item.y = heatMapDrag.origY + dy;
      var heatMapEl = el.heatMapsLayer.querySelector('[data-id="' + item.id + '"]');
      if (heatMapEl) applyHeatMapWidgetGeometry(heatMapEl, item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (heatMapResize) {
      var rItem = findHeatMapItem(heatMapResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - heatMapResize.startX) / board.zoom;
      var rdy = (e.clientY - heatMapResize.startY) / board.zoom;
      var x = heatMapResize.origX;
      var y = heatMapResize.origY;
      var w = heatMapResize.origW;
      var h = heatMapResize.origH;

      if (heatMapResize.corner.indexOf("e") >= 0) w = heatMapResize.origW + rdx;
      if (heatMapResize.corner.indexOf("w") >= 0) {
        w = heatMapResize.origW - rdx;
        x = heatMapResize.origX + rdx;
      }
      if (heatMapResize.corner.indexOf("s") >= 0) h = heatMapResize.origH + rdy;
      if (heatMapResize.corner.indexOf("n") >= 0) {
        h = heatMapResize.origH - rdy;
        y = heatMapResize.origY + rdy;
      }

      if (w < HEATMAP_MIN_W) {
        if (heatMapResize.corner.indexOf("w") >= 0) x -= HEATMAP_MIN_W - w;
        w = HEATMAP_MIN_W;
      }
      if (h < HEATMAP_MIN_H) {
        if (heatMapResize.corner.indexOf("n") >= 0) y -= HEATMAP_MIN_H - h;
        h = HEATMAP_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rHeatMapEl = el.heatMapsLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rHeatMapEl) applyHeatMapWidgetGeometry(rHeatMapEl, rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endHeatMapInteraction() {
    heatMapDrag = null;
    heatMapResize = null;
  }

  function deleteBoardHeatMap(id) {
    if (!board.heatMaps) return;
    var idx = board.heatMaps.findIndex(function (h) {
      return h.id === id;
    });
    if (idx < 0) return;
    board.heatMaps.splice(idx, 1);
    if (selectedHeatMapId === id) deselectHeatMapWidget();
    removeHeatMapWidgetEl(id);
    removeConnectorsLinkedToObject("heat-map", id);
    scheduleSave();
  }

  function generatePhotoId() {
    return "photo-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findPhotoItem(id) {
    if (!board.images) return null;
    for (var i = 0; i < board.images.length; i++) {
      if (board.images[i].id === id) return board.images[i];
    }
    return null;
  }

  function photoPlacementSize(natW, natH) {
    var w = natW || 200;
    var h = natH || 200;
    var maxDim = PHOTO_DEFAULT_MAX_DIM;
    if (w > maxDim || h > maxDim) {
      var scale = maxDim / Math.max(w, h);
      w = Math.round(w * scale);
      h = Math.round(h * scale);
    }
    return {
      w: Math.max(PHOTO_MIN_W, w),
      h: Math.max(PHOTO_MIN_H, h),
    };
  }

  function readBoardPhotoFile(file, onLoad) {
    if (!file || !onLoad) return;
    if (!file.type || file.type.indexOf("image/") !== 0) return;
    if (file.size > BOARD_IMAGE_MAX_BYTES) {
      window.alert("Please choose an image under 1.5 MB.");
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = reader.result;
      var img = new Image();
      img.onload = function () {
        onLoad({
          src: dataUrl,
          fileName: file.name || "",
          natW: img.naturalWidth,
          natH: img.naturalHeight,
        });
      };
      img.onerror = function () {
        window.alert("Could not load that image.");
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function applyPhotoWidgetGeometry(photoEl, item) {
    if (!photoEl || !item) return;
    var width = item.width || PHOTO_DEFAULT_MAX_DIM;
    var height = item.height || PHOTO_DEFAULT_MAX_DIM;
    photoEl.style.left = item.x + "px";
    photoEl.style.top = item.y + "px";
    photoEl.style.width = width + "px";
    photoEl.style.height = height + "px";
    applyObjectMoveBarScale(photoEl, 1 / (board.zoom || 1));
  }

  function selectPhotoWidget(id) {
    selectedPhotoId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectPollWidget();
    deselectHeatMapWidget();
    document.querySelectorAll(".wb-photo-widget").forEach(function (widget) {
      widget.classList.toggle("is-selected", widget.getAttribute("data-id") === id);
    });
  }

  function deselectPhotoWidget() {
    selectedPhotoId = null;
    document.querySelectorAll(".wb-photo-widget").forEach(function (widget) {
      widget.classList.remove("is-selected");
    });
  }

  function bindPhotoWidget(photoEl, item) {
    function startPhotoDrag(e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      selectPhotoWidget(item.id);
      photoDrag = {
        id: item.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: item.x,
        origY: item.y,
        moved: false,
      };
    }

    photoEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-photo-handle")) return;
      e.stopPropagation();
      selectPhotoWidget(item.id);
    });

    bindObjectMoveBar(photoEl, item, {
      select: selectPhotoWidget,
      startDrag: startPhotoDrag,
    });

    var body = photoEl.querySelector(".wb-photo-widget-body");
    if (body) {
      body.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        startPhotoDrag(e);
      });
    }

    photoEl.querySelectorAll(".wb-photo-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectPhotoWidget(item.id);
        photoResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || PHOTO_DEFAULT_MAX_DIM,
          origH: item.height || PHOTO_DEFAULT_MAX_DIM,
        };
      });
    });
  }

  function createPhotoWidgetEl(item) {
    var photoEl = document.createElement("div");
    photoEl.className = "wb-photo-widget";
    photoEl.setAttribute("data-id", item.id);
    var alt = (item.fileName || "Board photo").replace(/"/g, "");
    photoEl.innerHTML =
      '<div class="wb-photo-widget-clip">' +
      '<div class="wb-photo-widget-inner">' +
      objectMoveBarHtml() +
      '<div class="wb-photo-widget-body">' +
      '<img class="wb-photo-widget-img" src="' +
      escapeHtml(item.src || "") +
      '" alt="' +
      escapeHtml(alt) +
      '" draggable="false" />' +
      "</div>" +
      "</div>" +
      "</div>" +
      resizeHandlesHtml("wb-photo");
    applyPhotoWidgetGeometry(photoEl, item);
    bindPhotoWidget(photoEl, item);
    return photoEl;
  }

  function removePhotoWidgetEl(id) {
    if (!el.imagesLayer) return;
    var node = el.imagesLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderPhotoWidget(item) {
    if (!el.imagesLayer) return;
    el.imagesLayer.appendChild(createPhotoWidgetEl(item));
  }

  function renderAllPhotoWidgets() {
    if (!el.imagesLayer) return;
    el.imagesLayer.innerHTML = "";
    (board.images || []).forEach(renderPhotoWidget);
    if (selectedPhotoId && findPhotoItem(selectedPhotoId)) {
      selectPhotoWidget(selectedPhotoId);
    } else {
      deselectPhotoWidget();
    }
  }

  function placePhotoWidget(worldX, worldY) {
    if (!pendingPhotoDraft) return;
    var dims = photoPlacementSize(pendingPhotoDraft.natW, pendingPhotoDraft.natH);
    var item = {
      id: generatePhotoId(),
      x: worldX - dims.w / 2,
      y: worldY - dims.h / 2,
      width: dims.w,
      height: dims.h,
      src: pendingPhotoDraft.src,
      fileName: pendingPhotoDraft.fileName || "",
    };
    if (!board.images) board.images = [];
    board.images.push(item);
    pushHistory("photo");
    renderPhotoWidget(item);
    selectPhotoWidget(item.id);
    pendingPhotoDraft = null;
    scheduleSave();
    activatePanAfterFloatUse();
  }

  function onPhotoPointerMove(e) {
    if (photoDrag) {
      var item = findPhotoItem(photoDrag.id);
      if (!item) return;
      var dx = (e.clientX - photoDrag.startX) / board.zoom;
      var dy = (e.clientY - photoDrag.startY) / board.zoom;
      if (!photoDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        photoDrag.moved = true;
      }
      item.x = photoDrag.origX + dx;
      item.y = photoDrag.origY + dy;
      var photoEl = el.imagesLayer.querySelector('[data-id="' + item.id + '"]');
      if (photoEl) applyPhotoWidgetGeometry(photoEl, item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (photoResize) {
      var rItem = findPhotoItem(photoResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - photoResize.startX) / board.zoom;
      var rdy = (e.clientY - photoResize.startY) / board.zoom;
      var x = photoResize.origX;
      var y = photoResize.origY;
      var w = photoResize.origW;
      var h = photoResize.origH;

      if (photoResize.corner.indexOf("e") >= 0) w = photoResize.origW + rdx;
      if (photoResize.corner.indexOf("w") >= 0) {
        w = photoResize.origW - rdx;
        x = photoResize.origX + rdx;
      }
      if (photoResize.corner.indexOf("s") >= 0) h = photoResize.origH + rdy;
      if (photoResize.corner.indexOf("n") >= 0) {
        h = photoResize.origH - rdy;
        y = photoResize.origY + rdy;
      }

      if (w < PHOTO_MIN_W) {
        if (photoResize.corner.indexOf("w") >= 0) x -= PHOTO_MIN_W - w;
        w = PHOTO_MIN_W;
      }
      if (h < PHOTO_MIN_H) {
        if (photoResize.corner.indexOf("n") >= 0) y -= PHOTO_MIN_H - h;
        h = PHOTO_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rPhotoEl = el.imagesLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rPhotoEl) applyPhotoWidgetGeometry(rPhotoEl, rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endPhotoInteraction() {
    photoDrag = null;
    photoResize = null;
  }

  function deleteBoardPhoto(id) {
    if (!board.images) return;
    var idx = board.images.findIndex(function (p) {
      return p.id === id;
    });
    if (idx < 0) return;
    board.images.splice(idx, 1);
    if (selectedPhotoId === id) deselectPhotoWidget();
    removePhotoWidgetEl(id);
    removeConnectorsLinkedToObject("photo", id);
    scheduleSave();
  }

  function generateHireId() {
    return "hire-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function appendHireReturnContext(params) {
    var wb = getParams();
    if (wb.priorityId) params.set("priority", wb.priorityId);
    if (wb.teamId) params.set("id", wb.teamId);
    return params;
  }

  function hireSearchUrl(role, hireId, hireType) {
    var params = appendHireReturnContext(new URLSearchParams());
    var trimmed = (role || "").trim();
    if (trimmed) params.set("q", trimmed);
    if (hireId) params.set("board", hireId);
    var qs = params.toString();
    var base = qs ? "hire.html?" + qs : "hire.html";
    if (hireType === "good") return base + "#products";
    return base;
  }

  function hireWidgetCopy(hireType) {
    if (hireType === "good") {
      return {
        badge: "Sourcing",
        empty: "No sources yet — browse sellers to add.",
        link: "Browse sellers",
      };
    }
    return {
      badge: "Hiring",
      empty: "No nominees yet — browse professionals to nominate.",
      link: "Browse professionals",
    };
  }

  function normalizeHireItem(item) {
    if (!item.hireType) item.hireType = "service";
    return item;
  }

  function hireNomineeProfileUrl(proId, hireBoardId) {
    var params = appendHireReturnContext(new URLSearchParams());
    if (proId) params.set("pro", proId);
    if (hireBoardId) params.set("board", hireBoardId);
    var qs = params.toString();
    return qs ? "hire-profile.html?" + qs : "hire-profile.html";
  }

  function hireNomineeNotesIconHtml(nominee, hireBoardId) {
    if (!window.StarlingHireNotes || !nominee || !nominee.proId) return "";
    return window.StarlingHireNotes.notesIconButtonHtml(
      nominee.proId,
      nominee.name || "Professional",
      hireBoardId
    );
  }

  function hireNomineeFolderIconHtml(nominee, hireBoardId) {
    if (!window.StarlingHireProFiles || !nominee || !nominee.proId) return "";
    return window.StarlingHireProFiles.folderIconLinkHtml(
      nominee.proId,
      nominee.name || "Professional",
      hireBoardId
    );
  }

  function ensureHireNominees(item) {
    if (!item.nominees) item.nominees = [];
    return item.nominees;
  }

  function ensureHireSources(item) {
    if (!item.sources) item.sources = [];
    return item.sources;
  }

  function sortHireSources(sources) {
    return sources.slice().sort(function (a, b) {
      if (b.votes !== a.votes) return b.votes - a.votes;
      return a.id.localeCompare(b.id);
    });
  }

  function hireSourceProfileUrl(bizId, hireBoardId) {
    var params = appendHireReturnContext(new URLSearchParams());
    if (bizId) params.set("biz", bizId);
    if (hireBoardId) params.set("board", hireBoardId);
    var qs = params.toString();
    return qs ? "hire-business.html?" + qs : "hire-business.html";
  }

  function sortHireNominees(nominees) {
    return nominees.slice().sort(function (a, b) {
      if (b.votes !== a.votes) return b.votes - a.votes;
      return a.id.localeCompare(b.id);
    });
  }

  function voteHireNominee(hireItem, nomineeId, delta) {
    if (!hireItem) return;
    if (blockIfDelegated("hires")) return;
    var nominees = ensureHireNominees(hireItem);
    var idx = nominees.findIndex(function (n) {
      return n.id === nomineeId;
    });
    if (idx < 0) return;
    var applied = delta * controlledVoterCount("hires", "u-self");
    nominees[idx].votes = Math.max(0, (nominees[idx].votes || 0) + applied);
    hireItem.nominees = sortHireNominees(nominees);
    scheduleSave();
    if (staffPopoverOpen) renderStaffRosterPopover();
  }

  function addNomineeToHire(hireItem, snapshot) {
    if (!hireItem || !snapshot || !snapshot.proId) return false;
    var nominees = ensureHireNominees(hireItem);
    if (
      nominees.some(function (n) {
        return n.proId === snapshot.proId;
      })
    ) {
      return false;
    }
    nominees.push({
      id: "nom-" + snapshot.proId,
      proId: snapshot.proId,
      name: snapshot.name || "Professional",
      title: snapshot.title || "",
      avatar: snapshot.avatar || "",
      bio: snapshot.bio || "",
      rate: snapshot.rate || 0,
      rating: snapshot.rating || 0,
      reviews: snapshot.reviews || 0,
      votes: 0,
    });
    hireItem.nominees = sortHireNominees(nominees);
    syncHireBoardNomineesStorage(hireItem);
    return true;
  }

  function addSourceToHire(hireItem, snapshot) {
    if (!hireItem || !snapshot || !snapshot.bizId || !snapshot.productName) return false;
    var sources = ensureHireSources(hireItem);
    var sourceId =
      "src-" +
      snapshot.bizId +
      "-" +
      String(snapshot.productName)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 48);
    if (
      sources.some(function (source) {
        return source.bizId === snapshot.bizId && source.productName === snapshot.productName;
      })
    ) {
      return false;
    }
    sources.push({
      id: sourceId,
      bizId: snapshot.bizId,
      organization: snapshot.organization || "Seller",
      productName: snapshot.productName,
      productPrice: snapshot.productPrice || "",
      productRaw: snapshot.productRaw || "",
      avatar: snapshot.avatar || "",
      address: snapshot.address || "",
      supplierType: snapshot.supplierType || "",
      votes: 0,
    });
    hireItem.sources = sortHireSources(sources);
    syncHireBoardSourcesStorage(hireItem);
    return true;
  }

  function syncHireBoardNomineesStorage(hireItem) {
    if (!window.StarlingHireNominations || !hireItem) return;
    var proIds = (hireItem.nominees || []).map(function (nominee) {
      return nominee.proId;
    });
    window.StarlingHireNominations.syncBoardNominees(hireItem.id, proIds);
  }

  function syncHireBoardSourcesStorage(hireItem) {
    if (!window.StarlingHireSources || !hireItem) return;
    window.StarlingHireSources.syncBoardSources(hireItem.id, hireItem.sources || []);
  }

  function syncAllHireBoardSourcesStorage() {
    if (!board || !board.hires) return;
    (board.hires || []).forEach(syncHireBoardSourcesStorage);
  }

  function syncAllHireBoardNomineesStorage() {
    if (!board || !board.hires) return;
    (board.hires || []).forEach(syncHireBoardNomineesStorage);
  }

  function processHireNominationQueue() {
    if (!window.StarlingHireNominations || !board || !board.hires) return false;
    var queue = window.StarlingHireNominations.drainAllQueue();
    if (!queue.length) return false;
    var changed = false;
    queue.forEach(function (entry) {
      var hireItem = findHireItem(entry.hireBoardId);
      if (!hireItem || !entry.nominee) return;
      if (addNomineeToHire(hireItem, entry.nominee)) changed = true;
    });
    return changed;
  }

  function processHireSourceQueue() {
    if (!window.StarlingHireSources || !board || !board.hires) return false;
    var queue = window.StarlingHireSources.drainAllQueue();
    if (!queue.length) return false;
    var changed = false;
    queue.forEach(function (entry) {
      var hireItem = findHireItem(entry.hireBoardId);
      if (!hireItem || !entry.source) return;
      if (addSourceToHire(hireItem, entry.source)) changed = true;
    });
    return changed;
  }

  function voteHireSource(hireItem, sourceId, delta) {
    if (!hireItem) return;
    if (blockIfDelegated("hires")) return;
    var sources = ensureHireSources(hireItem);
    var idx = sources.findIndex(function (source) {
      return source.id === sourceId;
    });
    if (idx < 0) return;
    var applied = delta * controlledVoterCount("hires", "u-self");
    sources[idx].votes = Math.max(0, (sources[idx].votes || 0) + applied);
    hireItem.sources = sortHireSources(sources);
    scheduleSave();
    if (staffPopoverOpen) renderStaffRosterPopover();
  }

  function renderHireNomineeList(hireEl, item) {
    var listEl = hireEl.querySelector(".wb-hire-nominee-list");
    var emptyEl = hireEl.querySelector(".wb-hire-nominees-empty");
    if (!listEl) return;
    item = normalizeHireItem(item);
    listEl.innerHTML = "";

    if (item.hireType === "good") {
      var sources = sortHireSources(ensureHireSources(item));
      if (!sources.length) {
        listEl.hidden = true;
        if (emptyEl) emptyEl.hidden = false;
        return;
      }
      if (emptyEl) emptyEl.hidden = true;
      listEl.hidden = false;
      listEl.setAttribute("aria-label", "Sourced items");

      var sourceWinnerIds = getHireWinnerIds(item);
      sources.forEach(function (source, index) {
        var isWinner = !!sourceWinnerIds[source.id];
        var li = document.createElement("li");
        li.className = "wb-hire-nominee-item wb-hire-source-item";
        if (isWinner) li.classList.add("is-winner");
        li.setAttribute("data-nominee-id", source.id);
        li.setAttribute("data-source-id", source.id);
        li.innerHTML =
          (isWinner ? winnerTickHtml("Selected") : "") +
          '<span class="wb-hire-nominee-rank" aria-label="Rank ' +
          (index + 1) +
          '">' +
          (index + 1) +
          "</span>" +
          '<img class="wb-hire-nominee-photo" src="' +
          escapeHtml(source.avatar || "") +
          '" alt="" width="36" height="36" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
          '<div class="wb-hire-nominee-body">' +
          '<span class="wb-hire-source-org">' +
          escapeHtml(source.organization || "Seller") +
          "</span>" +
          '<a class="wb-hire-nominee-name" href="' +
          escapeHtml(hireSourceProfileUrl(source.bizId, item.id)) +
          '">' +
          escapeHtml(source.productName || "Item") +
          "</a>" +
          '<p class="wb-hire-nominee-title">' +
          (source.productPrice ? "$" + escapeHtml(source.productPrice) : escapeHtml(source.address || "")) +
          "</p>" +
          "</div>" +
          '<div class="wb-hire-nominee-vote">' +
          '<button type="button" class="wb-hire-nominee-vote-btn" data-vote="up" aria-label="Vote up">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>' +
          "</button>" +
          '<span class="wb-hire-nominee-vote-score">' +
          escapeHtml(String(source.votes || 0)) +
          "</span>" +
          '<button type="button" class="wb-hire-nominee-vote-btn" data-vote="down" aria-label="Vote down">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>' +
          "</button>" +
          "</div>";
        listEl.appendChild(li);
      });
      return;
    }

    var nominees = sortHireNominees(ensureHireNominees(item));
    listEl.setAttribute("aria-label", "Nominated candidates");

    if (!nominees.length) {
      listEl.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    listEl.hidden = false;

    var winnerIds = getHireWinnerIds(item);

    nominees.forEach(function (nominee, index) {
      var isWinner = !!winnerIds[nominee.id];
      var li = document.createElement("li");
      li.className = "wb-hire-nominee-item";
      if (isWinner) li.classList.add("is-winner");
      li.setAttribute("data-nominee-id", nominee.id);
      li.innerHTML =
        (isWinner ? winnerTickHtml("Selected") : "") +
        '<span class="wb-hire-nominee-rank" aria-label="Rank ' +
        (index + 1) +
        '">' +
        (index + 1) +
        "</span>" +
        '<img class="wb-hire-nominee-photo" src="' +
        escapeHtml(nominee.avatar || "") +
        '" alt="" width="36" height="36" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
        '<div class="wb-hire-nominee-body">' +
        '<div class="wb-hire-nominee-name-row">' +
        '<a class="wb-hire-nominee-name" href="' +
        escapeHtml(hireNomineeProfileUrl(nominee.proId, item.id)) +
        '">' +
        escapeHtml(nominee.name || "Professional") +
        "</a>" +
        hireNomineeNotesIconHtml(nominee, item.id) +
        hireNomineeFolderIconHtml(nominee, item.id) +
        "</div>" +
        '<p class="wb-hire-nominee-title">' +
        escapeHtml(nominee.title || "") +
        "</p>" +
        "</div>" +
        '<div class="wb-hire-nominee-vote">' +
        '<button type="button" class="wb-hire-nominee-vote-btn" data-vote="up" aria-label="Vote up">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>' +
        "</button>" +
        '<span class="wb-hire-nominee-vote-score">' +
        escapeHtml(String(nominee.votes || 0)) +
        "</span>" +
        '<button type="button" class="wb-hire-nominee-vote-btn" data-vote="down" aria-label="Vote down">' +
        '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>' +
        "</button>" +
        "</div>";
      listEl.appendChild(li);
    });
  }

  function findHireItem(id) {
    return (board.hires || []).find(function (item) {
      return item.id === id;
    });
  }

  function estimateHireContentHeight(item) {
    item = normalizeHireItem(item);
    var rowCount =
      item.hireType === "good"
        ? (item.sources ? item.sources : []).length
        : (item.nominees ? item.nominees : []).length;
    if (!rowCount) return HIRE_HEADER_H + HIRE_EMPTY_H + HIRE_FOOTER_H;
    return HIRE_HEADER_H + rowCount * HIRE_ROW_H + HIRE_FOOTER_H;
  }

  function measureHireContentHeight(hireEl, item) {
    var inner = hireEl.querySelector(".wb-hire-widget-inner");
    if (!inner) return estimateHireContentHeight(item);
    var prevTransform = inner.style.transform;
    var prevHeight = inner.style.height;
    inner.style.transform = "none";
    inner.style.width = HIRE_DEFAULT_W + "px";
    inner.style.height = "auto";
    var contentH = inner.scrollHeight;
    inner.style.height = prevHeight;
    inner.style.transform = prevTransform;
    return Math.max(contentH, estimateHireContentHeight(item));
  }

  function getWidgetBorderInsets(widgetEl) {
    var fallback = 2;
    if (!widgetEl || !widgetEl.isConnected) {
      return { x: fallback * 2, y: fallback * 2 };
    }
    var style = window.getComputedStyle(widgetEl);
    return {
      x: (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0),
      y: (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0),
    };
  }

  function applyHireWidgetGeometry(hireEl, item) {
    var width = item.width || HIRE_DEFAULT_W;
    var height = item.height || HIRE_DEFAULT_H;
    hireEl.style.left = item.x + "px";
    hireEl.style.top = item.y + "px";
    hireEl.style.width = width + "px";
    hireEl.style.height = height + "px";

    var inner = hireEl.querySelector(".wb-hire-widget-inner");
    if (!inner) return;

    inner.style.transform = "none";
    inner.style.width = HIRE_DEFAULT_W + "px";
    inner.style.height = "auto";

    var contentH = measureHireContentHeight(hireEl, item);
    inner.style.height = contentH + "px";

    var border = getWidgetBorderInsets(hireEl);
    var scaleX = (width - border.x) / HIRE_DEFAULT_W;
    var scaleY = (height - border.y) / contentH;
    inner.style.transform = "scale(" + scaleX + ", " + scaleY + ")";
  }

  function applyHireWidgetStyles(hireEl, item) {
    item = normalizeHireItem(item);
    var copy = hireWidgetCopy(item.hireType);
    var badgeEl = hireEl.querySelector(".wb-hire-widget-badge");
    if (badgeEl) badgeEl.textContent = copy.badge;
    var titleEl = hireEl.querySelector(".wb-hire-widget-title");
    if (titleEl) titleEl.textContent = item.role || (item.hireType === "good" ? "Good" : "Professional");
    var emptyEl = hireEl.querySelector(".wb-hire-nominees-empty");
    if (emptyEl) emptyEl.textContent = copy.empty;
    var linkEl = hireEl.querySelector(".wb-hire-widget-link");
    if (linkEl) {
      linkEl.textContent = copy.link;
      linkEl.href = hireSearchUrl(item.role, item.id, item.hireType);
      linkEl.removeAttribute("target");
    }
    renderHireNomineeList(hireEl, item);
    item.height = Math.max(
      item.height || HIRE_DEFAULT_H,
      measureHireContentHeight(hireEl, item)
    );
    applyHireWidgetGeometry(hireEl, item);
  }

  function selectHireWidget(id) {
    selectedHireId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    document.querySelectorAll(".wb-hire-widget").forEach(function (widget) {
      widget.classList.toggle("is-selected", widget.getAttribute("data-id") === id);
    });
  }

  function deselectHireWidget() {
    selectedHireId = null;
    document.querySelectorAll(".wb-hire-widget").forEach(function (widget) {
      widget.classList.remove("is-selected");
    });
  }

  function bindHireWidget(hireEl, item) {
    var header = hireEl.querySelector(".wb-hire-widget-header");
    var body = hireEl.querySelector(".wb-hire-widget-body");
    var linkEl = hireEl.querySelector(".wb-hire-widget-link");

    hireEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-hire-widget-link")) return;
      if (e.target.closest(".wb-hire-nominee-name")) return;
      if (e.target.closest(".wb-hire-nominee-vote-btn")) return;
      if (e.target.closest(".hire-notes-icon-btn")) return;
      if (e.target.closest(".hire-folder-icon-link")) return;
      e.stopPropagation();
      selectHireWidget(item.id);
    });

    if (linkEl) {
      linkEl.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
      });
      linkEl.addEventListener("click", function (e) {
        if (suppressHireLinkClick) {
          e.preventDefault();
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        window.location.href = hireSearchUrl(item.role, item.id, item.hireType);
      });
    }

    if (header) {
      header.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        if (e.target.closest(".wb-hire-widget-link")) return;
        if (e.target.closest(".wb-hire-nominee-vote-btn")) return;
        if (e.target.closest(".hire-notes-icon-btn")) return;
        if (e.target.closest(".hire-folder-icon-link")) return;
        e.stopPropagation();
        selectHireWidget(item.id);
        hireDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
        };
      });
    }

    if (body) {
      body.addEventListener("mousedown", function (e) {
        if (e.target.closest(".wb-hire-nominee-name")) {
          e.stopPropagation();
        }
        if (e.target.closest(".hire-folder-icon-link")) {
          e.stopPropagation();
        }
      });
      body.addEventListener("click", function (e) {
        if (window.StarlingHireNotes && window.StarlingHireNotes.handleNotesIconClick(e)) {
          return;
        }
        var profileLink = e.target.closest(".wb-hire-nominee-name");
        if (profileLink) {
          e.preventDefault();
          e.stopPropagation();
          window.location.href = profileLink.getAttribute("href");
          return;
        }
        var voteBtn = e.target.closest(".wb-hire-nominee-vote-btn");
        if (!voteBtn) return;
        e.stopPropagation();
        var row = voteBtn.closest(".wb-hire-nominee-item");
        if (!row) return;
        var nomineeId = row.getAttribute("data-nominee-id");
        if (!nomineeId) return;
        var delta = voteBtn.getAttribute("data-vote") === "up" ? 1 : -1;
        if (item.hireType === "good") {
          voteHireSource(item, nomineeId, delta);
        } else {
          voteHireNominee(item, nomineeId, delta);
        }
        renderHireNomineeList(hireEl, item);
        applyHireWidgetGeometry(hireEl, item);
      });
    }

    hireEl.querySelectorAll(".wb-hire-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectHireWidget(item.id);
        hireResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || HIRE_DEFAULT_W,
          origH: item.height || HIRE_DEFAULT_H,
        };
      });
    });
  }

  function createHireWidgetEl(item) {
    var hireEl = document.createElement("div");
    hireEl.className = "wb-hire-widget";
    hireEl.setAttribute("data-id", item.id);
    hireEl.innerHTML =
      '<div class="wb-hire-widget-inner">' +
      '<header class="wb-hire-widget-header wb-object-move">' +
      '<span class="wb-object-move-grip"></span>' +
      '<span class="wb-hire-widget-badge">Hiring</span>' +
      '<h3 class="wb-hire-widget-title"></h3>' +
      "</header>" +
      '<div class="wb-hire-widget-body">' +
      '<p class="wb-hire-nominees-empty">No nominees yet — browse professionals to nominate.</p>' +
      '<ol class="wb-hire-nominee-list" aria-label="Nominated candidates" hidden></ol>' +
      '<a class="wb-hire-widget-link" href="hire.html">Browse professionals</a>' +
      "</div>" +
      "</div>" +
      resizeHandlesHtml("wb-hire");
    applyHireWidgetStyles(hireEl, item);
    bindHireWidget(hireEl, item);
    return hireEl;
  }

  function removeHireWidgetEl(id) {
    if (!el.hiresLayer) return;
    var node = el.hiresLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderHireWidget(item) {
    if (!el.hiresLayer) return;
    normalizeHireItem(item);
    removeHireWidgetEl(item.id);
    el.hiresLayer.appendChild(createHireWidgetEl(item));
  }

  function renderAllHireWidgets() {
    if (!el.hiresLayer) return;
    el.hiresLayer.innerHTML = "";
    (board.hires || []).forEach(renderHireWidget);
    if (selectedHireId && findHireItem(selectedHireId)) {
      selectHireWidget(selectedHireId);
    } else {
      deselectHireWidget();
    }
  }

  function placeHireWidget(worldX, worldY) {
    if (!pendingHireDraft || !pendingHireDraft.role) return;
    var naturalH = estimateHireContentHeight({ nominees: [] });
    var item = {
      id: generateHireId(),
      x: worldX - HIRE_DEFAULT_W / 2,
      y: worldY - naturalH / 2,
      width: HIRE_DEFAULT_W,
      height: Math.max(HIRE_DEFAULT_H, naturalH),
      hireType: pendingHireDraft.hireType || "service",
      role: pendingHireDraft.role,
      selectionCount: pendingHireDraft.selectionCount,
      selectAllQualifying: !!pendingHireDraft.selectAllQualifying,
      nominees: [],
    };
    if (!board.hires) board.hires = [];
    board.hires.push(item);
    pushHistory("hire");
    renderHireWidget(item);
    var placedEl = el.hiresLayer && el.hiresLayer.querySelector('[data-id="' + item.id + '"]');
    if (placedEl) {
      item.height = measureHireContentHeight(placedEl, item);
      applyHireWidgetGeometry(placedEl, item);
      item.y = worldY - item.height / 2;
      applyHireWidgetGeometry(placedEl, item);
    }
    selectHireWidget(item.id);
    pendingHireDraft = null;
    scheduleSave();
    activatePanAfterFloatUse();
  }

  function onHirePointerMove(e) {
    if (hireDrag) {
      var item = findHireItem(hireDrag.id);
      if (!item) return;
      var dx = (e.clientX - hireDrag.startX) / board.zoom;
      var dy = (e.clientY - hireDrag.startY) / board.zoom;
      if (!hireDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        hireDrag.moved = true;
      }
      item.x = hireDrag.origX + dx;
      item.y = hireDrag.origY + dy;
      var hireEl = el.hiresLayer.querySelector('[data-id="' + item.id + '"]');
      if (hireEl) applyHireWidgetGeometry(hireEl, item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (hireResize) {
      var rItem = findHireItem(hireResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - hireResize.startX) / board.zoom;
      var rdy = (e.clientY - hireResize.startY) / board.zoom;
      var x = hireResize.origX;
      var y = hireResize.origY;
      var w = hireResize.origW;
      var h = hireResize.origH;

      if (hireResize.corner.indexOf("e") >= 0) w = hireResize.origW + rdx;
      if (hireResize.corner.indexOf("w") >= 0) {
        w = hireResize.origW - rdx;
        x = hireResize.origX + rdx;
      }
      if (hireResize.corner.indexOf("s") >= 0) h = hireResize.origH + rdy;
      if (hireResize.corner.indexOf("n") >= 0) {
        h = hireResize.origH - rdy;
        y = hireResize.origY + rdy;
      }

      if (w < HIRE_MIN_W) {
        if (hireResize.corner.indexOf("w") >= 0) x -= HIRE_MIN_W - w;
        w = HIRE_MIN_W;
      }
      if (h < HIRE_MIN_H) {
        if (hireResize.corner.indexOf("n") >= 0) y -= HIRE_MIN_H - h;
        h = HIRE_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rHireEl = el.hiresLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rHireEl) applyHireWidgetGeometry(rHireEl, rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endHireInteraction() {
    if ((hireDrag && hireDrag.moved) || hireResize) {
      suppressHireLinkClick = true;
      setTimeout(function () {
        suppressHireLinkClick = false;
      }, 0);
    }
    hireDrag = null;
    hireResize = null;
  }

  function deleteBoardHire(id) {
    if (!board.hires) return;
    var idx = board.hires.findIndex(function (item) {
      return item.id === id;
    });
    if (idx < 0) return;
    board.hires.splice(idx, 1);
    if (selectedHireId === id) deselectHireWidget();
    removeHireWidgetEl(id);
    removeConnectorsLinkedToObject("hire", id);
    scheduleSave();
  }

  function generateStaffId() {
    return "staff-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function cloneDefaultStaffRoster() {
    return DEFAULT_STAFF_ROSTER.map(function (member) {
      return {
        id: member.id,
        proId: member.proId,
        name: member.name,
        title: member.title,
        avatar: member.avatar,
        contract: member.contract || "Under contract",
      };
    });
  }

  function ensureStaffMembers(item) {
    if (!item.members) item.members = [];
    return item.members;
  }

  function findStaffItem(id) {
    return (board.staff || []).find(function (item) {
      return item.id === id;
    });
  }

  function staffMemberProfileUrl(proId) {
    var params = appendHireReturnContext(new URLSearchParams());
    if (proId) params.set("pro", proId);
    var qs = params.toString();
    return qs ? "hire-profile.html?" + qs : "hire-profile.html";
  }

  function staffTileProfileUrl(item) {
    if (!item) return "#";
    if (item.proId) return staffMemberProfileUrl(item.proId);
    if (item.participantId) {
      var memberParams = appendHireReturnContext(new URLSearchParams());
      memberParams.set("memberId", item.participantId);
      var memberQs = memberParams.toString();
      return memberQs ? "profile.html?" + memberQs : "profile.html";
    }
    return "#";
  }

  function truncatePreviewText(text, maxLen) {
    var value = String(text || "").trim();
    if (!value) return "";
    if (value.length <= maxLen) return value;
    return value.slice(0, maxLen - 1).trim() + "…";
  }

  function resolveStaffTileProDetails(item) {
    if (!item || !item.proId || !window.StarlingHire || !window.StarlingHire.getPro) return null;
    return window.StarlingHire.getPro(item.proId);
  }

  function staffTileProfileTypeLabel(item) {
    if (item && item.proId) return "Professional partner";
    if (item && item.participantId) return "Team member";
    return "Partner";
  }

  function staffTileProfilePreviewBio(item, pro) {
    if (pro && pro.bio) return truncatePreviewText(pro.bio, 140);
    if (item && item.role) return truncatePreviewText(item.role, 140);
    return "Open their profile to see full details.";
  }

  function staffTileProfileHintAvatarHtml(item) {
    if (item.avatar) {
      return (
        '<img class="wb-staff-tile-profile-hint-photo" src="' +
        escapeHtml(item.avatar) +
        '" alt="" width="48" height="48" loading="lazy" decoding="async" referrerpolicy="no-referrer" />'
      );
    }
    if (item.thumb) {
      return (
        '<span class="wb-staff-tile-profile-hint-thumb" aria-hidden="true">' +
        escapeHtml(item.thumb) +
        "</span>"
      );
    }
    return (
      '<span class="wb-staff-tile-profile-hint-emoji" style="background:' +
      escapeHtml(item.emojiColor || "#f5f5f5") +
      '">' +
      escapeHtml(item.emoji || "?") +
      "</span>"
    );
  }

  var staffTileProfileHintEl = null;
  var staffTileProfileHintHideTimer = null;

  function ensureStaffTileProfileHintEl() {
    if (staffTileProfileHintEl) return staffTileProfileHintEl;
    staffTileProfileHintEl = document.createElement("div");
    staffTileProfileHintEl.id = "wb-staff-tile-profile-hint";
    staffTileProfileHintEl.className = "wb-staff-tile-profile-hint";
    staffTileProfileHintEl.hidden = true;
    staffTileProfileHintEl.innerHTML =
      '<div class="wb-staff-tile-profile-hint-media"></div>' +
      '<div class="wb-staff-tile-profile-hint-body">' +
      '<p class="wb-staff-tile-profile-hint-type"></p>' +
      '<p class="wb-staff-tile-profile-hint-name"></p>' +
      '<p class="wb-staff-tile-profile-hint-role"></p>' +
      '<p class="wb-staff-tile-profile-hint-bio"></p>' +
      '<a class="wb-staff-tile-profile-hint-link" href="#">View profile</a>' +
      "</div>";
    document.body.appendChild(staffTileProfileHintEl);

    staffTileProfileHintEl.addEventListener("mouseenter", function () {
      if (staffTileProfileHintHideTimer) {
        window.clearTimeout(staffTileProfileHintHideTimer);
        staffTileProfileHintHideTimer = null;
      }
    });
    staffTileProfileHintEl.addEventListener("mouseleave", function () {
      scheduleHideStaffTileProfileHint();
    });
    staffTileProfileHintEl.addEventListener("mousedown", function (e) {
      e.stopPropagation();
    });
    staffTileProfileHintEl.addEventListener("click", function (e) {
      e.stopPropagation();
    });

    return staffTileProfileHintEl;
  }

  function positionStaffTileProfileHint(anchorEl) {
    var hint = ensureStaffTileProfileHintEl();
    if (!anchorEl) return;

    hint.hidden = false;
    var clip = getFloatPopoverClipRect();
    var anchorRect = anchorEl.getBoundingClientRect();
    var hintRect = hint.getBoundingClientRect();
    var gap = 10;
    var left = anchorRect.right + gap;
    var top = anchorRect.top + anchorRect.height / 2 - hintRect.height / 2;

    if (left + hintRect.width > clip.right) {
      left = anchorRect.left - hintRect.width - gap;
    }
    if (left < clip.left) {
      left = clip.left;
    }
    if (top < clip.top) {
      top = clip.top;
    } else if (top + hintRect.height > clip.bottom) {
      top = Math.max(clip.top, clip.bottom - hintRect.height);
    }

    hint.style.left = left + "px";
    hint.style.top = top + "px";
  }

  function showStaffTileProfileHint(mediaEl, item) {
    if (!mediaEl || !item) return;
    if (staffTileProfileHintHideTimer) {
      window.clearTimeout(staffTileProfileHintHideTimer);
      staffTileProfileHintHideTimer = null;
    }

    var pro = resolveStaffTileProDetails(item);
    var profileUrl = staffTileProfileUrl(item);
    var hint = ensureStaffTileProfileHintEl();
    var mediaSlot = hint.querySelector(".wb-staff-tile-profile-hint-media");
    var typeEl = hint.querySelector(".wb-staff-tile-profile-hint-type");
    var nameEl = hint.querySelector(".wb-staff-tile-profile-hint-name");
    var roleEl = hint.querySelector(".wb-staff-tile-profile-hint-role");
    var bioEl = hint.querySelector(".wb-staff-tile-profile-hint-bio");
    var linkEl = hint.querySelector(".wb-staff-tile-profile-hint-link");

    if (mediaSlot) mediaSlot.innerHTML = staffTileProfileHintAvatarHtml(item);
    if (typeEl) typeEl.textContent = staffTileProfileTypeLabel(item);
    if (nameEl) nameEl.textContent = (pro && pro.name) || item.name || "Partner";
    if (roleEl) {
      roleEl.textContent = (pro && pro.title) || item.role || "";
      roleEl.hidden = !roleEl.textContent;
    }
    if (bioEl) bioEl.textContent = staffTileProfilePreviewBio(item, pro);
    if (linkEl) {
      linkEl.href = profileUrl;
      linkEl.hidden = !profileUrl || profileUrl === "#";
    }

    hint.hidden = false;
    window.requestAnimationFrame(function () {
      positionStaffTileProfileHint(mediaEl);
    });
  }

  function scheduleHideStaffTileProfileHint() {
    if (staffTileProfileHintHideTimer) window.clearTimeout(staffTileProfileHintHideTimer);
    staffTileProfileHintHideTimer = window.setTimeout(function () {
      staffTileProfileHintHideTimer = null;
      hideStaffTileProfileHint();
    }, 120);
  }

  function hideStaffTileProfileHint() {
    if (staffTileProfileHintEl) staffTileProfileHintEl.hidden = true;
  }

  function bindStaffTileProfilePreview(mediaEl, item) {
    if (!mediaEl) return;
    mediaEl.classList.add("wb-staff-tile-media--interactive");
    mediaEl.setAttribute("tabindex", "0");
    mediaEl.setAttribute("role", "button");
    mediaEl.setAttribute(
      "aria-label",
      "Preview profile for " + (item.name || "partner")
    );

    mediaEl.addEventListener("mousedown", function (e) {
      e.stopPropagation();
    });
    mediaEl.addEventListener("mouseenter", function () {
      showStaffTileProfileHint(mediaEl, item);
    });
    mediaEl.addEventListener("mouseleave", function () {
      scheduleHideStaffTileProfileHint();
    });
    mediaEl.addEventListener("focus", function () {
      showStaffTileProfileHint(mediaEl, item);
    });
    mediaEl.addEventListener("blur", function () {
      scheduleHideStaffTileProfileHint();
    });
  }

  function renderStaffMemberList(staffEl, item) {
    var listEl = staffEl.querySelector(".wb-staff-member-list");
    if (!listEl) return;
    var members = ensureStaffMembers(item);
    listEl.innerHTML = "";

    members.forEach(function (member) {
      var li = document.createElement("li");
      li.className = "wb-staff-member-item";
      li.setAttribute("data-member-id", member.id);
      li.innerHTML =
        '<img class="wb-staff-member-photo" src="' +
        escapeHtml(member.avatar || "") +
        '" alt="" width="36" height="36" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
        '<div class="wb-staff-member-body">' +
        '<a class="wb-staff-member-name" href="' +
        escapeHtml(staffMemberProfileUrl(member.proId)) +
        '">' +
        escapeHtml(member.name || "Professional") +
        "</a>" +
        '<p class="wb-staff-member-title">' +
        escapeHtml(member.title || "") +
        "</p>" +
        '<p class="wb-staff-member-contract">' +
        escapeHtml(member.contract || "Under contract") +
        "</p>" +
        "</div>";
      listEl.appendChild(li);
    });
  }

  function estimateStaffContentHeight(item) {
    var memberCount = Math.max(1, (item && item.members ? item.members : []).length);
    return STAFF_HEADER_H + memberCount * STAFF_ROW_H;
  }

  function measureStaffContentHeight(staffEl, item) {
    var inner = staffEl.querySelector(".wb-staff-widget-inner");
    if (!inner) return estimateStaffContentHeight(item);
    var prevTransform = inner.style.transform;
    var prevHeight = inner.style.height;
    inner.style.transform = "none";
    inner.style.width = STAFF_DEFAULT_W + "px";
    inner.style.height = "auto";
    var contentH = inner.scrollHeight;
    inner.style.height = prevHeight;
    inner.style.transform = prevTransform;
    return Math.max(contentH, estimateStaffContentHeight(item));
  }

  function applyStaffWidgetGeometry(staffEl, item) {
    var width = item.width || STAFF_DEFAULT_W;
    var height = item.height || STAFF_DEFAULT_H;
    staffEl.style.left = item.x + "px";
    staffEl.style.top = item.y + "px";
    staffEl.style.width = width + "px";
    staffEl.style.height = height + "px";

    var inner = staffEl.querySelector(".wb-staff-widget-inner");
    if (!inner) return;

    inner.style.transform = "none";
    inner.style.width = STAFF_DEFAULT_W + "px";
    inner.style.height = "auto";

    var contentH = measureStaffContentHeight(staffEl, item);
    inner.style.height = contentH + "px";

    var border = getWidgetBorderInsets(staffEl);
    var scaleX = (width - border.x) / STAFF_DEFAULT_W;
    var scaleY = (height - border.y) / contentH;
    inner.style.transform = "scale(" + scaleX + ", " + scaleY + ")";
  }

  function applyStaffWidgetStyles(staffEl, item) {
    var titleEl = staffEl.querySelector(".wb-staff-widget-title");
    if (titleEl) titleEl.textContent = item.title || "Staff under contract";
    renderStaffMemberList(staffEl, item);
    item.height = Math.max(
      item.height || STAFF_DEFAULT_H,
      measureStaffContentHeight(staffEl, item)
    );
    applyStaffWidgetGeometry(staffEl, item);
  }

  function selectStaffWidget(id) {
    selectedStaffId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    document.querySelectorAll(".wb-staff-widget").forEach(function (widget) {
      widget.classList.toggle("is-selected", widget.getAttribute("data-id") === id);
    });
  }

  function deselectStaffWidget() {
    selectedStaffId = null;
    document.querySelectorAll(".wb-staff-widget").forEach(function (widget) {
      widget.classList.remove("is-selected");
    });
  }

  function bindStaffWidget(staffEl, item) {
    var header = staffEl.querySelector(".wb-staff-widget-header");
    var body = staffEl.querySelector(".wb-staff-widget-body");

    staffEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-staff-member-name")) return;
      e.stopPropagation();
      selectStaffWidget(item.id);
    });

    if (header) {
      header.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        selectStaffWidget(item.id);
        staffDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
        };
      });
    }

    if (body) {
      body.addEventListener("mousedown", function (e) {
        if (e.target.closest(".wb-staff-member-name")) {
          e.stopPropagation();
        }
      });
      body.addEventListener("click", function (e) {
        var profileLink = e.target.closest(".wb-staff-member-name");
        if (!profileLink) return;
        e.preventDefault();
        e.stopPropagation();
        window.location.href = profileLink.getAttribute("href");
      });
    }

    staffEl.querySelectorAll(".wb-staff-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectStaffWidget(item.id);
        staffResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || STAFF_DEFAULT_W,
          origH: item.height || STAFF_DEFAULT_H,
        };
      });
    });
  }

  function createStaffWidgetEl(item) {
    var staffEl = document.createElement("div");
    staffEl.className = "wb-staff-widget";
    staffEl.setAttribute("data-id", item.id);
    staffEl.innerHTML =
      '<div class="wb-staff-widget-inner">' +
      '<header class="wb-staff-widget-header wb-object-move">' +
      '<span class="wb-object-move-grip"></span>' +
      '<span class="wb-staff-widget-badge">Staff</span>' +
      '<h3 class="wb-staff-widget-title"></h3>' +
      "</header>" +
      '<div class="wb-staff-widget-body">' +
      '<ol class="wb-staff-member-list" aria-label="Staff under contract"></ol>' +
      "</div>" +
      "</div>" +
      resizeHandlesHtml("wb-staff");
    applyStaffWidgetStyles(staffEl, item);
    bindStaffWidget(staffEl, item);
    return staffEl;
  }

  function removeStaffWidgetEl(id) {
    if (!el.staffLayer) return;
    var node = el.staffLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderStaffWidget(item) {
    if (!el.staffLayer) return;
    removeStaffWidgetEl(item.id);
    el.staffLayer.appendChild(createStaffWidgetEl(item));
  }

  function renderAllStaffWidgets() {
    if (!el.staffLayer) return;
    el.staffLayer.querySelectorAll(".wb-staff-widget").forEach(function (widget) {
      widget.remove();
    });
    (board.staff || []).forEach(renderStaffWidget);
    if (selectedStaffId && findStaffItem(selectedStaffId)) {
      selectStaffWidget(selectedStaffId);
    } else {
      deselectStaffWidget();
    }
  }

  function placeStaffWidget(worldX, worldY) {
    var members = cloneDefaultStaffRoster();
    var naturalH = estimateStaffContentHeight({ members: members });
    var item = {
      id: generateStaffId(),
      x: worldX - STAFF_DEFAULT_W / 2,
      y: worldY - naturalH / 2,
      width: STAFF_DEFAULT_W,
      height: Math.max(STAFF_DEFAULT_H, naturalH),
      title: "Staff under contract",
      members: members,
    };
    if (!board.staff) board.staff = [];
    board.staff.push(item);
    pushHistory("staff");
    renderStaffWidget(item);
    var placedEl = el.staffLayer && el.staffLayer.querySelector('[data-id="' + item.id + '"]');
    if (placedEl) {
      item.height = measureStaffContentHeight(placedEl, item);
      applyStaffWidgetGeometry(placedEl, item);
      item.y = worldY - item.height / 2;
      applyStaffWidgetGeometry(placedEl, item);
    }
    selectStaffWidget(item.id);
    scheduleSave();
    activatePanAfterFloatUse();
  }

  function onStaffPointerMove(e) {
    if (staffDrag) {
      var item = findStaffItem(staffDrag.id);
      if (!item) return;
      var dx = (e.clientX - staffDrag.startX) / board.zoom;
      var dy = (e.clientY - staffDrag.startY) / board.zoom;
      if (!staffDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        staffDrag.moved = true;
      }
      item.x = staffDrag.origX + dx;
      item.y = staffDrag.origY + dy;
      var staffEl = el.staffLayer.querySelector('[data-id="' + item.id + '"]');
      if (staffEl) applyStaffWidgetGeometry(staffEl, item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (staffResize) {
      var rItem = findStaffItem(staffResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - staffResize.startX) / board.zoom;
      var rdy = (e.clientY - staffResize.startY) / board.zoom;
      var x = staffResize.origX;
      var y = staffResize.origY;
      var w = staffResize.origW;
      var h = staffResize.origH;

      if (staffResize.corner.indexOf("e") >= 0) w = staffResize.origW + rdx;
      if (staffResize.corner.indexOf("w") >= 0) {
        w = staffResize.origW - rdx;
        x = staffResize.origX + rdx;
      }
      if (staffResize.corner.indexOf("s") >= 0) h = staffResize.origH + rdy;
      if (staffResize.corner.indexOf("n") >= 0) {
        h = staffResize.origH - rdy;
        y = staffResize.origY + rdy;
      }

      if (w < STAFF_MIN_W) {
        if (staffResize.corner.indexOf("w") >= 0) x -= STAFF_MIN_W - w;
        w = STAFF_MIN_W;
      }
      if (h < STAFF_MIN_H) {
        if (staffResize.corner.indexOf("n") >= 0) y -= STAFF_MIN_H - h;
        h = STAFF_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rStaffEl = el.staffLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rStaffEl) applyStaffWidgetGeometry(rStaffEl, rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endStaffInteraction() {
    staffDrag = null;
    staffResize = null;
  }

  function deleteBoardStaff(id) {
    if (!board.staff) return;
    var idx = board.staff.findIndex(function (item) {
      return item.id === id;
    });
    if (idx < 0) return;
    board.staff.splice(idx, 1);
    if (selectedStaffId === id) deselectStaffWidget();
    removeStaffWidgetEl(id);
    removeConnectorsLinkedToObject("staff", id);
    scheduleSave();
  }

  function cloneStaffTileDraft(person) {
    return {
      name: person.organization || person.name || "Member",
      role: person.productNote || person.title || "",
      avatar: person.avatar || "",
      thumb: person.thumb || "",
      emoji: person.emoji || "?",
      emojiColor: person.emojiColor || "#000000",
      proId: person.proId || "",
      participantId: person.participantId || "",
      bizId: person.bizId || "",
      productName: person.productName || "",
    };
  }

  function beginStaffTilePlacement(person) {
    pendingStaffTileDraft = cloneStaffTileDraft(person);
    closeStaffRosterPopover();
    setFloatShape("staff-tile");
  }

  function generateStaffTileId() {
    return "stile-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findStaffTileItem(id) {
    return (board.staffTiles || []).find(function (item) {
      return item.id === id;
    });
  }

  function staffTileAvatarHtml(item) {
    if (item.avatar) {
      return (
        '<img class="wb-staff-tile-photo" src="' +
        escapeHtml(item.avatar) +
        '" alt="" width="64" height="64" loading="lazy" decoding="async" referrerpolicy="no-referrer" />'
      );
    }
    if (item.thumb) {
      return (
        '<span class="wb-staff-tile-thumb" aria-hidden="true">' +
        escapeHtml(item.thumb) +
        "</span>"
      );
    }
    return (
      '<span class="wb-staff-tile-emoji" style="background:' +
      escapeHtml(item.emojiColor || "#f5f5f5") +
      '">' +
      escapeHtml(item.emoji || "?") +
      "</span>"
    );
  }

  function applyStaffTileStyles(tileEl, item) {
    var width = item.width || STAFF_TILE_DEFAULT_W;
    var height = item.height || STAFF_TILE_DEFAULT_H;
    tileEl.style.left = item.x + "px";
    tileEl.style.top = item.y + "px";
    tileEl.style.width = width + "px";
    tileEl.style.height = height + "px";

    var roleEl = tileEl.querySelector(".wb-staff-tile-role");
    if (roleEl) roleEl.textContent = item.role || "—";

    var mediaEl = tileEl.querySelector(".wb-staff-tile-media");
    if (mediaEl) {
      mediaEl.innerHTML = staffTileAvatarHtml(item);
      mediaEl.setAttribute(
        "aria-label",
        "Preview profile for " + (item.name || "partner")
      );
    }
  }

  function selectStaffTile(id) {
    selectedStaffTileId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    document.querySelectorAll(".wb-staff-tile").forEach(function (tile) {
      tile.classList.toggle("is-selected", tile.getAttribute("data-id") === id);
    });
  }

  function deselectStaffTile() {
    selectedStaffTileId = null;
    document.querySelectorAll(".wb-staff-tile").forEach(function (tile) {
      tile.classList.remove("is-selected");
    });
  }

  function bindStaffTile(tileEl, item) {
    var header = tileEl.querySelector(".wb-staff-tile-header");

    tileEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-staff-tile-media")) return;
      e.stopPropagation();
      selectStaffTile(item.id);
    });

    if (header) {
      header.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        selectStaffTile(item.id);
        staffTileDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
          linkedContractId: item.linkedContractId || null,
          linkedContractOrigX: null,
          linkedContractOrigY: null,
        };
        hideStaffTileProfileHint();
        if (item.linkedContractId) {
          var linkedContract = findContractItem(item.linkedContractId);
          if (linkedContract) {
            staffTileDrag.linkedContractOrigX = linkedContract.x;
            staffTileDrag.linkedContractOrigY = linkedContract.y;
          }
        }
      });
    }

    tileEl.querySelectorAll(".wb-staff-tile-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectStaffTile(item.id);
        staffTileResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || STAFF_TILE_DEFAULT_W,
          origH: item.height || STAFF_TILE_DEFAULT_H,
        };
      });
    });
  }

  function createStaffTileEl(item) {
    var tileEl = document.createElement("div");
    tileEl.className = "wb-staff-tile";
    tileEl.setAttribute("data-id", item.id);
    tileEl.innerHTML =
      '<div class="wb-staff-tile-shell">' +
      '<header class="wb-staff-tile-header wb-object-move">' +
      '<span class="wb-object-move-grip"></span>' +
      "</header>" +
      '<div class="wb-staff-tile-body">' +
      '<div class="wb-staff-tile-media"></div>' +
      '<p class="wb-staff-tile-role"></p>' +
      "</div>" +
      "</div>" +
      resizeHandlesHtml("wb-staff-tile");
    applyStaffTileStyles(tileEl, item);
    bindStaffTile(tileEl, item);
    var mediaEl = tileEl.querySelector(".wb-staff-tile-media");
    bindStaffTileProfilePreview(mediaEl, item);
    return tileEl;
  }

  function removeStaffTileEl(id) {
    if (!el.staffLayer) return;
    var node = el.staffLayer.querySelector('.wb-staff-tile[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function renderStaffTile(item) {
    if (!el.staffLayer) return;
    removeStaffTileEl(item.id);
    el.staffLayer.appendChild(createStaffTileEl(item));
  }

  function renderAllStaffTiles() {
    if (!el.staffLayer) return;
    el.staffLayer.querySelectorAll(".wb-staff-tile").forEach(function (tile) {
      tile.remove();
    });
    (board.staffTiles || []).forEach(renderStaffTile);
    if (selectedStaffTileId && findStaffTileItem(selectedStaffTileId)) {
      selectStaffTile(selectedStaffTileId);
    } else {
      deselectStaffTile();
    }
  }

  function placeStaffTile(worldX, worldY) {
    if (!pendingStaffTileDraft) return;
    var draft = pendingStaffTileDraft;
    var item = {
      id: generateStaffTileId(),
      x: worldX - STAFF_TILE_DEFAULT_W / 2,
      y: worldY - STAFF_TILE_DEFAULT_H / 2,
      width: STAFF_TILE_DEFAULT_W,
      height: STAFF_TILE_DEFAULT_H,
      name: draft.name,
      role: draft.role,
      avatar: draft.avatar,
      thumb: draft.thumb,
      emoji: draft.emoji,
      emojiColor: draft.emojiColor,
      proId: draft.proId,
      participantId: draft.participantId,
    };
    if (!board.staffTiles) board.staffTiles = [];
    board.staffTiles.push(item);
    pushHistory("staff-tile");
    renderStaffTile(item);
    selectStaffTile(item.id);
    scheduleSave();
    pendingStaffTileDraft = null;
    clearFloatShape();
    activatePanAfterFloatUse();
  }

  function onStaffTilePointerMove(e) {
    if (staffTileDrag) {
      var item = findStaffTileItem(staffTileDrag.id);
      if (!item) return;
      var dx = (e.clientX - staffTileDrag.startX) / board.zoom;
      var dy = (e.clientY - staffTileDrag.startY) / board.zoom;
      if (!staffTileDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        staffTileDrag.moved = true;
        hideStaffTileProfileHint();
      }
      item.x = staffTileDrag.origX + dx;
      item.y = staffTileDrag.origY + dy;
      var tileEl = el.staffLayer.querySelector('.wb-staff-tile[data-id="' + item.id + '"]');
      if (tileEl) applyStaffTileStyles(tileEl, item);
      if (staffTileDrag.linkedContractId && staffTileDrag.linkedContractOrigX != null) {
        var linkedContract = findContractItem(staffTileDrag.linkedContractId);
        if (linkedContract) {
          linkedContract.x = staffTileDrag.linkedContractOrigX + dx;
          linkedContract.y = staffTileDrag.linkedContractOrigY + dy;
          var markerEl =
            el.contractsLayer && el.contractsLayer.querySelector('[data-id="' + linkedContract.id + '"]');
          if (markerEl) applyContractMarkerStyles(markerEl, linkedContract);
          renderAgreementBubble(linkedContract.id);
        }
      } else {
        syncContractToLinkedStaffTile(item);
      }
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (staffTileResize) {
      var rItem = findStaffTileItem(staffTileResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - staffTileResize.startX) / board.zoom;
      var rdy = (e.clientY - staffTileResize.startY) / board.zoom;
      var x = staffTileResize.origX;
      var y = staffTileResize.origY;
      var w = staffTileResize.origW;
      var h = staffTileResize.origH;

      if (staffTileResize.corner.indexOf("e") >= 0) w = staffTileResize.origW + rdx;
      if (staffTileResize.corner.indexOf("w") >= 0) {
        w = staffTileResize.origW - rdx;
        x = staffTileResize.origX + rdx;
      }
      if (staffTileResize.corner.indexOf("s") >= 0) h = staffTileResize.origH + rdy;
      if (staffTileResize.corner.indexOf("n") >= 0) {
        h = staffTileResize.origH - rdy;
        y = staffTileResize.origY + rdy;
      }

      if (w < STAFF_TILE_MIN_W) {
        if (staffTileResize.corner.indexOf("w") >= 0) x -= STAFF_TILE_MIN_W - w;
        w = STAFF_TILE_MIN_W;
      }
      if (h < STAFF_TILE_MIN_H) {
        if (staffTileResize.corner.indexOf("n") >= 0) y -= STAFF_TILE_MIN_H - h;
        h = STAFF_TILE_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rTile = el.staffLayer.querySelector('.wb-staff-tile[data-id="' + rItem.id + '"]');
      if (rTile) applyStaffTileStyles(rTile, rItem);
      syncContractToLinkedStaffTile(rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endStaffTileInteraction() {
    staffTileDrag = null;
    staffTileResize = null;
  }

  function deleteBoardStaffTile(id) {
    if (!board.staffTiles) return;
    var idx = board.staffTiles.findIndex(function (item) {
      return item.id === id;
    });
    if (idx < 0) return;
    board.staffTiles.splice(idx, 1);
    if (selectedStaffTileId === id) deselectStaffTile();
    removeStaffTileEl(id);
    unlinkAgreementsForStaffTile(id);
    removeConnectorsLinkedToObject("staff-tile", id);
    scheduleSave();
  }

  function closeHirePopover() {
    if (!el.hirePopover) return;
    el.hirePopover.hidden = true;
    resetFloatPopoverPosition(el.hirePopover);
    hirePopoverOpen = false;
    hirePopoverStep = "type";
    hireDraftType = "";
    if (el.hireBtn) {
      el.hireBtn.setAttribute("aria-expanded", "false");
      el.hireBtn.classList.remove("has-popover-open");
    }
  }

  function setHireDraftType(hireType) {
    hireDraftType = hireType || "";
    if (!el.hireTypeOptions) return;
    el.hireTypeOptions.querySelectorAll(".wb-hire-type-btn").forEach(function (btn) {
      var selected = btn.getAttribute("data-hire-type") === hireType;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", selected ? "true" : "false");
    });
    if (el.hireTypeContinue) {
      el.hireTypeContinue.disabled = !hireType;
    }
    if (hirePopoverOpen) scheduleFloatPopoverFit(el.hirePopover);
  }

  function showHirePopoverStep(step) {
    hirePopoverStep = step || "type";
    if (el.hireStepType) el.hireStepType.hidden = step !== "type";
    if (el.hireFormService) el.hireFormService.hidden = step !== "service";
    if (el.hireFormGood) el.hireFormGood.hidden = step !== "good";
    if (hirePopoverOpen) scheduleFloatPopoverFit(el.hirePopover);

    window.setTimeout(function () {
      if (step === "service" && el.hireRoleInput) el.hireRoleInput.focus();
      else if (step === "good" && el.hireGoodQueryInput) el.hireGoodQueryInput.focus();
    }, 0);
  }

  function resetHirePopoverForms() {
    hireDraftType = "";
    setHireDraftType("");
    if (el.hireFormService) el.hireFormService.reset();
    if (el.hireFormGood) el.hireFormGood.reset();
    if (el.hireSelectionCountInput) el.hireSelectionCountInput.value = "1";
    if (el.hireGoodSelectionCountInput) el.hireGoodSelectionCountInput.value = "1";
    updateHireSelectionModeUI("service");
    updateHireSelectionModeUI("good");
    showHirePopoverStep("type");
  }

  function openHirePopover() {
    if (!el.hirePopover) return;
    closeMeetingPopover();
    closeConsensusPopover();
    closeConnectorPopover();
    closePollPopover();
    closeStaffRosterPopover();
    closeContractPopover();
    resetHirePopoverForms();
    el.hirePopover.hidden = false;
    hirePopoverOpen = true;
    if (el.hireBtn) {
      el.hireBtn.setAttribute("aria-expanded", "true");
      el.hireBtn.classList.add("has-popover-open");
    }
    scheduleFloatPopoverFit(el.hirePopover);
  }

  function toggleHirePopover() {
    if (hirePopoverOpen) closeHirePopover();
    else {
      closeContractPopover();
      closeConsensusPopover();
      openHirePopover();
    }
  }

  function updateHireSelectionModeUI(kind) {
    var isGood = kind === "good";
    var selectAllEl = isGood ? el.hireGoodSelectAllQualifying : el.hireSelectAllQualifying;
    var countWrap = isGood ? el.hireGoodSelectionCountWrap : el.hireSelectionCountWrap;
    var countInput = isGood ? el.hireGoodSelectionCountInput : el.hireSelectionCountInput;
    var selectAll = selectAllEl ? selectAllEl.checked : false;

    if (countWrap) countWrap.hidden = !!selectAll;
    if (countInput) {
      countInput.required = !selectAll;
      countInput.disabled = !!selectAll;
    }
    if (selectAllEl) {
      selectAllEl.setAttribute("aria-checked", selectAll ? "true" : "false");
    }
    if (hirePopoverOpen) scheduleFloatPopoverFit(el.hirePopover);
  }

  function readHireDraftFromForm(hireType) {
    var isGood = hireType === "good";
    var roleInput = isGood ? el.hireGoodQueryInput : el.hireRoleInput;
    var selectAllEl = isGood ? el.hireGoodSelectAllQualifying : el.hireSelectAllQualifying;
    var countInput = isGood ? el.hireGoodSelectionCountInput : el.hireSelectionCountInput;
    var role = roleInput ? roleInput.value.trim() : "";
    var selectAllQualifying = selectAllEl ? selectAllEl.checked : false;
    var selectionCount = 1;
    if (!selectAllQualifying && countInput) {
      selectionCount = parseInt(countInput.value, 10);
      if (!Number.isFinite(selectionCount) || selectionCount < 1) selectionCount = 1;
    }
    return {
      hireType: hireType,
      role: role,
      selectionCount: selectionCount,
      selectAllQualifying: selectAllQualifying,
    };
  }

  function handleHireFormSubmit(event, hireType) {
    event.preventDefault();
    var draft = readHireDraftFromForm(hireType);
    if (!draft.role) {
      var roleInput = hireType === "good" ? el.hireGoodQueryInput : el.hireRoleInput;
      if (roleInput) roleInput.focus();
      return;
    }
    var countInput =
      hireType === "good" ? el.hireGoodSelectionCountInput : el.hireSelectionCountInput;
    if (!draft.selectAllQualifying && countInput && !countInput.checkValidity()) {
      countInput.focus();
      return;
    }
    pendingHireDraft = draft;
    closeHirePopover();
    setFloatShape("hire");
  }

  function handleConsensusAimSubmit(event) {
    event.preventDefault();
    var aim = el.consensusAimInput ? el.consensusAimInput.value.trim() : "";
    if (!aim) {
      if (el.consensusAimInput) el.consensusAimInput.focus();
      return;
    }
    consensusDraftAim = aim;
    var durationMs = CONSENSUS_DEFAULT_VOTE_DURATION_MS;
    if (el.consensusDurationSelect) {
      durationMs = clampConsensusVoteDurationMs(el.consensusDurationSelect.value);
    }
    consensusDraftDurationMs = durationMs;
    showConsensusPopoverStep("subject");
  }

  function setConsensusDraftSubjectType(subjectType) {
    consensusDraftSubjectType = subjectType || "";
    if (!el.consensusSubjectOptions) return;
    el.consensusSubjectOptions.querySelectorAll(".wb-consensus-subject-btn").forEach(function (btn) {
      var selected = btn.getAttribute("data-subject") === subjectType;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", selected ? "true" : "false");
    });
    if (el.consensusSubjectContinue) {
      el.consensusSubjectContinue.disabled = !subjectType;
    }
    if (consensusPopoverOpen) scheduleFloatPopoverFit(el.consensusPopover);
  }

  function setConsensusOptionRowImage(row, dataUrl) {
    if (!row) return;
    row.dataset.image = dataUrl || "";
    var preview = row.querySelector(".wb-poll-option-image-preview");
    var imageLabel = row.querySelector(".wb-poll-option-image");
    if (!preview) return;
    if (dataUrl) {
      preview.innerHTML =
        '<img src="' + escapeHtml(dataUrl) + '" alt="" width="32" height="32" decoding="async" />';
      preview.classList.add("has-image");
      if (imageLabel) imageLabel.title = "Change picture (double-click preview to remove)";
    } else {
      preview.innerHTML = "";
      preview.textContent = "🖼";
      preview.classList.remove("has-image");
      if (imageLabel) imageLabel.title = "Add picture";
    }
  }

  function updateConsensusOptionRemoveButtons() {
    if (!el.consensusOptionsEditor) return;
    var rows = el.consensusOptionsEditor.querySelectorAll(".wb-poll-option-row");
    var disableRemove = rows.length <= CONSENSUS_MIN_OPTIONS;
    rows.forEach(function (row) {
      var btn = row.querySelector(".wb-poll-option-remove");
      if (btn) btn.disabled = disableRemove;
    });
  }

  function addConsensusOptionEditorRow(value, imageData) {
    if (!el.consensusOptionsEditor) return;
    var li = document.createElement("li");
    li.className = "wb-poll-option-row";

    var imageLabel = document.createElement("label");
    imageLabel.className = "wb-poll-option-image";
    imageLabel.title = "Add picture";

    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.className = "wb-poll-option-image-input";
    fileInput.hidden = true;

    var preview = document.createElement("span");
    preview.className = "wb-poll-option-image-preview";
    preview.setAttribute("aria-hidden", "true");
    preview.textContent = "🖼";

    imageLabel.appendChild(fileInput);
    imageLabel.appendChild(preview);

    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!file.type || file.type.indexOf("image/") !== 0) return;
      if (file.size > POLL_OPTION_IMAGE_MAX_BYTES) {
        fileInput.value = "";
        window.alert("Please choose an image under 1.5 MB.");
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        setConsensusOptionRowImage(li, reader.result);
        if (consensusPopoverOpen) scheduleFloatPopoverFit(el.consensusPopover);
      };
      reader.readAsDataURL(file);
    });

    preview.addEventListener("dblclick", function (e) {
      e.preventDefault();
      e.stopPropagation();
      fileInput.value = "";
      setConsensusOptionRowImage(li, "");
      if (consensusPopoverOpen) scheduleFloatPopoverFit(el.consensusPopover);
    });

    var input = document.createElement("input");
    input.type = "text";
    input.className = "wb-poll-option-input";
    input.placeholder = "Option " + (el.consensusOptionsEditor.children.length + 1);
    input.value = value || "";
    input.required = true;

    var removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "wb-poll-option-remove";
    removeBtn.setAttribute("aria-label", "Remove option");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", function () {
      if (el.consensusOptionsEditor.children.length <= CONSENSUS_MIN_OPTIONS) return;
      li.remove();
      updateConsensusOptionRemoveButtons();
      if (consensusPopoverOpen) scheduleFloatPopoverFit(el.consensusPopover);
    });

    li.appendChild(imageLabel);
    li.appendChild(input);
    li.appendChild(removeBtn);
    el.consensusOptionsEditor.appendChild(li);
    if (imageData) setConsensusOptionRowImage(li, imageData);
    updateConsensusOptionRemoveButtons();
  }

  function renderConsensusOptionsEditor() {
    if (!el.consensusOptionsEditor) return;
    el.consensusOptionsEditor.innerHTML = "";
    for (var i = 0; i < CONSENSUS_MIN_OPTIONS; i++) {
      addConsensusOptionEditorRow("");
    }
  }

  function readConsensusOptionsFromForm() {
    var options = [];
    if (!el.consensusOptionsEditor) return options;
    el.consensusOptionsEditor.querySelectorAll(".wb-poll-option-row").forEach(function (row) {
      var input = row.querySelector(".wb-poll-option-input");
      if (!input) return;
      var label = input.value.trim();
      if (!label) return;
      var id = generatePollOptionId();
      var option = {
        id: id,
        title: label,
        description: "",
        thumb: pollOptionThumb({ id: id }),
      };
      var image = row.dataset.image || "";
      if (image) option.image = image;
      options.push(option);
    });
    return options;
  }

  function handleConsensusSubjectContinue() {
    if (!consensusDraftSubjectType) return;
    if (consensusDraftSubjectType === "other") {
      renderConsensusOptionsEditor();
      showConsensusPopoverStep("options");
      return;
    }
    showConsensusPopoverStep("system");
  }

  function handleConsensusOptionsSubmit(event) {
    event.preventDefault();
    var options = readConsensusOptionsFromForm();
    if (options.length < CONSENSUS_MIN_OPTIONS) return;
    consensusDraftOptions = options;
    showConsensusPopoverStep("system");
  }

  function consensusPopoverGoBack() {
    if (consensusPopoverStep === "system") {
      if (consensusDraftSubjectType === "other") showConsensusPopoverStep("options");
      else showConsensusPopoverStep("subject");
      return;
    }
    if (consensusPopoverStep === "options") {
      showConsensusPopoverStep("subject");
      return;
    }
    if (consensusPopoverStep === "subject") {
      showConsensusPopoverStep("aim");
      if (el.consensusAimInput) {
        window.setTimeout(function () {
          el.consensusAimInput.focus();
        }, 0);
      }
    }
  }

  function bindConsensusPopover() {
    if (el.consensusAimForm) {
      el.consensusAimForm.addEventListener("submit", handleConsensusAimSubmit);
    }
    if (el.consensusSubjectOptions) {
      el.consensusSubjectOptions.querySelectorAll(".wb-consensus-subject-btn").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          setConsensusDraftSubjectType(btn.getAttribute("data-subject"));
        });
      });
    }
    if (el.consensusSubjectContinue) {
      el.consensusSubjectContinue.addEventListener("click", function (e) {
        e.stopPropagation();
        handleConsensusSubjectContinue();
      });
    }
    if (el.consensusOptionsForm) {
      el.consensusOptionsForm.addEventListener("submit", handleConsensusOptionsSubmit);
    }
    if (el.consensusAddOption) {
      el.consensusAddOption.addEventListener("click", function (e) {
        e.stopPropagation();
        addConsensusOptionEditorRow("");
        if (consensusPopoverOpen) scheduleFloatPopoverFit(el.consensusPopover);
      });
    }
    if (el.consensusBackBtn) {
      el.consensusBackBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        consensusPopoverGoBack();
      });
    }
    if (el.consensusSubjectBackBtn) {
      el.consensusSubjectBackBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        consensusPopoverGoBack();
      });
    }
    if (el.consensusOptionsBackBtn) {
      el.consensusOptionsBackBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        consensusPopoverGoBack();
      });
    }
    if (el.consensusPopover) {
      el.consensusPopover.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }
    document.addEventListener("mousedown", function (e) {
      if (!consensusPopoverOpen) return;
      if (el.consensusPopover && el.consensusPopover.contains(e.target)) return;
      if (el.consensusBtn && el.consensusBtn.contains(e.target)) return;
      closeConsensusPopover();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && consensusPopoverOpen) closeConsensusPopover();
    });
  }

  function bindHirePopover() {
    if (el.hireFormService) {
      el.hireFormService.addEventListener("submit", function (e) {
        handleHireFormSubmit(e, "service");
      });
    }
    if (el.hireFormGood) {
      el.hireFormGood.addEventListener("submit", function (e) {
        handleHireFormSubmit(e, "good");
      });
    }
    if (el.hireTypeOptions) {
      el.hireTypeOptions.querySelectorAll(".wb-hire-type-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          setHireDraftType(btn.getAttribute("data-hire-type"));
        });
      });
    }
    if (el.hireTypeContinue) {
      el.hireTypeContinue.addEventListener("click", function () {
        if (!hireDraftType) return;
        showHirePopoverStep(hireDraftType);
      });
    }
    if (el.hireServiceBack) {
      el.hireServiceBack.addEventListener("click", function () {
        showHirePopoverStep("type");
      });
    }
    if (el.hireGoodBack) {
      el.hireGoodBack.addEventListener("click", function () {
        showHirePopoverStep("type");
      });
    }
    if (el.hireSelectAllQualifying) {
      el.hireSelectAllQualifying.addEventListener("change", function () {
        updateHireSelectionModeUI("service");
      });
    }
    if (el.hireGoodSelectAllQualifying) {
      el.hireGoodSelectAllQualifying.addEventListener("change", function () {
        updateHireSelectionModeUI("good");
      });
    }
    if (el.hirePopover) {
      el.hirePopover.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }
    document.addEventListener("mousedown", function (e) {
      if (!hirePopoverOpen) return;
      if (el.hirePopover && el.hirePopover.contains(e.target)) return;
      if (el.hireBtn && el.hireBtn.contains(e.target)) return;
      closeHirePopover();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && hirePopoverOpen) closeHirePopover();
    });
  }

  function generateMeetingId() {
    return "mtg-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
  }

  function findMeetingItem(id) {
    return (board.meetings || []).find(function (m) {
      return m.id === id;
    });
  }

  function getTeamMembersForMeeting() {
    if (!team) return [];
    if (window.StarlingUserTeams && window.StarlingUserTeams.normalizeTeamMembers) {
      team = window.StarlingUserTeams.normalizeTeamMembers(team);
    }
    return team.members && team.members.length ? team.members.slice() : [];
  }

  function getCurrentMemberId() {
    var members = getTeamMembersForMeeting();
    var self = members.find(function (m) {
      return m.id === "u-self";
    });
    return self ? self.id : members.length ? members[0].id : "u-self";
  }

  function buildAttendeesFromTeam(existing) {
    var byId = {};
    (existing || []).forEach(function (row) {
      if (row && row.memberId) byId[row.memberId] = row.status || "pending";
    });
    return getTeamMembersForMeeting().map(function (member) {
      return {
        memberId: member.id,
        status: byId[member.id] || "pending",
      };
    });
  }

  function rsvpLabel(status) {
    if (status === "yes") return "Going";
    if (status === "maybe") return "Maybe";
    if (status === "no") return "Not going";
    return "Awaiting";
  }

  function formatMeetingTimeShort(startAt, endAt) {
    if (!startAt) return "Time TBD";
    var start = new Date(startAt);
    if (isNaN(start.getTime())) return "Time TBD";
    var opts = { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" };
    var text = start.toLocaleString(undefined, opts);
    if (endAt) {
      var end = new Date(endAt);
      if (!isNaN(end.getTime())) {
        text +=
          " – " +
          end.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
      }
    }
    return text;
  }

  function formatMeetingDateRange(startAt, endAt) {
    if (!startAt) return "Time not set";
    var start = new Date(startAt);
    if (isNaN(start.getTime())) return "Time not set";
    var dateOpts = { weekday: "long", month: "long", day: "numeric", year: "numeric" };
    var timeOpts = { hour: "numeric", minute: "2-digit" };
    var line = start.toLocaleDateString(undefined, dateOpts);
    line += "\n" + start.toLocaleTimeString(undefined, timeOpts);
    if (endAt) {
      var end = new Date(endAt);
      if (!isNaN(end.getTime())) {
        line += " – " + end.toLocaleTimeString(undefined, timeOpts);
      }
    }
    return line;
  }

  function meetingChipIconHtml() {
    return (
      '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2" y="6" width="14" height="12" rx="2" fill="currentColor" fill-opacity="0.12"/>' +
      '<rect x="2" y="6" width="14" height="12" rx="2"/>' +
      '<path d="m16 10 6-3.5v11L16 14v-4Z" fill="currentColor" fill-opacity="0.2"/>' +
      '<path d="m16 10 6-3.5v11L16 14v-4Z"/>' +
      "</svg>"
    );
  }

  function meetingInfoIconHtml() {
    return (
      '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2" y="6" width="14" height="12" rx="2" fill="currentColor" fill-opacity="0.15"/>' +
      '<rect x="2" y="6" width="14" height="12" rx="2"/>' +
      '<path d="m16 10 6-3.5v11L16 14v-4Z" fill="currentColor" fill-opacity="0.25"/>' +
      '<path d="m16 10 6-3.5v11L16 14v-4Z"/>' +
      "</svg>"
    );
  }

  function countGoing(attendees) {
    return (attendees || []).filter(function (a) {
      return a.status === "yes";
    }).length;
  }

  function meetingSizeScale(item) {
    var w = item.width || MEETING_MARKER_W;
    var h = item.height || MEETING_MARKER_H;
    return Math.max(0.22, Math.min(w / MEETING_MARKER_W, h / MEETING_MARKER_H));
  }

  function applyMeetingTileStyles(markerEl, item) {
    var scale = meetingSizeScale(item);
    var tileEl = markerEl.querySelector(".wb-meeting-tile");
    if (tileEl) applyObjectMoveBarScale(tileEl, scale);
    var infoBtn = markerEl.querySelector(".wb-meeting-info-btn");
    if (infoBtn) {
      var btnSize = Math.max(18, Math.round(22 * scale));
      infoBtn.style.width = btnSize + "px";
      infoBtn.style.height = btnSize + "px";
      var btnSvg = infoBtn.querySelector("svg");
      if (btnSvg) {
        var iconSize = Math.max(10, Math.round(12 * scale));
        btnSvg.setAttribute("width", iconSize);
        btnSvg.setAttribute("height", iconSize);
      }
    }
  }

  function applyMeetingDetailStyles(markerEl, item) {
    var scale = meetingSizeScale(item);
    var pad = Math.max(6, Math.round(12 * scale));
    var detail = markerEl.querySelector(".wb-meeting-detail");
    if (detail) {
      detail.style.width = Math.max(180, Math.round(240 * scale)) + "px";
      detail.style.maxHeight = Math.max(220, Math.round(320 * scale)) + "px";
    }
    var header = markerEl.querySelector(".wb-meeting-detail-header");
    if (header) header.style.padding = pad + "px " + pad + "px " + Math.round(pad * 0.65) + "px";
    var guests = markerEl.querySelector(".wb-meeting-detail-guests");
    if (guests) {
      guests.style.padding =
        Math.round(pad * 0.65) + "px " + pad + "px " + Math.round(pad * 0.85) + "px";
    }
    var titleEl = markerEl.querySelector(".wb-meeting-detail-title");
    if (titleEl) titleEl.style.fontSize = Math.max(11, Math.round(18 * scale)) + "px";
    var datetimeEl = markerEl.querySelector(".wb-meeting-detail-datetime");
    if (datetimeEl) datetimeEl.style.fontSize = Math.max(9, Math.round(13 * scale)) + "px";
    var rows = markerEl.querySelectorAll(".wb-meeting-detail-row");
    rows.forEach(function (row) {
      row.style.fontSize = Math.max(9, Math.round(13 * scale)) + "px";
      row.style.gap = Math.max(4, Math.round(10 * scale)) + "px";
    });
    var rowIcons = markerEl.querySelectorAll(".wb-meeting-detail-row-icon svg");
    rowIcons.forEach(function (svg) {
      var size = Math.max(12, Math.round(18 * scale));
      svg.setAttribute("width", size);
      svg.setAttribute("height", size);
    });
    var joinEl = markerEl.querySelector(".wb-meeting-detail-join");
    if (joinEl) {
      joinEl.style.fontSize = Math.max(9, Math.round(13 * scale)) + "px";
      joinEl.style.padding =
        Math.round(4 * scale) + "px " + Math.round(8 * scale) + "px";
    }
    var headingEl = markerEl.querySelector(".wb-meeting-detail-guests-heading");
    if (headingEl) headingEl.style.fontSize = Math.max(8, Math.round(12 * scale)) + "px";
    var guestNames = markerEl.querySelectorAll(".wb-meeting-guest-name");
    guestNames.forEach(function (el) {
      el.style.fontSize = Math.max(9, Math.round(13 * scale)) + "px";
    });
    var guestStatuses = markerEl.querySelectorAll(".wb-meeting-guest-status");
    guestStatuses.forEach(function (el) {
      el.style.fontSize = Math.max(8, Math.round(11 * scale)) + "px";
    });
    var avatars = markerEl.querySelectorAll(".wb-meeting-guest-avatar");
    avatars.forEach(function (el) {
      var avatarSize = Math.max(22, Math.round(32 * scale));
      el.style.width = avatarSize + "px";
      el.style.height = avatarSize + "px";
      el.style.fontSize = Math.max(12, Math.round(18 * scale)) + "px";
    });
  }

  function applyMeetingMarkerGeometry(markerEl, item) {
    var width = item.width || MEETING_MARKER_W;
    var height = item.height || MEETING_MARKER_H;
    markerEl.style.left = item.x + "px";
    markerEl.style.top = item.y + "px";
    markerEl.style.width = width + "px";
    markerEl.style.height = height + "px";
    applyMeetingTileStyles(markerEl, item);
    if (markerEl.classList.contains("is-expanded")) {
      applyMeetingDetailStyles(markerEl, item);
    }
  }

  function renderMeetingDetail(markerEl, item) {
    var detail = markerEl.querySelector(".wb-meeting-detail");
    if (!detail) return;

    var titleEl = detail.querySelector(".wb-meeting-detail-title");
    if (titleEl) titleEl.textContent = item.title || "Video meeting";

    var datetimeEl = detail.querySelector(".wb-meeting-detail-datetime");
    if (datetimeEl) {
      datetimeEl.textContent = formatMeetingDateRange(item.startAt, item.endAt).replace(/\n/g, " · ");
    }

    var linkEl = detail.querySelector(".wb-meeting-detail-join");
    if (linkEl) {
      linkEl.href = item.link || "#";
      linkEl.textContent = item.link ? "Join meeting" : "No link provided";
      if (!item.link) {
        linkEl.classList.add("is-disabled");
        linkEl.setAttribute("aria-disabled", "true");
      } else {
        linkEl.classList.remove("is-disabled");
        linkEl.removeAttribute("aria-disabled");
      }
    }

    var headingEl = detail.querySelector(".wb-meeting-detail-guests-heading");
    var attendees = buildAttendeesFromTeam(item.attendees);
    item.attendees = attendees;
    if (headingEl) {
      headingEl.textContent =
        attendees.length +
        " guest" +
        (attendees.length === 1 ? "" : "s") +
        " · " +
        countGoing(attendees) +
        " going";
    }

    var listEl = detail.querySelector(".wb-meeting-guest-list");
    if (!listEl) return;
    var currentId = getCurrentMemberId();
    var members = getTeamMembersForMeeting();
    listEl.innerHTML = "";

    attendees.forEach(function (row) {
      var member = members.find(function (m) {
        return m.id === row.memberId;
      });
      if (!member) return;
      var isSelf = member.id === currentId;
      var li = document.createElement("li");
      li.className = "wb-meeting-guest" + (isSelf ? " is-self" : "");
      li.setAttribute("data-member-id", member.id);
      var guestAvatarHtml = window.StarlingCredibility
        ? window.StarlingCredibility.buildAvatarHtml({
            className: "wb-meeting-guest-avatar",
            background: member.color || "#e8eaed",
            emoji: member.emoji || "👤",
            credibility: window.StarlingCredibility.getMemberCredibility(member),
            size: "sm",
          })
        : '<span class="wb-meeting-guest-avatar" style="background:' +
          escapeHtml(member.color || "#e8eaed") +
          '">' +
          escapeHtml(member.emoji || "👤") +
          "</span>";
      li.innerHTML =
        guestAvatarHtml +
        '<div class="wb-meeting-guest-info">' +
        '<p class="wb-meeting-guest-name">' +
        escapeHtml(member.name || "Member") +
        (isSelf ? ' <span class="wb-meeting-guest-you">(you)</span>' : "") +
        "</p>" +
        "</div>" +
        '<span class="wb-meeting-guest-status wb-meeting-guest-status--' +
        escapeHtml(row.status || "pending") +
        '">' +
        escapeHtml(rsvpLabel(row.status)) +
        "</span>";
      if (isSelf) {
        li.title = "Click to update your response";
        li.addEventListener("click", function (e) {
          e.stopPropagation();
          cycleMemberRsvp(item, member.id);
          renderMeetingDetail(markerEl, item);
          scheduleSave();
        });
      }
      listEl.appendChild(li);
    });

    applyMeetingMarkerGeometry(markerEl, item);
  }

  function cycleMemberRsvp(item, memberId) {
    if (!item.attendees) item.attendees = buildAttendeesFromTeam();
    var row = item.attendees.find(function (a) {
      return a.memberId === memberId;
    });
    if (!row) return;
    var idx = RSVP_CYCLE.indexOf(row.status || "pending");
    row.status = RSVP_CYCLE[(idx + 1) % RSVP_CYCLE.length];
  }

  function closeAllMeetingDetails() {
    expandedMeetingId = null;
    if (!el.meetingsLayer) return;
    el.meetingsLayer.querySelectorAll(".wb-meeting-detail").forEach(function (panel) {
      panel.hidden = true;
    });
    el.meetingsLayer.querySelectorAll(".wb-meeting-marker").forEach(function (marker) {
      marker.classList.remove("is-expanded");
      var infoBtn = marker.querySelector(".wb-meeting-info-btn");
      if (infoBtn) infoBtn.setAttribute("aria-expanded", "false");
      var item = findMeetingItem(marker.getAttribute("data-id"));
      if (item) applyMeetingMarkerGeometry(marker, item);
    });
  }

  function toggleMeetingDetail(id) {
    if (expandedMeetingId === id) {
      closeAllMeetingDetails();
      return;
    }
    closeAllMeetingDetails();
    expandedMeetingId = id;
    var markerEl = el.meetingsLayer && el.meetingsLayer.querySelector('[data-id="' + id + '"]');
    if (!markerEl) return;
    var item = findMeetingItem(id);
    if (!item) return;
    var detail = markerEl.querySelector(".wb-meeting-detail");
    if (!detail) return;
    renderMeetingDetail(markerEl, item);
    detail.hidden = false;
    markerEl.classList.add("is-expanded");
    var infoBtn = markerEl.querySelector(".wb-meeting-info-btn");
    if (infoBtn) infoBtn.setAttribute("aria-expanded", "true");
    applyMeetingMarkerGeometry(markerEl, item);
  }

  function selectMeetingMarker(id) {
    selectedMeetingId = id;
    deselectConnector();
    deselectStroke();
    deselectTextBox();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectFolderMarker();
    deselectDocumentMarker();
    document.querySelectorAll(".wb-meeting-marker").forEach(function (marker) {
      marker.classList.toggle("is-selected", marker.getAttribute("data-id") === id);
    });
  }

  function deselectMeetingMarker() {
    selectedMeetingId = null;
    document.querySelectorAll(".wb-meeting-marker").forEach(function (marker) {
      marker.classList.remove("is-selected");
    });
  }

  function bindMeetingMarker(markerEl, item) {
    var infoBtn = markerEl.querySelector(".wb-meeting-info-btn");
    if (!infoBtn) return;

    function startMeetingDrag(e) {
      if (e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      selectMeetingMarker(item.id);
      meetingDrag = {
        id: item.id,
        startX: e.clientX,
        startY: e.clientY,
        origX: item.x,
        origY: item.y,
        moved: false,
      };
      markerEl.classList.add("is-dragging");
    }

    markerEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-meeting-handle")) return;
      if (e.target.closest(".wb-meeting-info-btn")) return;
      e.stopPropagation();
      selectMeetingMarker(item.id);
    });

    bindObjectMoveBar(markerEl, item, {
      select: selectMeetingMarker,
      startDrag: startMeetingDrag,
    });

    var tileBody = markerEl.querySelector(".wb-meeting-tile-body");
    if (tileBody) {
      tileBody.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        if (e.target.closest(".wb-meeting-info-btn")) return;
        startMeetingDrag(e);
      });
    }

    infoBtn.addEventListener("click", function (e) {
      if (suppressMeetingChipClick) {
        e.preventDefault();
        return;
      }
      if (meetingDrag && meetingDrag.moved) return;
      e.stopPropagation();
      toggleMeetingDetail(item.id);
    });

    var detailHeader = markerEl.querySelector(".wb-meeting-detail-header");
    if (detailHeader) {
      detailHeader.addEventListener("click", function (e) {
        if (!markerEl.classList.contains("is-expanded")) return;
        if (suppressMeetingChipClick) return;
        if (meetingDrag && meetingDrag.moved) return;
        e.stopPropagation();
        toggleMeetingDetail(item.id);
      });
      detailHeader.style.cursor = "pointer";
      detailHeader.title = "Click to close";
    }

    markerEl.querySelectorAll(".wb-meeting-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectMeetingMarker(item.id);
        meetingResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width || MEETING_MARKER_W,
          origH: item.height || MEETING_MARKER_H,
        };
      });
    });
  }

  function createMeetingMarkerEl(item) {
    var markerEl = document.createElement("div");
    markerEl.className = "wb-meeting-marker";
    markerEl.setAttribute("data-id", item.id);
    markerEl.innerHTML =
      '<div class="wb-meeting-shell">' +
      '<button type="button" class="wb-meeting-info-btn" aria-expanded="false" aria-label="Show meeting details" title="Meeting details">' +
      meetingInfoIconHtml() +
      "</button>" +
      '<div class="wb-meeting-tile">' +
      objectMoveBarHtml() +
      '<div class="wb-meeting-tile-body">' +
      '<img class="wb-meeting-tile-img" src="' +
      escapeHtml(MEETING_TILE_IMG) +
      '" alt="" draggable="false" />' +
      "</div>" +
      "</div>" +
      '<div class="wb-meeting-detail" hidden role="dialog" aria-label="Meeting details">' +
      '<div class="wb-meeting-detail-header">' +
      '<h3 class="wb-meeting-detail-title"></h3>' +
      '<div class="wb-meeting-detail-meta">' +
      '<div class="wb-meeting-detail-row">' +
      '<span class="wb-meeting-detail-row-icon" aria-hidden="true">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' +
      "</span>" +
      '<div class="wb-meeting-detail-row-body">' +
      '<span class="wb-meeting-detail-datetime"></span>' +
      "</div>" +
      "</div>" +
      '<div class="wb-meeting-detail-row">' +
      '<span class="wb-meeting-detail-row-icon" aria-hidden="true">' +
      meetingChipIconHtml() +
      "</span>" +
      '<div class="wb-meeting-detail-row-body">' +
      '<a class="wb-meeting-detail-join" href="#" target="_blank" rel="noopener noreferrer">Join meeting</a>' +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>" +
      '<div class="wb-meeting-detail-guests">' +
      '<p class="wb-meeting-detail-guests-heading"></p>' +
      '<ul class="wb-meeting-guest-list"></ul>' +
      "</div>" +
      "</div>" +
      "</div>" +
      resizeHandlesHtml("wb-meeting");
    applyMeetingMarkerGeometry(markerEl, item);
    bindMeetingMarker(markerEl, item);
    return markerEl;
  }

  function removeMeetingMarkerEl(id) {
    if (!el.meetingsLayer) return;
    var node = el.meetingsLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
    if (expandedMeetingId === id) expandedMeetingId = null;
  }

  function renderMeetingMarker(item) {
    if (!el.meetingsLayer) return;
    removeMeetingMarkerEl(item.id);
    el.meetingsLayer.appendChild(createMeetingMarkerEl(item));
  }

  function renderAllMeetingMarkers() {
    if (!el.meetingsLayer) return;
    el.meetingsLayer.innerHTML = "";
    (board.meetings || []).forEach(renderMeetingMarker);
    if (selectedMeetingId && findMeetingItem(selectedMeetingId)) {
      selectMeetingMarker(selectedMeetingId);
    } else {
      deselectMeetingMarker();
    }
  }

  function placeMeetingMarker(worldX, worldY) {
    if (!pendingMeetingDraft) return;
    var draft = pendingMeetingDraft;
    var item = {
      id: generateMeetingId(),
      x: worldX - MEETING_MARKER_W / 2,
      y: worldY - MEETING_MARKER_H / 2,
      width: MEETING_MARKER_W,
      height: MEETING_MARKER_H,
      title: draft.title,
      startAt: draft.startAt,
      endAt: draft.endAt || "",
      link: draft.link,
      attendees: buildAttendeesFromTeam(),
    };
    if (!board.meetings) board.meetings = [];
    board.meetings.push(item);
    pushHistory("meeting");
    renderMeetingMarker(item);
    selectMeetingMarker(item.id);
    pendingMeetingDraft = null;
    scheduleSave();
    activatePanAfterFloatUse();
    toggleMeetingDetail(item.id);
  }

  function onMeetingPointerMove(e) {
    if (meetingDrag) {
      var item = findMeetingItem(meetingDrag.id);
      if (!item) return;
      var dx = (e.clientX - meetingDrag.startX) / board.zoom;
      var dy = (e.clientY - meetingDrag.startY) / board.zoom;
      if (!meetingDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        meetingDrag.moved = true;
        closeAllMeetingDetails();
      }
      item.x = meetingDrag.origX + dx;
      item.y = meetingDrag.origY + dy;
      var markerEl = el.meetingsLayer.querySelector('[data-id="' + item.id + '"]');
      if (markerEl) applyMeetingMarkerGeometry(markerEl, item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (meetingResize) {
      var rItem = findMeetingItem(meetingResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - meetingResize.startX) / board.zoom;
      var rdy = (e.clientY - meetingResize.startY) / board.zoom;
      var x = meetingResize.origX;
      var y = meetingResize.origY;
      var w = meetingResize.origW;
      var h = meetingResize.origH;

      if (meetingResize.corner.indexOf("e") >= 0) w = meetingResize.origW + rdx;
      if (meetingResize.corner.indexOf("w") >= 0) {
        w = meetingResize.origW - rdx;
        x = meetingResize.origX + rdx;
      }
      if (meetingResize.corner.indexOf("s") >= 0) h = meetingResize.origH + rdy;
      if (meetingResize.corner.indexOf("n") >= 0) {
        h = meetingResize.origH - rdy;
        y = meetingResize.origY + rdy;
      }

      if (w < MEETING_MIN_W) {
        if (meetingResize.corner.indexOf("w") >= 0) x -= MEETING_MIN_W - w;
        w = MEETING_MIN_W;
      }
      if (h < MEETING_MIN_H) {
        if (meetingResize.corner.indexOf("n") >= 0) y -= MEETING_MIN_H - h;
        h = MEETING_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rMarker = el.meetingsLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rMarker) applyMeetingMarkerGeometry(rMarker, rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endMeetingInteraction() {
    if ((meetingDrag && meetingDrag.moved) || meetingResize) {
      suppressMeetingChipClick = true;
      setTimeout(function () {
        suppressMeetingChipClick = false;
      }, 0);
    }
    if (meetingDrag && el.meetingsLayer) {
      var dragMarker = el.meetingsLayer.querySelector('[data-id="' + meetingDrag.id + '"]');
      if (dragMarker) dragMarker.classList.remove("is-dragging");
    }
    meetingDrag = null;
    meetingResize = null;
  }

  function deleteBoardMeeting(id) {
    if (!board.meetings) return;
    var idx = board.meetings.findIndex(function (m) {
      return m.id === id;
    });
    if (idx < 0) return;
    board.meetings.splice(idx, 1);
    if (selectedMeetingId === id) deselectMeetingMarker();
    if (expandedMeetingId === id) closeAllMeetingDetails();
    removeMeetingMarkerEl(id);
    removeConnectorsLinkedToObject("meeting", id);
    scheduleSave();
  }

  function defaultMeetingStartValue() {
    var d = new Date();
    d.setMinutes(d.getMinutes() + 30 - (d.getMinutes() % 30));
    d.setSeconds(0, 0);
    var pad = function (n) {
      return String(n).padStart(2, "0");
    };
    return (
      d.getFullYear() +
      "-" +
      pad(d.getMonth() + 1) +
      "-" +
      pad(d.getDate()) +
      "T" +
      pad(d.getHours()) +
      ":" +
      pad(d.getMinutes())
    );
  }

  function meetingLinkCodePart(len, seed) {
    var alphabet = "abcdefghijklmnopqrstuvwxyz";
    var n = Math.abs(seed) || 1;
    var out = "";
    var i;
    for (i = 0; i < len; i++) {
      n = (n * 1103515245 + 12345) & 0x7fffffff;
      out += alphabet[n % 26];
    }
    return out;
  }

  function defaultMeetingLink() {
    var seed = Date.now() + ((team && team.id) ? team.id.length * 997 : 0);
    return (
      "https://meet.google.com/" +
      meetingLinkCodePart(3, seed) +
      "-" +
      meetingLinkCodePart(4, seed + 91) +
      "-" +
      meetingLinkCodePart(3, seed + 203)
    );
  }

  function ensureMeetingLinkValue() {
    if (!el.meetingLinkInput) return;
    if (el.meetingLinkInput.value.trim()) return;
    el.meetingLinkInput.value = defaultMeetingLink();
  }

  function closeMeetingPopover() {
    if (!el.meetingPopover) return;
    el.meetingPopover.hidden = true;
    resetFloatPopoverPosition(el.meetingPopover);
    meetingPopoverOpen = false;
    if (el.videoBtn) {
      el.videoBtn.setAttribute("aria-expanded", "false");
      el.videoBtn.classList.remove("has-popover-open");
    }
  }

  function openMeetingPopover() {
    if (!el.meetingPopover) return;
    closePollPopover();
    closeHirePopover();
    closeStaffRosterPopover();
    closeContractPopover();
    closeConsensusPopover();
    closeConnectorPopover();
    if (el.meetingStartInput && !el.meetingStartInput.value) {
      el.meetingStartInput.value = defaultMeetingStartValue();
    }
    ensureMeetingLinkValue();
    el.meetingPopover.hidden = false;
    meetingPopoverOpen = true;
    if (el.videoBtn) {
      el.videoBtn.setAttribute("aria-expanded", "true");
      el.videoBtn.classList.add("has-popover-open");
    }
    if (el.meetingTitleInput) {
      window.setTimeout(function () {
        el.meetingTitleInput.focus();
      }, 0);
    }
    scheduleFloatPopoverFit(el.meetingPopover);
  }

  function toggleMeetingPopover() {
    if (meetingPopoverOpen) closeMeetingPopover();
    else openMeetingPopover();
  }

  function readMeetingDraftFromForm() {
    var title = el.meetingTitleInput ? el.meetingTitleInput.value.trim() : "";
    var startRaw = el.meetingStartInput ? el.meetingStartInput.value : "";
    var endRaw = el.meetingEndInput ? el.meetingEndInput.value : "";
    var link = el.meetingLinkInput ? el.meetingLinkInput.value.trim() : "";
    if (!link) {
      link = defaultMeetingLink();
      if (el.meetingLinkInput) el.meetingLinkInput.value = link;
    }
    var startAt = startRaw ? new Date(startRaw).toISOString() : "";
    var endAt = endRaw ? new Date(endRaw).toISOString() : "";
    return {
      title: title || "Video meeting",
      startAt: startAt,
      endAt: endAt,
      link: link,
    };
  }

  function handleMeetingFormSubmit(event) {
    event.preventDefault();
    var draft = readMeetingDraftFromForm();
    if (!draft.startAt) {
      if (el.meetingStartInput) el.meetingStartInput.focus();
      return;
    }
    if (!draft.link) {
      if (el.meetingLinkInput) el.meetingLinkInput.focus();
      return;
    }
    if (draft.endAt && new Date(draft.endAt).getTime() < new Date(draft.startAt).getTime()) {
      if (el.meetingEndInput) el.meetingEndInput.focus();
      return;
    }
    pendingMeetingDraft = draft;
    if (el.meetingLinkInput) el.meetingLinkInput.value = "";
    closeMeetingPopover();
    setFloatShape("video-call");
  }

  function bindMeetingPopover() {
    ensureMeetingLinkValue();
    if (el.meetingForm) {
      el.meetingForm.addEventListener("submit", handleMeetingFormSubmit);
    }
    if (el.meetingPopover) {
      el.meetingPopover.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }
    document.addEventListener("mousedown", function (e) {
      if (!meetingPopoverOpen) return;
      if (el.meetingPopover && el.meetingPopover.contains(e.target)) return;
      if (el.videoBtn && el.videoBtn.contains(e.target)) return;
      closeMeetingPopover();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && meetingPopoverOpen) closeMeetingPopover();
    });
    document.addEventListener("mousedown", function (e) {
      if (!expandedMeetingId) return;
      if (e.target.closest(".wb-meeting-marker")) return;
      closeAllMeetingDetails();
    });
  }

  function closePollPopover() {
    if (!el.pollPopover) return;
    el.pollPopover.hidden = true;
    resetFloatPopoverPosition(el.pollPopover);
    pollPopoverOpen = false;
    if (el.pollBtn) {
      el.pollBtn.setAttribute("aria-expanded", "false");
      el.pollBtn.classList.remove("has-popover-open");
    }
  }

  function openPollPopover() {
    if (!el.pollPopover) return;
    closeMeetingPopover();
    closeConsensusPopover();
    closeConnectorPopover();
    closeHirePopover();
    closeStaffRosterPopover();
    renderPollOptionsEditor();
    updatePollSelectionModeUI();
    el.pollPopover.hidden = false;
    pollPopoverOpen = true;
    if (el.pollBtn) {
      el.pollBtn.setAttribute("aria-expanded", "true");
      el.pollBtn.classList.add("has-popover-open");
    }
    if (el.pollTitleInput) {
      window.setTimeout(function () {
        el.pollTitleInput.focus();
      }, 0);
    }
    scheduleFloatPopoverFit(el.pollPopover);
  }

  function togglePollPopover() {
    if (pollPopoverOpen) closePollPopover();
    else {
      closeContractPopover();
      closeConsensusPopover();
      openPollPopover();
    }
  }

  function renderPollOptionsEditor() {
    if (!el.pollOptionsEditor) return;
    if (!el.pollOptionsEditor.children.length) {
      for (var i = 0; i < POLL_MIN_OPTIONS; i++) {
        addPollOptionEditorRow("");
      }
    }
    updatePollOptionRemoveButtons();
  }

  function setPollOptionRowImage(row, dataUrl) {
    if (!row) return;
    row.dataset.image = dataUrl || "";
    var preview = row.querySelector(".wb-poll-option-image-preview");
    var imageLabel = row.querySelector(".wb-poll-option-image");
    if (!preview) return;
    if (dataUrl) {
      preview.innerHTML =
        '<img src="' + escapeHtml(dataUrl) + '" alt="" width="32" height="32" decoding="async" />';
      preview.classList.add("has-image");
      if (imageLabel) {
        imageLabel.title = "Change picture (double-click preview to remove)";
      }
    } else {
      preview.innerHTML = "";
      preview.textContent = "🖼";
      preview.classList.remove("has-image");
      if (imageLabel) imageLabel.title = "Add picture";
    }
  }

  function addPollOptionEditorRow(value, imageData) {
    if (!el.pollOptionsEditor) return;
    var li = document.createElement("li");
    li.className = "wb-poll-option-row";

    var imageLabel = document.createElement("label");
    imageLabel.className = "wb-poll-option-image";
    imageLabel.title = "Add picture";

    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.className = "wb-poll-option-image-input";
    fileInput.hidden = true;

    var preview = document.createElement("span");
    preview.className = "wb-poll-option-image-preview";
    preview.setAttribute("aria-hidden", "true");
    preview.textContent = "🖼";

    imageLabel.appendChild(fileInput);
    imageLabel.appendChild(preview);

    fileInput.addEventListener("change", function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      if (!file.type || file.type.indexOf("image/") !== 0) return;
      if (file.size > POLL_OPTION_IMAGE_MAX_BYTES) {
        fileInput.value = "";
        window.alert("Please choose an image under 1.5 MB.");
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        setPollOptionRowImage(li, reader.result);
        if (pollPopoverOpen) scheduleFloatPopoverFit(el.pollPopover);
      };
      reader.readAsDataURL(file);
    });

    preview.addEventListener("dblclick", function (e) {
      e.preventDefault();
      e.stopPropagation();
      fileInput.value = "";
      setPollOptionRowImage(li, "");
      if (pollPopoverOpen) scheduleFloatPopoverFit(el.pollPopover);
    });

    var input = document.createElement("input");
    input.type = "text";
    input.className = "wb-poll-option-input";
    input.placeholder = "Option " + (el.pollOptionsEditor.children.length + 1);
    input.value = value || "";
    input.required = true;
    var removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "wb-poll-option-remove";
    removeBtn.setAttribute("aria-label", "Remove option");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", function () {
      if (el.pollOptionsEditor.children.length <= POLL_MIN_OPTIONS) return;
      li.remove();
      updatePollOptionRemoveButtons();
      if (pollPopoverOpen) scheduleFloatPopoverFit(el.pollPopover);
    });
    li.appendChild(imageLabel);
    li.appendChild(input);
    li.appendChild(removeBtn);
    el.pollOptionsEditor.appendChild(li);
    if (imageData) setPollOptionRowImage(li, imageData);
    updatePollOptionRemoveButtons();
  }

  function updatePollOptionRemoveButtons() {
    if (!el.pollOptionsEditor) return;
    var rows = el.pollOptionsEditor.querySelectorAll(".wb-poll-option-row");
    var disableRemove = rows.length <= POLL_MIN_OPTIONS;
    rows.forEach(function (row) {
      var btn = row.querySelector(".wb-poll-option-remove");
      if (btn) btn.disabled = disableRemove;
    });
  }

  function updatePollSelectionModeUI() {
    var selectAll = el.pollSelectAllQualifying && el.pollSelectAllQualifying.checked;
    if (el.pollSelectionCountWrap) {
      el.pollSelectionCountWrap.hidden = !!selectAll;
    }
    if (el.pollSelectionCountInput) {
      el.pollSelectionCountInput.required = !selectAll;
      el.pollSelectionCountInput.disabled = !!selectAll;
    }
    if (el.pollSelectAllQualifying) {
      el.pollSelectAllQualifying.setAttribute("aria-checked", selectAll ? "true" : "false");
    }
    if (pollPopoverOpen) scheduleFloatPopoverFit(el.pollPopover);
  }

  function readPollDraftFromForm() {
    var title = el.pollTitleInput ? el.pollTitleInput.value.trim() : "";
    var selectAllQualifying = el.pollSelectAllQualifying ? el.pollSelectAllQualifying.checked : false;
    var selectionCount = 1;
    if (!selectAllQualifying && el.pollSelectionCountInput) {
      selectionCount = parseInt(el.pollSelectionCountInput.value, 10);
      if (!Number.isFinite(selectionCount) || selectionCount < 1) selectionCount = 1;
    }
    var options = [];
    if (el.pollOptionsEditor) {
      el.pollOptionsEditor.querySelectorAll(".wb-poll-option-row").forEach(function (row) {
        var input = row.querySelector(".wb-poll-option-input");
        if (!input) return;
        var label = input.value.trim();
        if (!label) return;
        var id = generatePollOptionId();
        var option = {
          id: id,
          title: label,
          description: "",
          votes: 0,
          thumb: pollOptionThumb({ id: id }),
        };
        var image = row.dataset.image || "";
        if (image) option.image = image;
        options.push(option);
      });
    }
    if (!selectAllQualifying && selectionCount > options.length) selectionCount = options.length;
    return {
      title: title,
      selectionCount: selectionCount,
      selectAllQualifying: selectAllQualifying,
      options: options,
    };
  }

  function handlePollFormSubmit(event) {
    event.preventDefault();
    var draft = readPollDraftFromForm();
    if (!draft.title) {
      if (el.pollTitleInput) el.pollTitleInput.focus();
      return;
    }
    if (draft.options.length < POLL_MIN_OPTIONS) return;
    if (
      !draft.selectAllQualifying &&
      el.pollSelectionCountInput &&
      !el.pollSelectionCountInput.checkValidity()
    ) {
      el.pollSelectionCountInput.focus();
      return;
    }
    pendingPollDraft = draft;
    closePollPopover();
    setFloatShape("poll");
  }

  function bindPollPopover() {
    if (el.pollAddOption) {
      el.pollAddOption.addEventListener("click", function (e) {
        e.stopPropagation();
        addPollOptionEditorRow("");
      });
    }
    if (el.pollForm) {
      el.pollForm.addEventListener("submit", handlePollFormSubmit);
    }
    if (el.pollSelectAllQualifying) {
      el.pollSelectAllQualifying.addEventListener("change", updatePollSelectionModeUI);
    }
    if (el.pollPopover) {
      el.pollPopover.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }
    document.addEventListener("mousedown", function (e) {
      if (!pollPopoverOpen) return;
      if (el.pollPopover && el.pollPopover.contains(e.target)) return;
      if (el.pollBtn && el.pollBtn.contains(e.target)) return;
      closePollPopover();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && pollPopoverOpen) closePollPopover();
    });
  }

  function appendHistory(kind) {
    if (!board.history) board.history = [];
    board.history.push(kind);
    updateHistoryButtons();
  }

  function pushHistory(kind) {
    appendHistory(kind);
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    if (el.undo) {
      el.undo.disabled = !board.history || !board.history.length;
    }
    if (el.redo) {
      el.redo.disabled = !redoStack.length;
    }
  }

  function textBoxChromeHeight(boxEl) {
    if (!boxEl) return TEXT_CHROME_H;
    var body = boxEl.querySelector(".wb-textbox-body");
    if (!body) return TEXT_CHROME_H;
    var bodyStyle = window.getComputedStyle(body);
    var pad = parseFloat(bodyStyle.paddingTop) + parseFloat(bodyStyle.paddingBottom);
    var move = boxEl.querySelector(".wb-object-move");
    var moveH =
      move && window.getComputedStyle(move).display !== "none" ? move.offsetHeight : 0;
    return Math.max(TEXT_CHROME_H, Math.ceil(pad + moveH));
  }

  function textBoxBaseFontSize(item, boxEl) {
    var innerH = Math.max(8, item.height - textBoxChromeHeight(boxEl));
    return Math.min(TEXT_FONT_MAX, Math.max(TEXT_FONT_MIN, Math.round(innerH / 1.35)));
  }

  function fitTextBoxFontSize(body, item) {
    if (!body) return textBoxBaseFontSize(item);
    var boxEl = body.closest(".wb-textbox");
    var max = textBoxBaseFontSize(item, boxEl);
    var min = TEXT_FONT_MIN;
    var text = (item.text || body.textContent || "").trim();
    body.style.lineHeight = "1.35";
    if (!text) {
      body.style.fontSize = max + "px";
      return max;
    }
    var lo = min;
    var hi = max;
    var best = min;
    while (lo <= hi) {
      var mid = Math.floor((lo + hi) / 2);
      body.style.fontSize = mid + "px";
      if (body.scrollHeight <= item.height && body.scrollWidth <= item.width) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    body.style.fontSize = best + "px";
    return best;
  }

  function applyTextBoxStyles(boxEl, item) {
    boxEl.style.left = item.x + "px";
    boxEl.style.top = item.y + "px";
    boxEl.style.width = item.width + "px";
    boxEl.style.height = item.height + "px";
    boxEl.style.color = item.color || color;
    var body = boxEl.querySelector(".wb-textbox-body");
    if (body) {
      body.style.fontFamily = item.fontFamily || fontFamily;
      body.textContent = item.text || "";
      fitTextBoxFontSize(body, item);
    }
  }

  function selectTextBox(id) {
    selectedTextId = id;
    deselectConnector();
    deselectStroke();
    deselectContractMarker();
    deselectConsensusMarker();
    deselectPollWidget();
    deselectHeatMapWidget();
    deselectPhotoWidget();
    deselectHireWidget();
    deselectStaffWidget();
    deselectStaffTile();
    deselectMeetingMarker();
    deselectFolderMarker();
    deselectDocumentMarker();
    var item = findTextItem(id);
    document.querySelectorAll(".wb-textbox").forEach(function (box) {
      var active = box.getAttribute("data-id") === id;
      box.classList.toggle("is-selected", active);
      if (active && item) {
        var body = box.querySelector(".wb-textbox-body");
        fitTextBoxFontSize(body, item);
      }
    });
    if (item && el.fontSelect) {
      el.fontSelect.value = item.fontFamily || fontFamily;
      fontFamily = item.fontFamily || fontFamily;
    }
  }

  function deselectTextBox() {
    selectedTextId = null;
    document.querySelectorAll(".wb-textbox").forEach(function (box) {
      box.classList.remove("is-selected");
      var textItem = findTextItem(box.getAttribute("data-id"));
      if (textItem) {
        var body = box.querySelector(".wb-textbox-body");
        fitTextBoxFontSize(body, textItem);
      }
    });
  }

  function removeTextBoxEl(id) {
    if (!el.textLayer) return;
    var node = el.textLayer.querySelector('[data-id="' + id + '"]');
    if (node) node.remove();
  }

  function bindTextBox(boxEl, item) {
    var body = boxEl.querySelector(".wb-textbox-body");

    boxEl.addEventListener("mousedown", function (e) {
      if (e.button !== 0) return;
      if (e.target.closest(".wb-textbox-handle")) return;
      if (e.target.closest(".wb-object-move")) return;
      e.stopPropagation();
      selectTextBox(item.id);
    });

    body.addEventListener("input", function () {
      item.text = body.textContent;
      fitTextBoxFontSize(body, item);
      scheduleSave();
    });

    bindObjectMoveBar(boxEl, item, {
      select: selectTextBox,
      startDrag: function (e) {
        textDrag = {
          id: item.id,
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          moved: false,
        };
        boxEl.classList.add("is-dragging");
      },
    });

    boxEl.querySelectorAll(".wb-textbox-handle").forEach(function (handle) {
      handle.addEventListener("mousedown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        selectTextBox(item.id);
        textResize = {
          id: item.id,
          corner: handle.getAttribute("data-handle"),
          startX: e.clientX,
          startY: e.clientY,
          origX: item.x,
          origY: item.y,
          origW: item.width,
          origH: item.height,
        };
      });
    });
  }

  function createTextBoxEl(item) {
    var boxEl = document.createElement("div");
    boxEl.className = "wb-textbox";
    boxEl.setAttribute("data-id", item.id);
    boxEl.innerHTML =
      objectMoveBarHtml() +
      '<div class="wb-textbox-body" contenteditable="true" spellcheck="true" role="textbox" aria-label="Text box"></div>' +
      resizeHandlesHtml("wb-textbox");
    applyTextBoxStyles(boxEl, item);
    bindTextBox(boxEl, item);
    return boxEl;
  }

  function renderTextBox(item) {
    if (!el.textLayer) return;
    removeTextBoxEl(item.id);
    el.textLayer.appendChild(createTextBoxEl(item));
  }

  function renderAllTextBoxes() {
    if (!el.textLayer) return;
    el.textLayer.innerHTML = "";
    (board.texts || []).forEach(renderTextBox);
    if (selectedTextId && findTextItem(selectedTextId)) {
      selectTextBox(selectedTextId);
    } else {
      deselectTextBox();
    }
  }

  function placeTextBox(worldX, worldY) {
    var item = {
      id: generateTextId(),
      x: worldX,
      y: worldY,
      width: TEXT_DEFAULT_W,
      height: TEXT_DEFAULT_H,
      text: "",
      color: color,
      fontFamily: fontFamily,
    };
    if (!board.texts) board.texts = [];
    board.texts.push(item);
    pushHistory("text");
    renderTextBox(item);
    selectTextBox(item.id);
    var body = el.textLayer.querySelector('[data-id="' + item.id + '"] .wb-textbox-body');
    if (body) {
      body.focus();
    }
    scheduleSave();
  }

  function onTextPointerMove(e) {
    if (textDrag) {
      var item = findTextItem(textDrag.id);
      if (!item) return;
      var dx = (e.clientX - textDrag.startX) / board.zoom;
      var dy = (e.clientY - textDrag.startY) / board.zoom;
      if (!textDrag.moved && (Math.abs(dx) > 2 || Math.abs(dy) > 2)) {
        textDrag.moved = true;
        var dragBody = el.textLayer.querySelector(
          '[data-id="' + textDrag.id + '"] .wb-textbox-body'
        );
        if (dragBody) dragBody.blur();
      }
      item.x = textDrag.origX + dx;
      item.y = textDrag.origY + dy;
      var boxEl = el.textLayer.querySelector('[data-id="' + item.id + '"]');
      if (boxEl) applyTextBoxStyles(boxEl, item);
      renderAllConnectors();
      scheduleSave();
      return;
    }

    if (textResize) {
      var rItem = findTextItem(textResize.id);
      if (!rItem) return;
      var rdx = (e.clientX - textResize.startX) / board.zoom;
      var rdy = (e.clientY - textResize.startY) / board.zoom;
      var x = textResize.origX;
      var y = textResize.origY;
      var w = textResize.origW;
      var h = textResize.origH;

      if (textResize.corner.indexOf("e") >= 0) w = textResize.origW + rdx;
      if (textResize.corner.indexOf("w") >= 0) {
        w = textResize.origW - rdx;
        x = textResize.origX + rdx;
      }
      if (textResize.corner.indexOf("s") >= 0) h = textResize.origH + rdy;
      if (textResize.corner.indexOf("n") >= 0) {
        h = textResize.origH - rdy;
        y = textResize.origY + rdy;
      }

      if (w < TEXT_MIN_W) {
        if (textResize.corner.indexOf("w") >= 0) x -= TEXT_MIN_W - w;
        w = TEXT_MIN_W;
      }
      if (h < TEXT_MIN_H) {
        if (textResize.corner.indexOf("n") >= 0) y -= TEXT_MIN_H - h;
        h = TEXT_MIN_H;
      }

      rItem.x = x;
      rItem.y = y;
      rItem.width = w;
      rItem.height = h;
      var rBox = el.textLayer.querySelector('[data-id="' + rItem.id + '"]');
      if (rBox) applyTextBoxStyles(rBox, rItem);
      renderAllConnectors();
      scheduleSave();
    }
  }

  function endTextInteraction() {
    if (textDrag && !textDrag.moved && tool === "text") {
      var focusBody = el.textLayer.querySelector(
        '[data-id="' + textDrag.id + '"] .wb-textbox-body'
      );
      if (focusBody) focusBody.focus();
    }
    if (textDrag) {
      var dragBox = el.textLayer.querySelector('[data-id="' + textDrag.id + '"]');
      if (dragBox) dragBox.classList.remove("is-dragging");
    }
    textDrag = null;
    textResize = null;
  }

  function updateSelectedTextStyle() {
    if (!selectedTextId) return;
    var item = findTextItem(selectedTextId);
    if (!item) return;
    item.color = color;
    item.fontFamily = fontFamily;
    var boxEl = el.textLayer && el.textLayer.querySelector('[data-id="' + item.id + '"]');
    if (boxEl) applyTextBoxStyles(boxEl, item);
    scheduleSave();
  }

  function setTool(next) {
    tool = next;
    cancelConnectorDraft();
    clearFloatShape();
    document.querySelectorAll(".wb-tool").forEach(function (btn) {
      var active = btn.getAttribute("data-tool") === tool;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    updateCursor();
  }

  function activatePanAfterFloatUse() {
    setTool("pan");
  }

  function setColor(next) {
    color = next;
    document.querySelectorAll(".wb-color").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-color") === color);
    });
    updateSelectedTextStyle();
    if (selectedConnectorId) {
      var conn = findConnectorItem(selectedConnectorId);
      if (conn) {
        conn.color = color;
        renderAllConnectors();
        scheduleSave();
      }
    }
    if (selectedStrokeId) {
      var stroke = findStrokeItem(selectedStrokeId);
      if (stroke) {
        stroke.color = color;
        redraw();
        scheduleSave();
      }
    }
    if (connectorDraft && connectorDraft.active) renderConnectorDraft();
  }

  function setFont(next) {
    fontFamily = next;
    updateSelectedTextStyle();
  }

  function updateCursor() {
    if (!el.viewport) return;
    el.viewport.classList.remove(
      "tool-text",
      "shape-contract",
      "shape-consensus",
      "shape-poll",
      "shape-hire",
      "shape-staff-tile",
      "shape-video-call",
      "shape-heat-map",
      "shape-document",
      "shape-connector",
      "is-panning",
      "is-dragging"
    );
    var placementClass = hasPendingFloatPlacement() ? floatPlacementCursorClass() : null;
    if (placementClass) {
      el.viewport.classList.add(placementClass);
    } else if (floatShape === "connector") {
      el.viewport.classList.add("shape-connector");
    } else if (tool === "pan" || spaceHeld) {
      el.viewport.classList.add("is-panning");
    } else if (tool === "text") {
      el.viewport.classList.add("tool-text");
    }
  }

  function isPanMode() {
    return tool === "pan" || spaceHeld;
  }

  function strokeWidthForTool(drawTool) {
    if (drawTool === "highlighter") return 18;
    return 3;
  }

  function canDraw() {
    return false;
  }

  function startDraw(worldX, worldY) {
    var drawTool = tool;
    currentStroke = {
      tool: drawTool,
      color: color,
      width: strokeWidthForTool(drawTool),
      points: [{ x: worldX, y: worldY }],
    };
    if (drawTool === "pen") currentStroke.id = generateStrokeId();
    drawing = true;
  }

  function extendDraw(worldX, worldY) {
    if (!currentStroke) return;
    var pts = currentStroke.points;
    var last = pts[pts.length - 1];
    if (Math.hypot(worldX - last.x, worldY - last.y) < 0.5) return;
    pts.push({ x: worldX, y: worldY });
    redraw();
  }

  function endDraw() {
    if (!drawing || !currentStroke) return;
    drawing = false;
    var finished = currentStroke;
    if (finished.points.length >= 2) {
      board.strokes.push(finished);
      pushHistory("stroke");
      if (isSelectablePenStroke(finished) && finished.id) {
        renderStrokeOverlay(finished);
      }
      scheduleSave();
    }
    currentStroke = null;
    redraw();
  }

  function zoomAt(clientX, clientY, factor) {
    var rect = el.viewport.getBoundingClientRect();
    var cx = clientX - rect.left;
    var cy = clientY - rect.top;
    var world = screenToWorld(clientX, clientY);
    var nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, board.zoom * factor));
    board.panX = cx - world.x * nextZoom;
    board.panY = cy - world.y * nextZoom;
    board.zoom = nextZoom;
    redraw();
    scheduleSave();
  }

  function resetView() {
    if (!el.viewport) return;
    var rect = el.viewport.getBoundingClientRect();
    board.panX = rect.width * 0.5;
    board.panY = rect.height * 0.5;
    board.zoom = 1;
    redraw();
    scheduleSave();
  }

  function hasPendingFloatPlacement() {
    return (
      (floatShape === "poll" && pendingPollDraft) ||
      (floatShape === "hire" && pendingHireDraft) ||
      (floatShape === "staff-tile" && pendingStaffTileDraft) ||
      (floatShape === "video-call" && pendingMeetingDraft) ||
      (floatShape === "consensus" && pendingConsensusDraft) ||
      floatShape === "heat-map" ||
      floatShape === "document" ||
      (floatShape === "photo" && pendingPhotoDraft) ||
      floatShape === "contract"
    );
  }

  function floatPlacementCursorClass() {
    if (floatShape === "contract") return "shape-contract";
    if (floatShape === "consensus") return "shape-consensus";
    if (floatShape === "poll") return "shape-poll";
    if (floatShape === "hire") return "shape-hire";
    if (floatShape === "staff-tile") return "shape-staff-tile";
    if (floatShape === "video-call") return "shape-video-call";
    if (floatShape === "heat-map") return "shape-heat-map";
    if (floatShape === "document") return "shape-document";
    if (floatShape === "photo") return "shape-photo";
    return null;
  }

  function blocksFloatPlacement(event) {
    if (event.target.closest(".wb-float-sidebar")) return true;
    if (event.target.closest(".wb-poll-popover")) return true;
    if (event.target.closest(".wb-hire-popover")) return true;
    if (event.target.closest(".wb-staff-roster-popover")) return true;
    if (event.target.closest(".wb-meeting-popover")) return true;
    if (event.target.closest(".wb-contract-popover")) return true;
    if (event.target.closest(".wb-burn-setup-popover")) return true;
    if (event.target.closest(".wb-consensus-popover")) return true;
    if (event.target.closest(".wb-connector-popover")) return true;
    if (event.target.closest(".wb-context-menu")) return true;
    if (event.target.closest(".wb-hire-nominee-vote-btn")) return true;
    if (event.target.closest(".hire-notes-icon-btn")) return true;
    if (event.target.closest(".hire-folder-icon-link")) return true;
    return !!findBoardContextTarget(event);
  }

  function tryPlaceFloatObject(e) {
    if (e.button !== 0 || !hasPendingFloatPlacement() || blocksFloatPlacement(e)) return false;

    var world = screenToWorld(e.clientX, e.clientY);

    if (floatShape === "poll" && pendingPollDraft) {
      deselectPollWidget();
      deselectHeatMapWidget();
    deselectPhotoWidget();
      deselectContractMarker();
      deselectConsensusMarker();
      deselectMeetingMarker();
      deselectHireWidget();
      placePollWidget(world.x, world.y);
      return true;
    }

    if (floatShape === "hire" && pendingHireDraft) {
      deselectHireWidget();
      deselectContractMarker();
      deselectConsensusMarker();
      deselectPollWidget();
      deselectMeetingMarker();
      placeHireWidget(world.x, world.y);
      return true;
    }

    if (floatShape === "staff-tile" && pendingStaffTileDraft) {
      deselectStaffTile();
      deselectStaffWidget();
      deselectContractMarker();
      deselectConsensusMarker();
      deselectPollWidget();
      deselectHireWidget();
      deselectMeetingMarker();
      placeStaffTile(world.x, world.y);
      return true;
    }

    if (floatShape === "video-call" && pendingMeetingDraft) {
      deselectMeetingMarker();
      deselectContractMarker();
      deselectConsensusMarker();
      deselectPollWidget();
      deselectHireWidget();
      placeMeetingMarker(world.x, world.y);
      return true;
    }

    if (floatShape === "contract") {
      deselectContractMarker();
      deselectConsensusMarker();
      deselectPollWidget();
      deselectHireWidget();
      deselectMeetingMarker();
      placeContractMarker(world.x, world.y);
      return true;
    }

    if (floatShape === "consensus") {
      deselectConsensusMarker();
      deselectContractMarker();
      deselectPollWidget();
      deselectHeatMapWidget();
    deselectPhotoWidget();
      deselectHireWidget();
      deselectStaffWidget();
      deselectStaffTile();
      deselectMeetingMarker();
      placeConsensusMarker(world.x, world.y);
      return true;
    }

    if (floatShape === "heat-map") {
      deselectHeatMapWidget();
      deselectPhotoWidget();
      deselectContractMarker();
      deselectConsensusMarker();
      deselectPollWidget();
      deselectHireWidget();
      deselectMeetingMarker();
      placeHeatMapWidget(world.x, world.y);
      return true;
    }

    if (floatShape === "document") {
      deselectDocumentMarker();
      deselectFolderMarker();
      deselectHeatMapWidget();
      deselectPhotoWidget();
      deselectContractMarker();
      deselectConsensusMarker();
      deselectPollWidget();
      deselectHireWidget();
      deselectMeetingMarker();
      placeDocumentMarker(world.x, world.y);
      return true;
    }

    if (floatShape === "photo" && pendingPhotoDraft) {
      deselectPhotoWidget();
      deselectHeatMapWidget();
      deselectContractMarker();
      deselectConsensusMarker();
      deselectPollWidget();
      deselectHireWidget();
      deselectMeetingMarker();
      placePhotoWidget(world.x, world.y);
      return true;
    }

    return false;
  }

  function onPointerDown(e) {
    if (e.button === 1 || (isPanMode() && !hasPendingFloatPlacement() && !canDraw())) {
      deselectAllBoardObjects();
      panning = true;
      lastPan = { x: e.clientX, y: e.clientY };
      if (el.viewport) el.viewport.classList.add("is-dragging");
      e.preventDefault();
      return;
    }
    if (e.button !== 0) return;

    if (tryPlaceTextBox(e)) {
      e.preventDefault();
      return;
    }

    if (tryPlaceFloatObject(e)) {
      e.preventDefault();
      return;
    }

    if (handleBoardOpenSpaceClick(e)) {
      e.preventDefault();
      return;
    }

    if (canDraw()) {
      deselectAllBoardObjects();
      closeAllMeetingDetails();
      var drawWorld = screenToWorld(e.clientX, e.clientY);
      startDraw(drawWorld.x, drawWorld.y);
      e.preventDefault();
    }
  }

  function onPointerMove(e) {
    if (connectorDraft && connectorDraft.active) {
      handleConnectorPointerMove(e);
      return;
    }

    if (folderDrag || folderResize) {
      onFolderPointerMove(e);
      return;
    }

    if (documentDrag || documentResize) {
      onDocumentPointerMove(e);
      return;
    }

    if (strokeDrag) {
      onStrokePointerMove(e);
      return;
    }

    if (meetingDrag || meetingResize) {
      onMeetingPointerMove(e);
      return;
    }

    if (consensusDrag || consensusResize) {
      onConsensusPointerMove(e);
      return;
    }

    if (pollDrag || pollResize) {
      onPollPointerMove(e);
      return;
    }

    if (heatMapDrag || heatMapResize) {
      onHeatMapPointerMove(e);
      return;
    }

    if (photoDrag || photoResize) {
      onPhotoPointerMove(e);
      return;
    }

    if (hireDrag || hireResize) {
      onHirePointerMove(e);
      return;
    }

    if (staffDrag || staffResize) {
      onStaffPointerMove(e);
      return;
    }

    if (staffTileDrag || staffTileResize) {
      onStaffTilePointerMove(e);
      return;
    }

    if (contractDrag) {
      onContractPointerMove(e);
      return;
    }

    if (textDrag || textResize) {
      onTextPointerMove(e);
      return;
    }

    if (panning) {
      board.panX += e.clientX - lastPan.x;
      board.panY += e.clientY - lastPan.y;
      lastPan = { x: e.clientX, y: e.clientY };
      redraw();
      return;
    }
    if (!drawing) return;
    var world = screenToWorld(e.clientX, e.clientY);
    extendDraw(world.x, world.y);
  }

  function onPointerUp() {
    if (connectorDraft && connectorDraft.active) {
      handleConnectorPointerUp();
      return;
    }

    if (folderDrag || folderResize) {
      endFolderInteraction();
      return;
    }

    if (documentDrag || documentResize) {
      endDocumentInteraction();
      return;
    }

    if (strokeDrag) {
      endStrokeInteraction();
      return;
    }

    if (meetingDrag || meetingResize) {
      endMeetingInteraction();
      return;
    }

    if (consensusDrag || consensusResize) {
      endConsensusInteraction();
      return;
    }

    if (pollDrag || pollResize) {
      endPollInteraction();
      return;
    }

    if (heatMapDrag || heatMapResize) {
      endHeatMapInteraction();
      return;
    }

    if (photoDrag || photoResize) {
      endPhotoInteraction();
      return;
    }

    if (hireDrag || hireResize) {
      endHireInteraction();
      return;
    }

    if (staffDrag || staffResize) {
      endStaffInteraction();
      return;
    }

    if (staffTileDrag || staffTileResize) {
      endStaffTileInteraction();
      return;
    }

    if (contractDrag) {
      endContractInteraction();
      return;
    }

    if (textDrag || textResize) {
      endTextInteraction();
      return;
    }

    if (panning) {
      panning = false;
      if (el.viewport) el.viewport.classList.remove("is-dragging");
      scheduleSave();
      return;
    }
    endDraw();
  }

  function onWheel(e) {
    e.preventDefault();
    var factor = e.deltaY < 0 ? 1.1 : 1 / 1.1;
    zoomAt(e.clientX, e.clientY, factor);
  }

  function undoLast() {
    if (!board.history || !board.history.length) return;
    var kind = board.history.pop();
    if (kind === "stroke" && board.strokes.length) {
      var removedStroke = board.strokes.pop();
      redoStack.push({ kind: kind, data: removedStroke });
      if (removedStroke && removedStroke.id === selectedStrokeId) {
        deselectStroke();
      }
      renderAllStrokeOverlays();
      redraw();
    } else if (kind === "text" && board.texts && board.texts.length) {
      var removed = board.texts.pop();
      redoStack.push({ kind: kind, data: removed });
      if (removed && removed.id === selectedTextId) deselectTextBox();
      removeTextBoxEl(removed.id);
      if (removed) removeConnectorsLinkedToObject("text", removed.id);
    } else if (kind === "contract" && board.contracts && board.contracts.length) {
      var removedContract = board.contracts.pop();
      redoStack.push({ kind: kind, data: removedContract });
      if (removedContract && removedContract.id === selectedContractId) {
        deselectContractMarker();
      }
      removeContractMarkerEl(removedContract.id);
      if (removedContract) unlinkAgreementsForContract(removedContract);
      if (removedContract) removeConnectorsLinkedToObject("contract", removedContract.id);
    } else if (kind === "consensus" && board.consensus && board.consensus.length) {
      var removedConsensus = board.consensus.pop();
      redoStack.push({ kind: kind, data: removedConsensus });
      if (removedConsensus && removedConsensus.id === selectedConsensusId) {
        deselectConsensusMarker();
      }
      removeConsensusMarkerEl(removedConsensus.id);
      if (removedConsensus) removeConnectorsLinkedToObject("consensus", removedConsensus.id);
    } else if (kind === "poll" && board.polls && board.polls.length) {
      var removedPoll = board.polls.pop();
      redoStack.push({ kind: kind, data: removedPoll });
      if (removedPoll && removedPoll.id === selectedPollId) {
        deselectPollWidget();
      }
      removePollWidgetEl(removedPoll.id);
      if (removedPoll) removeConnectorsLinkedToObject("poll", removedPoll.id);
    } else if (kind === "heat-map" && board.heatMaps && board.heatMaps.length) {
      var removedHeatMap = board.heatMaps.pop();
      redoStack.push({ kind: kind, data: removedHeatMap });
      if (removedHeatMap && removedHeatMap.id === selectedHeatMapId) {
        deselectHeatMapWidget();
      }
      removeHeatMapWidgetEl(removedHeatMap.id);
      if (removedHeatMap) removeConnectorsLinkedToObject("heat-map", removedHeatMap.id);
    } else if (kind === "photo" && board.images && board.images.length) {
      var removedPhoto = board.images.pop();
      redoStack.push({ kind: kind, data: removedPhoto });
      if (removedPhoto && removedPhoto.id === selectedPhotoId) {
        deselectPhotoWidget();
      }
      removePhotoWidgetEl(removedPhoto.id);
      if (removedPhoto) removeConnectorsLinkedToObject("photo", removedPhoto.id);
    } else if (kind === "hire" && board.hires && board.hires.length) {
      var removedHire = board.hires.pop();
      redoStack.push({ kind: kind, data: removedHire });
      if (removedHire && removedHire.id === selectedHireId) {
        deselectHireWidget();
      }
      removeHireWidgetEl(removedHire.id);
      if (removedHire) removeConnectorsLinkedToObject("hire", removedHire.id);
    } else if (kind === "staff" && board.staff && board.staff.length) {
      var removedStaff = board.staff.pop();
      redoStack.push({ kind: kind, data: removedStaff });
      if (removedStaff && removedStaff.id === selectedStaffId) {
        deselectStaffWidget();
      }
      removeStaffWidgetEl(removedStaff.id);
      if (removedStaff) removeConnectorsLinkedToObject("staff", removedStaff.id);
    } else if (kind === "staff-tile" && board.staffTiles && board.staffTiles.length) {
      var removedStaffTile = board.staffTiles.pop();
      redoStack.push({ kind: kind, data: removedStaffTile });
      if (removedStaffTile && removedStaffTile.id === selectedStaffTileId) {
        deselectStaffTile();
      }
      removeStaffTileEl(removedStaffTile.id);
      if (removedStaffTile) unlinkAgreementsForStaffTile(removedStaffTile.id);
      if (removedStaffTile) removeConnectorsLinkedToObject("staff-tile", removedStaffTile.id);
    } else if (kind === "meeting" && board.meetings && board.meetings.length) {
      var removedMeeting = board.meetings.pop();
      redoStack.push({ kind: kind, data: removedMeeting });
      if (removedMeeting && removedMeeting.id === selectedMeetingId) {
        deselectMeetingMarker();
      }
      if (removedMeeting && removedMeeting.id === expandedMeetingId) {
        closeAllMeetingDetails();
      }
      removeMeetingMarkerEl(removedMeeting.id);
      if (removedMeeting) removeConnectorsLinkedToObject("meeting", removedMeeting.id);
    } else if (kind === "connector" && board.connectors && board.connectors.length) {
      var removedConnector = board.connectors.pop();
      redoStack.push({ kind: kind, data: removedConnector });
      if (removedConnector && removedConnector.id === selectedConnectorId) {
        deselectConnector();
      }
      renderAllConnectors();
    } else if (kind === "folder" && board.folders && board.folders.length) {
      var removedFolder = board.folders.pop();
      redoStack.push({ kind: kind, data: removedFolder });
      if (removedFolder && removedFolder.id === selectedFolderId) {
        deselectFolderMarker();
      }
      removeFolderMarkerEl(removedFolder.id);
    } else if (kind === "document" && board.documents && board.documents.length) {
      var removedDocument = board.documents.pop();
      redoStack.push({ kind: kind, data: removedDocument });
      if (removedDocument && removedDocument.id === selectedDocumentId) {
        deselectDocumentMarker();
      }
      removeDocumentMarkerEl(removedDocument.id);
      if (removedDocument) removeConnectorsLinkedToObject("document", removedDocument.id);
    }
    updateHistoryButtons();
    scheduleSave();
  }

  function redoLast() {
    if (!redoStack.length) return;
    var entry = redoStack.pop();
    if (entry.kind === "stroke") {
      if (!board.strokes) board.strokes = [];
      board.strokes.push(entry.data);
      appendHistory("stroke");
      renderAllStrokeOverlays();
      redraw();
    } else if (entry.kind === "text") {
      if (!board.texts) board.texts = [];
      board.texts.push(entry.data);
      appendHistory("text");
      renderTextBox(entry.data);
    } else if (entry.kind === "contract") {
      if (!board.contracts) board.contracts = [];
      board.contracts.push(entry.data);
      appendHistory("contract");
      renderContractMarker(entry.data);
      renderAllAgreementBubbles();
    } else if (entry.kind === "consensus") {
      if (!board.consensus) board.consensus = [];
      board.consensus.push(entry.data);
      appendHistory("consensus");
      renderConsensusMarker(entry.data);
    } else if (entry.kind === "poll") {
      if (!board.polls) board.polls = [];
      board.polls.push(entry.data);
      appendHistory("poll");
      renderPollWidget(entry.data);
    } else if (entry.kind === "heat-map") {
      if (!board.heatMaps) board.heatMaps = [];
      board.heatMaps.push(entry.data);
      appendHistory("heat-map");
      renderHeatMapWidget(entry.data);
    } else if (entry.kind === "photo") {
      if (!board.images) board.images = [];
      board.images.push(entry.data);
      appendHistory("photo");
      renderPhotoWidget(entry.data);
    } else if (entry.kind === "hire") {
      if (!board.hires) board.hires = [];
      board.hires.push(entry.data);
      appendHistory("hire");
      renderHireWidget(entry.data);
    } else if (entry.kind === "staff") {
      if (!board.staff) board.staff = [];
      board.staff.push(entry.data);
      appendHistory("staff");
      renderStaffWidget(entry.data);
    } else if (entry.kind === "staff-tile") {
      if (!board.staffTiles) board.staffTiles = [];
      board.staffTiles.push(entry.data);
      appendHistory("staff-tile");
      renderStaffTile(entry.data);
      renderAllAgreementBubbles();
    } else if (entry.kind === "meeting") {
      if (!board.meetings) board.meetings = [];
      board.meetings.push(entry.data);
      appendHistory("meeting");
      renderMeetingMarker(entry.data);
    } else if (entry.kind === "connector") {
      if (!board.connectors) board.connectors = [];
      board.connectors.push(entry.data);
      appendHistory("connector");
      renderAllConnectors();
    } else if (entry.kind === "folder") {
      if (!board.folders) board.folders = [];
      board.folders.push(entry.data);
      appendHistory("folder");
      renderFolderMarker(entry.data);
    } else if (entry.kind === "document") {
      if (!board.documents) board.documents = [];
      board.documents.push(entry.data);
      appendHistory("document");
      renderDocumentMarker(entry.data);
    }
    updateHistoryButtons();
    scheduleSave();
  }

  function setFloatShape(shape) {
    floatShape = shape || null;
    document.querySelectorAll(".wb-float-icon").forEach(function (btn) {
      var active = !!shape && btn.getAttribute("data-shape") === shape;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    if (shape !== "contract") closeContractPopover();
    if (shape !== "consensus") {
      closeConsensusPopover();
      pendingConsensusDraft = null;
    }
    if (shape !== "poll") {
      closePollPopover();
      pendingPollDraft = null;
    }
    if (shape !== "hire") {
      closeHirePopover();
      pendingHireDraft = null;
    }
    if (shape !== "staff-tile") {
      pendingStaffTileDraft = null;
    }
    if (shape !== "video-call") {
      closeMeetingPopover();
      pendingMeetingDraft = null;
    }
    if (shape !== "connector") {
      closeConnectorPopover();
      cancelConnectorDraft();
    }
    if (shape !== "photo") {
      pendingPhotoDraft = null;
    }
    updateCursor();
  }

  function clearFloatShape() {
    setFloatShape(null);
  }

  function closeConnectorPopover() {
    if (!el.connectorPopover) return;
    el.connectorPopover.hidden = true;
    resetFloatPopoverPosition(el.connectorPopover);
    connectorPopoverOpen = false;
    if (el.connectorBtn) {
      el.connectorBtn.setAttribute("aria-expanded", "false");
      el.connectorBtn.classList.remove("has-popover-open");
    }
  }

  function openConnectorPopover() {
    if (!el.connectorPopover) return;
    closePollPopover();
    closeHirePopover();
    closeMeetingPopover();
    closeContractPopover();
    closeConsensusPopover();
    el.connectorPopover.hidden = false;
    connectorPopoverOpen = true;
    if (el.connectorBtn) {
      el.connectorBtn.setAttribute("aria-expanded", "true");
      el.connectorBtn.classList.add("has-popover-open");
    }
    scheduleFloatPopoverFit(el.connectorPopover);
  }

  function toggleConnectorPopover() {
    if (connectorPopoverOpen) closeConnectorPopover();
    else openConnectorPopover();
  }

  function setConnectorKind(kind) {
    connectorKind = kind === "line" || kind === "arrow" ? "flow" : kind || "flow";
  }

  function setConnectorPathStyle(style) {
    connectorPathStyle = style === "pencil" ? "pencil" : "straight";
    if (!el.connectorPopover) return;
    el.connectorPopover.querySelectorAll(".wb-connector-path-btn").forEach(function (btn) {
      var selected = btn.getAttribute("data-connector-path") === connectorPathStyle;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-pressed", selected ? "true" : "false");
    });
    if (selectedConnectorId) {
      var conn = findConnectorItem(selectedConnectorId);
      if (conn) {
        conn.pathStyle = connectorPathStyle;
        if (connectorPathStyle !== "pencil") delete conn.points;
        scheduleSave();
      }
    }
    if (connectorDraft && connectorDraft.active) renderConnectorDraft();
    renderAllConnectors();
  }

  var NFT_LEVEL_RANK = { common: 1, uncommon: 2, rare: 3 };

  function normalizeNftLevel(level) {
    var key = String(level || "common").toLowerCase();
    return NFT_LEVEL_RANK[key] ? key : "common";
  }

  function nftLevelLabel(level) {
    var key = normalizeNftLevel(level);
    return key.charAt(0).toUpperCase() + key.slice(1);
  }

  function closeBurnSetupPopover() {
    if (!el.burnSetupPopover) return;
    el.burnSetupPopover.hidden = true;
    resetFloatPopoverPosition(el.burnSetupPopover);
    burnSetupPopoverOpen = false;
    document.querySelectorAll('[data-contract-type="proof-gated"]').forEach(function (btn) {
      btn.classList.remove("is-setup");
    });
  }

  function positionBurnSetupPopover() {
    var popover = el.burnSetupPopover;
    if (!popover || popover.hidden || !el.contractPopover) return;
    var parent = popover.offsetParent;
    if (!parent) return;
    resetFloatPopoverPosition(popover);
    var clip = getFloatPopoverClipRect();
    var parentRect = parent.getBoundingClientRect();
    var typesRect = el.contractPopover.getBoundingClientRect();
    var rect = popover.getBoundingClientRect();
    var gap = 8;
    var left = typesRect.right + gap;
    if (left + rect.width > clip.right) {
      left = Math.max(clip.left, typesRect.left - rect.width - gap);
    }
    var top = typesRect.bottom - rect.height;
    var burnBtn = el.contractTypesList
      ? el.contractTypesList.querySelector('[data-contract-type="proof-gated"]')
      : null;
    if (burnBtn) {
      var burnRect = burnBtn.getBoundingClientRect();
      top = burnRect.top + burnRect.height / 2 - rect.height / 2;
    }
    top = Math.max(clip.top, Math.min(top, clip.bottom - rect.height));
    popover.style.left = left - parentRect.left + "px";
    popover.style.top = top - parentRect.top + "px";
    popover.style.transform = "none";
  }

  function openBurnSetupPopover() {
    if (!el.burnSetupPopover) return;
    hideContractTypeHint();
    if (pendingBurnDraft) {
      if (el.burnMinCashInput) el.burnMinCashInput.value = String(pendingBurnDraft.minKas);
      if (el.burnMinNftSelect) el.burnMinNftSelect.value = pendingBurnDraft.minNftLevel;
      if (el.burnAgreementInput) el.burnAgreementInput.value = pendingBurnDraft.terms || "";
    } else {
      if (el.burnMinCashInput && !el.burnMinCashInput.value) el.burnMinCashInput.value = "100";
      if (el.burnMinNftSelect && !el.burnMinNftSelect.value) el.burnMinNftSelect.value = "uncommon";
      if (el.burnAgreementInput) el.burnAgreementInput.value = "";
    }
    document.querySelectorAll('[data-contract-type="proof-gated"]').forEach(function (btn) {
      btn.classList.add("is-setup");
    });
    el.burnSetupPopover.hidden = false;
    burnSetupPopoverOpen = true;
    window.requestAnimationFrame(function () {
      positionBurnSetupPopover();
      window.requestAnimationFrame(positionBurnSetupPopover);
      if (el.burnMinCashInput) el.burnMinCashInput.focus();
      else if (el.burnAgreementInput) el.burnAgreementInput.focus();
    });
  }

  function submitBurnSetup(event) {
    if (event) event.preventDefault();
    var minKas = Math.max(0, Math.round(Number(el.burnMinCashInput && el.burnMinCashInput.value) || 0));
    var minNftLevel = normalizeNftLevel(el.burnMinNftSelect && el.burnMinNftSelect.value);
    var terms = el.burnAgreementInput ? String(el.burnAgreementInput.value || "").trim() : "";
    if (!terms) {
      if (el.burnAgreementInput) el.burnAgreementInput.focus();
      return;
    }
    pendingBurnDraft = { minKas: minKas, minNftLevel: minNftLevel, terms: terms };
    setSelectedContractType("proof-gated");
    setFloatShape("contract");
    closeBurnSetupPopover();
    closeContractPopover();
  }

  function closeContractPopover() {
    if (!el.contractPopover) return;
    hideContractTypeHint();
    closeBurnSetupPopover();
    el.contractPopover.hidden = true;
    resetFloatPopoverPosition(el.contractPopover);
    contractPopoverOpen = false;
    if (el.contractBtn) {
      el.contractBtn.setAttribute("aria-expanded", "false");
      el.contractBtn.classList.remove("has-popover-open");
    }
  }

  function updateConsensusAimPreviews() {
    var previews = [
      el.consensusAimPreview,
      el.consensusSubjectAimPreview,
      el.consensusOptionsAimPreview,
    ];
    previews.forEach(function (previewEl) {
      if (!previewEl) return;
      if (consensusDraftAim) {
        previewEl.textContent = consensusDraftAim;
        previewEl.hidden = false;
      } else {
        previewEl.hidden = true;
        previewEl.textContent = "";
      }
    });
  }

  function showConsensusPopoverStep(step) {
    consensusPopoverStep = step || "aim";
    if (el.consensusStepAim) el.consensusStepAim.hidden = step !== "aim";
    if (el.consensusStepSubject) el.consensusStepSubject.hidden = step !== "subject";
    if (el.consensusStepOptions) el.consensusStepOptions.hidden = step !== "options";
    if (el.consensusStepSystem) el.consensusStepSystem.hidden = step !== "system";
    updateConsensusAimPreviews();
    if (consensusPopoverOpen) scheduleFloatPopoverFit(el.consensusPopover);
  }

  function resetConsensusPopover() {
    consensusDraftAim = "";
    consensusDraftSubjectType = "";
    consensusDraftOptions = [];
    consensusDraftDurationMs = CONSENSUS_DEFAULT_VOTE_DURATION_MS;
    consensusPopoverStep = "aim";
    if (el.consensusAimInput) el.consensusAimInput.value = "";
    if (el.consensusDurationSelect) {
      el.consensusDurationSelect.value = String(CONSENSUS_DEFAULT_VOTE_DURATION_MS);
    }
    if (el.consensusOptionsEditor) el.consensusOptionsEditor.innerHTML = "";
    setConsensusDraftSubjectType("");
    showConsensusPopoverStep("aim");
  }

  function closeConsensusPopover() {
    if (!el.consensusPopover) return;
    el.consensusPopover.hidden = true;
    resetFloatPopoverPosition(el.consensusPopover);
    consensusPopoverOpen = false;
    resetConsensusPopover();
    if (el.consensusBtn) {
      el.consensusBtn.setAttribute("aria-expanded", "false");
      el.consensusBtn.classList.remove("has-popover-open");
    }
  }

  function openConsensusPopover() {
    if (!el.consensusPopover) return;
    closePollPopover();
    closeHirePopover();
    closeStaffRosterPopover();
    closeMeetingPopover();
    closeConnectorPopover();
    closeContractPopover();
    resetConsensusPopover();
    el.consensusPopover.hidden = false;
    consensusPopoverOpen = true;
    if (el.consensusBtn) {
      el.consensusBtn.setAttribute("aria-expanded", "true");
      el.consensusBtn.classList.add("has-popover-open");
    }
    if (el.consensusAimInput) {
      window.setTimeout(function () {
        el.consensusAimInput.focus();
      }, 0);
    }
    scheduleFloatPopoverFit(el.consensusPopover);
  }

  function toggleConsensusPopover() {
    if (consensusPopoverOpen) closeConsensusPopover();
    else openConsensusPopover();
  }

  function setSelectedConsensusSystem(systemId) {
    selectedConsensusSystem = systemId;
    if (!el.consensusSystemsList) return;
    el.consensusSystemsList.querySelectorAll(".wb-consensus-system-btn").forEach(function (btn) {
      var selected = btn.getAttribute("data-consensus-system") === systemId;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", selected ? "true" : "false");
    });
  }

  function renderConsensusSystems() {
    if (!el.consensusSystemsList) return;
    el.consensusSystemsList.innerHTML = "";

    CONSENSUS_SYSTEMS.forEach(function (system) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wb-consensus-system-btn";
      btn.setAttribute("role", "menuitemradio");
      btn.setAttribute("data-consensus-system", system.id);
      btn.setAttribute("aria-checked", selectedConsensusSystem === system.id ? "true" : "false");
      btn.innerHTML =
        '<span class="wb-consensus-system-icon">' +
        consensusSystemIconHtml(system.id) +
        "</span>" +
        '<span class="wb-consensus-system-text">' +
        '<span class="wb-consensus-system-label">' +
        system.label +
        "</span>" +
        '<span class="wb-consensus-system-tagline">' +
        system.tagline +
        "</span>" +
        "</span>";
      if (selectedConsensusSystem === system.id) btn.classList.add("is-selected");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!consensusDraftAim) {
          showConsensusPopoverStep("aim");
          if (el.consensusAimInput) el.consensusAimInput.focus();
          return;
        }
        if (!consensusDraftSubjectType) {
          showConsensusPopoverStep("subject");
          return;
        }
        if (consensusDraftSubjectType === "other" && !consensusDraftOptions.length) {
          renderConsensusOptionsEditor();
          showConsensusPopoverStep("options");
          return;
        }
        setSelectedConsensusSystem(system.id);
        pendingConsensusDraft = {
          aim: consensusDraftAim,
          systemId: system.id,
          voteSubjectType: consensusDraftSubjectType || "people",
          voteDurationMs: consensusDraftDurationMs,
          voteOptions:
            consensusDraftSubjectType === "other" ? consensusDraftOptions.slice() : [],
        };
        setFloatShape("consensus");
        closeConsensusPopover();
      });
      li.appendChild(btn);
      el.consensusSystemsList.appendChild(li);
    });
  }

  function openContractPopover() {
    if (!el.contractPopover) return;
    closePollPopover();
    closeHirePopover();
    closeMeetingPopover();
    closeConnectorPopover();
    closeConsensusPopover();
    el.contractPopover.hidden = false;
    contractPopoverOpen = true;
    if (el.contractBtn) {
      el.contractBtn.setAttribute("aria-expanded", "true");
      el.contractBtn.classList.add("has-popover-open");
    }
    scheduleFloatPopoverFit(el.contractPopover);
  }

  function toggleContractPopover() {
    if (contractPopoverOpen) closeContractPopover();
    else openContractPopover();
  }

  function setSelectedContractType(typeId) {
    selectedContractType = typeId;
    syncContractBtnIcon();
    document.querySelectorAll(".wb-contract-type-btn").forEach(function (btn) {
      var selected = btn.getAttribute("data-contract-type") === typeId;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", selected ? "true" : "false");
    });
  }

  function createContractTypeListItem(type) {
    var li = document.createElement("li");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "wb-contract-type-btn";
    btn.setAttribute("role", "menuitemradio");
    btn.setAttribute("data-contract-type", type.id);
    btn.setAttribute("aria-checked", selectedContractType === type.id ? "true" : "false");
    btn.innerHTML =
      '<span class="wb-contract-type-icon">' +
      contractTypeIconHtml(type.id) +
      "</span>" +
      '<span class="wb-contract-type-label">' +
      type.label +
      "</span>";
    if (selectedContractType === type.id) btn.classList.add("is-selected");
    btn.addEventListener("mouseenter", function () {
      showContractTypeHint(btn, type);
    });
    btn.addEventListener("mouseleave", function () {
      scheduleHideContractTypeHint();
    });
    btn.addEventListener("focus", function () {
      showContractTypeHint(btn, type);
    });
    btn.addEventListener("blur", function () {
      scheduleHideContractTypeHint();
    });
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (isBurnContractType(type.id)) {
        openBurnSetupPopover();
        return;
      }
      closeBurnSetupPopover();
      pendingBurnDraft = null;
      setSelectedContractType(type.id);
      setFloatShape("contract");
      closeContractPopover();
    });
    li.appendChild(btn);
    return li;
  }

  function renderContractTypes() {
    if (el.contractVaultList) {
      el.contractVaultList.innerHTML = "";
      el.contractVaultList.appendChild(createContractTypeListItem(TEAM_VAULT_TYPE));
    }
    if (!el.contractTypesList) return;
    el.contractTypesList.innerHTML = "";

    CONTRACT_TYPES.forEach(function (type) {
      el.contractTypesList.appendChild(createContractTypeListItem(type));
    });

    var addLi = document.createElement("li");
    var addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "wb-contract-type-btn wb-contract-type-btn--add";
    addBtn.setAttribute("role", "menuitem");
    addBtn.setAttribute("aria-label", "Add contract type");
    addBtn.title = "Add contract type";
    addBtn.textContent = "+";
    addBtn.addEventListener("click", function (e) {
      e.stopPropagation();
    });
    addLi.appendChild(addBtn);
    el.contractTypesList.appendChild(addLi);
  }

  function bindFloatSidebar() {
    document.querySelectorAll(".wb-float-icon").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var shape = btn.getAttribute("data-shape");
        if (shape === "contract") {
          setFloatShape("contract");
          toggleContractPopover();
          return;
        }
        if (shape === "consensus") {
          toggleConsensusPopover();
          return;
        }
        if (shape === "poll") {
          togglePollPopover();
          return;
        }
        if (shape === "hire") {
          toggleHirePopover();
          return;
        }
        if (btn.id === "wb-staff-btn") {
          closeContractPopover();
          closeConsensusPopover();
          closePollPopover();
          closeHirePopover();
          closeMeetingPopover();
          closeConnectorPopover();
          toggleStaffRosterPopover();
          return;
        }
        if (shape === "video-call") {
          toggleMeetingPopover();
          return;
        }
        if (shape === "connector") {
          if (floatShape === "connector") {
            setTool("pan");
            return;
          }
          setFloatShape("connector");
          toggleConnectorPopover();
          return;
        }
        if (shape === "photo") {
          closeContractPopover();
          closeConsensusPopover();
          closePollPopover();
          closeHirePopover();
          closeMeetingPopover();
          closeConnectorPopover();
          if (el.photoFileInput) {
            el.photoFileInput.value = "";
            el.photoFileInput.click();
          }
          return;
        }
        closeContractPopover();
        closeConsensusPopover();
        closePollPopover();
        closeHirePopover();
        closeMeetingPopover();
        closeConnectorPopover();
        setFloatShape(shape);
      });
    });


    if (el.contractPopover) {
      el.contractPopover.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }

    if (el.burnSetupPopover) {
      el.burnSetupPopover.addEventListener("click", function (e) {
        e.stopPropagation();
      });
      el.burnSetupPopover.addEventListener("mousedown", function (e) {
        e.stopPropagation();
      });
    }

    if (el.burnSetupForm) {
      el.burnSetupForm.addEventListener("submit", submitBurnSetup);
    }

    document.addEventListener("mousedown", function (e) {
      if (!contractPopoverOpen && !burnSetupPopoverOpen) return;
      if (el.contractPopover && el.contractPopover.contains(e.target)) return;
      if (el.burnSetupPopover && el.burnSetupPopover.contains(e.target)) return;
      if (el.contractBtn && el.contractBtn.contains(e.target)) return;
      closeContractPopover();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (burnSetupPopoverOpen) {
        closeBurnSetupPopover();
        return;
      }
      if (contractPopoverOpen) closeContractPopover();
    });
  }

  function bindPhotoFileInput() {
    if (!el.photoFileInput) return;
    el.photoFileInput.addEventListener("change", function () {
      var file = el.photoFileInput.files && el.photoFileInput.files[0];
      if (!file) return;
      readBoardPhotoFile(file, function (draft) {
        pendingPhotoDraft = draft;
        setFloatShape("photo");
      });
      el.photoFileInput.value = "";
    });
  }

  function bindConnectorPopover() {
    setConnectorKind(connectorKind);
    setConnectorPathStyle(connectorPathStyle);
    syncConnectorWidthControl(connectorWidth);
    if (el.connectorWidthInput) {
      el.connectorWidthInput.addEventListener("input", function () {
        setConnectorWidth(el.connectorWidthInput.value);
      });
    }
    if (el.connectorPopover) {
      el.connectorPopover.addEventListener("click", function (e) {
        e.stopPropagation();
      });
      el.connectorPopover.querySelectorAll(".wb-connector-path-btn").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          setConnectorPathStyle(btn.getAttribute("data-connector-path"));
          setFloatShape("connector");
        });
      });
    }

    document.addEventListener("mousedown", function (e) {
      if (!connectorPopoverOpen) return;
      if (el.connectorPopover && el.connectorPopover.contains(e.target)) return;
      if (el.connectorBtn && el.connectorBtn.contains(e.target)) return;
      closeConnectorPopover();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (connectorDraft && connectorDraft.active) {
          cancelConnectorDraft();
          return;
        }
        if (connectorPopoverOpen) closeConnectorPopover();
      }
    });
  }

  function bindToolbar() {
    document.querySelectorAll(".wb-tool").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTool(btn.getAttribute("data-tool"));
      });
    });

    document.querySelectorAll(".wb-color").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setColor(btn.getAttribute("data-color"));
      });
    });

    if (el.zoomIn) {
      el.zoomIn.addEventListener("click", function () {
        var rect = el.viewport.getBoundingClientRect();
        zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 1.2);
      });
    }
    if (el.zoomOut) {
      el.zoomOut.addEventListener("click", function () {
        var rect = el.viewport.getBoundingClientRect();
        zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 1 / 1.2);
      });
    }
    if (el.zoomReset) el.zoomReset.addEventListener("click", resetView);
    if (el.undo) el.undo.addEventListener("click", undoLast);
    if (el.redo) el.redo.addEventListener("click", redoLast);

    if (el.fontSelect) {
      fontFamily = el.fontSelect.value;
      el.fontSelect.addEventListener("change", function () {
        setFont(el.fontSelect.value);
      });
    }

    document.addEventListener("keydown", function (e) {
      if (
        e.target &&
        (e.target.tagName === "INPUT" ||
          e.target.tagName === "TEXTAREA" ||
          e.target.isContentEditable)
      ) {
        return;
      }

      if (e.code === "Space" && !spaceHeld) {
        spaceHeld = true;
        updateCursor();
        e.preventDefault();
      }
      if (e.key === "t" || e.key === "T") setTool("text");
      if (e.key === "v" || e.key === "V") setTool("pan");
      if ((e.ctrlKey || e.metaKey) && (e.key === "z" || e.key === "Z")) {
        e.preventDefault();
        if (e.shiftKey) redoLast();
        else undoLast();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || e.key === "Y")) {
        e.preventDefault();
        redoLast();
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selectedStrokeId) {
        e.preventDefault();
        deleteBoardStroke(selectedStrokeId);
      }
    });

    document.addEventListener("keyup", function (e) {
      if (e.code === "Space") {
        spaceHeld = false;
        updateCursor();
      }
    });
  }

  function bindCanvas() {
    if (!el.canvas || !el.viewport) return;

    el.viewport.addEventListener(
      "mousedown",
      function (e) {
        if (tryPlaceTextBox(e)) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (tryPlaceFloatObject(e)) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (handleBoardOpenSpaceClick(e)) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (handleConnectorPointerDown(e)) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true
    );

    el.canvas.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);

    el.canvas.addEventListener("wheel", onWheel, { passive: false });

    el.canvas.addEventListener(
      "touchstart",
      function (e) {
        if (e.touches.length !== 1) return;
        var t = e.touches[0];
        if (isPanMode() && !canDraw()) {
          panning = true;
          lastPan = { x: t.clientX, y: t.clientY };
        } else if (canDraw()) {
          var world = screenToWorld(t.clientX, t.clientY);
          startDraw(world.x, world.y);
        }
        e.preventDefault();
      },
      { passive: false }
    );

    el.canvas.addEventListener(
      "touchmove",
      function (e) {
        if (e.touches.length !== 1) return;
        var t = e.touches[0];
        if (panning) {
          board.panX += t.clientX - lastPan.x;
          board.panY += t.clientY - lastPan.y;
          lastPan = { x: t.clientX, y: t.clientY };
          redraw();
        } else if (drawing) {
          var world = screenToWorld(t.clientX, t.clientY);
          extendDraw(world.x, world.y);
        }
        e.preventDefault();
      },
      { passive: false }
    );

    el.canvas.addEventListener("touchend", onPointerUp);

    window.addEventListener("resize", function () {
      resizeCanvas();
      refitOpenFloatPopovers();
    });

    if (el.viewport && typeof ResizeObserver !== "undefined") {
      var viewportResizeObserver = new ResizeObserver(function () {
        resizeCanvas();
        refitOpenFloatPopovers();
      });
      viewportResizeObserver.observe(el.viewport);
    }
  }

  function init() {
    var params = getParams();
    if (!params.priorityId) {
      window.location.href = "team-priorities.html";
      return;
    }

    team = loadTeam(params.teamId);
    if (!team) {
      window.location.href = "team-page.html";
      return;
    }

    priority = window.StarlingPriorities.getPriorityById(team, params.priorityId);
    if (!priority) {
      window.location.href = window.StarlingPriorities.prioritiesPageUrl(team);
      return;
    }

    board = window.StarlingPriorities.getWhiteboard(team, params.priorityId);
    if (
      window.StarlingWhiteboardLayoutMap &&
      typeof window.StarlingWhiteboardLayoutMap.applyBoardLayout === "function"
    ) {
      window.StarlingWhiteboardLayoutMap.applyBoardLayout(board);
    }

    document.title = (priority.title || "Agenda") + " — Whiteboard";

    if (el.title) el.title.textContent = priority.title || "Agenda item";
    if (el.subtitle) {
      el.subtitle.textContent = teamDisplayName("Team") + " · collaborative board";
    }
    if (el.thumb) {
      el.thumb.textContent =
        priority.thumb || window.StarlingPriorities.ensureItemThumb(priority);
    }
    if (el.back) {
      el.back.href = window.StarlingPriorities.prioritiesPageUrl(team);
      el.back.addEventListener("click", function () {
        persistBoardNow();
      });
    }

    if (!board.texts) board.texts = [];
    if (!board.contracts) board.contracts = [];
    var contractsNormalized = false;
    (board.contracts || []).forEach(function (contractItem) {
      if (normalizeContractItem(contractItem)) contractsNormalized = true;
      if (isBurnContract(contractItem) && window.StarlingBurnContractModal && window.StarlingBurnContractModal.ensureState) {
        var wasSeeded = !!contractItem.burnSeeded;
        window.StarlingBurnContractModal.ensureState(contractItem, team);
        if (!wasSeeded && contractItem.burnSeeded) contractsNormalized = true;
      }
    });
    if (contractsNormalized) scheduleSave();
    if (!board.consensus) board.consensus = [];
    (board.consensus || []).forEach(function (consensusItem) {
      if (isDemocraticVoteSystem(consensusItem.systemId)) {
        ensureConsensusParticipants(consensusItem);
        if (seedConsensusDemoParticipants(consensusItem)) {
          scheduleSave();
        }
        expandDemocraticVoteMarker(consensusItem);
      }
    });
    if (!board.polls) board.polls = [];
    if (!board.heatMaps) board.heatMaps = [];
    if (!board.images) board.images = [];
    if (!board.hires) board.hires = [];
    if (!board.staff) board.staff = [];
    if (!board.staffTiles) board.staffTiles = [];
    board.hires.forEach(function (hireItem) {
      ensureHireNominees(hireItem);
      ensureHireSources(hireItem);
    });
    if (processHireNominationQueue()) {
      scheduleSave();
    }
    if (processHireSourceQueue()) {
      scheduleSave();
    }
    syncAllHireBoardNomineesStorage();
    syncAllHireBoardSourcesStorage();
    if (!board.meetings) board.meetings = [];
    if (!board.connectors) board.connectors = [];
    if (!board.folders) board.folders = [];
    if (!board.documents) board.documents = [];
    if (!board.history) board.history = [];
    if (!board.history.length) {
      (board.strokes || []).forEach(function () {
        board.history.push("stroke");
      });
      (board.texts || []).forEach(function () {
        board.history.push("text");
      });
      (board.contracts || []).forEach(function () {
        board.history.push("contract");
      });
      (board.consensus || []).forEach(function () {
        board.history.push("consensus");
      });
      (board.polls || []).forEach(function () {
        board.history.push("poll");
      });
      (board.heatMaps || []).forEach(function () {
        board.history.push("heat-map");
      });
      (board.images || []).forEach(function () {
        board.history.push("photo");
      });
      (board.hires || []).forEach(function () {
        board.history.push("hire");
      });
      (board.staff || []).forEach(function () {
        board.history.push("staff");
      });
      (board.staffTiles || []).forEach(function () {
        board.history.push("staff-tile");
      });
      (board.meetings || []).forEach(function () {
        board.history.push("meeting");
      });
      (board.connectors || []).forEach(function () {
        board.history.push("connector");
      });
      (board.folders || []).forEach(function () {
        board.history.push("folder");
      });
      (board.documents || []).forEach(function () {
        board.history.push("document");
      });
    }

    if (el.fontSelect) fontFamily = el.fontSelect.value;

    bindToolbar();
    setSelectedContractType(CONTRACT_TYPES[0].id);
    renderContractTypes();
    renderConsensusSystems();
    bindFloatSidebar();
    bindPhotoFileInput();
    bindConnectorPopover();
    bindPollPopover();
    bindConsensusPopover();
    bindHirePopover();
    bindStaffRosterPopover();
    bindMeetingPopover();
    bindCanvas();
    ensureContextMenu();
    bindOverlayContextMenus();
    bindContextMenuDismiss();
    bindFolderRenameDialog();
    bindContractDocumentDialog();
    if (window.StarlingTeamVaultModal) {
      window.StarlingTeamVaultModal.init();
    }
    if (window.StarlingBurnContractModal) {
      window.StarlingBurnContractModal.init();
    }
    ensurePenStrokeIds();
    renderAllStrokeOverlays();
    renderAllTextBoxes();
    renderAllContractMarkers();
    if (processConsensusSignupReturn()) {
      scheduleSave();
    }
    renderAllConsensusMarkers();
    startConsensusExpiryTimer();
    tickConsensusVoteExpiry();
    renderAllPollWidgets();
    renderAllHeatMapWidgets();
    renderAllPhotoWidgets();
    renderAllHireWidgets();
    renderAllStaffWidgets();
    renderAllStaffTiles();
    renderAllMeetingMarkers();
    renderAllFolderMarkers();
    renderAllDocumentMarkers();
    renderAllAgreementBubbles();
    renderAllConnectors();
    syncOverlayLayersTransform();
    resizeCanvas();
    if (
      !(board.layout && board.layout.camera) &&
      board.panX === 0 &&
      board.panY === 0 &&
      board.zoom === 1
    ) {
      resetView();
    }
    scheduleBoardLayoutRefresh();
    updateHistoryButtons();
    setTool("pan");
    clearFloatShape();
    updateCursor();

    if (window.StarlingSession) window.StarlingSession.initTopBarAuth();

    window.addEventListener("pagehide", persistBoardNow, true);
    window.addEventListener("beforeunload", persistBoardNow);
    document.addEventListener(
      "visibilitychange",
      function () {
        if (document.visibilityState === "hidden") persistBoardNow();
      },
      true
    );
    document.addEventListener(
      "click",
      function (event) {
        var link = event.target && event.target.closest && event.target.closest("a[href]");
        if (!link) return;
        var href = link.getAttribute("href") || "";
        if (!href || href.charAt(0) === "#") return;
        persistBoardNow();
      },
      true
    );
    window.addEventListener("focus", function () {
      refreshTeamIdentity();
      var changed = false;
      if (processHireNominationQueue()) changed = true;
      if (processHireSourceQueue()) changed = true;
      if (changed) {
        renderAllHireWidgets();
        scheduleSave();
      }
      if (processConsensusSignupReturn()) {
        renderAllConsensusMarkers();
        scheduleSave();
      }
      syncAllHireBoardNomineesStorage();
      syncAllHireBoardSourcesStorage();
    });

    window.addEventListener("hirenominations:change", function () {
      if (processHireNominationQueue()) {
        renderAllHireWidgets();
        scheduleSave();
      }
    });

    window.addEventListener("hiresources:change", function () {
      if (processHireSourceQueue()) {
        renderAllHireWidgets();
        scheduleSave();
      }
    });
  }

  init();
})();
