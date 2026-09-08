(function () {
  var LIKES_STORAGE_KEY = "starling-story-likes";

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function formatStoryDate(iso) {
    try {
      var stamp = String(iso || "").slice(0, 10);
      var parts = stamp.split("-");
      if (parts.length === 3) {
        var local = new Date(
          Number(parts[0]),
          Number(parts[1]) - 1,
          Number(parts[2])
        );
        return local.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        });
      }
      return new Date(iso).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    } catch (e) {
      return "";
    }
  }

  function storyActionIcons() {
    return {
      heart:
        '<svg class="story-action-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
        '<path d="M12 21s-6.2-4.35-9.05-8.12C1.2 10.7 1.7 7.4 4.2 5.9c2-1.2 4.45-.55 5.8 1.2 1.35-1.75 3.8-2.4 5.8-1.2 2.5 1.5 3 4.8 1.25 7-2.85 3.77-9.05 8.1-9.05 8.1z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>' +
        "</svg>",
      comment:
        '<svg class="story-action-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
        '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16.5h-5.2L9 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V7A1.5 1.5 0 0 1 5 5.5z" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/>' +
        "</svg>",
      share:
        '<svg class="story-action-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">' +
        '<circle cx="18" cy="5" r="2.25" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
        '<circle cx="6" cy="12" r="2.25" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
        '<circle cx="18" cy="19" r="2.25" fill="none" stroke="currentColor" stroke-width="1.75"/>' +
        '<path d="M8.1 11.1 15.9 6.9M8.1 12.9l7.8 4.2" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>' +
        "</svg>",
    };
  }

  function formatKasAmount(amount) {
    var n = Number(amount);
    if (isNaN(n)) return "—";
    return (
      "K " +
      n.toLocaleString("en-US", {
        maximumFractionDigits: 0,
      })
    );
  }

  function renderCaseStats(caseItem, href) {
    var docs = Array.isArray(caseItem.documents) ? caseItem.documents.length : 0;
    var caseNumber = caseItem.caseNumber || "—";
    var rows = [
      { label: "In dispute", value: formatKasAmount(caseItem.amountKas), accent: true },
      { label: "Case type", value: caseItem.caseType || caseItem.expertise || "Arbitration" },
      { label: "Panel", value: caseItem.panelName || "—" },
    ];
    if (docs) {
      rows.push({ label: "Exhibits", value: String(docs) });
    }

    return (
      '<a class="story-media story-media--stats" href="' +
      escapeHtml(href) +
      '" aria-label="Open case ' +
      escapeHtml(caseNumber) +
      '">' +
      '<header class="story-stats-head">' +
      '<span class="story-stats-case">' +
      escapeHtml(caseNumber) +
      "</span></header>" +
      '<dl class="story-stats">' +
      rows
        .map(function (row) {
          return (
            '<div class="story-stats-row' +
            (row.accent ? " story-stats-row--accent" : "") +
            '">' +
            "<dt>" +
            escapeHtml(row.label) +
            "</dt>" +
            "<dd>" +
            escapeHtml(row.value) +
            "</dd></div>"
          );
        })
        .join("") +
      "</dl></a>"
    );
  }

  function renderStoryActions(likes, comments) {
    var icons = storyActionIcons();
    var commentCount = Number(comments || 0);
    return (
      '<div class="story-actions" role="group" aria-label="Story actions">' +
      '<button type="button" class="story-action story-like" aria-pressed="false" aria-label="Show support">' +
      icons.heart +
      '<span class="story-like-count">' +
      Number(likes || 0) +
      "</span></button>" +
      '<button type="button" class="story-action story-comment" aria-label="' +
      commentCount +
      ' comments">' +
      '<span class="story-comment-icon-wrap">' +
      icons.comment +
      '<span class="story-comment-count">' +
      commentCount +
      "</span></span></button>" +
      '<button type="button" class="story-action story-share" aria-label="Share this story">' +
      icons.share +
      "</button></div>"
    );
  }

  function readLikedStories() {
    try {
      var raw = localStorage.getItem(LIKES_STORAGE_KEY);
      if (!raw) return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writeLikedStories(map) {
    try {
      localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(map));
    } catch (e) {
      /* ignore */
    }
  }

  function setLikeState(card, liked) {
    var button = card.querySelector(".story-like");
    var countEl = card.querySelector(".story-like-count");
    if (!button || !countEl) return;
    var baseline =
      parseInt(
        card.getAttribute("data-like-baseline") || card.getAttribute("data-likes") || "0",
        10
      ) || 0;
    if (!card.hasAttribute("data-like-baseline")) {
      card.setAttribute("data-like-baseline", String(baseline));
    }
    var nextCount = liked ? baseline + 1 : baseline;
    countEl.textContent = String(nextCount);
    card.setAttribute("data-likes", String(nextCount));
    button.classList.toggle("is-liked", liked);
    button.setAttribute("aria-pressed", liked ? "true" : "false");
    button.setAttribute("aria-label", liked ? "Remove support" : "Show support");
  }

  function initStoryInteractions(root) {
    var likedMap = readLikedStories();
    root.querySelectorAll(".story-card").forEach(function (card) {
      if (card.getAttribute("data-actions-ready") === "1") return;
      card.setAttribute("data-actions-ready", "1");
      var baseline = parseInt(card.getAttribute("data-likes") || "0", 10) || 0;
      card.setAttribute("data-like-baseline", String(baseline));
      setLikeState(card, !!likedMap[card.id]);

      var likeBtn = card.querySelector(".story-like");
      if (likeBtn) {
        likeBtn.addEventListener("click", function () {
          var map = readLikedStories();
          var nowLiked = !map[card.id];
          if (nowLiked) map[card.id] = true;
          else delete map[card.id];
          writeLikedStories(map);
          setLikeState(card, nowLiked);
        });
      }

      var shareBtn = card.querySelector(".story-share");
      if (shareBtn) {
        shareBtn.addEventListener("click", function () {
          var titleEl = card.querySelector("h3 a") || card.querySelector("h3");
          var link = card.querySelector("h3 a");
          var shareData = {
            title: titleEl ? titleEl.textContent.trim() : "Arbitration story",
            url: link ? new URL(link.getAttribute("href"), window.location.href).toString() : window.location.href,
          };
          if (navigator.share) {
            navigator.share(shareData).catch(function () {});
            return;
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareData.url).catch(function () {
              window.prompt("Copy this link to share:", shareData.url);
            });
            return;
          }
          window.prompt("Copy this link to share:", shareData.url);
        });
      }
    });
  }

  function storySortValue(card, mode) {
    if (mode === "title-az") {
      var title = card.querySelector("h3");
      return (title ? title.textContent : "").trim().toLowerCase();
    }
    if (mode === "most-viewed") {
      return parseInt(card.getAttribute("data-views") || "0", 10) || 0;
    }
    if (mode === "most-liked") {
      return parseInt(card.getAttribute("data-likes") || "0", 10) || 0;
    }
    var published = card.getAttribute("data-published") || "";
    var ms = Date.parse(published);
    return isNaN(ms) ? 0 : ms;
  }

  function applyStorySort(mode) {
    var grid = document.getElementById("arbitration-stories-grid");
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".story-card"));
    cards.sort(function (a, b) {
      var av = storySortValue(a, mode);
      var bv = storySortValue(b, mode);
      if (mode === "title-az") {
        if (av < bv) return -1;
        if (av > bv) return 1;
        return 0;
      }
      if (mode === "oldest") return av - bv;
      return bv - av;
    });
    cards.forEach(function (card, index) {
      card.classList.toggle("story-card--lead", index === 0);
      grid.appendChild(card);
    });
  }

  function renderStories() {
    var api = window.StarlingArbitrationCases;
    var grid = document.getElementById("arbitration-stories-grid");
    var rail = document.getElementById("arbitration-rail-stories");
    if (!api || !grid || !api.getPublishedCases) return;

    var cases = api.getPublishedCases();
    if (!cases.length) {
      grid.innerHTML =
        '<p style="margin: 1rem 0; color: #5c5c5c;">No published arbitration cases yet.</p>';
      return;
    }

    grid.innerHTML = cases
      .map(function (caseItem, index) {
        var storyId = "story-arbitration-" + (caseItem.id || caseItem.caseNumber || index);
        var href = api.caseStoryUrl(caseItem);
        var dateIso = caseItem.publishedAt || "";
        var views = Number(caseItem.views || 0);
        var likes = Number(caseItem.likes || 0);
        var comments = Number(caseItem.comments || 0);
        var excerpt = caseItem.summary || caseItem.subtitle || "";
        if (excerpt.length > 320) excerpt = excerpt.slice(0, 317) + "…";
        var leadClass = index === 0 ? " story-card--lead" : "";
        var filer =
          (caseItem.parties && caseItem.parties.claimant) ||
          caseItem.panelName ||
          "Claimant";

        return (
          '<article class="story-card story-card--case-file' +
          leadClass +
          '" id="' +
          escapeHtml(storyId) +
          '" data-category="arbitration" data-published="' +
          escapeHtml(String(dateIso).slice(0, 10)) +
          '" data-views="' +
          views +
          '" data-likes="' +
          likes +
          '" data-comments="' +
          comments +
          '">' +
          '<div class="story-body">' +
          '<p class="story-team">Filed by ' +
          escapeHtml(filer) +
          "</p>" +
          "<h3><a href=\"" +
          escapeHtml(href) +
          '">' +
          escapeHtml(caseItem.title || "Case filing") +
          "</a></h3>" +
          (caseItem.subtitle
            ? '<p class="story-dek">' + escapeHtml(caseItem.subtitle) + "</p>"
            : "") +
          "<p>" +
          escapeHtml(excerpt) +
          "</p>" +
          renderStoryActions(likes, comments) +
          '<div class="story-meta story-meta--footer">' +
          '<span class="story-tag story-tag--cat">' +
          escapeHtml(caseItem.caseNumber || "Arbitration") +
          "</span>" +
          '<time class="story-tag story-tag--date" datetime="' +
          escapeHtml(String(dateIso).slice(0, 10)) +
          '">' +
          escapeHtml(formatStoryDate(dateIso)) +
          "</time></div></div>" +
          renderCaseStats(caseItem, href) +
          "</article>"
        );
      })
      .join("");

    if (rail) {
      rail.innerHTML = cases
        .slice(0, 5)
        .map(function (caseItem) {
          return (
            "<li>" +
            '<p class="cd-rail-kicker">' +
            escapeHtml(caseItem.caseNumber || "Case") +
            "</p>" +
            '<a href="' +
            escapeHtml(api.caseStoryUrl(caseItem)) +
            '">' +
            escapeHtml(caseItem.title || "Published case") +
            "</a></li>"
          );
        })
        .join("");
    }

    initStoryInteractions(grid);
    applyStorySort("latest");
  }

  var sortSelect = document.getElementById("story-sort");
  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      applyStorySort(sortSelect.value);
    });
  }

  renderStories();
})();
