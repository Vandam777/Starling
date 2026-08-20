(function () {
  var contentEl = document.getElementById("arbHistoryContent");
  var missingEl = document.getElementById("arbHistoryMissing");
  var data = window.StarlingArbitrationTeams;

  if (!contentEl || !data) return;

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function formatMonth(dateStr) {
    if (!dateStr) return "";
    var parts = String(dateStr).split("-");
    if (parts.length < 2) return dateStr;
    var months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    var month = parseInt(parts[1], 10);
    return months[month - 1] + " " + parts[0];
  }

  function getTeamId() {
    try {
      return new URLSearchParams(window.location.search).get("id") || "";
    } catch (err) {
      return "";
    }
  }

  function renderComment(comment) {
    return (
      '<article class="arb-history-comment">' +
      '<header class="arb-history-comment-head">' +
      '<strong class="arb-history-comment-client">' +
      escapeHtml(comment.client) +
      "</strong>" +
      '<time class="arb-history-comment-date" datetime="' +
      escapeHtml(comment.date) +
      '">' +
      escapeHtml(formatMonth(comment.date)) +
      "</time>" +
      "</header>" +
      '<p class="arb-history-comment-text">' +
      escapeHtml(comment.text) +
      "</p>" +
      "</article>"
    );
  }

  function renderTeam(team) {
    var memberLabel = team.members === 1 ? "1 arbitrator" : team.members + " arbitrators";
    var comments = team.comments || [];
    document.title = team.name + " — Arbitration history — Starling";

    contentEl.innerHTML =
      '<header class="arb-history-header">' +
      '<div class="arb-history-title-row">' +
      "<h1>" +
      escapeHtml(team.name) +
      "</h1>" +
      '<span class="join-arb-rank join-arb-rank--lg">#' +
      team.rank +
      "</span>" +
      "</div>" +
      '<p class="arb-history-desc">' +
      escapeHtml(team.desc) +
      "</p>" +
      '<div class="arb-history-stats">' +
      '<div class="arb-history-stat">' +
      data.renderFiveStarHtml(team.rating) +
      '<span class="arb-history-stat-label">' +
      team.reviewCount +
      " client reviews</span>" +
      "</div>" +
      '<div class="arb-history-stat"><strong>' +
      team.casesResolved +
      '</strong><span class="arb-history-stat-label">Cases resolved</span></div>' +
      '<div class="arb-history-stat"><strong>' +
      escapeHtml(data.getNeverOverturnedLabel(team)) +
      '</strong><span class="arb-history-stat-label">Rulings never overturned</span></div>' +
      '<div class="arb-history-stat"><strong>' +
      escapeHtml(data.getSignOffLabel(team)) +
      '</strong><span class="arb-history-stat-label">Sign off each case</span></div>' +
      '<div class="arb-history-stat"><strong>' +
      escapeHtml(memberLabel) +
      '</strong><span class="arb-history-stat-label">Team size</span></div>' +
      '<div class="arb-history-stat"><strong>Since ' +
      escapeHtml(team.memberSince) +
      '</strong><span class="arb-history-stat-label">On Starling</span></div>' +
      "</div>" +
      '<p class="arb-history-meta">' +
      '<span class="join-arb-tags">' +
      data.renderCategoryTagsHtml(team) +
      "</span>" +
      '<span class="join-access join-access--permissioned">Permissioned team</span>' +
      "</p>" +
      "</header>" +
      '<section class="arb-history-section" aria-labelledby="arb-history-comments-title">' +
      '<h2 id="arb-history-comments-title">Client comments</h2>' +
      '<p class="arb-history-section-lede">Feedback from teams that chose this arbitration panel for dispute review.</p>' +
      (comments.length
        ? '<div class="arb-history-comments">' +
          comments.map(renderComment).join("") +
          "</div>"
        : '<p class="arb-history-empty">No client comments published yet.</p>') +
      "</section>" +
      '<div class="arb-history-actions">' +
      '<a class="btn-join-action btn-join-action--request" href="join-arbitration.html">Request to join this team</a>' +
      "</div>";

    contentEl.hidden = false;
    if (missingEl) missingEl.classList.add("is-hidden");
  }

  var teamId = getTeamId();
  var team = data.getById(teamId);

  if (!team) {
    contentEl.hidden = true;
    if (missingEl) missingEl.classList.remove("is-hidden");
    document.title = "Team not found — Starling";
    return;
  }

  renderTeam(team);
})();
