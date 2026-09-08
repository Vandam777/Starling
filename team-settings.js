(function () {
  var listEl = document.getElementById("team-settings-list");
  var emptyEl = document.getElementById("team-settings-empty");
  var notFoundEl = document.getElementById("team-settings-not-found");
  var titleEl = document.getElementById("team-settings-title");
  var introEl = document.getElementById("team-settings-intro");

  function requireSignIn() {
    if (window.StarlingSession && window.StarlingSession.getUser()) return true;
    window.location.replace("auth.html#signin");
    return false;
  }

  function getTeamIdFromQuery() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (e) {
      return null;
    }
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function isUserCreatedTeam(team) {
    return !!(
      team &&
      (window.StarlingUserTeams && window.StarlingUserTeams.isUserCreatedTeam
        ? window.StarlingUserTeams.isUserCreatedTeam(team)
        : team.source === "created")
    );
  }

  function canForceDeleteTeam(team) {
    if (!isUserCreatedTeam(team)) return false;
    if (team.role === "founder") return true;
    var self = (team.members || []).find(function (member) {
      return member && member.id === "u-self";
    });
    return !!(self && (self.role === "founder" || self.rank === "president"));
  }

  function roleLabel(role) {
    if (role === "founder") return "Founder";
    if (role === "admin") return "Admin";
    return "Member";
  }

  function displayName(team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName) {
      return window.StarlingUserTeams.displayGroupName(team);
    }
    return team.groupName || team.name || "Team";
  }

  function hashSeed(str) {
    var h = 0;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function memberCount(team) {
    return (team.members && team.members.length) || team.memberCount || 1;
  }

  function dissolveVoteRequired(team) {
    return Math.ceil((memberCount(team) * 2) / 3);
  }

  function vaultKasBalance(team) {
    var seed = hashSeed((team.id || "team") + "::contract-kas");
    var kas = 82000 + (seed % 217000);
    return Math.min(kas, 299999);
  }

  function formatKas(amount) {
    return Math.round(amount || 0).toLocaleString("en-US") + " KAS";
  }

  function getDissolveYesVotes(team) {
    var yes =
      team && team.dissolveVotes && team.dissolveVotes.yes
        ? team.dissolveVotes.yes
        : [];
    return yes.slice();
  }

  function dissolveVoteSummary(team) {
    var required = dissolveVoteRequired(team);
    var yesCount = getDissolveYesVotes(team).length;
    var total = memberCount(team);
    return {
      required: required,
      yesCount: yesCount,
      total: total,
      hasEnough: yesCount >= required,
    };
  }

  function dissolveVoteSummaryText(team) {
    var summary = dissolveVoteSummary(team);
    return (
      summary.yesCount +
      " of " +
      summary.total +
      " members have voted to dissolve (" +
      summary.required +
      " needed for two-thirds)."
    );
  }

  function castDissolveVote(team, memberId) {
    if (
      !window.StarlingUserTeams ||
      !window.StarlingUserTeams.getTeamById ||
      !window.StarlingUserTeams.upsertTeam
    ) {
      return null;
    }
    var fresh = window.StarlingUserTeams.getTeamById(team.id);
    if (!fresh) return null;
    if (
      window.StarlingUserTeams.canCastInContext &&
      !window.StarlingUserTeams.canCastInContext(fresh, "dissolve", memberId)
    ) {
      return null;
    }
    var yes = getDissolveYesVotes(fresh);
    var voterIds = window.StarlingUserTeams.controlledVoterIds
      ? window.StarlingUserTeams.controlledVoterIds(fresh, "dissolve", memberId)
      : [memberId];
    voterIds.forEach(function (id) {
      if (yes.indexOf(id) === -1) yes.push(id);
    });
    var updated = Object.assign({}, fresh, { dissolveVotes: { yes: yes } });
    window.StarlingUserTeams.upsertTeam(updated);
    return updated;
  }

  function notifyTeamVaultRefundRequired(team) {
    if (
      !window.StarlingUserTeams ||
      !window.StarlingUserTeams.getTeamById ||
      !window.StarlingUserTeams.upsertTeam
    ) {
      return;
    }
    var fresh = window.StarlingUserTeams.getTeamById(team.id);
    if (!fresh) return;

    var noticeText =
      "A member requested to dissolve this team. All funds in the team vault must be fully refunded to members before dissolution can proceed.";

    var announcements = (fresh.announcements || []).slice();
    var hasNotice = announcements.some(function (item) {
      return item && item.id === "dissolve-vault-refund-notice";
    });
    if (!hasNotice) {
      announcements.unshift({
        id: "dissolve-vault-refund-notice",
        text: noticeText,
        createdAt: new Date().toISOString(),
      });
    }

    var messages = (fresh.messages || []).slice();
    messages.unshift({
      id: "msg-dissolve-vault-" + Date.now(),
      authorId: "u-self",
      from: "u-self",
      text: noticeText,
      createdAt: new Date().toISOString(),
    });

    window.StarlingUserTeams.upsertTeam(
      Object.assign({}, fresh, {
        announcements: announcements,
        messages: messages,
      })
    );
  }

  function refreshDissolveUi(card, team, dissolveVotesEl, dissolveStatusEl) {
    if (dissolveVotesEl) {
      dissolveVotesEl.textContent = dissolveVoteSummaryText(team);
    }
    if (dissolveStatusEl && dissolveStatusEl.dataset.persistent !== "true") {
      dissolveStatusEl.textContent = "";
      dissolveStatusEl.className = "team-settings-dissolve-status";
    }
  }

  function rankLabel(rankId, team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.getMemberRankLabel) {
      return window.StarlingUserTeams.getMemberRankLabel(rankId, team);
    }
    return rankId || "Voter";
  }

  function buildRankGroupsSection(team) {
    var ranks =
      window.StarlingUserTeams && window.StarlingUserTeams.getMemberRanks
        ? window.StarlingUserTeams.getMemberRanks(team)
        : [{ id: "voter", label: "Voter" }];

    var html =
      '<section class="team-settings-rank-groups" aria-labelledby="rank-groups-' +
      escapeHtml(team.id) +
      '">' +
      '<h3 class="team-settings-rank-groups-title" id="rank-groups-' +
      escapeHtml(team.id) +
      '">Rank groups</h3>' +
      '<p class="team-settings-rank-groups-hint">Rename the rank tiers used in this group.</p>' +
      '<ul class="team-settings-rank-groups-list">';

    ranks.forEach(function (rank) {
      var tierName = rankLabel(rank.id);
      html +=
        '<li class="team-settings-rank-group-row">' +
        '<label class="team-settings-rank-group-label" for="rank-label-' +
        escapeHtml(team.id) +
        "-" +
        escapeHtml(rank.id) +
        '">' +
        escapeHtml(tierName) +
        "</label>" +
        '<input type="text" class="team-settings-rank-group-input" id="rank-label-' +
        escapeHtml(team.id) +
        "-" +
        escapeHtml(rank.id) +
        '" name="rankLabel-' +
        escapeHtml(rank.id) +
        '" value="' +
        escapeHtml(rank.label) +
        '" maxlength="48" />' +
        "</li>";
    });

    html += "</ul></section>";
    return html;
  }

  function collectRankLabels(form, existing) {
    var rankLabels = Object.assign({}, (existing && existing.rankLabels) || {});
    var ranks =
      window.StarlingUserTeams && window.StarlingUserTeams.getMemberRanks
        ? window.StarlingUserTeams.getMemberRanks(existing)
        : [];

    ranks.forEach(function (rank) {
      var field = form.querySelector('[name="rankLabel-' + rank.id + '"]');
      if (!field) return;
      var value = String(field.value || "").trim();
      if (value) rankLabels[rank.id] = value;
      else delete rankLabels[rank.id];
    });

    return rankLabels;
  }

  function applyGroupNameToDocument(team) {
    var label = displayName(team);
    if (titleEl) titleEl.textContent = label + " settings";
    document.title = label + " settings — Starling";
  }

  function currentGroupType(team) {
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.normalizeGroupType
    ) {
      return window.StarlingUserTeams.normalizeGroupType(
        team && (team.groupType || team.category),
        team
      );
    }
    return String((team && (team.groupType || team.category)) || "neighborhood")
      .toLowerCase()
      .trim();
  }

  function buildGroupTypeOptionsHtml(team) {
    var selected = currentGroupType(team);
    var options =
      window.StarlingUserTeams && window.StarlingUserTeams.getGroupTypeOptions
        ? window.StarlingUserTeams.getGroupTypeOptions()
        : [
            { id: "charity", label: "Charity" },
            { id: "business", label: "Business" },
            { id: "private", label: "Private" },
            { id: "bulk", label: "Bulk buy" },
            { id: "neighborhood", label: "Neighborhood" },
            { id: "learning", label: "Learning" },
            { id: "food", label: "Food" },
          ];
    return options
      .map(function (opt) {
        return (
          '<option value="' +
          escapeHtml(opt.id) +
          '"' +
          (opt.id === selected ? " selected" : "") +
          ">" +
          escapeHtml(opt.label) +
          "</option>"
        );
      })
      .join("");
  }

  function saveSettingsFromForm(form, team, statusEl, card, options) {
    options = options || {};
    var existing =
      window.StarlingUserTeams && window.StarlingUserTeams.getTeamById
        ? window.StarlingUserTeams.getTeamById(team.id)
        : null;
    if (!existing) {
      if (statusEl && !options.quiet) {
        statusEl.textContent = "Team not found.";
        statusEl.className = "team-settings-status is-error";
      }
      return null;
    }

    var data = new FormData(form);
    var groupName = String(data.get("groupName") || "").trim();
    if (!groupName) {
      if (statusEl && !options.quiet) {
        statusEl.textContent = "Enter a group name.";
        statusEl.className = "team-settings-status is-error";
      }
      return null;
    }
    var groupType =
      window.StarlingUserTeams && window.StarlingUserTeams.normalizeGroupType
        ? window.StarlingUserTeams.normalizeGroupType(data.get("groupType"), existing)
        : String(data.get("groupType") || existing.category || "neighborhood")
            .toLowerCase()
            .trim();
    var isPublic = form.querySelector('[name="isPublic"]').checked;
    if (groupType === "private") isPublic = false;
    var updated = Object.assign({}, existing, {
      name: groupName,
      groupName: groupName,
      rankLabels: collectRankLabels(form, existing),
      mission: String(data.get("mission") || "").trim(),
      emoji: String(data.get("emoji") || "").trim() || existing.emoji,
      color: String(data.get("color") || "").trim() || existing.color,
      category: groupType,
      groupType: groupType,
      isPublic: isPublic,
      settingsUpdatedAt: new Date().toISOString(),
    });

    if (!window.StarlingUserTeams.upsertTeam(updated)) {
      if (statusEl && !options.quiet) {
        statusEl.textContent = "Could not save. Try again.";
        statusEl.className = "team-settings-status is-error";
      }
      return null;
    }

    if (statusEl && !options.quiet) {
      statusEl.textContent = "Saved.";
      statusEl.className = "team-settings-status";
    }
    var titleNode = card.querySelector(".team-settings-card-title");
    if (titleNode) titleNode.textContent = displayName(updated);
    var avatar = card.querySelector(".team-settings-card-avatar");
    if (avatar) {
      avatar.textContent = updated.emoji;
      avatar.style.background = updated.color + "22";
      avatar.style.color = updated.color;
    }
    var publicInput = form.querySelector('[name="isPublic"]');
    if (publicInput) publicInput.checked = updated.isPublic !== false;
    applyGroupNameToDocument(updated);
    return updated;
  }

  function buildCard(team) {
    var card = document.createElement("article");
    card.className = "team-settings-card";
    card.setAttribute("role", "listitem");

    var color = team.color || "#000000";
    var emoji = team.emoji || "🐦";
    var teamUrl = "team-page.html?id=" + encodeURIComponent(team.id);

    card.innerHTML =
      '<header class="team-settings-card-head">' +
      '<span class="team-settings-card-avatar" style="background:' +
      escapeHtml(color) +
      '22;color:' +
      escapeHtml(color) +
      '">' +
      escapeHtml(emoji) +
      "</span>" +
      "<div>" +
      '<h2 class="team-settings-card-title">' +
      escapeHtml(displayName(team)) +
      "</h2>" +
      '<p class="team-settings-card-role">' +
      escapeHtml(roleLabel(team.role)) +
      "</p>" +
      "</div>" +
      "</header>" +
      '<form class="team-settings-form" data-team-id="' +
      escapeHtml(team.id) +
      '">' +
      '<div class="team-settings-field">' +
      '<label for="team-group-' +
      escapeHtml(team.id) +
      '">Group name</label>' +
      '<input type="text" id="team-group-' +
      escapeHtml(team.id) +
      '" name="groupName" value="' +
      escapeHtml(displayName(team)) +
      '" required maxlength="80" />' +
      "</div>" +
      '<div class="team-settings-field">' +
      '<label for="team-group-type-' +
      escapeHtml(team.id) +
      '">Group type</label>' +
      '<select id="team-group-type-' +
      escapeHtml(team.id) +
      '" name="groupType">' +
      buildGroupTypeOptionsHtml(team) +
      "</select>" +
      "</div>" +
      '<div class="team-settings-field">' +
      '<label for="team-mission-' +
      escapeHtml(team.id) +
      '">Mission</label>' +
      '<textarea id="team-mission-' +
      escapeHtml(team.id) +
      '" name="mission" rows="3" maxlength="500">' +
      escapeHtml(team.mission || "") +
      "</textarea>" +
      "</div>" +
      '<div class="team-settings-row">' +
      '<div class="team-settings-field">' +
      '<label for="team-emoji-' +
      escapeHtml(team.id) +
      '">Icon</label>' +
      '<input type="text" id="team-emoji-' +
      escapeHtml(team.id) +
      '" name="emoji" value="' +
      escapeHtml(emoji) +
      '" maxlength="4" />' +
      "</div>" +
      '<div class="team-settings-field">' +
      '<label for="team-color-' +
      escapeHtml(team.id) +
      '">Accent color</label>' +
      '<input type="color" id="team-color-' +
      escapeHtml(team.id) +
      '" name="color" value="' +
      escapeHtml(color) +
      '" />' +
      "</div>" +
      "</div>" +
      '<div class="team-settings-check">' +
      '<input type="checkbox" id="team-public-' +
      escapeHtml(team.id) +
      '" name="isPublic"' +
      (team.isPublic !== false ? " checked" : "") +
      " />" +
      '<label for="team-public-' +
      escapeHtml(team.id) +
      '">List team as open to new members</label>' +
      "</div>" +
      buildRankGroupsSection(team) +
      '<div class="team-settings-actions">' +
      '<button type="submit" class="team-settings-save">Save changes</button>' +
      '<a class="team-settings-open" href="' +
      escapeHtml(teamUrl) +
      '">Open team page</a>' +
      '<p class="team-settings-status" role="status" aria-live="polite"></p>' +
      "</div>" +
      "</form>" +
      '<div class="team-settings-danger">' +
      '<h3 class="team-settings-danger-title">Dissolve team</h3>' +
      '<p class="team-settings-danger-note">Dissolving this team requires a <strong>two-thirds vote</strong> from members. ' +
      "All funds in the team vault must be fully refunded to members before dissolution can complete.</p>" +
      '<p class="team-settings-dissolve-votes" aria-live="polite"></p>' +
      '<button type="button" class="team-settings-dissolve">Dissolve team</button>' +
      '<p class="team-settings-dissolve-status" role="status" aria-live="polite"></p>' +
      "</div>";

    var form = card.querySelector("form");
    var statusEl = card.querySelector(".team-settings-status");
    var openLink = card.querySelector(".team-settings-open");
    var dissolveBtn = card.querySelector(".team-settings-dissolve");
    var dissolveVotesEl = card.querySelector(".team-settings-dissolve-votes");
    var dissolveStatusEl = card.querySelector(".team-settings-dissolve-status");

    refreshDissolveUi(card, team, dissolveVotesEl, dissolveStatusEl);

    var groupTypeSelect = form.querySelector('[name="groupType"]');
    var publicInput = form.querySelector('[name="isPublic"]');
    if (groupTypeSelect && publicInput) {
      groupTypeSelect.addEventListener("change", function () {
        if (groupTypeSelect.value === "private") {
          publicInput.checked = false;
        }
      });
    }

    openLink.addEventListener("click", function () {
      if (window.StarlingUserTeams) {
        window.StarlingUserTeams.setActiveTeam(team);
      }
    });

    dissolveBtn.addEventListener("click", function () {
      var label = displayName(team);
      var vaultBalance = vaultKasBalance(team);
      var summary = dissolveVoteSummary(team);
      var forceDelete = canForceDeleteTeam(team);
      var confirmMessage = forceDelete
        ? 'Delete "' +
          label +
          '"?\n\nThis will permanently remove the team. This cannot be undone.'
        : 'Dissolve "' +
          label +
          '"?\n\n' +
          "This requires a two-thirds vote from members and cannot be undone.\n\n" +
          "All funds in the team vault must be fully refunded to members before dissolution can complete." +
          (vaultBalance > 0
            ? "\n\nThe vault currently holds about " +
              formatKas(vaultBalance) +
              "."
            : "");

      if (!window.confirm(confirmMessage)) {
        return;
      }

      if (forceDelete) {
        if (
          window.StarlingUserTeams &&
          window.StarlingUserTeams.removeTeam &&
          window.StarlingUserTeams.removeTeam(team.id)
        ) {
          window.location.href = "team-settings-hub.html";
        } else {
          dissolveStatusEl.textContent = "Could not delete team.";
          dissolveStatusEl.className = "team-settings-dissolve-status is-error";
          dissolveStatusEl.dataset.persistent = "true";
        }
        return;
      }

      var current =
        window.StarlingUserTeams && window.StarlingUserTeams.getTeamById
          ? window.StarlingUserTeams.getTeamById(team.id)
          : team;
      if (!current) {
        dissolveStatusEl.textContent = "Team not found.";
        dissolveStatusEl.className = "team-settings-dissolve-status is-error";
        dissolveStatusEl.dataset.persistent = "true";
        return;
      }

      if (
        window.StarlingUserTeams &&
        window.StarlingUserTeams.canCastInContext &&
        !window.StarlingUserTeams.canCastInContext(current, "dissolve", "u-self")
      ) {
        window.alert(
          (window.StarlingUserTeams.describeDelegationBlock &&
            window.StarlingUserTeams.describeDelegationBlock(
              current,
              "dissolve",
              "u-self"
            )) ||
            "You delegated Dissolve team to another member."
        );
        return;
      }

      var updatedTeam = castDissolveVote(current, "u-self") || current;
      team = updatedTeam;
      refreshDissolveUi(card, team, dissolveVotesEl, dissolveStatusEl);
      summary = dissolveVoteSummary(team);

      if (vaultKasBalance(team) > 0) {
        notifyTeamVaultRefundRequired(team);
        dissolveStatusEl.textContent =
          "Cannot dissolve while the team vault still holds funds (" +
          formatKas(vaultKasBalance(team)) +
          "). Members have been notified to refund the vault first.";
        dissolveStatusEl.className = "team-settings-dissolve-status is-error";
        dissolveStatusEl.dataset.persistent = "true";
        return;
      }

      if (!summary.hasEnough) {
        dissolveStatusEl.textContent =
          "Your vote was recorded. Dissolution still needs " +
          (summary.required - summary.yesCount) +
          " more yes vote" +
          (summary.required - summary.yesCount === 1 ? "" : "s") +
          " to reach two-thirds (" +
          summary.required +
          " of " +
          summary.total +
          " members).";
        dissolveStatusEl.className = "team-settings-dissolve-status is-warn";
        dissolveStatusEl.dataset.persistent = "true";
        return;
      }

      if (
        window.StarlingUserTeams &&
        window.StarlingUserTeams.removeTeam &&
        window.StarlingUserTeams.removeTeam(team.id)
      ) {
        window.location.href = "team-settings-hub.html";
      } else {
        dissolveStatusEl.textContent = "Could not dissolve team.";
        dissolveStatusEl.className = "team-settings-dissolve-status is-error";
        dissolveStatusEl.dataset.persistent = "true";
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var updated = saveSettingsFromForm(form, team, statusEl, card);
      if (updated) team = updated;
    });

    var groupInput = form.querySelector('[name="groupName"]');
    var nameSaveTimer = null;
    function saveGroupNameSoon() {
      window.clearTimeout(nameSaveTimer);
      nameSaveTimer = window.setTimeout(function () {
        var updated = saveSettingsFromForm(form, team, statusEl, card, { quiet: true });
        if (updated) team = updated;
      }, 400);
    }
    if (groupInput) {
      groupInput.addEventListener("input", saveGroupNameSoon);
      groupInput.addEventListener("change", function () {
        window.clearTimeout(nameSaveTimer);
        var updated = saveSettingsFromForm(form, team, statusEl, card);
        if (updated) team = updated;
      });
    }

    return card;
  }

  function render() {
    if (!requireSignIn()) return;

    var teamId = getTeamIdFromQuery();
    if (!teamId) {
      window.location.replace("team-settings-hub.html");
      return;
    }

    var team =
      window.StarlingUserTeams && window.StarlingUserTeams.getTeamById
        ? window.StarlingUserTeams.getTeamById(teamId)
        : null;

    if (!listEl || !emptyEl) return;

    listEl.innerHTML = "";

    if (!team) {
      if (notFoundEl) notFoundEl.hidden = false;
      if (emptyEl) emptyEl.hidden = true;
      if (titleEl) titleEl.textContent = "Team settings";
      if (introEl) introEl.hidden = true;
      return;
    }

    if (notFoundEl) notFoundEl.hidden = true;
    if (emptyEl) emptyEl.hidden = true;
    if (introEl) introEl.hidden = false;

    var label = displayName(team);
    if (titleEl) titleEl.textContent = label + " settings";
    document.title = label + " settings — Starling";

    listEl.appendChild(buildCard(team));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
