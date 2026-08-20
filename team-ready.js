(function () {
  var CONSENSUS_LABELS = {
    "democratic-plus": "Democratic +",
    democratic: "Democratic vote",
    authoritarian: "Authoritarian",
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

  var teamName = "";
  var teamMission = "";
  var consensusKey = "";
  var voteDays = "3";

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
    consensusKey = readDraft("starling-draft-consensus-system") || "";
    voteDays = readDraft("starling-draft-vote-min-days") || "";

    if (!teamName) {
      window.location.replace("create-team.html");
      return false;
    }
    if (!consensusKey) {
      window.location.replace("consensus-system.html");
      return false;
    }
    if (!voteDays) {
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

  function formatVoteDays(days) {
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

  function saveActiveTeam() {
    var launchDate = readDraft("starling-draft-launch-date") || defaultLaunchDate();
    var teamId = "team-" + Date.now().toString(36);

    var team = {
      id: teamId,
      name: teamName,
      mission: teamMission,
      consensus: consensusKey,
      consensusLabel: consensusDisplayLabel(),
      voteDays: voteDays,
      launchDate: launchDate,
      maxMembers: 50,
      members: [
        {
          id: "u-self",
          name: "You",
          emoji: "🐦",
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
      isPublic: false,
      source: "created",
      emptyTeamInitialized: true,
      role: "founder",
      groupName: teamName,
      memberCount: 1,
      emoji: "🐦",
      joinedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    if (window.StarlingUserTeams) {
      if (
        window.StarlingUserTeams.canAccessTeamData &&
        !window.StarlingUserTeams.canAccessTeamData()
      ) {
        window.location.href = "auth.html#signin";
        return;
      }
      window.StarlingUserTeams.upsertTeam(team);
    } else {
      try {
        localStorage.setItem("starling-active-team", JSON.stringify(team));
      } catch (e) {
        /* storage full or unavailable */
      }
    }

    try {
      sessionStorage.removeItem("starling-draft-team-name");
      sessionStorage.removeItem("starling-draft-team-mission");
      sessionStorage.removeItem("starling-draft-consensus-system");
      sessionStorage.removeItem("starling-draft-vote-min-days");
      sessionStorage.removeItem("starling-draft-launch-date");
    } catch (e2) {
      /* ignore */
    }
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      saveActiveTeam();
      window.location.href = "team-page.html";
    });
  }
})();
