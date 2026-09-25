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

  function iconInnerHtml(team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.teamIconInnerHtml) {
      return window.StarlingUserTeams.teamIconInnerHtml(team);
    }
    return escapeHtml((team && team.emoji) || "🐦");
  }

  function iconClassNames(base, team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.teamIconClassNames) {
      return window.StarlingUserTeams.teamIconClassNames(base, team);
    }
    return base;
  }

  function paintTeamIcon(el, team) {
    if (!el) return;
    if (window.StarlingUserTeams && window.StarlingUserTeams.applyTeamIcon) {
      window.StarlingUserTeams.applyTeamIcon(el, team);
      return;
    }
    el.textContent = (team && team.emoji) || "🐦";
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
      dissolveVotesEl.textContent = "";
      dissolveVotesEl.hidden = true;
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

  function joinRulesFromTeam(team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.getJoinRules) {
      return window.StarlingUserTeams.getJoinRules(team);
    }
    return {
      requireEmployment: false,
      employmentArea: "",
      requireQualifications: false,
      qualificationsNote: "",
      requireCriminalRecord: false,
      acceptVoteFraction: "1/3",
    };
  }

  function collectJoinRules(form, existing) {
    var current = joinRulesFromTeam(existing);
    var employmentBox = form.querySelector('[name="requireEmployment"]');
    var qualsBox = form.querySelector('[name="requireQualifications"]');
    var recordBox = form.querySelector('[name="requireCriminalRecord"]');
    var fractionField = form.querySelector('[name="acceptVoteFraction"]');
    current.requireEmployment = !!(employmentBox && employmentBox.checked);
    current.employmentArea = String(
      (form.querySelector('[name="employmentArea"]') || {}).value || ""
    ).trim();
    current.requireQualifications = !!(qualsBox && qualsBox.checked);
    current.qualificationsNote = String(
      (form.querySelector('[name="qualificationsNote"]') || {}).value || ""
    ).trim();
    current.requireCriminalRecord = !!(recordBox && recordBox.checked);
    if (fractionField) current.acceptVoteFraction = String(fractionField.value || "1/3");
    if (window.StarlingUserTeams && window.StarlingUserTeams.normalizeJoinRules) {
      return window.StarlingUserTeams.normalizeJoinRules(current);
    }
    return current;
  }

  function buildJoinRulesSection(team) {
    var rules = joinRulesFromTeam(team);
    var id = escapeHtml(team.id);
    var fraction = rules.acceptVoteFraction || "1/3";
    return (
      '<section class="team-settings-join-rules" aria-labelledby="join-rules-' +
      id +
      '">' +
      '<h3 class="team-settings-join-rules-title" id="join-rules-' +
      id +
      '">Join applications</h3>' +
      '<p class="team-settings-join-rules-hint">Members stay anonymous. Employment, qualifications, and criminal-record checks are confirmed by a third-party verifier — the team only sees that a check passed, never who the applicant is. Choose how many current members must vote to accept someone.</p>' +
      '<div class="team-settings-check">' +
      '<input type="checkbox" id="join-emp-' +
      id +
      '" name="requireEmployment"' +
      (rules.requireEmployment ? " checked" : "") +
      " />" +
      '<label for="join-emp-' +
      id +
      '">Require proof of employment in a specific area</label>' +
      "</div>" +
      '<div class="team-settings-field team-settings-join-extra" data-for="requireEmployment"' +
      (rules.requireEmployment ? "" : " hidden") +
      ">" +
      '<label for="join-emp-area-' +
      id +
      '">Employment area to verify</label>' +
      '<input type="text" id="join-emp-area-' +
      id +
      '" name="employmentArea" value="' +
      escapeHtml(rules.employmentArea || "") +
      '" maxlength="120" placeholder="e.g. licensed food handling in this city" />' +
      "</div>" +
      '<div class="team-settings-check">' +
      '<input type="checkbox" id="join-qual-' +
      id +
      '" name="requireQualifications"' +
      (rules.requireQualifications ? " checked" : "") +
      " />" +
      '<label for="join-qual-' +
      id +
      '">Require relevant qualifications to be verified</label>' +
      "</div>" +
      '<div class="team-settings-field team-settings-join-extra" data-for="requireQualifications"' +
      (rules.requireQualifications ? "" : " hidden") +
      ">" +
      '<label for="join-qual-note-' +
      id +
      '">Qualifications to verify</label>' +
      '<input type="text" id="join-qual-note-' +
      id +
      '" name="qualificationsNote" value="' +
      escapeHtml(rules.qualificationsNote || "") +
      '" maxlength="160" placeholder="e.g. trade license, first-aid certificate" />' +
      "</div>" +
      '<div class="team-settings-check">' +
      '<input type="checkbox" id="join-record-' +
      id +
      '" name="requireCriminalRecord"' +
      (rules.requireCriminalRecord ? " checked" : "") +
      " />" +
      '<label for="join-record-' +
      id +
      '">Require a clean criminal record verified by a third party</label>' +
      "</div>" +
      '<div class="team-settings-field">' +
      '<label for="join-vote-' +
      id +
      '">Member votes needed to accept an applicant</label>' +
      '<select id="join-vote-' +
      id +
      '" name="acceptVoteFraction">' +
      '<option value="1/3"' +
      (fraction === "1/3" ? " selected" : "") +
      ">One third of members</option>" +
      '<option value="1/4"' +
      (fraction === "1/4" ? " selected" : "") +
      ">One quarter of members</option>" +
      '<option value="1/5"' +
      (fraction === "1/5" ? " selected" : "") +
      ">One fifth of members</option>" +
      "</select>" +
      "</div>" +
      '<div class="team-settings-join-apps" data-team-id="' +
      id +
      '"></div>' +
      "</section>"
    );
  }

  function adsApi() {
    return window.StarlingTeamAds || null;
  }

  function collectAssociatedBusinessIds(form) {
    var boxes = form.querySelectorAll('input[name="associatedBusiness"]:checked');
    var ids = [];
    boxes.forEach(function (box) {
      if (box.value) ids.push(box.value);
    });
    return ids;
  }

  function buildFrequencyOptionsHtml(selected) {
    var api = adsApi();
    var options = (api && api.FREQUENCY_OPTIONS) || [3, 5, 8, 10, 15];
    var current = Number(selected) || 5;
    return options
      .map(function (n) {
        return (
          '<option value="' +
          n +
          '"' +
          (n === current ? " selected" : "") +
          ">" +
          n +
          " messages</option>"
        );
      })
      .join("");
  }

  function buildAssociatedBusinessesHtml(team) {
    var api = adsApi();
    var advertisers = api && api.pickerAdvertisers ? api.pickerAdvertisers() : [];
    var selected =
      api && api.resolvePolicy ? api.resolvePolicy(team).associatedBusinessIds : [];
    if (!advertisers.length) {
      return '<p class="team-settings-ads-empty">No nearby businesses are listed yet.</p>';
    }
    return (
      '<ul class="team-settings-ads-biz-list">' +
      advertisers
        .map(function (biz) {
          var checked = selected.indexOf(biz.id) !== -1;
          var kind =
            api && api.advertiserKindLabel
              ? api.advertiserKindLabel(biz)
              : biz.sellerKind === "individual"
                ? "Individual"
                : "Business";
          return (
            '<li class="team-settings-ads-biz">' +
            '<label class="team-settings-ads-biz-label">' +
            '<input type="checkbox" name="associatedBusiness" value="' +
            escapeHtml(biz.id) +
            '"' +
            (checked ? " checked" : "") +
            " />" +
            "<span>" +
            '<span class="team-settings-ads-biz-name">' +
            escapeHtml(biz.name) +
            "</span>" +
            '<span class="team-settings-ads-biz-meta">' +
            escapeHtml(kind) +
            (biz.distanceKm != null ? " · " + biz.distanceKm + " km" : "") +
            "</span>" +
            "</span>" +
            "</label>" +
            "</li>"
          );
        })
        .join("") +
      "</ul>"
    );
  }

  function buildFeedAdsSection(team) {
    var api = adsApi();
    var id = escapeHtml(team.id);
    var resolved = api && api.resolvePolicy ? api.resolvePolicy(team) : null;
    var allowed = !!(resolved && resolved.allowed);
    var myVote = resolved && resolved.myAllowVote;
    var frequency = resolved ? resolved.messagesPerAd : 5;
    var price = resolved ? resolved.priceKas : 250;
    var myFrequency = (resolved && resolved.myFrequency) || frequency;
    var myPrice = (resolved && resolved.myPrice) || price;
    var summary =
      api && api.allowSummary
        ? api.allowSummary(team)
        : "Members vote to allow or block ads in the team feed.";
    var priceLabel =
      api && api.formatKas ? api.formatKas(price) : price + " KAS";

    return (
      '<section class="team-settings-ads" aria-labelledby="feed-ads-' +
      id +
      '">' +
      '<h3 class="team-settings-ads-title" id="feed-ads-' +
      id +
      '">Team feed ads</h3>' +
      '<p class="team-settings-ads-hint">Businesses and individuals associated with this team, plus those inside the current search range of your chosen businesses, can run ads in the team feed. Ads can promote sales, deals, promo codes, and new products. Payment goes to the team vault.</p>' +
      '<p class="team-settings-ads-votes" aria-live="polite">' +
      escapeHtml(summary) +
      "</p>" +
      '<div class="team-settings-ads-vote-row">' +
      '<button type="button" class="team-settings-ads-vote" data-ad-vote="yes"' +
      (myVote === "yes" ? " aria-pressed=\"true\"" : ' aria-pressed="false"') +
      ">Allow ads</button>" +
      '<button type="button" class="team-settings-ads-vote" data-ad-vote="no"' +
      (myVote === "no" ? " aria-pressed=\"true\"" : ' aria-pressed="false"') +
      ">Block ads</button>" +
      "</div>" +
      '<div class="team-settings-field">' +
      '<label for="ad-frequency-' +
      id +
      '">Team messages shown before each ad</label>' +
      '<select id="ad-frequency-' +
      id +
      '" name="adFrequency">' +
      buildFrequencyOptionsHtml(myFrequency) +
      "</select>" +
      '<p class="team-settings-ads-resolved">Current spacing: every ' +
      escapeHtml(String(frequency)) +
      " messages (median of member votes).</p>" +
      "</div>" +
      '<div class="team-settings-field">' +
      '<label for="ad-price-' +
      id +
      '">Price to charge advertisers (KAS)</label>' +
      '<input type="number" id="ad-price-' +
      id +
      '" name="adPrice" min="25" max="25000" step="25" value="' +
      escapeHtml(String(myPrice)) +
      '" />' +
      '<p class="team-settings-ads-resolved">Team rate: ' +
      escapeHtml(priceLabel) +
      " per ad, paid into the team vault.</p>" +
      "</div>" +
      '<div class="team-settings-ads-associated">' +
      "<p class=\"team-settings-ads-associated-title\">Associated businesses &amp; individuals</p>" +
      '<p class="team-settings-ads-hint">Choose who this team is associated with. They can always advertise. Anyone in search range of those choices can advertise too.</p>' +
      buildAssociatedBusinessesHtml(team) +
      "</div>" +
      (allowed
        ? '<p class="team-settings-ads-status">Ads are currently allowed in this team feed.</p>'
        : '<p class="team-settings-ads-status">Ads are currently blocked.</p>') +
      "</section>"
    );
  }

  function refreshFeedAdsUi(card, team) {
    var root = card.querySelector(".team-settings-ads");
    var api = adsApi();
    if (!root || !api || !api.resolvePolicy) return;
    var resolved = api.resolvePolicy(team);
    var summaryEl = root.querySelector(".team-settings-ads-votes");
    if (summaryEl) summaryEl.textContent = api.allowSummary(team);
    root.querySelectorAll(".team-settings-ads-vote").forEach(function (btn) {
      var choice = btn.getAttribute("data-ad-vote");
      btn.setAttribute(
        "aria-pressed",
        resolved.myAllowVote === choice ? "true" : "false"
      );
    });
    var notes = root.querySelectorAll(".team-settings-ads-resolved");
    if (notes[0]) {
      notes[0].textContent =
        "Current spacing: every " +
        resolved.messagesPerAd +
        " messages (median of member votes).";
    }
    if (notes[1]) {
      notes[1].textContent =
        "Team rate: " +
        api.formatKas(resolved.priceKas) +
        " per ad, paid into the team vault.";
    }
    var statusEl = root.querySelector(".team-settings-ads-status");
    if (statusEl) {
      statusEl.textContent = resolved.allowed
        ? "Ads are currently allowed in this team feed."
        : "Ads are currently blocked.";
    }
  }

  function applicationVerificationsHtml(app) {
    var v = (app && app.verifications) || {};
    var bits = [];
    if (v.employment && v.employment.required) {
      bits.push(
        v.employment.status === "verified"
          ? "Employment verified"
          : "Employment pending"
      );
    }
    if (v.qualifications && v.qualifications.required) {
      bits.push(
        v.qualifications.status === "verified"
          ? "Qualifications verified"
          : "Qualifications pending"
      );
    }
    if (v.criminalRecord && v.criminalRecord.required) {
      bits.push(
        v.criminalRecord.status === "verified"
          ? "Criminal record verified"
          : "Criminal record pending"
      );
    }
    if (!bits.length) return "No third-party checks required.";
    return bits.join(" · ");
  }

  function renderJoinApplications(card, team) {
    var mount = card.querySelector(".team-settings-join-apps");
    if (!mount || !window.StarlingUserTeams) return;
    var apps = window.StarlingUserTeams.getPendingJoinApplications
      ? window.StarlingUserTeams.getPendingJoinApplications(team)
      : [];
    var rules = joinRulesFromTeam(team);
    var needed = window.StarlingUserTeams.joinAcceptVotesNeeded
      ? window.StarlingUserTeams.joinAcceptVotesNeeded(team, rules)
      : 1;
    var fractionLabel = window.StarlingUserTeams.joinVoteFractionLabel
      ? window.StarlingUserTeams.joinVoteFractionLabel(rules.acceptVoteFraction)
      : "one third";
    if (!apps.length) {
      mount.innerHTML =
        '<p class="team-settings-join-apps-empty">No pending join requests. Applicants remain anonymous; ' +
        escapeHtml(fractionLabel) +
        " of members (" +
        needed +
        " vote" +
        (needed === 1 ? "" : "s") +
        ") must accept a request.</p>";
      return;
    }
    mount.innerHTML =
      '<h4 class="team-settings-join-apps-heading">Pending requests</h4>' +
      '<ul class="team-settings-join-apps-list">' +
      apps
        .map(function (app) {
          var yes = (app.votesYes || []).length;
          var voted =
            (app.votesYes || []).indexOf(
              window.StarlingUserTeams.CURRENT_USER_ID || "u-self"
            ) !== -1;
          return (
            '<li class="team-settings-join-app" data-app-id="' +
            escapeHtml(app.id) +
            '">' +
            '<p class="team-settings-join-app-who">' +
            escapeHtml(app.publicLabel || "Applicant") +
            "</p>" +
            '<p class="team-settings-join-app-meta">' +
            escapeHtml(applicationVerificationsHtml(app)) +
            "</p>" +
            (app.statement
              ? '<p class="team-settings-join-app-statement">' +
                escapeHtml(app.statement) +
                "</p>"
              : "") +
            '<p class="team-settings-join-app-votes">' +
            yes +
            " of " +
            needed +
            " member votes to accept (" +
            escapeHtml(fractionLabel) +
            ").</p>" +
            '<button type="button" class="team-settings-join-app-vote"' +
            (voted ? " disabled" : "") +
            ">" +
            (voted ? "Voted to accept" : "Vote to accept") +
            "</button>" +
            "</li>"
          );
        })
        .join("") +
      "</ul>";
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
            { id: "dao", label: "DAO" },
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
    var iconImageField = form.querySelector('[name="iconImage"]');
    var iconImage = iconImageField
      ? String(iconImageField.value || "").trim()
      : String(data.get("iconImage") || "").trim();
    var updated = Object.assign({}, existing, {
      name: groupName,
      groupName: groupName,
      rankLabels: collectRankLabels(form, existing),
      mission: String(data.get("mission") || "").trim(),
      emoji: String(data.get("emoji") || "").trim() || existing.emoji,
      iconImage: iconImage,
      color: String(data.get("color") || "").trim() || existing.color,
      category: groupType,
      groupType: groupType,
      isPublic: isPublic,
      joinRules: collectJoinRules(form, existing),
      settingsUpdatedAt: new Date().toISOString(),
    });
    if (window.StarlingTeamAds && window.StarlingTeamAds.normalizePolicy) {
      var adPolicy = window.StarlingTeamAds.normalizePolicy(existing);
      adPolicy.associatedBusinessIds = collectAssociatedBusinessIds(form);
      updated.adPolicy = adPolicy;
    }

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
      paintTeamIcon(avatar, updated);
      avatar.style.background = updated.color + "22";
      avatar.style.color = updated.color;
    }
    var preview = form.querySelector(".team-settings-icon-preview");
    if (preview) {
      paintTeamIcon(preview, updated);
      preview.style.background = updated.color + "22";
      preview.style.color = updated.color;
    }
    var clearBtn = form.querySelector(".team-settings-icon-clear");
    if (clearBtn) clearBtn.hidden = !updated.iconImage;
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
    var iconImage = team.iconImage || "";
    var teamUrl = "team-page.html?id=" + encodeURIComponent(team.id);
    var avatarStyle =
      "background:" + escapeHtml(color) + "22;color:" + escapeHtml(color);

    card.innerHTML =
      '<header class="team-settings-card-head">' +
      '<span class="' +
      escapeHtml(iconClassNames("team-settings-card-avatar", team)) +
      '" style="' +
      avatarStyle +
      '">' +
      iconInnerHtml(team) +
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
      '<label id="team-icon-label-' +
      escapeHtml(team.id) +
      '" for="team-emoji-' +
      escapeHtml(team.id) +
      '">Icon</label>' +
      '<div class="team-settings-icon-picker" role="group" aria-labelledby="team-icon-label-' +
      escapeHtml(team.id) +
      '">' +
      '<button type="button" class="team-settings-icon-preview ' +
      escapeHtml(iconClassNames("", team).trim()) +
      '" style="' +
      avatarStyle +
      '" aria-label="Upload team icon photo">' +
      iconInnerHtml(team) +
      "</button>" +
      '<div class="team-settings-icon-controls">' +
      '<input type="hidden" name="iconImage" value="' +
      escapeHtml(iconImage) +
      '" />' +
      '<input type="text" id="team-emoji-' +
      escapeHtml(team.id) +
      '" name="emoji" value="' +
      escapeHtml(emoji) +
      '" maxlength="8" aria-label="Emoji icon" />' +
      '<div class="team-settings-icon-file-row">' +
      '<button type="button" class="team-settings-icon-upload">Upload photo</button>' +
      '<button type="button" class="team-settings-icon-clear"' +
      (iconImage ? "" : " hidden") +
      ">Remove photo</button>" +
      '<input type="file" class="team-settings-icon-file" accept="image/png,image/jpeg,image/webp,image/gif" hidden />' +
      "</div>" +
      "</div>" +
      "</div>" +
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
      buildJoinRulesSection(team) +
      buildFeedAdsSection(team) +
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
      '<p class="team-settings-danger-note">Dissolving this team deletes it. Members will be notified and refunded from the team vault.</p>' +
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
    renderJoinApplications(card, team);

    card.addEventListener("click", function (event) {
      var adVoteBtn = event.target.closest(".team-settings-ads-vote");
      if (adVoteBtn && window.StarlingTeamAds && window.StarlingTeamAds.voteAllow) {
        var choice = adVoteBtn.getAttribute("data-ad-vote");
        if (choice === "yes" || choice === "no") {
          var latestForAds =
            window.StarlingUserTeams.getTeamById &&
            window.StarlingUserTeams.getTeamById(team.id);
          team = window.StarlingTeamAds.voteAllow(latestForAds || team, choice) || team;
          refreshFeedAdsUi(card, team);
        }
        return;
      }
      var voteBtn = event.target.closest(".team-settings-join-app-vote");
      if (!voteBtn || voteBtn.disabled) return;
      var item = voteBtn.closest(".team-settings-join-app");
      var appId = item && item.getAttribute("data-app-id");
      if (!appId || !window.StarlingUserTeams || !window.StarlingUserTeams.voteOnJoinApplication) {
        return;
      }
      var latest =
        window.StarlingUserTeams.getTeamById &&
        window.StarlingUserTeams.getTeamById(team.id);
      window.StarlingUserTeams.voteOnJoinApplication(latest || team, appId);
      team =
        (window.StarlingUserTeams.getTeamById &&
          window.StarlingUserTeams.getTeamById(team.id)) ||
        team;
      renderJoinApplications(card, team);
    });

    var joinRulesRoot = card.querySelector(".team-settings-join-rules");
    if (joinRulesRoot) {
      joinRulesRoot.addEventListener("change", function (event) {
        var box = event.target;
        if (!box || box.type !== "checkbox" || !box.name) return;
        var extra = joinRulesRoot.querySelector(
          '.team-settings-join-extra[data-for="' + box.name + '"]'
        );
        if (extra) extra.hidden = !box.checked;
      });
    }

    card.addEventListener("change", function (event) {
      var target = event.target;
      if (!target || !window.StarlingTeamAds) return;
      var latest =
        window.StarlingUserTeams.getTeamById &&
        window.StarlingUserTeams.getTeamById(team.id);
      var current = latest || team;
      if (target.name === "adFrequency") {
        team = window.StarlingTeamAds.voteFrequency(current, target.value) || current;
        refreshFeedAdsUi(card, team);
        return;
      }
      if (target.name === "adPrice") {
        team = window.StarlingTeamAds.votePrice(current, target.value) || current;
        refreshFeedAdsUi(card, team);
        return;
      }
      if (target.name === "associatedBusiness") {
        team =
          window.StarlingTeamAds.setAssociatedBusinesses(
            current,
            collectAssociatedBusinessIds(form)
          ) || current;
      }
    });

    var groupTypeSelect = form.querySelector('[name="groupType"]');
    var publicInput = form.querySelector('[name="isPublic"]');
    if (groupTypeSelect && publicInput) {
      groupTypeSelect.addEventListener("change", function () {
        if (groupTypeSelect.value === "private") {
          publicInput.checked = false;
        }
      });
    }

    var iconFile = form.querySelector(".team-settings-icon-file");
    var iconImageInput = form.querySelector('[name="iconImage"]');
    var iconUploadBtn = form.querySelector(".team-settings-icon-upload");
    var iconClearBtn = form.querySelector(".team-settings-icon-clear");
    var iconPreview = form.querySelector(".team-settings-icon-preview");
    var emojiInput = form.querySelector('[name="emoji"]');

    function openIconPicker() {
      if (iconFile) iconFile.click();
    }

    function applyIconChoice(nextImage, quiet) {
      if (iconImageInput) iconImageInput.value = nextImage || "";
      if (iconClearBtn) iconClearBtn.hidden = !nextImage;
      var updated = saveSettingsFromForm(form, team, statusEl, card, {
        quiet: !!quiet,
      });
      if (updated) team = updated;
    }

    if (iconUploadBtn) {
      iconUploadBtn.addEventListener("click", openIconPicker);
    }
    if (iconPreview) {
      iconPreview.addEventListener("click", openIconPicker);
    }
    if (iconFile) {
      iconFile.addEventListener("change", function () {
        var file = iconFile.files && iconFile.files[0];
        iconFile.value = "";
        if (!file) return;
        if (
          !window.StarlingUserTeams ||
          !window.StarlingUserTeams.readTeamIconFile
        ) {
          if (statusEl) {
            statusEl.textContent = "Could not upload photo.";
            statusEl.className = "team-settings-status is-error";
          }
          return;
        }
        window.StarlingUserTeams.readTeamIconFile(file, function (dataUrl, error) {
          if (error || !dataUrl) {
            if (statusEl) {
              statusEl.textContent = error || "Could not upload photo.";
              statusEl.className = "team-settings-status is-error";
            }
            return;
          }
          applyIconChoice(dataUrl, false);
        });
      });
    }
    if (iconClearBtn) {
      iconClearBtn.addEventListener("click", function () {
        applyIconChoice("", false);
      });
    }
    if (emojiInput) {
      emojiInput.addEventListener("input", function () {
        if (iconImageInput && iconImageInput.value) return;
        paintTeamIcon(iconPreview, {
          emoji: emojiInput.value,
          iconImage: "",
          color: team.color,
        });
        var avatar = card.querySelector(".team-settings-card-avatar");
        paintTeamIcon(avatar, {
          emoji: emojiInput.value,
          iconImage: "",
          color: team.color,
        });
      });
    }

    openLink.addEventListener("click", function () {
      if (window.StarlingUserTeams) {
        window.StarlingUserTeams.setActiveTeam(team);
      }
    });

    dissolveBtn.addEventListener("click", function () {
      var label = displayName(team);
      var confirmMessage =
        'Dissolve "' +
        label +
        '"?\n\nThis will delete the team. Members will be notified and refunded from the team vault. This cannot be undone.';

      if (!window.confirm(confirmMessage)) {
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
        !canForceDeleteTeam(current) &&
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

      if (
        window.StarlingTeamVaults &&
        typeof window.StarlingTeamVaults.refundVault === "function"
      ) {
        window.StarlingTeamVaults.refundVault(current);
      } else if (
        window.StarlingTeamVaults &&
        typeof window.StarlingTeamVaults.setVault === "function"
      ) {
        window.StarlingTeamVaults.setVault(current, {
          kas: 0,
          medallions: 0,
          deposits: [],
        });
      }

      if (
        !window.StarlingUserTeams ||
        !window.StarlingUserTeams.removeTeam ||
        !window.StarlingUserTeams.removeTeam(current.id)
      ) {
        dissolveStatusEl.textContent = "Could not dissolve team.";
        dissolveStatusEl.className = "team-settings-dissolve-status is-error";
        dissolveStatusEl.dataset.persistent = "true";
        return;
      }

      var flash =
        "Members have been notified and refunded from the team vault.";
      try {
        sessionStorage.setItem(
          "starling-dissolve-flash",
          JSON.stringify({
            name: label,
            text: flash,
          })
        );
      } catch (e) {
        /* ignore */
      }
      window.location.href = "team-settings-hub.html";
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
