(function (global) {
  var STORAGE_KEY = "starling_hire_favorites_v1";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadMap() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveMap(map) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  }

  function isFavorite(proId) {
    if (!proId) return false;
    return !!loadMap()[proId];
  }

  function toggleFavorite(proId) {
    if (!proId) return false;
    var map = loadMap();
    var next = !map[proId];
    if (next) {
      map[proId] = true;
    } else {
      delete map[proId];
    }
    saveMap(map);
    global.dispatchEvent(
      new CustomEvent("hirefavorites:change", {
        detail: { proId: proId, favorited: next },
      })
    );
    return next;
  }

  function compareFavorites(a, b, getId) {
    var aFav = isFavorite(getId(a)) ? 1 : 0;
    var bFav = isFavorite(getId(b)) ? 1 : 0;
    return bFav - aFav;
  }

  function favoriteButtonHtml(proId, extraClass) {
    if (!proId) return "";
    var on = isFavorite(proId);
    return (
      '<button type="button" class="hire-favorite-btn' +
      (on ? " is-favorited" : "") +
      (extraClass ? " " + extraClass : "") +
      '" data-pro-id="' +
      escapeHtml(proId) +
      '" aria-label="' +
      (on ? "Remove from favorites" : "Save as favorite") +
      '" title="' +
      (on ? "Remove from favorites" : "Save as favorite") +
      '" aria-pressed="' +
      (on ? "true" : "false") +
      '">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="' +
      (on ? "currentColor" : "none") +
      '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>' +
      "</svg></button>"
    );
  }

  function handleClick(e) {
    var btn = e.target.closest(".hire-favorite-btn");
    if (!btn) return false;
    e.preventDefault();
    e.stopPropagation();
    var proId = btn.getAttribute("data-pro-id");
    if (!proId) return false;
    toggleFavorite(proId);
    btn.classList.toggle("is-favorited", isFavorite(proId));
    btn.setAttribute("aria-pressed", isFavorite(proId) ? "true" : "false");
    btn.setAttribute("aria-label", isFavorite(proId) ? "Remove from favorites" : "Save as favorite");
    btn.setAttribute("title", isFavorite(proId) ? "Remove from favorites" : "Save as favorite");
    var svg = btn.querySelector("svg");
    if (svg) svg.setAttribute("fill", isFavorite(proId) ? "currentColor" : "none");
    return true;
  }

  global.StarlingHireFavorites = {
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    compareFavorites: compareFavorites,
    favoriteButtonHtml: favoriteButtonHtml,
    handleClick: handleClick,
  };
})(window);
