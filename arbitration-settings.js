(function () {
  var listEl = document.getElementById("arb-settings-list");
  var emptyEl = document.getElementById("arb-settings-empty");
  var notFoundEl = document.getElementById("arb-settings-not-found");
  var titleEl = document.getElementById("arb-settings-title");
  var introEl = document.getElementById("arb-settings-intro");

  function requireSignIn() {
    if (window.StarlingSession && window.StarlingSession.getUser()) return true;
    window.location.replace("auth.html#signin");
    return false;
  }

  function getGroupIdFromQuery() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (e) {
      return null;
    }
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function focusLabel(group) {
    var data = window.StarlingArbitrationTeams;
    var categories = group.categories || [];
    if (data && data.getCategories) categories = data.getCategories(group);
    if (!categories.length) return "General";
    if (data && data.getCategoryLabel) {
      return categories
        .map(function (id) {
          return data.getCategoryLabel(id);
        })
        .join(", ");
    }
    return categories.join(", ");
  }

  function panelLabel(group) {
    var count = group.members || 1;
    if (typeof count !== "number") count = 1;
    return count === 1 ? "1 arbitrator" : count + " arbitrators";
  }

  function formatJoinedAt(iso) {
    if (!iso) return "—";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  function buildCard(group) {
    var card = document.createElement("article");
    card.className = "team-settings-card";
    card.setAttribute("role", "listitem");

    var rating =
      typeof group.rating === "number" ? group.rating.toFixed(1) : "—";
    var cases =
      typeof group.casesResolved === "number"
        ? String(group.casesResolved)
        : "—";
    var historyUrl =
      "arbitration-team-history.html?id=" + encodeURIComponent(group.id);

    card.innerHTML =
      '<header class="team-settings-card-head">' +
      '<span class="team-settings-card-avatar" aria-hidden="true">⚖️</span>' +
      "<div>" +
      '<h2 class="team-settings-card-title">' +
      escapeHtml(group.name || "Arbitration group") +
      "</h2>" +
      '<p class="team-settings-card-role">' +
      escapeHtml(focusLabel(group)) +
      "</p>" +
      "</div>" +
      "</header>" +
      '<div class="team-settings-form">' +
      '<div class="team-settings-field">' +
      "<label>Panel size</label>" +
      '<p class="team-settings-static">' +
      escapeHtml(panelLabel(group)) +
      "</p>" +
      "</div>" +
      '<div class="team-settings-row">' +
      '<div class="team-settings-field">' +
      "<label>Rating</label>" +
      '<p class="team-settings-static">' +
      escapeHtml(rating) +
      "</p>" +
      "</div>" +
      '<div class="team-settings-field">' +
      "<label>Cases resolved</label>" +
      '<p class="team-settings-static">' +
      escapeHtml(cases) +
      "</p>" +
      "</div>" +
      "</div>" +
      '<div class="team-settings-field">' +
      "<label>Joined</label>" +
      '<p class="team-settings-static">' +
      escapeHtml(formatJoinedAt(group.joinedAt)) +
      "</p>" +
      "</div>" +
      '<div class="team-settings-actions">' +
      '<a class="team-settings-open" href="' +
      escapeHtml(historyUrl) +
      '">View history &amp; reviews</a>' +
      '<p class="team-settings-status" role="status" aria-live="polite"></p>' +
      "</div>" +
      '<div class="team-settings-danger">' +
      '<h3 class="team-settings-danger-title">Leave arbitration group</h3>' +
      "<p class=\"team-settings-danger-note\">Leaving removes this group from your My Teams list on this device. You can request to join again later.</p>" +
      '<button type="button" class="team-settings-dissolve" data-leave>Leave group</button>' +
      '<p class="team-settings-dissolve-status" role="status" aria-live="polite"></p>' +
      "</div>" +
      "</div>";

    var leaveBtn = card.querySelector("[data-leave]");
    var leaveStatus = card.querySelector(".team-settings-dissolve-status");
    if (leaveBtn) {
      leaveBtn.addEventListener("click", function () {
        var name = group.name || "this arbitration group";
        var ok = window.confirm(
          "Leave " + name + "? It will be removed from your arbitration list."
        );
        if (!ok) return;
        if (
          window.StarlingArbitrationTeams &&
          window.StarlingArbitrationTeams.leaveTeam
        ) {
          window.StarlingArbitrationTeams.leaveTeam(group.id);
        }
        if (leaveStatus) leaveStatus.textContent = "Left group.";
        window.setTimeout(function () {
          window.location.href = "arbitration-settings-hub.html";
        }, 400);
      });
    }

    return card;
  }

  function render() {
    if (!requireSignIn()) return;

    var groups =
      window.StarlingArbitrationTeams &&
      window.StarlingArbitrationTeams.getJoinedTeams
        ? window.StarlingArbitrationTeams.getJoinedTeams()
        : [];
    var requestedId = getGroupIdFromQuery();

    if (emptyEl) emptyEl.hidden = true;
    if (notFoundEl) notFoundEl.hidden = true;
    if (listEl) listEl.innerHTML = "";

    if (!groups.length) {
      if (emptyEl) emptyEl.hidden = false;
      if (titleEl) titleEl.textContent = "Arbitration settings";
      if (introEl) {
        introEl.textContent =
          "Join an arbitration group first, then you can manage it here.";
      }
      return;
    }

    var group = null;
    if (requestedId) {
      group = groups.find(function (entry) {
        return entry && entry.id === requestedId;
      });
      if (!group) {
        if (notFoundEl) notFoundEl.hidden = false;
        if (titleEl) titleEl.textContent = "Arbitration settings";
        return;
      }
    } else {
      group = groups[0];
    }

    if (titleEl) {
      titleEl.textContent = (group.name || "Arbitration group") + " settings";
    }
    if (introEl) {
      introEl.textContent =
        "Manage your membership in this arbitration group. Changes are saved to this device.";
    }
    if (listEl) listEl.appendChild(buildCard(group));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
