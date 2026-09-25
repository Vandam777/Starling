(function () {
  var cardEl = document.getElementById("dao-page-card");
  var notFoundEl = document.getElementById("dao-page-not-found");

  function requireSignIn() {
    if (window.StarlingSession && window.StarlingSession.getUser()) return true;
    window.location.replace("auth.html#signin");
    return false;
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function daoId() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (e) {
      return null;
    }
  }

  function render() {
    if (!requireSignIn()) return;
    var data = window.StarlingDaos;
    if (!data || !cardEl || !notFoundEl) return;
    var dao = data.getDaoById(daoId());
    if (!dao) {
      notFoundEl.hidden = false;
      cardEl.hidden = true;
      return;
    }

    document.title = (dao.name || "DAO") + " — Starling";
    notFoundEl.hidden = true;
    cardEl.hidden = false;

    var joined = data.isJoined(dao.id);
    var proposals = dao.proposals || [];
    var proposalHtml = proposals.length
      ? "<ul class=\"dao-page-proposals\">" +
        proposals
          .map(function (proposal) {
            return (
              "<li>" +
              escapeHtml(proposal.title || "Proposal") +
              "</li>"
            );
          })
          .join("") +
        "</ul>"
      : "<p class=\"dao-page-mission\">No open proposals right now.</p>";

    cardEl.innerHTML =
      '<a class="dao-page-back" href="my-teams.html#daos">&larr; Back to My Teams</a>' +
      "<h1 class=\"dao-page-title\">" +
      escapeHtml(dao.emoji || "⬡") +
      " " +
      escapeHtml(dao.name || "DAO") +
      "</h1>" +
      "<p class=\"dao-page-mission\">" +
      escapeHtml(dao.mission || "") +
      "</p>" +
      "<dl class=\"dao-page-stats\">" +
      "<div class=\"dao-page-stat\"><dt>Role</dt><dd>" +
      escapeHtml(dao.role || "Member") +
      "</dd></div>" +
      "<div class=\"dao-page-stat\"><dt>Members</dt><dd>" +
      escapeHtml(data.memberLine(dao)) +
      "</dd></div>" +
      "<div class=\"dao-page-stat\"><dt>Treasury</dt><dd>" +
      escapeHtml(data.formatTreasury(dao.treasuryKas)) +
      "</dd></div>" +
      "<div class=\"dao-page-stat\"><dt>Proposals</dt><dd>" +
      escapeHtml(data.proposalLine(dao)) +
      "</dd></div>" +
      "</dl>" +
      "<h2 class=\"dao-page-proposals-title\">Open proposals</h2>" +
      proposalHtml +
      (joined
        ? ""
        : '<p><button type="button" class="dao-page-join" id="dao-page-join">Join this DAO</button></p>');

    var joinBtn = document.getElementById("dao-page-join");
    if (joinBtn) {
      joinBtn.addEventListener("click", function () {
        data.joinDao(dao.id);
        window.location.href = "my-teams.html#daos";
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
