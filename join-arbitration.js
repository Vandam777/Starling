(function () {
  var PUBLISHED_FLAG = "starling-arbitrator-just-published";
  var data = window.StarlingArbitrationTeams;

  if (!data) return;

  var CATEGORIES = [
    { id: "all", label: "All teams" },
    { id: "business", label: "Business & contracts" },
    { id: "software", label: "Software and Coding" },
    { id: "labor", label: "Labor & workplace" },
    { id: "consumer", label: "Consumer & marketplace" },
    { id: "transport", label: "Taxi & transport" },
    { id: "other", label: "Other" },
  ];

  var TEAMS = data.teams;

  var typeListEl = document.getElementById("joinArbitrationTypeList");
  var rowsEl = document.getElementById("join-arbitration-rows");
  var searchInput = document.getElementById("join-arbitration-query");
  var meta = document.getElementById("join-arbitration-meta");
  var emptyState = document.getElementById("join-arbitration-empty");
  var publishedBanner = document.getElementById("joinArbitrationPublished");
  var teamDialog = document.getElementById("arbTeamDialog");
  var teamDialogBody = document.getElementById("arbTeamDialogBody");
  var activeCategory = "all";
  var searchQuery = "";
  var typeButtons = [];

  function slugName(name) {
    return String(name || "").toLowerCase();
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function formatMonth(dateStr) {
    if (!dateStr) return "";
    var parts = String(dateStr).split("-");
    if (parts.length < 2) return dateStr;
    var months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    var month = parseInt(parts[1], 10);
    return months[month - 1] + " " + parts[0];
  }

  function renderDialogComment(comment) {
    return (
      '<article class="arb-team-dialog-comment">' +
      '<header class="arb-team-dialog-comment-head">' +
      '<strong class="arb-team-dialog-comment-client">' +
      escapeHtml(comment.client) +
      "</strong>" +
      '<time class="arb-team-dialog-comment-date" datetime="' +
      escapeHtml(comment.date) +
      '">' +
      escapeHtml(formatMonth(comment.date)) +
      "</time>" +
      "</header>" +
      '<p class="arb-team-dialog-comment-text">' +
      escapeHtml(comment.text) +
      "</p>" +
      "</article>"
    );
  }

  function renderTeamDialog(team) {
    if (!teamDialogBody) return;
    var memberLabel = team.members === 1 ? "1 arbitrator" : team.members + " arbitrators";
    var comments = team.comments || [];
    var avgTime = data.getAvgDecisionTimeLabel(team);

    teamDialogBody.innerHTML =
      '<div class="arb-team-dialog-body">' +
      '<header class="arb-team-dialog-header">' +
      '<div class="arb-team-dialog-title-row">' +
      '<h2 id="arbTeamDialogTitle">' +
      escapeHtml(team.name) +
      "</h2>" +
      '<span class="join-arb-rank">#' +
      team.rank +
      "</span>" +
      "</div>" +
      '<p class="arb-team-dialog-desc">' +
      escapeHtml(team.desc) +
      "</p>" +
      '<div class="join-arb-tags">' +
      data.renderCategoryTagsHtml(team) +
      "</div>" +
      "</header>" +
      '<div class="arb-team-dialog-grid">' +
      '<section class="arb-team-dialog-section arb-team-dialog-section--principles" aria-labelledby="arb-dialog-principles-title">' +
      '<h3 id="arb-dialog-principles-title">Principles &amp; how we decide</h3>' +
      '<p class="arb-team-dialog-principles">' +
      escapeHtml(data.getPrinciples(team)) +
      "</p>" +
      '<p class="arb-team-dialog-approach">' +
      escapeHtml(data.getDecisionApproach(team)) +
      "</p>" +
      "</section>" +
      '<section class="arb-team-dialog-section arb-team-dialog-section--track" aria-labelledby="arb-dialog-track-record-title">' +
      '<h3 id="arb-dialog-track-record-title">Track record</h3>' +
      '<div class="arb-team-dialog-stats">' +
      '<div class="arb-team-dialog-stat">' +
      "<strong>" +
      team.casesResolved +
      "</strong>" +
      '<span class="arb-team-dialog-stat-label">Cases ruled on</span>' +
      "</div>" +
      '<div class="arb-team-dialog-stat">' +
      "<strong>" +
      escapeHtml(avgTime) +
      "</strong>" +
      '<span class="arb-team-dialog-stat-label">Avg decision time</span>' +
      "</div>" +
      '<div class="arb-team-dialog-stat">' +
      "<strong>" +
      escapeHtml(memberLabel) +
      "</strong>" +
      '<span class="arb-team-dialog-stat-label">Panel size</span>' +
      "</div>" +
      '<div class="arb-team-dialog-stat">' +
      "<strong>" +
      escapeHtml(data.getNeverOverturnedLabel(team)) +
      "</strong>" +
      '<span class="arb-team-dialog-stat-label">Rulings never overturned</span>' +
      "</div>" +
      '<div class="arb-team-dialog-stat">' +
      "<strong>" +
      escapeHtml(data.getSignOffLabel(team)) +
      "</strong>" +
      '<span class="arb-team-dialog-stat-label">Arbitrators who sign off each case</span>' +
      "</div>" +
      "</div>" +
      "</section>" +
      '<section class="arb-team-dialog-section arb-team-dialog-section--reviews" aria-labelledby="arb-dialog-reviews-title">' +
      '<h3 id="arb-dialog-reviews-title">Rating &amp; client reviews</h3>' +
      '<div class="arb-team-dialog-rating">' +
      data.renderFiveStarHtml(team.rating) +
      '<span class="arb-team-dialog-review-count">' +
      team.reviewCount +
      " reviews from past clients</span>" +
      "</div>" +
      (comments.length
        ? '<div class="arb-team-dialog-comments">' +
          comments.map(renderDialogComment).join("") +
          "</div>"
        : '<p class="arb-team-dialog-empty">No client reviews published yet.</p>') +
      "</section>" +
      "</div>" +
      '<footer class="arb-team-dialog-footer">' +
      '<a class="arb-team-dialog-history-link" href="arbitration-team-history.html?id=' +
      encodeURIComponent(team.id) +
      '">View full history &amp; reviews</a>' +
      (data.isJoined && data.isJoined(team.id)
        ? '<span class="btn-join-action btn-join-action--joined">Joined</span>'
        : '<button type="button" class="btn-join-action btn-join-action--request arb-team-dialog-join" data-team-name="' +
          escapeHtml(team.name) +
          '">Request to Join</button>') +
      "</footer>" +
      "</div>";

    var joinBtn = teamDialogBody.querySelector(".arb-team-dialog-join");
    if (joinBtn) {
      joinBtn.addEventListener("click", function (event) {
        event.stopPropagation();
        handleJoinRequest(team.id || joinBtn.getAttribute("data-team-name") || team.name);
      });
    }
  }

  function openTeamDialog(teamId) {
    if (!teamDialog || !teamId) return;
    var team = data.getById(teamId);
    if (!team) return;
    renderTeamDialog(team);
    if (typeof teamDialog.showModal === "function") {
      teamDialog.showModal();
    }
  }

  function closeTeamDialog() {
    if (!teamDialog) return;
    if (typeof teamDialog.close === "function") {
      teamDialog.close();
    }
  }

  function handleJoinRequest(teamIdOrName) {
    if (!window.StarlingSession || !window.StarlingSession.getUser()) {
      window.location.href = "auth.html#signin";
      return;
    }

    var team = null;
    if (teamIdOrName) {
      team = data.getById(teamIdOrName);
      if (!team) {
        team = TEAMS.find(function (entry) {
          return entry && entry.name === teamIdOrName;
        });
      }
    }

    if (team && data.joinTeam) {
      var joined = data.joinTeam(team);
      if (!joined) {
        window.alert("Could not save this join. Please try again.");
        return;
      }
      window.location.href = "my-teams.html#arbitration";
      return;
    }

    window.alert("Request sent to join: " + (teamIdOrName || "this team") + " (preview)");
  }

  function bindTeamDialog() {
    if (!teamDialog) return;
    teamDialog.addEventListener("click", function (event) {
      if (event.target === teamDialog) {
        closeTeamDialog();
      }
    });
    teamDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closeTeamDialog();
    });
  }

  function bindRowInteractions() {
    if (!rowsEl) return;
    rowsEl.querySelectorAll(".join-row").forEach(function (row) {
      var teamId = row.getAttribute("data-team-id");
      if (!teamId) return;

      row.addEventListener("click", function (event) {
        if (
          event.target.closest(".btn-join-action") ||
          event.target.closest(".join-arb-history-link")
        ) {
          return;
        }
        openTeamDialog(teamId);
      });

      row.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        if (event.target.closest(".btn-join-action")) return;
        event.preventDefault();
        openTeamDialog(teamId);
      });
    });

    rowsEl.querySelectorAll(".btn-join-action").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.stopPropagation();
        var row = button.closest(".join-row");
        var teamId = row ? row.getAttribute("data-team-id") : null;
        var teamName = row ? row.querySelector(".join-team-name").textContent : "this team";
        handleJoinRequest(teamId || teamName);
      });
    });
  }

  function countForCategory(categoryId) {
    if (categoryId === "all") return TEAMS.length;
    return TEAMS.filter(function (team) {
      return data.teamHasCategory(team, categoryId);
    }).length;
  }

  function renderCategoryFilters() {
    if (!typeListEl) return;
    typeListEl.innerHTML = CATEGORIES.map(function (cat, index) {
      var count = countForCategory(cat.id);
      var isActive = index === 0;
      return (
        '<li><button type="button" class="join-type-btn' +
        (isActive ? " is-active" : "") +
        '" data-category="' +
        cat.id +
        '" aria-pressed="' +
        (isActive ? "true" : "false") +
        '">' +
        cat.label +
        '<span class="join-type-count">' +
        count +
        "</span></button></li>"
      );
    }).join("");
    typeButtons = typeListEl.querySelectorAll(".join-type-btn");
    typeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-category") || "all";
        typeButtons.forEach(function (other) {
          var isActive = other === btn;
          other.classList.toggle("is-active", isActive);
          other.setAttribute("aria-pressed", isActive ? "true" : "false");
        });
        updateResults();
      });
    });
  }

  function renderRows() {
    if (!rowsEl) return;
    rowsEl.innerHTML = TEAMS.map(function (team) {
      var categories = data.getCategories(team);
      var memberLabel = team.members === 1 ? "1 person" : team.members + " people";
      var alreadyJoined = data.isJoined && data.isJoined(team.id);
      return (
        '<tr class="join-row join-row--interactive" tabindex="0" role="button" aria-label="View details for ' +
        escapeHtml(team.name) +
        '" data-team-id="' +
        escapeHtml(team.id) +
        '" data-categories="' +
        categories.join(" ") +
        '" data-name="' +
        slugName(team.name) +
        '"' +
        (typeof team.lat === "number" ? ' data-lat="' + team.lat + '"' : "") +
        (typeof team.lng === "number" ? ' data-lng="' + team.lng + '"' : "") +
        ">" +
        '<td class="join-team-cell">' +
        '<span class="join-team-name">' +
        team.name +
        "</span>" +
        '<span class="join-team-desc">' +
        team.desc +
        "</span>" +
        '<a class="join-arb-history-link" href="arbitration-team-history.html?id=' +
        encodeURIComponent(team.id) +
        '">History &amp; client reviews</a>' +
        "</td>" +
        '<td class="join-arb-rating-cell">' +
        data.renderFiveStarHtml(team.rating) +
        '<span class="join-arb-review-count">' +
        team.reviewCount +
        " reviews</span>" +
        "</td>" +
        '<td><div class="join-arb-tags">' +
        data.renderCategoryTagsHtml(team) +
        "</div></td>" +
        '<td class="join-members">' +
        memberLabel +
        "</td>" +
        '<td class="join-arb-cases">' +
        team.casesResolved +
        "</td>" +
        '<td class="join-action-cell">' +
        (alreadyJoined
          ? '<span class="btn-join-action btn-join-action--joined" aria-label="Already joined">Joined</span>'
          : '<button type="button" class="btn-join-action btn-join-action--request">Request to Join</button>') +
        "</td>" +
        "</tr>"
      );
    }).join("");

    bindRowInteractions();
  }

  function rowMatches(row) {
    var categories = (row.getAttribute("data-categories") || "").split(/\s+/).filter(Boolean);
    var name = (row.getAttribute("data-name") || "").toLowerCase();
    var desc = row.querySelector(".join-team-desc");
    var descText = desc ? desc.textContent.toLowerCase() : "";
    var categoryOk =
      activeCategory === "all" || categories.indexOf(activeCategory) !== -1;
    var q = searchQuery.trim().toLowerCase();
    var categoryText = categories
      .map(function (id) {
        return data.getCategoryLabel(id).toLowerCase();
      })
      .join(" ");
    var searchOk =
      !q ||
      name.indexOf(q) !== -1 ||
      descText.indexOf(q) !== -1 ||
      categoryText.indexOf(q) !== -1 ||
      categories.join(" ").indexOf(q) !== -1;
    return categoryOk && searchOk;
  }

  function updateResults() {
    if (!rowsEl) return;
    var rows = rowsEl.querySelectorAll(".join-row");
    var visible = 0;
    rows.forEach(function (row) {
      var show = rowMatches(row);
      row.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });
    if (meta) {
      meta.textContent =
        visible === 1
          ? "Showing 1 arbitration team"
          : "Showing " + visible + " arbitration teams";
    }
    if (emptyState) {
      emptyState.classList.toggle("is-hidden", visible > 0);
    }
  }

  function showPublishedBanner() {
    try {
      if (sessionStorage.getItem(PUBLISHED_FLAG) !== "1") return;
      sessionStorage.removeItem(PUBLISHED_FLAG);
    } catch (err) {
      return;
    }
    if (publishedBanner) {
      publishedBanner.classList.remove("is-hidden");
    }
  }

  renderCategoryFilters();
  renderRows();
  bindTeamDialog();
  showPublishedBanner();
  updateResults();

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value;
      updateResults();
    });
  }
})();
