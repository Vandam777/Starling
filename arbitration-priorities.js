(function () {
  var STORAGE_KEY = "starling-active-arbitration-room";

  var team = null;

  var el = {
    back: document.getElementById("priorities-back"),
    teamLabel: document.getElementById("priorities-team-label"),
    pageTitle: document.getElementById("priorities-page-title"),
    list: document.getElementById("priorities-ranker-list"),
    addForm: document.getElementById("priorities-add-form"),
    addTitle: document.getElementById("priority-add-title"),
    addDesc: document.getElementById("priority-add-desc"),
    contextMenu: document.getElementById("priorities-context-menu"),
    contextComplete: document.getElementById("priorities-context-complete"),
    contextDelete: document.getElementById("priorities-context-delete"),
    undoBtn: document.getElementById("priorities-undo"),
    redoBtn: document.getElementById("priorities-redo"),
  };

  var contextMenuTargetId = null;
  var undoStack = [];
  var redoStack = [];
  var MAX_HISTORY = 50;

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

    // Account-scoped teams live in StarlingArbitrationRooms; do not fall back to the shared key.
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

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function clonePrioritiesSnapshot() {
    if (!team || !team.priorities) return [];
    return JSON.parse(JSON.stringify(team.priorities));
  }

  function applyPrioritiesSnapshot(snapshot) {
    if (!team) return;
    team.priorities = JSON.parse(JSON.stringify(snapshot || []));
    if (window.StarlingPriorities && window.StarlingPriorities.sortByVotes) {
      team.priorities = window.StarlingPriorities.sortByVotes(team.priorities);
    }
  }

  function pushHistory() {
    undoStack.push(clonePrioritiesSnapshot());
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack.length = 0;
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    if (el.undoBtn) el.undoBtn.disabled = undoStack.length === 0;
    if (el.redoBtn) el.redoBtn.disabled = redoStack.length === 0;
  }

  function undo() {
    if (!undoStack.length || !team) return;
    redoStack.push(clonePrioritiesSnapshot());
    applyPrioritiesSnapshot(undoStack.pop());
    closeContextMenu();
    renderList();
    updateHistoryButtons();
  }

  function redo() {
    if (!redoStack.length || !team) return;
    undoStack.push(clonePrioritiesSnapshot());
    applyPrioritiesSnapshot(redoStack.pop());
    closeContextMenu();
    renderList();
    updateHistoryButtons();
  }

  var ARBITRATION_CASE_LIST_START = 312;

  function isCaseItem(item) {
    return !!(item && (item.kind === "case" || item.caseNumber));
  }

  function isCaseCompleted(item) {
    return !!(item && (item.completed || item.status === "completed"));
  }

  function caseNumberSortValue(item) {
    var raw = String((item && item.caseNumber) || "");
    var digits = raw.replace(/\D+/g, "");
    return digits ? parseInt(digits, 10) : 0;
  }

  function orderCasePriorities(items) {
    var pendingCases = (items || [])
      .filter(function (item) {
        return isCaseItem(item) && !isCaseCompleted(item);
      })
      .sort(function (a, b) {
        return caseNumberSortValue(a) - caseNumberSortValue(b);
      });
    var completedCases = (items || [])
      .filter(function (item) {
        return isCaseItem(item) && isCaseCompleted(item);
      })
      .sort(function (a, b) {
        return caseNumberSortValue(a) - caseNumberSortValue(b);
      });
    return {
      completedCases: completedCases,
      pendingCases: pendingCases,
      ordered: completedCases.concat(pendingCases),
    };
  }

  function appendSectionLabel(label) {
    var li = document.createElement("li");
    li.className = "ranker-section-label";
    li.setAttribute("aria-hidden", "true");
    li.textContent = label;
    el.list.appendChild(li);
  }

  function renderList() {
    if (!el.list || !window.StarlingPriorities) return;
    var items = window.StarlingPriorities.ensurePriorities(team);
    var groups = orderCasePriorities(items);
    var ordered = groups.ordered.length ? groups.ordered : items.slice();
    el.list.innerHTML = "";

    ordered.forEach(function (item, index) {
      if (groups.completedCases.length && item === groups.completedCases[0]) {
        appendSectionLabel("Completed cases");
      }
      if (groups.pendingCases.length && item === groups.pendingCases[0]) {
        appendSectionLabel("Pending review");
      }

      var isCompleted = isCaseCompleted(item);
      var isPendingCase = isCaseItem(item) && !isCompleted;
      var displayNumber = ARBITRATION_CASE_LIST_START + index;
      var displayTitle = isCaseItem(item)
        ? window.StarlingPriorities && window.StarlingPriorities.displayCaseTitle
          ? window.StarlingPriorities.displayCaseTitle(item)
          : "#" +
            (item.caseNumber || "—") +
            " — " +
            (item.title || "Untitled case")
        : item.title || "Untitled priority";
      var expertise =
        item.expertiseLabel ||
        (item.expertise && window.StarlingPriorities.expertiseLabel
          ? window.StarlingPriorities.expertiseLabel(item.expertise)
          : item.expertise) ||
        "";

      var li = document.createElement("li");
      li.className = "ranker-item ranker-item--clickable";
      if (isCaseItem(item)) li.className += " ranker-item--case";
      if (isPendingCase) li.className += " ranker-item--pending";
      if (isCompleted) li.className += " ranker-item--completed";
      li.dataset.id = item.id;
      if (window.StarlingPriorities && window.StarlingPriorities.caseWorkspacePageUrl) {
        li.dataset.href = window.StarlingPriorities.caseWorkspacePageUrl(team, item.id);
      } else if (window.StarlingPriorities && window.StarlingPriorities.whiteboardPageUrl) {
        li.dataset.href = window.StarlingPriorities.whiteboardPageUrl(team, item.id);
      }

      var rank = document.createElement("span");
      rank.className = "ranker-rank";
      rank.textContent = String(displayNumber);
      rank.setAttribute("aria-label", "Case " + displayNumber);

      var thumb = document.createElement("span");
      thumb.className = "ranker-thumb";
      thumb.setAttribute("aria-hidden", "true");
      if (isCaseItem(item)) {
        thumb.className += " ranker-thumb--file";
        thumb.innerHTML =
          '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
          '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>' +
          '<polyline points="14 2 14 8 20 8"/>' +
          "</svg>";
      } else {
        thumb.textContent =
          item.thumb ||
          (window.StarlingPriorities && window.StarlingPriorities.ensureItemThumb
            ? window.StarlingPriorities.ensureItemThumb(item)
            : "📋");
      }

      var body = document.createElement("div");
      body.className = "ranker-body";
      body.setAttribute("role", "link");
      body.setAttribute("tabindex", "0");
      body.setAttribute(
        "aria-label",
        (isPendingCase
          ? "Pending review case #" + (item.caseNumber || "")
          : isCompleted && isCaseItem(item)
            ? "Completed case #" + (item.caseNumber || "")
            : isCompleted
              ? "Completed priority"
              : "Open whiteboard for") +
          ": " +
          displayTitle
      );

      var titleHtml =
        '<h3 class="ranker-title">' + escapeHtml(displayTitle) + "</h3>";
      var badgeHtml = isPendingCase
        ? '<span class="ranker-pending-badge">Pending Review</span>'
        : "";
      var metaHtml = expertise
        ? '<p class="ranker-meta">' + escapeHtml(expertise) + "</p>"
        : "";
      var descHtml =
        '<p class="ranker-desc">' +
        escapeHtml(item.description || "") +
        "</p>";
      body.innerHTML = titleHtml + badgeHtml + metaHtml + descHtml;

      var vote = document.createElement("div");
      vote.className = "ranker-vote";
      vote.innerHTML =
        '<button type="button" class="ranker-vote-btn" data-vote="up" aria-label="Vote up">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>' +
        "</button>" +
        '<span class="ranker-vote-score">' +
        escapeHtml(String(item.votes || 0)) +
        "</span>" +
        '<button type="button" class="ranker-vote-btn" data-vote="down" aria-label="Vote down">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>' +
        "</button>";

      var actions = document.createElement("div");
      actions.className = "ranker-actions";

      if (!isCompleted) {
        var completeBtn = document.createElement("button");
        completeBtn.type = "button";
        completeBtn.className = "ranker-complete-btn";
        completeBtn.setAttribute("aria-label", "Mark " + displayTitle + " complete");
        completeBtn.textContent = "Complete";
        completeBtn.addEventListener("click", function (event) {
          event.stopPropagation();
          completePriority(item.id);
        });
        actions.appendChild(completeBtn);
      }

      var deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "ranker-delete-btn";
      deleteBtn.setAttribute("aria-label", "Delete " + displayTitle);
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        deletePriority(item.id);
      });
      actions.appendChild(deleteBtn);

      li.appendChild(rank);
      li.appendChild(thumb);
      li.appendChild(body);
      li.appendChild(vote);
      li.appendChild(actions);
      el.list.appendChild(li);
    });

    saveTeam();
  }

  function ensureContextMenu() {
    if (!el.contextMenu) return;
    if (el.contextMenu.parentNode !== document.body) {
      document.body.appendChild(el.contextMenu);
    }
  }

  function closeContextMenu() {
    contextMenuTargetId = null;
    if (!el.contextMenu) return;
    el.contextMenu.classList.remove("is-open");
    el.contextMenu.setAttribute("hidden", "");
    el.contextMenu.style.left = "";
    el.contextMenu.style.top = "";
    document.querySelectorAll(".ranker-item--context").forEach(function (node) {
      node.classList.remove("ranker-item--context");
    });
  }

  function updateContextMenuActions(id) {
    if (!window.StarlingPriorities || !team) return;
    var item = window.StarlingPriorities.getPriorityById(team, id);
    var isCompleted = isCaseCompleted(item);
    if (el.contextComplete) {
      el.contextComplete.hidden = isCompleted;
      el.contextComplete.disabled = isCompleted;
    }
  }

  function openContextMenu(clientX, clientY, id, itemEl) {
    if (!el.contextMenu || !id) return;
    ensureContextMenu();
    contextMenuTargetId = id;
    updateContextMenuActions(id);
    document.querySelectorAll(".ranker-item--context").forEach(function (node) {
      node.classList.remove("ranker-item--context");
    });
    if (itemEl) itemEl.classList.add("ranker-item--context");

    el.contextMenu.classList.add("is-open");
    el.contextMenu.removeAttribute("hidden");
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

  function showContextMenuForItem(event) {
    var itemEl = event.target.closest(".ranker-item");
    if (!itemEl || !team || !el.list || !el.list.contains(itemEl)) return;
    var id = itemEl.getAttribute("data-id");
    if (!id) return;
    event.preventDefault();
    event.stopPropagation();
    openContextMenu(event.clientX, event.clientY, id, itemEl);
  }

  function deletePriority(id) {
    if (!team || !id || !window.StarlingPriorities) return;
    var item = window.StarlingPriorities.getPriorityById(team, id);
    if (!item) return;
    var label = item.title || "this priority";
    if (!confirm('Delete "' + label + '" from the list?')) return;
    pushHistory();
    window.StarlingPriorities.removeItem(team, id);
    closeContextMenu();
    renderList();
  }

  function completePriority(id) {
    if (!team || !id || !window.StarlingPriorities) return;
    var item = window.StarlingPriorities.getPriorityById(team, id);
    if (!item || isCaseCompleted(item)) return;
    pushHistory();
    window.StarlingPriorities.markComplete(team, id);
    closeContextMenu();
    renderList();
  }

  function completeContextTarget() {
    if (!contextMenuTargetId) return;
    completePriority(contextMenuTargetId);
  }

  function deleteContextTarget() {
    if (!contextMenuTargetId) return;
    deletePriority(contextMenuTargetId);
  }

  function handleListContextMenu(event) {
    showContextMenuForItem(event);
  }

  function handleListPointerDown(event) {
    if (event.button !== 2) return;
    showContextMenuForItem(event);
  }

  function handleListClick(event) {
    var itemEl = event.target.closest(".ranker-item");
    if (!itemEl || !team) return;
    var id = itemEl.dataset.id;
    if (!id) return;

    var item = window.StarlingPriorities.getPriorityById(team, id);

    var voteBtn = event.target.closest("[data-vote]");
    if (voteBtn) {
      if (item && item.completed) return;
      event.stopPropagation();
      if (
        window.StarlingArbitrationRooms &&
        window.StarlingArbitrationRooms.canCastInContext &&
        !window.StarlingArbitrationRooms.canCastInContext(team, "priorities", "u-self")
      ) {
        window.alert(
          (window.StarlingArbitrationRooms.describeDelegationBlock &&
            window.StarlingArbitrationRooms.describeDelegationBlock(
              team,
              "priorities",
              "u-self"
            )) ||
            "You delegated Priorities to another member."
        );
        return;
      }
      pushHistory();
      var delta = voteBtn.getAttribute("data-vote") === "up" ? 1 : -1;
      window.StarlingPriorities.vote(team, id, delta);
      renderList();
      return;
    }

    var href = itemEl.dataset.href;
    if (href) {
      window.location.href = href;
    }
  }

  function handleListKeydown(event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    var body = event.target.closest(".ranker-body");
    if (!body) return;
    var itemEl = body.closest(".ranker-item");
    if (!itemEl || !itemEl.dataset.href) return;
    event.preventDefault();
    window.location.href = itemEl.dataset.href;
  }

  function handleAdd(event) {
    event.preventDefault();
    if (!team || !el.addTitle) return;
    var title = el.addTitle.value;
    var desc = el.addDesc ? el.addDesc.value : "";
    pushHistory();
    window.StarlingPriorities.addItem(team, title, desc);
    el.addTitle.value = "";
    if (el.addDesc) el.addDesc.value = "";
    renderList();
  }

  function init() {
    team = loadTeam();
    if (!team) {
      window.location.href = "arbitration-page.html";
      return;
    }

    if (el.teamLabel) {
      el.teamLabel.textContent = (team.name || "Arbitration panel") + " · Case files";
    }
    if (el.pageTitle) {
      el.pageTitle.textContent = "Refund & payment-request cases";
    }
    var lead = document.querySelector(".priorities-lead");
    if (lead) {
      lead.textContent =
        "Case files sent to this panel for ruling. Completed cases stay in the list; pending review cases are ranked next.";
    }
    if (el.addTitle) {
      el.addTitle.placeholder = "Case title or payment/refund issue…";
    }
    if (el.addDesc) {
      el.addDesc.placeholder = "Optional case details…";
    }
    var addTitleEl = document.getElementById("priorities-add-title");
    if (addTitleEl) addTitleEl.textContent = "Add a case file";
    if (el.back) {
      var backUrl = "arbitration-page.html";
      if (team.id) backUrl += "?id=" + encodeURIComponent(team.id);
      el.back.href = backUrl;
    }

    window.StarlingPriorities.ensurePriorities(team);
    saveTeam();
    renderList();
    updateHistoryButtons();

    ensureContextMenu();

    if (el.undoBtn) {
      el.undoBtn.addEventListener("click", undo);
    }
    if (el.redoBtn) {
      el.redoBtn.addEventListener("click", redo);
    }

    if (el.list) {
      el.list.addEventListener("click", handleListClick);
      el.list.addEventListener("keydown", handleListKeydown);
      el.list.addEventListener("contextmenu", handleListContextMenu);
      el.list.addEventListener("pointerdown", handleListPointerDown);
    }
    if (el.addForm) {
      el.addForm.addEventListener("submit", handleAdd);
    }
    if (el.contextComplete) {
      el.contextComplete.addEventListener("click", function () {
        completeContextTarget();
      });
    }
    if (el.contextDelete) {
      el.contextDelete.addEventListener("click", function () {
        deleteContextTarget();
      });
    }

    document.addEventListener("mousedown", function (event) {
      if (!el.contextMenu || !el.contextMenu.classList.contains("is-open")) return;
      if (event.button !== 0) return;
      if (!el.contextMenu.contains(event.target)) closeContextMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeContextMenu();

      if (!event.ctrlKey && !event.metaKey) return;
      var tag = event.target && event.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (event.key === "z" || event.key === "Z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (event.key === "y" || event.key === "Y") {
        event.preventDefault();
        redo();
      }
    });
    window.addEventListener("resize", closeContextMenu);
    window.addEventListener("scroll", closeContextMenu, true);

    if (window.StarlingSession) window.StarlingSession.initTopBarAuth();
  }

  init();
})();
