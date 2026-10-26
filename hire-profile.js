(function () {
  var pro = null;
  var proId = null;
  var boardId = null;

  var els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function categoryLabel(id) {
    var categories = {
      design: "Design & creative",
      dev: "Development & tech",
      writing: "Writing & content",
      business: "Business & finance",
      banking: "Banking & loans",
      legal: "Legal & compliance",
      home: "Home & local services",
      food: "Food & hospitality",
      farm: "Farm & equipment",
      education: "Training & coaching",
      other: "Other",
    };
    return categories[id] || id;
  }

  function isNominated() {
    if (!boardId || !window.StarlingHireNominations) return false;
    return window.StarlingHireNominations.getNominatedProIds(boardId).indexOf(proId) >= 0;
  }

  function hireBackUrl() {
    var url = "hire.html";
    if (boardId) url += "?board=" + encodeURIComponent(boardId);
    if (window.StarlingHire && window.StarlingHire.appendWhiteboardContext) {
      return window.StarlingHire.appendWhiteboardContext(url);
    }
    var params = new URLSearchParams(location.search);
    var qs = [];
    if (boardId) qs.push("board=" + encodeURIComponent(boardId));
    if (params.get("priority")) qs.push("priority=" + encodeURIComponent(params.get("priority")));
    if (params.get("id")) qs.push("id=" + encodeURIComponent(params.get("id")));
    return qs.length ? "hire.html?" + qs.join("&") : "hire.html";
  }

  function backUrl() {
    if (window.StarlingHire && window.StarlingHire.whiteboardBackUrl) {
      var whiteboardUrl = window.StarlingHire.whiteboardBackUrl(location.search);
      if (whiteboardUrl) return whiteboardUrl;
    }
    return hireBackUrl();
  }

  function messageUrl() {
    if (window.StarlingHire && window.StarlingHire.messageUrl) {
      return window.StarlingHire.messageUrl(proId, boardId);
    }
    var url = "hire-message.html?pro=" + encodeURIComponent(proId);
    if (boardId) url += "&board=" + encodeURIComponent(boardId);
    return url;
  }

  function updateBackLink() {
    if (!els.back) return;
    var url = backUrl();
    els.back.href = url;
    els.back.textContent =
      url.indexOf("priority-whiteboard.html") === 0
        ? "← Back to whiteboard"
        : boardId
          ? "← Back to hiring board"
          : "← Back to Hire";
  }

  function notesIconHtml() {
    if (!boardId || !window.StarlingHireNotes) return "";
    if (!isNominated()) return "";
    return window.StarlingHireNotes.notesIconButtonHtml(proId, pro.name, boardId);
  }

  function renderProfile() {
    var onBoard = isNominated();
    var skills = pro.skills
      .map(function (s) {
        return '<li class="hire-pro-skill">' + escapeHtml(s) + "</li>";
      })
      .join("");

    els.card.innerHTML =
      (window.StarlingHire && window.StarlingHire.proAvatarImgHtml
        ? window.StarlingHire.proAvatarImgHtml(pro, "hire-profile-avatar", 88)
        : '<img class="hire-profile-avatar" src="' +
          escapeHtml(pro.avatar) +
          '" alt="" width="88" height="88" loading="lazy" decoding="async" referrerpolicy="no-referrer" />') +
      '<div class="hire-profile-body">' +
      (onBoard ? '<span class="hire-profile-board-badge">On hiring board</span>' : "") +
      '<div class="hire-profile-name-row">' +
      "<h1>" +
      escapeHtml(pro.name) +
      "</h1>" +
      notesIconHtml() +
      "</div>" +
      '<p class="hire-profile-title">' +
      escapeHtml(pro.title) +
      "</p>" +
      '<p class="hire-profile-bio">' +
      escapeHtml(pro.bio) +
      "</p>" +
      (pro.kind === "organization"
        ? '<p class="hire-profile-stats">Company · ' +
          escapeHtml(pro.network || "Kaspa") +
          " · " +
          escapeHtml(categoryLabel(pro.category)) +
          "</p>" +
          '<ul class="hire-org-services">' +
          (pro.services || [])
            .map(function (service) {
              return (
                "<li><a href=\"" +
                escapeHtml(service.href) +
                "\" target=\"_blank\" rel=\"noopener noreferrer\">" +
                escapeHtml(service.name) +
                "</a><p>" +
                escapeHtml(service.detail) +
                "</p></li>"
              );
            })
            .join("") +
          "</ul>"
        : '<p class="hire-profile-stats"><strong>$' +
          pro.rate +
          "/hr</strong> · " +
          pro.rating.toFixed(1) +
          " ★ (" +
          pro.reviews +
          " reviews) · " +
          escapeHtml(categoryLabel(pro.category)) +
          "</p>" +
          '<ul class="hire-pro-skills">' +
          skills +
          "</ul>" +
          '<div class="hire-profile-actions">' +
          '<a class="btn btn-primary" href="' +
          escapeHtml(messageUrl()) +
          '">Send message</a>' +
          "</div>") +
      "</div>";

    document.title = pro.name + " — Starling Hire";
  }

  function renderFolder() {
    if (!els.folder || !window.StarlingHireProFiles) return;
    els.folder.setAttribute("data-pro-name", pro.name || "");
    window.StarlingHireProFiles.renderFolder(els.folder, proId, pro.name);
  }

  function init() {
    els = {
      back: $("hireProfileBack"),
      card: $("hireProfileCard"),
      folder: $("hireProfileFolder"),
    };

    if (!window.StarlingHire || !window.StarlingHire.getPro) {
      window.location.href = "hire.html";
      return;
    }

    var params = new URLSearchParams(location.search);
    proId = params.get("pro");
    boardId = params.get("board");
    pro = window.StarlingHire.getPro(proId);

    if (!pro) {
      window.location.href = "hire.html";
      return;
    }

    renderProfile();
    renderFolder();
    updateBackLink();

    els.card.addEventListener("click", function (e) {
      if (window.StarlingHireNotes && window.StarlingHireNotes.handleNotesIconClick(e)) {
        return;
      }
    });

    if (window.StarlingSession) window.StarlingSession.initTopBarAuth();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
