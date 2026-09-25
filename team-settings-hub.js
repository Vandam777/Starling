(function () {
  var listEl = document.getElementById("team-settings-hub-list");
  var emptyEl = document.getElementById("team-settings-hub-empty");
  var listHeaderEl = document.getElementById("team-settings-hub-list-header");
  var listGridEl = document.getElementById("team-settings-hub-grid");

  var GEAR_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="3"/>' +
    '<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>' +
    "</svg>";

  function requireSignIn() {
    if (window.StarlingSession && window.StarlingSession.getUser()) return true;
    window.location.replace("auth.html#signin");
    return false;
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  var CHEVRON_UP =
    '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 8l4-4 4 4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEVRON_DOWN =
    '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function orderControlsHtml(id, name, index, total) {
    var upDisabled = index <= 0 ? " disabled" : "";
    var downDisabled = index >= total - 1 ? " disabled" : "";
    return (
      '<div class="team-settings-hub-row-order">' +
      '<button type="button" class="team-settings-hub-order-btn" data-move="up" data-id="' +
      escapeHtml(id) +
      '" aria-label="Move ' +
      escapeHtml(name) +
      ' up"' +
      upDisabled +
      ">" +
      CHEVRON_UP +
      "</button>" +
      '<button type="button" class="team-settings-hub-order-btn" data-move="down" data-id="' +
      escapeHtml(id) +
      '" aria-label="Move ' +
      escapeHtml(name) +
      ' down"' +
      downDisabled +
      ">" +
      CHEVRON_DOWN +
      "</button>" +
      "</div>"
    );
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

  function displayName(team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName) {
      return window.StarlingUserTeams.displayGroupName(team);
    }
    return team.groupName || team.name || "Team";
  }

  function buildRow(team, index, total) {
    var li = document.createElement("li");
    li.className = "my-teams-row team-settings-hub-row";

    var color = team.color || "#000000";
    var teamUrl = "team-page.html?id=" + encodeURIComponent(team.id);
    var settingsUrl =
      "team-settings.html?id=" + encodeURIComponent(team.id);
    var name = displayName(team);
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
      escapeHtml(name) +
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
      orderControlsHtml(team.id, name, index, total) +
      '<div class="team-settings-hub-row-settings">' +
      '<a href="' +
      escapeHtml(settingsUrl) +
      '" class="team-settings-hub-gear" aria-label="Settings for ' +
      escapeHtml(name) +
      '">' +
      GEAR_SVG +
      "</a>" +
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

  function showDissolveFlash() {
    var flashEl = document.getElementById("team-settings-hub-flash");
    if (!flashEl) return;
    var raw = null;
    try {
      raw = sessionStorage.getItem("starling-dissolve-flash");
    } catch (e) {
      raw = null;
    }
    if (!raw) return;
    try {
      sessionStorage.removeItem("starling-dissolve-flash");
    } catch (e) {
      /* ignore */
    }
    var payload = null;
    try {
      payload = JSON.parse(raw);
    } catch (e) {
      payload = null;
    }
    var name = payload && payload.name ? String(payload.name) : "Team";
    var text =
      payload && payload.text
        ? String(payload.text)
        : "Members have been notified and refunded from the team vault.";
    flashEl.textContent = name + " has been dissolved. " + text;
    flashEl.hidden = false;
  }

  function render() {
    if (!requireSignIn()) return;
    showDissolveFlash();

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
    teams.forEach(function (team, index) {
      listEl.appendChild(buildRow(team, index, teams.length));
    });
  }

  if (listEl) {
    listEl.addEventListener("click", function (event) {
      var button = event.target.closest("[data-move]");
      if (!button || button.disabled) return;
      var id = button.getAttribute("data-id");
      var delta = button.getAttribute("data-move") === "up" ? -1 : 1;
      if (
        window.StarlingUserTeams &&
        window.StarlingUserTeams.moveTeam &&
        window.StarlingUserTeams.moveTeam(id, delta)
      ) {
        render();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
