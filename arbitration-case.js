(function () {
  "use strict";

  var STORAGE_KEY = "starling-active-team";
  var MAX_HISTORY = 40;

  /** Default fraud / dispute case file package shown in Document stage. */
  var CASE_FILE_PACK = [
    {
      id: "agreement",
      ext: "PDF",
      kind: "pdf",
      group: "Contract",
      name: "Party agreement",
      desc: "Governing contract between both parties",
    },
    {
      id: "chat-log",
      ext: "TXT",
      kind: "chat",
      group: "Comms",
      name: "Chat log",
      desc: "Back-and-forth conversations between the parties",
    },
    {
      id: "statement-of-claim",
      ext: "PDF",
      kind: "pdf",
      group: "Filings",
      name: "Statement of claim",
      desc: "Claimant?s formal filing and requested relief",
    },
    {
      id: "evidence-package",
      ext: "ZIP",
      kind: "zip",
      group: "Evidence",
      name: "Supporting evidence package",
      desc: "Exhibits binder: screenshots, files, and attachments",
    },
    {
      id: "chronology",
      ext: "DOC",
      kind: "doc",
      group: "Work product",
      name: "Case chronology",
      desc: "Timeline of key events for the panel",
    },
    {
      id: "misrep-exhibits",
      ext: "PDF",
      kind: "pdf",
      group: "Evidence",
      name: "Misrepresentation exhibits",
      desc: "Ads, listings, and promises versus delivery",
    },
    {
      id: "delivery-records",
      ext: "PDF",
      kind: "pdf",
      group: "Evidence",
      name: "Delivery and performance records",
      desc: "Shipping, access logs, milestones, incomplete work",
    },
    {
      id: "counterparty-response",
      ext: "PDF",
      kind: "pdf",
      group: "Filings",
      name: "Counterparty response",
      desc: "Answer, defenses, and attached exhibits",
    },
    {
      id: "demand-letter",
      ext: "PDF",
      kind: "pdf",
      group: "Filings",
      name: "Demand letter",
      desc: "Pre-filing demand and any settlement proposals",
    },
  ];

  var team = null;
  var caseItem = null;
  var dirty = false;
  var toastTimer = null;
  var undoStack = [];
  var redoStack = [];
  var sectionDeleted = false;

  var el = {};

  function $(id) {
    return document.getElementById(id);
  }

  function params() {
    try {
      return new URLSearchParams(window.location.search);
    } catch (e) {
      return new URLSearchParams();
    }
  }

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
    } catch (e) {
      /* ignore */
    }
  }

  function loadTeam() {
    var teamId = params().get("id");

    if (teamId && window.StarlingArbitrationRooms) {
      var fromList = window.StarlingArbitrationRooms.getTeamById(teamId);
      if (fromList) {
        window.StarlingArbitrationRooms.setActiveTeam(fromList);
        return fromList;
      }
    }

    if (window.StarlingArbitrationRooms) {
      var active = window.StarlingArbitrationRooms.getActiveTeam();
      if (active) return active;
    }

    if (window.StarlingArbitrationRooms) return null;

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
    if (window.StarlingArbitrationRooms) {
      window.StarlingArbitrationRooms.upsertTeam(team);
      return;
    }
    writeStorage(STORAGE_KEY, JSON.stringify(team));
  }

  function prioritiesBackUrl() {
    if (window.StarlingPriorities && window.StarlingPriorities.prioritiesPageUrl) {
      return window.StarlingPriorities.prioritiesPageUrl(team);
    }
    if (team && team.id) {
      return "arbitration-priorities.html?id=" + encodeURIComponent(team.id);
    }
    return "arbitration-priorities.html";
  }

  function ensureWorkspace(item) {
    if (!item.caseWorkspace || typeof item.caseWorkspace !== "object") {
      item.caseWorkspace = {
        stage: "discovery",
        infoPage: "transaction",
        fields: {},
        review: {},
        discovery: {},
        messages: { claimant: [], respondent: [] },
        panelComments: [],
        poll: { votes: [] },
        signVotes: { votes: [] },
        readyToSign: { votes: [] },
        sectionDeleted: false,
        published: false,
      };
    }
    if (!item.caseWorkspace.fields) item.caseWorkspace.fields = {};
    if (!item.caseWorkspace.review) item.caseWorkspace.review = {};
    if (!item.caseWorkspace.discovery) item.caseWorkspace.discovery = {};
    if (!item.caseWorkspace.messages) item.caseWorkspace.messages = {};
    if (!Array.isArray(item.caseWorkspace.messages.claimant)) {
      item.caseWorkspace.messages.claimant = [];
    }
    if (!Array.isArray(item.caseWorkspace.messages.respondent)) {
      item.caseWorkspace.messages.respondent = [];
    }
    if (!Array.isArray(item.caseWorkspace.panelComments)) {
      item.caseWorkspace.panelComments = [];
    }
    item.caseWorkspace.panelComments.forEach(function (comment) {
      if (!comment || typeof comment !== "object") return;
      if (!Array.isArray(comment.replies)) comment.replies = [];
    });
    if (!item.caseWorkspace.poll || typeof item.caseWorkspace.poll !== "object") {
      item.caseWorkspace.poll = { votes: [] };
    }
    if (!Array.isArray(item.caseWorkspace.poll.votes)) {
      item.caseWorkspace.poll.votes = [];
    }
    if (!item.caseWorkspace.signVotes || typeof item.caseWorkspace.signVotes !== "object") {
      item.caseWorkspace.signVotes = { votes: [] };
    }
    if (!Array.isArray(item.caseWorkspace.signVotes.votes)) {
      item.caseWorkspace.signVotes.votes = [];
    }
    if (!item.caseWorkspace.readyToSign || typeof item.caseWorkspace.readyToSign !== "object") {
      item.caseWorkspace.readyToSign = { votes: [] };
    }
    if (!Array.isArray(item.caseWorkspace.readyToSign.votes)) {
      item.caseWorkspace.readyToSign.votes = [];
    }
    if (!item.caseWorkspace.infoPage) item.caseWorkspace.infoPage = "transaction";
    if (item.caseWorkspace.infoPage === "discussion") {
      item.caseWorkspace.infoPage = "transaction";
      if (item.caseWorkspace.stage === "discovery") {
        item.caseWorkspace.stage = "discussion";
      }
    }
    if (item.caseWorkspace.infoPage === "onchain") {
      item.caseWorkspace.infoPage = "transaction";
    }
    if (item.caseWorkspace.infoPage === "investigation") {
      item.caseWorkspace.infoPage = "transaction";
    }
    if (item.caseWorkspace.stage === "create") item.caseWorkspace.stage = "discovery";
    return item.caseWorkspace;
  }

  function statusLabel(item) {
    if (!item) return "Unknown";
    if (item.completed || item.status === "completed") return "Completed";
    if (item.caseWorkspace && item.caseWorkspace.published) return "Published";
    return "Pending review";
  }

  function showToast(message) {
    if (!el.toast || !el.toastText) return;
    el.toastText.textContent = message;
    el.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.toast.hidden = true;
    }, 4500);
  }

  function setDirty(isDirty) {
    dirty = !!isDirty;
  }

  function cloneWorkspace() {
    return JSON.parse(JSON.stringify(ensureWorkspace(caseItem)));
  }

  function pushHistory() {
    if (!caseItem) return;
    undoStack.push(cloneWorkspace());
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack.length = 0;
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    if (el.undo) el.undo.disabled = undoStack.length === 0;
    if (el.redo) el.redo.disabled = redoStack.length === 0;
  }

  function applyWorkspaceSnapshot(snapshot) {
    if (!caseItem || !snapshot) return;
    caseItem.caseWorkspace = JSON.parse(JSON.stringify(snapshot));
    sectionDeleted = !!caseItem.caseWorkspace.sectionDeleted;
    fillFormFromWorkspace();
    renderPartyChats();
    renderPanelDiscussion();
    renderPoll();
    renderSignVote();
    setStage(caseItem.caseWorkspace.stage || "discovery", true);
    setInfoPage(caseItem.caseWorkspace.infoPage || "transaction", true);
    updateRefundSection();
    updatePublishState();
    updateArchiveUi();
    setDirty(true);
  }

  function undo() {
    if (!undoStack.length || !caseItem) return;
    redoStack.push(cloneWorkspace());
    applyWorkspaceSnapshot(undoStack.pop());
    updateHistoryButtons();
  }

  function redo() {
    if (!redoStack.length || !caseItem) return;
    undoStack.push(cloneWorkspace());
    applyWorkspaceSnapshot(redoStack.pop());
    updateHistoryButtons();
  }

  function collectFields() {
    var prev =
      caseItem && caseItem.caseWorkspace && caseItem.caseWorkspace.fields
        ? caseItem.caseWorkspace.fields
        : {};
    var fields = {
      reliefType: radioValue("relief-type"),
      refundRounds: ($("ic-refund-rounds") || {}).value || "",
      escrowHold: ($("ic-escrow-hold") || {}).value || "",
      claimAmount: "",
      txContractType: "",
      txDate: "",
      txParties: "",
      txAmount: "",
      partyClaimant: prev.partyClaimant || "",
      partyRespondent: prev.partyRespondent || "",
      onchainNotes: ($("ic-onchain-notes") || {}).value || "",
      caseSummary: ($("ic-case-summary-sign") || {}).value || "",
      rulingText: ($("ic-ruling-text") || {}).value || "",
      rulingAck: !!(el.rulingAck && el.rulingAck.checked),
      finalMsgClaimant: ($("ic-final-msg-claimant") || {}).value || "",
      finalMsgRespondent: ($("ic-final-msg-respondent") || {}).value || "",
      finalMsgClaimantSent: !!prev.finalMsgClaimantSent,
      finalMsgRespondentSent: !!prev.finalMsgRespondentSent,
      ethicsClaimantEthics: clampEthicsRating(prev.ethicsClaimantEthics),
      ethicsClaimantTrust: clampEthicsRating(prev.ethicsClaimantTrust),
      ethicsRespondentEthics: clampEthicsRating(prev.ethicsRespondentEthics),
      ethicsRespondentTrust: clampEthicsRating(prev.ethicsRespondentTrust),
      ethicsClaimantReview:
        ($("ic-ethics-review-claimant") || {}).value != null
          ? ($("ic-ethics-review-claimant") || {}).value
          : prev.ethicsClaimantReview || "",
      ethicsRespondentReview:
        ($("ic-ethics-review-respondent") || {}).value != null
          ? ($("ic-ethics-review-respondent") || {}).value
          : prev.ethicsRespondentReview || "",
      dissentOpen: !!prev.dissentOpen,
      dissentText: ($("ic-dissent-text") || {}).value || "",
    };
    return fields;
  }

  function collectReview() {
    if (caseItem && caseItem.caseWorkspace && caseItem.caseWorkspace.review) {
      return caseItem.caseWorkspace.review;
    }
    return {};
  }

  function collectDiscovery() {
    if (caseItem && caseItem.caseWorkspace && caseItem.caseWorkspace.discovery) {
      return caseItem.caseWorkspace.discovery;
    }
    return {};
  }

  function radioValue(name) {
    var checked = document.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : "";
  }

  function setRadioValue(name, value) {
    var inputs = document.querySelectorAll('input[name="' + name + '"]');
    inputs.forEach(function (input) {
      input.checked = input.value === value;
    });
  }

  function fillFormFromWorkspace() {
    var ws = ensureWorkspace(caseItem);
    var f = ws.fields || {};

    setRadioValue("relief-type", f.reliefType || "");
    if ($("ic-refund-rounds")) $("ic-refund-rounds").value = f.refundRounds || "";
    if ($("ic-escrow-hold")) $("ic-escrow-hold").value = f.escrowHold || "";
    if ($("ic-onchain-notes")) $("ic-onchain-notes").value = f.onchainNotes || "";
    if ($("ic-case-summary-sign")) {
      $("ic-case-summary-sign").value =
        f.caseSummary != null && f.caseSummary !== "" ? f.caseSummary : "";
    }
    if ($("ic-ruling-text")) $("ic-ruling-text").value = f.rulingText || "";
    if (el.rulingAck) el.rulingAck.checked = !!f.rulingAck;
    if ($("ic-final-msg-claimant")) {
      $("ic-final-msg-claimant").value = f.finalMsgClaimant || "";
    }
    if ($("ic-final-msg-respondent")) {
      $("ic-final-msg-respondent").value = f.finalMsgRespondent || "";
    }
    if ($("ic-dissent-text")) $("ic-dissent-text").value = f.dissentText || "";
    setDissentOpen(!!f.dissentOpen || !!(f.dissentText && String(f.dissentText).trim()));

    sectionDeleted = !!ws.sectionDeleted;
    renderFinalMessages();
    renderEthicsRatings();
  }

  function persistToItem(opts) {
    opts = opts || {};
    if (!caseItem) return;
    var ws = ensureWorkspace(caseItem);
    ws.fields = collectFields();
    ws.review = collectReview();
    ws.discovery = collectDiscovery();
    ws.sectionDeleted = sectionDeleted;
    if (opts.stage) ws.stage = opts.stage;
    if (opts.published != null) ws.published = !!opts.published;
    if (el.titleInput && el.titleInput.value.trim()) {
      var typed = el.titleInput.value.trim();
      caseItem.title =
        window.StarlingPriorities && window.StarlingPriorities.bareCaseTitle
          ? window.StarlingPriorities.bareCaseTitle(typed, caseItem.caseNumber) ||
            "Untitled case"
          : typed;
    }
    saveTeam();
    setDirty(false);
    updateStatusBadge();
    updatePublishState();
    updateArchiveUi();
  }

  function canPublish() {
    return true;
  }

  function updatePublishState() {
    if (el.publish) el.publish.disabled = !canPublish();
  }

  function updateRefundSection() {
    var section = $("block-refund-section");
    if (!section) return;
    var isRefund = radioValue("relief-type") === "refund";
    section.hidden = !isRefund || sectionDeleted;
  }

  function updateStatusBadge() {
    if (!el.statusBadge || !caseItem) return;
    el.statusBadge.textContent = statusLabel(caseItem);
    el.statusBadge.classList.toggle(
      "is-completed",
      !!(caseItem.completed || caseItem.status === "completed")
    );
  }

  function updateArchiveUi() {
    if (!el.archiveStatus || !caseItem) return;
    var done = !!(caseItem.completed || caseItem.status === "completed");
    el.archiveStatus.textContent = done
      ? "This case is marked complete and can remain in the completed queue."
      : "Archive closes the active review. Marking complete moves the case to the completed list on the panel.";
    if (el.markComplete) {
      el.markComplete.disabled = done;
      el.markComplete.textContent = done ? "Case already complete" : "Mark case complete";
    }
  }

  function setStage(stage, skipPersist) {
    if (stage === "sign" && caseItem && !isSignUnlocked()) {
      if (!skipPersist) {
        showToast("Sign unlocks when more than half the panel marks Ready to sign.");
      }
      stage = "discussion";
    }
    var steps = document.querySelectorAll(".ic-step");
    var panels = document.querySelectorAll("[data-stage-panel]");
    steps.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-stage") === stage);
    });
    panels.forEach(function (panel) {
      var match = panel.getAttribute("data-stage-panel") === stage;
      panel.hidden = !match;
      panel.classList.toggle("is-active", match);
    });
    if (caseItem) {
      var ws = ensureWorkspace(caseItem);
      ws.stage = stage;
      advanceFarthestStage(stage);
      if (!skipPersist) {
        setDirty(true);
      }
    }
    updateStepperProgress();
    updateSignStepLock();
    if (stage === "discovery" && caseItem) {
      setInfoPage(ensureWorkspace(caseItem).infoPage || "transaction", true);
    }
    if (stage === "poll" && caseItem) {
      renderPoll();
    }
    if (stage === "sign" && caseItem) {
      renderSignVote();
    }
    if (stage === "review" && caseItem) {
      renderFinalMessages();
      renderEthicsRatings();
    }
    if (stage === "discussion" && caseItem) {
      renderPanelDiscussion();
      renderReadyToSign();
    }
  }

  var STAGE_ORDER = [
    "document",
    "discovery",
    "poll",
    "discussion",
    "sign",
    "review",
    "archive",
  ];

  var STAGE_LABELS = {
    document: "Documents",
    discovery: "Discovery",
    poll: "Poll",
    discussion: "Discussion",
    sign: "Sign",
    review: "Review",
    archive: "Archive",
  };

  function stageIndex(stage) {
    var idx = STAGE_ORDER.indexOf(stage);
    return idx < 0 ? 0 : idx;
  }

  function advanceFarthestStage(stage) {
    if (!caseItem) return;
    var ws = ensureWorkspace(caseItem);
    var currentIdx = stageIndex(stage);
    var farthestIdx = stageIndex(ws.farthestStage || "document");
    if (currentIdx >= farthestIdx) {
      ws.farthestStage = stage;
    }
  }

  function updateStepperProgress() {
    var current =
      caseItem && ensureWorkspace(caseItem).stage
        ? ensureWorkspace(caseItem).stage
        : "discovery";
    var farthest =
      caseItem && ensureWorkspace(caseItem).farthestStage
        ? ensureWorkspace(caseItem).farthestStage
        : current;
    var currentIdx = stageIndex(current);
    var farthestIdx = Math.max(currentIdx, stageIndex(farthest));
    var steps = document.querySelectorAll(".ic-step");
    var seps = document.querySelectorAll(".ic-step-sep");
    var progressEl = $("ic-stepper-progress");

    steps.forEach(function (btn) {
      var stage = btn.getAttribute("data-stage");
      var idx = stageIndex(stage);
      var isActive = stage === current;
      var isComplete = idx < currentIdx;
      var marker = btn.querySelector(".ic-step-marker");
      btn.classList.toggle("is-active", isActive);
      btn.classList.toggle("is-complete", isComplete);
      btn.classList.toggle(
        "is-reached",
        !isActive && idx > currentIdx && idx <= farthestIdx
      );
      btn.setAttribute("aria-current", isActive ? "step" : "false");
      if (marker) {
        marker.textContent = isComplete ? "\u2713" : String(idx + 1);
      }
    });

    seps.forEach(function (sep, i) {
      sep.classList.toggle("is-complete", i < currentIdx);
      sep.classList.toggle("is-reached", i >= currentIdx && i < farthestIdx);
    });

    if (progressEl) {
      var label = STAGE_LABELS[current] || current;
      var text =
        "Step " +
        (currentIdx + 1) +
        " of " +
        STAGE_ORDER.length +
        " \u00b7 " +
        label;
      if (farthestIdx > currentIdx) {
        text += " \u00b7 farthest " + (STAGE_LABELS[farthest] || farthest);
      }
      progressEl.textContent = text;
    }
  }

  var SIDEBAR_COLLAPSED_KEY = "ic-case-sidebar-collapsed";

  function isSidebarCollapsed() {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
    } catch (err) {
      return false;
    }
  }

  function setSidebarCollapsed(collapsed) {
    var sidebar = $("ic-sidebar");
    var hideBtn = $("ic-sidebar-hide");
    var on = !!collapsed;
    if (sidebar) {
      sidebar.classList.toggle("is-collapsed", on);
      sidebar.hidden = false;
    }
    if (hideBtn) hideBtn.setAttribute("aria-expanded", on ? "false" : "true");
    try {
      localStorage.setItem(SIDEBAR_COLLAPSED_KEY, on ? "1" : "0");
    } catch (err) {
      /* ignore quota / private mode */
    }
  }

  function setInfoPage(pageId, skipPersist) {
    var page = pageId || "transaction";
    if (page === "parties") page = "reputation";
    if (page === "discussion") {
      setStage("discussion", skipPersist);
      return;
    }
    document.querySelectorAll(".ic-info-nav-item").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-info-page") === page);
    });
    document.querySelectorAll(".ic-info-page").forEach(function (panel) {
      var match = panel.getAttribute("data-info-panel") === page;
      panel.hidden = !match;
      panel.classList.toggle("is-active", match);
    });
    if (caseItem) {
      ensureWorkspace(caseItem).infoPage = page;
      if (!skipPersist) setDirty(true);
    }
  }

  function flashTarget(node) {
    if (!node) return;
    node.classList.add("is-flash");
    setTimeout(function () {
      node.classList.remove("is-flash");
    }, 1200);
  }

  function focusField(focusId) {
    if (!focusId) return;
    var reviewFields = {
      "relief-type": true,
      "case-summary-sign": true,
      "refund-section": true,
      "refund-rounds": true,
      "escrow-hold": true,
    };
    if (focusId === "transaction-info" || focusId.indexOf("tx-") === 0) {
      setStage("discovery");
      setInfoPage("transaction");
    } else {
      setStage(reviewFields[focusId] ? "review" : "discovery");
    }
    var target =
      document.querySelector('[data-focus-target="' + focusId + '"]') ||
      document.getElementById("block-" + focusId);
    if (target) {
      if (target.hidden) {
        if (focusId === "refund-section" || focusId === "refund-rounds" || focusId === "escrow-hold") {
          setRadioValue("relief-type", "refund");
          sectionDeleted = false;
          updateRefundSection();
        }
      }
      target.scrollIntoView({ behavior: "smooth", block: "center" });
      flashTarget(target);
      var input = target.querySelector("input, textarea, select");
      if (input && typeof input.focus === "function") {
        try {
          input.focus({ preventScroll: true });
        } catch (e) {
          input.focus();
        }
      }
    }
  }

  function syncFormToWorkspaceMemory() {
    if (!caseItem) return;
    var ws = ensureWorkspace(caseItem);
    ws.fields = collectFields();
    ws.review = collectReview();
    ws.discovery = collectDiscovery();
    ws.sectionDeleted = sectionDeleted;
  }

  function onFormChange() {
    pushHistory();
    syncFormToWorkspaceMemory();
    updateRefundSection();
    updatePublishState();
    setDirty(true);
  }

  function bindForm() {
    var canvas = el.canvas;
    if (!canvas) return;

    canvas.addEventListener("change", function (event) {
      var t = event.target;
      if (!t || !t.name) return;
      onFormChange();
    });

    canvas.addEventListener("input", function (event) {
      var t = event.target;
      if (!t || (t.tagName !== "INPUT" && t.tagName !== "TEXTAREA")) return;
      if (t.type === "radio" || t.type === "checkbox") return;
      setDirty(true);
      updatePublishState();
    });

    if (el.titleInput) {
      el.titleInput.addEventListener("input", function () {
        setDirty(true);
      });
      el.titleInput.addEventListener("change", function () {
        pushHistory();
        setDirty(true);
      });
    }
  }

  function showEmpty() {
    if (el.empty) el.empty.hidden = false;
    if (el.app) el.app.hidden = true;
    if (el.emptyBack) el.emptyBack.href = prioritiesBackUrl();
  }

  function showApp() {
    if (el.empty) el.empty.hidden = true;
    if (el.app) el.app.hidden = false;
  }

  function initDom() {
    el.empty = $("ic-empty");
    el.emptyBack = $("ic-empty-back");
    el.app = $("ic-app");
    el.back = $("ic-back");
    el.titleInput = $("ic-title");
    el.statusBadge = $("ic-status-badge");
    el.stepper = $("ic-stepper");
    el.canvas = $("ic-canvas");
    el.toast = $("ic-toast");
    el.toastText = $("ic-toast-text");
    el.docMeta = $("ic-doc-meta");
    el.docDescription = $("ic-doc-description");
    el.files = $("ic-files");
    el.filePreview = $("ic-file-preview");
    el.previewType = $("ic-preview-type");
    el.previewName = $("ic-preview-name");
    el.previewMeta = $("ic-preview-meta");
    el.previewBody = $("ic-preview-body");
    el.previewClose = $("ic-preview-close");
    el.archiveStatus = $("ic-archive-status");
    el.markComplete = $("ic-mark-complete");
    el.rulingAck = $("ic-ruling-ack");
    el.addQuestion = $("ic-add-question");
    el.deleteSection = $("ic-delete-section");
  }

  function bindChrome() {
    if (el.back) el.back.href = prioritiesBackUrl();
    if (el.emptyBack) el.emptyBack.href = prioritiesBackUrl();

    if (el.stepper) {
      el.stepper.addEventListener("click", function (event) {
        var btn = event.target.closest(".ic-step");
        if (!btn) return;
        var stage = btn.getAttribute("data-stage");
        setStage(stage);
        // Discovery is where the panel contacts both sides, so open the threads.
        if (stage === "discovery") setInfoPage("messages");
      });
    }

    bindPartyChats();
    bindPanelDiscussion();
    bindPoll();
    bindSignVote();
    bindFinalMessages();
    bindDissent();
    bindEthicsRatings();
    bindReadyToSign();

    document.querySelectorAll("[data-info-page]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setSidebarCollapsed(false);
        setStage("discovery");
        setInfoPage(btn.getAttribute("data-info-page"));
      });
    });

    var hideSidebar = $("ic-sidebar-hide");
    var showSidebar = $("ic-sidebar-show");
    if (hideSidebar) {
      hideSidebar.addEventListener("click", function () {
        setSidebarCollapsed(true);
      });
    }
    if (showSidebar) {
      showSidebar.addEventListener("click", function () {
        setSidebarCollapsed(false);
      });
    }

    if (el.addQuestion) {
      el.addQuestion.addEventListener("click", function () {
        pushHistory();
        var body = document.querySelector("#block-refund-section .ic-section-body");
        if (!body) return;
        var footer = body.querySelector(".ic-section-footer");
        var wrap = document.createElement("div");
        wrap.className = "ic-question";
        var id = "ic-extra-" + Date.now();
        wrap.innerHTML =
          '<label class="ic-label" for="' +
          id +
          '">Additional question</label>' +
          '<input type="text" class="ic-input" id="' +
          id +
          '" name="' +
          id +
          '" autocomplete="off" />';
        body.insertBefore(wrap, footer);
        setDirty(true);
        wrap.querySelector("input").focus();
      });
    }

    if (el.deleteSection) {
      el.deleteSection.addEventListener("click", function () {
        pushHistory();
        sectionDeleted = true;
        updateRefundSection();
        setDirty(true);
        showToast("Refund section removed. Choose Refund again to restore it from the sidebar.");
      });
    }

    if (el.markComplete) {
      el.markComplete.addEventListener("click", function () {
        if (!team || !caseItem) return;
        persistToItem();
        if (window.StarlingPriorities && window.StarlingPriorities.markComplete) {
          window.StarlingPriorities.markComplete(team, caseItem.id);
          saveTeam();
        } else {
          caseItem.completed = true;
          caseItem.status = "completed";
          saveTeam();
        }
        updateStatusBadge();
        updateArchiveUi();
        showToast("Case marked complete.");
      });
    }

    if (el.previewClose) {
      el.previewClose.addEventListener("click", closeFilePreview);
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeFilePreview();
        return;
      }
      var mod = event.ctrlKey || event.metaKey;
      if (!mod) return;
      var key = event.key.toLowerCase();
      if (key === "s") {
        event.preventDefault();
        persistToItem();
        showToast("Case workspace saved.");
      } else if (key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (key === "y" || (key === "z" && event.shiftKey)) {
        event.preventDefault();
        redo();
      }
    });

    window.addEventListener("beforeunload", function () {
      if (dirty && caseItem) persistToItem();
    });
  }

  function fileDisplayName(file) {
    var slug = (caseItem && caseItem.caseNumber) || "case";
    return slug + "_" + file.id.replace(/-/g, "_") + "." + file.ext.toLowerCase();
  }

  function filePreviewBody(file) {
    var number = (caseItem && caseItem.caseNumber) || "?";
    var title = (caseItem && caseItem.title) || "Untitled case";
    var summary =
      (caseItem && caseItem.description) ||
      "No case summary was provided with this filing.";
    var counterparty =
      (ensureWorkspace(caseItem).fields &&
        (ensureWorkspace(caseItem).fields.txParties ||
          ensureWorkspace(caseItem).fields.counterparty)) ||
      "Counterparty (unnamed)";

    switch (file.id) {
      case "agreement":
        return (
          "PARTY AGREEMENT ? Case " +
          number +
          "\n\nMatter: " +
          title +
          "\nParties: Claimant and " +
          counterparty +
          "\n\nThis file contains the governing contract between both parties, including " +
          "scope of work, payment/escrow terms, delivery milestones, dispute resolution, " +
          "and the arbitration clause relied on by this panel.\n\n" +
          "Extracted issue focus:\n" +
          summary +
          "\n\n[Demo preview ? full executed PDF would open here.]"
        );
      case "chat-log":
        return (
          "CHAT LOG ? Case " +
          number +
          "\nExported conversation between Claimant and " +
          counterparty +
          "\n\n[Day 1] Claimant: Confirming deposit sent to escrow per agreement.\n" +
          "[Day 1] " +
          counterparty +
          ": Received. Starting work on the first milestone.\n" +
          "[Day 12] Claimant: Milestone still incomplete ? please update.\n" +
          "[Day 14] " +
          counterparty +
          ": Delay due to scope change; need more time.\n" +
          "[Day 21] Claimant: Requesting refund under escrow terms.\n" +
          "[Day 22] " +
          counterparty +
          ": Dispute ? work was substantially performed.\n\n" +
          "Related matter notes:\n" +
          summary +
          "\n\n[Demo preview ? full chat export would open here.]"
        );
      case "statement-of-claim":
        return (
          "STATEMENT OF CLAIM ? Case " +
          number +
          "\n\nClaimant seeks panel review of:\n" +
          title +
          "\n\nFactual basis:\n" +
          summary +
          "\n\nRequested relief: refund, payment, specific performance, or dismissal as set in Sign.\n" +
          "Respondent: " +
          counterparty +
          "\n\n[Demo preview ? filed PDF would open here.]"
        );
      case "evidence-package":
        return (
          "SUPPORTING EVIDENCE PACKAGE ? Case " +
          number +
          "\n\nIndex:\n" +
          "1. Screenshots and saved pages\n" +
          "2. Contract drafts and signed copy\n" +
          "3. Payment confirmations\n" +
          "4. Delivery / access artifacts\n" +
          "5. Party-submitted extras\n\n" +
          "Matter: " +
          title +
          "\n\n[Demo preview ? ZIP contents listing only.]"
        );
      case "chronology":
        return (
          "CASE CHRONOLOGY ? Case " +
          number +
          "\n\n1. Agreement executed / deposit placed\n" +
          "2. Performance period begins\n" +
          "3. Alleged delay, shortfall, or misrepresentation surfaces\n" +
          "4. Demand / chat escalation\n" +
          "5. Case filed with panel ? " +
          title +
          "\n\nNarrative seed:\n" +
          summary +
          "\n\n[Demo preview ? editable chronology doc would open here.]"
        );
      case "misrep-exhibits":
        return (
          "MISREPRESENTATION EXHIBITS ? Case " +
          number +
          "\n\nCompares marketing claims, listing copy, and oral/written promises against " +
          "actual delivery for: " +
          title +
          ".\n\nUse with chat log and agreement to show reliance and falsity elements " +
          "where fraud is alleged.\n\n[Demo preview ? exhibit PDF would open here.]"
        );
      case "delivery-records":
        return (
          "DELIVERY AND PERFORMANCE RECORDS ? Case " +
          number +
          "\n\nIncludes shipping proofs, repository/access logs, milestone checklists, " +
          "and incomplete-work documentation tied to the agreement.\n\n" +
          summary +
          "\n\n[Demo preview ? performance PDF would open here.]"
        );
      case "counterparty-response":
        return (
          "COUNTERPARTY RESPONSE ? Case " +
          number +
          "\n\nRespondent: " +
          counterparty +
          "\n\nTypical contents: answer to claim, affirmative defenses, " +
          "performance narrative, and attached exhibits.\n\n" +
          "[Demo preview ? response PDF would open here.]"
        );
      case "demand-letter":
        return (
          "DEMAND LETTER ? Case " +
          number +
          "\n\nPre-filing demand from Claimant to " +
          counterparty +
          " regarding: " +
          title +
          ".\n\nMay include cure period, refund request, and settlement proposals " +
          "before panel filing.\n\n[Demo preview ? demand PDF would open here.]"
        );
      default:
        return "Preview unavailable for this file.";
    }
  }

  function closeFilePreview() {
    if (el.filePreview) el.filePreview.hidden = true;
    document.querySelectorAll(".ic-file-row.is-active").forEach(function (row) {
      row.classList.remove("is-active");
    });
  }

  function openFilePreview(fileId) {
    var file = null;
    for (var i = 0; i < CASE_FILE_PACK.length; i++) {
      if (CASE_FILE_PACK[i].id === fileId) {
        file = CASE_FILE_PACK[i];
        break;
      }
    }
    if (!file || !el.filePreview) return;

    document.querySelectorAll(".ic-file-row").forEach(function (row) {
      row.classList.toggle("is-active", row.getAttribute("data-file-id") === fileId);
    });

    if (el.previewType) el.previewType.textContent = file.ext;
    if (el.previewName) el.previewName.textContent = fileDisplayName(file);
    if (el.previewMeta) {
      el.previewMeta.textContent =
        file.group + " ? " + file.desc + " ? demo preview for panel review";
    }
    if (el.previewBody) el.previewBody.textContent = filePreviewBody(file);
    el.filePreview.hidden = false;
    el.filePreview.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderCaseFiles() {
    if (!el.files) return;
    el.files.innerHTML = "";
    CASE_FILE_PACK.forEach(function (file) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ic-file-row";
      btn.setAttribute("data-file-id", file.id);
      btn.setAttribute(
        "aria-label",
        "Open " + file.name + " (" + file.ext + ")"
      );

      var ext = document.createElement("span");
      ext.className = "ic-file-ext";
      ext.setAttribute("data-kind", file.kind);
      ext.textContent = file.ext;

      var main = document.createElement("span");
      main.className = "ic-file-main";
      var name = document.createElement("span");
      name.className = "ic-file-name";
      name.textContent = fileDisplayName(file);
      var desc = document.createElement("span");
      desc.className = "ic-file-desc";
      desc.textContent = file.name + " ? " + file.desc;
      main.appendChild(name);
      main.appendChild(desc);

      var group = document.createElement("span");
      group.className = "ic-file-group";
      group.textContent = file.group;

      btn.appendChild(ext);
      btn.appendChild(main);
      btn.appendChild(group);
      btn.addEventListener("click", function () {
        openFilePreview(file.id);
      });
      li.appendChild(btn);
      el.files.appendChild(li);
    });
  }

  function hashSeed(str) {
    var h = 0;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (ch) {
      return (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[
          ch
        ] || ch
      );
    });
  }

  function caseSeed() {
    if (!caseItem) return 1;
    return hashSeed(caseItem.caseNumber || caseItem.id || "case");
  }

  function partyWallets(seed) {
    return {
      claimant:
        "0x" +
        (seed.toString(16) + "a91c4f2e").slice(0, 4) +
        "?" +
        ((seed * 7).toString(16) + "4f2e").slice(0, 4),
      respondent:
        "0x" +
        ((seed * 3).toString(16) + "7bc191d0").slice(0, 4) +
        "?" +
        ((seed * 11).toString(16) + "91d0").slice(0, 4),
    };
  }

  function formatAccountCreated(iso) {
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return "?";
    }
  }

  function accountCreatedIso(seed, offsetYears) {
    var year = 2020 + (seed % 5) + (offsetYears || 0);
    var month = 1 + ((seed >> 2) % 12);
    var day = 1 + ((seed >> 5) % 27);
    return new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).toISOString();
  }

  function pickPartyName(seed, names) {
    return names[seed % names.length];
  }

  function buildCaseParties() {
    var seed = caseSeed();
    var wallets = partyWallets(seed);
    var claimantNames = [
      "Avery Chen",
      "Riley Brooks",
      "Jordan Hale",
      "Casey Nguyen",
      "Morgan Ellis",
    ];
    var respondentNames = [
      "Quinn Sato",
      "Taylor Okonkwo",
      "Reese Alvarez",
      "Cameron Patel",
      "Skyler Kim",
    ];
    var claimantEmojis = ["??", "??", "???", "??", "??"];
    var respondentEmojis = ["??", "??", "???", "??", "??"];
    var tiers = ["green", "blue", "purple", "yellow"];

    var claimantCred = {
      tier: tiers[seed % tiers.length],
      stars: 2 + (seed % 6),
    };
    var respondentCred = {
      tier: tiers[(seed + 2) % tiers.length],
      stars: 1 + ((seed * 3) % 7),
    };

    return [
      {
        role: "Claimant",
        id: "party-claimant-" + (caseItem.caseNumber || caseItem.id || "case"),
        name: pickPartyName(seed, claimantNames),
        emoji: claimantEmojis[seed % claimantEmojis.length],
        wallet: wallets.claimant,
        credibility: claimantCred,
        accountCreated: accountCreatedIso(seed, 0),
        handle: "@" + pickPartyName(seed, claimantNames).split(" ")[0].toLowerCase(),
      },
      {
        role: "Respondent",
        id: "party-respondent-" + (caseItem.caseNumber || caseItem.id || "case"),
        name: pickPartyName(seed * 11, respondentNames),
        emoji: respondentEmojis[(seed * 3) % respondentEmojis.length],
        wallet: wallets.respondent,
        credibility: respondentCred,
        accountCreated: accountCreatedIso(seed * 5, 1),
        handle:
          "@" +
          pickPartyName(seed * 11, respondentNames).split(" ")[0].toLowerCase(),
      },
    ];
  }

  function reputationStatRow(label, value, note) {
    return (
      '<div class="ic-stat">' +
      "<dt>" +
      escapeHtml(label) +
      (note
        ? '<span class="ic-rep-stat-note">' + escapeHtml(note) + "</span>"
        : "") +
      "</dt>" +
      "<dd>" +
      escapeHtml(String(value)) +
      "</dd></div>"
    );
  }

  function reputationGroupHtml(title, defs, stats) {
    if (!defs || !defs.length) return "";
    return (
      '<div class="ic-rep-section">' +
      '<h3 class="ic-rep-section-title">' +
      escapeHtml(title) +
      "</h3>" +
      '<dl class="ic-rep-stats">' +
      defs
        .map(function (def) {
          var count = stats[def.id] || 0;
          var unit = def.unit || "";
          var value = count + (unit ? " " + unit : "");
          return reputationStatRow(def.label, value, def.description || "");
        })
        .join("") +
      "</dl></div>"
    );
  }

  function reputationReportBodyHtml(party) {
    var badges = window.StarlingProfileBadges;
    var stats = badges && badges.buildStats ? badges.buildStats(party) : {};
    var credHtml =
      window.StarlingCredibility &&
      window.StarlingCredibility.renderCredibilityBadgeHtml
        ? window.StarlingCredibility.renderCredibilityBadgeHtml(
            party.credibility,
            "sm"
          )
        : "";
    var credLabel =
      window.StarlingCredibility && window.StarlingCredibility.getLabel
        ? window.StarlingCredibility.getLabel(party.credibility)
        : "";

    var overview =
      '<div class="ic-rep-section">' +
      '<h3 class="ic-rep-section-title">Account overview</h3>' +
      '<dl class="ic-rep-stats">' +
      reputationStatRow(
        "Account created",
        formatAccountCreated(party.accountCreated),
        "Date this platform account was opened."
      ) +
      reputationStatRow(
        "Platform handle",
        party.handle,
        "Public handle associated with this party."
      ) +
      reputationStatRow(
        "Wallet address",
        party.wallet,
        "On-chain identity linked to this dispute."
      ) +
      reputationStatRow(
        "Credibility",
        credLabel || "?",
        "Starling credibility tier earned from completed deals and peer trust."
      ) +
      "</dl></div>";

    var endorsementDefs =
      badges && badges.ENDORSEMENTS ? badges.ENDORSEMENTS.slice() : [];
    var recordDefs = badges && badges.RECORD ? badges.RECORD.slice() : [];
    var achievementDefs =
      badges && badges.ACHIEVEMENTS ? badges.ACHIEVEMENTS : [];

    var peerHighlight = "";
    if (stats && typeof stats.honest === "number") {
      peerHighlight =
        '<div class="ic-rep-section">' +
        '<h3 class="ic-rep-section-title">Credibility signals</h3>' +
        '<dl class="ic-rep-stats">' +
        reputationStatRow(
          "Honest votes",
          stats.honest + " votes",
          "Peers voted that this person is straight with the group, even when it costs them."
        ) +
        reputationStatRow(
          "Disputes involved",
          (stats.disputesInvolved || 0) + " disputes",
          "Arbitrations they were named in, as either the claimant or the respondent."
        ) +
        reputationStatRow(
          "Disputes won",
          (stats.disputesWon || 0) + " disputes",
          "Arbitrations that were decided in their favour."
        ) +
        reputationStatRow(
          "Disputes lost",
          (stats.disputesLost || 0) + " disputes",
          "Arbitrations that were decided against them."
        ) +
        "</dl></div>";
      endorsementDefs = endorsementDefs.filter(function (def) {
        return def.id !== "honest";
      });
      recordDefs = recordDefs.filter(function (def) {
        return (
          def.id !== "disputesInvolved" &&
          def.id !== "disputesWon" &&
          def.id !== "disputesLost"
        );
      });
    }

    return (
      '<div class="ic-rep-doc-body-bar">' +
      '<div class="ic-rep-avatar" aria-hidden="true">' +
      escapeHtml(party.emoji) +
      "</div>" +
      '<div class="ic-rep-identity">' +
      '<p class="ic-rep-role">' +
      escapeHtml(party.role) +
      " reputation report</p>" +
      '<h3 class="ic-rep-name">' +
      escapeHtml(party.name) +
      "</h3>" +
      '<p class="ic-rep-wallet">' +
      escapeHtml(party.wallet) +
      "</p>" +
      "</div>" +
      (credHtml ? '<div class="ic-rep-cred">' + credHtml + "</div>" : "") +
      "</div>" +
      overview +
      peerHighlight +
      reputationGroupHtml("Peer endorsements", endorsementDefs, stats) +
      reputationGroupHtml("Deal & dispute record", recordDefs, stats) +
      reputationGroupHtml("Roles & achievements", achievementDefs, stats)
    );
  }

  function reputationDocHtml(party, caseNumber) {
    var roleKey = String(party.role || "").toLowerCase();
    var docId = "ic-rep-doc-" + roleKey;
    var panelId = docId + "-panel";
    var fileLabel =
      (caseNumber ? caseNumber + "_" : "") +
      roleKey +
      "_reputation.pdf";
    return (
      '<li class="ic-rep-doc" data-party-role="' +
      escapeHtml(roleKey) +
      '" id="' +
      escapeHtml(docId) +
      '">' +
      '<button type="button" class="ic-rep-doc-toggle" aria-expanded="false" aria-controls="' +
      escapeHtml(panelId) +
      '" id="' +
      escapeHtml(docId) +
      '-btn">' +
      '<span class="ic-rep-doc-ext" data-role="' +
      escapeHtml(roleKey) +
      '">PDF</span>' +
      '<span class="ic-rep-doc-main">' +
      '<span class="ic-rep-doc-label">' +
      escapeHtml(party.role) +
      "</span>" +
      '<span class="ic-rep-doc-name">' +
      escapeHtml(party.name) +
      " ? reputation report</span>" +
      '<span class="ic-rep-doc-desc">' +
      escapeHtml(fileLabel) +
      " ? account history, honesty votes, dispute record</span>" +
      "</span>" +
      '<span class="ic-rep-doc-meta">' +
      "<span>" +
      escapeHtml(party.role) +
      "</span>" +
      '<span class="ic-rep-doc-chevron" aria-hidden="true"></span>' +
      "</span>" +
      "</button>" +
      '<div class="ic-rep-doc-body" id="' +
      escapeHtml(panelId) +
      '" role="region" aria-labelledby="' +
      escapeHtml(docId) +
      '-btn" hidden>' +
      reputationReportBodyHtml(party) +
      "</div></li>"
    );
  }

  function setReputationDocOpen(doc, open) {
    if (!doc) return;
    var btn = doc.querySelector(".ic-rep-doc-toggle");
    var body = doc.querySelector(".ic-rep-doc-body");
    doc.classList.toggle("is-open", !!open);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (body) body.hidden = !open;
  }

  function bindReputationDocs(list) {
    if (!list || list.getAttribute("data-rep-bound") === "1") return;
    list.setAttribute("data-rep-bound", "1");
    list.addEventListener("click", function (event) {
      var btn = event.target.closest(".ic-rep-doc-toggle");
      if (!btn || !list.contains(btn)) return;
      var doc = btn.closest(".ic-rep-doc");
      if (!doc) return;
      var willOpen = !doc.classList.contains("is-open");
      setReputationDocOpen(doc, willOpen);
    });
  }

  function renderReputationReports() {
    var list = $("ic-reputation-list");
    if (!list) return;
    bindReputationDocs(list);
    if (!caseItem) {
      list.innerHTML =
        '<li class="ic-rep-empty">Load a case to view party reputation documents.</li>';
      return;
    }
    var parties = buildCaseParties();
    var ws = ensureWorkspace(caseItem);
    if (parties[0]) ws.fields.partyClaimant = parties[0].wallet;
    if (parties[1]) ws.fields.partyRespondent = parties[1].wallet;
    var caseNumber = caseItem.caseNumber || "";
    list.innerHTML = parties
      .map(function (party) {
        return reputationDocHtml(party, caseNumber);
      })
      .join("");
  }

  var CHAT_ROLES = ["claimant", "respondent"];

  var CHAT_SEEDS = {
    claimant:
      "Thank you for taking the case. I have uploaded everything I kept from the deal ? " +
      "tell me what else you need and I will send it over.",
    respondent:
      "I received the notice. I do not agree with how the claim describes what happened, " +
      "and I can share my own records whenever you are ready.",
  };

  function partyByRole(role) {
    var parties = buildCaseParties();
    for (var i = 0; i < parties.length; i++) {
      if (String(parties[i].role).toLowerCase() === role) return parties[i];
    }
    return null;
  }

  function formatChatTime(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    var time = date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    var today = new Date();
    var sameDay =
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate();
    if (sameDay) return time;
    return (
      date.toLocaleDateString("en-US", { day: "numeric", month: "short" }) +
      " ? " +
      time
    );
  }

  function seedChatThread(role) {
    var ws = ensureWorkspace(caseItem);
    var thread = ws.messages[role];
    if (thread.length) return thread;
    var seed = caseSeed() + (role === "respondent" ? 37 : 11);
    var sentAt = new Date();
    sentAt.setDate(sentAt.getDate() - (1 + (seed % 3)));
    sentAt.setHours(9 + (seed % 8), seed % 60, 0, 0);
    thread.push({
      from: "party",
      text: CHAT_SEEDS[role],
      at: sentAt.toISOString(),
    });
    return thread;
  }

  function chatMessageHtml(message, party) {
    var outgoing = message.from === "arbitrator";
    var author = outgoing ? "Arbitration panel" : party ? party.name : "Party";
    return (
      '<div class="ic-chat-msg ic-chat-msg--' +
      (outgoing ? "out" : "in") +
      '">' +
      '<span class="ic-chat-msg-author">' +
      escapeHtml(author) +
      "</span>" +
      escapeHtml(message.text) +
      '<span class="ic-chat-msg-time">' +
      escapeHtml(formatChatTime(message.at)) +
      "</span>" +
      "</div>"
    );
  }

  function renderChatThread(role) {
    var threadEl = $("ic-chat-" + role + "-thread");
    if (!threadEl || !caseItem) return;
    var party = partyByRole(role);
    var messages = seedChatThread(role);
    if (!messages.length) {
      threadEl.innerHTML =
        '<p class="ic-chat-empty">No messages yet. Open the conversation with a question.</p>';
      return;
    }
    threadEl.innerHTML = messages
      .map(function (message) {
        return chatMessageHtml(message, party);
      })
      .join("");
    threadEl.scrollTop = threadEl.scrollHeight;
  }

  function renderPartyChats() {
    if (!caseItem) return;
    CHAT_ROLES.forEach(function (role) {
      var party = partyByRole(role);
      var nameEl = $("ic-chat-" + role + "-name");
      var walletEl = $("ic-chat-" + role + "-wallet");
      var avatarEl = $("ic-chat-" + role + "-avatar");
      if (party) {
        if (nameEl) nameEl.textContent = party.name;
        if (walletEl) walletEl.textContent = party.wallet;
        if (avatarEl) avatarEl.textContent = party.emoji;
      }
      renderChatThread(role);
    });
  }

  function sendPartyMessage(role, text) {
    var body = String(text || "").trim();
    if (!body || !caseItem) return;
    pushHistory();
    var ws = ensureWorkspace(caseItem);
    ws.messages[role].push({
      from: "arbitrator",
      text: body,
      at: new Date().toISOString(),
    });
    renderChatThread(role);
    setDirty(true);
    var party = partyByRole(role);
    showToast(
      "Message sent to the " + role + (party ? " (" + party.name + ")." : ".")
    );
  }

  function autoGrowChatInput(input) {
    if (!input) return;
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 120) + "px";
  }

  function bindPartyChats() {
    document.querySelectorAll(".ic-chat-composer").forEach(function (form) {
      var role = form.getAttribute("data-party-role");
      var input = form.querySelector(".ic-chat-input");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!input) return;
        sendPartyMessage(role, input.value);
        input.value = "";
        autoGrowChatInput(input);
        input.focus();
      });
      if (!input) return;
      input.addEventListener("input", function () {
        autoGrowChatInput(input);
      });
      input.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" || event.shiftKey) return;
        event.preventDefault();
        sendPartyMessage(role, input.value);
        input.value = "";
        autoGrowChatInput(input);
      });
    });
  }

  function rulingLinkForCase() {
    var number =
      (caseItem && (caseItem.caseNumber || caseItem.id)) || "case";
    return "https://starling.app/rulings/" + encodeURIComponent(String(number));
  }

  function defaultFinalMessageDraft(role) {
    var party = partyByRole(role) || {
      name: role === "claimant" ? "Claimant" : "Respondent",
      role: role === "claimant" ? "Claimant" : "Respondent",
    };
    var firstName = String(party.name || "there").split(" ")[0];
    var advice =
      role === "claimant"
        ? [
            "? Confirm acceptance criteria in writing before funds move or work continues.",
            "? Keep a dated trail of delivery milestones, notices, and replies.",
            "? Escalate disagreements early while records are still complete.",
          ].join("\n")
        : [
            "? Document scope changes and get written approval before extra work.",
            "? Tie escrow releases to clear, measurable deliverables.",
            "? Reply promptly to notices so misunderstandings do not harden into claims.",
          ].join("\n");

    return (
      "Hello " +
      firstName +
      ",\n\n" +
      "The arbitration panel has issued its final ruling on this matter. " +
      "You can review the complete decision here:\n" +
      rulingLinkForCase() +
      "\n\n" +
      "To help avoid a similar dispute in the future, we recommend:\n" +
      advice +
      "\n\n" +
      "If you have questions about compliance with the award, reply in this thread.\n\n" +
      "? Arbitration panel"
    );
  }

  function finalMsgFieldKey(role) {
    return role === "respondent" ? "finalMsgRespondent" : "finalMsgClaimant";
  }

  function finalMsgSentKey(role) {
    return role === "respondent"
      ? "finalMsgRespondentSent"
      : "finalMsgClaimantSent";
  }

  function finalMsgInputId(role) {
    return role === "respondent"
      ? "ic-final-msg-respondent"
      : "ic-final-msg-claimant";
  }

  function renderFinalMessages() {
    var root = $("ic-final-msg-grid");
    if (!root || !caseItem) return;
    var ws = ensureWorkspace(caseItem);
    var fields = ws.fields || {};

    CHAT_ROLES.forEach(function (role) {
      var party = partyByRole(role);
      var nameEl = $("ic-final-msg-" + role + "-name");
      var walletEl = $("ic-final-msg-" + role + "-wallet");
      var avatarEl = $("ic-final-msg-" + role + "-avatar");
      var sentEl = $("ic-final-msg-" + role + "-sent");
      var input = $(finalMsgInputId(role));
      var sent = !!fields[finalMsgSentKey(role)];

      if (party) {
        if (nameEl) nameEl.textContent = party.name;
        if (walletEl) walletEl.textContent = party.wallet;
        if (avatarEl) avatarEl.textContent = party.emoji;
      }

      if (input) {
        var saved = fields[finalMsgFieldKey(role)] || "";
        if (!saved && !sent) {
          input.value = defaultFinalMessageDraft(role);
        } else if (document.activeElement !== input) {
          input.value = saved || input.value || defaultFinalMessageDraft(role);
        }
        input.disabled = sent;
      }

      if (sentEl) sentEl.hidden = !sent;

      var card = root.querySelector('.ic-final-msg[data-party-role="' + role + '"]');
      if (card) {
        card.classList.toggle("is-sent", sent);
        var sendBtn = card.querySelector("[data-final-msg-send]");
        var draftBtn = card.querySelector("[data-final-msg-template]");
        if (sendBtn) sendBtn.disabled = sent;
        if (draftBtn) draftBtn.disabled = sent;
      }
    });
  }

  function applyFinalMessageTemplate(role) {
    var input = $(finalMsgInputId(role));
    if (!input || input.disabled) return;
    input.value = defaultFinalMessageDraft(role);
    setDirty(true);
    input.focus();
  }

  function sendFinalPartyMessage(role) {
    if (!caseItem) return;
    var key = String(role || "").toLowerCase();
    if (key !== "claimant" && key !== "respondent") return;
    var ws = ensureWorkspace(caseItem);
    if (!ws.fields) ws.fields = {};
    if (ws.fields[finalMsgSentKey(key)]) {
      showToast("The final message to the " + key + " was already sent.");
      return;
    }
    var input = $(finalMsgInputId(key));
    var body = input ? String(input.value || "").trim() : "";
    if (!body) {
      showToast("Write a message before sending.");
      return;
    }
    pushHistory();
    ws.fields[finalMsgFieldKey(key)] = body;
    ws.fields[finalMsgSentKey(key)] = true;
    ws.messages[key].push({
      from: "arbitrator",
      text: body,
      at: new Date().toISOString(),
    });
    renderChatThread(key);
    renderFinalMessages();
    setDirty(true);
    var party = partyByRole(key);
    showToast(
      "Final message sent to the " +
        key +
        (party ? " (" + party.name + ")." : ".")
    );
  }

  function bindFinalMessages() {
    var root = $("ic-final-msg-grid");
    if (!root || root.getAttribute("data-bound") === "1") return;
    root.setAttribute("data-bound", "1");
    root.addEventListener("click", function (event) {
      var templateBtn = event.target.closest("[data-final-msg-template]");
      if (templateBtn && root.contains(templateBtn) && !templateBtn.disabled) {
        applyFinalMessageTemplate(templateBtn.getAttribute("data-final-msg-template"));
        return;
      }
      var sendBtn = event.target.closest("[data-final-msg-send]");
      if (sendBtn && root.contains(sendBtn) && !sendBtn.disabled) {
        sendFinalPartyMessage(sendBtn.getAttribute("data-final-msg-send"));
      }
    });
    root.addEventListener("input", function (event) {
      var input = event.target.closest(".ic-final-msg-input");
      if (!input || !root.contains(input)) return;
      setDirty(true);
    });
  }

  function setDissentOpen(open) {
    var block = $("block-dissent");
    var closed = $("ic-dissent-closed");
    var panel = $("ic-dissent-panel");
    var isOpen = !!open;
    if (block) {
      block.classList.toggle("is-collapsed", !isOpen);
      block.classList.toggle("is-open", isOpen);
    }
    if (closed) closed.hidden = isOpen;
    if (panel) panel.hidden = !isOpen;
    if (caseItem) {
      var ws = ensureWorkspace(caseItem);
      if (!ws.fields) ws.fields = {};
      ws.fields.dissentOpen = isOpen;
    }
  }

  function bindDissent() {
    var openBtn = $("ic-dissent-open");
    var removeBtn = $("ic-dissent-remove");
    if (openBtn && openBtn.getAttribute("data-bound") !== "1") {
      openBtn.setAttribute("data-bound", "1");
      openBtn.addEventListener("click", function () {
        pushHistory();
        setDissentOpen(true);
        setDirty(true);
        var input = $("ic-dissent-text");
        if (input) {
          input.focus();
        }
      });
    }
    if (removeBtn && removeBtn.getAttribute("data-bound") !== "1") {
      removeBtn.setAttribute("data-bound", "1");
      removeBtn.addEventListener("click", function () {
        pushHistory();
        var input = $("ic-dissent-text");
        if (input) input.value = "";
        if (caseItem) {
          var ws = ensureWorkspace(caseItem);
          if (!ws.fields) ws.fields = {};
          ws.fields.dissentText = "";
        }
        setDissentOpen(false);
        setDirty(true);
        showToast("Dissenting opinion removed.");
      });
    }
  }

  function clampEthicsRating(value) {
    var n = parseInt(value, 10);
    if (isNaN(n)) return 0;
    return Math.max(0, Math.min(5, n));
  }

  function ethicsFieldKey(role, metric) {
    var party = role === "respondent" ? "Respondent" : "Claimant";
    var kind = metric === "trust" ? "Trust" : "Ethics";
    return "ethics" + party + kind;
  }

  function ethicsReviewFieldKey(role) {
    return role === "respondent"
      ? "ethicsRespondentReview"
      : "ethicsClaimantReview";
  }

  function ethicsReviewInputId(role) {
    return role === "respondent"
      ? "ic-ethics-review-respondent"
      : "ic-ethics-review-claimant";
  }

  function syncEthicsReviewsToFields() {
    if (!caseItem) return;
    var ws = ensureWorkspace(caseItem);
    if (!ws.fields) ws.fields = {};
    CHAT_ROLES.forEach(function (role) {
      var input = $(ethicsReviewInputId(role));
      if (input) ws.fields[ethicsReviewFieldKey(role)] = input.value || "";
    });
  }

  function ethicsRatingLabel(value) {
    var n = clampEthicsRating(value);
    if (!n) return "Not rated";
    return n + " / 5";
  }

  function ethicsStarsHtml(role, metric, value) {
    var rating = clampEthicsRating(value);
    var stars = "";
    for (var i = 1; i <= 5; i++) {
      stars +=
        '<button type="button" class="ic-ethics-star' +
        (i <= rating ? " is-active" : "") +
        '" data-ethics-role="' +
        escapeHtml(role) +
        '" data-ethics-metric="' +
        escapeHtml(metric) +
        '" data-ethics-value="' +
        i +
        '" aria-label="' +
        i +
        " star" +
        (i === 1 ? "" : "s") +
        '">' +
        "?" +
        "</button>";
    }
    return (
      '<div class="ic-ethics-stars" role="group" aria-label="' +
      escapeHtml(metric === "trust" ? "Trustworthiness" : "Business ethics") +
      ' rating">' +
      stars +
      "</div>"
    );
  }

  function ethicsCardHtml(party, fields) {
    var role = String(party.role || "").toLowerCase();
    var ethics = clampEthicsRating(fields[ethicsFieldKey(role, "ethics")]);
    var trust = clampEthicsRating(fields[ethicsFieldKey(role, "trust")]);
    var review = fields[ethicsReviewFieldKey(role)] || "";
    var reviewId = ethicsReviewInputId(role);
    return (
      '<article class="ic-ethics-card" data-party-role="' +
      escapeHtml(role) +
      '">' +
      '<div class="ic-ethics-card-head">' +
      '<span class="ic-ethics-avatar" aria-hidden="true">' +
      escapeHtml(party.emoji || "??") +
      "</span>" +
      '<div class="ic-ethics-meta">' +
      '<span class="ic-ethics-role">' +
      escapeHtml(party.role) +
      "</span>" +
      '<strong class="ic-ethics-name">' +
      escapeHtml(party.name) +
      "</strong>" +
      '<span class="ic-ethics-wallet">' +
      escapeHtml(party.wallet || "") +
      "</span></div></div>" +
      '<div class="ic-ethics-row">' +
      '<div class="ic-ethics-row-label">' +
      "<span>Business ethics</span>" +
      '<span class="ic-ethics-row-value" data-ethics-label="' +
      escapeHtml(role) +
      '-ethics">' +
      escapeHtml(ethicsRatingLabel(ethics)) +
      "</span></div>" +
      ethicsStarsHtml(role, "ethics", ethics) +
      "</div>" +
      '<div class="ic-ethics-row">' +
      '<div class="ic-ethics-row-label">' +
      "<span>Trustworthiness</span>" +
      '<span class="ic-ethics-row-value" data-ethics-label="' +
      escapeHtml(role) +
      '-trust">' +
      escapeHtml(ethicsRatingLabel(trust)) +
      "</span></div>" +
      ethicsStarsHtml(role, "trust", trust) +
      "</div>" +
      '<div class="ic-ethics-review">' +
      '<label class="ic-ethics-review-label" for="' +
      escapeHtml(reviewId) +
      '">Written review</label>' +
      '<textarea class="ic-ethics-review-input" id="' +
      escapeHtml(reviewId) +
      '" name="ethics-review-' +
      escapeHtml(role) +
      '" rows="4" data-ethics-review="' +
      escapeHtml(role) +
      '" placeholder="Share notes for other arbitrators about this party?s conduct, reliability, and how they handled the dispute?">' +
      escapeHtml(review) +
      "</textarea></div></article>"
    );
  }

  function renderEthicsRatings() {
    var grid = $("ic-ethics-grid");
    if (!grid) return;
    if (!caseItem) {
      grid.innerHTML =
        '<p class="ic-poll-locked">Load a case to rate the parties.</p>';
      return;
    }
    syncEthicsReviewsToFields();
    var fields = ensureWorkspace(caseItem).fields || {};
    grid.innerHTML = buildCaseParties()
      .map(function (party) {
        return ethicsCardHtml(party, fields);
      })
      .join("");
  }

  function setEthicsRating(role, metric, value) {
    if (!caseItem) return;
    var key = String(role || "").toLowerCase();
    var kind = String(metric || "").toLowerCase();
    if (key !== "claimant" && key !== "respondent") return;
    if (kind !== "ethics" && kind !== "trust") return;
    var rating = clampEthicsRating(value);
    pushHistory();
    syncEthicsReviewsToFields();
    var ws = ensureWorkspace(caseItem);
    if (!ws.fields) ws.fields = {};
    ws.fields[ethicsFieldKey(key, kind)] = rating;
    renderEthicsRatings();
    setDirty(true);
    var party = partyByRole(key);
    var label = kind === "trust" ? "trustworthiness" : "business ethics";
    showToast(
      (party ? party.name : key) +
        ": " +
        label +
        " set to " +
        rating +
        " / 5."
    );
  }

  function bindEthicsRatings() {
    var grid = $("ic-ethics-grid");
    if (!grid || grid.getAttribute("data-bound") === "1") return;
    grid.setAttribute("data-bound", "1");
    grid.addEventListener("click", function (event) {
      var star = event.target.closest("[data-ethics-value]");
      if (!star || !grid.contains(star)) return;
      setEthicsRating(
        star.getAttribute("data-ethics-role"),
        star.getAttribute("data-ethics-metric"),
        star.getAttribute("data-ethics-value")
      );
    });
    grid.addEventListener("input", function (event) {
      var input = event.target.closest("[data-ethics-review]");
      if (!input || !grid.contains(input) || !caseItem) return;
      var role = input.getAttribute("data-ethics-review");
      var ws = ensureWorkspace(caseItem);
      if (!ws.fields) ws.fields = {};
      ws.fields[ethicsReviewFieldKey(role)] = input.value || "";
      setDirty(true);
    });
  }

  function ensureReadyToSign() {
    var ws = ensureWorkspace(caseItem);
    return ws.readyToSign;
  }

  function panelRoster() {
    var self = currentArbitrator();
    var seen = {};
    var list = [];
    function add(member) {
      if (!member || !member.id || seen[member.id]) return;
      seen[member.id] = true;
      list.push({
        id: member.id,
        name: member.name || "Arbitrator",
        emoji: member.emoji || "??",
        rank: member.rank || "arbitrator",
      });
    }
    add(self);
    panelMemberPool().forEach(add);
    return list;
  }

  function seedReadyVotes() {
    var ready = ensureReadyToSign();
    var self = currentArbitrator();
    var others = panelRoster().filter(function (member) {
      return member.id !== self.id;
    });
    if (!others.length) return ready.votes;

    var existing = {};
    ready.votes.forEach(function (vote) {
      if (vote && vote.voterId) existing[vote.voterId] = true;
    });

    var rosterSize = panelRoster().length;
    var needed = Math.floor(rosterSize / 2) + 1;
    var seedCount = Math.max(0, Math.min(others.length, needed - 1));
    others.slice(0, seedCount).forEach(function (member, index) {
      if (existing[member.id]) return;
      var at = new Date();
      at.setHours(at.getHours() - (2 + index));
      ready.votes.push({
        voterId: member.id,
        voterName: member.name,
        voterEmoji: member.emoji,
        at: at.toISOString(),
      });
    });
    return ready.votes;
  }

  function findSelfReadyVote() {
    var self = currentArbitrator();
    var votes = ensureReadyToSign().votes || [];
    for (var i = 0; i < votes.length; i++) {
      if (votes[i].voterId === self.id) return votes[i];
    }
    return null;
  }

  function readySignThreshold() {
    return Math.floor(panelRoster().length / 2) + 1;
  }

  function isSignUnlocked() {
    if (!caseItem) return false;
    seedReadyVotes();
    return ensureReadyToSign().votes.length >= readySignThreshold();
  }

  function updateSignStepLock() {
    var unlocked = !caseItem || isSignUnlocked();
    document.querySelectorAll('.ic-step[data-stage="sign"]').forEach(function (btn) {
      btn.classList.toggle("is-locked", !unlocked);
      btn.setAttribute("aria-disabled", unlocked ? "false" : "true");
      btn.title = unlocked
        ? "Sign"
        : "Locked until more than half the panel marks Ready to sign";
    });
  }

  function renderReadyToSign() {
    var bars = document.querySelectorAll("[data-ready-bar]");
    if (!bars.length) return;
    if (!caseItem) {
      bars.forEach(function (bar) {
        var status = bar.querySelector("[data-ready-status]");
        if (status) {
          status.textContent = "Load a case to continue to signing.";
        }
        bar.classList.add("is-waiting");
        bar.classList.remove("is-unlocked");
      });
      updateSignStepLock();
      return;
    }

    seedReadyVotes();
    var votes = ensureReadyToSign().votes || [];
    var total = panelRoster().length;
    var count = votes.length;
    var needed = readySignThreshold();
    var unlocked = count >= needed;
    var remaining = Math.max(0, needed - count);
    var statusText = unlocked
      ? count +
        " of " +
        total +
        " ready ? majority reached (" +
        needed +
        ")"
      : count +
        " of " +
        total +
        " ready ? need " +
        remaining +
        " more for a majority (" +
        needed +
        ")";

    bars.forEach(function (bar) {
      bar.classList.toggle("is-unlocked", unlocked);
      bar.classList.toggle("is-waiting", !unlocked);
      var status = bar.querySelector("[data-ready-status]");
      if (status) status.textContent = statusText;
    });
    updateSignStepLock();
  }

  function continueToSign() {
    if (!caseItem) return;
    seedReadyVotes();
    var self = currentArbitrator();
    var ready = ensureReadyToSign();
    var existing = findSelfReadyVote();
    var wasUnlocked = isSignUnlocked();

    if (!existing) {
      pushHistory();
      ready.votes.push({
        voterId: self.id,
        voterName: self.name,
        voterEmoji: self.emoji,
        at: new Date().toISOString(),
      });
      setDirty(true);
    }

    renderReadyToSign();

    if (isSignUnlocked()) {
      if (!wasUnlocked) {
        showToast("Majority ready ? opening Sign.");
      }
      setStage("sign");
      return;
    }

    var remaining = Math.max(0, readySignThreshold() - ensureReadyToSign().votes.length);
    showToast(
      existing
        ? "Still need " + remaining + " more for a majority."
        : "Marked ready. Need " + remaining + " more for a majority."
    );
  }

  function bindReadyToSign() {
    var root = document.querySelector('[data-stage-panel="discussion"]');
    if (!root || root.getAttribute("data-ready-bound") === "1") return;
    root.setAttribute("data-ready-bound", "1");
    root.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-ready-continue]");
      if (!btn || !root.contains(btn)) return;
      continueToSign();
    });
  }

  function currentArbitrator() {
    var session =
      window.StarlingSession && window.StarlingSession.getUser
        ? window.StarlingSession.getUser()
        : null;
    var selfId =
      (session && session.id) ||
      (window.StarlingArbitrationRooms &&
        window.StarlingArbitrationRooms.CURRENT_USER_ID) ||
      "u-self";
    if (team && Array.isArray(team.members)) {
      for (var i = 0; i < team.members.length; i++) {
        if (team.members[i] && team.members[i].id === selfId) {
          return {
            id: team.members[i].id,
            name: team.members[i].name || (session && session.name) || "You",
            emoji: team.members[i].emoji || "??",
            rank: team.members[i].rank || "arbitrator",
          };
        }
      }
    }
    return {
      id: selfId,
      name: (session && session.name) || "You",
      emoji: "??",
      rank: "arbitrator",
    };
  }

  function formatRankLabel(rank) {
    var raw = String(rank || "arbitrator").replace(/-/g, " ");
    return raw.replace(/\b\w/g, function (ch) {
      return ch.toUpperCase();
    });
  }

  function formatCommentTime(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function panelMemberPool() {
    if (team && Array.isArray(team.members) && team.members.length) {
      return team.members.filter(function (member) {
        return member && member.id;
      });
    }
    return [
      {
        id: "u-arb-alex",
        name: "Alex Rivera",
        emoji: "??",
        rank: "senior-representative",
      },
      {
        id: "u-arb-morgan",
        name: "Morgan Lee",
        emoji: "??",
        rank: "representative",
      },
      {
        id: "u-arb-samira",
        name: "Samira Okonkwo",
        emoji: "???",
        rank: "community-representative",
      },
    ];
  }

  function seedPanelComments() {
    var ws = ensureWorkspace(caseItem);
    if (ws.panelComments.length) return ws.panelComments;
    var self = currentArbitrator();
    var pool = panelMemberPool().filter(function (member) {
      return member.id !== self.id;
    });
    if (!pool.length) return ws.panelComments;

    var first = pool[caseSeed() % pool.length];
    var second = pool[(caseSeed() + 2) % pool.length];
    var t1 = new Date();
    t1.setHours(t1.getHours() - (6 + (caseSeed() % 10)));
    var t2 = new Date();
    t2.setHours(t2.getHours() - (2 + (caseSeed() % 4)));

    ws.panelComments.push({
      id: "pc-seed-1",
      authorId: first.id,
      authorName: first.name,
      authorEmoji: first.emoji || "??",
      authorRank: first.rank || "arbitrator",
      text:
        "I've gone through the delivery records. The timeline looks uneven ? " +
        "we should press the respondent for proof of each milestone before we lean either way.",
      at: t1.toISOString(),
      replies: [],
    });
    if (second && second.id !== first.id) {
      ws.panelComments.push({
        id: "pc-seed-2",
        authorId: second.id,
        authorName: second.name,
        authorEmoji: second.emoji || "??",
        authorRank: second.rank || "arbitrator",
        text:
          "Agreed. The claimant's honesty votes are strong, but the contract language " +
          "on final sale still matters. Happy to draft questions for both threads.",
        at: t2.toISOString(),
        replies: [],
      });
    }
    seedPanelReplies(ws.panelComments);
    return ws.panelComments;
  }

  function seedPanelReplies(comments) {
    if (!comments || !comments.length || !caseItem) return;
    var root = null;
    for (var i = 0; i < comments.length; i++) {
      if (comments[i] && comments[i].id === "pc-seed-1") {
        root = comments[i];
        break;
      }
    }
    if (!root) return;
    if (!Array.isArray(root.replies)) root.replies = [];
    seedPollVotes();
    var votes = ensurePoll().votes || [];
    var byChoice = { claimant: [], respondent: [] };
    votes.forEach(function (vote) {
      if (vote && byChoice[vote.choice]) byChoice[vote.choice].push(vote);
    });
    var hasSide = { claimant: false, respondent: false };
    root.replies.forEach(function (reply) {
      if (reply && (reply.side === "claimant" || reply.side === "respondent")) {
        hasSide[reply.side] = true;
      }
    });
    var respondentVoter = byChoice.respondent[0];
    var claimantVoter = byChoice.claimant[0];
    if (!hasSide.respondent && respondentVoter) {
      var rt = new Date(root.at || Date.now());
      rt.setMinutes(rt.getMinutes() + 18);
      root.replies.push({
        id: "pr-seed-1",
        authorId: respondentVoter.voterId,
        authorName: respondentVoter.voterName,
        authorEmoji: respondentVoter.voterEmoji || "??",
        text: "On the respondent side ? the milestones look soft. We should ask for dated deliverables, not just status updates.",
        at: rt.toISOString(),
        side: "respondent",
      });
    }
    if (!hasSide.claimant && claimantVoter) {
      var ct = new Date(root.at || Date.now());
      ct.setMinutes(ct.getMinutes() + 34);
      root.replies.push({
        id: "pr-seed-2",
        authorId: claimantVoter.voterId,
        authorName: claimantVoter.voterName,
        authorEmoji: claimantVoter.voterEmoji || "??",
        text: "From the claimant side, the escrow schedule already implies staged proof. Missing that is material.",
        at: ct.toISOString(),
        side: "claimant",
      });
    }
  }

  function pollVoteSideForAuthor(authorId) {
    if (!authorId || !caseItem) return null;
    seedPollVotes();
    var votes = ensurePoll().votes || [];
    for (var i = 0; i < votes.length; i++) {
      if (votes[i].voterId === authorId) {
        var choice = String(votes[i].choice || "").toLowerCase();
        if (choice === "claimant" || choice === "respondent") return choice;
      }
    }
    return null;
  }

  function ensureCommentReplies(comment) {
    if (!comment.replies) comment.replies = [];
    return comment.replies;
  }

  function panelReplyHtml(reply) {
    var side =
      reply.side === "claimant" || reply.side === "respondent"
        ? reply.side
        : pollVoteSideForAuthor(reply.authorId) || "respondent";
    var sideLabel = side === "claimant" ? "Voted claimant" : "Voted respondent";
    return (
      '<div class="ic-panel-reply is-' +
      side +
      '" data-reply-side="' +
      side +
      '">' +
      '<div class="ic-panel-reply-bubble">' +
      '<div class="ic-panel-reply-meta">' +
      '<span class="ic-panel-reply-avatar" aria-hidden="true">' +
      escapeHtml(reply.authorEmoji || "??") +
      "</span>" +
      '<span class="ic-panel-reply-name">' +
      escapeHtml(reply.authorName || "Arbitrator") +
      "</span>" +
      '<span class="ic-panel-reply-side">' +
      escapeHtml(sideLabel) +
      "</span>" +
      '<span class="ic-panel-reply-time">' +
      escapeHtml(formatCommentTime(reply.at)) +
      "</span>" +
      "</div>" +
      '<p class="ic-panel-reply-text">' +
      escapeHtml(reply.text) +
      "</p>" +
      "</div></div>"
    );
  }

  var expandedPanelReplies = {};
  var pendingPanelAttachments = [];
  var PANEL_ATTACH_MAX = 1.5 * 1024 * 1024;

  function formatFileSize(bytes) {
    var n = Number(bytes) || 0;
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return Math.round(n / 1024) + " KB";
    return (n / (1024 * 1024)).toFixed(1) + " MB";
  }

  function fileExtLabel(name, type) {
    var match = String(name || "").match(/\.([a-z0-9]+)$/i);
    if (match) return match[1].toUpperCase();
    if (String(type || "").indexOf("image/") === 0) return "IMG";
    return "FILE";
  }

  function formatMeetingWhen(iso, durationMins) {
    if (!iso) return "Time TBD";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "Time TBD";
    var datePart = d.toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
    var mins = Number(durationMins) || 45;
    return datePart + " ? " + mins + " min";
  }

  function panelAttachmentsHtml(attachments) {
    if (!attachments || !attachments.length) return "";
    return (
      '<div class="ic-panel-attachments">' +
      attachments
        .map(function (file) {
          if (file.kind === "image" && file.dataUrl) {
            return (
              '<a class="ic-panel-attach-image-link" href="' +
              escapeHtml(file.dataUrl) +
              '" target="_blank" rel="noopener noreferrer">' +
              '<img class="ic-panel-attach-image" src="' +
              escapeHtml(file.dataUrl) +
              '" alt="' +
              escapeHtml(file.name || "Attached image") +
              '" />' +
              "</a>"
            );
          }
          var href = file.dataUrl || "#";
          return (
            '<a class="ic-panel-attach-file" href="' +
            escapeHtml(href) +
            '"' +
            (file.dataUrl
              ? ' download="' + escapeHtml(file.name || "attachment") + '" target="_blank" rel="noopener noreferrer"'
              : ' role="button" data-panel-file="' +
                escapeHtml(file.id || "") +
                '"') +
            ">" +
            '<span class="ic-panel-attach-file-icon">' +
            escapeHtml(fileExtLabel(file.name, file.type)) +
            "</span>" +
            '<span class="ic-panel-attach-file-name">' +
            escapeHtml(file.name || "Attachment") +
            "</span>" +
            '<span class="ic-panel-attach-file-size">' +
            escapeHtml(formatFileSize(file.size)) +
            "</span></a>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function panelMeetingHtml(meeting) {
    if (!meeting) return "";
    return (
      '<div class="ic-panel-event" data-panel-meeting="' +
      escapeHtml(meeting.id || "") +
      '">' +
      '<div class="ic-panel-event-head">' +
      '<span class="ic-panel-event-badge is-meeting">Meeting</span>' +
      '<h3 class="ic-panel-event-title">' +
      escapeHtml(meeting.title || "Panel meeting") +
      "</h3></div>" +
      '<p class="ic-panel-event-meta">' +
      escapeHtml(formatMeetingWhen(meeting.startsAt, meeting.durationMins)) +
      (meeting.notes ? " ? " + escapeHtml(meeting.notes) : "") +
      "</p>" +
      '<div class="ic-panel-event-actions">' +
      '<button type="button" class="ic-btn ic-btn--secondary" data-join-meeting="' +
      escapeHtml(meeting.id || "") +
      '">Open meeting</button>' +
      "</div></div>"
    );
  }

  function panelCallHtml(call) {
    if (!call) return "";
    var mode = call.mode === "voice" ? "voice" : "video";
    var live = call.status !== "ended";
    return (
      '<div class="ic-panel-event" data-panel-call="' +
      escapeHtml(call.id || "") +
      '">' +
      '<div class="ic-panel-event-head">' +
      '<span class="ic-panel-event-badge is-' +
      mode +
      '">' +
      (mode === "voice" ? "Voice call" : "Video call") +
      "</span>" +
      (live
        ? '<span class="ic-panel-event-badge is-live"><span class="ic-panel-event-live-dot" aria-hidden="true"></span>Live</span>'
        : "") +
      '<h3 class="ic-panel-event-title">' +
      escapeHtml(call.title || (mode === "voice" ? "Panel voice call" : "Panel video call")) +
      "</h3></div>" +
      '<p class="ic-panel-event-meta">' +
      escapeHtml(
        live
          ? "Private panel room is open. Join to discuss evidence with fellow arbitrators."
          : "This call has ended."
      ) +
      "</p>" +
      '<div class="ic-panel-event-actions">' +
      (live
        ? '<button type="button" class="ic-btn ic-btn--primary" data-join-call="' +
          escapeHtml(call.id || "") +
          '">Join ' +
          (mode === "voice" ? "voice" : "video") +
          " call</button>" +
          '<button type="button" class="ic-btn ic-btn--ghost" data-end-call="' +
          escapeHtml(call.id || "") +
          '">End call</button>'
        : '<span class="ic-panel-composer-note">Call ended</span>') +
      "</div></div>"
    );
  }

  function panelCommentHtml(comment, selfId) {
    var isSelf = comment.authorId === selfId;
    var replies = ensureCommentReplies(comment)
      .slice()
      .sort(function (a, b) {
        return new Date(a.at) - new Date(b.at);
      });
    var count = replies.length;
    var expanded = !!expandedPanelReplies[comment.id];
    var selfSide = pollVoteSideForAuthor(selfId);
    var replyRows = replies.map(panelReplyHtml).join("");
    var composerNote = selfSide
      ? selfSide === "claimant"
        ? "Your replies post on the right (claimant vote)."
        : "Your replies post on the left (respondent vote)."
      : "Cast a vote on the Poll tab before replying ? replies are sorted by vote side.";
    var textHtml = comment.text
      ? '<p class="ic-panel-comment-text">' + escapeHtml(comment.text) + "</p>"
      : "";

    return (
      '<article class="ic-panel-comment' +
      (isSelf ? " is-self" : "") +
      '" data-comment-id="' +
      escapeHtml(comment.id) +
      '">' +
      '<div class="ic-panel-comment-main">' +
      '<div class="ic-panel-comment-avatar" aria-hidden="true">' +
      escapeHtml(comment.authorEmoji || "??") +
      "</div>" +
      '<div class="ic-panel-comment-body">' +
      '<div class="ic-panel-comment-meta">' +
      '<span class="ic-panel-comment-name">' +
      escapeHtml(comment.authorName || "Arbitrator") +
      "</span>" +
      '<span class="ic-panel-comment-role">' +
      escapeHtml(formatRankLabel(comment.authorRank)) +
      "</span>" +
      '<span class="ic-panel-comment-time">' +
      escapeHtml(formatCommentTime(comment.at)) +
      "</span>" +
      "</div>" +
      textHtml +
      panelAttachmentsHtml(comment.attachments) +
      panelMeetingHtml(comment.meeting) +
      panelCallHtml(comment.call) +
      "</div></div>" +
      '<div class="ic-panel-comment-footer">' +
      '<button type="button" class="ic-panel-replies-toggle" data-replies-toggle="' +
      escapeHtml(comment.id) +
      '" aria-expanded="' +
      (expanded ? "true" : "false") +
      '">' +
      '<span class="ic-panel-replies-chevron" aria-hidden="true"></span>' +
      (count
        ? count + " repl" + (count === 1 ? "y" : "ies")
        : "Reply") +
      "</button>" +
      "</div>" +
      '<div class="ic-panel-replies' +
      (expanded ? " is-open" : "") +
      '" data-replies-for="' +
      escapeHtml(comment.id) +
      '"' +
      (expanded ? "" : " hidden") +
      ">" +
      '<div class="ic-panel-replies-legend" aria-hidden="true">' +
      '<span class="ic-panel-replies-legend-item is-respondent">Respondent votes ? left</span>' +
      '<span class="ic-panel-replies-legend-item is-claimant">Claimant votes ? right</span>' +
      "</div>" +
      '<div class="ic-panel-replies-thread" role="log" aria-live="polite" aria-label="Replies to this post">' +
      (replyRows ||
        '<p class="ic-panel-replies-empty">No replies yet. Open the thread to continue the discussion.</p>') +
      "</div>" +
      '<form class="ic-panel-reply-composer" data-reply-form="' +
      escapeHtml(comment.id) +
      '">' +
      '<label class="visually-hidden" for="ic-reply-input-' +
      escapeHtml(comment.id) +
      '">Reply to this post</label>' +
      '<textarea class="ic-panel-reply-input" id="ic-reply-input-' +
      escapeHtml(comment.id) +
      '" rows="2" placeholder="Write a reply?"' +
      (selfSide ? "" : " disabled") +
      "></textarea>" +
      '<div class="ic-panel-reply-composer-actions">' +
      '<span class="ic-panel-reply-composer-note">' +
      escapeHtml(composerNote) +
      "</span>" +
      '<button type="submit" class="ic-btn ic-btn--primary" ' +
      (selfSide ? "" : "disabled ") +
      ">Post reply</button>" +
      "</div></form></div></article>"
    );
  }

  function renderPanelDiscussion() {
    var thread = $("ic-panel-thread");
    if (!thread) return;

    var self = currentArbitrator();
    var nameEl = $("ic-panel-composer-name");
    var avatarEl = $("ic-panel-composer-avatar");
    if (nameEl) nameEl.textContent = self.name;
    if (avatarEl) avatarEl.textContent = self.emoji;

    if (!caseItem) {
      thread.innerHTML =
        '<p class="ic-panel-empty">Load a case to open the panel discussion.</p>';
      return;
    }

    var comments = seedPanelComments();
    seedPanelReplies(comments);
    comments = comments.slice().sort(function (a, b) {
      return new Date(a.at) - new Date(b.at);
    });
    if (!comments.length) {
      thread.innerHTML =
        '<p class="ic-panel-empty">No panel comments yet. Be the first to record your opinion.</p>';
      return;
    }
    thread.innerHTML = comments
      .map(function (comment) {
        return panelCommentHtml(comment, self.id);
      })
      .join("");
  }

  function findPanelComment(commentId) {
    if (!caseItem || !commentId) return null;
    var comments = ensureWorkspace(caseItem).panelComments || [];
    for (var i = 0; i < comments.length; i++) {
      if (comments[i] && comments[i].id === commentId) return comments[i];
    }
    return null;
  }

  function renderPendingAttachments() {
    var host = $("ic-panel-pending");
    if (!host) return;
    if (!pendingPanelAttachments.length) {
      host.hidden = true;
      host.innerHTML = "";
      return;
    }
    host.hidden = false;
    host.innerHTML = pendingPanelAttachments
      .map(function (file, index) {
        var thumb =
          file.kind === "image" && file.dataUrl
            ? '<img class="ic-panel-pending-thumb" src="' +
              escapeHtml(file.dataUrl) +
              '" alt="" />'
            : '<span class="ic-panel-attach-file-icon">' +
              escapeHtml(fileExtLabel(file.name, file.type)) +
              "</span>";
        return (
          '<div class="ic-panel-pending-chip" data-pending-index="' +
          index +
          '">' +
          thumb +
          '<span class="ic-panel-pending-meta">' +
          '<span class="ic-panel-pending-name">' +
          escapeHtml(file.name || "Attachment") +
          "</span>" +
          '<span class="ic-panel-pending-size">' +
          escapeHtml(formatFileSize(file.size)) +
          "</span></span>" +
          '<button type="button" class="ic-panel-pending-remove" data-remove-pending="' +
          index +
          '" aria-label="Remove ' +
          escapeHtml(file.name || "attachment") +
          '">?</button></div>'
        );
      })
      .join("");
  }

  function clearPendingAttachments() {
    pendingPanelAttachments = [];
    var input = $("ic-panel-attach-input");
    if (input) input.value = "";
    renderPendingAttachments();
  }

  function addPendingFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    var remaining = files.length;

    files.forEach(function (file) {
      var kind = String(file.type || "").indexOf("image/") === 0 ? "image" : "file";
      var base = {
        id: "att-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        name: file.name || "Attachment",
        size: file.size || 0,
        type: file.type || "application/octet-stream",
        kind: kind,
        dataUrl: null,
      };

      if (kind === "image" && file.size <= PANEL_ATTACH_MAX) {
        var reader = new FileReader();
        reader.onload = function () {
          base.dataUrl = reader.result;
          pendingPanelAttachments.push(base);
          remaining -= 1;
          if (remaining <= 0) renderPendingAttachments();
        };
        reader.onerror = function () {
          pendingPanelAttachments.push(base);
          remaining -= 1;
          if (remaining <= 0) renderPendingAttachments();
        };
        reader.readAsDataURL(file);
      } else {
        pendingPanelAttachments.push(base);
        remaining -= 1;
        if (remaining <= 0) renderPendingAttachments();
      }
    });
  }

  function postPanelComment(text, extras) {
    var body = String(text || "").trim();
    var options = extras || {};
    var attachments = options.attachments || [];
    if (!caseItem) return;
    if (!body && !attachments.length && !options.meeting && !options.call) return;
    pushHistory();
    var self = currentArbitrator();
    var ws = ensureWorkspace(caseItem);
    var comment = {
      id: "pc-" + Date.now(),
      authorId: self.id,
      authorName: self.name,
      authorEmoji: self.emoji,
      authorRank: self.rank,
      text: body,
      at: new Date().toISOString(),
      replies: [],
    };
    if (attachments.length) comment.attachments = attachments;
    if (options.meeting) comment.meeting = options.meeting;
    if (options.call) comment.call = options.call;
    ws.panelComments.push(comment);
    renderPanelDiscussion();
    setDirty(true);
    showToast(options.toast || "Comment posted to the panel discussion.");
  }

  function postPanelReply(commentId, text) {
    var body = String(text || "").trim();
    if (!body || !caseItem) return;
    var comment = findPanelComment(commentId);
    if (!comment) return;
    var side = pollVoteSideForAuthor(currentArbitrator().id);
    if (!side) {
      showToast("Vote on the Poll tab first. Replies are placed by vote side.");
      return;
    }
    pushHistory();
    var self = currentArbitrator();
    ensureCommentReplies(comment).push({
      id: "pr-" + Date.now(),
      authorId: self.id,
      authorName: self.name,
      authorEmoji: self.emoji,
      text: body,
      at: new Date().toISOString(),
      side: side,
    });
    expandedPanelReplies[commentId] = true;
    renderPanelDiscussion();
    setDirty(true);
    showToast("Reply posted.");
  }

  function defaultMeetingDateValue() {
    var d = new Date();
    d.setDate(d.getDate() + 1);
    d.setMinutes(0, 0, 0);
    if (d.getHours() < 10) d.setHours(10);
    return d;
  }

  function openMeetingDialog() {
    var dialog = $("ic-panel-meeting-dialog");
    if (!dialog || typeof dialog.showModal !== "function") {
      showToast("Scheduling is not available in this browser.");
      return;
    }
    var when = defaultMeetingDateValue();
    var dateEl = $("ic-meeting-date");
    var timeEl = $("ic-meeting-time");
    var titleEl = $("ic-meeting-title");
    var notesEl = $("ic-meeting-notes");
    if (titleEl && !titleEl.value) titleEl.value = "Panel deliberation";
    if (dateEl) {
      dateEl.value =
        when.getFullYear() +
        "-" +
        String(when.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(when.getDate()).padStart(2, "0");
    }
    if (timeEl) {
      timeEl.value = String(when.getHours()).padStart(2, "0") + ":00";
    }
    if (notesEl) notesEl.value = "";
    dialog.showModal();
  }

  function openCallDialog(mode) {
    var dialog = $("ic-panel-call-dialog");
    if (!dialog || typeof dialog.showModal !== "function") {
      showToast("Calls are not available in this browser.");
      return;
    }
    var callMode = mode === "voice" ? "voice" : "video";
    var modeEl = $("ic-call-mode");
    var titleEl = $("ic-panel-call-title");
    var labelEl = $("ic-call-mode-label");
    var topicEl = $("ic-call-topic");
    var confirmEl = $("ic-call-confirm");
    if (modeEl) modeEl.value = callMode;
    if (titleEl) {
      titleEl.textContent =
        callMode === "voice" ? "Start voice call" : "Start video call";
    }
    if (labelEl) {
      labelEl.textContent =
        callMode === "voice"
          ? "Host a private voice room for this panel."
          : "Host a private video room for this panel.";
    }
    if (topicEl) topicEl.value = "";
    if (confirmEl) {
      confirmEl.textContent =
        callMode === "voice" ? "Start voice call" : "Start video call";
    }
    dialog.showModal();
  }

  function scheduleMeetingFromDialog() {
    var titleEl = $("ic-meeting-title");
    var dateEl = $("ic-meeting-date");
    var timeEl = $("ic-meeting-time");
    var durationEl = $("ic-meeting-duration");
    var notesEl = $("ic-meeting-notes");
    var title = ((titleEl && titleEl.value) || "").trim() || "Panel meeting";
    var dateVal = (dateEl && dateEl.value) || "";
    var timeVal = (timeEl && timeEl.value) || "";
    if (!dateVal || !timeVal) {
      showToast("Choose a date and time for the meeting.");
      return false;
    }
    var startsAt = new Date(dateVal + "T" + timeVal);
    if (isNaN(startsAt.getTime())) {
      showToast("That meeting time looks invalid.");
      return false;
    }
    var notes = ((notesEl && notesEl.value) || "").trim();
    var durationMins = Number((durationEl && durationEl.value) || 45) || 45;
    postPanelComment("", {
      meeting: {
        id: "meet-" + Date.now(),
        title: title,
        startsAt: startsAt.toISOString(),
        durationMins: durationMins,
        notes: notes,
      },
      toast: "Meeting posted to the panel discussion.",
    });
    return true;
  }

  function startCallFromDialog() {
    var modeEl = $("ic-call-mode");
    var topicEl = $("ic-call-topic");
    var mode = modeEl && modeEl.value === "voice" ? "voice" : "video";
    var topic = ((topicEl && topicEl.value) || "").trim();
    var title =
      topic || (mode === "voice" ? "Panel voice call" : "Panel video call");
    postPanelComment("", {
      call: {
        id: "call-" + Date.now(),
        mode: mode,
        status: "live",
        title: title,
      },
      toast:
        (mode === "voice" ? "Voice" : "Video") +
        " call started for the panel.",
    });
    return true;
  }

  function findPanelCallComment(callId) {
    if (!caseItem || !callId) return null;
    var comments = ensureWorkspace(caseItem).panelComments || [];
    for (var i = 0; i < comments.length; i++) {
      if (comments[i] && comments[i].call && comments[i].call.id === callId) {
        return comments[i];
      }
    }
    return null;
  }

  function bindPanelDiscussion() {
    var form = $("ic-panel-composer");
    var input = $("ic-panel-input");
    var thread = $("ic-panel-thread");
    var attachBtn = $("ic-panel-attach-btn");
    var attachInput = $("ic-panel-attach-input");
    var pendingHost = $("ic-panel-pending");
    var meetingBtn = $("ic-panel-meeting-btn");
    var videoBtn = $("ic-panel-video-btn");
    var voiceBtn = $("ic-panel-voice-btn");
    var meetingDialog = $("ic-panel-meeting-dialog");
    var callDialog = $("ic-panel-call-dialog");

    if (form && form.getAttribute("data-bound") !== "1") {
      form.setAttribute("data-bound", "1");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!input) return;
        var attachments = pendingPanelAttachments.slice();
        if (!input.value.trim() && !attachments.length) {
          showToast("Write a comment or attach a file first.");
          return;
        }
        postPanelComment(input.value, {
          attachments: attachments,
          toast: attachments.length
            ? "Comment and files posted to the panel."
            : "Comment posted to the panel discussion.",
        });
        input.value = "";
        clearPendingAttachments();
        input.focus();
      });
    }

    if (attachBtn && attachInput && attachBtn.getAttribute("data-bound") !== "1") {
      attachBtn.setAttribute("data-bound", "1");
      attachBtn.addEventListener("click", function () {
        attachInput.click();
      });
      attachInput.addEventListener("change", function () {
        addPendingFiles(attachInput.files);
        attachInput.value = "";
      });
    }

    if (pendingHost && pendingHost.getAttribute("data-bound") !== "1") {
      pendingHost.setAttribute("data-bound", "1");
      pendingHost.addEventListener("click", function (event) {
        var btn = event.target.closest("[data-remove-pending]");
        if (!btn) return;
        var index = Number(btn.getAttribute("data-remove-pending"));
        if (isNaN(index)) return;
        pendingPanelAttachments.splice(index, 1);
        renderPendingAttachments();
      });
    }

    if (meetingBtn && meetingBtn.getAttribute("data-bound") !== "1") {
      meetingBtn.setAttribute("data-bound", "1");
      meetingBtn.addEventListener("click", openMeetingDialog);
    }
    if (videoBtn && videoBtn.getAttribute("data-bound") !== "1") {
      videoBtn.setAttribute("data-bound", "1");
      videoBtn.addEventListener("click", function () {
        openCallDialog("video");
      });
    }
    if (voiceBtn && voiceBtn.getAttribute("data-bound") !== "1") {
      voiceBtn.setAttribute("data-bound", "1");
      voiceBtn.addEventListener("click", function () {
        openCallDialog("voice");
      });
    }

    if (meetingDialog && meetingDialog.getAttribute("data-bound") !== "1") {
      meetingDialog.setAttribute("data-bound", "1");
      var meetingConfirm = $("ic-meeting-confirm");
      var meetingCancel = $("ic-meeting-cancel");
      var meetingClose = $("ic-meeting-close");
      var meetingForm = $("ic-panel-meeting-form");
      function closeMeetingDialog() {
        if (meetingDialog.open) meetingDialog.close();
      }
      if (meetingForm) {
        meetingForm.addEventListener("submit", function (event) {
          event.preventDefault();
          if (scheduleMeetingFromDialog()) closeMeetingDialog();
        });
      }
      if (meetingConfirm) {
        meetingConfirm.addEventListener("click", function () {
          if (meetingForm && typeof meetingForm.requestSubmit === "function") {
            meetingForm.requestSubmit();
            return;
          }
          if (meetingForm && typeof meetingForm.reportValidity === "function") {
            if (!meetingForm.reportValidity()) return;
          }
          if (scheduleMeetingFromDialog()) closeMeetingDialog();
        });
      }
      if (meetingCancel) meetingCancel.addEventListener("click", closeMeetingDialog);
      if (meetingClose) meetingClose.addEventListener("click", closeMeetingDialog);
    }

    if (callDialog && callDialog.getAttribute("data-bound") !== "1") {
      callDialog.setAttribute("data-bound", "1");
      var callConfirm = $("ic-call-confirm");
      var callCancel = $("ic-call-cancel");
      var callClose = $("ic-call-close");
      function closeCallDialog() {
        if (callDialog.open) callDialog.close();
      }
      if (callConfirm) {
        callConfirm.addEventListener("click", function () {
          if (startCallFromDialog()) closeCallDialog();
        });
      }
      if (callCancel) callCancel.addEventListener("click", closeCallDialog);
      if (callClose) callClose.addEventListener("click", closeCallDialog);
    }

    if (!thread || thread.getAttribute("data-replies-bound") === "1") return;
    thread.setAttribute("data-replies-bound", "1");
    thread.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-replies-toggle]");
      if (toggle && thread.contains(toggle)) {
        var commentId = toggle.getAttribute("data-replies-toggle");
        if (!commentId) return;
        expandedPanelReplies[commentId] = !expandedPanelReplies[commentId];
        renderPanelDiscussion();
        return;
      }

      var joinMeeting = event.target.closest("[data-join-meeting]");
      if (joinMeeting && thread.contains(joinMeeting)) {
        showToast("Opening panel meeting room?");
        return;
      }

      var joinCall = event.target.closest("[data-join-call]");
      if (joinCall && thread.contains(joinCall)) {
        showToast("Joining panel call?");
        return;
      }

      var endCall = event.target.closest("[data-end-call]");
      if (endCall && thread.contains(endCall)) {
        var callId = endCall.getAttribute("data-end-call");
        var callComment = findPanelCallComment(callId);
        if (!callComment || !callComment.call) return;
        pushHistory();
        callComment.call.status = "ended";
        renderPanelDiscussion();
        setDirty(true);
        showToast("Call ended for the panel.");
        return;
      }

      var fileBtn = event.target.closest("[data-panel-file]");
      if (fileBtn && thread.contains(fileBtn)) {
        event.preventDefault();
        showToast("File is available to the panel in this case file.");
      }
    });
    thread.addEventListener("submit", function (event) {
      var replyForm = event.target.closest("[data-reply-form]");
      if (!replyForm || !thread.contains(replyForm)) return;
      event.preventDefault();
      var replyCommentId = replyForm.getAttribute("data-reply-form");
      var replyInput = replyForm.querySelector(".ic-panel-reply-input");
      if (!replyCommentId || !replyInput) return;
      postPanelReply(replyCommentId, replyInput.value);
    });
  }

  function ensurePoll() {
    var ws = ensureWorkspace(caseItem);
    return ws.poll;
  }

  function seedPollVotes() {
    var poll = ensurePoll();
    var self = currentArbitrator();
    var pool = panelMemberPool().filter(function (member) {
      return member && member.id && member.id !== self.id;
    });
    if (!pool.length) return poll.votes;

    var existingIds = {};
    poll.votes.forEach(function (vote) {
      if (vote && vote.voterId) existingIds[vote.voterId] = true;
    });

    var choices = ["claimant", "respondent"];
    pool
      .slice(0, Math.min(pool.length, 3 + (caseSeed() % 2)))
      .forEach(function (member, index) {
        if (existingIds[member.id]) return;
        var at = new Date();
        at.setHours(at.getHours() - (4 + index * 3));
        poll.votes.push({
          voterId: member.id,
          voterName: member.name || "Arbitrator",
          voterEmoji: member.emoji || "??",
          choice: choices[(caseSeed() + index) % 2],
          at: at.toISOString(),
        });
      });
    return poll.votes;
  }

  function findSelfPollVote() {
    var self = currentArbitrator();
    var votes = ensurePoll().votes || [];
    for (var i = 0; i < votes.length; i++) {
      if (votes[i].voterId === self.id) return votes[i];
    }
    return null;
  }

  function pollChoiceCardHtml(party, selfVote) {
    var roleKey = String(party.role || "").toLowerCase();
    var selected = selfVote && selfVote.choice === roleKey;
    var voted = !!selfVote;
    var label = selected
      ? "Your vote"
      : voted
        ? "Vote for " + party.role
        : "Vote for " + party.role;
    return (
      '<article class="ic-poll-choice' +
      (selected ? " is-selected" : "") +
      '" data-party-role="' +
      escapeHtml(roleKey) +
      '">' +
      '<div class="ic-poll-photo" aria-hidden="true">' +
      escapeHtml(party.emoji) +
      "</div>" +
      '<p class="ic-poll-role">' +
      escapeHtml(party.role) +
      "</p>" +
      '<h3 class="ic-poll-name">' +
      escapeHtml(party.name) +
      "</h3>" +
      '<p class="ic-poll-wallet">' +
      escapeHtml(party.wallet) +
      "</p>" +
      '<button type="button" class="ic-poll-vote-btn" data-poll-choice="' +
      escapeHtml(roleKey) +
      '"' +
      (voted ? " disabled" : "") +
      ">" +
      escapeHtml(label) +
      "</button>" +
      "</article>"
    );
  }

  function pollTotalHtml(party, count, total, voters) {
    var roleKey = String(party.role || "").toLowerCase();
    var pct = total ? Math.round((count / total) * 100) : 0;
    var voterRows =
      voters && voters.length
        ? voters
            .map(function (vote) {
              return (
                '<li class="ic-poll-voter">' +
                '<span class="ic-poll-voter-avatar" aria-hidden="true">' +
                escapeHtml(vote.voterEmoji || "??") +
                "</span>" +
                '<span class="ic-poll-voter-name">' +
                escapeHtml(vote.voterName || "Arbitrator") +
                "</span></li>"
              );
            })
            .join("")
        : '<li class="ic-poll-voters-empty">No votes yet</li>';

    return (
      '<div class="ic-poll-total" data-party-role="' +
      escapeHtml(roleKey) +
      '">' +
      "<div>" +
      '<div class="ic-poll-total-label">' +
      "<span>" +
      escapeHtml(party.role) +
      " ? " +
      escapeHtml(party.name) +
      "</span>" +
      '<span class="ic-poll-total-count">' +
      escapeHtml(String(count)) +
      " vote" +
      (count === 1 ? "" : "s") +
      " (" +
      pct +
      "%)</span>" +
      "</div>" +
      '<div class="ic-poll-bar" aria-hidden="true">' +
      '<div class="ic-poll-bar-fill" style="width:' +
      pct +
      '%"></div>' +
      "</div></div>" +
      '<h4 class="ic-poll-column-voters-title">Who voted</h4>' +
      '<ul class="ic-poll-voters" aria-label="Arbitrators who voted for the ' +
      escapeHtml(party.role) +
      '">' +
      voterRows +
      "</ul></div>"
    );
  }

  function renderPoll() {
    var choicesEl = $("ic-poll-choices");
    var resultsEl = $("ic-poll-results");
    var totalsEl = $("ic-poll-totals");
    var lockedEl = $("ic-poll-locked");
    if (!choicesEl) return;
    if (!caseItem) {
      choicesEl.innerHTML =
        '<p class="ic-poll-locked">Load a case to open the panel poll.</p>';
      if (resultsEl) resultsEl.hidden = true;
      if (lockedEl) lockedEl.hidden = true;
      return;
    }

    seedPollVotes();
    var parties = buildCaseParties();
    var selfVote = findSelfPollVote();
    var revealed = !!selfVote;
    var votes = ensurePoll().votes.slice().sort(function (a, b) {
      return new Date(a.at) - new Date(b.at);
    });

    choicesEl.innerHTML = parties
      .map(function (party) {
        return pollChoiceCardHtml(party, selfVote);
      })
      .join("");

    choicesEl.querySelectorAll("[data-poll-choice]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.disabled) return;
        castPollVote(btn.getAttribute("data-poll-choice"));
      });
    });

    if (resultsEl) resultsEl.hidden = !revealed;
    if (lockedEl) lockedEl.hidden = revealed;
    if (!revealed || !totalsEl) return;

    var byChoice = { claimant: [], respondent: [] };
    votes.forEach(function (vote) {
      if (byChoice[vote.choice]) byChoice[vote.choice].push(vote);
    });
    var total = votes.length;
    totalsEl.innerHTML = parties
      .map(function (party) {
        var roleKey = String(party.role).toLowerCase();
        var columnVotes = byChoice[roleKey] || [];
        return pollTotalHtml(party, columnVotes.length, total, columnVotes);
      })
      .join("");
  }

  function castPollVote(choice) {
    if (!caseItem) return;
    var role = String(choice || "").toLowerCase();
    if (role !== "claimant" && role !== "respondent") return;
    if (findSelfPollVote()) {
      showToast("You have already cast your vote for this case.");
      return;
    }
    pushHistory();
    var self = currentArbitrator();
    ensurePoll().votes.push({
      voterId: self.id,
      voterName: self.name,
      voterEmoji: self.emoji,
      choice: role,
      at: new Date().toISOString(),
    });
    renderPoll();
    setDirty(true);
    var party = partyByRole(role);
    showToast(
      "Vote recorded for the " +
        role +
        (party ? " (" + party.name + ")." : ".") +
        " Results revealed."
    );
  }

  function bindPoll() {
    var root = $("ic-poll");
    if (!root || root.getAttribute("data-bound") === "1") return;
    root.setAttribute("data-bound", "1");
    root.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-poll-choice]");
      if (!btn || !root.contains(btn) || btn.disabled) return;
      castPollVote(btn.getAttribute("data-poll-choice"));
    });
  }

  function ensureSignVotes() {
    var ws = ensureWorkspace(caseItem);
    return ws.signVotes;
  }

  function seedSignVotes() {
    var sign = ensureSignVotes();
    var self = currentArbitrator();
    var pool = panelMemberPool().filter(function (member) {
      return member && member.id && member.id !== self.id;
    });
    if (!pool.length) return sign.votes;

    var existingIds = {};
    sign.votes.forEach(function (vote) {
      if (vote && vote.voterId) existingIds[vote.voterId] = true;
    });

    var choices = ["claimant", "respondent"];
    pool.forEach(function (member, index) {
      if (existingIds[member.id]) return;
      var at = new Date();
      at.setHours(at.getHours() - (1 + index * 2));
      var choice = choices[(caseSeed() + index + 1) % 2];
      sign.votes.push({
        voterId: member.id,
        voterName: member.name || "Arbitrator",
        voterEmoji: member.emoji || "??",
        voterRank: member.rank || "arbitrator",
        choice: choice,
        lean: choice === "claimant" ? -100 : 100,
        at: at.toISOString(),
      });
    });
    return sign.votes;
  }

  function findSignVote(voterId) {
    var votes = ensureSignVotes().votes || [];
    for (var i = 0; i < votes.length; i++) {
      if (votes[i].voterId === voterId) return votes[i];
    }
    return null;
  }

  function signChoiceFromLean(lean) {
    var value = Number(lean) || 0;
    if (value <= -20) return "claimant";
    if (value >= 20) return "respondent";
    return "";
  }

  function signLeanLabel(lean, parties) {
    var choice = signChoiceFromLean(lean);
    var claimant = parties[0] || { name: "Claimant", role: "Claimant" };
    var respondent = parties[1] || { name: "Respondent", role: "Respondent" };
    if (choice === "claimant") {
      return "In favor of " + claimant.role + " ? " + claimant.name;
    }
    if (choice === "respondent") {
      return "In favor of " + respondent.role + " ? " + respondent.name;
    }
    return "Centered ? slide toward a party";
  }

  function signStatusLabel(vote) {
    if (!vote || !vote.choice) return "Awaiting ballot";
    if (vote.choice === "claimant") return "Voted claimant";
    if (vote.choice === "respondent") return "Voted respondent";
    return "Awaiting ballot";
  }

  function signPartiesHeaderHtml(parties) {
    var claimant = parties[0];
    var respondent = parties[1];
    if (!claimant || !respondent) return "";
    return (
      '<div class="ic-sign-party" data-party-role="claimant">' +
      '<span class="ic-sign-party-role">Claimant</span>' +
      '<p class="ic-sign-party-name">' +
      escapeHtml(claimant.name) +
      "</p>" +
      '<p class="ic-sign-party-wallet">' +
      escapeHtml(claimant.wallet) +
      "</p></div>" +
      '<div class="ic-sign-axis">Compensation award</div>' +
      '<div class="ic-sign-party" data-party-role="respondent">' +
      '<span class="ic-sign-party-role">Respondent</span>' +
      '<p class="ic-sign-party-name">' +
      escapeHtml(respondent.name) +
      "</p>" +
      '<p class="ic-sign-party-wallet">' +
      escapeHtml(respondent.wallet) +
      "</p></div>"
    );
  }

  function signSliderPartyHtml(party) {
    var roleKey = String((party && party.role) || "").toLowerCase() || "claimant";
    return (
      '<div class="ic-sign-slider-party" data-party-role="' +
      escapeHtml(roleKey) +
      '">' +
      '<span class="ic-sign-slider-party-avatar" aria-hidden="true">' +
      escapeHtml((party && party.emoji) || "??") +
      "</span>" +
      '<span class="ic-sign-slider-party-meta">' +
      '<span class="ic-sign-slider-party-role">' +
      escapeHtml((party && party.role) || "Party") +
      "</span>" +
      '<span class="ic-sign-slider-party-name">' +
      escapeHtml((party && party.name) || "Unknown") +
      "</span>" +
      '<span class="ic-sign-slider-party-wallet">' +
      escapeHtml((party && party.wallet) || "") +
      "</span>" +
      "</span></div>"
    );
  }

  function signBallotHtml(member, vote, parties, isSelf) {
    var locked = !!(vote && vote.choice);
    var lean = locked
      ? vote.lean != null
        ? vote.lean
        : vote.choice === "claimant"
          ? -100
          : 100
      : 0;
    var choice = locked ? vote.choice : signChoiceFromLean(lean);
    var statusClass = locked
      ? choice === "claimant"
        ? "is-claimant"
        : "is-respondent"
      : isSelf
        ? "is-pending"
        : "";
    var ballotClass =
      "ic-sign-ballot" +
      (isSelf ? " is-self" : "") +
      (locked ? " is-locked" : "") +
      (choice === "claimant" ? " is-claimant" : "") +
      (choice === "respondent" ? " is-respondent" : "");
    var sliderId = "ic-sign-slider-" + String(member.id || "member").replace(/[^a-zA-Z0-9_-]/g, "-");
    var claimant = (parties && parties[0]) || { role: "Claimant", name: "Claimant", emoji: "??" };
    var respondent = (parties && parties[1]) || {
      role: "Respondent",
      name: "Respondent",
      emoji: "??",
    };

    return (
      '<article class="' +
      ballotClass +
      '" data-voter-id="' +
      escapeHtml(member.id) +
      '" role="listitem">' +
      '<div class="ic-sign-ballot-head">' +
      '<div class="ic-sign-ballot-who">' +
      '<span class="ic-sign-ballot-avatar" aria-hidden="true">' +
      escapeHtml(member.emoji || "??") +
      "</span>" +
      '<div class="ic-sign-ballot-meta">' +
      '<span class="ic-sign-ballot-name">' +
      escapeHtml(member.name || "Arbitrator") +
      (isSelf ? " (you)" : "") +
      "</span>" +
      '<span class="ic-sign-ballot-rank">' +
      escapeHtml(formatRankLabel(member.rank)) +
      "</span></div></div>" +
      '<span class="ic-sign-ballot-status ' +
      statusClass +
      '">' +
      escapeHtml(signStatusLabel(vote)) +
      "</span></div>" +
      '<div class="ic-sign-slider-wrap">' +
      '<div class="ic-sign-slider-labels" aria-hidden="true">' +
      signSliderPartyHtml(claimant) +
      signSliderPartyHtml(respondent) +
      "</div>" +
      '<label class="visually-hidden" for="' +
      escapeHtml(sliderId) +
      '">Final vote slider for ' +
      escapeHtml(member.name || "arbitrator") +
      "</label>" +
      '<input type="range" class="ic-sign-slider" id="' +
      escapeHtml(sliderId) +
      '" min="-100" max="100" step="1" value="' +
      escapeHtml(String(lean)) +
      '"' +
      (locked || !isSelf ? " disabled" : "") +
      ' data-sign-slider="' +
      escapeHtml(member.id) +
      '" />' +
      '<p class="ic-sign-lean' +
      (choice === "claimant" ? " is-claimant" : "") +
      (choice === "respondent" ? " is-respondent" : "") +
      '" data-sign-lean>' +
      escapeHtml(signLeanLabel(lean, parties)) +
      "</p></div>" +
      (isSelf && !locked
        ? '<div class="ic-sign-ballot-actions">' +
          '<button type="button" class="ic-btn ic-btn--primary" data-sign-seal>Sign Transaction</button>' +
          "</div>"
        : "") +
      "</article>"
    );
  }

  function signRecordColHtml(party, voters) {
    var roleKey = String(party.role || "").toLowerCase();
    var rows =
      voters && voters.length
        ? voters
            .map(function (vote) {
              return (
                '<li class="ic-sign-voter">' +
                '<span class="ic-sign-voter-avatar" aria-hidden="true">' +
                escapeHtml(vote.voterEmoji || "??") +
                "</span>" +
                '<span class="ic-sign-voter-name">' +
                escapeHtml(vote.voterName || "Arbitrator") +
                "</span></li>"
              );
            })
            .join("")
        : '<li class="ic-sign-voters-empty">No sealed ballots yet</li>';

    return (
      '<div class="ic-sign-record-col" data-party-role="' +
      escapeHtml(roleKey) +
      '">' +
      '<div class="ic-sign-record-heading">' +
      '<span class="ic-sign-record-label">' +
      escapeHtml(party.role) +
      "</span>" +
      '<span class="ic-sign-record-count">' +
      escapeHtml(String(voters.length)) +
      "</span></div>" +
      '<p class="ic-sign-record-party">' +
      escapeHtml(party.name) +
      "</p>" +
      '<ul class="ic-sign-voters" aria-label="Arbitrators who voted for the ' +
      escapeHtml(party.role) +
      '">' +
      rows +
      "</ul></div>"
    );
  }

  function updateSignBallotLeanUi(ballot, lean, parties) {
    if (!ballot) return;
    var choice = signChoiceFromLean(lean);
    ballot.classList.toggle("is-claimant", choice === "claimant");
    ballot.classList.toggle("is-respondent", choice === "respondent");
    var leanEl = ballot.querySelector("[data-sign-lean]");
    if (leanEl) {
      leanEl.textContent = signLeanLabel(lean, parties);
      leanEl.classList.toggle("is-claimant", choice === "claimant");
      leanEl.classList.toggle("is-respondent", choice === "respondent");
    }
  }

  function renderSignVote() {
    var partiesEl = $("ic-sign-parties");
    var ballotsEl = $("ic-sign-ballots");
    var recordRoot = $("ic-sign-record");
    var recordEl = $("ic-sign-record-grid");
    var lockedEl = $("ic-sign-locked");
    if (!ballotsEl) return;

    if (!caseItem) {
      ballotsEl.innerHTML =
        '<p class="ic-poll-locked">Load a case to open the final panel vote.</p>';
      if (partiesEl) partiesEl.innerHTML = "";
      if (recordEl) recordEl.innerHTML = "";
      if (recordRoot) recordRoot.hidden = true;
      if (lockedEl) lockedEl.hidden = true;
      return;
    }

    seedSignVotes();
    var parties = buildCaseParties();
    var self = currentArbitrator();
    var selfVote = findSignVote(self.id);
    var revealed = !!selfVote;

    if (partiesEl) partiesEl.innerHTML = signPartiesHeaderHtml(parties);

    ballotsEl.innerHTML = signBallotHtml(
      {
        id: self.id,
        name: self.name,
        emoji: self.emoji,
        rank: self.rank,
      },
      selfVote,
      parties,
      true
    );

    ballotsEl.querySelectorAll("[data-sign-slider]").forEach(function (slider) {
      if (slider.disabled) return;
      var ballot = slider.closest(".ic-sign-ballot");
      slider.addEventListener("input", function () {
        updateSignBallotLeanUi(ballot, slider.value, parties);
      });
    });

    ballotsEl.querySelectorAll("[data-sign-seal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var ballot = btn.closest(".ic-sign-ballot");
        var slider = ballot && ballot.querySelector("[data-sign-slider]");
        sealSignVote(slider ? slider.value : 0);
      });
    });

    if (lockedEl) lockedEl.hidden = revealed;
    if (recordRoot) recordRoot.hidden = !revealed;
    if (!revealed || !recordEl) {
      if (recordEl) recordEl.innerHTML = "";
      return;
    }

    var votes = ensureSignVotes().votes.slice().sort(function (a, b) {
      return new Date(a.at) - new Date(b.at);
    });
    var byChoice = { claimant: [], respondent: [] };
    votes.forEach(function (vote) {
      if (byChoice[vote.choice]) byChoice[vote.choice].push(vote);
    });
    recordEl.innerHTML = parties
      .map(function (party) {
        var roleKey = String(party.role).toLowerCase();
        return signRecordColHtml(party, byChoice[roleKey] || []);
      })
      .join("");
  }

  function sealSignVote(lean) {
    if (!caseItem) return;
    if (findSignVote(currentArbitrator().id)) {
      showToast("Your final ballot is already sealed for this case.");
      return;
    }
    var choice = signChoiceFromLean(lean);
    if (!choice) {
      showToast("Slide toward the claimant or respondent before sealing.");
      return;
    }
    pushHistory();
    var self = currentArbitrator();
    var sealedLean = choice === "claimant" ? -100 : 100;
    ensureSignVotes().votes.push({
      voterId: self.id,
      voterName: self.name,
      voterEmoji: self.emoji,
      voterRank: self.rank,
      choice: choice,
      lean: sealedLean,
      at: new Date().toISOString(),
    });
    renderSignVote();
    setDirty(true);
    var party = partyByRole(choice);
    showToast(
      "Final ballot sealed for the " +
        choice +
        (party ? " (" + party.name + ")." : ".") +
        " Panel votes revealed."
    );
  }

  function bindSignVote() {
    var root = $("ic-sign");
    if (!root || root.getAttribute("data-bound") === "1") return;
    root.setAttribute("data-bound", "1");
  }

  function renderTransactionStats() {
    if (!caseItem) return;
    var seed = caseSeed();
    var contractType = "Multisig escrow";
    var amounts = ["1,250", "2,480", "5,100", "8,750", "12,400", "24,900"];
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var day = 1 + (seed % 28);
    var month = months[(seed >> 3) % 12];
    var amount = amounts[seed % amounts.length] + " KAS";
    var wallets = partyWallets(seed);
    var parties = wallets.claimant + " ? " + wallets.respondent;
    var txDate = day + " " + month + " 2026";

    if ($("ic-stat-contract-type")) $("ic-stat-contract-type").textContent = contractType;
    if ($("ic-stat-tx-date")) $("ic-stat-tx-date").textContent = txDate;
    if ($("ic-stat-parties")) $("ic-stat-parties").textContent = parties;
    if ($("ic-stat-amount")) $("ic-stat-amount").textContent = amount;

    var ws = ensureWorkspace(caseItem);
    ws.fields.txContractType = contractType;
    ws.fields.txDate = txDate;
    ws.fields.txParties = parties;
    ws.fields.txAmount = amount;
    ws.fields.claimAmount = amount;
  }

  function renderCaseChrome() {
    var bareTitle =
      window.StarlingPriorities && window.StarlingPriorities.bareCaseTitle
        ? window.StarlingPriorities.bareCaseTitle(
            caseItem.title,
            caseItem.caseNumber
          )
        : caseItem.title;
    if (bareTitle && bareTitle !== caseItem.title) {
      caseItem.title = bareTitle;
    }
    var number = caseItem.caseNumber ? "#" + caseItem.caseNumber + " ? " : "";
    if (el.titleInput) {
      el.titleInput.value = number + (bareTitle || "Untitled case");
    }
    document.title = (caseItem.caseNumber || "Case") + " ? workspace";

    if (el.docMeta) {
      var expertise =
        caseItem.expertiseLabel ||
        (caseItem.expertise &&
          window.StarlingPriorities &&
          window.StarlingPriorities.expertiseLabel &&
          window.StarlingPriorities.expertiseLabel(caseItem.expertise)) ||
        caseItem.expertise ||
        "";
      el.docMeta.textContent =
        (caseItem.caseNumber ? "Case " + caseItem.caseNumber : "Case") +
        (expertise ? " ? " + expertise : "") +
        (team && team.name ? " ? " + team.name : "");
    }
    if (el.docDescription) {
      el.docDescription.textContent =
        caseItem.description || "No description was provided for this case file.";
    }

    renderCaseFiles();
    closeFilePreview();
    renderTransactionStats();
    renderReputationReports();
    renderPartyChats();
    renderPanelDiscussion();
    renderPoll();
    renderSignVote();
    renderEthicsRatings();
    renderReadyToSign();
    updateSignStepLock();
    updateStepperProgress();

    updateStatusBadge();
    updateArchiveUi();
    updatePublishState();
  }

  function init() {
    initDom();
    team = loadTeam();
    var priorityId = params().get("priority");

    if (!team || !priorityId || !window.StarlingPriorities) {
      showEmpty();
      bindChrome();
      return;
    }

    window.StarlingPriorities.ensurePriorities(team);
    caseItem = window.StarlingPriorities.getPriorityById(team, priorityId);
    if (!caseItem) {
      showEmpty();
      bindChrome();
      return;
    }

    ensureWorkspace(caseItem);
    showApp();
    bindChrome();
    setSidebarCollapsed(isSidebarCollapsed());
    bindForm();
    fillFormFromWorkspace();
    renderCaseChrome();
    setStage(caseItem.caseWorkspace.stage || "discovery", true);
    setInfoPage(caseItem.caseWorkspace.infoPage || "transaction", true);
    updateRefundSection();
    updateHistoryButtons();
    setDirty(false);

    var seenKey = "ic-case-toast:" + caseItem.id;
    if (!sessionStorage.getItem(seenKey)) {
      showToast(
        "Case workspace ready. Track filings, evidence fields, and lifecycle steps for this matter."
      );
      try {
        sessionStorage.setItem(seenKey, "1");
      } catch (e) {
        /* ignore */
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
