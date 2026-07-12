(function () {
  var gridMount = document.getElementById("meeting-avail-grid");
  var submitBtn = document.getElementById("meeting-avail-submit");
  var statusEl = document.getElementById("meeting-avail-status");
  var nameEl = document.getElementById("meeting-avail-name");
  var avatarEl = document.getElementById("meeting-avail-avatar");

  var grid = null;
  var participantName = "Guest";
  var storageId = "default";

  function getQuery(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function initials(name) {
    var parts = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  function setStatus(message, isError) {
    if (!statusEl) return;
    statusEl.textContent = message || "";
    statusEl.classList.toggle("is-error", !!isError);
  }

  function init() {
    var user =
      window.StarlingSession && window.StarlingSession.getUser
        ? window.StarlingSession.getUser()
        : null;
    participantName =
      getQuery("name") ||
      (user && user.name) ||
      "Guest";
    storageId = getQuery("poll") || getQuery("team") || "default";

    if (nameEl) nameEl.textContent = participantName;
    if (avatarEl) avatarEl.textContent = initials(participantName);

    if (!gridMount || !window.StarlingAvailabilityGrid) return;

    grid = window.StarlingAvailabilityGrid.mount(gridMount, {
      days: 7,
      selected: window.StarlingAvailabilityGrid.loadSelection(storageId),
      onChange: function () {
        setStatus("");
      },
    });

    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        if (!grid) return;
        var slots = grid.getSelection();
        if (!slots.length) {
          setStatus("Select at least one time slot before submitting.", true);
          return;
        }
        if (window.StarlingAvailabilityGrid.saveSelection(storageId, participantName, slots)) {
          setStatus(
            "Saved " +
              slots.length +
              " available slot" +
              (slots.length === 1 ? "" : "s") +
              "."
          );
        } else {
          setStatus("Could not save your selection. Try again.", true);
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
