(function () {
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
    custom: "Custom system",
  };

  var form = document.getElementById("team-ready-form");
  var heading = document.getElementById("ready-heading");
  var summaryTeamName = document.getElementById("summary-team-name");
  var summaryMission = document.getElementById("summary-mission");
  var summaryConsensus = document.getElementById("summary-consensus");
  var summaryVoteTime = document.getElementById("summary-vote-time");
  var summaryLaunch = document.getElementById("summary-launch");

  var summaryTeamType = document.getElementById("summary-team-type");
  var teamName = "";
  var teamMission = "";
  var teamCategory = "";
  var consensusKey = "";
  var voteDays = "3";

  var CATEGORY_LABELS = {
    charity: "Charity & causes",
    business: "Business ventures",
    bulk: "Bulk buying & deals",
    neighborhood: "Neighborhood projects",
    learning: "Learning & skills",
    food: "Food & retail co-ops",
    private: "Private",
  };

  var CATEGORY_EMOJI = {
    charity: "❤️",
    business: "💼",
    bulk: "📦",
    neighborhood: "🏘️",
    learning: "📚",
    food: "🥕",
    private: "🔒",
  };

  function skipsVoteTime(consensusKey) {
    return consensusKey === "dictatorship" || consensusKey === "authoritarian";
  }

  function readDraft(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function guardOnboarding() {
    teamName = readDraft("starling-draft-team-name") || "";
    teamMission = readDraft("starling-draft-team-mission") || "";
    teamCategory = readDraft("starling-draft-team-category") || "";
    consensusKey = readDraft("starling-draft-consensus-system") || "";
    voteDays = readDraft("starling-draft-vote-min-days") || "";

    if (!teamName) {
      window.location.replace("create-team.html");
      return false;
    }
    if (!teamCategory) {
      window.location.replace("create-team-type.html");
      return false;
    }
    if (!consensusKey) {
      window.location.replace("consensus-system.html");
      return false;
    }
    if (!voteDays && !skipsVoteTime(consensusKey)) {
      window.location.replace("vote-time.html");
      return false;
    }
    if (!teamMission) {
      window.location.replace("team-mission.html");
      return false;
    }
    return true;
  }

  function consensusDisplayLabel() {
    if (consensusKey === "custom") {
      return readDraft("starling-draft-consensus-label") || CONSENSUS_LABELS.custom;
    }
    return CONSENSUS_LABELS[consensusKey] || consensusKey;
  }

  function teamTypeLabel(category) {
    return CATEGORY_LABELS[category] || category || "Team";
  }

  function teamTypeEmoji(category) {
    return CATEGORY_EMOJI[category] || "🐦";
  }

  function formatVoteDays(days) {
    if (days === "none" || skipsVoteTime(consensusKey)) {
      return "Not applicable — leader decides";
    }
    return days === "1" ? "1 day" : days + " days";
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function defaultLaunchDate() {
    var d = new Date();
    d.setDate(d.getDate() + 7);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function formatLaunchDate(dateValue) {
    if (!dateValue) return "—";

    var parts = dateValue.split("-");
    if (parts.length !== 3) return "—";

    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10) - 1;
    var day = parseInt(parts[2], 10);
    var dateObj = new Date(year, month, day);

    return dateObj.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function populateSummary() {
    if (heading) {
      heading.textContent = teamName + " is ready to go!";
    }
    if (summaryTeamName) {
      summaryTeamName.textContent = teamName;
    }
    if (summaryTeamType) {
      summaryTeamType.textContent = teamTypeLabel(teamCategory);
    }
    if (summaryMission) {
      summaryMission.textContent = teamMission;
    }
    if (summaryConsensus) {
      summaryConsensus.textContent = consensusDisplayLabel();
    }
    if (summaryVoteTime) {
      summaryVoteTime.textContent = formatVoteDays(voteDays);
    }
    if (summaryLaunch) {
      var launchDate = readDraft("starling-draft-launch-date") || defaultLaunchDate();
      summaryLaunch.textContent = formatLaunchDate(launchDate);
    }
  }

  if (!guardOnboarding()) return;

  populateSummary();

  function flushTeamStorage() {
    if (window.StarlingStore && typeof window.StarlingStore.flush === "function") {
      window.StarlingStore.flush();
    }
  }

  function saveActiveTeam() {
    var launchDate = readDraft("starling-draft-launch-date") || defaultLaunchDate();
    var teamId = "team-" + Date.now().toString(36);

    var team = {
      id: teamId,
      name: teamName,
      mission: teamMission,
      category: teamCategory,
      groupType: teamCategory,
      consensus: consensusKey,
      consensusLabel: consensusDisplayLabel(),
      voteDays: skipsVoteTime(consensusKey) ? "none" : voteDays,
      launchDate: launchDate,
      maxMembers: 50,
      members: [
        {
          id: "u-self",
          name: "You",
          emoji: teamTypeEmoji(teamCategory),
          role: "founder",
          rank: "president",
          color: "#000000",
          credibility: { tier: "blue", stars: 4 },
        },
      ],
      posts: [],
      messages: [],
      announcements: [],
      pendingInvites: [],
      priorities: [],
      isPublic: teamCategory !== "private",
      source: "created",
      emptyTeamInitialized: true,
      role: "founder",
      groupName: teamName,
      memberCount: 1,
      emoji: teamTypeEmoji(teamCategory),
      joinedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    if (window.StarlingUserTeams) {
      if (
        window.StarlingUserTeams.canAccessTeamData &&
        !window.StarlingUserTeams.canAccessTeamData()
      ) {
        window.location.href = "auth.html#signin";
        return false;
      }
      if (!window.StarlingUserTeams.upsertTeam(team)) {
        window.alert("Could not save your team. Please try again.");
        return false;
      }
    } else {
      try {
        localStorage.setItem("starling-active-team", JSON.stringify(team));
      } catch (e) {
        window.alert("Could not save your team. Please try again.");
        return false;
      }
    }

    flushTeamStorage();

    try {
      sessionStorage.removeItem("starling-draft-team-name");
      sessionStorage.removeItem("starling-draft-team-category");
      sessionStorage.removeItem("starling-draft-team-mission");
      sessionStorage.removeItem("starling-draft-consensus-system");
      sessionStorage.removeItem("starling-draft-vote-min-days");
      sessionStorage.removeItem("starling-draft-launch-date");
    } catch (e2) {
      /* ignore */
    }

    return true;
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!saveActiveTeam()) return;
      window.location.href = "my-teams.html";
    });
  }
})();
