(function () {
  var STORAGE_KEY = "starling-active-team";
  var DEFAULT_MAX_SLOTS = 10;
  var MIN_MEMBERS = 4;

  function inviteSlotCap() {
    if (!team) return DEFAULT_MAX_SLOTS;
    var cap = team.maxMembers || DEFAULT_MAX_SLOTS;
    var filled = (team.members && team.members.length) || 0;
    return Math.max(DEFAULT_MAX_SLOTS, cap, filled);
  }

  var AVATAR_COLORS = [
    "#000000",
    "#db2777",
    "#2563eb",
    "#059669",
    "#d97706",
    "#dc2626",
    "#0891b2",
    "#4f46e5",
  ];

  var CONSENSUS_LABELS = {
    "democratic-plus": "Democratic +",
    democratic: "Democratic vote",
    authoritarian: "Dictatorship",
    dictatorship: "Dictatorship",
    delegate: "Delegate system",
    consensus: "Full consensus",
    supermajority: "Supermajority",
    "fist-to-five": "Fist to five",
    rotating: "Rotating leadership",
  };

  var team = null;
  var currentUser = null;
  var pendingMedia = null;
  var constitutionPdfUrl = null;
  var profilePreviewEl = null;
  var profilePreviewHideTimer = null;
  var delegationMenuEl = null;
  var delegationMenuMemberId = null;
  var delegateGraphContext = "all";

  var el = {
    teamName: document.getElementById("team-page-name"),
    inviteSpots: document.getElementById("invite-spots"),
    inviteMinText: document.getElementById("invite-min-text"),
    inviteSlots: document.getElementById("invite-slots"),
    inviteLink: document.getElementById("invite-link-input"),
    inviteCopy: document.getElementById("invite-copy-btn"),
    inviteShare: document.getElementById("invite-share-btn"),
    inviteCopyFeedback: document.getElementById("invite-copy-feedback"),
    inviteEmail: document.getElementById("invite-email-btn"),
    invitePast: document.getElementById("invite-past-btn"),
    invitePublic: document.getElementById("invite-public-btn"),
    composerAvatar: document.getElementById("composer-avatar"),
    composerInput: document.getElementById("composer-input"),
    composerPreview: document.getElementById("composer-preview"),
    composerPhoto: document.getElementById("composer-photo"),
    composerVideo: document.getElementById("composer-video"),
    composerPost: document.getElementById("composer-post-btn"),
    feedList: document.getElementById("team-feed-list"),
    feedEmpty: document.getElementById("team-feed-empty"),
    prioritiesPreviewList: document.getElementById("priorities-preview-list"),
    prioritiesShowMore: document.getElementById("priorities-show-more"),
    prioritiesHeadingLink: document.getElementById("priorities-heading-link"),
    teamFilesLink: document.getElementById("team-files-link"),
    teamAccountLink: document.getElementById("team-account-link"),
    teamPublishLink: document.getElementById("team-publish-link"),
    emailModal: document.getElementById("email-invite-modal"),
    emailForm: document.getElementById("email-invite-form"),
    emailCancel: document.getElementById("email-invite-cancel"),
    announcementsBadge: document.getElementById("announcements-badge"),
    toggleInviteBtn: document.getElementById("toggle-invite-btn"),
    toggleMissionBtn: document.getElementById("toggle-mission-btn"),
    inviteDropdown: document.getElementById("invite-dropdown"),
    missionDropdown: document.getElementById("mission-dropdown"),
    missionText: document.getElementById("mission-text"),
    missionView: document.getElementById("mission-view"),
    missionEditPanel: document.getElementById("mission-edit-panel"),
    missionFooterView: document.getElementById("mission-footer-view"),
    missionFooterEdit: document.getElementById("mission-footer-edit"),
    missionEditBtn: document.getElementById("mission-edit-btn"),
    missionEditInput: document.getElementById("mission-edit-input"),
    missionSaveBtn: document.getElementById("mission-save-btn"),
    missionCancelBtn: document.getElementById("mission-cancel-btn"),
    toggleConstitutionBtn: document.getElementById("toggle-constitution-btn"),
    constitutionDropdown: document.getElementById("constitution-dropdown"),
    constitutionView: document.getElementById("constitution-view"),
    constitutionUpdatedText: document.getElementById("constitution-updated-text"),
    constitutionPdfPreview: document.getElementById("constitution-pdf-preview"),
    constitutionDownloadLink: document.getElementById("constitution-download-link"),
    toggleDelegateBtn: document.getElementById("toggle-delegate-btn"),
    delegateDropdown: document.getElementById("delegate-dropdown"),
    delegateGraph: document.getElementById("delegate-graph"),
    teamParticipationSummary: document.getElementById("team-participation-summary"),
    teamWorkloadGraph: document.getElementById("team-workload-graph"),
    teamParticipationMoreLink: document.getElementById("team-participation-more-link"),
  };

  var openDropdown = null;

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

  function saveTeam() {
    if (!team) return;
    if (window.StarlingUserTeams) {
      window.StarlingUserTeams.upsertTeam(team);
      return;
    }
    writeStorage(STORAGE_KEY, JSON.stringify(team));
  }

  function slugify(name) {
    return (name || "team")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
  }

  function generateId() {
    return "t-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function colorForIndex(i) {
    return AVATAR_COLORS[i % AVATAR_COLORS.length];
  }

  function initials(name) {
    var parts = (name || "?").trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return (parts[0][0] || "?").toUpperCase();
  }

  function formatTime(iso) {
    var d = new Date(iso);
    var now = new Date();
    var diff = (now - d) / 1000;
    if (diff < 60) return "Just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function formatDateTime(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  }

  function formatMemberJoinedDate(iso) {
    if (!iso) return "Unknown";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "Unknown";
    return d.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  }

  function profileUrlForMember(member) {
    var id = member && member.id ? member.id : "u-self";
    return "profile.html?memberId=" + encodeURIComponent(id);
  }

  function getInviteUrl() {
    if (!team) return window.location.href;
    var base = window.location.href.replace(/team-page\.html.*$/, "");
    return base + "join-team.html?invite=" + encodeURIComponent(team.id);
  }

  function memberCredibility(member) {
    if (window.StarlingCredibility && window.StarlingCredibility.getMemberCredibility) {
      return window.StarlingCredibility.getMemberCredibility(member);
    }
    return (member && member.credibility) || { tier: "green", stars: 3 };
  }

  function rankLabel(rankId) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.getMemberRankLabel) {
      return window.StarlingUserTeams.getMemberRankLabel(rankId, team);
    }
    return rankId || "Voter";
  }

  function normalizeMembers() {
    if (window.StarlingUserTeams && window.StarlingUserTeams.normalizeTeamMembers) {
      team = window.StarlingUserTeams.normalizeTeamMembers(team);
    } else if (team.members) {
      team.members = team.members.map(function (m) {
        return Object.assign({}, m, { rank: m.rank || "voter" });
      });
    }
  }

  function ensureCurrentUser() {
    if (!team.members || !team.members.length) {
      team.members = [
        {
          id: "u-self",
          name: "You",
          emoji: "🐦",
          role: "founder",
          rank: "president",
          color: colorForIndex(0),
          joinedAt: new Date().toISOString(),
        },
      ];
    }
    normalizeMembers();
    var selfId = "u-self";
    currentUser =
      team.members.find(function (m) {
        return m && m.id === selfId;
      }) || team.members[0];
    if (currentUser && !currentUser.joinedAt) {
      currentUser.joinedAt = team.joinedAt || new Date().toISOString();
    }
  }

  function getDelegatorsFor(memberId) {
    if (!team || !team.members || !memberId) return [];
    var delegates = team.delegates || {};
    return team.members.filter(function (member) {
      return member && member.id && delegates[member.id] === memberId;
    });
  }

  function seedTeamDelegates() {
    if (
      !team ||
      isUserCreatedTeam() ||
      !window.StarlingUserTeams ||
      !window.StarlingUserTeams.seedTeamDelegationHierarchy
    ) {
      return;
    }

    if (window.StarlingUserTeams.seedTeamDelegationHierarchy(team)) {
      normalizeMembers();
      saveTeam();
    }
  }

  function renderDelegateForYou() {
    if (!el.delegateForYou || !currentUser) return;
    var delegators = getDelegatorsFor(currentUser.id);
    if (!delegators.length) {
      el.delegateForYou.hidden = true;
      el.delegateForYou.innerHTML = "";
      return;
    }

    var count = delegators.length;
    el.delegateForYou.hidden = false;
    el.delegateForYou.innerHTML =
      '<p class="delegate-for-you-title">You were chosen as a delegate by ' +
      count +
      " member" +
      (count === 1 ? "" : "s") +
      "</p>" +
      '<ul class="delegate-for-you-list" aria-label="Members who chose you as delegate">' +
      delegators
        .map(function (member) {
          return (
            "<li><span class=\"delegate-for-you-name\">" +
            escapeHtml(member.name || "Member") +
            "</span></li>"
          );
        })
        .join("") +
      "</ul>";
  }

  function renderMission() {
    var text = (team.mission || "").trim();
    if (el.missionText) {
      el.missionText.textContent = text || "No mission statement yet.";
      el.missionText.classList.toggle("is-empty", !text);
    }
    if (el.missionEditInput && el.missionEditPanel && el.missionEditPanel.hidden && el.missionFooterEdit && el.missionFooterEdit.hidden) {
      el.missionEditInput.value = text;
    }
  }

  function showMissionView() {
    if (el.missionView) el.missionView.hidden = false;
    if (el.missionEditPanel) el.missionEditPanel.hidden = true;
    if (el.missionFooterView) el.missionFooterView.hidden = false;
    if (el.missionFooterEdit) el.missionFooterEdit.hidden = true;
  }

  function showMissionEdit() {
    if (el.missionEditInput) {
      el.missionEditInput.value = (team.mission || "").trim();
    }
    if (el.missionView) el.missionView.hidden = true;
    if (el.missionEditPanel) el.missionEditPanel.hidden = false;
    if (el.missionFooterView) el.missionFooterView.hidden = true;
    if (el.missionFooterEdit) el.missionFooterEdit.hidden = false;
    if (el.missionEditInput) el.missionEditInput.focus();
  }

  function saveMission() {
    if (!el.missionEditInput) return;
    var text = el.missionEditInput.value.trim();
    team.mission = text;
    saveTeam();
    renderMission();
    showMissionView();
  }

  function constitutionPageUrl(editMode) {
    if (!team || !team.id) return "constitution.html";
    var url = "constitution.html?id=" + encodeURIComponent(team.id);
    if (editMode) url += "&mode=edit";
    return url;
  }

  function constitutionUpdatedAt() {
    if (!team) return null;
    if (team.constitutionUpdatedAt) return team.constitutionUpdatedAt;
    var history = team.constitutionHistory;
    if (Array.isArray(history) && history.length) {
      return history[history.length - 1].timestamp || null;
    }
    return null;
  }

  function constitutionPdfFilename() {
    var name = (team && (team.groupName || team.name)) || "team";
    var safe = name
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .toLowerCase();
    if (!safe) safe = "team";
    return safe + "-constitution.pdf";
  }

  function makePdfTextLines(text) {
    return String(text || "")
      .replace(/\r/g, "")
      .split("\n")
      .map(function (line) {
        return line.trim().length ? line : " ";
      });
  }

  function constitutionPageChunks(text) {
    var lines = makePdfTextLines(text);
    var linesPerPage = 46;
    var pages = [];
    var i = 0;
    while (i < lines.length) {
      pages.push(lines.slice(i, i + linesPerPage));
      i += linesPerPage;
    }
    if (!pages.length) pages.push([" "]);
    return pages;
  }

  function escapePdfText(str) {
    return String(str || "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  }

  function buildSimplePdfDataUri(text) {
    var pages = constitutionPageChunks(text);
    var pageCount = pages.length;
    var fontObjectId = 3 + pageCount * 2;
    var objects = [];
    objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

    var kidRefs = [];
    var pIdx;
    for (pIdx = 0; pIdx < pageCount; pIdx += 1) {
      kidRefs.push(3 + pIdx * 2 + " 0 R");
    }
    objects.push(
      "2 0 obj\n<< /Type /Pages /Kids [" +
        kidRefs.join(" ") +
        "] /Count " +
        pageCount +
        " >>\nendobj\n"
    );

    for (pIdx = 0; pIdx < pageCount; pIdx += 1) {
      var pageObjId = 3 + pIdx * 2;
      var contentObjId = pageObjId + 1;
      var pageLines = pages[pIdx];
      var commands = ["BT", "/F1 11 Tf", "50 760 Td", "14 TL"];
      pageLines.forEach(function (line, idx) {
        if (idx === 0) {
          commands.push("(" + escapePdfText(line) + ") Tj");
        } else {
          commands.push("T* (" + escapePdfText(line) + ") Tj");
        }
      });
      commands.push("ET");
      var stream = commands.join("\n");

      objects.push(
        pageObjId +
          " 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 " +
          fontObjectId +
          " 0 R >> >> /Contents " +
          contentObjId +
          " 0 R >>\nendobj\n"
      );
      objects.push(
        contentObjId +
          " 0 obj\n<< /Length " +
          stream.length +
          " >>\nstream\n" +
          stream +
          "\nendstream\nendobj\n"
      );
    }
    objects.push(
      fontObjectId + " 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n"
    );

    var body = "";
    var offsets = [];
    var offset = 0;
    objects.forEach(function (obj) {
      offsets.push(offset);
      body += obj;
      offset += obj.length;
    });

    var xrefStart = offset;
    var xref = "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
    offsets.forEach(function (n) {
      xref += String(n).padStart(10, "0") + " 00000 n \n";
    });

    var trailer =
      "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xrefStart + "\n%%EOF";
    var pdf = "%PDF-1.4\n" + body + xref + trailer;
    var encoded = window.btoa(unescape(encodeURIComponent(pdf)));
    return "data:application/pdf;base64," + encoded;
  }

  function renderConstitution() {
    var text = (team.constitution || "").trim();
    if (el.constitutionUpdatedText) {
      el.constitutionUpdatedText.textContent =
        "Last updated: " + formatDateTime(constitutionUpdatedAt());
    }
    if (el.constitutionPdfPreview) {
      if (!text) {
        constitutionPdfUrl = null;
        el.constitutionPdfPreview.innerHTML = '<p class="mission-text is-empty">No constitution yet.</p>';
      } else {
        var pages = constitutionPageChunks(text);
        var firstPage = pages[0] || [];
        var firstPagePreview = firstPage.slice(0, 10).map(escapeHtml).join("<br>");
        var pdfSrc = buildSimplePdfDataUri(text);
        el.constitutionPdfPreview.innerHTML =
          '<div class="constitution-page-shot" role="img" aria-label="Static preview of page 1 of constitution">' +
          '<div class="constitution-page-shot-lines">' +
          firstPagePreview +
          "</div>" +
          '<div class="constitution-page-shot-meta">Page 1 of ' +
          pages.length +
          "</div>" +
          "</div>" +
          '<p class="constitution-page-count">' +
          pages.length +
          " page" +
          (pages.length === 1 ? "" : "s") +
          "</p>";
        constitutionPdfUrl = pdfSrc;
      }
    }
    if (el.constitutionDownloadLink) {
      el.constitutionDownloadLink.href = constitutionPdfUrl || "#";
      el.constitutionDownloadLink.download = constitutionPdfFilename();
      el.constitutionDownloadLink.setAttribute("aria-disabled", constitutionPdfUrl ? "false" : "true");
      el.constitutionDownloadLink.style.pointerEvents = constitutionPdfUrl ? "auto" : "none";
      el.constitutionDownloadLink.style.opacity = constitutionPdfUrl ? "1" : "0.55";
    }
    if (el.constitutionDropdown) {
      el.constitutionDropdown.querySelectorAll("a.constitution-editor-link").forEach(function (link) {
        link.href = constitutionPageUrl(true);
      });
    }
  }

  function renderContracts() {
    if (!el.contractsList) return;
    var contracts = team.contracts || [];
    el.contractsList.innerHTML = "";

    contracts.forEach(function (contract) {
      var li = document.createElement("li");
      var title = document.createElement("span");
      title.className = "contract-item-title";
      title.textContent = contract.title || "Untitled contract";
      var meta = document.createElement("span");
      meta.className = "contract-item-meta";
      meta.textContent = contract.status || "Draft";
      li.appendChild(title);
      li.appendChild(meta);
      el.contractsList.appendChild(li);
    });

    if (el.contractsEmpty) {
      el.contractsEmpty.hidden = contracts.length > 0;
    }
    el.contractsList.hidden = contracts.length === 0;
  }

  function renderDelegateContextFilter() {
    var wrap = document.getElementById("delegate-context-filter");
    if (!wrap) return;
    var contexts =
      (window.StarlingUserTeams && window.StarlingUserTeams.DELEGATION_CONTEXTS) ||
      [];
    var options =
      '<option value="all"' +
      (delegateGraphContext === "all" ? " selected" : "") +
      ">All issues</option>" +
      contexts
        .map(function (ctx) {
          return (
            '<option value="' +
            escapeAttr(ctx.id) +
            '"' +
            (delegateGraphContext === ctx.id ? " selected" : "") +
            ">" +
            escapeHtml(ctx.label) +
            "</option>"
          );
        })
        .join("");
    if (!wrap.querySelector("#delegate-context-select")) {
      wrap.innerHTML =
        '<label class="delegate-context-filter-label" for="delegate-context-select">Show</label>' +
        '<select id="delegate-context-select" class="delegate-context-select" aria-label="Delegation issue filter">' +
        options +
        "</select>";
      wrap.addEventListener("change", function (event) {
        if (!event.target || event.target.id !== "delegate-context-select") return;
        delegateGraphContext = event.target.value || "all";
        renderDelegate();
      });
    } else {
      var select = wrap.querySelector("#delegate-context-select");
      select.innerHTML = options;
      select.value = delegateGraphContext;
    }
  }

  function renderDelegate() {
    if (!el.delegateGraph || !team.members || !team.members.length) return;
    renderDelegateContextFilter();
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.migrateDelegatesToByContext
    ) {
      window.StarlingUserTeams.migrateDelegatesToByContext(team);
    }

    var membersById = {};
    var childrenById = {};
    var seenChild = {};
    var nodeWidth = 84;
    var nodeHeight = 20;
    var hGap = 30;
    var vGap = 8;

    team.members.forEach(function (member) {
      if (!member || !member.id) return;
      membersById[member.id] = member;
      childrenById[member.id] = [];
    });

    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.buildDelegationChildrenById
    ) {
      childrenById = window.StarlingUserTeams.buildDelegationChildrenById(
        team,
        delegateGraphContext
      );
      Object.keys(childrenById).forEach(function (parentId) {
        (childrenById[parentId] || []).forEach(function (childId) {
          seenChild[childId] = true;
        });
      });
    } else {
      var delegates = team.delegates || {};
      Object.keys(delegates).forEach(function (memberId) {
        var delegateId = delegates[memberId];
        if (
          !membersById[memberId] ||
          !membersById[delegateId] ||
          memberId === delegateId
        ) {
          return;
        }
        childrenById[delegateId].push(memberId);
        seenChild[memberId] = true;
      });
    }

    Object.keys(childrenById).forEach(function (id) {
      childrenById[id].sort(compareMembersByDelegateStrength);
    });

    var roots = team.members
      .filter(function (member) {
        return member && member.id && !seenChild[member.id];
      })
      .map(function (member) {
        return member.id;
      });

    if (!roots.length && currentUser && currentUser.id) {
      roots = [currentUser.id];
    }
    roots.sort(compareMembersByDelegateStrength);

    var positions = {};
    var edges = [];
    var placed = {};
    var yCursor = 0;
    var maxDepth = 0;

    function placeNode(nodeId, depth, stack) {
      if (placed[nodeId]) return positions[nodeId].y;
      stack = stack || {};
      if (stack[nodeId]) {
        positions[nodeId] = { depth: depth, y: yCursor };
        yCursor += nodeHeight + vGap;
        placed[nodeId] = true;
        maxDepth = Math.max(maxDepth, depth);
        return positions[nodeId].y;
      }

      stack[nodeId] = true;
      var children = childrenById[nodeId] || [];
      var childY = [];
      children.forEach(function (childId) {
        edges.push({ from: nodeId, to: childId });
        childY.push(placeNode(childId, depth + 1, Object.assign({}, stack)));
      });

      var y = childY.length
        ? (Math.min.apply(null, childY) + Math.max.apply(null, childY)) / 2
        : yCursor;
      if (!childY.length) yCursor += nodeHeight + vGap;
      positions[nodeId] = { depth: depth, y: y };
      placed[nodeId] = true;
      maxDepth = Math.max(maxDepth, depth);
      return y;
    }

    roots.forEach(function (rootId) {
      placeNode(rootId, 1, {});
    });

    Object.keys(membersById).forEach(function (id) {
      if (!placed[id]) {
        placeNode(id, 1, {});
      }
    });

    function incomingDelegateCount(memberId) {
      return (childrenById[memberId] && childrenById[memberId].length) || 0;
    }

    function hasOutgoingDelegate(memberId) {
      return !!seenChild[memberId];
    }

    function compareMembersByDelegateStrength(a, b) {
      var aIncoming = incomingDelegateCount(a);
      var bIncoming = incomingDelegateCount(b);
      if (bIncoming !== aIncoming) return bIncoming - aIncoming;

      // If incoming strength ties, members who delegate onward rank lower.
      var aOutgoing = hasOutgoingDelegate(a) ? 1 : 0;
      var bOutgoing = hasOutgoingDelegate(b) ? 1 : 0;
      if (aOutgoing !== bOutgoing) return aOutgoing - bOutgoing;

      var aName = ((membersById[a] && membersById[a].name) || "").toLowerCase();
      var bName = ((membersById[b] && membersById[b].name) || "").toLowerCase();
      return aName.localeCompare(bName);
    }

    var logicalHeight = Math.max(96, yCursor + 4);
    var logicalWidth = (maxDepth + 1) * nodeWidth + (maxDepth + 1) * hGap;
    var containerWidth = Math.max(260, el.delegateGraph.clientWidth || 260);
    var containerHeight = Math.max(150, el.delegateGraph.clientHeight || 150);
    var innerPadX = 10;
    var innerPadY = 8;
    var availableWidth = Math.max(1, containerWidth - innerPadX * 2);
    var availableHeight = Math.max(1, containerHeight - innerPadY * 2);
    var scale = Math.min(availableWidth / logicalWidth, availableHeight / logicalHeight, 1);
    var scaledWidth = logicalWidth * scale;
    var scaledHeight = logicalHeight * scale;
    var xOffset = innerPadX + (availableWidth - scaledWidth) / 2;
    var yOffset = innerPadY + (availableHeight - scaledHeight) / 2;
    var canvasWidth = containerWidth;
    var canvasHeight = containerHeight;
    el.delegateGraph.innerHTML = "";
    el.delegateGraph.style.height = canvasHeight + "px";

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "delegate-graph-links");
    svg.setAttribute("viewBox", "0 0 " + canvasWidth + " " + canvasHeight);
    svg.setAttribute("preserveAspectRatio", "none");

    function centerX(depth) {
      return xOffset + (hGap + depth * (nodeWidth + hGap) + nodeWidth / 2) * scale;
    }

    function drawEdge(fromId, toId) {
      var from = positions[fromId];
      var to = positions[toId];
      if (!from || !to) return;
      var scaledHalfNode = (nodeWidth / 2) * scale;
      var x1 = centerX(from.depth) + scaledHalfNode;
      var y1 = yOffset + (from.y + nodeHeight / 2) * scale;
      var x2 = centerX(to.depth) - scaledHalfNode;
      var y2 = yOffset + (to.y + nodeHeight / 2) * scale;
      var c1 = x1 + (x2 - x1) * 0.45;
      var c2 = x1 + (x2 - x1) * 0.7;
      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "M " + x1 + " " + y1 + " C " + c1 + " " + y1 + ", " + c2 + " " + y2 + ", " + x2 + " " + y2);
      path.setAttribute("class", "delegate-graph-link");
      svg.appendChild(path);
    }

    edges.forEach(function (edge) {
      drawEdge(edge.from, edge.to);
    });
    el.delegateGraph.appendChild(svg);

    function appendNode(nodeId, label, depth, y) {
      var node = document.createElement("div");
      node.className = "delegate-graph-node";
      node.textContent = label;
      node.style.width = nodeWidth * scale + "px";
      node.style.height = nodeHeight * scale + "px";
      node.style.left = xOffset + (hGap + depth * (nodeWidth + hGap)) * scale + "px";
      node.style.top = yOffset + y * scale + "px";
      node.style.fontSize = Math.max(8, 9 * scale) + "px";
      node.style.padding = "0 " + Math.max(3, 7 * scale) + "px";
      el.delegateGraph.appendChild(node);
    }

    Object.keys(membersById).forEach(function (id) {
      var m = membersById[id];
      appendNode(id, m.name || "Member", positions[id].depth, positions[id].y);
    });
  }

  function closeDropdown(name) {
    if (name === "invite" || !name) {
      if (el.inviteDropdown) el.inviteDropdown.hidden = true;
      if (el.toggleInviteBtn) {
        el.toggleInviteBtn.classList.remove("is-active");
        el.toggleInviteBtn.setAttribute("aria-expanded", "false");
      }
    }
    if (name === "mission" || !name) {
      if (el.missionDropdown) el.missionDropdown.hidden = true;
      if (el.toggleMissionBtn) {
        el.toggleMissionBtn.classList.remove("is-active");
        el.toggleMissionBtn.setAttribute("aria-expanded", "false");
      }
      showMissionView();
    }
    if (name === "constitution" || !name) {
      if (el.constitutionDropdown) el.constitutionDropdown.hidden = true;
      if (el.toggleConstitutionBtn) {
        el.toggleConstitutionBtn.classList.remove("is-active");
        el.toggleConstitutionBtn.setAttribute("aria-expanded", "false");
      }
    }
    if (name === "delegate" || !name) {
      if (el.delegateDropdown) el.delegateDropdown.hidden = true;
      if (el.toggleDelegateBtn) {
        el.toggleDelegateBtn.classList.remove("is-active");
        el.toggleDelegateBtn.setAttribute("aria-expanded", "false");
      }
    }
    if (!name || (name === openDropdown)) openDropdown = null;
  }

  function positionDropdownWithinViewport(dropdownEl) {
    if (!dropdownEl) return;

    // Mobile layout is already handled by CSS; avoid fighting that transform.
    if (window.innerWidth <= 600) {
      dropdownEl.style.left = "";
      return;
    }

    // Start from CSS default for each open so previous shifts do not accumulate.
    dropdownEl.style.left = "";

    var margin = 12;
    var rect = dropdownEl.getBoundingClientRect();
    var shift = 0;

    if (rect.right > window.innerWidth - margin) {
      shift -= rect.right - (window.innerWidth - margin);
    }

    if (rect.left + shift < margin) {
      shift += margin - (rect.left + shift);
    }

    if (shift !== 0) {
      dropdownEl.style.left = shift + "px";
    }
  }

  function openDropdownPanel(name) {
    if (openDropdown === name) {
      closeDropdown();
      return;
    }
    closeDropdown();
    openDropdown = name;

    if (name === "invite") {
      if (el.inviteDropdown) el.inviteDropdown.hidden = false;
      if (el.toggleInviteBtn) {
        el.toggleInviteBtn.classList.add("is-active");
        el.toggleInviteBtn.setAttribute("aria-expanded", "true");
      }
      renderSlots();
      if (el.inviteLink) el.inviteLink.value = getInviteUrl();
      if (el.inviteDropdown) {
        requestAnimationFrame(function () {
          positionDropdownWithinViewport(el.inviteDropdown);
        });
      }
    }

    if (name === "mission") {
      if (el.missionDropdown) el.missionDropdown.hidden = false;
      if (el.toggleMissionBtn) {
        el.toggleMissionBtn.classList.add("is-active");
        el.toggleMissionBtn.setAttribute("aria-expanded", "true");
      }
      renderMission();
      showMissionView();
      if (el.missionDropdown) {
        requestAnimationFrame(function () {
          positionDropdownWithinViewport(el.missionDropdown);
        });
      }
    }

    if (name === "constitution") {
      if (el.constitutionDropdown) el.constitutionDropdown.hidden = false;
      if (el.toggleConstitutionBtn) {
        el.toggleConstitutionBtn.classList.add("is-active");
        el.toggleConstitutionBtn.setAttribute("aria-expanded", "true");
      }
      renderConstitution();
      if (el.constitutionDropdown) {
        requestAnimationFrame(function () {
          positionDropdownWithinViewport(el.constitutionDropdown);
        });
      }
    }

    if (name === "delegate") {
      if (el.delegateDropdown) el.delegateDropdown.hidden = false;
      if (el.toggleDelegateBtn) {
        el.toggleDelegateBtn.classList.add("is-active");
        el.toggleDelegateBtn.setAttribute("aria-expanded", "true");
      }
      renderDelegate();
      renderTeamParticipationInfo();
      if (el.delegateDropdown) {
        requestAnimationFrame(function () {
          positionDropdownWithinViewport(el.delegateDropdown);
        });
      }
    }
  }

  function renderTeamParticipationInfo() {
    if (!el.teamParticipationSummary || !el.teamWorkloadGraph) return;
    if (!team) return;

    var members = team.members || [];
    var posts = team.posts || [];
    var delegates = team.delegates || {};

    var memberIndexById = {};
    members.forEach(function (m, i) {
      if (m && m.id) memberIndexById[m.id] = i;
    });

    var WINDOW_DAYS = 30;
    var cutoffMs = Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000;

    var postsByMemberId = {};
    var totalPostsInWindow = 0;

    posts.forEach(function (post) {
      if (!post || !post.authorId) return;
      if (!post.createdAt) return;
      var t = new Date(post.createdAt).getTime();
      if (isNaN(t) || t < cutoffMs) return;

      totalPostsInWindow++;
      postsByMemberId[post.authorId] = (postsByMemberId[post.authorId] || 0) + 1;
    });

    var activeMembersInWindow = 0;
    var mostActive = null;

    members.forEach(function (m) {
      if (!m || !m.id) return;
      var count = postsByMemberId[m.id] || 0;
      if (count > 0) activeMembersInWindow++;

      if (!mostActive || count > mostActive.count) {
        mostActive = { member: m, count: count };
      }
    });

    var delegationsSet = Object.keys(delegates).reduce(function (sum, delegatorId) {
      var targetId = delegates[delegatorId];
      if (!delegatorId || !targetId) return sum;
      if (delegatorId === targetId) return sum;
      return sum + 1;
    }, 0);

    var top5 = members
      .map(function (m) {
        return { member: m, count: (postsByMemberId[m.id] || 0) };
      })
      .sort(function (a, b) {
        if (b.count !== a.count) return b.count - a.count;
        var aName = (a.member && a.member.name) || "";
        var bName = (b.member && b.member.name) || "";
        return aName.toLowerCase().localeCompare(bName.toLowerCase());
      })
      .slice(0, 5);

    var topMostActiveName = mostActive && mostActive.count > 0 ? mostActive.member.name || "Member" : null;

    var topContributorCount = mostActive ? mostActive.count : 0;

    // Stats summary (few key participation indicators)
    el.teamParticipationSummary.innerHTML =
      '<div class="team-participation-summary-grid">' +
      '<div class="team-participation-stat"><strong>' +
      String(members.length) +
      '</strong><span>Members</span></div>' +
      '<div class="team-participation-stat"><strong>' +
      String(activeMembersInWindow) +
      '</strong><span>Active (' +
      WINDOW_DAYS +
      'd)</span></div>' +
      '<div class="team-participation-stat"><strong>' +
      String(totalPostsInWindow) +
      '</strong><span>Posts (' +
      WINDOW_DAYS +
      'd)</span></div>' +
      '<div class="team-participation-stat"><strong>' +
      String(delegationsSet) +
      '</strong><span>Delegations</span></div>' +
      "</div>" +
      '<p class="team-participation-top-member">' +
      (topMostActiveName
        ? "Most active: " +
          '<span class="team-participation-top-member-name">' +
          escapeHtml(topMostActiveName) +
          "</span> (" +
          escapeHtml(String(topContributorCount)) +
          " posts)"
        : "Most active: no recent posts in the last " + WINDOW_DAYS + " days.") +
      "</p>";

    // Workload graph (Top 5 most active members)
    var maxCount = top5.reduce(function (max, item) {
      return item && item.count > max ? item.count : max;
    }, 0);

    if (!maxCount) {
      el.teamWorkloadGraph.innerHTML =
        '<p class="team-workload-empty">No posts in the last ' +
        WINDOW_DAYS +
        ' days yet.</p>';
    } else {
      el.teamWorkloadGraph.innerHTML =
        '<div class="team-workload-rows" role="list" aria-label="Top contributors list">' +
        top5
          .map(function (item, idx) {
            var m = item.member || {};
            var name = m.name || "Member";
            var id = m.id || "";
            var emoji = m.emoji || initials(name);
            var color = m.color || colorForIndex(memberIndexById[id] || idx);
            var pct = Math.round((item.count / maxCount) * 100);

            return (
              '<div class="team-workload-row" role="listitem" aria-label="' +
              escapeAttr(name) +
              " — " +
              escapeAttr(String(item.count)) +
              " posts" +
              '">' +
              '<div class="team-workload-left">' +
              '<span class="delegate-member-avatar" aria-hidden="true" style="background:' +
              escapeAttr(color) +
              '">' +
              escapeHtml(emoji) +
              "</span>" +
              '<div class="team-workload-name">' +
              escapeHtml(name) +
              "</div>" +
              "</div>" +
              '<div class="team-workload-bar-track" aria-hidden="true">' +
              '<div class="team-workload-bar-fill" style="width:' +
              pct +
              '%; background:' +
              escapeAttr(color) +
              '"></div>' +
              "</div>" +
              '<div class="team-workload-count">' +
              escapeHtml(String(item.count)) +
              "</div>" +
              "</div>"
            );
          })
          .join("") +
        "</div>";
    }

    if (el.teamParticipationMoreLink) {
      var href = team.id ? "team-participation.html?id=" + encodeURIComponent(team.id) : "#";
      el.teamParticipationMoreLink.href = href;
      if (!team.id) el.teamParticipationMoreLink.setAttribute("aria-disabled", "true");
    }
  }

  function renderHeader() {
    var groupName =
      window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
        ? window.StarlingUserTeams.displayGroupName(team)
        : team.name || "Your Team";
    if (el.teamName) {
      el.teamName.textContent = groupName;
    }
    document.title = groupName + " — Starling";

    var filled = team.members.length;
    if (el.inviteSpots) {
      el.inviteSpots.textContent = filled + "/" + inviteSlotCap() + " SPOTS FILLED";
    }
    if (el.inviteMinText) {
      el.inviteMinText.textContent =
        MIN_MEMBERS + " members required to activate.";
    }
    if (el.inviteLink) {
      el.inviteLink.value = getInviteUrl();
    }
    if (el.teamFilesLink && window.StarlingFiles && window.StarlingFiles.filesPageUrl) {
      el.teamFilesLink.href = window.StarlingFiles.filesPageUrl(team);
    } else if (el.teamFilesLink && team.id) {
      el.teamFilesLink.href = "team-files.html?id=" + encodeURIComponent(team.id);
    }
    if (el.teamAccountLink && team.id) {
      el.teamAccountLink.href = "team-account.html?id=" + encodeURIComponent(team.id);
    }
    if (el.teamPublishLink && team.id) {
      el.teamPublishLink.href = "team-publish.html?id=" + encodeURIComponent(team.id);
    }
    if (el.composerAvatar && currentUser) {
      el.composerAvatar.textContent = currentUser.emoji || initials(currentUser.name);
      el.composerAvatar.style.background = currentUser.color || colorForIndex(0);
      if (window.StarlingCredibility) {
        window.StarlingCredibility.applyToAvatar(
          el.composerAvatar,
          memberCredibility(currentUser),
          "md"
        );
      }
    }
    if (el.invitePublic) {
      el.invitePublic.textContent = team.isPublic ? "Public listing active" : "Open to public";
      el.invitePublic.classList.toggle("is-public", !!team.isPublic);
    }
    if (el.announcementsBadge) {
      var count = 0;
      if (window.StarlingUserTeams && window.StarlingUserTeams.getPendingAnnouncementCount) {
        count = window.StarlingUserTeams.getPendingAnnouncementCount(team);
      } else {
        count = (team.announcements && team.announcements.length) || 0;
      }
      if (count > 0) {
        el.announcementsBadge.hidden = false;
        el.announcementsBadge.textContent = String(count);
      } else {
        el.announcementsBadge.hidden = true;
      }
    }
  }

  function syncTeamBidAnnouncements() {
    if (!team || !team.id || !window.StarlingHire || !window.StarlingHire.syncBidOffersToTeamAnnouncements) {
      return false;
    }
    var changed = window.StarlingHire.syncBidOffersToTeamAnnouncements(team.id);
    if (changed) refreshTeamFromStore();
    return changed;
  }

  function renderSlots() {
    if (!el.inviteSlots) return;
    el.inviteSlots.innerHTML = "";

    team.members.forEach(function (member, i) {
      var li = document.createElement("li");
      li.className = "invite-slot invite-slot--filled";
      li.style.background = member.color || colorForIndex(i);
      li.title = member.name + " — " + rankLabel(member.rank);
      li.setAttribute(
        "aria-label",
        member.name + ", " + rankLabel(member.rank)
      );
      li.textContent = member.emoji || initials(member.name);
      li.setAttribute("data-profile-trigger", "true");
      li.setAttribute("data-member-id", member.id || "");
      li.setAttribute("data-member-name", member.name || "Member");
      li.setAttribute("data-member-rank", rankLabel(member.rank));
      li.setAttribute(
        "data-member-emoji",
        member.emoji || initials(member.name)
      );
      li.setAttribute(
        "data-member-color",
        member.color || colorForIndex(i)
      );
      var joinedValue = member.joinedAt || team.joinedAt || null;
      li.setAttribute("data-member-joined", joinedValue || "");
      li.setAttribute(
        "data-member-joined-label",
        formatMemberJoinedDate(joinedValue)
      );
      if (member.id) {
        li.setAttribute(
          "data-profile-href",
          profileUrlForMember(member)
        );
      }
      if (window.StarlingCredibility && window.StarlingCredibility.attachStars) {
        window.StarlingCredibility.attachStars(
          li,
          memberCredibility(member),
          "invite"
        );
      }
      el.inviteSlots.appendChild(li);
    });

    var slotCap = inviteSlotCap();
    var emptyCount = Math.max(0, slotCap - team.members.length);
    for (var j = 0; j < emptyCount; j++) {
      var empty = document.createElement("li");
      if (j === 0 && team.members.length < slotCap) {
        empty.className = "invite-slot invite-slot--add";
        empty.setAttribute("role", "button");
        empty.setAttribute("tabindex", "0");
        empty.setAttribute("aria-label", "Invite a member");
        empty.textContent = "+";
        empty.addEventListener("click", openEmailInvite);
        empty.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openEmailInvite();
          }
        });
      } else {
        empty.className = "invite-slot invite-slot--empty";
        empty.setAttribute("aria-label", "Empty slot");
      }
      el.inviteSlots.appendChild(empty);
    }
    bindProfilePreviewTriggers();
  }

  function messageToPostId(messageId) {
    if (!messageId) return "p-" + Date.now();
    var id = String(messageId);
    if (id.indexOf("m-") === 0) return "p-" + id.slice(2);
    if (id.indexOf("p-") === 0) return id;
    return "p-from-" + id;
  }

  function messageToPost(message) {
    return {
      id: messageToPostId(message.id),
      authorId: message.authorId,
      text: message.text || "",
      createdAt: message.createdAt || new Date().toISOString(),
    };
  }

  function migrateMessagesToFeed() {
    if (!team) return false;

    if (!team.messages || !team.messages.length) {
      team.messages = [];
      return false;
    }

    if (!team.posts) team.posts = [];
    var postIds = {};
    team.posts.forEach(function (post) {
      if (post && post.id) postIds[post.id] = true;
    });

    var sorted = team.messages.slice().sort(function (a, b) {
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    var added = false;
    sorted.forEach(function (msg) {
      if (!msg || !msg.text) return;
      var post = messageToPost(msg);
      if (!postIds[post.id]) {
        team.posts.unshift(post);
        postIds[post.id] = true;
        added = true;
      }
    });

    team.messages = [];
    return added;
  }

  function refreshTeamFromStore() {
    if (!team || !team.id || !window.StarlingUserTeams) return;
    var teams = window.StarlingUserTeams.getTeams
      ? window.StarlingUserTeams.getTeams()
      : [];
    var fresh = teams.find(function (t) {
      return t && t.id === team.id;
    });
    if (fresh) team = fresh;
  }

  function isUserCreatedTeam() {
    return !!(
      team &&
      ((window.StarlingUserTeams && window.StarlingUserTeams.isUserCreatedTeam
        ? window.StarlingUserTeams.isUserCreatedTeam(team)
        : team.source === "created"))
    );
  }

  function seedDemoFeed() {
    if (!team || !window.StarlingUserTeams || isUserCreatedTeam()) return;

    refreshTeamFromStore();

    if (
      window.StarlingUserTeams.seedTeamRoster &&
      window.StarlingUserTeams.seedTeamRoster(team, window.StarlingUserTeams.getTeams())
    ) {
      normalizeMembers();
      saveTeam();
    }

    refreshTeamFromStore();
  }

  var FAMILY_FEED_VERSION = 1;
  var FAMILY_ROSTER_VERSION = 1;
  var FAMILY_REMOVED_AUTHOR_IDS = {
    "u-fam-sam": true,
  };
  var FAMILY_HOUSEHOLD_MEMBERS = [
    {
      id: "u-fam-jordan",
      name: "Jordan",
      emoji: "🌿",
      rank: "representative",
      color: "#2563eb",
      credibility: { tier: "blue", stars: 4 },
    },
    {
      id: "u-fam-maya",
      name: "Maya",
      emoji: "🌟",
      rank: "voter",
      color: "#db2777",
      credibility: { tier: "green", stars: 3 },
    },
    {
      id: "u-fam-leo",
      name: "Leo",
      emoji: "🦊",
      rank: "voter",
      color: "#d97706",
      credibility: { tier: "yellow", stars: 2 },
    },
    {
      id: "u-fam-priya",
      name: "Priya",
      emoji: "💛",
      rank: "community-representative",
      color: "#059669",
      credibility: { tier: "purple", stars: 5 },
    },
  ];
  var FAMILY_FEED_POSTS = [
    {
      id: "p-fam-vacation-2027",
      authorId: "u-self",
      hoursAgo: 3,
      text:
        "Family vote: where should we go on vacation in 2027? I want a real consensus — not just whoever books first. Options so far are a beach week, a national-park road trip, or visiting cousins. Reply with your top choice, dates that work, and a budget you can live with.",
    },
    {
      id: "p-fam-vacation-school",
      authorId: "u-fam-jordan",
      hoursAgo: 5,
      text:
        "Before we pick the 2027 trip, can we check the school calendar? Spring break vs the first two weeks of August changes everything for Maya and Leo. Let’s agree on a window this weekend.",
    },
    {
      id: "p-fam-vacation-budget",
      authorId: "u-fam-maya",
      hoursAgo: 8,
      text:
        "If we’re deciding 2027 vacation as a family, I vote somewhere with hiking AND a pool. Also: are we splitting activities so nobody is stuck doing only what the adults want?",
    },
    {
      id: "p-fam-fridge",
      authorId: "u-fam-priya",
      hoursAgo: 14,
      text:
        "Consensus needed on the refrigerator: repair the one we have, or replace it this month? It’s been making that noise for weeks and I’m not putting another grocery run at risk.",
    },
    {
      id: "p-fam-neighbor",
      authorId: "u-self",
      hoursAgo: 20,
      text:
        "Do we want to hire a lawyer about the neighbor’s fence, or try one more written request first? I don’t want this turning into a fight, but I also don’t want to keep delaying. Family vote?",
    },
    {
      id: "p-fam-solar",
      authorId: "u-fam-jordan",
      hoursAgo: 28,
      text:
        "Solar panel quotes came in. Are we agreeing to install this year, wait until 2027, or skip it? This is a household money decision — we should all be okay with the monthly number before anyone signs.",
    },
    {
      id: "p-fam-thanksgiving",
      authorId: "u-fam-jordan",
      hoursAgo: 36,
      text:
        "Thanksgiving: host here, or travel to Priya’s? If we host, we need a caterer so nobody spends two days in the kitchen. Let’s decide as a family by Friday.",
    },
    {
      id: "p-fam-dog",
      authorId: "u-fam-leo",
      hoursAgo: 44,
      text:
        "Can we please vote on getting a dog? I will walk it. Maya said maybe. We should decide together instead of saying “we’ll see” for another year.",
    },
    {
      id: "p-fam-afterschool",
      authorId: "u-fam-maya",
      hoursAgo: 52,
      text:
        "After-school next term: soccer, tutoring, or both? If both, who is doing pickup? This needs a family yes/no, not a last-minute scramble in the group chat.",
    },
    {
      id: "p-fam-grandma",
      authorId: "u-fam-priya",
      hoursAgo: 60,
      text:
        "I’ve been thinking about moving in for the winter. I don’t want to assume — can the household take a proper vote on space, privacy, and how we share the kitchen?",
    },
    {
      id: "p-fam-second-car",
      authorId: "u-fam-jordan",
      hoursAgo: 70,
      text:
        "Should we sell the second car and use rides + one vehicle, or keep both until Maya is driving? Insurance and parking are adding up. Let’s put it on the family agenda.",
    },
    {
      id: "p-fam-screentime",
      authorId: "u-self",
      hoursAgo: 82,
      text:
        "Screen-time rules for weeknights: phones parked at 9, or trust people to self-manage? I want a rule we all agree to, including the adults.",
    },
    {
      id: "p-fam-camp",
      authorId: "u-fam-jordan",
      hoursAgo: 94,
      text:
        "Summer: week of camp for Leo, or a staycation with day trips? Spots fill up. We should choose together so nobody feels surprised by the plan.",
    },
    {
      id: "p-fam-holidays",
      authorId: "u-fam-leo",
      hoursAgo: 110,
      text:
        "Holiday gift budget: one bigger thing each, or lots of small stuff? Also can we agree no surprises that need a new outlet in my room.",
    },
  ];

  function isFamilyHouseholdTeam() {
    return !!(
      team &&
      window.StarlingPriorities &&
      window.StarlingPriorities.isFamilyTeam &&
      window.StarlingPriorities.isFamilyTeam(team)
    );
  }

  function familySelfId() {
    return (currentUser && currentUser.id) || "u-self";
  }

  function isSeededFamilyMemberId(id) {
    return !!(id && String(id).indexOf("u-fam-") === 0);
  }

  function buildFamilyHouseholdMember(person, joinedAt) {
    return {
      id: person.id,
      name: person.name,
      emoji: person.emoji,
      role: "member",
      rank: person.rank,
      color: person.color,
      credibility: person.credibility,
      joinedAt: joinedAt,
    };
  }

  function familyRosterMatches() {
    if (!team || team.familyRosterVersion !== FAMILY_ROSTER_VERSION) return false;
    var intendedSeedIds = {};
    FAMILY_HOUSEHOLD_MEMBERS.forEach(function (person) {
      intendedSeedIds[person.id] = true;
    });
    var seeded = (team.members || []).filter(function (member) {
      return member && isSeededFamilyMemberId(member.id);
    });
    if (seeded.length !== FAMILY_HOUSEHOLD_MEMBERS.length) return false;
    return seeded.every(function (member) {
      return !!intendedSeedIds[member.id];
    });
  }

  function seedFamilyHouseholdRoster() {
    if (!team || !isFamilyHouseholdTeam()) return false;
    if (familyRosterMatches()) return false;

    if (!team.members) team.members = [];
    var selfId = familySelfId();
    var intendedIds = {};
    intendedIds[selfId] = true;
    intendedIds["u-self"] = true;
    FAMILY_HOUSEHOLD_MEMBERS.forEach(function (person) {
      intendedIds[person.id] = true;
    });

    var hasOutsideMembers = team.members.some(function (member) {
      return (
        member &&
        member.id &&
        !intendedIds[member.id] &&
        !isSeededFamilyMemberId(member.id)
      );
    });

    var existingById = {};
    team.members.forEach(function (member) {
      if (member && member.id && !existingById[member.id]) {
        existingById[member.id] = member;
      }
    });

    var nextMembers = [];
    var seen = {};
    function keepMember(member) {
      if (!member || !member.id || seen[member.id]) return;
      nextMembers.push(member);
      seen[member.id] = true;
    }

    keepMember(
      existingById[selfId] || existingById["u-self"] || currentUser
    );

    var joinedAt = team.joinedAt || new Date().toISOString();
    FAMILY_HOUSEHOLD_MEMBERS.forEach(function (person) {
      keepMember(
        existingById[person.id] || buildFamilyHouseholdMember(person, joinedAt)
      );
    });

    if (hasOutsideMembers) {
      team.members.forEach(function (member) {
        if (!member || !member.id || seen[member.id]) return;
        if (isSeededFamilyMemberId(member.id) && !intendedIds[member.id]) return;
        keepMember(member);
      });
    }

    team.members = nextMembers;
    team.memberCount = team.members.length;
    normalizeMembers();

    var fallbackAuthor = FAMILY_HOUSEHOLD_MEMBERS[0]
      ? FAMILY_HOUSEHOLD_MEMBERS[0].id
      : selfId;
    (team.posts || []).forEach(function (post) {
      if (post && FAMILY_REMOVED_AUTHOR_IDS[post.authorId]) {
        post.authorId = fallbackAuthor;
      }
    });

    team.familyRosterVersion = FAMILY_ROSTER_VERSION;
    return true;
  }

  function seedFamilyHouseholdFeed() {
    if (!team || !isFamilyHouseholdTeam()) return false;
    if (team.familyFeedVersion === FAMILY_FEED_VERSION) return false;

    var existing = team.posts || [];
    var hasOwnPosts = existing.some(function (post) {
      return (
        post &&
        post.id &&
        String(post.id).indexOf("p-fam-") !== 0 &&
        post.id !== "p-welcome"
      );
    });
    if (hasOwnPosts) {
      team.familyFeedVersion = FAMILY_FEED_VERSION;
      return false;
    }

    var memberIds = {};
    (team.members || []).forEach(function (member) {
      if (member && member.id) memberIds[member.id] = true;
    });

    var now = Date.now();
    var selfId = familySelfId();
    team.posts = FAMILY_FEED_POSTS.map(function (item) {
      var authorId = item.authorId === "u-self" ? selfId : item.authorId;
      return {
        id: item.id,
        authorId: memberIds[authorId] ? authorId : selfId,
        text: item.text,
        createdAt: new Date(now - item.hoursAgo * 60 * 60 * 1000).toISOString(),
      };
    });
    team.familyFeedVersion = FAMILY_FEED_VERSION;
    return true;
  }

  var BAKERY_DEMO_SEEDED_COMPLETED_COUNT = 6;
  // After the current focus item, keep this many additional incomplete items unlocked.
  var BAKERY_DEMO_ACCESSIBLE_FOLLOWING_COUNT = 1;

  function useBakeryDemoPreview() {
    return (
      window.StarlingPriorities &&
      window.StarlingPriorities.isBakeryTeam(team) &&
      !isUserCreatedTeam()
    );
  }

  function isPriorityCompletedForPreview(item, index) {
    if (!item) return false;
    if (item.completed) return true;
    return useBakeryDemoPreview() && index < BAKERY_DEMO_SEEDED_COMPLETED_COUNT;
  }

  function findFirstIncompletePriorityIndex(items, maxIndex) {
    var limit =
      typeof maxIndex === "number" ? Math.min(maxIndex, items.length - 1) : items.length - 1;
    for (var i = 0; i <= limit; i++) {
      if (!isPriorityCompletedForPreview(items[i], i)) return i;
    }
    return -1;
  }

  function getPriorityPreviewState(item, index, items) {
    if (useBakeryDemoPreview()) {
      var isCompleted = isPriorityCompletedForPreview(item, index);
      var focusedIndex = findFirstIncompletePriorityIndex(items);
      var lastSelectableIndex =
        focusedIndex >= 0
          ? focusedIndex + BAKERY_DEMO_ACCESSIBLE_FOLLOWING_COUNT
          : -1;
      var isFocused = index === focusedIndex && !isCompleted;
      var isUpcoming =
        focusedIndex >= 0 &&
        index > focusedIndex &&
        index <= lastSelectableIndex &&
        !isCompleted;
      var isLocked = focusedIndex >= 0 && index > lastSelectableIndex;
      return {
        isFocused: isFocused,
        isCompleted: isCompleted,
        isUpcoming: isUpcoming,
        isLocked: isLocked,
        isShaded: !isCompleted && !isFocused && !isUpcoming,
      };
    }

    var focusedIndex = findFirstIncompletePriorityIndex(items);
    var isCompleted = !!item.completed;
    var isFocused = index === focusedIndex && !isCompleted;
    return {
      isFocused: isFocused,
      isCompleted: isCompleted,
      isUpcoming: false,
      isLocked: false,
      isShaded: !isCompleted && !isFocused,
    };
  }

  var prioritiesPreviewScroll = {
    userActive: false,
    programmatic: false,
    idleTimer: null,
    bound: false,
    idleMs: 1200,
  };

  function centerActivePriorityInPreview(behavior) {
    var list = el.prioritiesPreviewList;
    if (!list) return;
    var active = list.querySelector(".priorities-preview-item--active");
    if (!active) return;

    var listHeight = list.clientHeight;
    if (listHeight <= 0) return;

    var targetScroll =
      active.offsetTop - listHeight / 2 + active.offsetHeight / 2;
    var maxScroll = list.scrollHeight - listHeight;
    if (maxScroll <= 0) {
      list.scrollTop = 0;
      return;
    }
    targetScroll = Math.max(0, Math.min(targetScroll, maxScroll));

    prioritiesPreviewScroll.programmatic = true;
    list.scrollTo({ top: targetScroll, behavior: behavior || "auto" });
    window.setTimeout(
      function () {
        prioritiesPreviewScroll.programmatic = false;
      },
      behavior === "smooth" ? 450 : 0
    );
  }

  function scheduleCenterActivePriorityPreview(behavior) {
    if (prioritiesPreviewScroll.userActive) return;
    requestAnimationFrame(function () {
      centerActivePriorityInPreview(behavior);
    });
  }

  function bindPrioritiesPreviewScroll() {
    var list = el.prioritiesPreviewList;
    if (!list || prioritiesPreviewScroll.bound) return;
    prioritiesPreviewScroll.bound = true;

    function noteUserScroll() {
      if (prioritiesPreviewScroll.programmatic) return;
      prioritiesPreviewScroll.userActive = true;
      window.clearTimeout(prioritiesPreviewScroll.idleTimer);
      prioritiesPreviewScroll.idleTimer = window.setTimeout(function () {
        prioritiesPreviewScroll.userActive = false;
        scheduleCenterActivePriorityPreview("smooth");
      }, prioritiesPreviewScroll.idleMs);
    }

    list.addEventListener("scroll", noteUserScroll, { passive: true });
    list.addEventListener("wheel", noteUserScroll, { passive: true });
    list.addEventListener("touchstart", noteUserScroll, { passive: true });
    list.addEventListener("keydown", noteUserScroll);

    if (window.ResizeObserver) {
      var resizeObserver = new ResizeObserver(function () {
        scheduleCenterActivePriorityPreview("auto");
      });
      resizeObserver.observe(list);
    }

    window.addEventListener("resize", function () {
      scheduleCenterActivePriorityPreview("auto");
    });
  }

  function renderPrioritiesPreview() {
    if (!el.prioritiesPreviewList || !window.StarlingPriorities) return;
    var beforeIds = (team.priorities || [])
      .map(function (item) {
        return item && item.id;
      })
      .join(",");
    var items = window.StarlingPriorities.ensurePriorities(team);
    var afterIds = (team.priorities || [])
      .map(function (item) {
        return item && item.id;
      })
      .join(",");
    if (beforeIds !== afterIds) saveTeam();
    var pageUrl = window.StarlingPriorities.prioritiesPageUrl(team);
    el.prioritiesPreviewList.innerHTML = "";

    if (!items.length) {
      var empty = document.createElement("li");
      empty.className = "priorities-preview-item priorities-preview-item--empty";
      empty.innerHTML =
        '<p class="priorities-preview-empty">No priorities yet. <a href="' +
        escapeAttr(pageUrl) +
        '">Add the first one</a>.</p>';
      el.prioritiesPreviewList.appendChild(empty);
      if (el.prioritiesShowMore) el.prioritiesShowMore.href = pageUrl;
      if (el.prioritiesHeadingLink) el.prioritiesHeadingLink.href = pageUrl;
      return;
    }

    items.forEach(function (item, index) {
      var previewState = getPriorityPreviewState(item, index, items);
      var isFocused = previewState.isFocused;
      var isCompleted = previewState.isCompleted;
      var isLocked = previewState.isLocked;
      var isShaded = previewState.isShaded;
      var li = document.createElement("li");
      li.className = "priorities-preview-item";
      if (isFocused) {
        li.className += " priorities-preview-item--active";
      } else if (isCompleted) {
        li.className += " priorities-preview-item--completed";
      } else if (isShaded) {
        li.className += " priorities-preview-item--inactive";
      }
      if (isLocked) {
        li.className += " priorities-preview-item--locked";
      }

      var row;
      if (isLocked) {
        row = document.createElement("div");
        row.className = "priorities-preview-link priorities-preview-link--locked";
        row.setAttribute("aria-disabled", "true");
        row.setAttribute(
          "aria-label",
          "Priority " + (index + 1) + " (not yet available): " + item.title
        );
      } else {
        row = document.createElement("a");
        row.className = "priorities-preview-link";
        row.href = window.StarlingPriorities.whiteboardPageUrl(team, item.id);
        if (isFocused) {
          row.setAttribute("aria-label", "Priority " + (index + 1) + ": " + item.title);
        } else if (isCompleted) {
          row.setAttribute(
            "aria-label",
            "Priority " + (index + 1) + " (completed): " + item.title
          );
        } else if (isShaded) {
          row.setAttribute(
            "aria-label",
            "Priority " + (index + 1) + " (not in focus): " + item.title
          );
        } else {
          row.setAttribute("aria-label", "Priority " + (index + 1) + ": " + item.title);
        }
      }

      if (isCompleted) {
        var check = document.createElement("span");
        check.className = "priorities-preview-check";
        check.setAttribute("aria-hidden", "true");
        check.innerHTML =
          '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">' +
          '<circle cx="9" cy="9" r="8" fill="#dcfce7" stroke="#16a34a" stroke-width="1.25"/>' +
          '<path d="M5.5 9.25 7.75 11.5 12.5 6.75" stroke="#16a34a" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          "</svg>";
        row.appendChild(check);
      }

      var num = document.createElement("span");
      num.className = "priorities-preview-num";
      num.textContent = String(index + 1) + ".";

      var title = document.createElement("span");
      title.className = "priorities-preview-title";
      title.textContent = item.title;

      row.appendChild(num);
      row.appendChild(title);
      li.appendChild(row);
      el.prioritiesPreviewList.appendChild(li);
    });

    if (el.prioritiesShowMore) {
      el.prioritiesShowMore.href = pageUrl;
    }
    if (el.prioritiesHeadingLink) {
      el.prioritiesHeadingLink.href = pageUrl;
    }

    bindPrioritiesPreviewScroll();
    scheduleCenterActivePriorityPreview("auto");

    saveTeam();
  }

  function renderFeed() {
    if (!el.feedList) return;
    el.feedList.innerHTML = "";
    var posts = team.posts || [];

    if (el.feedEmpty) {
      el.feedEmpty.classList.toggle("is-hidden", posts.length > 0);
    }

    posts.forEach(function (post) {
      var li = document.createElement("li");
      li.className = "feed-post";

      var author = findMember(post.authorId) || { name: "Member", color: "#000000", emoji: "?" };

      var header = document.createElement("div");
      header.className = "feed-post-header";
      var authorName = author.name || "Member";
      var authorProfileUrl = profileUrlForMember(author);
      var joinedValue = author.joinedAt || team.joinedAt || null;
      var joinedLabel = formatMemberJoinedDate(joinedValue);
      header.innerHTML =
        '<a class="feed-post-profile-link feed-post-profile-link--avatar" href="' +
        escapeAttr(authorProfileUrl) +
        '" aria-label="Open ' +
        escapeAttr(authorName) +
        ' profile" data-profile-trigger="true" data-member-id="' +
        escapeAttr(author.id || "") +
        '" data-member-name="' +
        escapeAttr(authorName) +
        '" data-member-rank="' +
        escapeAttr(rankLabel(author.rank)) +
        '" data-member-emoji="' +
        escapeAttr(author.emoji || initials(author.name)) +
        '" data-member-color="' +
        escapeAttr(author.color || colorForIndex(0)) +
        '" data-member-joined="' +
        escapeAttr(joinedValue || "") +
        '" data-member-joined-label="' +
        escapeAttr(joinedLabel) +
        '">' +
        (window.StarlingCredibility
          ? window.StarlingCredibility.buildAvatarHtml({
              className: "feed-post-avatar",
              background: author.color || colorForIndex(0),
              emoji: author.emoji || initials(author.name),
              credibility: memberCredibility(author),
              size: "md",
            })
          : '<span class="feed-post-avatar" style="background:' +
            escapeAttr(author.color) +
            '">' +
            escapeHtml(author.emoji || initials(author.name)) +
            "</span>") +
        "</a>" +
        '<div class="feed-post-meta">' +
        '<p class="feed-post-author"><a class="feed-post-profile-link feed-post-profile-link--name" href="' +
        escapeAttr(authorProfileUrl) +
        '" data-profile-trigger="true" data-member-id="' +
        escapeAttr(author.id || "") +
        '" data-member-name="' +
        escapeAttr(authorName) +
        '" data-member-rank="' +
        escapeAttr(rankLabel(author.rank)) +
        '" data-member-emoji="' +
        escapeAttr(author.emoji || initials(author.name)) +
        '" data-member-color="' +
        escapeAttr(author.color || colorForIndex(0)) +
        '" data-member-joined="' +
        escapeAttr(joinedValue || "") +
        '" data-member-joined-label="' +
        escapeAttr(joinedLabel) +
        '">' +
        escapeHtml(authorName) +
        "</a>" +
        '<span class="feed-post-rank">' +
        escapeHtml(rankLabel(author.rank)) +
        "</span></p>" +
        '<p class="feed-post-time">' +
        escapeHtml(formatTime(post.createdAt)) +
        "</p></div>";

      var body = document.createElement("p");
      body.className = "feed-post-body";
      if (post.text) body.textContent = post.text;

      li.appendChild(header);
      if (post.text) li.appendChild(body);

      if (post.mediaUrl && post.mediaType) {
        var mediaWrap = document.createElement("div");
        mediaWrap.className = "feed-post-media";
        if (post.mediaType === "video") {
          var vid = document.createElement("video");
          vid.src = post.mediaUrl;
          vid.controls = true;
          mediaWrap.appendChild(vid);
        } else {
          var img = document.createElement("img");
          img.src = post.mediaUrl;
          img.alt = "Post attachment";
          mediaWrap.appendChild(img);
        }
        li.appendChild(mediaWrap);
      }

      var actions = document.createElement("div");
      actions.className = "feed-post-actions";
      actions.innerHTML =
        '<button type="button" class="feed-post-action" data-action="like">Like</button>' +
        '<button type="button" class="feed-post-action" data-action="reply">Reply</button>';
      li.appendChild(actions);

      el.feedList.appendChild(li);
    });
    bindProfilePreviewTriggers();
  }

  function ensureProfilePreviewElement() {
    if (profilePreviewEl) return profilePreviewEl;
    profilePreviewEl = document.createElement("aside");
    profilePreviewEl.className = "profile-hover-card";
    profilePreviewEl.setAttribute("role", "dialog");
    profilePreviewEl.hidden = true;
    document.body.appendChild(profilePreviewEl);
    if (window.StarlingProfileBadges) {
      window.StarlingProfileBadges.bindTooltips(profilePreviewEl);
    }
    profilePreviewEl.addEventListener("mouseenter", function () {
      clearTimeout(profilePreviewHideTimer);
    });
    profilePreviewEl.addEventListener("mouseleave", scheduleHideProfilePreview);
    profilePreviewEl.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-direct-message]");
      if (!trigger) return;
      event.preventDefault();
      startDirectMessageFromPreview(
        trigger.getAttribute("data-member-id"),
        trigger.getAttribute("data-member-name")
      );
    });
    return profilePreviewEl;
  }

  function scheduleHideProfilePreview() {
    clearTimeout(profilePreviewHideTimer);
    profilePreviewHideTimer = setTimeout(function () {
      if (profilePreviewEl) profilePreviewEl.hidden = true;
      if (window.StarlingProfileBadges) window.StarlingProfileBadges.hideTooltip();
    }, 120);
  }

  function profileBadgeSectionsHtml(member) {
    if (!window.StarlingProfileBadges) return "";
    return window.StarlingProfileBadges.sectionsHtml(member);
  }

  function positionProfilePreview(card, trigger) {
    var margin = 12;
    var gap = 10;
    var rect = trigger.getBoundingClientRect();
    var cardRect = card.getBoundingClientRect();
    var left = Math.min(
      Math.max(margin, rect.left),
      Math.max(margin, window.innerWidth - cardRect.width - margin)
    );
    var top = rect.bottom + gap;
    if (top + cardRect.height > window.innerHeight - margin) {
      var above = rect.top - cardRect.height - gap;
      top =
        above >= margin
          ? above
          : Math.max(margin, window.innerHeight - cardRect.height - margin);
    }
    card.style.left = left + window.scrollX + "px";
    card.style.top = top + window.scrollY + "px";
  }

  function showProfilePreview(trigger) {
    if (!trigger) return;
    var card = ensureProfilePreviewElement();
    clearTimeout(profilePreviewHideTimer);
    var name = trigger.getAttribute("data-member-name") || "Member";
    var rank = trigger.getAttribute("data-member-rank") || "Voter";
    var emoji = trigger.getAttribute("data-member-emoji") || "?";
    var color = trigger.getAttribute("data-member-color") || colorForIndex(0);
    var joinedLabel = trigger.getAttribute("data-member-joined-label") || "Unknown";
    var profileUrl = trigger.getAttribute("href") || "profile.html";
    var memberId = trigger.getAttribute("data-member-id") || "";

    card.innerHTML =
      '<div class="profile-hover-card-cover" style="background:' +
      escapeAttr(color) +
      '"></div>' +
      '<div class="profile-hover-card-head">' +
      '<span class="profile-hover-card-avatar" style="background:' +
      escapeAttr(color) +
      '">' +
      escapeHtml(emoji) +
      "</span>" +
      '<div class="profile-hover-card-meta">' +
      '<a class="profile-hover-card-name" href="' +
      escapeAttr(profileUrl) +
      '">' +
      escapeHtml(name) +
      "</a>" +
      '<p class="profile-hover-card-rank">' +
      escapeHtml(rank) +
      '<span class="profile-hover-card-joined"> · Joined ' +
      escapeHtml(joinedLabel) +
      "</span></p>" +
      "</div></div>" +
      profileBadgeSectionsHtml({ id: memberId, name: name, rank: rank }) +
      '<div class="profile-hover-card-actions">' +
      '<a class="profile-hover-card-btn profile-hover-card-btn--primary" href="' +
      escapeAttr(profileUrl) +
      '">View profile</a>' +
      '<a class="profile-hover-card-btn profile-hover-card-btn--ghost" href="#" data-direct-message="1" data-member-id="' +
      escapeAttr(memberId) +
      '" data-member-name="' +
      escapeAttr(name) +
      '">Message</a>' +
      "</div>";

    card.hidden = false;
    positionProfilePreview(card, trigger);
  }

  function startDirectMessageFromPreview(memberId, memberName) {
    var name = memberName || "Member";
    if (!el.composerInput) return;
    var prefix = "@" + name + " ";
    var current = el.composerInput.value || "";
    if (current.indexOf(prefix) !== 0) {
      el.composerInput.value = prefix + current;
    }
    el.composerInput.focus();
    updateComposerState();
    scheduleHideProfilePreview();
    if (memberId && window.StarlingUserTeams && window.StarlingUserTeams.setActiveTeam && team) {
      window.StarlingUserTeams.setActiveTeam(team);
    }
  }

  function bindProfilePreviewTriggers() {
    document.querySelectorAll("[data-profile-trigger]").forEach(function (trigger) {
      if (trigger.getAttribute("data-profile-preview-bound") === "1") return;
      trigger.setAttribute("data-profile-preview-bound", "1");
      trigger.addEventListener("mouseenter", function () {
        if (trigger.classList.contains("invite-slot")) return;
        showProfilePreview(trigger);
      });
      trigger.addEventListener("mouseleave", scheduleHideProfilePreview);
      trigger.addEventListener("focus", function () {
        if (trigger.classList.contains("invite-slot")) return;
        showProfilePreview(trigger);
      });
      trigger.addEventListener("blur", scheduleHideProfilePreview);
      trigger.addEventListener("contextmenu", function (event) {
        event.preventDefault();
        event.stopPropagation();
        showDelegationMenu(trigger, event.clientX, event.clientY);
      });
    });
  }

  function ensureDelegationMenuElement() {
    if (delegationMenuEl) return delegationMenuEl;
    delegationMenuEl = document.createElement("div");
    delegationMenuEl.className = "delegation-context-menu";
    delegationMenuEl.setAttribute("role", "menu");
    delegationMenuEl.hidden = true;
    document.body.appendChild(delegationMenuEl);

    delegationMenuEl.addEventListener("click", function (event) {
      event.stopPropagation();
      var label = event.target.closest("[data-delegation-context]");
      if (!label || !delegationMenuMemberId) return;
      var checkbox = label.querySelector('input[type="checkbox"]');
      if (!checkbox || event.target === checkbox) {
        // checkbox change handled below via change event
      }
    });

    delegationMenuEl.addEventListener("change", function (event) {
      var input = event.target;
      if (!input || input.type !== "checkbox") return;
      var context = input.getAttribute("data-delegation-context");
      if (!context || !delegationMenuMemberId) return;
      if (
        !window.StarlingUserTeams ||
        !window.StarlingUserTeams.setMyDelegateForContext
      ) {
        return;
      }
      var current =
        window.StarlingUserTeams.getMyDelegateForContext(team, context) || null;
      var nextDelegate = null;
      if (input.checked) {
        nextDelegate = delegationMenuMemberId;
      } else if (current === delegationMenuMemberId) {
        nextDelegate = null;
      } else {
        input.checked = current === delegationMenuMemberId;
        return;
      }
      var ok = window.StarlingUserTeams.setMyDelegateForContext(
        team,
        context,
        nextDelegate
      );
      if (!ok) {
        input.checked = !input.checked;
        return;
      }
      refreshTeamFromStore();
      var saved =
        window.StarlingUserTeams.getMyDelegateForContext(team, context) || null;
      input.checked = saved === delegationMenuMemberId;
      if (typeof renderDelegate === "function") renderDelegate();
      renderSlots();
      renderFeed();
    });

    return delegationMenuEl;
  }

  function hideDelegationMenu() {
    if (delegationMenuEl) delegationMenuEl.hidden = true;
    delegationMenuMemberId = null;
  }

  function showDelegationMenu(trigger, clientX, clientY) {
    if (!trigger || !team) return;
    refreshTeamFromStore();
    var memberId = trigger.getAttribute("data-member-id") || "";
    var memberName = trigger.getAttribute("data-member-name") || "Member";
    var selfId =
      (window.StarlingUserTeams && window.StarlingUserTeams.CURRENT_USER_ID) ||
      "u-self";
    if (!memberId || memberId === selfId) return;
    if (
      !window.StarlingUserTeams ||
      !window.StarlingUserTeams.DELEGATION_CONTEXTS
    ) {
      return;
    }

    scheduleHideProfilePreview();
    if (profilePreviewEl) profilePreviewEl.hidden = true;

    var menu = ensureDelegationMenuElement();
    delegationMenuMemberId = memberId;
    var contexts = window.StarlingUserTeams.DELEGATION_CONTEXTS;
    var rows = contexts
      .map(function (ctx) {
        var current =
          window.StarlingUserTeams.getMyDelegateForContext(team, ctx.id) ||
          null;
        var checked = current === memberId ? " checked" : "";
        return (
          '<label class="delegation-context-menu-item" data-delegation-context="' +
          escapeAttr(ctx.id) +
          '">' +
          '<input type="checkbox" data-delegation-context="' +
          escapeAttr(ctx.id) +
          '"' +
          checked +
          " />" +
          "<span>" +
          escapeHtml(ctx.label) +
          "</span>" +
          "</label>"
        );
      })
      .join("");

    menu.innerHTML =
      '<p class="delegation-context-menu-title">Delegate to ' +
      escapeHtml(memberName) +
      "</p>" +
      '<p class="delegation-context-menu-hint">Choose which issues they can vote on for you.</p>' +
      '<div class="delegation-context-menu-list" role="group">' +
      rows +
      "</div>";

    menu.hidden = false;
    var left = Math.max(8, (clientX || 0) + window.scrollX);
    var top = Math.max(8, (clientY || 0) + window.scrollY);
    menu.style.left = left + "px";
    menu.style.top = top + "px";

    var rect = menu.getBoundingClientRect();
    if (rect.right > window.innerWidth - 8) {
      left = Math.max(8, window.scrollX + window.innerWidth - rect.width - 8);
      menu.style.left = left + "px";
    }
    if (rect.bottom > window.innerHeight - 8) {
      top = Math.max(8, window.scrollY + window.innerHeight - rect.height - 8);
      menu.style.top = top + "px";
    }
  }

  function findMember(id) {
    return team.members.find(function (m) {
      return m.id === id;
    });
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;");
  }

  function updateComposerState() {
    if (!el.composerPost || !el.composerInput) return;
    var hasText = el.composerInput.value.trim().length > 0;
    var hasMedia = !!pendingMedia;
    el.composerPost.disabled = !hasText && !hasMedia;
  }

  function clearComposerMedia() {
    pendingMedia = null;
    if (el.composerPreview) {
      el.composerPreview.hidden = true;
      el.composerPreview.innerHTML = "";
    }
    if (el.composerPhoto) el.composerPhoto.value = "";
    if (el.composerVideo) el.composerVideo.value = "";
    updateComposerState();
  }

  function showMediaPreview(dataUrl, type) {
    pendingMedia = { dataUrl: dataUrl, type: type };
    if (!el.composerPreview) return;
    el.composerPreview.hidden = false;
    el.composerPreview.innerHTML = "";

    if (type === "video") {
      var vid = document.createElement("video");
      vid.src = dataUrl;
      vid.controls = true;
      el.composerPreview.appendChild(vid);
    } else {
      var img = document.createElement("img");
      img.src = dataUrl;
      img.alt = "Preview";
      el.composerPreview.appendChild(img);
    }

    var removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "composer-preview-remove";
    removeBtn.setAttribute("aria-label", "Remove attachment");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", clearComposerMedia);
    el.composerPreview.appendChild(removeBtn);
    updateComposerState();
  }

  function handleFileInput(input, type) {
    if (!input) return;
    input.addEventListener("change", function () {
      var file = input.files && input.files[0];
      if (!file) return;

      var reader = new FileReader();
      reader.onload = function () {
        showMediaPreview(reader.result, type);
      };
      reader.readAsDataURL(file);
    });
  }

  function submitPost() {
    var text = el.composerInput.value.trim();
    if (!text && !pendingMedia) return;

    var post = {
      id: "p-" + Date.now(),
      authorId: currentUser.id,
      text: text,
      createdAt: new Date().toISOString(),
    };

    if (pendingMedia) {
      post.mediaUrl = pendingMedia.dataUrl;
      post.mediaType = pendingMedia.type;
    }

    if (!team.posts) team.posts = [];
    team.posts.unshift(post);
    saveTeam();

    el.composerInput.value = "";
    clearComposerMedia();
    renderFeed();
  }

  function copyInviteLink() {
    var url = getInviteUrl();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(showCopyFeedback).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  function fallbackCopy() {
    if (el.inviteLink) {
      el.inviteLink.select();
      try {
        document.execCommand("copy");
        showCopyFeedback();
      } catch (e) {
        if (el.inviteCopyFeedback) {
          el.inviteCopyFeedback.textContent = "Could not copy — select the link manually.";
        }
      }
    }
  }

  function showCopyFeedback() {
    if (el.inviteCopyFeedback) {
      el.inviteCopyFeedback.textContent = "Link copied to clipboard!";
      setTimeout(function () {
        el.inviteCopyFeedback.textContent = "";
      }, 2500);
    }
  }

  function shareTeam() {
    var url = getInviteUrl();
    var title = "Join " + (team.groupName || team.name || "my team") + " on Starling";
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () {});
    } else {
      copyInviteLink();
    }
  }

  function openEmailInvite() {
    if (el.emailModal && typeof el.emailModal.showModal === "function") {
      el.emailModal.showModal();
    }
  }

  function handleEmailInvite(event) {
    event.preventDefault();
    var input = document.getElementById("email-invite-input");
    var emails = (input && input.value) || "";
    if (!emails.trim()) return;

    var pending = (team.pendingInvites || []).concat(
      emails.split(",").map(function (e) {
        return e.trim();
      }).filter(Boolean)
    );
    team.pendingInvites = pending;
    saveTeam();

    if (el.emailModal) el.emailModal.close();
    if (input) input.value = "";
    if (el.inviteCopyFeedback) {
      el.inviteCopyFeedback.textContent = "Invites queued for " + pending.length + " email(s).";
      setTimeout(function () {
        el.inviteCopyFeedback.textContent = "";
      }, 3000);
    }
  }

  function bindEvents() {
    if (el.toggleInviteBtn) {
      el.toggleInviteBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        openDropdownPanel("invite");
      });
    }
    if (el.toggleMissionBtn) {
      el.toggleMissionBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        openDropdownPanel("mission");
      });
    }
    if (el.toggleConstitutionBtn) {
      el.toggleConstitutionBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        openDropdownPanel("constitution");
      });
    }
    if (el.toggleDelegateBtn) {
      el.toggleDelegateBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        openDropdownPanel("delegate");
      });
    }
    if (el.missionEditBtn) {
      el.missionEditBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        showMissionEdit();
      });
    }
    if (el.missionSaveBtn) {
      el.missionSaveBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        saveMission();
      });
    }
    if (el.missionCancelBtn) {
      el.missionCancelBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        showMissionView();
      });
    }
    if (el.missionDropdown) {
      el.missionDropdown.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }
    if (el.inviteDropdown) {
      el.inviteDropdown.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }
    if (el.constitutionDropdown) {
      el.constitutionDropdown.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }
    if (el.delegateDropdown) {
      el.delegateDropdown.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    }

    document.addEventListener("click", function () {
      if (openDropdown) closeDropdown();
      hideDelegationMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeDropdown();
        hideDelegationMenu();
      }
    });

    window.addEventListener("resize", function () {
      if (!openDropdown) return;
      if (openDropdown === "invite" && el.inviteDropdown && !el.inviteDropdown.hidden) {
        positionDropdownWithinViewport(el.inviteDropdown);
      } else if (openDropdown === "mission" && el.missionDropdown && !el.missionDropdown.hidden) {
        positionDropdownWithinViewport(el.missionDropdown);
      } else if (
        openDropdown === "constitution" &&
        el.constitutionDropdown &&
        !el.constitutionDropdown.hidden
      ) {
        positionDropdownWithinViewport(el.constitutionDropdown);
      } else if (openDropdown === "delegate" && el.delegateDropdown && !el.delegateDropdown.hidden) {
        positionDropdownWithinViewport(el.delegateDropdown);
      }
    });

    if (el.inviteCopy) el.inviteCopy.addEventListener("click", copyInviteLink);
    if (el.inviteShare) el.inviteShare.addEventListener("click", shareTeam);
    if (el.inviteEmail) el.inviteEmail.addEventListener("click", openEmailInvite);
    if (el.invitePast) {
      el.invitePast.addEventListener("click", function () {
        alert("Past teams — coming soon. Use email invite or share link for now.");
      });
    }
    if (el.invitePublic) {
      el.invitePublic.addEventListener("click", function () {
        team.isPublic = !team.isPublic;
        saveTeam();
        renderHeader();
      });
    }
    if (el.composerInput) {
      el.composerInput.addEventListener("input", updateComposerState);
    }
    if (el.composerPost) {
      el.composerPost.addEventListener("click", submitPost);
    }
    if (el.emailForm) {
      el.emailForm.addEventListener("submit", handleEmailInvite);
    }
    if (el.emailCancel) {
      el.emailCancel.addEventListener("click", function () {
        if (el.emailModal) el.emailModal.close();
      });
    }

    handleFileInput(el.composerPhoto, "image");
    handleFileInput(el.composerVideo, "video");

    var announcementsBtn = document.getElementById("team-announcements-btn");
    if (announcementsBtn) {
      announcementsBtn.addEventListener("click", function () {
        if (
          team &&
          window.StarlingUserTeams &&
          window.StarlingUserTeams.markTeamAnnouncementsRead
        ) {
          window.StarlingUserTeams.markTeamAnnouncementsRead(team.id);
          renderHeader();
        }
      });
    }
  }

  function welcomePostText() {
    return (
      "Welcome to " +
      (team.groupName || team.name || "your team") +
      "! This is your team feed — share updates, photos, and videos with everyone here."
    );
  }

  function refreshWelcomePost() {
    if (!team.posts || !team.posts.length) return;
    var welcome = team.posts.find(function (post) {
      return post.id === "p-welcome";
    });
    if (!welcome) return;
    var nextText = welcomePostText();
    if (welcome.text !== nextText) {
      welcome.text = nextText;
      saveTeam();
    }
  }

  function seedWelcomeContent() {
    if (isUserCreatedTeam()) return;
    if (team.posts && team.posts.length) {
      refreshWelcomePost();
      return;
    }

    team.posts = [
      {
        id: "p-welcome",
        authorId: currentUser.id,
        text: welcomePostText(),
        createdAt: new Date().toISOString(),
      },
    ];
    team.announcements = [
      {
        id: "a-1",
        text: "Team launched — invite members to get started.",
        createdAt: new Date().toISOString(),
      },
    ];
    saveTeam();
  }

  function showNoTeamState() {
    document.body.innerHTML =
      '<div class="top-bar"><div class="top-bar-inner">' +
      '<nav class="top-bar-tabs"><a class="top-bar-tab" href="index.html">The Commons</a>' +
      '<a class="top-bar-tab" href="hire.html">Hire</a>' +
      '<a class="top-bar-tab is-active" href="team-page.html">My Team</a>' +
      '</nav>' +
      '<div class="top-bar-actions"><a class="top-bar-link top-bar-link--sign-in" href="auth.html">Sign in</a></div></div></div>' +
      '<main style="max-width:480px;margin:4rem auto;padding:2rem;text-align:center;font-family:Source Sans 3,sans-serif">' +
      "<h1>No team yet</h1>" +
      "<p style=\"color:#6b6280\">Launch a team from onboarding, or join an existing one.</p>" +
      '<p style="margin-top:1.5rem"><a href="my-teams.html" style="color:#000000;font-weight:700">My teams</a> · ' +
      '<a href="create-team.html" style="color:#000000;font-weight:700">Create a team</a> · ' +
      '<a href="join-team.html" style="color:#000000;font-weight:700">Join a team</a></p></main>';
  }

  function init() {
    team = loadTeam();
    if (team) normalizeMembers();
    if (!team) {
      showNoTeamState();
      if (window.StarlingSession) window.StarlingSession.initTopBarAuth();
      return;
    }

    ensureCurrentUser();
    seedWelcomeContent();
    if (migrateMessagesToFeed()) saveTeam();
    seedDemoFeed();
    var familySeeded = seedFamilyHouseholdRoster();
    if (seedFamilyHouseholdFeed()) familySeeded = true;
    if (familySeeded) saveTeam();
    refreshTeamFromStore();
    syncTeamBidAnnouncements();
    ensureCurrentUser();
    seedTeamDelegates();
    renderHeader();
    renderSlots();
    renderMission();
    renderConstitution();
    renderPrioritiesPreview();
    renderFeed();
    bindEvents();
    updateComposerState();

    if (window.StarlingTeamSchedule) {
      window.StarlingTeamSchedule.init({
        getTeam: function () {
          return team;
        },
        saveTeam: saveTeam,
        escapeHtml: escapeHtml,
      });
    }

    if (window.StarlingUserTeams && window.StarlingUserTeams.markTeamNotificationsRead) {
      window.StarlingUserTeams.markTeamNotificationsRead(team.id);
    }
  }

  window.addEventListener("beforeunload", function () {
    constitutionPdfUrl = null;
  });

  window.addEventListener("focus", function () {
    if (!team || !team.id) return;
    if (syncTeamBidAnnouncements()) renderHeader();
  });

  init();
})();
