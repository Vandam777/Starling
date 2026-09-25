(function () {
  var listEl = document.getElementById("my-teams-list");
  var emptyEl = document.getElementById("my-teams-empty");
  var listHeaderEl = document.getElementById("my-teams-list-header");
  var listGridEl = document.getElementById("my-teams-grid");

  var arbListEl = document.getElementById("my-arbitration-list");
  var arbEmptyEl = document.getElementById("my-arbitration-empty");
  var arbHeaderEl = document.getElementById("my-arbitration-list-header");
  var arbGridEl = document.getElementById("my-arbitration-grid");

  var daoListEl = document.getElementById("my-daos-list");
  var daoEmptyEl = document.getElementById("my-daos-empty");
  var daoHeaderEl = document.getElementById("my-daos-list-header");
  var daoGridEl = document.getElementById("my-daos-grid");

  function requireSignIn() {
    if (window.StarlingSession && window.StarlingSession.getUser()) return true;
    window.location.replace("auth.html#signin");
    return false;
  }

  function memberLine(team) {
    var count =
      (team.members && team.members.length) || team.memberCount || 1;
    return count + (count === 1 ? " member" : " members");
  }

  function userRankInTeam(team) {
    var rankId = "voter";
    if (team.members && team.members.length) {
      var self = team.members.find(function (member) {
        return member.id === "u-self";
      });
      if (self && self.rank) rankId = self.rank;
    } else if (team.role === "founder") {
      rankId = "president";
    }

    if (window.StarlingUserTeams) {
      if (window.StarlingUserTeams.normalizeMemberRank) {
        rankId = window.StarlingUserTeams.normalizeMemberRank(rankId);
      }
      if (window.StarlingUserTeams.getMemberRankLabel) {
        return window.StarlingUserTeams.getMemberRankLabel(rankId, team);
      }
    }

    return "Voter";
  }

  function userPointsInTeam(team) {
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.getMyPointsInTeam
    ) {
      return window.StarlingUserTeams.getMyPointsInTeam(team);
    }
    return 0;
  }

  function groupTypeLabel(team) {
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.getGroupTypeLabel
    ) {
      return window.StarlingUserTeams.getGroupTypeLabel(team);
    }
    return "Team";
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function awaitingAnnouncementsLine(team) {
    var count = 0;
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.getPendingAnnouncementCount
    ) {
      count = window.StarlingUserTeams.getPendingAnnouncementCount(team);
    }
    if (count === 0) return "No announcements";
    if (count === 1) return "1 announcement";
    return count + " announcements";
  }

  function buildRow(team) {
    var li = document.createElement("li");
    li.className = "my-teams-row";

    var pendingAnnouncementCount = 0;
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.getPendingAnnouncementCount
    ) {
      pendingAnnouncementCount =
        window.StarlingUserTeams.getPendingAnnouncementCount(team);
    }

    var color = team.color || "#000000";
    var teamUrl = "team-page.html?id=" + encodeURIComponent(team.id);
    var points = userPointsInTeam(team);
    var iconHtml =
      window.StarlingUserTeams && window.StarlingUserTeams.teamIconInnerHtml
        ? window.StarlingUserTeams.teamIconInnerHtml(team)
        : escapeHtml(team.emoji || "🐦");
    var iconClass =
      window.StarlingUserTeams && window.StarlingUserTeams.teamIconClassNames
        ? window.StarlingUserTeams.teamIconClassNames("my-teams-avatar", team)
        : "my-teams-avatar";

    li.innerHTML =
      '<div class="my-teams-row-left">' +
      '<span class="' +
      escapeHtml(iconClass) +
      '" style="background:' +
      escapeHtml(color) +
      '22;color:' +
      escapeHtml(color) +
      '">' +
      iconHtml +
      "</span>" +
      '<div class="my-teams-row-info">' +
      '<a class="my-teams-row-name" href="' +
      escapeHtml(teamUrl) +
      '">' +
      escapeHtml(
        window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(team)
          : team.name || "Team"
      ) +
      "</a>" +
      '<p class="my-teams-row-meta">' +
      escapeHtml(memberLine(team)) +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="my-teams-row-rank">' +
      '<span class="my-teams-rank-label">Rank</span>' +
      '<span class="my-teams-rank-value">' +
      escapeHtml(userRankInTeam(team)) +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-points">' +
      '<span class="my-teams-points-label">Points</span>' +
      '<span class="my-teams-points-value">' +
      escapeHtml(String(points)) +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-type">' +
      '<span class="my-teams-type-label">Group type</span>' +
      '<span class="my-teams-type-value">' +
      escapeHtml(groupTypeLabel(team)) +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-right">' +
      '<p class="my-teams-notifications' +
      (pendingAnnouncementCount > 0 ? " is-pending" : "") +
      '">' +
      escapeHtml(awaitingAnnouncementsLine(team)) +
      "</p>" +
      "</div>";

    li.querySelectorAll('a[href*="team-page.html"]').forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.StarlingUserTeams) {
          window.StarlingUserTeams.setActiveTeam(team);
        }
      });
    });

    return li;
  }

  function arbitrationFocusLabel(group) {
    var data = window.StarlingArbitrationTeams;
    var categories = group.categories || [];
    if (data && data.getCategories) {
      categories = data.getCategories(group);
    }
    if (!categories.length) return "General";
    if (data && data.getCategoryLabel) {
      return categories
        .slice(0, 2)
        .map(function (id) {
          return data.getCategoryLabel(id);
        })
        .join(", ");
    }
    return categories.slice(0, 2).join(", ");
  }

  function arbitrationPanelLabel(group) {
    var count = group.members || 1;
    if (typeof count !== "number") count = 1;
    return count === 1 ? "1 arbitrator" : count + " arbitrators";
  }

  function buildArbitrationRow(group) {
    var li = document.createElement("li");
    li.className = "my-teams-row my-teams-row--arbitration";

    var roomUrl =
      "arbitration-page.html?id=" + encodeURIComponent(group.id);
    var rating =
      typeof group.rating === "number" ? group.rating.toFixed(1) : "—";
    var cases =
      typeof group.casesResolved === "number" ? String(group.casesResolved) : "—";
    var rankLabel = group.rank ? "#" + group.rank : "—";

    li.innerHTML =
      '<div class="my-teams-row-left">' +
      '<span class="my-teams-avatar my-teams-avatar--arbitration" aria-hidden="true">⚖️</span>' +
      '<div class="my-teams-row-info">' +
      '<a class="my-teams-row-name" href="' +
      escapeHtml(roomUrl) +
      '">' +
      escapeHtml(group.name || "Arbitration group") +
      "</a>" +
      '<p class="my-teams-row-meta">' +
      escapeHtml(rankLabel + " · " + arbitrationPanelLabel(group)) +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="my-teams-row-rating">' +
      '<span class="my-teams-rating-label">Rating</span>' +
      '<span class="my-teams-rating-value">' +
      escapeHtml(rating) +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-cases">' +
      '<span class="my-teams-cases-label">Cases</span>' +
      '<span class="my-teams-cases-value">' +
      escapeHtml(cases) +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-type">' +
      '<span class="my-teams-type-label">Focus</span>' +
      '<span class="my-teams-type-value">' +
      escapeHtml(arbitrationFocusLabel(group)) +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-right">' +
      '<p class="my-teams-notifications">' +
      escapeHtml(arbitrationPanelLabel(group)) +
      "</p>" +
      "</div>";

    li.querySelectorAll('a[href*="arbitration-page.html"]').forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.StarlingArbitrationRooms) {
          window.StarlingArbitrationRooms.setActiveTeam(
            window.StarlingArbitrationRooms.getTeamById
              ? window.StarlingArbitrationRooms.getTeamById(group.id) || group
              : group
          );
        }
      });
    });

    return li;
  }

  function daoMemberLine(dao) {
    if (window.StarlingDaos && window.StarlingDaos.memberLine) {
      return window.StarlingDaos.memberLine(dao);
    }
    var count = (dao && dao.members) || 1;
    return count === 1 ? "1 member" : count + " members";
  }

  function daoTreasuryLine(dao) {
    if (window.StarlingDaos && window.StarlingDaos.formatTreasury) {
      return window.StarlingDaos.formatTreasury(dao && dao.treasuryKas);
    }
    return "0 KAS";
  }

  function daoProposalLine(dao) {
    if (window.StarlingDaos && window.StarlingDaos.proposalLine) {
      return window.StarlingDaos.proposalLine(dao);
    }
    return "No open proposals";
  }

  function buildDaoRow(dao) {
    var li = document.createElement("li");
    li.className = "my-teams-row my-teams-row--dao";

    var daoUrl = "dao-page.html?id=" + encodeURIComponent(dao.id);
    var color = dao.color || "#111111";
    var emoji = dao.emoji || "⬡";
    var openCount = (dao && dao.openProposals) || 0;

    li.innerHTML =
      '<div class="my-teams-row-left">' +
      '<span class="my-teams-avatar my-teams-avatar--dao" style="background:' +
      escapeHtml(color) +
      '22;color:' +
      escapeHtml(color) +
      '">' +
      escapeHtml(emoji) +
      "</span>" +
      '<div class="my-teams-row-info">' +
      '<a class="my-teams-row-name" href="' +
      escapeHtml(daoUrl) +
      '">' +
      escapeHtml(dao.name || "DAO") +
      "</a>" +
      '<p class="my-teams-row-meta">' +
      escapeHtml((dao.categoryLabel || "DAO") + " · " + daoMemberLine(dao)) +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="my-teams-row-rank">' +
      '<span class="my-teams-rank-label">Role</span>' +
      '<span class="my-teams-rank-value">' +
      escapeHtml(dao.role || "Member") +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-points">' +
      '<span class="my-teams-points-label">Members</span>' +
      '<span class="my-teams-points-value">' +
      escapeHtml(String(dao.members || 1)) +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-type">' +
      '<span class="my-teams-type-label">Treasury</span>' +
      '<span class="my-teams-type-value">' +
      escapeHtml(daoTreasuryLine(dao)) +
      "</span>" +
      "</div>" +
      '<div class="my-teams-row-right">' +
      '<p class="my-teams-notifications' +
      (openCount > 0 ? " is-pending" : "") +
      '">' +
      escapeHtml(daoProposalLine(dao)) +
      "</p>" +
      "</div>";

    return li;
  }

  function renderTeams() {
    var teams =
      window.StarlingUserTeams && window.StarlingUserTeams.getTeams
        ? window.StarlingUserTeams.getTeams()
        : [];

    if (!listEl || !emptyEl) return;

    listEl.innerHTML = "";

    if (!teams.length) {
      emptyEl.hidden = false;
      if (listGridEl) listGridEl.hidden = true;
      if (listHeaderEl) listHeaderEl.setAttribute("aria-hidden", "true");
      return;
    }

    emptyEl.hidden = true;
    if (listGridEl) listGridEl.hidden = false;
    if (listHeaderEl) listHeaderEl.setAttribute("aria-hidden", "false");
    teams.forEach(function (team) {
      listEl.appendChild(buildRow(team));
    });
  }

  function renderArbitration() {
    if (!arbListEl || !arbEmptyEl) return;

    var groups =
      window.StarlingArbitrationTeams &&
      window.StarlingArbitrationTeams.getJoinedTeams
        ? window.StarlingArbitrationTeams.getJoinedTeams()
        : [];

    arbListEl.innerHTML = "";

    if (!groups.length) {
      arbEmptyEl.hidden = false;
      if (arbGridEl) arbGridEl.hidden = true;
      if (arbHeaderEl) arbHeaderEl.setAttribute("aria-hidden", "true");
      return;
    }

    arbEmptyEl.hidden = true;
    if (arbGridEl) arbGridEl.hidden = false;
    if (arbHeaderEl) arbHeaderEl.setAttribute("aria-hidden", "false");
    groups.forEach(function (group) {
      arbListEl.appendChild(buildArbitrationRow(group));
    });
  }

  function renderDaos() {
    if (!daoListEl || !daoEmptyEl) return;

    var daos =
      window.StarlingDaos && window.StarlingDaos.getJoinedDaos
        ? window.StarlingDaos.getJoinedDaos()
        : [];

    daoListEl.innerHTML = "";

    if (!daos.length) {
      daoEmptyEl.hidden = false;
      if (daoGridEl) daoGridEl.hidden = true;
      if (daoHeaderEl) daoHeaderEl.setAttribute("aria-hidden", "true");
      return;
    }

    daoEmptyEl.hidden = true;
    if (daoGridEl) daoGridEl.hidden = false;
    if (daoHeaderEl) daoHeaderEl.setAttribute("aria-hidden", "false");
    daos.forEach(function (dao) {
      daoListEl.appendChild(buildDaoRow(dao));
    });
  }

  function render() {
    if (!requireSignIn()) return;
    renderTeams();
    renderArbitration();
    renderDaos();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
  window.addEventListener("pageshow", render);
})();
