(function () {
  var listEl = document.getElementById("dao-settings-hub-list");
  var emptyEl = document.getElementById("dao-settings-hub-empty");
  var listHeaderEl = document.getElementById("dao-settings-hub-list-header");
  var listGridEl = document.getElementById("dao-settings-hub-grid");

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

  function buildRow(dao, index, total) {
    var li = document.createElement("li");
    li.className = "my-teams-row team-settings-hub-row";
    var daoUrl = "dao-page.html?id=" + encodeURIComponent(dao.id);
    var color = dao.color || "#111111";
    var name = dao.name || "DAO";

    li.innerHTML =
      '<div class="my-teams-row-left">' +
      '<span class="my-teams-avatar my-teams-avatar--dao" style="background:' +
      escapeHtml(color) +
      '22;color:' +
      escapeHtml(color) +
      '">' +
      escapeHtml(dao.emoji || "⬡") +
      "</span>" +
      '<div class="my-teams-row-info">' +
      '<a class="my-teams-row-name" href="' +
      escapeHtml(daoUrl) +
      '">' +
      escapeHtml(name) +
      "</a>" +
      '<p class="my-teams-row-meta">' +
      escapeHtml((dao.categoryLabel || "DAO") + " · " + (dao.role || "Member")) +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="my-teams-row-rank">' +
      '<span class="my-teams-rank-label">Role</span>' +
      '<span class="my-teams-rank-value">' +
      escapeHtml(dao.role || "Member") +
      "</span>" +
      "</div>" +
      orderControlsHtml(dao.id, name, index, total) +
      '<div class="team-settings-hub-row-settings">' +
      '<button type="button" class="dao-settings-leave" data-leave="' +
      escapeHtml(dao.id) +
      '">Leave</button>' +
      "</div>";

    return li;
  }

  function render() {
    if (!requireSignIn()) return;
    var data = window.StarlingDaos;
    var daos = data && data.getJoinedDaos ? data.getJoinedDaos() : [];
    if (!listEl || !emptyEl) return;
    listEl.innerHTML = "";

    if (!daos.length) {
      emptyEl.hidden = false;
      if (listGridEl) listGridEl.hidden = true;
      if (listHeaderEl) listHeaderEl.setAttribute("aria-hidden", "true");
      return;
    }

    emptyEl.hidden = true;
    if (listGridEl) listGridEl.hidden = false;
    if (listHeaderEl) listHeaderEl.setAttribute("aria-hidden", "false");
    daos.forEach(function (dao, index) {
      listEl.appendChild(buildRow(dao, index, daos.length));
    });

    listEl.querySelectorAll("[data-leave]").forEach(function (button) {
      button.addEventListener("click", function () {
        var row = button.closest(".my-teams-row");
        var label = row ? row.querySelector(".my-teams-row-name") : null;
        var name = label ? label.textContent.trim() : "this DAO";
        if (!window.confirm("Leave " + name + "?")) return;
        data.leaveDao(button.getAttribute("data-leave"));
        render();
      });
    });
  }

  if (listEl) {
    listEl.addEventListener("click", function (event) {
      var button = event.target.closest("[data-move]");
      if (!button || button.disabled) return;
      var id = button.getAttribute("data-id");
      var delta = button.getAttribute("data-move") === "up" ? -1 : 1;
      if (
        window.StarlingDaos &&
        window.StarlingDaos.moveDao &&
        window.StarlingDaos.moveDao(id, delta)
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
