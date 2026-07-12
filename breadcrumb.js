(function () {
  var ROUTES = {
    "index.html": {
      crumbs: [{ label: "Community Desk", href: "index.html" }],
    },
    "issues.html": {
      back: "index.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Issues", href: "issues.html" },
      ],
    },
    "teams.html": {
      back: "index.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
      ],
    },
    "my-teams.html": {
      back: "teams.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "My Teams", href: "my-teams.html" },
      ],
    },
    "join-team.html": {
      back: "teams.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Join a Team", href: "join-team.html" },
      ],
    },
    "find-team.html": {
      back: "teams.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Find a Team", href: "find-team.html" },
      ],
    },
    "team-settings-hub.html": {
      back: "my-teams.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "My Teams", href: "my-teams.html" },
        { label: "Team Settings", href: "team-settings-hub.html" },
      ],
    },
    "team-settings.html": {
      back: "team-settings-hub.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "My Teams", href: "my-teams.html" },
        { label: "Team Settings", href: "team-settings-hub.html" },
        { label: "Edit Team", href: "team-settings.html" },
      ],
    },
    "create-team.html": {
      back: "teams.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Create a Team", href: "create-team.html" },
      ],
    },
    "consensus-system.html": {
      back: "create-team.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Create a Team", href: "create-team.html" },
        { label: "Consensus System", href: "consensus-system.html" },
      ],
    },
    "vote-time.html": {
      back: "consensus-system.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Create a Team", href: "create-team.html" },
        { label: "Vote Time", href: "vote-time.html" },
      ],
    },
    "team-ready.html": {
      back: "consensus-system.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team Ready", href: "team-ready.html" },
      ],
    },
    "team-mission.html": {
      back: "create-team.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team Mission", href: "team-mission.html" },
      ],
    },
    "team-page.html": {
      back: "my-teams.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "My Teams", href: "my-teams.html" },
        { label: "Team", href: "team-page.html" },
      ],
    },
    "team-priorities.html": {
      back: "team-page.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team", href: "team-page.html" },
        { label: "Agenda Items", href: "team-priorities.html" },
      ],
    },
    "team-files.html": {
      back: "team-page.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team", href: "team-page.html" },
        { label: "Files", href: "team-files.html" },
      ],
    },
    "team-account.html": {
      back: "team-page.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team", href: "team-page.html" },
        { label: "Team Account", href: "team-account.html" },
      ],
    },
    "team-publish.html": {
      back: "team-page.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team", href: "team-page.html" },
        { label: "Publish", href: "team-publish.html" },
      ],
    },
    "priority-whiteboard.html": {
      back: "team-priorities.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team", href: "team-page.html" },
        { label: "Agenda Items", href: "team-priorities.html" },
        { label: "Whiteboard", href: "priority-whiteboard.html" },
      ],
    },
    "constitution.html": {
      back: "team-page.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team", href: "team-page.html" },
        { label: "Constitution", href: "constitution.html" },
      ],
    },
    "team-participation.html": {
      back: "team-page.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Teams", href: "teams.html" },
        { label: "Team", href: "team-page.html" },
        { label: "Participation", href: "team-participation.html" },
      ],
    },
    "profile.html": {
      back: "index.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Profile", href: "profile.html" },
      ],
    },
    "hire.html": {
      back: "index.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Hire", href: "hire.html" },
      ],
    },
    "hire-profile.html": {
      back: "hire.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Hire", href: "hire.html" },
        { label: "Profile", href: "hire-profile.html" },
      ],
    },
    "hire-message.html": {
      back: "hire.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Hire", href: "hire.html" },
        { label: "Message", href: "hire-message.html" },
      ],
    },
    "arbitrator.html": {
      back: "index.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Become Arbitrator", href: "arbitrator.html" },
      ],
    },
    "arbitrator-profile.html": {
      back: "arbitrator.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Become Arbitrator", href: "arbitrator.html" },
        { label: "Profile Setup", href: "arbitrator-profile.html" },
      ],
    },
    "auth.html": {
      back: "index.html",
      crumbs: [
        { label: "Community Desk", href: "index.html" },
        { label: "Sign In", href: "auth.html" },
      ],
    },
    "jewelry-shop/index.html": {
      base: "../",
      back: "../index.html",
      crumbs: [
        { label: "Community Desk", href: "../index.html" },
        { label: "PastelGems Demo", href: "index.html" },
      ],
    },
  };

  function getPageKey() {
    var path = location.pathname.replace(/\\/g, "/");
    var parts = path.split("/").filter(Boolean);
    if (parts.length >= 2 && parts[parts.length - 2] === "jewelry-shop") {
      return "jewelry-shop/index.html";
    }
    return parts[parts.length - 1] || "index.html";
  }

  function prefixHref(base, href) {
    if (!href || href.indexOf("#") === 0 || href.indexOf("http") === 0) {
      return href;
    }
    return base + href;
  }

  function whiteboardBackFromQuery() {
    try {
      var params = new URLSearchParams(location.search);
      var priority = params.get("priority");
      if (!priority) return null;
      var url = "priority-whiteboard.html?priority=" + encodeURIComponent(priority);
      var pageKey = getPageKey();
      var teamId = params.get("team");
      if (!teamId) {
        var idParam = params.get("id");
        if (pageKey === "hire-bid.html") {
          if (idParam && idParam.indexOf("job-") !== 0) teamId = idParam;
        } else {
          teamId = idParam;
        }
      }
      if (teamId) url += "&id=" + encodeURIComponent(teamId);
      return url;
    } catch (e) {
      return null;
    }
  }

  function resolveBackHref(route, base) {
    var pageKey = getPageKey();
    if (
      pageKey === "hire.html" ||
      pageKey === "hire-profile.html" ||
      pageKey === "hire-message.html" ||
      pageKey === "hire-bid.html" ||
      pageKey === "hire-business.html"
    ) {
      var whiteboardBack = whiteboardBackFromQuery();
      if (whiteboardBack) return prefixHref(base, whiteboardBack);
    }
    return route.back ? prefixHref(base, route.back) : "";
  }

  function renderTrail(route, base) {
    var crumbs = route.crumbs || [];
    var lastIndex = crumbs.length - 1;
    var crumbsHtml = crumbs
      .map(function (crumb, index) {
        var isLast = index === lastIndex;
        if (isLast) {
          return (
            '<li><span aria-current="page">' + escapeHtml(crumb.label) + "</span></li>"
          );
        }
        return (
          '<li><a href="' +
          escapeHtml(prefixHref(base, crumb.href)) +
          '">' +
          escapeHtml(crumb.label) +
          "</a></li>"
        );
      })
      .join("");

    var backHref = resolveBackHref(route, base);
    var backClass = backHref ? "page-trail-back" : "page-trail-back is-hidden";
    var backLink = backHref
      ? '<a class="' + backClass + '" href="' + escapeHtml(backHref) + '">&larr; Back</a>'
      : '<span class="' + backClass + '" aria-hidden="true">&larr; Back</span>';

    var nav = document.createElement("nav");
    nav.className = "page-trail";
    nav.setAttribute("aria-label", "Breadcrumb");
    nav.innerHTML =
      '<div class="page-trail-inner">' +
      backLink +
      '<ol class="page-trail-crumbs">' +
      crumbsHtml +
      "</ol></div>";

    return nav;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function mountTrail() {
    if (document.querySelector(".page-trail")) return;

    var pageKey = getPageKey();
    var route = ROUTES[pageKey];
    if (!route) return;

    var base = route.base || "";
    var trail = renderTrail(route, base);
    var topBar = document.querySelector(".top-bar");

    if (topBar) {
      topBar.insertAdjacentElement("afterend", trail);
    } else {
      document.body.insertBefore(trail, document.body.firstChild);
    }

    document.body.classList.add("has-page-trail");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountTrail);
  } else {
    mountTrail();
  }
})();
