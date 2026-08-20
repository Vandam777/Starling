(function () {
  var LIKES_STORAGE_KEY = "starling-story-likes";

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function formatStoryDate(iso) {
    try {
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
      /* ignore quota / private mode */
    }
  }

  function getStoryTitle(card) {
    var title = card.querySelector("h3");
    return title ? title.textContent.trim() : "Starling story";
  }

  function storyShareUrl(card) {
    var id = card.id || "";
    var url = new URL(window.location.href);
    url.hash = id ? "#" + id : "";
    return url.toString();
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
    var scope = root || document;
    var likedMap = readLikedStories();

    scope.querySelectorAll(".story-card").forEach(function (card) {
      if (card.getAttribute("data-actions-ready") === "1") return;
      card.setAttribute("data-actions-ready", "1");

      var baseline = parseInt(card.getAttribute("data-likes") || "0", 10) || 0;
      card.setAttribute("data-like-baseline", String(baseline));

      var liked = !!likedMap[card.id];
      setLikeState(card, liked);

      var likeBtn = card.querySelector(".story-like");
      if (likeBtn) {
        likeBtn.addEventListener("click", function () {
          var map = readLikedStories();
          var nowLiked = !map[card.id];
          if (nowLiked) {
            map[card.id] = true;
          } else {
            delete map[card.id];
          }
          writeLikedStories(map);
          setLikeState(card, nowLiked);
        });
      }

      var shareBtn = card.querySelector(".story-share");
      if (shareBtn) {
        shareBtn.addEventListener("click", function () {
          var shareData = {
            title: getStoryTitle(card),
            url: storyShareUrl(card),
          };

          function markCopied() {
            shareBtn.classList.add("is-copied");
            shareBtn.setAttribute("aria-label", "Link copied");
            window.setTimeout(function () {
              shareBtn.classList.remove("is-copied");
              shareBtn.setAttribute("aria-label", "Share this story");
            }, 1800);
          }

          if (navigator.share) {
            navigator.share(shareData).catch(function () {
              /* user cancelled */
            });
            return;
          }

          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareData.url).then(markCopied).catch(function () {
              window.prompt("Copy this link to share:", shareData.url);
            });
            return;
          }

          window.prompt("Copy this link to share:", shareData.url);
        });
      }
    });
  }

  function renderCommunityTeamNews() {
    if (!window.StarlingCommunityNews) return;
    var section = document.getElementById("community-team-news");
    var grid = document.getElementById("community-team-news-grid");
    if (!section || !grid) return;

    var articles = window.StarlingCommunityNews.getPublishedArticles();
    if (!articles.length) {
      section.hidden = true;
      return;
    }

    section.hidden = false;
    grid.innerHTML = articles
      .map(function (article, index) {
        var leadClass = index === 0 ? " story-card--lead" : "";
        var image =
          article.imageUrl ||
          window.StarlingCommunityNews.CATEGORY_IMAGES[article.category] ||
          "";
        var categoryLabel =
          article.categoryLabel ||
          window.StarlingCommunityNews.categoryLabel(article.category);
        var storyId = "community-article-" + article.id;
        var dateIso = article.publishedAt || article.updatedAt || article.createdAt;
        var views = 8000 + ((index * 1733) % 14000);
        var likes = 300 + ((index * 419) % 1100);
        var comments = 8 + ((index * 37) % 90);
        var teamName = article.teamName || "Community team";

        return (
          '<article class="story-card' +
          leadClass +
          '" id="' +
          escapeHtml(storyId) +
          '" data-category="' +
          escapeHtml(article.category || "") +
          '" data-published="' +
          escapeHtml(String(dateIso).slice(0, 10)) +
          '" data-views="' +
          views +
          '" data-likes="' +
          likes +
          '" data-comments="' +
          comments +
          '">' +
          '<div class="story-body">' +
          '<p class="story-team">' +
          escapeHtml(teamName) +
          "</p>" +
          "<h3><a href=\"#" +
          escapeHtml(storyId) +
          '">' +
          escapeHtml(article.title || "Team story") +
          "</a></h3>" +
          (article.subtitle
            ? '<p class="story-dek">' + escapeHtml(article.subtitle) + "</p>"
            : "") +
          "<p>" +
          escapeHtml(window.StarlingCommunityNews.excerpt(article.body, 280)) +
          "</p>" +
          renderStoryActions(likes, comments) +
          '<div class="story-meta story-meta--footer">' +
          '<button type="button" class="story-tag story-tag--cat" data-category="' +
          escapeHtml(article.category || "") +
          '">' +
          escapeHtml(categoryLabel) +
          "</button>" +
          "<time class=\"story-tag story-tag--date\" datetime=\"" +
          escapeHtml(String(dateIso).slice(0, 10)) +
          '">' +
          escapeHtml(formatStoryDate(dateIso)) +
          "</time></div></div>" +
          (image
            ? '<a class="story-media" href="#' +
              escapeHtml(storyId) +
              '"><img src="' +
              escapeHtml(image) +
              '" alt="" width="800" height="500" loading="lazy" decoding="async" referrerpolicy="no-referrer" /></a>'
            : "") +
          "</article>"
        );
      })
      .join("");

    initStoryInteractions(grid);
    initCategoryFilters();
  }

  var portalSearch = document.querySelector(".portal-search-form");
  if (portalSearch) {
    portalSearch.addEventListener("submit", function (e) {
      e.preventDefault();
      alert(
        "Team search is a preview. Connect this form to your team finder API when ready."
      );
    });
  }

  document.querySelectorAll(".story-filter-chip").forEach(function (chip) {
    chip.addEventListener("click", function (e) {
      e.preventDefault();
      document.querySelectorAll(".story-filter-chip").forEach(function (c) {
        c.classList.remove("is-active");
        c.removeAttribute("aria-current");
      });
      chip.classList.add("is-active");
      chip.setAttribute("aria-current", "page");
    });
  });

  var activeCategoryFilter = "";

  function categoryFromHash(hash) {
    var value = String(hash || "").replace(/^#/, "");
    if (value.indexOf("cat-") === 0) return value.slice(4);
    return "";
  }

  function setCategoryFilter(category) {
    var next = category || "";
    if (next && next === activeCategoryFilter) {
      next = "";
    }
    activeCategoryFilter = next;

    document.querySelectorAll(".story-card[data-category]").forEach(function (card) {
      var match = !activeCategoryFilter || card.getAttribute("data-category") === activeCategoryFilter;
      card.hidden = !match;
    });

    document.querySelectorAll(".story-tag--cat").forEach(function (tag) {
      var isActive = !!activeCategoryFilter && tag.getAttribute("data-category") === activeCategoryFilter;
      tag.classList.toggle("is-active", isActive);
      tag.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    document.querySelectorAll(".cd-sections a[href^='#cat-']").forEach(function (link) {
      var linkCat = categoryFromHash(link.getAttribute("href"));
      var isActive = !!activeCategoryFilter && linkCat === activeCategoryFilter;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    if (history.replaceState) {
      history.replaceState(
        null,
        "",
        activeCategoryFilter ? "#cat-" + activeCategoryFilter : window.location.pathname + window.location.search
      );
    }
  }

  function initCategoryFilters() {
    document.querySelectorAll(".story-tag--cat").forEach(function (tag) {
      if (tag.getAttribute("data-filter-ready") === "1") return;
      tag.setAttribute("data-filter-ready", "1");
      tag.setAttribute("aria-pressed", "false");
      tag.addEventListener("click", function () {
        setCategoryFilter(tag.getAttribute("data-category") || "");
      });
    });

    document.querySelectorAll(".cd-sections a[href^='#cat-']").forEach(function (link) {
      if (link.getAttribute("data-filter-ready") === "1") return;
      link.setAttribute("data-filter-ready", "1");
      link.addEventListener("click", function (e) {
        var category = categoryFromHash(link.getAttribute("href"));
        if (!category) return;
        e.preventDefault();
        setCategoryFilter(category);
        var stories = document.getElementById("stories");
        if (stories && typeof stories.scrollIntoView === "function") {
          stories.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });

    var initial = categoryFromHash(window.location.hash);
    if (initial) {
      activeCategoryFilter = "";
      setCategoryFilter(initial);
    }
  }

  initCategoryFilters();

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
    var timeEl = card.querySelector("time");
    var stamp = published || (timeEl && timeEl.getAttribute("datetime")) || "";
    var ms = Date.parse(stamp);
    return isNaN(ms) ? 0 : ms;
  }

  function applyStorySort(mode) {
    var grid = document.querySelector(".cd-news");
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".story-card"));
    if (!cards.length) return;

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

  var sortSelect = document.getElementById("story-sort");
  if (sortSelect) {
    sortSelect.addEventListener("change", function () {
      applyStorySort(sortSelect.value);
    });
  }

  document.querySelectorAll(".story-media img[data-fallback]").forEach(function (img) {
    var fallback = img.getAttribute("data-fallback");
    if (!fallback) return;

    img.addEventListener("error", function onError() {
      if (img.src.indexOf(fallback) === -1) {
        img.removeEventListener("error", onError);
        img.src = fallback;
      }
    });
  });

  renderCommunityTeamNews();
  initStoryInteractions(document);
})();
