(function () {
  var team = null;
  var currentArticle = null;

  var el = {
    back: document.getElementById("publish-back"),
    teamEmoji: document.getElementById("publish-team-emoji"),
    teamName: document.getElementById("publish-team-name"),
    draftList: document.getElementById("publish-draft-list"),
    listEmpty: document.getElementById("publish-list-empty"),
    newBtn: document.getElementById("publish-new-btn"),
    workspace: document.getElementById("publish-workspace"),
    workspaceEmpty: document.getElementById("publish-workspace-empty"),
    templateGrid: document.getElementById("publish-template-grid"),
    category: document.getElementById("publish-category"),
    title: document.getElementById("publish-article-title"),
    subtitle: document.getElementById("publish-article-subtitle"),
    body: document.getElementById("publish-article-body"),
    saveBtn: document.getElementById("publish-save-btn"),
    submitBtn: document.getElementById("publish-submit-btn"),
    votePanel: document.getElementById("publish-vote-panel"),
    voteProgressLabel: document.getElementById("publish-vote-progress-label"),
    voteRequiredLabel: document.getElementById("publish-vote-required-label"),
    voteBarFill: document.getElementById("publish-vote-bar-fill"),
    voteActions: document.getElementById("publish-vote-actions"),
    memberVotes: document.getElementById("publish-member-votes"),
    publishedBanner: document.getElementById("publish-published-banner"),
    toast: document.getElementById("publish-status-toast"),
  };

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function getTeamId() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (e) {
      return null;
    }
  }

  function requireSignIn() {
    if (window.StarlingSession && window.StarlingSession.getUser()) return true;
    window.location.replace("auth.html#signin");
    return false;
  }

  function loadTeam() {
    var teamId = getTeamId();
    if (teamId && window.StarlingUserTeams && window.StarlingUserTeams.getTeamById) {
      return window.StarlingUserTeams.getTeamById(teamId);
    }
    if (window.StarlingUserTeams && window.StarlingUserTeams.getActiveTeam) {
      return window.StarlingUserTeams.getActiveTeam();
    }
    return null;
  }

  function showToast(message) {
    if (!el.toast) return;
    el.toast.textContent = message;
    el.toast.hidden = false;
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      el.toast.hidden = true;
    }, 2800);
  }

  function statusLabel(status) {
    if (status === "voting") return "Awaiting vote";
    if (status === "published") return "Published";
    return "Draft";
  }

  function statusClass(status) {
    if (status === "voting") return "publish-status--voting";
    if (status === "published") return "publish-status--published";
    return "publish-status--draft";
  }

  function readEditorFields() {
    return {
      title: String(el.title && el.title.value ? el.title.value : "").trim(),
      subtitle: String(el.subtitle && el.subtitle.value ? el.subtitle.value : "").trim(),
      body: String(el.body && el.body.value ? el.body.value : "").trim(),
      category: el.category ? el.category.value : "neighborhood",
    };
  }

  function fillEditor(article) {
    if (!article) return;
    if (el.title) el.title.value = article.title || "";
    if (el.subtitle) el.subtitle.value = article.subtitle || "";
    if (el.body) el.body.value = article.body || "";
    if (el.category) el.category.value = article.category || "neighborhood";
    highlightTemplate(article.templateId);
    updateEditorMode(article);
  }

  function highlightTemplate(templateId) {
    if (!el.templateGrid) return;
    el.templateGrid.querySelectorAll(".publish-template-btn").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-template-id") === templateId);
    });
  }

  function updateEditorMode(article) {
    var isDraft = article.status === "draft";
    var isVoting = article.status === "voting";
    var isPublished = article.status === "published";

    if (el.title) el.title.readOnly = !isDraft;
    if (el.subtitle) el.subtitle.readOnly = !isDraft;
    if (el.body) el.body.readOnly = !isDraft;
    if (el.category) el.category.disabled = !isDraft;
    if (el.saveBtn) el.saveBtn.hidden = !isDraft;
    if (el.submitBtn) {
      el.submitBtn.hidden = !isDraft;
      el.submitBtn.disabled = !readEditorFields().title || !readEditorFields().body;
    }
    if (el.templateGrid && el.templateGrid.parentElement) {
      el.templateGrid.parentElement.hidden = !isDraft;
    }
    if (el.votePanel) el.votePanel.hidden = !isVoting;
    if (el.publishedBanner) el.publishedBanner.hidden = !isPublished;

    if (isVoting) renderVotePanel(article);
  }

  function persistCurrentDraft() {
    if (!currentArticle || !window.StarlingCommunityNews || currentArticle.status !== "draft") {
      return currentArticle;
    }
    var fields = readEditorFields();
    currentArticle = window.StarlingCommunityNews.saveArticle(
      Object.assign({}, currentArticle, fields, {
        templateId: currentArticle.templateId || "blank",
      })
    );
    return currentArticle;
  }

  function renderDraftList() {
    if (!el.draftList || !window.StarlingCommunityNews || !team) return;
    var articles = window.StarlingCommunityNews.getArticlesForTeam(team.id);
    el.draftList.innerHTML = "";

    if (!articles.length) {
      if (el.listEmpty) el.listEmpty.hidden = false;
      return;
    }
    if (el.listEmpty) el.listEmpty.hidden = true;

    articles.forEach(function (article) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "publish-draft-item" + (currentArticle && currentArticle.id === article.id ? " is-active" : "");
      btn.innerHTML =
        '<span class="publish-draft-item-title">' +
        escapeHtml(article.title || "Untitled draft") +
        '</span><span class="publish-draft-item-meta">' +
        escapeHtml(new Date(article.updatedAt || article.createdAt).toLocaleDateString("en-US")) +
        '</span><span class="publish-status ' +
        statusClass(article.status) +
        '">' +
        escapeHtml(statusLabel(article.status)) +
        "</span>";
      btn.addEventListener("click", function () {
        selectArticle(article.id);
      });
      li.appendChild(btn);
      el.draftList.appendChild(li);
    });
  }

  function selectArticle(articleId) {
    if (!window.StarlingCommunityNews) return;
    if (currentArticle && currentArticle.status === "draft") {
      persistCurrentDraft();
    }
    currentArticle = window.StarlingCommunityNews.getArticleById(articleId);
    if (!currentArticle) return;
    if (el.workspace) el.workspace.hidden = false;
    if (el.workspaceEmpty) el.workspaceEmpty.hidden = true;
    fillEditor(currentArticle);
    renderDraftList();
  }

  function renderTemplates() {
    if (!el.templateGrid || !window.StarlingCommunityNews) return;
    el.templateGrid.innerHTML = window.StarlingCommunityNews.TEMPLATES.map(function (tpl) {
      return (
        '<button type="button" class="publish-template-btn" data-template-id="' +
        escapeHtml(tpl.id) +
        '"><strong>' +
        escapeHtml(tpl.label) +
        "</strong><span>" +
        escapeHtml(tpl.description) +
        "</span></button>"
      );
    }).join("");

    el.templateGrid.querySelectorAll(".publish-template-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!currentArticle || currentArticle.status !== "draft") return;
        var tplId = btn.getAttribute("data-template-id");
        var tpl = window.StarlingCommunityNews.TEMPLATES.find(function (t) {
          return t.id === tplId;
        });
        if (!tpl) return;
        if (
          currentArticle.title ||
          currentArticle.body
        ) {
          if (
            !window.confirm(
              "Replace the current draft with the \"" + tpl.label + "\" template?"
            )
          ) {
            return;
          }
        }
        currentArticle.templateId = tpl.id;
        if (el.title) el.title.value = tpl.title;
        if (el.subtitle) el.subtitle.value = tpl.subtitle;
        if (el.body) el.body.value = tpl.body;
        highlightTemplate(tpl.id);
        persistCurrentDraft();
        showToast("Template applied.");
      });
    });
  }

  function renderCategories() {
    if (!el.category || !window.StarlingCommunityNews) return;
    el.category.innerHTML = window.StarlingCommunityNews.CATEGORIES.map(function (cat) {
      return (
        '<option value="' +
        escapeHtml(cat.id) +
        '">' +
        escapeHtml(cat.label) +
        "</option>"
      );
    }).join("");
  }

  function memberBallotLabel(ballot) {
    if (!ballot) return "Not voted";
    return ballot.vote === "yes" ? "Yes" : "No";
  }

  function memberBallotClass(ballot) {
    if (!ballot) return "publish-member-ballot--pending";
    return ballot.vote === "yes"
      ? "publish-member-ballot--yes"
      : "publish-member-ballot--no";
  }

  function renderVotePanel(article) {
    if (!window.StarlingCommunityNews || !team) return;
    var tally = window.StarlingCommunityNews.voteTally(article, team);
    var ctx = window.StarlingCommunityNews.getTeamVoteContext(team);
    var pct = ctx.totalVotes > 0 ? Math.min(100, (tally.yes / ctx.totalVotes) * 100) : 0;

    if (el.voteProgressLabel) {
      el.voteProgressLabel.textContent =
        tally.yes.toFixed(1) +
        " / " +
        ctx.totalVotes.toFixed(1) +
        " vote weight";
    }
    if (el.voteRequiredLabel) {
      el.voteRequiredLabel.textContent =
        ctx.requiredVotes.toFixed(1) + " needed (51%)";
    }
    if (el.voteBarFill) {
      el.voteBarFill.style.width = pct.toFixed(1) + "%";
    }

    if (el.voteActions) {
      var selfBallot = tally.ballots.find(function (b) {
        return b.memberId === "u-self";
      });
      el.voteActions.innerHTML = selfBallot
        ? '<p class="publish-vote-lead">You voted <strong>' +
          escapeHtml(selfBallot.vote) +
          "</strong>. Waiting for other members.</p>"
        : '<button type="button" class="publish-btn publish-btn--primary" data-vote="yes">Vote yes — publish</button>' +
          '<button type="button" class="publish-btn publish-btn--ghost" data-vote="no">Vote no</button>';

      el.voteActions.querySelectorAll("[data-vote]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var vote = btn.getAttribute("data-vote");
          if (
            window.StarlingUserTeams &&
            window.StarlingUserTeams.canCastInContext &&
            !window.StarlingUserTeams.canCastInContext(team, "publish", "u-self")
          ) {
            window.alert(
              (window.StarlingUserTeams.describeDelegationBlock &&
                window.StarlingUserTeams.describeDelegationBlock(
                  team,
                  "publish",
                  "u-self"
                )) ||
                "You delegated Publish to another member."
            );
            return;
          }
          currentArticle = window.StarlingCommunityNews.castVote(
            article.id,
            team,
            "u-self",
            vote
          );
          if (currentArticle && currentArticle.status === "published") {
            showToast("Approved! Article published to The Commons.");
          } else {
            showToast("Vote recorded.");
          }
          fillEditor(currentArticle);
          renderDraftList();
          renderVotePanel(currentArticle);
        });
      });
    }

    if (el.memberVotes) {
      var members = (team.members || []).slice();
      if (!members.length) {
        members = [{ id: "u-self", name: "You", emoji: "🐦" }];
      }
      el.memberVotes.innerHTML = members
        .map(function (member) {
          var ballot = tally.ballots.find(function (b) {
            return b.memberId === member.id;
          });
          var weight = tally.weightByMember[member.id] || 1;
          var actions = "";
          if (!ballot && article.status === "voting") {
            actions =
              '<span class="publish-member-vote-btns">' +
              '<button type="button" class="publish-member-vote-btn" data-member-id="' +
              escapeHtml(member.id) +
              '" data-vote="yes">Yes</button>' +
              '<button type="button" class="publish-member-vote-btn" data-member-id="' +
              escapeHtml(member.id) +
              '" data-vote="no">No</button></span>';
          }
          return (
            "<li><span class=\"publish-member-name\">" +
            escapeHtml((member.emoji || "") + " " + (member.name || "Member")) +
            " <span style=\"font-weight:400;color:#6b7280\">(" +
            weight.toFixed(1) +
            " votes)</span></span>" +
            '<span class="publish-member-ballot ' +
            memberBallotClass(ballot) +
            '">' +
            escapeHtml(memberBallotClass(ballot) === "publish-member-ballot--pending" ? "Not voted" : memberBallotLabel(ballot)) +
            "</span>" +
            actions +
            "</li>"
          );
        })
        .join("");

      el.memberVotes.querySelectorAll(".publish-member-vote-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var memberId = btn.getAttribute("data-member-id");
          var vote = btn.getAttribute("data-vote");
          currentArticle = window.StarlingCommunityNews.castVote(
            article.id,
            team,
            memberId,
            vote
          );
          if (currentArticle && currentArticle.status === "published") {
            showToast("Approved! Article published to The Commons.");
          } else {
            showToast("Vote recorded for " + memberId + ".");
          }
          fillEditor(currentArticle);
          renderDraftList();
          renderVotePanel(currentArticle);
        });
      });
    }
  }

  function bindEditorEvents() {
    function refreshSubmitState() {
      if (!el.submitBtn || !currentArticle || currentArticle.status !== "draft") return;
      var fields = readEditorFields();
      el.submitBtn.disabled = !fields.title || !fields.body;
    }

    ["input", "change"].forEach(function (evt) {
      if (el.title) el.title.addEventListener(evt, refreshSubmitState);
      if (el.body) el.body.addEventListener(evt, refreshSubmitState);
    });

    if (el.saveBtn) {
      el.saveBtn.addEventListener("click", function () {
        persistCurrentDraft();
        renderDraftList();
        showToast("Draft saved.");
      });
    }

    if (el.submitBtn) {
      el.submitBtn.addEventListener("click", function () {
        if (!currentArticle || !window.StarlingCommunityNews) return;
        var fields = readEditorFields();
        if (!fields.title || !fields.body) {
          showToast("Add a title and body before submitting.");
          return;
        }
        if (
          !window.confirm(
            "Submit this article for a team vote?\n\nIt will appear on The Commons only after yes votes reach 51% of total vote weight."
          )
        ) {
          return;
        }
        persistCurrentDraft();
        currentArticle = window.StarlingCommunityNews.submitForVote(currentArticle.id, team);
        fillEditor(currentArticle);
        renderDraftList();
        showToast("Submitted for team vote.");
      });
    }

    if (el.newBtn) {
      el.newBtn.addEventListener("click", function () {
        if (!window.StarlingCommunityNews) return;
        if (currentArticle && currentArticle.status === "draft") {
          persistCurrentDraft();
        }
        var user =
          window.StarlingSession && window.StarlingSession.getUser
            ? window.StarlingSession.getUser()
            : { name: "You" };
        currentArticle = window.StarlingCommunityNews.createDraft(team, {
          id: "u-self",
          name: user.name || "You",
        });
        if (el.workspace) el.workspace.hidden = false;
        if (el.workspaceEmpty) el.workspaceEmpty.hidden = true;
        fillEditor(currentArticle);
        renderDraftList();
        showToast("New draft created.");
      });
    }
  }

  function initHeader() {
    if (!team) return;
    if (el.back && team.id) {
      el.back.href = "team-page.html?id=" + encodeURIComponent(team.id);
    }
    if (el.teamName) {
      el.teamName.textContent =
        window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(team)
          : team.name || "Team";
    }
    if (el.teamEmoji) {
      if (window.StarlingUserTeams && window.StarlingUserTeams.applyTeamIcon) {
        window.StarlingUserTeams.applyTeamIcon(el.teamEmoji, team);
      } else {
        el.teamEmoji.textContent = team.emoji || "🐦";
      }
      if (team.color) {
        el.teamEmoji.style.background = team.color + "22";
      }
    }
    document.title =
      (window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
        ? window.StarlingUserTeams.displayGroupName(team)
        : team.groupName || team.name || "Team") + " — Publish — Starling";
  }

  function init() {
    if (!requireSignIn()) return;
    if (!window.StarlingCommunityNews) return;

    team = loadTeam();
    if (!team) {
      window.location.replace("my-teams.html");
      return;
    }

    initHeader();
    renderCategories();
    renderTemplates();
    bindEditorEvents();

    var articles = window.StarlingCommunityNews.getArticlesForTeam(team.id);
    if (articles.length) {
      selectArticle(articles[0].id);
    } else {
      if (el.workspaceEmpty) el.workspaceEmpty.hidden = false;
    }

    renderDraftList();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
