(function () {
  "use strict";

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function categoryLabel(category) {
    var labels = {
      charity: "Charity",
      business: "Business",
      bulk: "Bulk buying",
      neighborhood: "Neighborhood",
      learning: "Learning",
      food: "Food co-op",
    };
    return labels[category] || category || "Team";
  }

  function buildTeamMapItems() {
    var rows = document.querySelectorAll(".join-row");
    var items = [];
    rows.forEach(function (row) {
      var nameEl = row.querySelector(".join-team-name");
      var descEl = row.querySelector(".join-team-desc");
      var membersEl = row.querySelector(".join-members");
      var teamNumber = row.getAttribute("data-team-number") || "";
      var category = row.getAttribute("data-category") || "";
      var name = nameEl ? nameEl.textContent.trim() : "Team";
      var desc = descEl ? descEl.textContent.trim() : "";
      var members = membersEl ? membersEl.textContent.trim() : "";
      var id = "join-team-" + (teamNumber || name.toLowerCase().replace(/\s+/g, "-"));
      items.push({
        id: id,
        kind: "biz",
        name: name,
        subtitle: categoryLabel(category) + (members ? " · " + members + " members" : ""),
        detailHtml:
          '<div class="bizmap-popup-biz bizmap-popup-biz--compact">' +
          '<div class="bizmap-popup-biz-body">' +
          '<span class="bizmap-popup-type">' +
          escapeHtml(categoryLabel(category)) +
          "</span>" +
          "<strong>" +
          escapeHtml(name) +
          "</strong>" +
          (desc ? "<p>" + escapeHtml(desc) + "</p>" : "") +
          (teamNumber ? "<p>Team #" + escapeHtml(teamNumber) + "</p>" : "") +
          "</div></div>",
      });
    });
    return items;
  }

  function visibleTeamIds() {
    var ids = [];
    document.querySelectorAll(".join-row").forEach(function (row) {
      var teamNumber = row.getAttribute("data-team-number") || "";
      var nameEl = row.querySelector(".join-team-name");
      var name = nameEl ? nameEl.textContent.trim() : "team";
      ids.push("join-team-" + (teamNumber || name.toLowerCase().replace(/\s+/g, "-")));
    });
    return ids;
  }

  function updateCollapseSummary() {
    var summary = $("joinMapCollapseSummary");
    if (!summary) return;
    var api = window.StarlingBusinessMap;
    if (!api || !api.getHome) {
      summary.textContent = "Set your home location and search radius";
      return;
    }
    var home = api.getHome();
    var area = api.getSearchArea ? api.getSearchArea() : null;
    if (!home || (home.label && home.label.indexOf("sample") !== -1)) {
      summary.textContent = "Set your home location and search radius";
      return;
    }
    var radiusText = "";
    if (area) {
      if (area.mode === "world") radiusText = " · World";
      else if (area.mode === "country" || area.mode === "countries") radiusText = " · Country";
      else if (typeof area.radiusKm === "number") {
        radiusText =
          " · " +
          (area.radiusKm >= 10
            ? Math.round(area.radiusKm) + " km"
            : area.radiusKm.toFixed(1).replace(/\.0$/, "") + " km");
      }
    }
    summary.textContent = home.label + radiusText;
  }

  function syncMapHighlights() {
    if (!window.StarlingBusinessMap) return;
    window.StarlingBusinessMap.update({
      items: buildTeamMapItems(),
      highlightIds: visibleTeamIds(),
      itemNoun: "team",
      itemNounPlural: "teams",
    });
    updateCollapseSummary();
  }

  function wireCollapse() {
    var panel = $("joinMapPanel");
    var toggle = $("joinMapCollapseToggle");
    if (!panel || !toggle) return;

    panel.classList.add("is-collapsed");
    toggle.setAttribute("aria-expanded", "false");

    toggle.addEventListener("click", function () {
      var collapsed = panel.classList.toggle("is-collapsed");
      toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      if (!collapsed && window.StarlingBusinessMap) {
        window.setTimeout(function () {
          window.StarlingBusinessMap.refresh();
        }, 50);
      }
    });
  }

  function wireFilterSync() {
    document.querySelectorAll(".join-type-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        window.setTimeout(syncMapHighlights, 0);
      });
    });
    var searchInput = $("join-query");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        window.setTimeout(syncMapHighlights, 0);
      });
    }
    document.addEventListener("jointeams:updated", syncMapHighlights);
  }

  function init() {
    if (!window.StarlingBusinessMap) return;

    window.StarlingBusinessMap.init({
      mapId: "joinMapCanvas",
      searchId: "joinMapSearch",
      searchResultsId: "joinMapSearchResults",
      locateId: "joinMapLocate",
      radiusId: "joinMapRadius",
      radiusSliderId: "joinMapRadiusSlider",
      radiusValueId: "joinMapRadiusValue",
      presetAddId: "joinMapPresetAdd",
      presetPickerId: "joinMapPresetPicker",
      presetPickerListId: "joinMapPresetPickerList",
      customPresetListId: "joinMapCustomPresetList",
      savePresetBtnId: "joinMapSavePreset",
      savePresetPanelId: "joinMapPresetSave",
      savePresetLabelId: "joinMapPresetLabel",
      savePresetDraftId: "joinMapPresetDraft",
      savePresetDraftEmptyId: "joinMapPresetDraftEmpty",
      savePresetCancelId: "joinMapPresetSaveCancel",
      savePresetConfirmId: "joinMapPresetSaveConfirm",
      hintId: "joinMapHint",
      summaryId: "joinMapSummary",
      itemNoun: "team",
      itemNounPlural: "teams",
    });

    wireCollapse();
    wireFilterSync();
    syncMapHighlights();

    var summary = $("joinMapSummary");
    if (summary && window.MutationObserver) {
      var observer = new MutationObserver(updateCollapseSummary);
      observer.observe(summary, { childList: true, characterData: true, subtree: true });
    }
    updateCollapseSummary();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
