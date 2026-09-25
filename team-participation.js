(function () {
  var USER_ID = "u-self";
  var DEAL_NAMES = [
    "Bulk order sync",
    "Supplier negotiation",
    "Refund resolution batch",
    "Local pickup coordination",
    "Community fund allocation",
    "Delivery issue closeout",
    "Shared inventory restock",
    "Member support drive"
  ];

  function q(name) {
    var p = new URLSearchParams(window.location.search);
    return p.get(name);
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    } catch (err) {
      return "";
    }
  }

  function hash(str) {
    var h = 0;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function rnd(seed) {
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  function teamPosts(team) {
    var postCount = 0;
    (team.posts || []).forEach(function (post) {
      if (post && post.authorId === USER_ID) postCount++;
    });
    (team.messages || []).forEach(function (msg) {
      if (msg && (msg.authorId === USER_ID || msg.from === USER_ID)) postCount++;
    });
    return postCount;
  }

  function buildDealsForTeam(team, userName) {
    var seed = hash((team.id || "team") + "::" + (userName || "user"));
    var count = 8 + (seed % 6);
    var since = new Date(team.joinedAt || team.launchDate || Date.now() - 120 * 86400000);
    var now = Date.now();
    var span = now - since.getTime();
    var out = [];

    for (var i = 0; i < count; i++) {
      var roll = rnd(seed + i * 13);
      var success = roll > 0.24;
      var partial = !success && roll > 0.13;
      var status = success ? "success" : partial ? "partial" : "unsuccessful";
      var base = 18 + Math.floor(rnd(seed + i * 3) * 42);
      var points = success ? base : partial ? Math.floor(base * 0.3) : -Math.floor(8 + rnd(seed + i * 5) * 18);
      var at = new Date(since.getTime() + (span * (i + 1)) / (count + 1));
      out.push({
        id: "tp-deal-" + i,
        title: DEAL_NAMES[(seed + i) % DEAL_NAMES.length],
        status: status,
        pointsDelta: points,
        date: at.toISOString()
      });
    }

    out.sort(function (a, b) {
      return new Date(a.date) - new Date(b.date);
    });
    return out;
  }

  function rankTimeline(deals) {
    var points = 140;
    var out = [];
    deals.forEach(function (deal) {
      points += deal.pointsDelta;
      if (points < 0) points = 0;
      out.push({ date: deal.date, points: points, id: deal.id });
    });
    return out;
  }

  function drawChart(timeline) {
    var svg = document.getElementById("tp-chart");
    var caption = document.getElementById("tp-chart-caption");
    if (!svg || !timeline.length) return;

    var w = 700;
    var h = 230;
    var l = 52;
    var r = 14;
    var t = 18;
    var b = 36;
    var cw = w - l - r;
    var ch = h - t - b;
    var vals = timeline.map(function (p) { return p.points; });
    var minV = Math.min.apply(null, vals);
    var maxV = Math.max.apply(null, vals);
    var range = maxV - minV || 1;

    function x(i) {
      if (timeline.length < 2) return l + cw / 2;
      return l + (cw * i) / (timeline.length - 1);
    }
    function y(v) {
      return t + ch - ((v - minV) / range) * ch;
    }

    var grid = "";
    for (var g = 0; g <= 4; g++) {
      var gy = t + (ch * g) / 4;
      var gv = Math.round(maxV - (range * g) / 4);
      grid += '<line x1="' + l + '" y1="' + gy + '" x2="' + (w - r) + '" y2="' + gy + '" stroke="#e8eaed" stroke-width="1" />' +
        '<text x="' + (l - 8) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="10" fill="#5c6570">' + gv + "</text>";
    }

    var line = timeline.map(function (pt, i) {
      return x(i).toFixed(1) + "," + y(pt.points).toFixed(1);
    }).join(" ");
    var area = l + "," + (t + ch) + " " + line + " " + x(timeline.length - 1).toFixed(1) + "," + (t + ch);
    var dots = timeline.map(function (pt, i) {
      return '<circle cx="' + x(i) + '" cy="' + y(pt.points) + '" r="3.5" fill="#000000" stroke="#fff" stroke-width="2" />';
    }).join("");

    svg.innerHTML = grid +
      '<polygon points="' + area + '" fill="rgba(96,1,210,0.11)" />' +
      '<polyline points="' + line + '" fill="none" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />' +
      dots;
    if (caption) {
      caption.textContent = "From " + formatDate(timeline[0].date) + " to " + formatDate(timeline[timeline.length - 1].date);
    }
  }

  function renderActivity(posts, deals) {
    var list = document.getElementById("tp-activity-list");
    if (!list) return;
    var activities = [];

    (posts || []).forEach(function (post) {
      if (post && post.authorId === USER_ID) {
        activities.push({
          kind: "post",
          title: post.text || "Posted in team feed",
          date: post.createdAt || new Date().toISOString()
        });
      }
    });
    deals.forEach(function (deal) {
      activities.push({
        kind: "deal",
        title: deal.title,
        status: deal.status,
        pointsDelta: deal.pointsDelta,
        date: deal.date
      });
    });
    activities.sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });

    if (!activities.length) {
      list.innerHTML = "<li>No participation yet in this team.</li>";
      return;
    }

    list.innerHTML = activities.map(function (item) {
      if (item.kind === "post") {
        return "<li><p class=\"tp-activity-title\">Feed post</p><p class=\"tp-activity-meta\">" +
          escapeHtml(formatDate(item.date)) + " - " + escapeHtml(item.title) + "</p></li>";
      }
      var cls = item.pointsDelta >= 0 ? "tp-good" : "tp-bad";
      var sign = item.pointsDelta >= 0 ? "+" : "";
      return "<li><p class=\"tp-activity-title\">Deal: " + escapeHtml(item.title) +
        "</p><p class=\"tp-activity-meta\">" + escapeHtml(formatDate(item.date)) + " - " +
        escapeHtml(item.status) + " - <span class=\"" + cls + "\">" + sign + item.pointsDelta +
        " points</span></p></li>";
    }).join("");
  }

  function init() {
    var user = window.StarlingSession && window.StarlingSession.getUser ? window.StarlingSession.getUser() : null;
    if (!user) {
      var main = document.getElementById("tp-main");
      if (main) {
        main.innerHTML = '<div class="tp-empty"><h1>Sign in to view team participation</h1><p><a href="auth.html">Sign in</a></p></div>';
      }
      return;
    }

    var id = q("id");
    var team = window.StarlingUserTeams && window.StarlingUserTeams.getTeamById ? window.StarlingUserTeams.getTeamById(id) : null;
    if (!team) {
      var missing = document.getElementById("tp-main");
      if (missing) {
        missing.innerHTML = '<div class="tp-empty"><h1>Team not found</h1><p>This team may have been removed.</p><p><a href="profile.html">Back to profile</a></p></div>';
      }
      return;
    }

    var deals = buildDealsForTeam(team, user.name);
    var successful = deals.filter(function (d) { return d.status === "success"; }).length;
    var successRate = deals.length ? Math.round((successful / deals.length) * 100) : 0;
    var points = deals.reduce(function (sum, d) { return sum + d.pointsDelta; }, 0);
    var posts = teamPosts(team);
    var timeline = rankTimeline(deals);

    var titleEl = document.getElementById("tp-team-name");
    var emojiEl = document.getElementById("tp-team-emoji");
    var metaEl = document.getElementById("tp-team-meta");
    var openTeam = document.getElementById("tp-open-team");
    if (titleEl) {
      titleEl.textContent =
        window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(team)
          : team.groupName || team.name || "Team";
    }
    if (emojiEl) {
      if (window.StarlingUserTeams && window.StarlingUserTeams.applyTeamIcon) {
        window.StarlingUserTeams.applyTeamIcon(emojiEl, team);
      } else {
        emojiEl.textContent = team.emoji || "🐦";
      }
      emojiEl.style.background = (team.color || "#000000") + "22";
    }
    if (metaEl) {
      metaEl.textContent = "Member count: " + (team.memberCount || (team.members || []).length) + " - Joined " + formatDate(team.joinedAt || team.launchDate);
    }
    if (openTeam) openTeam.href = "team-page.html?id=" + encodeURIComponent(team.id);

    var structureMount = document.getElementById("tp-structure-mount");
    var contextSelect = document.getElementById("tp-structure-context");
    var diagramContext = "all";

    function fillContextOptions() {
      if (!contextSelect || !window.StarlingUserTeams) return;
      var contexts = window.StarlingUserTeams.DELEGATION_CONTEXTS || [];
      contextSelect.innerHTML =
        '<option value="all">All issues</option>' +
        contexts
          .map(function (ctx) {
            return (
              '<option value="' +
              escapeHtml(ctx.id) +
              '">' +
              escapeHtml(ctx.label) +
              "</option>"
            );
          })
          .join("");
      contextSelect.value = diagramContext;
    }

    function remountDiagram() {
      if (
        !structureMount ||
        !window.StarlingDelegateDiagram ||
        !window.StarlingDelegateDiagram.mountZoomableDiagram
      ) {
        return;
      }
      window.StarlingDelegateDiagram.mountZoomableDiagram(structureMount, team, {
        context: diagramContext,
      });
    }

    fillContextOptions();
    remountDiagram();
    if (contextSelect) {
      contextSelect.addEventListener("change", function () {
        diagramContext = contextSelect.value || "all";
        remountDiagram();
      });
    }

    var sPosts = document.getElementById("tp-stat-posts");
    var sDeals = document.getElementById("tp-stat-deals");
    var sSuccess = document.getElementById("tp-stat-success");
    var sPoints = document.getElementById("tp-stat-points");
    if (sPosts) sPosts.textContent = String(posts);
    if (sDeals) sDeals.textContent = String(deals.length);
    if (sSuccess) sSuccess.textContent = successRate + "%";
    if (sPoints) sPoints.textContent = (points >= 0 ? "+" : "") + points;

    drawChart(timeline);
    renderActivity(team.posts || [], deals);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
