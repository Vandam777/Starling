(function () {
  var listEl = document.getElementById("my-teams-list");
  var emptyEl = document.getElementById("my-teams-empty");
  function requireSignIn() {
    if (window.StarlingSession && window.StarlingSession.getUser()) return true;
    window.location.replace("auth.html#signin");
    return false;
  }

  var listHeaderEl = document.getElementById("my-teams-list-header");
  var listGridEl = document.getElementById("my-teams-grid");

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

    var color = team.color || "#7c3aed";
    var emoji = team.emoji || "🐦";
    var teamUrl = "team-page.html?id=" + encodeURIComponent(team.id);

    li.innerHTML =
      '<div class="my-teams-row-left">' +
      '<span class="my-teams-avatar" style="background:' +
      escapeHtml(color) +
      '22;color:' +
      escapeHtml(color) +
      '">' +
      escapeHtml(emoji) +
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

  function render() {
    if (!requireSignIn()) return;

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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
