(function () {
  var listEl = document.getElementById("arb-settings-hub-list");
  var emptyEl = document.getElementById("arb-settings-hub-empty");
  var listHeaderEl = document.getElementById("arb-settings-hub-list-header");
  var listGridEl = document.getElementById("arb-settings-hub-grid");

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

  function panelLine(group) {
    var count = group.members || 1;
    if (typeof count !== "number") count = 1;
    return count === 1 ? "1 arbitrator" : count + " arbitrators";
  }

  function focusLabel(group) {
    var data = window.StarlingArbitrationTeams;
    var categories = group.categories || [];
    if (data && data.getCategories) categories = data.getCategories(group);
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

  function buildRow(group, index, total) {
    var li = document.createElement("li");
    li.className = "my-teams-row team-settings-hub-row";

    var historyUrl =
      "arbitration-team-history.html?id=" + encodeURIComponent(group.id);
    var settingsUrl =
      "arbitration-settings.html?id=" + encodeURIComponent(group.id);
    var rating =
      typeof group.rating === "number" ? group.rating.toFixed(1) : "—";
    var name = group.name || "Arbitration group";

    li.innerHTML =
      '<div class="my-teams-row-left">' +
      '<span class="my-teams-avatar my-teams-avatar--arbitration" aria-hidden="true">⚖️</span>' +
      '<div class="my-teams-row-info">' +
      '<a class="my-teams-row-name" href="' +
      escapeHtml(historyUrl) +
      '">' +
      escapeHtml(name) +
      "</a>" +
      '<p class="my-teams-row-meta">' +
      escapeHtml(focusLabel(group) + " · " + panelLine(group)) +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="my-teams-row-rank">' +
      '<span class="my-teams-rank-label">Rating</span>' +
      '<span class="my-teams-rank-value">' +
      escapeHtml(rating) +
      "</span>" +
      "</div>" +
      orderControlsHtml(group.id, name, index, total) +
      '<div class="team-settings-hub-row-settings">' +
      '<a href="' +
      escapeHtml(settingsUrl) +
      '" class="team-settings-hub-gear" aria-label="Settings for ' +
      escapeHtml(name) +
      '">' +
      GEAR_SVG +
      "</a>" +
      "</div>";

    return li;
  }

  function render() {
    if (!requireSignIn()) return;

    var groups =
      window.StarlingArbitrationTeams &&
      window.StarlingArbitrationTeams.getJoinedTeams
        ? window.StarlingArbitrationTeams.getJoinedTeams()
        : [];

    if (!listEl || !emptyEl) return;

    listEl.innerHTML = "";

    if (!groups.length) {
      emptyEl.hidden = false;
      if (listGridEl) listGridEl.hidden = true;
      if (listHeaderEl) listHeaderEl.setAttribute("aria-hidden", "true");
      return;
    }

    emptyEl.hidden = true;
    if (listGridEl) listGridEl.hidden = false;
    if (listHeaderEl) listHeaderEl.setAttribute("aria-hidden", "false");
    groups.forEach(function (group, index) {
      listEl.appendChild(buildRow(group, index, groups.length));
    });
  }

  if (listEl) {
    listEl.addEventListener("click", function (event) {
      var button = event.target.closest("[data-move]");
      if (!button || button.disabled) return;
      var id = button.getAttribute("data-id");
      var delta = button.getAttribute("data-move") === "up" ? -1 : 1;
      if (
        window.StarlingArbitrationTeams &&
        window.StarlingArbitrationTeams.moveJoinedTeam &&
        window.StarlingArbitrationTeams.moveJoinedTeam(id, delta)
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
