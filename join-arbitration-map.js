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

  function focusLabel(row) {
    var tags = row.querySelectorAll(".join-tag");
    if (!tags.length) return "Arbitration";
    var labels = [];
    tags.forEach(function (tag) {
      var text = tag.textContent.trim();
      if (text) labels.push(text);
    });
    return labels.slice(0, 2).join(", ") || "Arbitration";
  }

  function buildTeamMapItems() {
    var rows = document.querySelectorAll(".join-row");
    var items = [];
    rows.forEach(function (row) {
      var nameEl = row.querySelector(".join-team-name");
      var descEl = row.querySelector(".join-team-desc");
      var membersEl = row.querySelector(".join-members");
      var casesEl = row.querySelector(".join-arb-cases");
      var teamId = row.getAttribute("data-team-id") || "";
      var name = nameEl ? nameEl.textContent.trim() : "Arbitration team";
      var desc = descEl ? descEl.textContent.trim() : "";
      var members = membersEl ? membersEl.textContent.trim() : "";
      var cases = casesEl ? casesEl.textContent.trim() : "";
      var focus = focusLabel(row);
      var id = "join-arb-" + (teamId || name.toLowerCase().replace(/\s+/g, "-"));
      var lat = parseFloat(row.getAttribute("data-lat"));
      var lng = parseFloat(row.getAttribute("data-lng"));
      var item = {
        id: id,
        kind: "biz",
        name: name,
        subtitle: focus + (members ? " · " + members : ""),
        detailHtml:
          '<div class="bizmap-popup-biz bizmap-popup-biz--compact">' +
          '<div class="bizmap-popup-biz-body">' +
          '<span class="bizmap-popup-type">' +
          escapeHtml(focus) +
          "</span>" +
          "<strong>" +
          escapeHtml(name) +
          "</strong>" +
          (desc ? "<p>" + escapeHtml(desc) + "</p>" : "") +
          (cases ? "<p>" + escapeHtml(cases) + " cases resolved</p>" : "") +
          "</div></div>",
      };
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        item.lat = lat;
        item.lng = lng;
        item.country = "United States";
      }
      items.push(item);
    });
    return items;
  }

  function visibleTeamIds() {
    var ids = [];
    document.querySelectorAll(".join-row:not(.is-hidden)").forEach(function (row) {
      var teamId = row.getAttribute("data-team-id") || "";
      var nameEl = row.querySelector(".join-team-name");
      var name = nameEl ? nameEl.textContent.trim() : "team";
      ids.push("join-arb-" + (teamId || name.toLowerCase().replace(/\s+/g, "-")));
    });
    return ids;
  }

  function updateCollapseSummary() {
    var summary = $("joinArbitrationMapCollapseSummary");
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
      itemNoun: "arbitration team",
      itemNounPlural: "arbitration teams",
    });
    updateCollapseSummary();
  }

  function wireCollapse() {
    var panel = $("joinArbitrationMapPanel");
    var toggle = $("joinArbitrationMapCollapseToggle");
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
    var searchInput = $("join-arbitration-query");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        window.setTimeout(syncMapHighlights, 0);
      });
    }
  }

  function init() {
    if (!window.StarlingBusinessMap) return;

    window.StarlingBusinessMap.init({
      mapId: "joinArbitrationMapCanvas",
      searchId: "joinArbitrationMapSearch",
      searchResultsId: "joinArbitrationMapSearchResults",
      locateId: "joinArbitrationMapLocate",
      radiusId: "joinArbitrationMapRadius",
      radiusSliderId: "joinArbitrationMapRadiusSlider",
      radiusValueId: "joinArbitrationMapRadiusValue",
      presetAddId: "joinArbitrationMapPresetAdd",
      presetPickerId: "joinArbitrationMapPresetPicker",
      presetPickerListId: "joinArbitrationMapPresetPickerList",
      customPresetListId: "joinArbitrationMapCustomPresetList",
      savePresetBtnId: "joinArbitrationMapSavePreset",
      savePresetPanelId: "joinArbitrationMapPresetSave",
      savePresetLabelId: "joinArbitrationMapPresetLabel",
      savePresetDraftId: "joinArbitrationMapPresetDraft",
      savePresetDraftEmptyId: "joinArbitrationMapPresetDraftEmpty",
      savePresetCancelId: "joinArbitrationMapPresetSaveCancel",
      savePresetConfirmId: "joinArbitrationMapPresetSaveConfirm",
      hintId: "joinArbitrationMapHint",
      summaryId: "joinArbitrationMapSummary",
      itemNoun: "arbitration team",
      itemNounPlural: "arbitration teams",
    });

    wireCollapse();
    wireFilterSync();
    syncMapHighlights();

    var summary = $("joinArbitrationMapSummary");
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
