(function () {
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
        var dek =
          article.subtitle ||
          window.StarlingCommunityNews.excerpt(article.body, 220);
        var storyId = "community-article-" + article.id;
        var dateIso = article.publishedAt || article.updatedAt || article.createdAt;

        return (
          '<article class="story-card' +
          leadClass +
          '" id="' +
          escapeHtml(storyId) +
          '">' +
          (image
            ? '<a class="story-media" href="#' +
              escapeHtml(storyId) +
              '"><img src="' +
              escapeHtml(image) +
              '" alt="" width="800" height="500" loading="lazy" decoding="async" referrerpolicy="no-referrer" /></a>'
            : "") +
          '<div class="story-body">' +
          '<div class="story-meta">' +
          '<span class="story-cat">' +
          escapeHtml(categoryLabel) +
          "</span>" +
          '<span class="story-team">' +
          escapeHtml((article.teamEmoji || "🐦") + " " + (article.teamName || "Team")) +
          "</span>" +
          "<time datetime=\"" +
          escapeHtml(String(dateIso).slice(0, 10)) +
          '">' +
          escapeHtml(formatStoryDate(dateIso)) +
          "</time></div>" +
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
          "</p></div></article>"
        );
      })
      .join("");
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
})();
