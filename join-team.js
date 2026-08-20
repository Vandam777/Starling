(function () {
  var typeButtons = document.querySelectorAll(".join-type-btn");
  var rows = document.querySelectorAll(".join-row");
  var searchInput = document.getElementById("join-query");
  var meta = document.getElementById("join-results-meta");
  var emptyState = document.getElementById("join-empty");
  var dialog = document.getElementById("joinTeamDialog");
  var dialogClose = document.getElementById("joinTeamDialogClose");
  var dialogPdf = document.getElementById("joinTeamDialogPdf");
  var activeCategory = "all";
  var searchQuery = "";
  var activePreview = null;
  var pdfExporting = false;

  var CONSENSUS_OPTIONS = [
    "Democratic vote",
    "Democratic +",
    "Supermajority",
    "Full consensus",
    "Delegate system",
    "Fist to five",
    "Rotating leadership",
  ];

  var VOTE_TIME_OPTIONS = ["1 day", "3 days", "5 days", "7 days"];

  var CATEGORY_LABELS = {
    charity: "Charity & causes",
    business: "Business ventures",
    bulk: "Bulk buying & deals",
    neighborhood: "Neighborhood projects",
    learning: "Learning & skills",
    food: "Food & retail co-ops",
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

  function rowMatches(row) {
    var category = row.getAttribute("data-category");
    var name = (row.getAttribute("data-name") || "").toLowerCase();
    var teamNumber = row.getAttribute("data-team-number") || "";
    var desc = row.querySelector(".join-team-desc");
    var descText = desc ? desc.textContent.toLowerCase() : "";
    var categoryOk = activeCategory === "all" || category === activeCategory;
    var q = searchQuery.trim().toLowerCase();
    var searchOk =
      !q ||
      name.indexOf(q) !== -1 ||
      descText.indexOf(q) !== -1 ||
      category.indexOf(q) !== -1 ||
      teamNumber.indexOf(q) !== -1;
    return categoryOk && searchOk;
  }

  function updateResults() {
    var visible = 0;
    rows.forEach(function (row) {
      var show = rowMatches(row);
      row.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });
    if (meta) {
      meta.textContent =
        visible === 1 ? "Showing 1 team" : "Showing " + visible + " teams";
    }
    if (emptyState) {
      emptyState.classList.toggle("is-hidden", visible > 0);
    }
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
      requirements.push("Submit a join request and be approved by current members.");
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
    var avgInvestment = Math.round(140 + (seed % 760) + members * 3.5);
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
          "<div class=\"join-team-dialog-setting\">" +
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

  function constitutionToHtml(text) {
    return text
      .split("\n")
      .map(function (line) {
        if (line.indexOf("# ") === 0) {
          return "<h1>" + escapeHtml(line.slice(2)) + "</h1>";
        }
        if (line.indexOf("## ") === 0) {
          return "<h2>" + escapeHtml(line.slice(3)) + "</h2>";
        }
        if (line.indexOf("- ") === 0) {
          return "<p>• " + escapeHtml(line.slice(2)) + "</p>";
        }
        if (!line.trim()) return "";
        return "<p>" + escapeHtml(line) + "</p>";
      })
      .join("");
  }

  function downloadConstitutionPdf() {
    if (!activePreview) return;
    if (typeof html2pdf === "undefined") {
      window.alert("PDF export could not load. Check your connection and refresh the page.");
      return;
    }
    if (pdfExporting) return;

    var wrap = document.createElement("div");
    wrap.className = "join-team-pdf-export";
    wrap.innerHTML =
      '<h1>' +
      escapeHtml(activePreview.name) +
      " — Constitution</h1>" +
      '<p class="join-team-pdf-sub">Team #' +
      escapeHtml(String(activePreview.teamNumber)) +
      " · Starling</p>" +
      '<div class="join-team-pdf-body">' +
      constitutionToHtml(activePreview.constitution) +
      "</div>";
    wrap.setAttribute("aria-hidden", "true");
    wrap.style.cssText = "position:fixed;left:-10000px;top:0;width:42rem;background:#fff;color:#111;padding:1rem;font-family:Georgia,serif;";
    document.body.appendChild(wrap);

    pdfExporting = true;
    if (dialogPdf) {
      dialogPdf.disabled = true;
      dialogPdf.textContent = "Generating PDF…";
    }

    var filename =
      "constitution-team-" +
      activePreview.teamNumber +
      "-" +
      activePreview.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") +
      ".pdf";

    function finishPdfExport() {
      pdfExporting = false;
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (dialogPdf) {
        dialogPdf.disabled = false;
        dialogPdf.textContent = "Download constitution PDF";
      }
    }

    html2pdf()
      .set({
        margin: [0.65, 0.65, 0.65, 0.65],
        filename: filename,
        image: { type: "jpeg", quality: 0.95 },
        html2canvas: { scale: 2, useCORS: true, logging: false },
        jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
        pagebreak: { mode: ["css", "legacy"] },
      })
      .from(wrap)
      .save()
      .then(finishPdfExport, function () {
        window.alert("Could not generate the PDF. Please try again.");
        finishPdfExport();
      });
  }

  function wireTeamPreview() {
    rows.forEach(function (row) {
      var cell = row.querySelector(".join-team-cell");
      if (!cell) return;
      cell.classList.add("is-clickable");
      cell.setAttribute("role", "button");
      cell.setAttribute("tabindex", "0");
      cell.setAttribute(
        "aria-label",
        "View details for " +
          ((row.querySelector(".join-team-name") || {}).textContent || "team").trim()
      );

      function openFromRow() {
        openPreview(previewFromRow(row));
      }

      cell.addEventListener("click", openFromRow);
      cell.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openFromRow();
        }
      });
    });

    if (dialogClose) dialogClose.addEventListener("click", closePreview);
    if (dialogPdf) dialogPdf.addEventListener("click", downloadConstitutionPdf);
    if (dialog) {
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) closePreview();
      });
    }
  }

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

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      searchQuery = searchInput.value;
      updateResults();
    });
  }

  document.querySelectorAll(".btn-join-action").forEach(function (button) {
    button.addEventListener("click", function () {
      var row = button.closest(".join-row");
      var teamName = row
        ? row.querySelector(".join-team-name").textContent
        : "this team";
      var isRequest = button.classList.contains("btn-join-action--request");

      if (isRequest) {
        window.alert("Request sent to join: " + teamName + " (preview)");
        return;
      }

      if (!window.StarlingSession || !window.StarlingSession.getUser()) {
        window.location.href = "auth.html#signin";
        return;
      }

      if (row && window.StarlingUserTeams) {
        var team = window.StarlingUserTeams.teamFromJoinRow(row);
        window.StarlingUserTeams.upsertTeam(team);
        window.location.href = "my-teams.html";
        return;
      }

      window.alert("You joined: " + teamName + " (preview)");
    });
  });

  wireTeamPreview();
  updateResults();
})();
