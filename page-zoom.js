(function () {
  var STORAGE_KEY = "starling-page-zoom:" + location.pathname;
  var MIN = 0.5;
  var MAX = 2.5;
  var STEP = 0.1;
  var zoom = 1;

  function clamp(value) {
    return Math.min(MAX, Math.max(MIN, Math.round(value * 100) / 100));
  }

  function apply() {
    document.documentElement.style.zoom = String(zoom);
    try {
      localStorage.setItem(STORAGE_KEY, String(zoom));
    } catch (err) {
      /* ignore quota / private mode */
    }
  }

  function setZoom(next) {
    zoom = clamp(next);
    apply();
  }

  try {
    var saved = parseFloat(localStorage.getItem(STORAGE_KEY));
    if (!isNaN(saved) && saved > 0) zoom = clamp(saved);
  } catch (err) {
    /* ignore */
  }

  apply();

  function isEditableTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      target.isContentEditable
    );
  }

  window.addEventListener(
    "keydown",
    function (event) {
      if (!(event.ctrlKey || event.metaKey)) return;
      if (isEditableTarget(event.target)) return;

      var key = event.key;
      if (key === "+" || key === "=") {
        event.preventDefault();
        setZoom(zoom + STEP);
      } else if (key === "-" || key === "_") {
        event.preventDefault();
        setZoom(zoom - STEP);
      } else if (key === "0") {
        event.preventDefault();
        setZoom(1);
      }
    },
    true
  );

  window.addEventListener(
    "wheel",
    function (event) {
      if (!(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.deltaY === 0) return;
      setZoom(zoom + (event.deltaY < 0 ? STEP : -STEP));
    },
    { passive: false, capture: true }
  );
})();
