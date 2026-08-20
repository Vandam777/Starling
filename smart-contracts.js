(function () {
  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function restoreBackLink() {
    var back = document.getElementById("smart-contracts-back");
    if (!back) return;
    var url = "priority-whiteboard.html";
    try {
      if (window.location.search) url += window.location.search;
    } catch (err) {
      /* ignore */
    }
    back.href = url;
  }

  function renderGuide() {
    var data = window.StarlingSmartContracts;
    if (!data) return;

    var pickerEl = document.getElementById("smart-contracts-picker");
    var gridEl = document.getElementById("smart-contracts-grid");
    if (!pickerEl || !gridEl) return;

    pickerEl.innerHTML = (data.comparison || [])
      .map(function (row) {
        var type = data.getTypeById(row.pick);
        var label = type ? type.label : row.pick;
        return (
          '<div class="smart-contracts-picker-row">' +
          '<div class="smart-contracts-picker-q">' +
          escapeHtml(row.question) +
          "</div>" +
          '<div class="smart-contracts-picker-pick"><a href="#' +
          escapeHtml(row.pick) +
          '">' +
          escapeHtml(label) +
          "</a></div>" +
          '<div class="smart-contracts-picker-note">' +
          escapeHtml(row.note) +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    gridEl.innerHTML = (data.types || [])
      .map(function (type) {
        return (
          '<article class="smart-contracts-card" id="' +
          escapeHtml(type.id) +
          '">' +
          '<span class="smart-contracts-card-tag">Smart contract</span>' +
          "<h3>" +
          escapeHtml(type.label) +
          "</h3>" +
          "<p>" +
          escapeHtml(type.summary) +
          "</p>" +
          '<p><span class="smart-contracts-card-label">Best for:</span> ' +
          escapeHtml(type.bestFor) +
          "</p>" +
          '<p><span class="smart-contracts-card-label">How it works:</span> ' +
          escapeHtml(type.howItWorks) +
          "</p>" +
          '<p><span class="smart-contracts-card-label">Compared to others:</span> ' +
          escapeHtml(type.vsOthers) +
          "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      restoreBackLink();
      renderGuide();
    });
  } else {
    restoreBackLink();
    renderGuide();
  }
})();
