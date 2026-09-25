(function () {
  var PAGE_SIZE = 18;
  var TEAMS = window.STARLING_JOIN_TEAMS || [];
  var tbody = document.getElementById("join-team-rows");
  var typeButtons = document.querySelectorAll(".join-type-btn");
  var accessButtons = document.querySelectorAll("#joinAccessFilters .join-filter-btn");
  var memberButtons = document.querySelectorAll("#joinMemberFilters .join-filter-btn");
  var investmentSlider = document.getElementById("joinInvestmentMax");
  var investmentLabel = document.getElementById("joinInvestmentMaxLabel");
  var clearFiltersBtn = document.getElementById("joinClearFilters");
  var paginationEl = document.getElementById("joinPagination");
  var searchInput = document.getElementById("join-query");
  var meta = document.getElementById("join-results-meta");
  var emptyState = document.getElementById("join-empty");
  var dialog = document.getElementById("joinTeamDialog");
  var dialogClose = document.getElementById("joinTeamDialogClose");
  var dialogPdf = document.getElementById("joinTeamDialogPdf");
  var requestDialog = document.getElementById("joinRequestDialog");
  var requestClose = document.getElementById("joinRequestClose");
  var requestCancel = document.getElementById("joinRequestCancel");
  var requestForm = document.getElementById("joinRequestForm");
  var requestVerifyEl = document.getElementById("joinRequestVerify");
  var requestStatusEl = document.getElementById("joinRequestStatus");
  var requestStatement = document.getElementById("joinRequestStatement");
  var activeRequest = null;
  var activeCategory = "all";
  var activeAccess = "all";
  var activeMembers = "all";
  var maxInvestment = 1500;
  var searchQuery = "";
  var currentPage = 1;
  var activePreview = null;
  var pdfExporting = false;
  var filteredTeams = TEAMS.slice();

  var CONSENSUS_OPTIONS = [
    "Democratic vote",
    "Democratic +",
    "Supermajority",
    "Full consensus",
    "Delegate system",
    "Fist to five",
    "Rotating leadership",
    "Dictatorship",
  ];

  var VOTE_TIME_OPTIONS = ["1 day", "3 days", "5 days", "7 days"];

  var CATEGORY_LABELS = {
    charity: "Charity & causes",
    business: "Business ventures",
    bulk: "Bulk buying & deals",
    neighborhood: "Neighborhood projects",
    learning: "Learning & skills",
    food: "Food & retail co-ops",
    dao: "DAOs",
  };

  var TAG_LABELS = {
    charity: "Charity",
    business: "Business",
    bulk: "Bulk buying",
    neighborhood: "Neighborhood",
    learning: "Learning",
    food: "Food co-op",
    dao: "DAO",
  };

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hashSeed(value) {
    var h = 0;
    var s = String(value || "");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function avgInvestmentForTeam(team) {
    var seed = hashSeed(String(team.teamNumber) + "::" + team.name);
    return Math.round(140 + (seed % 760) + team.members * 3.5);
  }

  function accessLabel(access) {
    return access === "permissioned" ? "Permissioned" : "Open";
  }

  function memberSizeBucket(count) {
    if (count <= 15) return "small";
    if (count <= 30) return "medium";
    return "large";
  }

  function teamMatchesFilters(team) {
    if (activeCategory !== "all" && team.category !== activeCategory) return false;
    if (activeAccess !== "all" && team.access !== activeAccess) return false;
    if (activeMembers !== "all" && memberSizeBucket(team.members) !== activeMembers) return false;
    if (avgInvestmentForTeam(team) > maxInvestment) return false;

    var q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    var hay = (
      team.name +
      " " +
      team.desc +
      " " +
      team.category +
      " " +
      String(team.teamNumber)
    ).toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function computeFilteredTeams() {
    return TEAMS.filter(teamMatchesFilters).sort(function (a, b) {
      var af = a && a.featured ? 1 : 0;
      var bf = b && b.featured ? 1 : 0;
      return bf - af;
    });
  }

  function totalPages(count) {
    return Math.max(1, Math.ceil(count / PAGE_SIZE));
  }

  function formatInvestmentLabel(value) {
    if (value >= 1500) return "Any amount";
    if (value <= 0) return "Up to $0";
    return "Up to $" + Number(value).toLocaleString("en-US");
  }

  function teamRowHtml(team, pageHidden) {
    var isRequest = team.access === "permissioned";
    var tag = TAG_LABELS[team.category] || team.category;
    return (
      '<tr class="join-row' +
      (team.featured ? " join-row--featured" : "") +
      (pageHidden ? " is-page-hidden" : "") +
      '" data-category="' +
      escapeHtml(team.category) +
      '" data-name="' +
      escapeHtml(team.name.toLowerCase()) +
      '" data-team-number="' +
      escapeHtml(String(team.teamNumber)) +
      '" data-access="' +
      escapeHtml(team.access) +
      '" data-members="' +
      escapeHtml(String(team.members)) +
      '" data-avg-investment="' +
      escapeHtml(String(avgInvestmentForTeam(team))) +
      '">' +
      '<td class="join-team-number">' +
      escapeHtml(String(team.teamNumber)) +
      "</td>" +
      '<td class="join-team-cell">' +
      '<span class="join-team-name">' +
      escapeHtml(team.name) +
      "</span>" +
      '<span class="join-team-desc">' +
      escapeHtml(team.desc) +
      "</span></td>" +
      '<td><span class="join-tag join-tag--' +
      escapeHtml(team.category) +
      '">' +
      escapeHtml(tag) +
      "</span></td>" +
      '<td class="join-members">' +
      escapeHtml(String(team.members)) +
      "</td>" +
      '<td><span class="join-access join-access--' +
      (isRequest ? "permissioned" : "open") +
      '">' +
      escapeHtml(accessLabel(team.access)) +
      "</span></td>" +
      '<td class="join-action-cell">' +
      joinActionButtonHtml(team) +
      "</td></tr>"
    );
  }

  function teamInfoFromDirectory(team) {
    return {
      teamNumber: team.teamNumber,
      name: team.name,
      groupName: team.name,
      memberCount: team.members,
      members: team.members,
      category: team.category,
      access: team.access,
    };
  }

  function rulesForDirectoryTeam(team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.joinRulesForTeamInfo) {
      return window.StarlingUserTeams.joinRulesForTeamInfo(teamInfoFromDirectory(team));
    }
    if (window.StarlingUserTeams && window.StarlingUserTeams.directoryJoinRules) {
      return window.StarlingUserTeams.directoryJoinRules(teamInfoFromDirectory(team));
    }
    return {
      requireEmployment: false,
      employmentArea: "",
      requireQualifications: false,
      qualificationsNote: "",
      requireCriminalRecord: false,
      acceptVoteFraction: "1/3",
    };
  }

  function hasPendingJoinRequest(team) {
    if (!window.StarlingUserTeams || !window.StarlingUserTeams.getMyJoinApplication) {
      return false;
    }
    return !!window.StarlingUserTeams.getMyJoinApplication(teamInfoFromDirectory(team));
  }

  function joinActionButtonHtml(team) {
    var isRequest = team.access === "permissioned";
    if (!isRequest) {
      return '<button type="button" class="btn-join-action btn-join-action--join">Join Team</button>';
    }
    if (hasPendingJoinRequest(team)) {
      return '<button type="button" class="btn-join-action btn-join-action--pending" disabled>Request pending</button>';
    }
    return '<button type="button" class="btn-join-action btn-join-action--request">Request to Join</button>';
  }

  function renderPagination(pageCount) {
    if (!paginationEl) return;
    if (pageCount <= 1) {
      paginationEl.innerHTML = "";
      paginationEl.hidden = true;
      return;
    }
    paginationEl.hidden = false;
    var html = "";
    html +=
      '<button type="button" class="join-page-btn join-page-btn--prev" data-page="prev"' +
      (currentPage <= 1 ? " disabled" : "") +
      ">Previous</button>";
    html += '<span class="join-page-list" role="group" aria-label="Pages">';
    for (var p = 1; p <= pageCount; p++) {
      html +=
        '<button type="button" class="join-page-btn' +
        (p === currentPage ? " is-active" : "") +
        '" data-page="' +
        p +
        '" aria-current="' +
        (p === currentPage ? "page" : "false") +
        '">' +
        p +
        "</button>";
    }
    html += "</span>";
    html +=
      '<button type="button" class="join-page-btn join-page-btn--next" data-page="next"' +
      (currentPage >= pageCount ? " disabled" : "") +
      ">Next</button>";
    paginationEl.innerHTML = html;
  }

  function updateMeta(filteredCount) {
    if (!meta) return;
    if (!filteredCount) {
      meta.textContent = "No teams match your filters";
      return;
    }
    var pages = totalPages(filteredCount);
    if (currentPage > pages) currentPage = pages;
    var start = (currentPage - 1) * PAGE_SIZE + 1;
    var end = Math.min(filteredCount, currentPage * PAGE_SIZE);
    meta.textContent =
      "Showing " +
      start +
      "\u2013" +
      end +
      " of " +
      filteredCount +
      (filteredCount === 1 ? " team" : " teams") +
      (pages > 1 ? " \u00b7 page " + currentPage + " of " + pages : "");
  }

  function renderTable() {
    filteredTeams = computeFilteredTeams();
    var pages = totalPages(filteredTeams.length);
    if (currentPage > pages) currentPage = pages;
    if (currentPage < 1) currentPage = 1;

    if (!tbody) return;
    var html = "";
    filteredTeams.forEach(function (team, index) {
      var page = Math.floor(index / PAGE_SIZE) + 1;
      html += teamRowHtml(team, page !== currentPage);
    });
    tbody.innerHTML = html;

    markClickableCells();
    wireTeamPreview();
    wireJoinButtons();
    tbody.querySelectorAll(".btn-join-action--request").forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        openJoinRequest(btn.closest(".join-row"));
      });
    });
    renderPagination(pages);
    updateMeta(filteredTeams.length);

    if (emptyState) {
      emptyState.classList.toggle("is-hidden", filteredTeams.length > 0);
    }

    document.dispatchEvent(new CustomEvent("jointeams:updated"));
  }

  function setActiveButton(group, activeBtn) {
    group.forEach(function (btn) {
      var isActive = btn === activeBtn;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  function updateResults() {
    renderTable();
  }

  function resetFilters() {
    activeCategory = "all";
    activeAccess = "all";
    activeMembers = "all";
    maxInvestment = 1500;
    searchQuery = "";
    currentPage = 1;
    if (searchInput) searchInput.value = "";
    if (investmentSlider) investmentSlider.value = "1500";
    if (investmentLabel) investmentLabel.textContent = formatInvestmentLabel(1500);
    setActiveButton(typeButtons, document.querySelector('.join-type-btn[data-category="all"]'));
    setActiveButton(accessButtons, document.querySelector('#joinAccessFilters .join-filter-btn[data-access="all"]'));
    setActiveButton(memberButtons, document.querySelector('#joinMemberFilters .join-filter-btn[data-members="all"]'));
    updateResults();
  }

  function buildMission(name, shortDesc) {
    return (
      shortDesc +
      " " +
      name +
      " exists to organize members around shared goals, keep decisions transparent, and turn weekly coordination into lasting community impact."
    );
  }

  function buildJoinRequirements(category, seed, access) {
    var neighborhoods = [
      "Riverside / East Bank",
      "Cherry Gardens Road and nearby blocks",
      "Downtown core or within 5 km",
      "Northside school catchment",
      "Harbor District or waterfront wards",
    ];
    var countries = [
      "United States",
      "Canada",
      "United Kingdom",
      "Australia",
      "Ireland",
    ];
    var cities = [
      "the greater metro area",
      "this city or an adjacent suburb",
      "the county where the team operates",
    ];

    var requirements = [];
    var neighborhood = neighborhoods[seed % neighborhoods.length];
    var country = countries[(seed >> 3) % countries.length];
    var city = cities[(seed >> 5) % cities.length];

    if (category === "neighborhood") {
      requirements.push("Live in " + neighborhood + " (or commit to weekly on-site participation).");
      requirements.push("Be available for at least one local work session per month.");
    } else if (category === "charity") {
      requirements.push("Reside in " + city + " so you can help with local logistics.");
      requirements.push("Complete a short volunteer orientation before your first shift.");
    } else if (category === "business" || category === "bulk") {
      requirements.push("Be a citizen or legal resident of " + country + ".");
      requirements.push("Operate or shop primarily within " + city + ".");
    } else if (category === "learning") {
      requirements.push("Be able to attend sessions in " + city + " (in person or hybrid).");
      requirements.push("Commit to the current learning cohort schedule.");
    } else if (category === "food") {
      requirements.push("Live or work within delivery range of " + neighborhood + ".");
      requirements.push("Be a citizen or legal resident of " + country + " for shared vendor accounts.");
    } else {
      requirements.push("Live in " + city + " or be able to participate remotely as agreed.");
    }

    if (/permissioned/i.test(access)) {
      var rules = rulesForDirectoryTeam({
        category: category,
        name: "",
        teamNumber: seed,
        access: access,
        members: 1,
      });
      if (window.StarlingUserTeams && window.StarlingUserTeams.joinVoteFractionLabel) {
        requirements.push(
          "Submit a join request. A third-party verifier confirms any required checks without revealing your identity. Then " +
            window.StarlingUserTeams.joinVoteFractionLabel(rules.acceptVoteFraction) +
            " of current members must vote to accept you."
        );
      } else {
        requirements.push("Submit a join request and be approved by current members.");
      }
    } else {
      requirements.push("Agree to the team constitution and participation norms on join.");
    }

    var minRanks = [
      { id: "voter", label: "Voter" },
      { id: "representative", label: "Representative" },
      { id: "community-representative", label: "Community Representative" },
      { id: "senior-representative", label: "Senior representative" },
    ];
    var minRank = minRanks[seed % minRanks.length];
    if (/permissioned/i.test(access) && seed % 2 === 0) {
      minRank = minRanks[Math.min(minRanks.length - 1, 1 + (seed % 3))];
    }
    requirements.push(
      "Hold at least " + minRank.label + " rank on Starling before your join is accepted."
    );
    requirements.push(
      "Keep an adequate credibility standing for that rank (teams may pause joins if standing drops)."
    );
    return requirements;
  }

  function buildConstitution(preview) {
    var requirementLines = (preview.requirements || [])
      .map(function (item) {
        return "- " + item + "\n";
      })
      .join("");

    return (
      "# Constitution — " +
      preview.name +
      "\n\n" +
      "## Article I — Name and purpose\n\n" +
      "This team is known as " +
      preview.name +
      " (Team #" +
      preview.teamNumber +
      ").\n\n" +
      preview.mission +
      "\n\n" +
      "## Article II — Membership\n\n" +
      "- Membership is " +
      preview.settings.listing.toLowerCase() +
      ".\n" +
      "- There is no membership cap; teams may grow without a fixed member limit.\n" +
      "- Members are expected to participate in votes and keep commitments current.\n\n" +
      "### Join requirements\n\n" +
      (requirementLines || "- No special eligibility rules beyond agreeing to this constitution.\n") +
      "\n" +
      "## Article III — Governance\n\n" +
      "- Consensus system: " +
      preview.settings.consensus +
      ".\n" +
      "- Minimum vote time: " +
      preview.settings.minVoteTime +
      ".\n" +
      "- Officers publish agendas and record outcomes for the membership.\n\n" +
      "## Article IV — Accounts and contributions\n\n" +
      "Team account contributions are tracked per member. Average individual investment is currently about " +
      formatMoney(preview.avgInvestment) +
      ".\n\n" +
      "## Article V — Amendments\n\n" +
      "This constitution may be amended by the process defined in the team settings and recorded in the constitution history."
    );
  }

  function formatMoney(amount) {
    return (
      "$" +
      Number(amount || 0).toLocaleString("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })
    );
  }

  function previewFromRow(row) {
    var nameEl = row.querySelector(".join-team-name");
    var descEl = row.querySelector(".join-team-desc");
    var membersEl = row.querySelector(".join-members");
    var accessEl = row.querySelector(".join-access");
    var tagEl = row.querySelector(".join-tag");
    var teamNumber = parseInt(row.getAttribute("data-team-number") || "0", 10);
    var category = row.getAttribute("data-category") || "";
    var name = nameEl ? nameEl.textContent.trim() : "Team";
    var shortDesc = descEl ? descEl.textContent.trim() : "";
    var members = membersEl ? parseInt(membersEl.textContent, 10) || 0 : 0;
    var access = accessEl ? accessEl.textContent.trim() : "Open";
    var typeLabel = tagEl ? tagEl.textContent.trim() : CATEGORY_LABELS[category] || category;
    var seed = hashSeed(teamNumber + "::" + name);
    var prioritiesTotal = 8 + (seed % 8);
    var prioritiesCompleted = Math.max(
      1,
      Math.min(prioritiesTotal - 1, Math.round(prioritiesTotal * (0.25 + (seed % 45) / 100)))
    );
    var avgInvestment =
      parseInt(row.getAttribute("data-avg-investment") || "0", 10) ||
      Math.round(140 + (seed % 760) + members * 3.5);
    var hiresMade = 2 + (seed % 18) + Math.floor(members / 8);
    var completedTransactions = 4 + (seed % 36) + Math.floor(members / 4);

    var preview = {
      teamNumber: teamNumber,
      name: name,
      shortDesc: shortDesc,
      members: members,
      typeLabel: typeLabel,
      category: category,
      access: access,
      mission: buildMission(name, shortDesc),
      requirements: buildJoinRequirements(category, seed, access),
      settings: {
        consensus: CONSENSUS_OPTIONS[seed % CONSENSUS_OPTIONS.length],
        minVoteTime: VOTE_TIME_OPTIONS[seed % VOTE_TIME_OPTIONS.length],
        listing: access,
        category: CATEGORY_LABELS[category] || typeLabel,
        publicListing: /open/i.test(access) ? "Listed publicly" : "Permissioned join only",
        hiresMade: hiresMade,
        completedTransactions: completedTransactions,
      },
      prioritiesCompleted: prioritiesCompleted,
      prioritiesTotal: prioritiesTotal,
      avgInvestment: avgInvestment,
    };
    preview.constitution = buildConstitution(preview);
    return preview;
  }

  function renderRequirements(preview) {
    var listEl = document.getElementById("joinTeamDialogRequirements");
    if (!listEl) return;
    var items = preview.requirements || [];
    if (!items.length) {
      listEl.innerHTML =
        "<li>No special eligibility rules beyond agreeing to the team constitution.</li>";
      return;
    }
    listEl.innerHTML = items
      .map(function (item) {
        return "<li>" + escapeHtml(item) + "</li>";
      })
      .join("");
  }

  function renderSettings(preview) {
    var settingsEl = document.getElementById("joinTeamDialogSettings");
    if (!settingsEl) return;
    var rowsData = [
      ["Consensus system", preview.settings.consensus],
      ["Minimum vote time", preview.settings.minVoteTime],
      ["Join access", preview.settings.listing],
      ["Listing", preview.settings.publicListing],
      ["Team type", preview.settings.category],
      ["Hires made", String(preview.settings.hiresMade)],
      ["Completed transactions", String(preview.settings.completedTransactions)],
    ];
    settingsEl.innerHTML = rowsData
      .map(function (pair) {
        return (
          '<div class="join-team-dialog-setting">' +
          "<dt>" +
          escapeHtml(pair[0]) +
          "</dt>" +
          "<dd>" +
          escapeHtml(pair[1]) +
          "</dd>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderStats(preview) {
    var statsEl = document.getElementById("joinTeamDialogStats");
    if (!statsEl) return;
    var pct = Math.round(
      (preview.prioritiesCompleted / Math.max(preview.prioritiesTotal, 1)) * 100
    );
    statsEl.innerHTML =
      '<li><span class="join-team-dialog-stat-label">Priorities completed</span>' +
      '<span class="join-team-dialog-stat-value">' +
      escapeHtml(String(preview.prioritiesCompleted)) +
      " of " +
      escapeHtml(String(preview.prioritiesTotal)) +
      " (" +
      pct +
      "%)</span>" +
      '<span class="join-team-dialog-progress" aria-hidden="true"><span style="width:' +
      pct +
      '%"></span></span></li>' +
      '<li><span class="join-team-dialog-stat-label">Average individual investment</span>' +
      '<span class="join-team-dialog-stat-value">' +
      escapeHtml(formatMoney(preview.avgInvestment)) +
      " per member</span></li>" +
      '<li><span class="join-team-dialog-stat-label">Members</span>' +
      '<span class="join-team-dialog-stat-value">' +
      escapeHtml(String(preview.members)) +
      "</span></li>";
  }

  function openPreview(preview) {
    activePreview = preview;
    var title = document.getElementById("joinTeamDialogTitle");
    var metaEl = document.getElementById("joinTeamDialogMeta");
    var accessEl = document.getElementById("joinTeamDialogAccess");
    var missionEl = document.getElementById("joinTeamDialogMission");
    if (title) title.textContent = preview.name;
    if (metaEl) {
      metaEl.textContent =
        "Team #" + preview.teamNumber + " · " + preview.typeLabel;
    }
    if (accessEl) accessEl.textContent = preview.access;
    if (missionEl) missionEl.textContent = preview.mission;
    renderRequirements(preview);
    renderSettings(preview);
    renderStats(preview);
    if (dialogPdf) {
      dialogPdf.disabled = false;
      dialogPdf.textContent = "Download constitution PDF";
    }
    if (dialog && typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  function closePreview() {
    if (dialog && dialog.open) dialog.close();
    activePreview = null;
  }

  function downloadConstitutionPdf() {
    if (!activePreview) return;
    if (pdfExporting) return;
    if (!window.StarlingConstitutionPdf || typeof window.StarlingConstitutionPdf.download !== "function") {
      window.alert("PDF export could not load. Check your connection and refresh the page.");
      return;
    }

    var markdown = activePreview.constitution || "";
    var filename =
      "constitution-team-" +
      activePreview.teamNumber +
      "-" +
      activePreview.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") +
      ".pdf";

    window.StarlingConstitutionPdf.download({
      markdown: markdown,
      filename: filename,
      onStart: function () {
        pdfExporting = true;
        if (dialogPdf) {
          dialogPdf.disabled = true;
          dialogPdf.textContent = "Generating PDF…";
        }
      },
      onFinish: function () {
        pdfExporting = false;
        if (dialogPdf) {
          dialogPdf.disabled = false;
          dialogPdf.textContent = "Download constitution PDF";
        }
      },
    });
  }

  function wireTeamPreview() {
    if (!tbody || tbody.dataset.previewWired === "1") return;
    tbody.dataset.previewWired = "1";

    tbody.addEventListener("click", function (event) {
      var cell = event.target.closest(".join-team-cell");
      if (!cell || !tbody.contains(cell)) return;
      var row = cell.closest(".join-row");
      if (!row) return;
      openPreview(previewFromRow(row));
    });

    tbody.addEventListener("keydown", function (event) {
      var cell = event.target.closest(".join-team-cell");
      if (!cell || !tbody.contains(cell)) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      var row = cell.closest(".join-row");
      if (row) openPreview(previewFromRow(row));
    });
  }

  function markClickableCells() {
    if (!tbody) return;
    tbody.querySelectorAll(".join-team-cell").forEach(function (cell) {
      cell.classList.add("is-clickable");
      cell.setAttribute("role", "button");
      cell.setAttribute("tabindex", "0");
      var nameEl = cell.querySelector(".join-team-name");
      cell.setAttribute(
        "aria-label",
        "View details for " + (nameEl ? nameEl.textContent.trim() : "team")
      );
    });
  }

  function handleJoinActionClick(event) {
    var el = event.target;
    if (el && el.nodeType === 3) el = el.parentElement;
    if (!el || !el.closest) return;
    var button = el.closest(".btn-join-action");
    if (!button) return;
    var row = button.closest(".join-row");
    if (!row) return;
    var tableBody = document.getElementById("join-team-rows");
    if (!tableBody || !tableBody.contains(button)) return;

    var teamName = row.querySelector(".join-team-name")
      ? row.querySelector(".join-team-name").textContent
      : "this team";
    var isRequest = button.classList.contains("btn-join-action--request");

    if (isRequest) {
      event.preventDefault();
      openJoinRequest(row);
      return;
    }

    if (button.disabled || button.classList.contains("btn-join-action--pending")) {
      return;
    }

    if (!window.StarlingSession || !window.StarlingSession.getUser()) {
      window.location.href = "auth.html#signin";
      return;
    }

    if (window.StarlingUserTeams) {
      var team = window.StarlingUserTeams.teamFromJoinRow(row);
      window.StarlingUserTeams.upsertTeam(team);
      window.location.href = "my-teams.html";
      return;
    }

    window.alert("You joined: " + teamName + " (preview)");
  }

  function wireJoinButtons() {
    if (document.documentElement.dataset.joinActionWired === "1") return;
    document.documentElement.dataset.joinActionWired = "1";
    document.addEventListener("click", handleJoinActionClick);
  }

  function directoryTeamFromRow(row) {
    if (!row) return null;
    var nameEl = row.querySelector(".join-team-name");
    var descEl = row.querySelector(".join-team-desc");
    var membersEl = row.querySelector(".join-members");
    return {
      teamNumber: parseInt(row.getAttribute("data-team-number") || "0", 10) || null,
      name: nameEl ? nameEl.textContent.trim() : "Team",
      desc: descEl ? descEl.textContent.trim() : "",
      members: membersEl ? parseInt(membersEl.textContent, 10) || 1 : 1,
      category: row.getAttribute("data-category") || "default",
      access: row.getAttribute("data-access") || "permissioned",
    };
  }

  function closeJoinRequest() {
    if (requestDialog && requestDialog.open) requestDialog.close();
    activeRequest = null;
  }

  function verificationCardHtml(kind, title, detail, state) {
    var verified = state === "verified";
    var busy = state === "pending";
    return (
      '<article class="join-request-card' +
      (verified ? " is-verified" : "") +
      '" data-verify="' +
      kind +
      '">' +
      "<h3>" +
      escapeHtml(title) +
      "</h3>" +
      "<p>" +
      escapeHtml(detail) +
      "</p>" +
      '<button type="button" class="join-request-verify-btn"' +
      (verified || busy ? " disabled" : "") +
      ">" +
      (verified
        ? "Verified by Starling Verify"
        : busy
          ? "Contacting verifier…"
          : "Request third-party verification") +
      "</button>" +
      "</article>"
    );
  }

  function renderRequestVerifications() {
    if (!requestVerifyEl || !activeRequest) return;
    var rules = activeRequest.rules;
    var v = activeRequest.verifications;
    var html = "";
    if (rules.requireEmployment) {
      html += verificationCardHtml(
        "employment",
        "Employment",
        "Confirm you are employed in " +
          (rules.employmentArea || "the area this team specified") +
          ". The team never sees your employer or name.",
        v.employment && v.employment.status
      );
    }
    if (rules.requireQualifications) {
      html += verificationCardHtml(
        "qualifications",
        "Qualifications",
        "A verifier confirms " +
          (rules.qualificationsNote ||
            "relevant qualifications for this team's work") +
          " without sharing the documents with members.",
        v.qualifications && v.qualifications.status
      );
    }
    if (rules.requireCriminalRecord) {
      html += verificationCardHtml(
        "criminalRecord",
        "Criminal record",
        "A third party confirms a clean criminal record. Members only see that the check passed.",
        v.criminalRecord && v.criminalRecord.status
      );
    }
    requestVerifyEl.innerHTML = html || "";
  }

  function requiredVerificationsComplete() {
    if (!activeRequest) return false;
    var rules = activeRequest.rules;
    var v = activeRequest.verifications || {};
    if (rules.requireEmployment && (!v.employment || v.employment.status !== "verified")) {
      return false;
    }
    if (
      rules.requireQualifications &&
      (!v.qualifications || v.qualifications.status !== "verified")
    ) {
      return false;
    }
    if (
      rules.requireCriminalRecord &&
      (!v.criminalRecord || v.criminalRecord.status !== "verified")
    ) {
      return false;
    }
    return true;
  }

  function openJoinRequest(row) {
    try {
      openJoinRequestInner(row);
    } catch (err) {
      window.alert("Could not open the application form. " + (err && err.message ? err.message : err));
    }
  }

  function openJoinRequestInner(row) {
    if (!window.StarlingSession || !window.StarlingSession.getUser()) {
      window.location.href = "auth.html#signin";
      return;
    }
    var info = directoryTeamFromRow(row);
    if (!info) return;
    var existingMember =
      window.StarlingUserTeams &&
      window.StarlingUserTeams.findTeamByDirectoryIdentity &&
      window.StarlingUserTeams.findTeamByDirectoryIdentity(info);
    if (existingMember) {
      window.alert("You are already a member of " + info.name + ".");
      return;
    }
    var rules = rulesForDirectoryTeam(info);
    var fractionLabel =
      window.StarlingUserTeams && window.StarlingUserTeams.joinVoteFractionLabel
        ? window.StarlingUserTeams.joinVoteFractionLabel(rules.acceptVoteFraction)
        : "one third";
    var needed =
      window.StarlingUserTeams && window.StarlingUserTeams.joinAcceptVotesNeeded
        ? window.StarlingUserTeams.joinAcceptVotesNeeded(info, rules)
        : 1;
    activeRequest = {
      info: info,
      row: row,
      rules: rules,
      verifications: {
        employment: rules.requireEmployment
          ? { required: true, status: "idle", area: rules.employmentArea }
          : null,
        qualifications: rules.requireQualifications
          ? {
              required: true,
              status: "idle",
              note: rules.qualificationsNote,
            }
          : null,
        criminalRecord: rules.requireCriminalRecord
          ? { required: true, status: "idle" }
          : null,
      },
    };
    var title = document.getElementById("joinRequestTitle");
    var lede = document.getElementById("joinRequestLede");
    if (title) title.textContent = "Request to join " + info.name;
    if (lede) {
      lede.textContent =
        "This team is permissioned. After checks pass, " +
        fractionLabel +
        " of current members (" +
        needed +
        (needed === 1 ? " vote" : " votes") +
        ") must accept your anonymous application.";
    }
    if (requestStatement) requestStatement.value = "";
    if (requestStatusEl) {
      requestStatusEl.textContent = "";
      requestStatusEl.className = "join-request-status";
    }
    renderRequestVerifications();
    if (requestDialog && typeof requestDialog.showModal === "function") {
      requestDialog.showModal();
    }
  }

  function setRequestStatus(text, isError) {
    if (!requestStatusEl) return;
    requestStatusEl.textContent = text || "";
    requestStatusEl.className = "join-request-status" + (isError ? " is-error" : "");
  }

  function wireFilters() {
    typeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-category") || "all";
        currentPage = 1;
        setActiveButton(typeButtons, btn);
        updateResults();
      });
    });

    accessButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeAccess = btn.getAttribute("data-access") || "all";
        currentPage = 1;
        setActiveButton(accessButtons, btn);
        updateResults();
      });
    });

    memberButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeMembers = btn.getAttribute("data-members") || "all";
        currentPage = 1;
        setActiveButton(memberButtons, btn);
        updateResults();
      });
    });

    if (investmentSlider) {
      investmentSlider.addEventListener("input", function () {
        maxInvestment = parseInt(investmentSlider.value, 10) || 1500;
        if (investmentLabel) {
          investmentLabel.textContent = formatInvestmentLabel(maxInvestment);
        }
        investmentSlider.setAttribute("aria-valuenow", String(maxInvestment));
        currentPage = 1;
        updateResults();
      });
    }

    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener("click", resetFilters);
    }

    if (paginationEl) {
      paginationEl.addEventListener("click", function (event) {
        var btn = event.target.closest(".join-page-btn");
        if (!btn || btn.disabled) return;
        var target = btn.getAttribute("data-page");
        var pages = totalPages(filteredTeams.length);
        if (target === "prev") currentPage = Math.max(1, currentPage - 1);
        else if (target === "next") currentPage = Math.min(pages, currentPage + 1);
        else currentPage = parseInt(target, 10) || 1;
        updateResults();
      });
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value;
      currentPage = 1;
      updateResults();
    });
  }

  if (dialogClose) dialogClose.addEventListener("click", closePreview);
  if (dialogPdf) dialogPdf.addEventListener("click", downloadConstitutionPdf);
  if (dialog) {
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) closePreview();
    });
  }

  if (requestClose) requestClose.addEventListener("click", closeJoinRequest);
  if (requestCancel) requestCancel.addEventListener("click", closeJoinRequest);
  if (requestDialog) {
    requestDialog.addEventListener("click", function (event) {
      if (event.target === requestDialog) closeJoinRequest();
    });
  }
  if (requestVerifyEl) {
    requestVerifyEl.addEventListener("click", function (event) {
      var btn = event.target.closest(".join-request-verify-btn");
      if (!btn || btn.disabled || !activeRequest) return;
      var card = btn.closest(".join-request-card");
      var kind = card && card.getAttribute("data-verify");
      if (!kind || !activeRequest.verifications[kind]) return;
      activeRequest.verifications[kind].status = "pending";
      renderRequestVerifications();
      window.setTimeout(function () {
        if (!activeRequest || !activeRequest.verifications[kind]) return;
        activeRequest.verifications[kind].status = "verified";
        activeRequest.verifications[kind].provider = "Starling Verify";
        activeRequest.verifications[kind].verifiedAt = new Date().toISOString();
        renderRequestVerifications();
        setRequestStatus("Starling Verify confirmed this check. The team will not see your identity.");
      }, 700);
    });
  }
  if (requestForm) {
    requestForm.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!activeRequest) return;
      if (!window.StarlingUserTeams || !window.StarlingUserTeams.submitJoinApplication) {
        setRequestStatus("Could not submit this application.", true);
        return;
      }
      if (!requiredVerificationsComplete()) {
        setRequestStatus("Request every required third-party check before submitting.", true);
        return;
      }
      var statement = requestStatement ? requestStatement.value.trim() : "";
      if (!statement) {
        setRequestStatus("Add a short note for the team.", true);
        return;
      }
      var info = activeRequest.info;
      var snapshot =
        window.StarlingUserTeams.teamFromJoinRow && activeRequest.row
          ? window.StarlingUserTeams.teamFromJoinRow(activeRequest.row)
          : null;
      window.StarlingUserTeams.submitJoinApplication({
        teamNumber: info.teamNumber,
        name: info.name,
        teamName: info.name,
        memberCount: info.members,
        teamSnapshot: snapshot,
        statement: statement,
        verifications: activeRequest.verifications,
        rules: activeRequest.rules,
      });
      closeJoinRequest();
      renderTable();
    });
  }

  wireFilters();
  wireTeamPreview();
  wireJoinButtons();
  updateResults();
})();
