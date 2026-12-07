(function loadShippedWhiteboardLayouts() {
  if (typeof document === "undefined" || typeof document.write !== "function") return;
  if (!window.StarlingWhiteboardLayoutMap) {
    document.write('<script src="whiteboard-layout-map.js?v=keep-delete"><\/script>');
  }
  if (!window.StarlingShippedLayouts) {
    document.write('<script src="whiteboard-layouts.js"><\/script>');
  }
})();

(function () {
  var STORAGE_KEY = "starling-user-teams";
  var ACTIVE_KEY = "starling-active-team";
  var TEAMS_ORDER_KEY = "starling-user-teams-order";
  var DISMISSED_DEMO_KEY = "starling-dismissed-demo-teams";
  var REMOVED_TEAMS_KEY = "starling-removed-team-ids";
  var NOTIFICATIONS_READ_KEY = "starling-notifications-read";
  /** Last time the user caught up on feed posts and team chat (not announcements). */
  var ANNOUNCEMENTS_READ_KEY = "starling-team-announcements-read";
  var CURRENT_USER_ID = "u-self";

  var CATEGORY_EMOJI = {
    charity: "❤️",
    business: "💼",
    private: "🔒",
    bulk: "📦",
    neighborhood: "🏘️",
    learning: "📚",
    food: "🥕",
    dao: "⬡",
    default: "🐦",
  };

  var CATEGORY_LABELS = {
    charity: "Charity",
    business: "Business",
    private: "Private",
    bulk: "Bulk buy",
    neighborhood: "Neighborhood",
    learning: "Learning",
    food: "Food",
    dao: "DAO",
    public: "Public",
    default: "Team",
  };

  var MEMBER_RANKS = [
    { id: "voter", label: "Voter" },
    { id: "representative", label: "Representative" },
    { id: "community-representative", label: "Community Representative" },
    { id: "senior-representative", label: "Senior representative" },
    { id: "president", label: "President" },
  ];

  var DEFAULT_MEMBER_RANK = "voter";
  var DEFAULT_CREDIBILITY = { tier: "green", stars: 3 };
  var DEFAULT_USER_CREDIBILITY = { tier: "blue", stars: 4 };

  var DEMO_CHAT_MEMBERS = [
    {
      id: "u-demo-marcus",
      name: "Marcus",
      emoji: "🗽",
      role: "member",
      rank: "representative",
      color: "#2563eb",
      credibility: { tier: "green", stars: 5 },
    },
    {
      id: "u-demo-elena",
      name: "Elena",
      emoji: "📢",
      role: "member",
      rank: "community-representative",
      color: "#db2777",
      credibility: { tier: "green", stars: 7 },
    },
    {
      id: "u-demo-jordan",
      name: "Jordan",
      emoji: "🛡️",
      role: "member",
      rank: "voter",
      color: "#059669",
      credibility: { tier: "blue", stars: 2 },
    },
    {
      id: "u-demo-priya",
      name: "Priya",
      emoji: "🌐",
      role: "member",
      rank: "voter",
      color: "#0891b2",
      credibility: { tier: "purple", stars: 4 },
    },
    {
      id: "u-demo-cole",
      name: "Cole",
      emoji: "⚡",
      role: "member",
      rank: "senior-representative",
      color: "#d97706",
      credibility: { tier: "yellow", stars: 5 },
    },
    {
      id: "u-demo-sam",
      name: "Sam",
      emoji: "🦅",
      role: "member",
      rank: "voter",
      color: "#dc2626",
      credibility: { tier: "yellow", stars: 7 },
    },
  ];

  var DEMO_MEMBER_PRESETS = {};
  DEMO_CHAT_MEMBERS.forEach(function (member) {
    if (member.id && member.credibility) {
      DEMO_MEMBER_PRESETS[member.id] = member.credibility;
    }
  });

  function normalizeMemberCredibility(cred) {
    if (window.StarlingCredibility && window.StarlingCredibility.normalize) {
      return window.StarlingCredibility.normalize(cred);
    }
    if (!cred || typeof cred !== "object") {
      return { tier: DEFAULT_CREDIBILITY.tier, stars: DEFAULT_CREDIBILITY.stars };
    }
    var stars = parseInt(cred.stars, 10);
    if (isNaN(stars)) stars = DEFAULT_CREDIBILITY.stars;
    return {
      tier: cred.tier || DEFAULT_CREDIBILITY.tier,
      stars: Math.max(0, Math.min(7, stars)),
    };
  }

  function demoCredibilityForId(memberId) {
    if (!memberId || !DEMO_MEMBER_PRESETS[memberId]) return null;
    return normalizeMemberCredibility(DEMO_MEMBER_PRESETS[memberId]);
  }

  function credibilityForMember(member) {
    if (member && member.id === CURRENT_USER_ID) {
      if (window.StarlingSession && window.StarlingSession.getUser) {
        var user = window.StarlingSession.getUser();
        if (user && user.credibility) {
          return normalizeMemberCredibility(user.credibility);
        }
      }
      return normalizeMemberCredibility(DEFAULT_USER_CREDIBILITY);
    }
    var demoCred = member && member.id ? demoCredibilityForId(member.id) : null;
    if (demoCred) return demoCred;
    return normalizeMemberCredibility(member && member.credibility);
  }

  function syncTeamsCredibility(teams) {
    var changed = false;
    var next = teams.map(function (team) {
      if (!team.members || !team.members.length) return team;
      var membersChanged = false;
      var members = team.members.map(function (member) {
        if (!member || member.id === CURRENT_USER_ID) return member;
        var demoCred = demoCredibilityForId(member.id);
        if (!demoCred) return member;
        if (
          !member.credibility ||
          member.credibility.tier !== demoCred.tier ||
          member.credibility.stars !== demoCred.stars
        ) {
          membersChanged = true;
          return Object.assign({}, member, { credibility: demoCred });
        }
        return member;
      });
      if (membersChanged) {
        changed = true;
        return Object.assign({}, team, { members: members });
      }
      return team;
    });
    if (changed) writeAccountTeams(next);
    return next;
  }

  function getDemoChatMembers() {
    return DEMO_CHAT_MEMBERS.map(function (member) {
      return Object.assign({}, member, {
        credibility: demoCredibilityForId(member.id) || member.credibility,
      });
    });
  }

  function withMemberCredibility(member, team) {
    var next = withMemberRank(member, team);
    next.credibility = credibilityForMember(next);
    return next;
  }

  function hashString(str) {
    var h = 0;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function getGroupTypeLabel(team) {
    if (!team) return CATEGORY_LABELS.default;
    var key = String(team.groupType || team.category || "").toLowerCase();
    if (CATEGORY_LABELS[key] && key !== "default") return CATEGORY_LABELS[key];
    if (team.isPublic === false) return CATEGORY_LABELS.private;
    if (team.isPublic === true) return CATEGORY_LABELS.public;
    return CATEGORY_LABELS.default;
  }

  function getMyPointsInTeam(team) {
    if (!team) return 0;
    if (typeof team.myPoints === "number" && !isNaN(team.myPoints)) {
      return Math.max(0, Math.round(team.myPoints));
    }
    var self = null;
    (team.members || []).forEach(function (member) {
      if (member && member.id === CURRENT_USER_ID) self = member;
    });
    if (self && typeof self.points === "number" && !isNaN(self.points)) {
      return Math.max(0, Math.round(self.points));
    }
    return 40 + (hashString(team.id || team.name || "team") % 460);
  }

  function displayGroupName(team, fallback) {
    if (!team) return fallback || "Team";
    var group = (team.groupName || "").trim();
    if (group) return group;
    var name = (team.name || "").trim();
    if (name) return name;
    return fallback || "Team";
  }

  var SETTINGS_IDENTITY_FIELDS = [
    "name",
    "groupName",
    "mission",
    "emoji",
    "iconImage",
    "color",
    "category",
    "groupType",
    "isPublic",
    "rankLabels",
    "joinRules",
  ];

  var JOIN_APPLICATIONS_KEY = "starling-join-applications";
  var JOIN_VOTE_FRACTIONS = ["1/3", "1/4", "1/5"];

  function parseJoinVoteFraction(value) {
    var key = String(value || "1/3");
    if (key === "1/4" || key === "1/5") return key;
    return "1/3";
  }

  function joinVoteFractionNumber(value) {
    var key = parseJoinVoteFraction(value);
    if (key === "1/4") return 1 / 4;
    if (key === "1/5") return 1 / 5;
    return 1 / 3;
  }

  function defaultJoinRules() {
    return {
      requireEmployment: false,
      employmentArea: "",
      requireQualifications: false,
      qualificationsNote: "",
      requireCriminalRecord: false,
      acceptVoteFraction: "1/3",
    };
  }

  function normalizeJoinRules(raw) {
    var src = raw || {};
    var rules = defaultJoinRules();
    rules.requireEmployment = !!src.requireEmployment;
    rules.employmentArea = String(src.employmentArea || "").trim();
    rules.requireQualifications = !!src.requireQualifications;
    rules.qualificationsNote = String(src.qualificationsNote || "").trim();
    rules.requireCriminalRecord = !!src.requireCriminalRecord;
    rules.acceptVoteFraction = parseJoinVoteFraction(src.acceptVoteFraction);
    return rules;
  }

  function getJoinRules(team) {
    return normalizeJoinRules(team && team.joinRules);
  }

  function joinIdentityKey(team) {
    if (!team) return "";
    if (team.teamKey) return String(team.teamKey);
    var num =
      team.teamNumber != null && team.teamNumber !== ""
        ? String(team.teamNumber)
        : "";
    var name = slugify(team.name || team.groupName || team.teamName || "");
    if (num && name) return num + ":" + name;
    if (num) return num;
    if (team.id) return String(team.id);
    return name;
  }

  function joinApplicantPublicLabel(applicantId) {
    var seed = hashString(String(applicantId || "applicant") + "::anon");
    var code = (seed % 0xffff).toString(16).toUpperCase();
    while (code.length < 4) code = "0" + code;
    return "Applicant " + code;
  }

  function directoryJoinRules(team) {
    var seed = hashString(
      String((team && team.teamNumber) || "") +
        "::" +
        String((team && (team.name || team.groupName)) || "") +
        "::join-rules"
    );
    var areas = [
      "this team's operating region",
      "licensed food handling or grocery work",
      "K-12 education or youth programs",
      "healthcare or caregiving",
      "skilled trades for this project's work",
      "community services or nonprofit work nearby",
    ];
    var quals = [
      "a current professional license or certificate for this team's work",
      "first-aid, safety, or volunteer orientation credentials",
      "trade, teaching, or technical qualifications relevant to the mission",
    ];
    var rules = defaultJoinRules();
    rules.requireEmployment = seed % 3 !== 1;
    rules.employmentArea = rules.requireEmployment
      ? areas[seed % areas.length]
      : "";
    rules.requireQualifications = seed % 2 === 0;
    rules.qualificationsNote = rules.requireQualifications
      ? quals[(seed >> 2) % quals.length]
      : "";
    rules.requireCriminalRecord = seed % 5 === 0 || seed % 3 === 0;
    rules.acceptVoteFraction = JOIN_VOTE_FRACTIONS[seed % JOIN_VOTE_FRACTIONS.length];
    return rules;
  }

  function joinAcceptVotesNeeded(team, rules) {
    var count =
      (team && team.members && team.members.length) ||
      (team && team.memberCount) ||
      (team && team.members) ||
      1;
    count = parseInt(count, 10) || 1;
    var needed = Math.ceil(count * joinVoteFractionNumber(rules && rules.acceptVoteFraction));
    return Math.max(1, needed);
  }

  function joinVoteFractionLabel(value) {
    var key = parseJoinVoteFraction(value);
    if (key === "1/4") return "one quarter";
    if (key === "1/5") return "one fifth";
    return "one third";
  }

  var TEAM_ICON_MAX_PX = 256;
  var TEAM_ICON_MAX_BYTES = 6 * 1024 * 1024;

  function escapeIconHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getTeamIconImage(team) {
    if (!team) return "";
    var url = team.iconImage;
    if (typeof url !== "string") return "";
    url = url.trim();
    if (
      url.indexOf("data:image/") === 0 ||
      url.indexOf("blob:") === 0 ||
      /^https?:\/\//i.test(url) ||
      url.charAt(0) === "/"
    ) {
      return url;
    }
    return "";
  }

  function getTeamEmoji(team) {
    var emoji = team && typeof team.emoji === "string" ? team.emoji.trim() : "";
    return emoji || "🐦";
  }

  function teamIconInnerHtml(team) {
    var image = getTeamIconImage(team);
    if (image) {
      return (
        '<img class="team-icon-img" src="' +
        escapeIconHtml(image) +
        '" alt="" />'
      );
    }
    return escapeIconHtml(getTeamEmoji(team));
  }

  function teamIconClassNames(base, team) {
    var cls = String(base || "").trim();
    if (getTeamIconImage(team)) {
      cls = cls ? cls + " has-icon-image" : "has-icon-image";
    }
    return cls;
  }

  function applyTeamIcon(el, team) {
    if (!el) return;
    if (getTeamIconImage(team)) el.classList.add("has-icon-image");
    else el.classList.remove("has-icon-image");
    el.innerHTML = teamIconInnerHtml(team);
  }

  function readTeamIconFile(file, onDone) {
    if (typeof onDone !== "function") return;
    if (!file) {
      onDone(null, "Choose a photo.");
      return;
    }
    if (!file.type || file.type.indexOf("image/") !== 0) {
      onDone(null, "Please choose a PNG, JPEG, or WebP photo.");
      return;
    }
    if (file.size > TEAM_ICON_MAX_BYTES) {
      onDone(null, "Please choose a photo under 6 MB.");
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () {
      onDone(null, "Could not read that photo.");
    };
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var w = img.naturalWidth || img.width || 1;
        var h = img.naturalHeight || img.height || 1;
        var scale = Math.min(1, TEAM_ICON_MAX_PX / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * scale));
        var ch = Math.max(1, Math.round(h * scale));
        var canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        var ctx = canvas.getContext("2d");
        if (!ctx) {
          onDone(String(reader.result || ""), null);
          return;
        }
        ctx.drawImage(img, 0, 0, cw, ch);
        var outType = file.type === "image/png" ? "image/png" : "image/jpeg";
        try {
          onDone(
            canvas.toDataURL(outType, outType === "image/jpeg" ? 0.86 : undefined),
            null
          );
        } catch (err) {
          onDone(String(reader.result || ""), null);
        }
      };
      img.onerror = function () {
        onDone(null, "Could not use that photo.");
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  function getGroupTypeOptions() {
    return [
      { id: "charity", label: CATEGORY_LABELS.charity },
      { id: "business", label: CATEGORY_LABELS.business },
      { id: "private", label: CATEGORY_LABELS.private },
      { id: "bulk", label: CATEGORY_LABELS.bulk },
      { id: "neighborhood", label: CATEGORY_LABELS.neighborhood },
      { id: "learning", label: CATEGORY_LABELS.learning },
      { id: "food", label: CATEGORY_LABELS.food },
      { id: "dao", label: CATEGORY_LABELS.dao },
    ];
  }

  function normalizeGroupType(value, team) {
    var key = String(value || "").toLowerCase().trim();
    if (CATEGORY_LABELS[key] && key !== "default" && key !== "public") return key;
    if (team) {
      var existing = String(team.groupType || team.category || "").toLowerCase();
      if (CATEGORY_LABELS[existing] && existing !== "default" && existing !== "public") {
        return existing;
      }
      if (team.isPublic === false) return "private";
    }
    return "neighborhood";
  }

  function settingsIdentityTime(team) {
    return Date.parse((team && team.settingsUpdatedAt) || "") || 0;
  }

  function applySettingsIdentity(merged, primary, secondary) {
    if (!merged) return merged;
    var pAt = settingsIdentityTime(primary);
    var sAt = settingsIdentityTime(secondary);
    var source = null;
    if (sAt > pAt) source = secondary;
    else if (pAt > sAt) source = primary;
    if (!source) return merged;
    SETTINGS_IDENTITY_FIELDS.forEach(function (key) {
      if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
        merged[key] = source[key];
      }
    });
    merged.settingsUpdatedAt = source.settingsUpdatedAt;
    return merged;
  }

  function getRankLabelsForTeam(team) {
    var custom = team && team.rankLabels ? team.rankLabels : {};
    var labels = {};
    MEMBER_RANKS.forEach(function (r) {
      var override = custom[r.id];
      labels[r.id] =
        typeof override === "string" && override.trim()
          ? override.trim()
          : r.label;
    });
    return labels;
  }

  function getMemberRanks(team) {
    var labels = getRankLabelsForTeam(team);
    return MEMBER_RANKS.map(function (r) {
      return { id: r.id, label: labels[r.id] };
    });
  }

  function normalizeMemberRank(rank) {
    if (
      MEMBER_RANKS.some(function (r) {
        return r.id === rank;
      })
    ) {
      return rank;
    }
    return DEFAULT_MEMBER_RANK;
  }

  function getMemberRankLabel(rankId, team) {
    if (team) {
      var labels = getRankLabelsForTeam(team);
      if (labels[rankId]) return labels[rankId];
    }
    var match = MEMBER_RANKS.find(function (r) {
      return r.id === rankId;
    });
    return match ? match.label : "Voter";
  }

  function defaultRankForMember() {
    return DEFAULT_MEMBER_RANK;
  }

  var RANK_ORDER = [
    "voter",
    "representative",
    "community-representative",
    "senior-representative",
    "president",
  ];

  function rankOrderIndex(rankId) {
    var idx = RANK_ORDER.indexOf(rankId);
    return idx < 0 ? 0 : idx;
  }

  var DELEGATION_CONTEXTS = [
    { id: "hires", label: "Hiring Board" },
    { id: "contracts", label: "Contracts" },
    { id: "polls", label: "Polls" },
    { id: "consensus", label: "Consensus" },
    { id: "publish", label: "Publish" },
    { id: "constitution", label: "Constitution" },
    { id: "dissolve", label: "Dissolve team" },
    { id: "priorities", label: "Priorities" },
  ];

  function emptyDelegatesByContext() {
    var map = {};
    DELEGATION_CONTEXTS.forEach(function (ctx) {
      map[ctx.id] = {};
    });
    return map;
  }

  function ensureDelegatesByContext(team) {
    if (!team) return emptyDelegatesByContext();
    if (!team.delegatesByContext || typeof team.delegatesByContext !== "object") {
      team.delegatesByContext = emptyDelegatesByContext();
    }
    DELEGATION_CONTEXTS.forEach(function (ctx) {
      if (
        !team.delegatesByContext[ctx.id] ||
        typeof team.delegatesByContext[ctx.id] !== "object"
      ) {
        team.delegatesByContext[ctx.id] = {};
      }
    });
    return team.delegatesByContext;
  }

  function isDelegationContextId(context) {
    return DELEGATION_CONTEXTS.some(function (ctx) {
      return ctx.id === context;
    });
  }

  function getDelegationContextLabel(context) {
    var match = DELEGATION_CONTEXTS.find(function (ctx) {
      return ctx.id === context;
    });
    return match ? match.label : context || "";
  }

  function getDelegatesForContext(team, context) {
    if (!team) return {};
    if (!context || context === "all") {
      return syncUnionDelegatesMap(team);
    }
    if (!isDelegationContextId(context)) return {};
    return Object.assign({}, ensureDelegatesByContext(team)[context] || {});
  }

  function syncUnionDelegatesMap(team) {
    var union = {};
    var byContext = ensureDelegatesByContext(team);
    DELEGATION_CONTEXTS.forEach(function (ctx) {
      var map = byContext[ctx.id] || {};
      Object.keys(map).forEach(function (fromId) {
        var toId = map[fromId];
        if (!toId || fromId === toId) return;
        if (!union[fromId]) union[fromId] = toId;
      });
    });
    return union;
  }

  function migrateDelegatesToByContext(team) {
    if (!team) return false;
    var changed = false;
    var byContext = ensureDelegatesByContext(team);
    var hasByContext = DELEGATION_CONTEXTS.some(function (ctx) {
      return Object.keys(byContext[ctx.id] || {}).length > 0;
    });
    var legacy = team.delegates && typeof team.delegates === "object" ? team.delegates : null;
    if (!hasByContext && legacy && Object.keys(legacy).length) {
      DELEGATION_CONTEXTS.forEach(function (ctx) {
        byContext[ctx.id] = Object.assign({}, legacy);
      });
      changed = true;
    }
    var union = syncUnionDelegatesMap(team);
    var prevKeys = Object.keys(team.delegates || {});
    var nextKeys = Object.keys(union);
    var mapsDiffer =
      prevKeys.length !== nextKeys.length ||
      nextKeys.some(function (key) {
        return (team.delegates || {})[key] !== union[key];
      });
    if (mapsDiffer) {
      team.delegates = union;
      changed = true;
    }
    return changed;
  }

  function addDelegateEdgesToChildren(childrenById, delegates) {
    Object.keys(delegates || {}).forEach(function (fromId) {
      var toId = delegates[fromId];
      if (!toId || fromId === toId || !childrenById[toId]) return;
      if (childrenById[toId].indexOf(fromId) === -1) {
        childrenById[toId].push(fromId);
      }
    });
  }

  /**
   * @param {string} [context] specific issue context, or "all"/omitted for union of all contexts
   */
  function buildDelegationChildrenById(team, context) {
    var childrenById = {};
    (team.members || []).forEach(function (member) {
      if (member && member.id) childrenById[member.id] = [];
    });
    migrateDelegatesToByContext(team);
    if (context && context !== "all" && isDelegationContextId(context)) {
      addDelegateEdgesToChildren(
        childrenById,
        ensureDelegatesByContext(team)[context]
      );
      return childrenById;
    }
    // Union: a member may appear under multiple parents across contexts.
    var byContext = ensureDelegatesByContext(team);
    DELEGATION_CONTEXTS.forEach(function (ctx) {
      addDelegateEdgesToChildren(childrenById, byContext[ctx.id]);
    });
    if (
      !DELEGATION_CONTEXTS.some(function (ctx) {
        return Object.keys(byContext[ctx.id] || {}).length > 0;
      })
    ) {
      addDelegateEdgesToChildren(childrenById, team.delegates || {});
    }
    return childrenById;
  }

  function getDelegatorsForMember(team, context, memberId) {
    if (!team || !memberId) return [];
    var childrenById = buildDelegationChildrenById(team, context);
    var result = [];
    function walk(id, stack) {
      (childrenById[id] || []).forEach(function (childId) {
        if (stack[childId]) return;
        stack[childId] = true;
        result.push(childId);
        walk(childId, stack);
      });
    }
    walk(memberId, {});
    return result;
  }

  function forEachControlledVoter(team, context, casterId, fn) {
    if (!casterId || typeof fn !== "function") return;
    fn(casterId);
    getDelegatorsForMember(team, context, casterId).forEach(fn);
  }

  function controlledVoterIds(team, context, casterId) {
    var ids = [];
    forEachControlledVoter(team, context, casterId, function (id) {
      ids.push(id);
    });
    return ids;
  }

  function getMyDelegateForContext(team, context) {
    if (!team || !isDelegationContextId(context)) return null;
    migrateDelegatesToByContext(team);
    return ensureDelegatesByContext(team)[context][CURRENT_USER_ID] || null;
  }

  function setMyDelegateForContext(team, context, delegateId) {
    if (!team || !isDelegationContextId(context)) return false;
    if (delegateId === CURRENT_USER_ID) return false;
    migrateDelegatesToByContext(team);
    var byContext = ensureDelegatesByContext(team);
    if (delegateId) {
      var memberExists = (team.members || []).some(function (member) {
        return member && member.id === delegateId;
      });
      if (!memberExists) return false;
      byContext[context][CURRENT_USER_ID] = delegateId;
    } else {
      delete byContext[context][CURRENT_USER_ID];
    }
    team.delegates = syncUnionDelegatesMap(team);
    applyComputedMemberRanks(team);
    upsertTeam(team);
    return true;
  }

  function canCastInContext(team, context, memberId) {
    memberId = memberId || CURRENT_USER_ID;
    if (!team || !isDelegationContextId(context)) return true;
    migrateDelegatesToByContext(team);
    return !ensureDelegatesByContext(team)[context][memberId];
  }

  function describeDelegationBlock(team, context, memberId) {
    memberId = memberId || CURRENT_USER_ID;
    migrateDelegatesToByContext(team);
    var delegateId = null;
    if (isDelegationContextId(context)) {
      delegateId = ensureDelegatesByContext(team)[context][memberId] || null;
    }
    if (!delegateId) return null;
    var delegateName = delegateId;
    var memberName = memberId === CURRENT_USER_ID ? "You" : memberId;
    (team.members || []).forEach(function (member) {
      if (!member || !member.id) return;
      if (member.id === delegateId) {
        delegateName = member.name || delegateId;
      }
      if (member.id === memberId && memberId !== CURRENT_USER_ID) {
        memberName = member.name || memberId;
      }
    });
    return (
      memberName +
      " delegated " +
      getDelegationContextLabel(context) +
      " to " +
      delegateName +
      "."
    );
  }

  function controlledVoteWeight(team, context, casterId) {
    if (!team || !casterId) return 0;
    var weights = memberVoteWeightsById(team);
    var total = 0;
    forEachControlledVoter(team, context, casterId, function (id) {
      total += weights[id] || 1;
    });
    return total;
  }

  function controlledVotesForMember(memberId, childrenById, votesById, stack) {
    stack = stack || {};
    if (stack[memberId]) return 0;
    stack[memberId] = true;
    var total = votesById[memberId] || 1;
    (childrenById[memberId] || []).forEach(function (childId) {
      total += controlledVotesForMember(childId, childrenById, votesById, stack);
    });
    return total;
  }

  function teamTotalVoteWeight(team) {
    var votesById = memberVoteWeightsById(team);
    return (team.members || []).reduce(function (sum, member) {
      if (!member || !member.id) return sum;
      return sum + (votesById[member.id] || 1);
    }, 0);
  }

  /**
   * Ranks derive from delegation: representative (2+ delegators), community rep
   * (2+ rep delegators or rep with >1/3 votes), senior rep (2+ community reps
   * delegate), president (>2/3 controlled votes).
   */
  function computeMemberRanksFromDelegation(team) {
    var ranks = {};
    var members = team && team.members ? team.members : [];
    if (!members.length) return ranks;

    var childrenById = buildDelegationChildrenById(team);
    var votesById = memberVoteWeightsById(team);
    var totalVotes = teamTotalVoteWeight(team);
    var isRepresentative = {};

    members.forEach(function (member) {
      if (!member || !member.id) return;
      var delegatorCount = (childrenById[member.id] || []).length;
      isRepresentative[member.id] = delegatorCount >= 2;
      ranks[member.id] = DEFAULT_MEMBER_RANK;
    });

    members.forEach(function (member) {
      if (!member || !member.id) return;
      var memberId = member.id;
      var controlled = controlledVotesForMember(
        memberId,
        childrenById,
        votesById
      );
      var voteShare = totalVotes > 0 ? controlled / totalVotes : 0;
      var rank = DEFAULT_MEMBER_RANK;

      if (isRepresentative[memberId]) {
        rank = "representative";
      }

      var repDelegators = (childrenById[memberId] || []).filter(function (delegatorId) {
        return !!isRepresentative[delegatorId];
      }).length;
      if (repDelegators >= 2 || (isRepresentative[memberId] && voteShare > 1 / 3)) {
        rank = "community-representative";
      }

      ranks[memberId] = rank;
    });

    members.forEach(function (member) {
      if (!member || !member.id) return;
      var memberId = member.id;
      var commDelegators = (childrenById[memberId] || []).filter(function (delegatorId) {
        return (
          rankOrderIndex(ranks[delegatorId]) >=
          rankOrderIndex("community-representative")
        );
      }).length;
      if (commDelegators >= 2) {
        ranks[memberId] = "senior-representative";
      }
    });

    members.forEach(function (member) {
      if (!member || !member.id) return;
      var memberId = member.id;
      var controlled = controlledVotesForMember(
        memberId,
        childrenById,
        votesById
      );
      var voteShare = totalVotes > 0 ? controlled / totalVotes : 0;
      if (voteShare > 2 / 3) {
        ranks[memberId] = "president";
      }
    });

    return ranks;
  }

  function applyComputedMemberRanks(team) {
    if (!team || !team.members || !team.members.length) return team;
    var ranks = computeMemberRanksFromDelegation(team);
    team.members = team.members.map(function (member) {
      if (!member || !member.id) return member;
      return Object.assign({}, member, {
        rank: normalizeMemberRank(ranks[member.id] || DEFAULT_MEMBER_RANK),
      });
    });
    return team;
  }

  function withMemberRank(member, team) {
    var next = Object.assign({}, member);
    if (team) {
      var ranks = computeMemberRanksFromDelegation(team);
      next.rank = normalizeMemberRank(
        ranks[next.id] || DEFAULT_MEMBER_RANK
      );
    } else {
      next.rank = normalizeMemberRank(next.rank || defaultRankForMember());
    }
    return next;
  }

  function normalizeTeamMembers(team) {
    if (!team) return team;
    if (!team.members || !team.members.length) return team;
    var normalized = Object.assign({}, team);
    migrateDelegatesToByContext(normalized);
    applyComputedMemberRanks(normalized);
    normalized.members = normalized.members.map(function (member) {
      return withMemberCredibility(member, normalized);
    });
    return normalized;
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function joinRulesForTeamInfo(info) {
    var existing = findTeamByDirectoryIdentity(info);
    if (existing) return getJoinRules(existing);
    return directoryJoinRules(info);
  }

  function findTeamByDirectoryIdentity(info) {
    if (!info) return null;
    var teams = typeof getTeams === "function" ? getTeams() : [];
    var num =
      info.teamNumber != null && info.teamNumber !== ""
        ? Number(info.teamNumber)
        : NaN;
    var name = String(info.name || info.groupName || info.teamName || "")
      .trim()
      .toLowerCase();
    var key = info.teamKey || joinIdentityKey(info);
    for (var i = 0; i < teams.length; i++) {
      var t = teams[i];
      if (!t) continue;
      if (info.teamId && t.id === info.teamId) return t;
      if (info.id && t.id === info.id) return t;
      if (key && joinIdentityKey(t) === key) return t;
      if (!isNaN(num) && Number(t.teamNumber) === num) return t;
      var tn = String(t.groupName || t.name || "").trim().toLowerCase();
      if (name && tn === name) return t;
    }
    return null;
  }

  function readJoinApplications() {
    var list = readJson(JOIN_APPLICATIONS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function writeJoinApplications(list) {
    writeJson(JOIN_APPLICATIONS_KEY, list || []);
  }

  function getPendingJoinApplications(team) {
    var key = joinIdentityKey(team);
    var id = team && team.id;
    return readJoinApplications().filter(function (app) {
      if (!app || app.status && app.status !== "pending") return false;
      if (id && app.teamId === id) return true;
      if (id && app.applicantTeamId === id) return true;
      return key && app.teamKey === key;
    });
  }

  function getMyJoinApplication(teamInfo, applicantId) {
    var key = joinIdentityKey(teamInfo);
    var uid = applicantId || CURRENT_USER_ID;
    return (
      readJoinApplications().find(function (app) {
        if (!app || app.applicantId !== uid) return false;
        if (app.status && app.status !== "pending") return false;
        if (teamInfo && teamInfo.id && app.teamId === teamInfo.id) return true;
        return key && app.teamKey === key;
      }) || null
    );
  }

  function submitJoinApplication(draft) {
    var rules = normalizeJoinRules(draft.rules || draft.joinRules);
    var applicantId = draft.applicantId || CURRENT_USER_ID;
    var app = {
      id: draft.id || "ja-" + Date.now().toString(36) + "-" + (hashString(applicantId) % 9999),
      teamKey: joinIdentityKey(draft),
      teamId: draft.teamId || null,
      teamNumber: draft.teamNumber || null,
      teamName: draft.teamName || draft.name || draft.groupName || "Team",
      teamSnapshot: draft.teamSnapshot || null,
      applicantId: applicantId,
      publicLabel: joinApplicantPublicLabel(applicantId),
      statement: String(draft.statement || "").trim(),
      verifications: draft.verifications || {},
      rules: rules,
      votesYes: [],
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    var list = readJoinApplications().filter(function (item) {
      return !(
        item &&
        item.applicantId === app.applicantId &&
        item.teamKey === app.teamKey &&
        (!item.status || item.status === "pending")
      );
    });
    list.unshift(app);
    writeJoinApplications(list);

    var team = findTeamByDirectoryIdentity(app);
    if (team && typeof upsertTeam === "function") {
      var attached = (team.joinApplications || []).filter(function (item) {
        return item && item.id !== app.id;
      });
      attached.unshift(app);
      upsertTeam(Object.assign({}, team, { joinApplications: attached }));
    }
    return app;
  }

  function acceptJoinApplication(app) {
    if (!app) return null;
    app.status = "accepted";
    app.acceptedAt = new Date().toISOString();
    var list = readJoinApplications().map(function (item) {
      return item && item.id === app.id ? app : item;
    });
    writeJoinApplications(list);

    var team = findTeamByDirectoryIdentity(app);
    if (app.applicantId === CURRENT_USER_ID) {
      if (team) {
        return team;
      }
      if (app.teamSnapshot && typeof upsertTeam === "function") {
        var created = Object.assign({}, app.teamSnapshot, {
          role: "member",
          source: app.teamSnapshot.source || "joined",
          joinedAt: new Date().toISOString(),
        });
        upsertTeam(created);
        return created;
      }
    } else if (team && typeof upsertTeam === "function") {
      var members = (team.members || []).slice();
      var exists = members.some(function (m) {
        return m && m.id === app.applicantId;
      });
      if (!exists) {
        members.push({
          id: app.applicantId,
          name: app.publicLabel,
          emoji: "👤",
          role: "member",
          rank: "voter",
          color: "#6b6b6b",
          anonymous: true,
        });
      }
      upsertTeam(
        Object.assign({}, team, {
          members: members,
          memberCount: members.length,
        })
      );
    }
    return team;
  }

  function voteOnJoinApplication(team, appId, voterId) {
    var uid = voterId || CURRENT_USER_ID;
    var list = readJoinApplications();
    var app = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === appId) {
        app = list[i];
        break;
      }
    }
    if (!app || (app.status && app.status !== "pending")) return null;
    if (app.applicantId === uid) return app;
    app.votesYes = (app.votesYes || []).slice();
    if (app.votesYes.indexOf(uid) === -1) app.votesYes.push(uid);
    var rules = normalizeJoinRules(app.rules || (team && team.joinRules));
    var needed = joinAcceptVotesNeeded(team || { memberCount: app.memberCount }, rules);
    if (app.votesYes.length >= needed) {
      acceptJoinApplication(app);
    } else {
      writeJoinApplications(list);
    }
    return app;
  }

  var CANONICAL_TEAMS_BACKUP_KEY = "starling-user-teams-canonical";
  var CANONICAL_DONOVAN_TEAM_ID = "team-mpc6qag0";
  var DEMO_TEAM_IDS = [
    "team-demo-bakery-cherry-gardens",
    "team-demo-amazon-accountability",
  ];
  // Teams from Donovan's live membership; auto-joined for every signed-in account.
  var SEED_JOIN_TEAM_IDS = [
    "team-kaspa-dao",
    "team-mtumyyxm",
    "team-mtjnlhyr",
    "team-demo-bakery-cherry-gardens",
    "team-demo-amazon-accountability",
  ];

  var WHITEBOARD_COLLECTION_KEYS = [
    "strokes",
    "texts",
    "contracts",
    "consensus",
    "polls",
    "heatMaps",
    "images",
    "hires",
    "staff",
    "staffTiles",
    "meetings",
    "connectors",
    "folders",
    "documents",
    "history",
  ];

  function whiteboardRichness(whiteboard) {
    if (!whiteboard) return 0;
    var score = 0;
    WHITEBOARD_COLLECTION_KEYS.forEach(function (key) {
      if (whiteboard[key] && whiteboard[key].length) {
        score += whiteboard[key].length;
      }
    });
    return score;
  }

  function teamRichnessScore(team) {
    if (!team) return 0;
    return (
      ((team.members && team.members.length) || team.memberCount || 0) +
      ((team.posts && team.posts.length) || 0) +
      ((team.messages && team.messages.length) || 0) +
      ((team.priorities && team.priorities.length) || 0)
    );
  }

  function teamWhiteboardScore(team) {
    if (!team) return 0;
    var score = teamRichnessScore(team);
    (team.priorities || []).forEach(function (priority) {
      score += whiteboardRichness(priority && priority.whiteboard);
    });
    return score;
  }

  function teamsListScore(teams) {
    return (teams || []).reduce(function (sum, team) {
      return sum + teamWhiteboardScore(team);
    }, 0);
  }

  function mergeRemovedPriorityIds(left, right) {
    var seen = {};
    var next = [];
    (left || []).concat(right || []).forEach(function (id) {
      if (!id || seen[id]) return;
      seen[id] = true;
      next.push(id);
    });
    return next;
  }

  function filterRemovedPriorities(priorities, removedIds) {
    var removed = {};
    (removedIds || []).forEach(function (id) {
      if (id) removed[id] = true;
    });
    return (priorities || []).filter(function (priority) {
      if (!priority) return false;
      var id = priority.id || priority.title;
      return !removed[id];
    });
  }

  function applyRemovedPriorities(team) {
    if (!team) return team;
    var removedIds = team.removedPriorityIds || [];
    if (!removedIds.length) return team;
    var next = filterRemovedPriorities(team.priorities, removedIds);
    if (next.length === (team.priorities || []).length) return team;
    var copy = Object.assign({}, team);
    copy.priorities = next;
    return copy;
  }

  function mergePrioritiesList(left, right) {
    var byId = {};
    (left || []).concat(right || []).forEach(function (priority) {
      if (!priority) return;
      var id = priority.id || priority.title;
      if (!id) return;
      var existing = byId[id];
      if (!existing) {
        byId[id] = priority;
        return;
      }
      var keepNew =
        whiteboardRichness(priority.whiteboard) >=
        whiteboardRichness(existing.whiteboard);
      var merged = keepNew ? priority : existing;
      if (existing.completed || priority.completed) {
        merged = Object.assign({}, merged, { completed: true });
      }
      byId[id] = merged;
    });
    return Object.keys(byId).map(function (id) {
      return byId[id];
    });
  }

  function applyIncomingPriorityBoards(mergedPriorities, incomingPriorities) {
    var incomingById = {};
    (incomingPriorities || []).forEach(function (priority) {
      if (!priority) return;
      var id = priority.id || priority.title;
      if (id) incomingById[id] = priority;
    });
    return (mergedPriorities || []).map(function (priority) {
      if (!priority) return priority;
      var incoming = incomingById[priority.id || priority.title];
      if (!incoming) return priority;
      var next = Object.assign({}, priority, incoming);
      if (priority.completed || incoming.completed) next.completed = true;
      return next;
    });
  }

  function overlayTeamsList(mergedTeams, incomingTeams) {
    var byId = {};
    (incomingTeams || []).forEach(function (team) {
      if (team && team.id) byId[team.id] = team;
    });
    return (mergedTeams || []).map(function (team) {
      var incoming = team && byId[team.id];
      if (!incoming) return applyRemovedPriorities(team);
      var next = Object.assign({}, team, incoming);
      next.removedPriorityIds = mergeRemovedPriorityIds(
        team.removedPriorityIds,
        incoming.removedPriorityIds
      );
      next.priorities = filterRemovedPriorities(
        applyIncomingPriorityBoards(team.priorities, incoming.priorities),
        next.removedPriorityIds
      );
      return next;
    });
  }

  function whiteboardStoreKey(teamId, priorityId) {
    return "starling-whiteboard:" + String(teamId) + ":" + String(priorityId);
  }

  function readPriorityWhiteboard(teamId, priorityId) {
    if (!teamId || !priorityId) return null;
    try {
      var raw = localStorage.getItem(whiteboardStoreKey(teamId, priorityId));
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function removePriorityWhiteboardStore(teamId, priorityId) {
    if (!teamId || !priorityId) return;
    try {
      localStorage.removeItem(whiteboardStoreKey(teamId, priorityId));
    } catch (e) {
      /* ignore */
    }
  }

  function writePriorityWhiteboardStore(teamId, priorityId, whiteboard) {
    if (!teamId || !priorityId || !whiteboard) return false;
    try {
      localStorage.setItem(
        whiteboardStoreKey(teamId, priorityId),
        JSON.stringify(whiteboard)
      );
      return true;
    } catch (e) {
      return false;
    }
  }

  function patchTeamWhiteboard(team, priorityId, whiteboard) {
    if (!team || !priorityId || !whiteboard) return team;
    var found = false;
    var priorities = (team.priorities || []).map(function (priority) {
      if (!priority) return priority;
      if ((priority.id || priority.title) !== priorityId) return priority;
      found = true;
      return Object.assign({}, priority, { whiteboard: whiteboard });
    });
    if (!found) return team;
    var next = Object.assign({}, team);
    next.priorities = priorities;
    return next;
  }

  function applyStoredWhiteboards(teams) {
    return (teams || []).map(function (team) {
      if (!team || !team.id || !team.priorities || !team.priorities.length) return team;
      var changed = false;
      var priorities = team.priorities.map(function (priority) {
        if (!priority) return priority;
        var stored = readPriorityWhiteboard(team.id, priority.id || priority.title);
        if (!stored) return priority;
        changed = true;
        return Object.assign({}, priority, { whiteboard: stored });
      });
      if (!changed) return team;
      var next = Object.assign({}, team);
      next.priorities = priorities;
      return next;
    });
  }

  function savePriorityWhiteboard(teamId, priorityId, whiteboard) {
    if (!teamId || !priorityId || !whiteboard || !canAccessTeamData()) return false;
    writePriorityWhiteboardStore(teamId, priorityId, whiteboard);

    var teams = readAccountTeams().map(normalizeTeamMembers);
    var index = teams.findIndex(function (t) {
      return t && t.id === teamId;
    });
    if (index !== -1) {
      teams[index] = patchTeamWhiteboard(teams[index], priorityId, whiteboard);
      writeAccountTeams(teams);
    }

    if (isDonovanOwner()) {
      var backup = filterRemovedTeams(readJson(CANONICAL_TEAMS_BACKUP_KEY, []));
      var backupIndex = backup.findIndex(function (t) {
        return t && t.id === teamId;
      });
      if (backupIndex !== -1) {
        backup[backupIndex] = patchTeamWhiteboard(
          backup[backupIndex],
          priorityId,
          whiteboard
        );
        writeCanonicalTeamsBackup(backup);
      }
    }

    var active = readAccountActive();
    if (active && active.id === teamId) {
      writeAccountActive(patchTeamWhiteboard(active, priorityId, whiteboard));
    }
    return true;
  }

  function mergeDelegatesByContextMaps(primary, secondary) {
    var result = emptyDelegatesByContext();
    DELEGATION_CONTEXTS.forEach(function (ctx) {
      result[ctx.id] = Object.assign(
        {},
        (primary && primary[ctx.id]) || {},
        (secondary && secondary[ctx.id]) || {}
      );
    });
    return result;
  }

  function mergeTeamRecords(primary, secondary) {
    if (!secondary) return primary;
    if (!primary) return Object.assign({}, secondary);
    var primaryScore = teamWhiteboardScore(primary);
    var secondaryScore = teamWhiteboardScore(secondary);
    var winner = secondaryScore > primaryScore ? secondary : primary;
    var loser = secondaryScore > primaryScore ? primary : secondary;
    var merged = Object.assign({}, loser, winner);
    merged.priorities = mergePrioritiesList(loser.priorities, winner.priorities);
    merged.posts =
      (winner.posts && winner.posts.length ? winner.posts : null) ||
      loser.posts ||
      [];
    merged.messages =
      (winner.messages && winner.messages.length ? winner.messages : null) ||
      loser.messages ||
      [];
    merged.ads = Array.isArray(secondary.ads)
      ? secondary.ads
      : Array.isArray(primary.ads)
        ? primary.ads
        : [];
    merged.adPolicy = secondary.adPolicy || primary.adPolicy || merged.adPolicy;
    // Delegation maps must survive whiteboard-score merges; prefer secondary
    // (incoming upsert) keys so user choices are not wiped.
    if (primary.delegatesByContext || secondary.delegatesByContext) {
      merged.delegatesByContext = mergeDelegatesByContextMaps(
        primary.delegatesByContext,
        secondary.delegatesByContext
      );
      merged.delegates = syncUnionDelegatesMap(merged);
    } else if (secondary.delegates || primary.delegates) {
      merged.delegates = Object.assign(
        {},
        primary.delegates || {},
        secondary.delegates || {}
      );
    }
    if (secondary.delegationVersion != null) {
      merged.delegationVersion = secondary.delegationVersion;
    } else if (primary.delegationVersion != null) {
      merged.delegationVersion = primary.delegationVersion;
    }
    applySettingsIdentity(merged, primary, secondary);
    merged.removedPriorityIds = mergeRemovedPriorityIds(
      primary.removedPriorityIds,
      secondary.removedPriorityIds
    );
    merged.priorities = filterRemovedPriorities(
      merged.priorities,
      merged.removedPriorityIds
    );
    return merged;
  }

  function mergeTeamsById(teamLists) {
    var byId = {};
    (teamLists || []).forEach(function (teams) {
      (teams || []).forEach(function (team) {
        if (!team || !team.id) return;
        byId[team.id] = mergeTeamRecords(byId[team.id], team);
      });
    });
    return Object.keys(byId).map(function (id) {
      return byId[id];
    });
  }

  function sortTeamsNewestFirst(teams) {
    return teams.slice().sort(function (a, b) {
      var aTime = new Date((a && a.joinedAt) || (a && a.createdAt) || 0).getTime();
      var bTime = new Date((b && b.joinedAt) || (b && b.createdAt) || 0).getTime();
      return bTime - aTime;
    });
  }

  function readRemovedTeamIds() {
    return readJson(REMOVED_TEAMS_KEY, []);
  }

  function isTeamRemoved(id) {
    if (!id) return false;
    return readRemovedTeamIds().indexOf(id) !== -1;
  }

  function markTeamRemoved(id) {
    if (!id) return;
    var removed = readRemovedTeamIds();
    if (removed.indexOf(id) === -1) {
      removed.push(id);
      writeJson(REMOVED_TEAMS_KEY, removed);
    }
  }

  function clearTeamRemoved(id) {
    if (!id) return false;
    var current = readRemovedTeamIds();
    var next = current.filter(function (entry) {
      return entry !== id;
    });
    if (next.length === current.length) return false;
    writeJson(REMOVED_TEAMS_KEY, next);
    return true;
  }

  function restoreTeamFromShipped(id) {
    var payload =
      window.StarlingShippedLayouts ||
      (window.StarlingWhiteboardLayoutMap &&
        window.StarlingWhiteboardLayoutMap.shippedPayload &&
        window.StarlingWhiteboardLayoutMap.shippedPayload());
    var shippedTeams = payload && payload.teams;
    if (!Array.isArray(shippedTeams)) return null;
    for (var i = 0; i < shippedTeams.length; i++) {
      if (shippedTeams[i] && shippedTeams[i].id === id) {
        return JSON.parse(JSON.stringify(shippedTeams[i]));
      }
    }
    return null;
  }

  function restoreTeam(id) {
    if (!id || !canAccessTeamData()) return false;
    clearTeamRemoved(id);

    var teams = readAccountTeams().map(normalizeTeamMembers);
    var index = teams.findIndex(function (team) {
      return team && team.id === id;
    });
    if (index === -1) {
      var restored =
        restoreTeamFromShipped(id) ||
        (id === CANONICAL_DONOVAN_TEAM_ID
          ? donovanValuesTeamTemplate()
          : null);
      if (!restored) return false;
      teams.unshift(normalizeTeamMembers(restored));
      writeAccountTeams(teams);
      if (isDonovanOwner()) writeCanonicalTeamsBackup(teams);
    }

    if (
      window.StarlingWhiteboardLayoutMap &&
      typeof window.StarlingWhiteboardLayoutMap.hydrateShippedLayouts === "function"
    ) {
      window.StarlingWhiteboardLayoutMap.hydrateShippedLayouts();
    }

    persistStore();
    return true;
  }

  function filterRemovedTeams(teams) {
    if (!teams || !teams.length) return [];
    var removed = {};
    readRemovedTeamIds().forEach(function (id) {
      if (id) removed[id] = true;
    });
    return teams.filter(function (team) {
      return team && team.id && !removed[team.id];
    });
  }

  function persistStore() {
    if (window.StarlingStore && typeof window.StarlingStore.flush === "function") {
      window.StarlingStore.flush();
    }
  }

  function writeCanonicalTeamsBackup(teams) {
    writeJson(CANONICAL_TEAMS_BACKUP_KEY, filterRemovedTeams(teams || []));
  }

  function collectAllTeamLists() {
    var lists = [];
    // Donovan consolidation only — never pull other accounts' per-user stores.
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (!key || key.indexOf("starling-user-teams") !== 0) continue;
        if (key.indexOf(STORAGE_KEY + ":") === 0) continue;
        if (key !== STORAGE_KEY && key !== CANONICAL_TEAMS_BACKUP_KEY) continue;
        var teams = filterRemovedTeams(readJson(key, []));
        if (Array.isArray(teams) && teams.length) {
          lists.push({ key: key, teams: teams, score: teamsListScore(teams) });
        }
      }
    } catch (e) {
      /* ignore */
    }
    var activeTeam = readJson(ACTIVE_KEY, null);
    if (activeTeam && activeTeam.id && !isTeamRemoved(activeTeam.id)) {
      lists.push({
        key: ACTIVE_KEY,
        teams: [activeTeam],
        score: teamWhiteboardScore(activeTeam),
      });
    }
    return lists;
  }

  function removeDuplicateTeamStorageKeys(keepKey) {
    try {
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var key = localStorage.key(i);
        if (!key || key.indexOf("starling-user-teams") !== 0) continue;
        if (key === keepKey || key === CANONICAL_TEAMS_BACKUP_KEY) continue;
        // Preserve other accounts' team lists.
        if (key.indexOf(STORAGE_KEY + ":") === 0) continue;
        localStorage.removeItem(key);
      }
    } catch (e) {
      /* ignore */
    }
  }

  function donovanValuesTeamTemplate() {
    return {
      id: CANONICAL_DONOVAN_TEAM_ID,
      name: "Move to a better platform",
      mission:
        "Research alternatives and coordinate our community's move to platforms that share our values.",
      groupName: "Move to a better platform",
      memberCount: 28,
      maxMembers: 50,
      emoji: "🐦",
      color: "#000000",
      launchDate: defaultLaunchDate(),
      role: "founder",
      source: "canonical-seed",
      category: "private",
      prioritiesProfile: "platform",
      myPoints: 186,
      members: [
        {
          id: CURRENT_USER_ID,
          name: "You",
          emoji: "🐦",
          role: "founder",
          rank: "president",
          color: "#000000",
          points: 186,
        },
      ],
      posts: [],
      messages: [],
      announcements: [],
      pendingInvites: [],
      isPublic: false,
      joinedAt: "2026-05-01T12:00:00.000Z",
      createdAt: "2026-05-01T12:00:00.000Z",
    };
  }

  function ensureDonovanCanonicalTeam(teams) {
    teams = teams || readJson(STORAGE_KEY, []);
    if (isTeamRemoved(CANONICAL_DONOVAN_TEAM_ID)) {
      return teams.filter(function (team) {
        return team && team.id !== CANONICAL_DONOVAN_TEAM_ID;
      });
    }
    var index = teams.findIndex(function (team) {
      return team && team.id === CANONICAL_DONOVAN_TEAM_ID;
    });
    // No longer auto-insert this team: it is not in the current live membership
    // and is listed in starling-removed-team-ids on Donovan's database.
    if (index === -1) {
      return teams;
    }
    return teams;
  }

  function consolidateDonovanAccounts() {
    if (!isDonovanOwner()) {
      return readAccountTeams();
    }
    ensureActiveTeamInList();
    var lists = collectAllTeamLists();
    var current = readJson(STORAGE_KEY, []);
    var backup = readJson(CANONICAL_TEAMS_BACKUP_KEY, []);
    if (current.length) {
      lists.push({ key: STORAGE_KEY, teams: current, score: teamsListScore(current) });
    }
    if (backup.length) {
      lists.push({
        key: CANONICAL_TEAMS_BACKUP_KEY,
        teams: backup,
        score: teamsListScore(backup),
      });
    }

    lists.sort(function (a, b) {
      return b.score - a.score;
    });

    var merged = mergeTeamsById(
      lists.map(function (entry) {
        return entry.teams;
      })
    );
    merged = filterRemovedTeams(merged);
    merged = ensureDonovanCanonicalTeam(merged);
    merged = sortTeamsNewestFirst(merged);
    merged = applyStoredWhiteboards(merged);

    writeJson(STORAGE_KEY, merged);
    writeCanonicalTeamsBackup(merged);
    removeDuplicateTeamStorageKeys(STORAGE_KEY);

    var active = readJson(ACTIVE_KEY, null);
    if (active && active.id) {
      var updatedActive = merged.find(function (team) {
        return team && team.id === active.id;
      });
      if (updatedActive) writeJson(ACTIVE_KEY, updatedActive);
    }

    return merged;
  }

  function restoreDonovanCanonicalTeams() {
    if (!isDonovanOwner()) return [];
    var dismissed = readJson(DISMISSED_DEMO_KEY, []);
    var nextDismissed = dismissed.filter(function (id) {
      return DEMO_TEAM_IDS.indexOf(id) === -1;
    });
    if (nextDismissed.length !== dismissed.length) {
      writeJson(DISMISSED_DEMO_KEY, nextDismissed);
    }
    var teams = consolidateDonovanAccounts();
    ensureSeedJoinedTeams();
    teams = readJson(STORAGE_KEY, []);
    if (teams.length >= 3) writeCanonicalTeamsBackup(teams);
    return teams;
  }

  function isSignedIn() {
    return !!(
      window.StarlingSession &&
      window.StarlingSession.isSignedIn &&
      window.StarlingSession.isSignedIn()
    );
  }

  function getSessionUser() {
    return window.StarlingSession && window.StarlingSession.getUser
      ? window.StarlingSession.getUser()
      : null;
  }

  /** Donovan owns the shared demo/canonical team store. */
  function isDonovanOwner() {
    if (
      window.StarlingSession &&
      typeof window.StarlingSession.isDonovanSession === "function"
    ) {
      return window.StarlingSession.isDonovanSession();
    }
    var user = getSessionUser();
    if (!user) return false;
    var name = String(user.name || "").trim().toLowerCase();
    return user.id === "u-donovan" || name === "donovan";
  }

  /** Any signed-in account can use their own teams store. */
  function canAccessTeamData() {
    return isSignedIn();
  }

  function accountId() {
    var user = getSessionUser();
    if (!user) return null;
    if (user.id) return String(user.id);
    return (
      "u-" +
      String(user.name || "user")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32)
    );
  }

  function accountTeamsKey() {
    if (!isSignedIn()) return null;
    if (isDonovanOwner()) return STORAGE_KEY;
    return STORAGE_KEY + ":" + accountId();
  }

  function accountActiveKey() {
    if (!isSignedIn()) return null;
    if (isDonovanOwner()) return ACTIVE_KEY;
    return ACTIVE_KEY + ":" + accountId();
  }

  function accountTeamsOrderKey() {
    if (!isSignedIn()) return null;
    if (isDonovanOwner()) return TEAMS_ORDER_KEY;
    return TEAMS_ORDER_KEY + ":" + accountId();
  }

  function readTeamsOrderIds() {
    var key = accountTeamsOrderKey();
    if (!key) return [];
    var ids = readJson(key, []);
    if (!Array.isArray(ids)) return [];
    return ids.filter(Boolean);
  }

  function writeTeamsOrderIds(ids) {
    var key = accountTeamsOrderKey();
    if (!key) return false;
    var saved = writeJson(key, ids);
    persistStore();
    return saved;
  }

  function normalizeTeamsOrderIds(ids, items) {
    var have = {};
    var next = [];
    (ids || []).forEach(function (id) {
      if (!id || have[id]) return;
      var found = (items || []).some(function (item) {
        return item && item.id === id;
      });
      if (!found) return;
      have[id] = true;
      next.push(id);
    });
    (items || []).forEach(function (item) {
      if (!item || !item.id || have[item.id]) return;
      have[item.id] = true;
      next.push(item.id);
    });
    return next;
  }

  function applyTeamsListOrder(items) {
    var list = Array.isArray(items) ? items.slice() : [];
    var index = {};
    normalizeTeamsOrderIds(readTeamsOrderIds(), list).forEach(function (id, i) {
      index[id] = i;
    });
    return list.sort(function (a, b) {
      var ai = a && a.id != null && index[a.id] != null ? index[a.id] : 9999;
      var bi = b && b.id != null && index[b.id] != null ? index[b.id] : 9999;
      return ai - bi;
    });
  }

  function dropTeamsOrderId(id) {
    if (!id) return;
    var current = readTeamsOrderIds();
    var next = current.filter(function (entry) {
      return entry !== id;
    });
    if (next.length !== current.length) writeTeamsOrderIds(next);
  }

  function moveTeam(id, delta) {
    if (!id || !delta || !canAccessTeamData()) return false;
    var items = getTeams();
    var order = normalizeTeamsOrderIds(readTeamsOrderIds(), items);
    var i = order.indexOf(id);
    var j = i + delta;
    if (i < 0 || j < 0 || j >= order.length) return false;
    var swap = order[i];
    order[i] = order[j];
    order[j] = swap;
    writeTeamsOrderIds(order);
    var stored = readAccountTeams().map(normalizeTeamMembers);
    stored.forEach(function (team) {
      if (!team || !team.id) return;
      var idx = order.indexOf(team.id);
      team.displayOrder = idx === -1 ? 9999 : idx;
    });
    writeAccountTeams(stored);
    persistStore();
    return true;
  }

  function readAccountTeams() {
    var key = accountTeamsKey();
    if (!key) return [];
    return readJson(key, []);
  }

  function writeAccountTeams(teams) {
    var key = accountTeamsKey();
    if (!key) return;
    writeJson(key, teams);
  }

  function readAccountActive() {
    var key = accountActiveKey();
    if (!key) return null;
    return readJson(key, null);
  }

  function writeAccountActive(team) {
    var key = accountActiveKey();
    if (!key) return;
    writeJson(key, team);
  }

  function clearAccountActiveStorage() {
    var key = accountActiveKey();
    if (!key) return;
    try {
      localStorage.removeItem(key);
    } catch (e) {
      /* ignore */
    }
  }

  function migrateLegacyActiveTeam() {
    var legacy = readAccountActive();
    if (!legacy || !legacy.id) return false;
    if (isTeamRemoved(legacy.id)) {
      clearActiveTeamIf(legacy.id);
      return false;
    }

    var teams = readAccountTeams();
    var exists = teams.some(function (t) {
      return t && t.id === legacy.id;
    });
    if (!exists) {
      teams.unshift(normalizeTeamMembers(legacy));
      writeAccountTeams(teams);
      return true;
    }
    return false;
  }

  function ensureActiveTeamInList() {
    return migrateLegacyActiveTeam();
  }

  /**
   * Ensures two sample teams appear for the signed-in user (stable IDs — added once).
   */
  function kaspaSeedTeamTemplate() {
    var members = [{"id":"u-self","name":"You","emoji":"\u2b21","role":"member","rank":"voter","color":"#70c7ba","points":0,"joinedAt":"2026-09-17T06:18:03.461Z","credibility":{"tier":"blue","stars":4}},{"id":"u-roster-98","name":"Aaliyah Vargas","emoji":"\ud83c\udfbf","role":"member","rank":"voter","color":"#e11d48","credibility":{"tier":"purple","stars":1},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-99","name":"Blake Hayes","emoji":"\ud83e\uddf2","role":"member","rank":"voter","color":"#6366f1","credibility":{"tier":"yellow","stars":2},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-100","name":"Camila Lopez","emoji":"\ud83c\udf1f","role":"member","rank":"representative","color":"#2563eb","credibility":{"tier":"green","stars":3},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-101","name":"Darius Upton","emoji":"\ud83d\udd25","role":"member","rank":"voter","color":"#db2777","credibility":{"tier":"blue","stars":4},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-102","name":"Elena Park","emoji":"\ud83c\udfaf","role":"member","rank":"voter","color":"#059669","credibility":{"tier":"purple","stars":5},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-103","name":"Felix Weber","emoji":"\ud83d\udee1\ufe0f","role":"member","rank":"voter","color":"#d97706","credibility":{"tier":"yellow","stars":6},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-104","name":"Grace Ueda","emoji":"\ud83d\udce2","role":"member","rank":"voter","color":"#dc2626","credibility":{"tier":"green","stars":7},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-105","name":"Hassan Diaz","emoji":"\u26a1","role":"member","rank":"community-representative","color":"#0891b2","credibility":{"tier":"blue","stars":1},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-106","name":"Iris Kim","emoji":"\ud83c\udf10","role":"member","rank":"representative","color":"#4f46e5","credibility":{"tier":"purple","stars":2},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-107","name":"Jamal Vega","emoji":"\ud83e\udd85","role":"member","rank":"voter","color":"#000000","credibility":{"tier":"yellow","stars":3},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-108","name":"Keiko Adebayo","emoji":"\ud83c\udfa8","role":"member","rank":"voter","color":"#be185d","credibility":{"tier":"green","stars":4},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-109","name":"Liam Ivanov","emoji":"\ud83d\udd2c","role":"member","rank":"voter","color":"#111111","credibility":{"tier":"blue","stars":5},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-110","name":"Maya Jensen","emoji":"\ud83d\udcd0","role":"member","rank":"voter","color":"#ca8a04","credibility":{"tier":"purple","stars":6},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-111","name":"Noah Young","emoji":"\ud83c\udfb5","role":"member","rank":"representative","color":"#ea580c","credibility":{"tier":"yellow","stars":7},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-112","name":"Olivia Edwards","emoji":"\ud83c\udfc3","role":"member","rank":"voter","color":"#1d4ed8","credibility":{"tier":"green","stars":1},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-113","name":"Priya Ueda","emoji":"\ud83c\udf3f","role":"member","rank":"voter","color":"#262626","credibility":{"tier":"blue","stars":2},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-114","name":"Quinn Dubois","emoji":"\ud83d\udca1","role":"member","rank":"voter","color":"#16a34a","credibility":{"tier":"purple","stars":3},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-115","name":"Rosa Abbott","emoji":"\ud83e\udded","role":"member","rank":"voter","color":"#171717","credibility":{"tier":"yellow","stars":4},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-116","name":"Samir Ueda","emoji":"\ud83c\udfaa","role":"member","rank":"voter","color":"#0284c7","credibility":{"tier":"green","stars":5},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-117","name":"Tessa Zimmerman","emoji":"\ud83e\udeb4","role":"member","rank":"representative","color":"#b45309","credibility":{"tier":"blue","stars":6},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-118","name":"Uma Walsh","emoji":"\ud83c\udfb8","role":"member","rank":"voter","color":"#e11d48","credibility":{"tier":"purple","stars":7},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-119","name":"Victor Rossi","emoji":"\ud83d\udcf7","role":"member","rank":"representative","color":"#6366f1","credibility":{"tier":"yellow","stars":1},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-120","name":"Wren Dubois","emoji":"\ud83d\ude80","role":"member","rank":"voter","color":"#2563eb","credibility":{"tier":"green","stars":2},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-121","name":"Xavier Dubois","emoji":"\ud83e\udde9","role":"member","rank":"voter","color":"#db2777","credibility":{"tier":"blue","stars":3},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-122","name":"Yara Ivanov","emoji":"\ud83c\udfad","role":"member","rank":"voter","color":"#059669","credibility":{"tier":"purple","stars":4},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-123","name":"Zane Hayes","emoji":"\ud83e\ude81","role":"member","rank":"voter","color":"#d97706","credibility":{"tier":"yellow","stars":5},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-124","name":"Amara Quintero","emoji":"\ud83e\uddea","role":"member","rank":"representative","color":"#dc2626","credibility":{"tier":"green","stars":6},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-125","name":"Bruno Hart","emoji":"\ud83d\udcda","role":"member","rank":"voter","color":"#0891b2","credibility":{"tier":"blue","stars":7},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-126","name":"Celine Nguyen","emoji":"\ud83c\udfb2","role":"member","rank":"representative","color":"#4f46e5","credibility":{"tier":"purple","stars":1},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-127","name":"Diego Gomez","emoji":"\ud83d\udee0\ufe0f","role":"member","rank":"voter","color":"#000000","credibility":{"tier":"yellow","stars":2},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-128","name":"Elise Thompson","emoji":"\ud83c\udf0a","role":"member","rank":"voter","color":"#be185d","credibility":{"tier":"green","stars":3},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-129","name":"Finn Nakamura","emoji":"\ud83c\udf40","role":"member","rank":"voter","color":"#111111","credibility":{"tier":"blue","stars":4},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-130","name":"Greta Torres","emoji":"\ud83e\udd8a","role":"member","rank":"voter","color":"#ca8a04","credibility":{"tier":"purple","stars":5},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-131","name":"Hugo Park","emoji":"\ud83d\udc22","role":"member","rank":"voter","color":"#ea580c","credibility":{"tier":"yellow","stars":6},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-132","name":"Ingrid Vargas","emoji":"\ud83e\udd89","role":"member","rank":"representative","color":"#1d4ed8","credibility":{"tier":"green","stars":7},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-133","name":"Jonas Quintero","emoji":"\ud83d\udc1d","role":"member","rank":"voter","color":"#262626","credibility":{"tier":"blue","stars":1},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-134","name":"Kira Ibrahim","emoji":"\ud83c\udf3a","role":"member","rank":"voter","color":"#16a34a","credibility":{"tier":"purple","stars":2},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-135","name":"Leo Dubois","emoji":"\ud83c\udfb9","role":"member","rank":"voter","color":"#171717","credibility":{"tier":"yellow","stars":3},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-136","name":"Mira Choi","emoji":"\ud83c\udfd4\ufe0f","role":"member","rank":"voter","color":"#0284c7","credibility":{"tier":"green","stars":4},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-137","name":"Nico Bhatia","emoji":"\ud83e\uddf6","role":"member","rank":"voter","color":"#b45309","credibility":{"tier":"blue","stars":5},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-138","name":"Opal Yamamoto","emoji":"\ud83e\udeb6","role":"member","rank":"voter","color":"#e11d48","credibility":{"tier":"purple","stars":6},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-139","name":"Pablo Lopez","emoji":"\ud83c\udfba","role":"member","rank":"voter","color":"#6366f1","credibility":{"tier":"yellow","stars":7},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-140","name":"Rina Khan","emoji":"\ud83c\udf19","role":"member","rank":"community-representative","color":"#2563eb","credibility":{"tier":"green","stars":1},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-141","name":"Stefan Torres","emoji":"\u2600\ufe0f","role":"member","rank":"voter","color":"#db2777","credibility":{"tier":"blue","stars":2},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-142","name":"Talia Hayes","emoji":"\ud83c\udf4e","role":"member","rank":"voter","color":"#059669","credibility":{"tier":"purple","stars":3},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-143","name":"Uri Eriksen","emoji":"\ud83e\uddca","role":"member","rank":"voter","color":"#d97706","credibility":{"tier":"yellow","stars":4},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-144","name":"Vera Zhang","emoji":"\ud83c\udf88","role":"member","rank":"voter","color":"#dc2626","credibility":{"tier":"green","stars":5},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-145","name":"Wes Ramos","emoji":"\ud83e\ude90","role":"member","rank":"voter","color":"#0891b2","credibility":{"tier":"blue","stars":6},"joinedAt":"2026-09-17T06:18:03.461Z"},{"id":"u-roster-146","name":"Ximena Gomez","emoji":"\ud83e\udd8b","role":"member","rank":"voter","color":"#4f46e5","credibility":{"tier":"purple","stars":7},"joinedAt":"2026-09-17T06:18:03.461Z"}];
    return {
      id: "team-kaspa-dao",
      name: "Kaspa DAO",
      mission:
        "KDAO 2.0 living on Starling: community treasury, staking, and governance for the Kaspa ecosystem. Represents kdao2.net.",
      groupName: "Kaspa DAO",
      memberCount: members.length,
      maxMembers: 500,
      emoji: "⬡",
      color: "#70c7ba",
      launchDate: defaultLaunchDate(),
      role: "member",
      source: "joined",
      category: "dao",
      homepage: "https://kdao2.net/",
      myPoints: 0,
      members: members,
      posts: [],
      messages: [],
      announcements: [],
      pendingInvites: [],
      isPublic: true,
      rosterSeeded: true,
      rosterVersion: 3,
      joinedAt: new Date().toISOString(),
    };
  }

  function slimSeedTeamTemplate(id, name, profile, source) {
    return {
      id: id,
      name: name,
      groupName: name,
      mission: "",
      memberCount: 1,
      maxMembers: 20,
      emoji: "🐦",
      color: "#000000",
      role: source === "created" ? "founder" : "member",
      source: source || "demo-seed",
      category: "private",
      prioritiesProfile: profile || "",
      myPoints: 0,
      members: [
        { id: "u-self", name: "You", emoji: "🐦", role: "member", color: "#000000" },
      ],
      posts: [],
      messages: [],
      announcements: [],
      pendingInvites: [],
      isPublic: false,
      joinedAt: new Date().toISOString(),
    };
  }

  function seedJoinTeamTemplates() {
    var byId = {};
    var shippedTeams =
      (window.StarlingShippedLayouts && window.StarlingShippedLayouts.teams) || [];
    shippedTeams.forEach(function (team) {
      if (team && team.id && SEED_JOIN_TEAM_IDS.indexOf(team.id) !== -1) {
        byId[team.id] = JSON.parse(JSON.stringify(team));
      }
    });
    if (!byId["team-kaspa-dao"]) byId["team-kaspa-dao"] = kaspaSeedTeamTemplate();
    if (!byId["team-mtumyyxm"]) {
      byId["team-mtumyyxm"] = slimSeedTeamTemplate(
        "team-mtumyyxm",
        "Group Health",
        "health",
        "created"
      );
    }
    if (!byId["team-mtjnlhyr"]) {
      byId["team-mtjnlhyr"] = slimSeedTeamTemplate(
        "team-mtjnlhyr",
        "The Cool Family",
        "family",
        "created"
      );
    }
    var bakery = byId["team-demo-bakery-cherry-gardens"];
    if (bakery) {
      bakery.name = "Bakery (New York)";
      bakery.groupName = "Bakery (New York)";
      if (!bakery.prioritiesProfile) bakery.prioritiesProfile = "bakery";
    }
    var health = byId["team-mtumyyxm"];
    if (health && health.prioritiesProfile !== "health") {
      health.prioritiesProfile = "health";
    }
    var family = byId["team-mtjnlhyr"];
    if (family && family.prioritiesProfile !== "family") {
      family.prioritiesProfile = "family";
    }
    var amazon = byId["team-demo-amazon-accountability"];
    if (amazon && !amazon.prioritiesProfile) amazon.prioritiesProfile = "union";
    return SEED_JOIN_TEAM_IDS.map(function (id) {
      return byId[id];
    }).filter(Boolean);
  }

  function ensureSeedJoinedTeams() {
    if (!isSignedIn()) return;
    var key = accountTeamsKey();
    if (!key) return;
    var teams = readJson(key, []);
    if (!Array.isArray(teams)) teams = [];
    var have = {};
    teams.forEach(function (t) {
      if (t && t.id) have[t.id] = true;
    });
    var dismissed = readJson(DISMISSED_DEMO_KEY, []);
    var dismissedSet = {};
    dismissed.forEach(function (id) {
      if (id) dismissedSet[id] = true;
    });
    var added = false;
    seedJoinTeamTemplates().forEach(function (tpl) {
      if (!tpl || !tpl.id || have[tpl.id]) return;
      if (dismissedSet[tpl.id] || isTeamRemoved(tpl.id)) return;
      teams.push(normalizeTeamMembers ? normalizeTeamMembers(tpl) : tpl);
      have[tpl.id] = true;
      added = true;
    });
    if (added) writeJson(key, teams);
  }

  function ensureExtraDemoTeams() {
    var teams = readJson(STORAGE_KEY, []);
    var have = {};
    teams.forEach(function (t) {
      if (t && t.id) have[t.id] = true;
    });

    var shippedTeams =
      (window.StarlingShippedLayouts && window.StarlingShippedLayouts.teams) || [];
    function shippedTeamById(id) {
      for (var i = 0; i < shippedTeams.length; i++) {
        if (shippedTeams[i] && shippedTeams[i].id === id) return shippedTeams[i];
      }
      return null;
    }

    var templates = [
      {
        id: "team-demo-bakery-cherry-gardens",
        name: "Bakery (Cherry Gardens Road, Kingston 9)",
        mission:
          "Coordinate bulk bakery orders and pickups for Cherry Gardens Road and nearby blocks.",
        groupName: "Bakery (Cherry Gardens Road, Kingston 9)",
        memberCount: 6,
        maxMembers: 20,
        emoji: "🥖",
        color: "#d97706",
        launchDate: defaultLaunchDate(),
        role: "member",
        source: "demo-seed",
        category: "business",
        myPoints: 312,
        prioritiesProfile: "bakery",
        members: [
          {
            id: "u-self",
            name: "You",
            emoji: "🐦",
            role: "member",
            rank: "community-representative",
            color: "#000000",
            points: 312,
          },
        ],
        posts: [],
        messages: [],
        announcements: [],
        pendingInvites: [],
        isPublic: true,
        joinedAt: new Date().toISOString(),
      },
      {
        id: "team-demo-amazon-accountability",
        name: "Amazon Accountability",
        mission:
          "Track delivery issues, refunds, and group accountability for neighborhood orders.",
        groupName: "Amazon Accountability",
        memberCount: 12,
        maxMembers: 40,
        emoji: "📦",
        color: "#2563eb",
        launchDate: defaultLaunchDate(),
        role: "member",
        source: "demo-seed",
        category: "charity",
        myPoints: 248,
        prioritiesProfile: "union",
        members: [
          {
            id: "u-self",
            name: "You",
            emoji: "🐦",
            role: "member",
            rank: "senior-representative",
            color: "#000000",
            points: 248,
          },
        ],
        posts: [],
        messages: [],
        announcements: [],
        pendingInvites: [],
        isPublic: true,
        joinedAt: new Date().toISOString(),
      },
      {
        id: "team-kaspa-dao",
        name: "Kaspa DAO",
        mission:
          "KDAO 2.0 living on Starling: community treasury, staking, and governance for the Kaspa ecosystem. Represents kdao2.net.",
        groupName: "Kaspa DAO",
        memberCount: 86,
        maxMembers: 500,
        emoji: "⬡",
        color: "#70c7ba",
        launchDate: defaultLaunchDate(),
        role: "member",
        source: "joined",
        category: "dao",
        homepage: "https://kdao2.net/",
        myPoints: 0,
        members: [
          {
            id: "u-self",
            name: "You",
            emoji: "⬡",
            role: "member",
            rank: "voter",
            color: "#70c7ba",
            points: 0,
          },
        ],
        posts: [],
        messages: [],
        announcements: [],
        pendingInvites: [],
        isPublic: true,
        joinedAt: new Date().toISOString(),
      },
    ];

    var dismissed = readJson(DISMISSED_DEMO_KEY, []);
    var dismissedSet = {};
    dismissed.forEach(function (id) {
      if (id) dismissedSet[id] = true;
    });

    var added = false;
    templates.forEach(function (tpl) {
      if (!have[tpl.id] && !dismissedSet[tpl.id] && !isTeamRemoved(tpl.id)) {
        var shipped = shippedTeamById(tpl.id);
        teams.push(shipped ? JSON.parse(JSON.stringify(shipped)) : tpl);
        have[tpl.id] = true;
        added = true;
      }
    });

    if (added) {
      writeJson(STORAGE_KEY, teams);
    }
    migrateTeamDisplayMetadata();
  }

  function migrateTeamDisplayMetadata() {
    var teams = readJson(STORAGE_KEY, []);
    if (!teams.length) return;
    var patches = {};
    patches[CANONICAL_DONOVAN_TEAM_ID] = {
      category: "private",
      myPoints: 186,
      isPublic: false,
      prioritiesProfile: "platform",
    };
    patches["team-demo-bakery-cherry-gardens"] = {
      category: "business",
      myPoints: 312,
      isPublic: true,
    };
    patches["team-demo-amazon-accountability"] = {
      category: "charity",
      myPoints: 248,
      isPublic: true,
      prioritiesProfile: "union",
    };

    var changed = false;
    var next = teams.map(function (team) {
      if (!team || !team.id) return team;
      var patch = patches[team.id];
      var updated = team;
      if (patch) {
        var fill = {};
        if (!updated.category && patch.category) fill.category = patch.category;
        if (updated.isPublic === undefined && patch.isPublic !== undefined) {
          fill.isPublic = patch.isPublic;
        }
        if (!updated.prioritiesProfile && patch.prioritiesProfile) {
          fill.prioritiesProfile = patch.prioritiesProfile;
        }
        if (
          typeof updated.myPoints !== "number" &&
          typeof patch.myPoints === "number"
        ) {
          fill.myPoints = patch.myPoints;
        }
        if (Object.keys(fill).length) {
          updated = Object.assign({}, updated, fill);
          changed = true;
        }
      } else if (!updated.category && updated.isPublic === false) {
        updated = Object.assign({}, updated, { category: "private" });
        changed = true;
      }
      if (typeof updated.myPoints !== "number") {
        updated = Object.assign({}, updated, {
          myPoints: getMyPointsInTeam(updated),
        });
        changed = true;
      }
      return updated;
    });

    if (changed) writeJson(STORAGE_KEY, next);
  }

  function readNotificationsReadMap() {
    return readJson(NOTIFICATIONS_READ_KEY, {});
  }

  function getNotificationsReadAt(teamId) {
    if (!teamId) return null;
    var map = readNotificationsReadMap();
    return map[teamId] || null;
  }

  /** Marks feed + chat as seen (e.g. user opened the team page). Does not clear announcement badges. */
  function markTeamNotificationsRead(teamId) {
    if (!teamId) return;
    var map = readNotificationsReadMap();
    map[teamId] = new Date().toISOString();
    writeJson(NOTIFICATIONS_READ_KEY, map);
  }

  function readAnnouncementsReadMap() {
    return readJson(ANNOUNCEMENTS_READ_KEY, {});
  }

  function getAnnouncementsReadAt(teamId) {
    if (!teamId) return null;
    var map = readAnnouncementsReadMap();
    return map[teamId] || null;
  }

  function markTeamAnnouncementsRead(teamId) {
    if (!teamId) return;
    var map = readAnnouncementsReadMap();
    map[teamId] = new Date().toISOString();
    writeJson(ANNOUNCEMENTS_READ_KEY, map);
  }

  function itemTimestamp(item) {
    if (!item || !item.createdAt) return 0;
    var time = new Date(item.createdAt).getTime();
    return isNaN(time) ? 0 : time;
  }

  function isAwaitingUserItem(item, readTime, options) {
    if (!item || item.read === true) return false;
    options = options || {};

    if (options.includeWithoutTimestamp && readTime === 0) return true;

    var itemTime = itemTimestamp(item);
    if (itemTime > 0) return itemTime > readTime;

    return readTime === 0;
  }

  function getPendingAnnouncementCount(team) {
    if (!team || !team.id) return 0;

    var readAt = getAnnouncementsReadAt(team.id);
    var readTime = readAt ? new Date(readAt).getTime() : 0;
    if (isNaN(readTime)) readTime = 0;

    var count = 0;
    (team.announcements || []).forEach(function (item) {
      if (isAwaitingUserItem(item, readTime, { includeWithoutTimestamp: true })) {
        count++;
      }
    });
    return count;
  }

  function getPendingFeedNotificationCount(team) {
    if (!team || !team.id) return 0;

    var readAt = getNotificationsReadAt(team.id);
    var readTime = readAt ? new Date(readAt).getTime() : 0;
    if (isNaN(readTime)) readTime = 0;

    var count = 0;
    (team.posts || []).forEach(function (item) {
      if (
        item.authorId !== CURRENT_USER_ID &&
        isAwaitingUserItem(item, readTime)
      ) {
        count++;
      }
    });
    (team.messages || []).forEach(function (item) {
      if (
        item.authorId !== CURRENT_USER_ID &&
        isAwaitingUserItem(item, readTime)
      ) {
        count++;
      }
    });
    return count;
  }

  function getPendingNotificationCount(team) {
    return getPendingAnnouncementCount(team) + getPendingFeedNotificationCount(team);
  }

  var ROSTER_SLICE = 49;
  var PRIMARY_TEAM_SIZE = 50;
  var ROSTER_VERSION = 3;

  var ROSTER_FIRST = [
    "Aaliyah", "Blake", "Camila", "Darius", "Elena", "Felix", "Grace", "Hassan",
    "Iris", "Jamal", "Keiko", "Liam", "Maya", "Noah", "Olivia", "Priya",
    "Quinn", "Rosa", "Samir", "Tessa", "Uma", "Victor", "Wren", "Xavier",
    "Yara", "Zane", "Amara", "Bruno", "Celine", "Diego", "Elise", "Finn",
    "Greta", "Hugo", "Ingrid", "Jonas", "Kira", "Leo", "Mira", "Nico",
    "Opal", "Pablo", "Rina", "Stefan", "Talia", "Uri", "Vera", "Wes",
    "Ximena",
  ];

  var ROSTER_LAST = [
    "Abbott", "Bennett", "Castro", "Diaz", "Edwards", "Foster", "Garcia",
    "Hayes", "Ibrahim", "Jensen", "Khan", "Lopez", "Morales", "Nguyen",
    "Okafor", "Patel", "Quintero", "Ramos", "Silva", "Torres", "Upton",
    "Vargas", "Walsh", "Xu", "Young", "Zimmerman", "Adebayo", "Bhatia",
    "Choi", "Dubois", "Eriksen", "Fischer", "Gomez", "Hart", "Ivanov",
    "Johansson", "Kim", "Larsson", "Müller", "Nakamura", "Olsen", "Park",
    "Rossi", "Sato", "Thompson", "Ueda", "Vega", "Weber", "Yamamoto",
    "Zhang",
  ];

  var ROSTER_LAST_RANDOM = ROSTER_LAST.filter(function (name) {
    return name !== "Bennett";
  });

  var BENNETT_ROSTER_INDICES = {
    64: true,
    79: true,
  };

  var ROSTER_EMOJIS = [
    "🌟", "🔥", "🎯", "🛡️", "📢", "⚡", "🌐", "🦅", "🎨", "🔬",
    "📐", "🎵", "🏃", "🌿", "💡", "🧭", "🎪", "🪴", "🎸", "📷",
    "🚀", "🧩", "🎭", "🪁", "🧪", "📚", "🎲", "🛠️", "🌊", "🍀",
    "🦊", "🐢", "🦉", "🐝", "🌺", "🎹", "🏔️", "🧶", "🪶", "🎺",
    "🌙", "☀️", "🍎", "🧊", "🎈", "🪐", "🦋", "🐚", "🎿", "🧲",
  ];

  var ROSTER_COLORS = [
    "#2563eb", "#db2777", "#059669", "#d97706", "#dc2626", "#0891b2",
    "#4f46e5", "#000000", "#be185d", "#111111", "#ca8a04", "#ea580c",
    "#1d4ed8", "#262626", "#16a34a", "#171717", "#0284c7", "#b45309",
    "#e11d48", "#6366f1",
  ];

  var VALUES_TEAM_EXTRA = 27;
  var VALUES_AVAILABILITY_VERSION = 2;
  var AVAILABILITY_STORAGE_KEY = "starling-meeting-availability";

  /** Unique roster for "Find platforms that share our values" — not shared with other teams. */
  var VALUES_TEAM_PROFILES = [
    { first: "Jordan", last: "Hayes", city: "Denver", state: "CO", lat: 39.7392, lng: -104.9903 },
    { first: "Riley", last: "Morgan", city: "Austin", state: "TX", lat: 30.2672, lng: -97.7431 },
    { first: "Casey", last: "Brooks", city: "Seattle", state: "WA", lat: 47.6062, lng: -122.3321 },
    { first: "Dakota", last: "Reed", city: "Boston", state: "MA", lat: 42.3601, lng: -71.0589 },
    { first: "Morgan", last: "Blake", city: "Atlanta", state: "GA", lat: 33.749, lng: -84.388 },
    { first: "Taylor", last: "Shaw", city: "Phoenix", state: "AZ", lat: 33.4484, lng: -112.074 },
    { first: "Cameron", last: "Wells", city: "Portland", state: "OR", lat: 45.5152, lng: -122.6784 },
    { first: "Avery", last: "Cole", city: "Nashville", state: "TN", lat: 36.1627, lng: -86.7816 },
    { first: "Quinn", last: "Parker", city: "Minneapolis", state: "MN", lat: 44.9778, lng: -93.265 },
    { first: "Reese", last: "Hartman", city: "Miami", state: "FL", lat: 25.7617, lng: -80.1918 },
    { first: "Parker", last: "Sloan", city: "Chicago", state: "IL", lat: 41.8781, lng: -87.6298 },
    { first: "Blake", last: "Prescott", city: "San Diego", state: "CA", lat: 32.7157, lng: -117.1611 },
    { first: "Hayden", last: "Cross", city: "Philadelphia", state: "PA", lat: 39.9526, lng: -75.1652 },
    { first: "Skylar", last: "Monroe", city: "Charlotte", state: "NC", lat: 35.2271, lng: -80.8431 },
    { first: "Logan", last: "Wheeler", city: "Columbus", state: "OH", lat: 39.9612, lng: -82.9988 },
    { first: "Peyton", last: "Nash", city: "Indianapolis", state: "IN", lat: 39.7684, lng: -86.1581 },
    { first: "Emerson", last: "Tate", city: "Raleigh", state: "NC", lat: 35.7796, lng: -78.6382 },
    { first: "Finley", last: "Grant", city: "Salt Lake City", state: "UT", lat: 40.7608, lng: -111.891 },
    { first: "Rowan", last: "Mercer", city: "Kansas City", state: "MO", lat: 39.0997, lng: -94.5786 },
    { first: "Sutton", last: "Hale", city: "Pittsburgh", state: "PA", lat: 40.4406, lng: -79.9959 },
    { first: "Harlow", last: "Rivers", city: "New Orleans", state: "LA", lat: 29.9511, lng: -90.0715 },
    { first: "Lennox", last: "Marsh", city: "Albuquerque", state: "NM", lat: 35.0844, lng: -106.6504 },
    { first: "Sterling", last: "Vale", city: "Boise", state: "ID", lat: 43.615, lng: -116.2023 },
    { first: "Barrett", last: "Knox", city: "Richmond", state: "VA", lat: 37.5407, lng: -77.436 },
    { first: "Marlowe", last: "Finch", city: "Milwaukee", state: "WI", lat: 43.0389, lng: -87.9065 },
    { first: "Ellis", last: "Monroe", city: "Tucson", state: "AZ", lat: 32.2226, lng: -110.9747 },
    { first: "Sloan", last: "Barrett", city: "Honolulu", state: "HI", lat: 21.3069, lng: -157.8583 },
  ];

  var US_CITY_POOL = VALUES_TEAM_PROFILES.map(function (p) {
    return {
      city: p.city,
      state: p.state,
      lat: p.lat,
      lng: p.lng,
      label: p.city + ", " + p.state + ", United States",
    };
  });

  function americanLocationForMember(memberId) {
    var idx = hashDelegationSeed("us-loc:" + memberId) % US_CITY_POOL.length;
    var place = US_CITY_POOL[idx];
    return {
      city: place.city,
      state: place.state,
      country: "US",
      label: place.label,
      refPoint: [place.lat, place.lng],
    };
  }

  function applyValuesTeamLocations(team) {
    if (!isValuesSharingTeam(team) && !isHealthSharingTeam(team)) return false;
    if (!team.members) return false;
    var changed = false;
    team.members = team.members.map(function (member) {
      if (!member || !member.id || member.location) return member;
      changed = true;
      return Object.assign({}, member, {
        location: americanLocationForMember(member.id),
      });
    });
    return changed;
  }

  function isValuesSharingTeam(team) {
    if (!team) return false;
    if (team.id === "team-mpc6qag0") return true;
    var label = String(team.name || team.groupName || "").toLowerCase();
    return label.indexOf("share our values") !== -1 || label.indexOf("better platform") !== -1;
  }

  function isHealthSharingTeam(team) {
    if (!team) return false;
    if (team.id === "team-mtumyyxm") return true;
    if (team.prioritiesProfile === "health") return true;
    var label = String(team.name || team.groupName || "").toLowerCase();
    return label === "group health" || label.indexOf("crowdhealth") !== -1;
  }

  function isFamilySharingTeam(team) {
    if (!team) return false;
    if (team.id === "team-mtjnlhyr") return true;
    if (team.prioritiesProfile === "family") return true;
    var label = String(team.name || team.groupName || "").toLowerCase();
    return label.indexOf("cool family") !== -1;
  }

  function buildValuesTeamMember(index, joinedAt) {
    var profile = VALUES_TEAM_PROFILES[index];
    if (!profile) return null;
    var tiers = ["green", "blue", "purple", "yellow"];
    return {
      id: "u-values-" + pad(index + 1),
      name: profile.first + " " + profile.last,
      emoji: ROSTER_EMOJIS[(index + 17) % ROSTER_EMOJIS.length],
      role: "member",
      rank: "voter",
      color: ROSTER_COLORS[(index + 7) % ROSTER_COLORS.length],
      credibility: {
        tier: tiers[index % tiers.length],
        stars: (index % 7) + 1,
      },
      joinedAt: joinedAt,
      location: {
        city: profile.city,
        state: profile.state,
        country: "US",
        label: profile.city + ", " + profile.state + ", United States",
        refPoint: [profile.lat, profile.lng],
      },
    };
  }

  function buildValuesTeamAvailabilityMap(members) {
    var memberIds = members
      .map(function (m) {
        return m && m.id;
      })
      .filter(Boolean);
    var total = memberIds.length;
    var slotsByMember = {};
    memberIds.forEach(function (id) {
      slotsByMember[id] = [];
    });

    if (!total) return slotsByMember;

    function scaledCount(fraction) {
      return Math.max(1, Math.round(total * fraction));
    }

    function addSlot(memberId, key) {
      var list = slotsByMember[memberId];
      if (list.indexOf(key) === -1) list.push(key);
    }

    function assignHour(day, hour, count) {
      var n = Math.max(0, Math.min(count, total));
      var q;
      var i;
      for (q = 0; q < 4; q++) {
        var key = day + ":" + (hour * 4 + q);
        for (i = 0; i < n; i++) {
          addSlot(memberIds[i], key);
        }
      }
    }

    // Showcase windows so every heat-map legend band is visible.
    assignHour(0, 10, total); // Mon 10:00 — 100%
    if (total > 1) assignHour(5, 9, total - 1); // Sat 9:00 — ~99% (67–99%)
    assignHour(1, 14, scaledCount(0.68)); // Tue 14:00 — ~68% (67–99%)
    assignHour(2, 16, scaledCount(0.52)); // Wed 16:00 — ~52% (34–66%)
    assignHour(2, 13, scaledCount(0.35)); // Wed 13:00 — ~35% (34–66%)
    assignHour(3, 11, scaledCount(0.26)); // Thu 11:00 — ~26% (1–33%)
    assignHour(6, 20, 1); // Sun 20:00 — ~1% (1–33%)
    // Fri 3:00 left empty — 0%

    // Light personal availability elsewhere so the grid is not blank outside demos.
    memberIds.forEach(function (memberId, index) {
      var day = (index + 4) % 7;
      var hour = 18 + (index % 4);
      if (day === 4 && hour === 3) return;
      var q;
      for (q = 0; q < 4; q++) {
        addSlot(memberId, day + ":" + (hour * 4 + q));
      }
    });

    return slotsByMember;
  }

  function seedValuesTeamAvailability(team) {
    if (!isValuesSharingTeam(team) || !team.members || !team.members.length) {
      return false;
    }
    if (team.valuesAvailabilityVersion === VALUES_AVAILABILITY_VERSION) {
      return false;
    }

    var payload = {};
    try {
      var raw = localStorage.getItem(AVAILABILITY_STORAGE_KEY);
      if (raw) payload = JSON.parse(raw) || {};
    } catch (e) {
      payload = {};
    }

    var availabilityMap = buildValuesTeamAvailabilityMap(team.members);

    team.members.forEach(function (member) {
      if (!member || !member.id) return;
      payload[member.id] = {
        name: member.name || "",
        slots: availabilityMap[member.id] || [],
        updatedAt: new Date().toISOString(),
      };
    });

    try {
      localStorage.setItem(AVAILABILITY_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      return false;
    }

    team.valuesAvailabilityVersion = VALUES_AVAILABILITY_VERSION;
    return true;
  }

  var DELEGATION_VERSION = 5;
  var MIN_VOTERS_FOR_REPRESENTATIVE = 3;
  var MIN_VOTERS_FOR_SPARSE_REPRESENTATIVE = 2;
  var NON_DELEGATING_MEMBER_NAMES = {
    "priya bennett": true,
    "elise bennett": true,
  };

  var FEED_SNIPPETS = [
    "Checking in — making steady progress on my piece of the plan.",
    "Shared notes from today's working session for anyone who missed it.",
    "Flagging a small blocker early so we can unblock it together.",
    "Wrapped my task for the week — happy to pair on anything related.",
    "Posted a quick summary of what changed since our last sync.",
    "Ready to help review the next draft when the team is ready.",
    "Picked up the follow-up item we discussed in the last vote.",
    "Documented decisions from our side so the feed stays the source of truth.",
    "Volunteering to coordinate the next handoff between workstreams.",
    "Added context to the thread so newer members can catch up quickly.",
    "Confirmed availability for the upcoming milestone push.",
    "Left feedback on the latest proposal — overall looks solid.",
    "Synced with a neighbor workstream; details are in my update below.",
    "Shout-out to everyone keeping momentum — this team moves fast.",
    "Captured action items from our chat so nothing slips through.",
    "Testing the next step locally; will post results once verified.",
    "Aligned my priorities with the team roadmap for this sprint.",
    "Sharing a resource that helped me move faster on this work.",
    "Ask me if you need a second set of eyes on your piece.",
    "Closing the loop on an open question from earlier this week.",
  ];

  var HEALTH_TEAM_SIZE = 112;
  var HEALTH_FEED_VERSION = 1;

  function rosterTargetSize(team) {
    if (!team) return PRIMARY_TEAM_SIZE;
    if (isHealthSharingTeam(team)) return HEALTH_TEAM_SIZE;
    if (isValuesSharingTeam(team)) {
      return PRIMARY_TEAM_SIZE + VALUES_TEAM_EXTRA;
    }
    return PRIMARY_TEAM_SIZE;
  }

  function teamRosterOffset(teamId, teams) {
    var ids = (teams || [])
      .map(function (t) {
        return t && t.id;
      })
      .filter(Boolean)
      .sort();
    var idx = ids.indexOf(teamId);
    if (idx < 0) idx = ids.length;
    return idx * ROSTER_SLICE;
  }

  function rosterLastName(globalIndex) {
    if (BENNETT_ROSTER_INDICES[globalIndex]) return "Bennett";
    var rng = createDelegationRng(
      hashDelegationSeed("roster-last:v" + ROSTER_VERSION + ":" + globalIndex)
    );
    return ROSTER_LAST_RANDOM[
      Math.floor(rng() * ROSTER_LAST_RANDOM.length)
    ];
  }

  function buildRosterMember(globalIndex, joinedAt) {
    var first = ROSTER_FIRST[globalIndex % ROSTER_FIRST.length];
    var last = rosterLastName(globalIndex);
    var tiers = ["green", "blue", "purple", "yellow"];
    return {
      id: "u-roster-" + globalIndex,
      name: first + " " + last,
      emoji: ROSTER_EMOJIS[globalIndex % ROSTER_EMOJIS.length],
      role: "member",
      rank: "voter",
      color: ROSTER_COLORS[globalIndex % ROSTER_COLORS.length],
      credibility: {
        tier: tiers[globalIndex % tiers.length],
        stars: (globalIndex % 7) + 1,
      },
      joinedAt: joinedAt,
    };
  }

  function feedPostForMember(team, member, index) {
    return {
      id: "p-roster-" + String(team.id || "team") + "-" + member.id,
      authorId: member.id,
      text: FEED_SNIPPETS[index % FEED_SNIPPETS.length],
      createdAt: new Date(
        Date.now() - (index + 1) * 45 * 60 * 1000
      ).toISOString(),
    };
  }

  function buildHealthMember(index, joinedAt) {
    var first = ROSTER_FIRST[index % ROSTER_FIRST.length];
    var last = ROSTER_LAST[(index * 11 + 5) % ROSTER_LAST.length];
    var tiers = ["green", "blue", "purple", "yellow"];
    return {
      id: "u-health-" + pad(index + 1),
      name: first + " " + last,
      emoji: ROSTER_EMOJIS[(index + 9) % ROSTER_EMOJIS.length],
      role: "member",
      rank: "voter",
      color: ROSTER_COLORS[(index + 3) % ROSTER_COLORS.length],
      credibility: {
        tier: tiers[index % tiers.length],
        stars: (index % 7) + 1,
      },
      joinedAt: joinedAt,
      location: americanLocationForMember("u-health-" + pad(index + 1)),
    };
  }

  var HEALTH_FEED_THREADS = [
    { author: 3, hoursAgo: 86, text: "Hospital billed $48,200 for a hysterectomy quote. Our advocate got a cash price of $9,190. That is the whole point of this group — negotiate first, then ask members to fund a fair number." },
    { author: 8, hoursAgo: 85, text: "@{{3}} yes. If we fund chargemaster rates we will burn through the crowd in a month. Fair-market review has to happen before anyone is asked to send money." },
    { author: 14, hoursAgo: 84, text: "Same story on imaging. Cash price was about 1/8 of the insured rate. Members: always ask for cash, even if you like your current doctor." },
    { author: 1, hoursAgo: 72, text: "Quick reminder from the covenant draft: this is not insurance and not a promise to pay. We match members to a specific bill. If you live in CA, MA, NJ, RI, VT, or DC you still need qualifying coverage on your own." },
    { author: 21, hoursAgo: 71, text: "@{{1}} thank you. I almost treated this like a replacement for a marketplace plan. We should put that on the onboarding card, not buried in a PDF." },
    { author: 6, hoursAgo: 68, text: "I have type 2 diabetes diagnosed three years ago. Am I in, and when would related bills be shareable? I do not want to join if the crowd is covering me on day one — that is not fair to everyone else." },
    { author: 1, hoursAgo: 67, text: "@{{6}} you can join. Bills tied to a known condition wait two years, then we cap them yearly. New injuries and new events are shareable after your member share. We need that waiting period or the math fails." },
    { author: 27, hoursAgo: 66, text: "Waiting periods feel harsh until you run the numbers. One un-waited transplant would wipe a 100-person crowd. I vote we keep the two-year clock and publish it in plain language." },
    { author: 12, hoursAgo: 60, text: "ER last weekend. $7,400 bill. I paid $500 member share and uploaded the rest before I paid the hospital. Advocate is negotiating. Do not swipe a card on a $2,500+ emergency bill until the negotiator has a shot." },
    { author: 19, hoursAgo: 59, text: "@{{12}} that playbook should be a fridge magnet. Call advocate → request itemized bill → cash / prompt-pay discount → then crowdfund the remainder." },
    { author: 4, hoursAgo: 54, text: "We should hire care advocates who stay with a family, not a rotating help desk. I do not want to retell my kid's history every visit. CrowdHealth-style pairing is the hire that makes this human." },
    { author: 33, hoursAgo: 53, text: "@{{4}} plus bill negotiators who have actually coded hospital claims. Empathy is not enough when the chargemaster is fiction." },
    { author: 9, hoursAgo: 50, text: "Direct primary care in Denver is $75/month. If annual wellness can cover a DPC membership without the $500 first-dollar share, I will stop using urgent care for strep." },
    { author: 16, hoursAgo: 49, text: "@{{9}} yes. Virtual primary + DPC + talk therapy should be first-line. ER is for emergencies, not Friday night earaches." },
    { author: 22, hoursAgo: 46, text: "Prescription question: my kid's inhaler is ongoing. Sharing acute meds for 12 months I get. Maintenance forever would sink us. Discount card at the pharmacy still saves about half. Is that the rule we are writing?" },
    { author: 1, hoursAgo: 45, text: "@{{22}} that is the draft. Acute meds tied to a new event can be shared for a limited window. Long-term maintenance stays on the discount card, not the crowd." },
    { author: 7, hoursAgo: 42, text: "Maternity: treat prenatal, delivery, and postpartum as one event with a higher member share — $3,000 in the CrowdHealth model. Baby's first months are a separate member once we add them. Do not split a birth into twelve mini-bills." },
    { author: 18, hoursAgo: 41, text: "@{{7}} we are expecting in April. A single pregnancy event I can budget. Twelve invoices I cannot." },
    { author: 11, hoursAgo: 38, text: "Green/red ratings on funding requests: if a member skipped negotiation or the bill is 120%+ of fair market, mark it red. Nobody should be punished for declining a red ask. Generosity still matters — people who never fund others should not jump the line." },
    { author: 29, hoursAgo: 37, text: "@{{11}} publish the fair-market source. If we just say 'too expensive' people will smell politics. Use a real benchmark." },
    { author: 15, hoursAgo: 34, text: "Monthly cap idea: ops/advocate fee separate from the share ask. Never ask more than the cap even if a huge bill lands. Spread a $150k negotiated surgery across the crowd over time rather than blowing up someone's rent." },
    { author: 24, hoursAgo: 33, text: "@{{15}} $140-ish cap for under 55 was the number I saw on CrowdHealth. We can vote the exact cap, but a hard ceiling is how you recruit 100 people." },
    { author: 2, hoursAgo: 30, text: "Eligibility debate: tobacco and BMI cutoffs keep costs down and also exclude people who need this most. If we use them, write a path back in after 12 months tobacco-free or a documented plan. Silent bans will blow up the feed." },
    { author: 31, hoursAgo: 29, text: "@{{2}} I would rather a documented health plan than a lifetime ban. This group is supposed to help each other, not cosplay an underwriting department." },
    { author: 10, hoursAgo: 26, text: "Need a cash-pay directory. I kept my internist; she will take cash if I ask. Imaging center on the south side quotes $275 for an MRI that hospitals list at $3,000. I will add both to the doctor list this week." },
    { author: 36, hoursAgo: 25, text: "@{{10}} send the MRI place. I have a knee scoped next month and I want a number before we ask anyone to fund." },
    { author: 13, hoursAgo: 22, text: "Payment rails: I do not want a silent pool. Match me to a named member and a named bill. If we use the team vault, every transfer still needs a public matching record." },
    { author: 5, hoursAgo: 21, text: "@{{13}} agreed. Peer-to-peer or vault-with-a-ledger. No black box." },
    { author: 20, hoursAgo: 18, text: "Wellness stipend without the first-dollar share — exam, labs, well-child, dental cleaning, vision, or DPC. Catch problems early so we are not crowdfunding late-stage bills." },
    { author: 28, hoursAgo: 17, text: "Quarterly cash-pay specials like CAC scores and fasting insulin would be a culture win. Insurance ignores them. We should not." },
    { author: 17, hoursAgo: 14, text: "Hiring board is up. We need: care advocates, bill negotiators (coding/hospital billing), a help desk for uploads, and a controller who can show what we asked vs what we funded vs what we negotiated off. Transparency is the product." },
    { author: 25, hoursAgo: 13, text: "@{{17}} I can intro a negotiator who used to work denials at a hospital. She already thinks in DRGs." },
    { author: 34, hoursAgo: 10, text: "HSA note: membership fees and crowd contributions are not HSA-eligible because this is not insurance. Existing HSA dollars can still cover your member share at the doctor. Do not mix those buckets." },
    { author: 8, hoursAgo: 8, text: "First monthly report draft: 14 bills submitted, 11 marked green, $186k billed → $41k after cash negotiation, $38.2k funded by 96 members, average ask $92. I want this posted every month whether the news is good or not." },
    { author: 1, hoursAgo: 7, text: "@{{8}} post it. If we hide a bad month, people will assume the worst." },
    { author: 40, hoursAgo: 6, text: "Who is actually reviewing itemized bills? I uploaded CPT codes from my ER visit and two of them were duplicates. That is why we hire people who can read a UB-04, not just forward PDFs." },
    { author: 23, hoursAgo: 5, text: "Virtual talk therapy through a contracted network should be shareable. Mental health skipped is how you get worse medical bills later." },
    { author: 38, hoursAgo: 4, text: "I am in. Inviting two neighbors who are cash-pay already. We need enough members that one surgery is a round number, not a crisis." },
    { author: 44, hoursAgo: 3, text: "Cosmetic, fertility, and experimental stuff stay off the crowd. Say it once in the covenant so we are not arguing case-by-case in this feed." },
    { author: 26, hoursAgo: 2, text: "Planned knee replacement: advocate is shopping three surgery centers. Range so far $11,800–$22,400 cash. We fund after we pick, not before. That is the planned-care playbook." },
    { author: 48, hoursAgo: 1.5, text: "@{{26}} pick quality, not only the floor. A cheap revision costs the crowd more." },
    { author: 52, hoursAgo: 1, text: "New here. Paid my member share at urgent care today ($180 cash). Did not submit because it was under the $500. That is working as designed, right?" },
    { author: 1, hoursAgo: 0.8, text: "@{{52}} right. Under the member share you just pay cash and move on. Upload only when the event crosses the line after a fair price." },
    { author: 61, hoursAgo: 0.5, text: "We crossed 100 members. That is the minimum for spreading a negotiated six-figure emergency. Recruiting is not marketing fluff — it is the math." },
  ];

  var HEALTH_ANNOUNCEMENTS = [
    {
      id: "a-health-1",
      title: "Group Health is a sharing circle, not insurance",
      text: "This group helps members cover medical bills after cash-pay discounts. It is not a policy, not a guarantee, and not Minimum Essential Coverage. Read the covenant before you invite anyone.",
      hoursAgo: 90,
    },
    {
      id: "a-health-2",
      title: "Call an advocate before you pay a large bill",
      text: "For emergencies over about $2,500, message an advocate before you pay. For planned labs, imaging, or surgery, we shop cash prices first. Then the crowd funds a fair remainder after your member share.",
      hoursAgo: 40,
    },
    {
      id: "a-health-3",
      title: "Hiring: care advocates and bill negotiators",
      text: "We need people who will stay with a family, and people who have worked hospital billing or medical coding. Help-desk and a controller come next so every month we publish asked / funded / negotiated-off.",
      hoursAgo: 16,
    },
    {
      id: "a-health-4",
      title: "First funding report is in the feed",
      text: "Green requests only. Fair-market review before anyone is asked to send money. If you did not contribute this month, you can still stay — but chronic non-funding will affect how we prioritize your next ask.",
      hoursAgo: 7,
    },
  ];

  var FAMILY_FEED_VERSION = 1;
  var FAMILY_FEED_THREADS = [
    {
      authorId: "u-self",
      hoursAgo: 54,
      text: "Family decision for 2027: where do we actually want to go on vacation? I am putting Japan, Portugal, and a US national-parks loop on the table. We pick one trip, not three half-plans.",
    },
    {
      authorId: "u-family-alex",
      hoursAgo: 53,
      text: "Japan if we go in late March for cherry season. Two weeks, one city plus one countryside stay. I will price flights vs a national-parks van rental before we vote.",
    },
    {
      authorId: "u-family-jordan",
      hoursAgo: 52,
      text: "Portugal is easier with the kids — time zone, food, trains. Lisbon + Porto + a week in the Algarve. I do not want a trip that is only airports and temples.",
    },
    {
      authorId: "u-family-riley",
      hoursAgo: 51,
      text: "National parks if we want the dogs to come. Zion, Grand Canyon, then a cabin. Cheaper, but that is not a rest-vacation. Say which kind of trip this is.",
    },
    {
      authorId: "u-family-sam",
      hoursAgo: 50,
      text: "School calendar: spring break 2027 is April 5–16. If Japan is cherry blossoms we may need to pull two extra days. I am fine with that if we book by November.",
    },
    {
      authorId: "u-self",
      hoursAgo: 42,
      text: "Neighbor's new fence is over our survey pins by about a foot, and their downspout is dumping onto our walk. I want a property lawyer to send a letter before we talk over the hedge again. Anyone against hiring that?",
    },
    {
      authorId: "u-family-alex",
      hoursAgo: 41,
      text: "Hire the lawyer. Last time we 'kept it friendly' we paid to recut the hedge twice. Get the survey out of the filing cabinet first so we are not guessing.",
    },
    {
      authorId: "u-family-jordan",
      hoursAgo: 36,
      text: "Refrigerator is leaking again and the freezer door will not seal. Repair quote vs a new one — can someone get two appliance techs out this week? Milk is living on the porch.",
    },
    {
      authorId: "u-family-sam",
      hoursAgo: 35,
      text: "I can be home Thursday 10–2 for the appliance tech. If the compressor is shot I vote we replace. We already repaired this once.",
    },
    {
      authorId: "u-self",
      hoursAgo: 30,
      text: "Solar: three installers will quote this month. We need to decide battery vs panels-only, and whether we reroof first. Putting a leaking roof under new panels is how you pay twice.",
    },
    {
      authorId: "u-family-riley",
      hoursAgo: 29,
      text: "Reroof first. The flashing around the chimney already failed once. Solar rebate is not worth a wet attic.",
    },
    {
      authorId: "u-family-alex",
      hoursAgo: 24,
      text: "Can we hire an at-home barber for the first Sunday of each month? Five people, one hour, no Saturday shop trip. I found two people who will come to the house.",
    },
    {
      authorId: "u-family-jordan",
      hoursAgo: 23,
      text: "Yes to the barber. Also put piano teacher and tutors on the same 'people who come here' list. We are losing evenings to driving.",
    },
    {
      authorId: "u-family-sam",
      hoursAgo: 20,
      text: "Thanksgiving: we host if we hire a caterer for the main dishes and a cleaner the day before. I am not cooking for 18 and then scrubbing the house.",
    },
    {
      authorId: "u-self",
      hoursAgo: 18,
      text: "Estate stuff: the will still names the old guardian. We need an estate lawyer before the reunion so this is not a hallway conversation. Guardianship, house, and the accounts — one appointment.",
    },
    {
      authorId: "u-family-riley",
      hoursAgo: 16,
      text: "Please add visiting help for Dad to the list. A few hours a week for meds and rides. I can interview agencies if someone else handles the will appointment.",
    },
    {
      authorId: "u-family-alex",
      hoursAgo: 12,
      text: "Minivan: check-engine light is back and inspection is due. Mechanic first, then we decide if this is the year we replace it. Do not keep stacking $800 surprises.",
    },
    {
      authorId: "u-family-jordan",
      hoursAgo: 10,
      text: "Sunday dinners: rotate cooking or we hire a meal service for weeknights only. I am burned out on 6 p.m. panic. Vote: rotate, meal kit, or cook twice a week and leftovers.",
    },
    {
      authorId: "u-family-sam",
      hoursAgo: 8,
      text: "Family portrait before the holidays — photographer in the backyard, digital files in the contract. Grandma asked again and I would rather schedule it than keep saying soon.",
    },
    {
      authorId: "u-self",
      hoursAgo: 6,
      text: "Proposed vote for next week: (1) 2027 trip shortlist, (2) lawyer for the neighbor, (3) fridge repair vs replace, (4) solar after roof. Put objections in this thread so we are not deciding in the driveway.",
    },
    {
      authorId: "u-family-riley",
      hoursAgo: 4,
      text: "I am in for that vote. Also locksmith to rekey after the lost keys — that is a one-hour hire, not a family meeting.",
    },
    {
      authorId: "u-family-alex",
      hoursAgo: 2,
      text: "Tree over the driveway has to come down before ice season. Licensed arborist only. I will get two quotes if someone will be home to meet them.",
    },
    {
      authorId: "u-family-jordan",
      hoursAgo: 1,
      text: "I can be here Saturday morning for the arborist. Vacation: if we cannot agree by November I vote Portugal as the default so we stop looping.",
    },
  ];

  var FAMILY_ANNOUNCEMENTS = [
    {
      id: "a-family-1",
      title: "2027 vacation is on the agenda",
      text: "Japan, Portugal, or a national-parks loop. One trip. Put your real constraints (school, budget, dogs, grandparents) in the feed before we vote.",
      hoursAgo: 54,
    },
    {
      id: "a-family-2",
      title: "House hires this season",
      text: "Fridge, roof/solar, plumber, electrician, and the neighbor fence are the first wave. If you already have a name of someone you trust, post it.",
      hoursAgo: 28,
    },
    {
      id: "a-family-3",
      title: "People who come to the house",
      text: "Barber, cleaner, tutors, piano, and pet sitter should be standing household help — not a new search every month.",
      hoursAgo: 11,
    },
  ];

  var HEALTH_CONSTITUTION_VERSION = 1;
  var HEALTH_CONSTITUTION = [
    "# Constitution of Group Health",
    "",
    "Adopted 16 September 2026.",
    "",
    "We, the members of Group Health, form a voluntary circle to help one another pay for needed medical care after a cash price is found. We do this as neighbors, not as an insurer. No member is guaranteed payment. This document is our covenant with each other. It is not legal advice, an insurance policy, or a promise that any bill will be paid.",
    "",
    "## Article I — Name and purpose",
    "",
    "1. The name of this group is **Group Health**.",
    "2. Our purpose is to:",
    "   - help members obtain cash-pay and direct-primary-care prices;",
    "   - review bills for legitimacy and a fair market rate;",
    "   - invite members to send money to a specific person with a shareable need; and",
    "   - hire advocates and negotiators so families are not left alone with hospital billing.",
    "3. We exist to share medical expenses among willing members. We do not sell insurance, underwrite risk, or operate a silent claims pool.",
    "",
    "## Article II — This is not insurance",
    "",
    "1. Group Health is **voluntary peer-to-peer medical sharing**. Membership is not an insurance policy, a health plan, or a contract to pay claims.",
    "2. No officer, advocate, or vote can guarantee that a bill will be funded. Members decide whether to send money. A green rating is a recommendation, not a promise.",
    "3. This membership does **not** satisfy Minimum Essential Coverage or any state individual-coverage mandate. Members in mandate states — including California, Massachusetts, New Jersey, Rhode Island, Vermont, and the District of Columbia — must keep qualifying coverage on their own.",
    "4. Members remain responsible for their own medical bills, taxes, and any coverage the law requires of them.",
    "",
    "## Article III — Membership",
    "",
    "1. Membership is by invitation or application, subject to this constitution and to votes of the group.",
    "2. Applicants shall disclose known medical conditions, current treatment, and recent major care so waiting periods can be applied honestly. Concealing a known condition is grounds for denying a related share or ending membership.",
    "3. Members shall:",
    "   - pay the published operations fee while they remain in the group;",
    "   - keep a receiving account ready so others can send them money;",
    "   - notify their care advocate before paying a large emergency bill when they are able;",
    "   - shop cash prices for planned care; and",
    "   - contribute, when they can, to green-rated sharing requests.",
    "4. Households may include a spouse or partner and dependent children on one membership. A newborn becomes a separate member event once added to the roster.",
    "5. The group may close enrollment when the roster is large enough to spread large bills, or open it again by ordinary vote.",
    "",
    "## Article IV — Money we ask of one another",
    "",
    "1. Each month has two published figures, kept separate:",
    "   - an **operations fee**, which pays advocates, negotiators, tools, and administration; and",
    "   - a **sharing ask**, which is money members may send to a person with a bill, never above the published monthly cap.",
    "2. The operations fee is not a premium and does not buy a right to payment.",
    "3. The first dollars of each shareable event are the member's own **member share**: **$500** per event, or **$3,000** for a maternity event. Amounts above the member share may be presented to the group after fair-price review.",
    "4. Changing the operations fee, monthly cap, or member share requires an amendment under Article XIII.",
    "5. A member who skips the operations fee may be paused from receiving shares until they are current. Chronic refusal to fund green requests may be weighed when the group prioritizes that member's next ask. Inability to pay is not, by itself, a reason to expel someone.",
    "",
    "## Article V — Sharing requests",
    "",
    "1. A member (or their advocate) submits a sharing request with the bill, the cash or negotiated price, and a short account of the care.",
    "2. Requests are reviewed for (a) membership and waiting-period eligibility, (b) a real medical need, and (c) a fair market cash rate rather than a chargemaster sticker price.",
    "3. After review, a request is rated **green** (worthy of funding at the reviewed amount) or **red** (do not fund as presented). Red ratings shall state why.",
    "4. Only green amounts are published as the monthly sharing ask. Members send money to the named member, not into an undifferentiated pool.",
    "5. If negotiated savings arrive after funding has begun, the member shall report them. Surplus may be returned or applied to that member's next eligible need, as the monthly report records.",
    "",
    "## Article VI — Waiting periods and prior conditions",
    "",
    "1. Care for a condition that was already known, or under treatment, when the member joined is not shareable until **two years** of continuous membership have passed.",
    "2. After that wait, sharing for a prior condition is subject to a published yearly cap, which the group shall set by ordinary vote and post with the monthly figures.",
    "3. Accidents and new illnesses that begin after the join date are not prior conditions.",
    "4. The group may offer a longer wait, a surcharge, or a decline if an applicant's history would overwhelm a small roster. Those terms shall be written before the person joins.",
    "",
    "## Article VII — What we share and what we do not",
    "",
    "1. We aim to share medically necessary care after a cash or negotiated price: doctor visits, imaging, surgery, hospital and emergency care, acute prescriptions tied to a health event, maternity as defined in Article XI, and the wellness amount in Article X.",
    "2. We do **not** share:",
    "   - cosmetic care;",
    "   - fertility treatment or elective family-planning procedures;",
    "   - experimental or unproven treatment;",
    "   - injuries from illegal activity, or bills the member will not document;",
    "   - long-term maintenance medications (those stay on a discount card); or",
    "   - charges above a fair cash rate that the member declined to negotiate.",
    "3. The group may add or narrow this list only by amending this constitution.",
    "",
    "## Article VIII — How money moves",
    "",
    "1. Sharing is **member to member**. Contributors are matched to a specific bill. We will not quietly pool funds and pay claims from a hidden reserve.",
    "2. If the team vault is used, every transfer shall still name the receiving member and the bill on a public matching record.",
    "3. Each member shall open or designate a receiving account when they join, so a share can be sent without delay.",
    "4. Operations fees may be held by the group to pay staff and tools. Sharing money is not to be commingled with the operations account.",
    "",
    "## Article IX — Care advocates and bill negotiators",
    "",
    "1. Every member shall be paired with a **care advocate** who stays with that family: one person who knows their story, helps find cash-pay doctors, and walks bills through review.",
    "2. **Bill negotiators** (people with hospital billing or coding experience, with legal backup when needed) work the invoice before the crowd is asked to fund. Their job is a cash price, not a network discount.",
    "3. There is no insurance network. Members may keep their doctor if that doctor will quote and accept a cash price.",
    "4. Hiring, firing, and pay for these roles follow Articles XII and XIII and the group's hire votes.",
    "",
    "## Article X — Pharmacy, virtual care, and wellness",
    "",
    "1. Members receive a prescription discount card. Acute medications tied to a shareable event may be shared for up to twelve months. Maintenance drugs are not a crowd expense.",
    "2. Licensed virtual primary care, urgent care, and talk therapy shall be made available in member states and are shareable so everyday needs do not default to an emergency room.",
    "3. Each membership year, the group shall share a modest **wellness amount** — an exam, labs, well-child visit, gynecology visit, dental cleaning, vision exam, or a direct-primary-care membership fee — **without** first applying the $500 member share, so people get ordinary care before a crisis.",
    "",
    "## Article XI — Emergencies, planned care, and maternity",
    "",
    "1. **Emergency.** If a bill will be large, the member or a family member should notify the advocate before paying when they reasonably can. The negotiator then works the bill. Funding follows green review; members should not wire money to a hospital on a first sticker price.",
    "2. **Planned care.** Shop and pre-negotiate a cash price. The crowd is asked to fund a known amount before the procedure when time allows.",
    "3. **Maternity.** Prenatal care, delivery, and postpartum care for one pregnancy are a **single event** with the $3,000 member share. Newborn wellness after the baby is added to the roster is a separate member event.",
    "",
    "## Article XII — Officers, staff, and hires",
    "",
    "1. Ranks on Starling (voter, representative, community representative, senior representative, president) describe how people delegate. They do not create an insurance company or a board with power to bind the crowd to pay a claim.",
    "2. The founding president is the member who created this group. Succession, removal, and new officers are decided by the voting rules in Article XIII.",
    "3. Paid roles the group intends to fill, in order of need: care advocates; bill negotiators; help desk; and a controller who publishes the monthly asked / funded / negotiated-off report.",
    "4. No hire is made from sharing money. Staff are paid from the operations fee or a separate, voted appropriation.",
    "",
    "## Article XIII — Decision-making and amendments",
    "",
    "1. Ordinary decisions use **fist-to-five**. A vote stays open **three days** unless the group votes a different window for that decision.",
    "2. Members may vote directly or delegate under Starling's ranks. Delegation never silences a member who chooses to vote themselves.",
    "3. **Ordinary votes** cover hiring, the yearly prior-condition cap, playbooks, directories, and day-to-day sharing process, so long as they do not contradict this constitution.",
    "4. **Amendments** to this constitution require a fist-to-five vote that remains open at least three days, plus a written summary of the change in the constitution history. The editor on Starling is the official text.",
    "5. If a vote is tied or unclear, the president may call a second three-day vote. The president may not amend this constitution alone.",
    "",
    "## Article XIV — Records, reports, and privacy",
    "",
    "1. Each month the controller (or, until hired, the president) shall publish what was **asked**, what was **funded**, and what was **negotiated off**.",
    "2. Medical detail beyond what is needed to rate a bill stays with the member and their advocate. Sharing posts should not include diagnoses a member wants kept quiet.",
    "3. Members may inspect the matching record for money they sent or received.",
    "",
    "## Article XV — Disputes, leaving, and dissolution",
    "",
    "1. A member who disagrees with a rating or a wait may ask for a written review, then a three-day vote of the group. The vote decides the share; it still does not compel any individual to send money.",
    "2. A member may leave at any time. Operations fees already paid are not refunded. Open green requests involving that member are closed or reassigned by vote.",
    "3. The group may end a membership for fraud, concealment of a prior condition, or abuse of staff or members, after a three-day vote.",
    "4. To dissolve Group Health, members shall vote, pay any contracted staff through the notice period from operations funds, finish or cancel open green requests in the open, and then close the operations account. Sharing money in transit belongs to the named receiving member, not to the treasury.",
  ].join("\n");

  function isStubConstitution(text) {
    var t = String(text || "").trim();
    if (!t) return true;
    return t.indexOf("Describe the team's name and primary purpose") !== -1;
  }

  function seedHealthConstitution(team) {
    if (!isHealthSharingTeam(team)) return false;
    if (!isStubConstitution(team.constitution) && team.healthConstitutionVersion === HEALTH_CONSTITUTION_VERSION) {
      return false;
    }
    if (!isStubConstitution(team.constitution) && !team.healthConstitutionVersion) {
      return false;
    }
    team.constitution = HEALTH_CONSTITUTION;
    team.constitutionUpdatedAt = team.constitutionUpdatedAt || "2026-09-16T12:00:00.000Z";
    team.healthConstitutionVersion = HEALTH_CONSTITUTION_VERSION;
    if (!Array.isArray(team.constitutionHistory)) team.constitutionHistory = [];
    var alreadyLogged = team.constitutionHistory.some(function (entry) {
      return entry && entry.id === "rev-health-founding";
    });
    if (!alreadyLogged) {
      team.constitutionHistory.push({
        id: "rev-health-founding",
        text: "",
        authorName: "Group Health",
        timestamp: team.constitutionUpdatedAt,
        summary: "Adopted founding constitution for medical sharing.",
      });
    }
    return true;
  }

  function healthMemberByIndex(members, index) {
    if (!members || !members.length) return null;
    var i = index % members.length;
    if (i < 0) i += members.length;
    if (members[i] && members[i].id === CURRENT_USER_ID && members.length > 1) {
      i = (i + 1) % members.length;
    }
    return members[i] || null;
  }

  function fillHealthNameTokens(text, members) {
    return String(text || "").replace(/\{\{(\d+)\}\}/g, function (_, raw) {
      var member = healthMemberByIndex(members, parseInt(raw, 10));
      if (!member) return "a member";
      return String(member.name || "a member").split(" ")[0];
    });
  }

  function seedHealthCommunity(team, members) {
    if (!isHealthSharingTeam(team) || !members || !members.length) return false;
    var changed = false;
    if (team.healthFeedVersion !== HEALTH_FEED_VERSION) {
      var kept = (team.posts || []).filter(function (post) {
        return post && post.id && String(post.id).indexOf("p-health-") !== 0;
      });
      var seeded = HEALTH_FEED_THREADS.map(function (row, index) {
        var author = healthMemberByIndex(members, row.author);
        return {
          id: "p-health-" + (index + 1),
          authorId: author && author.id ? author.id : CURRENT_USER_ID,
          text: fillHealthNameTokens(row.text, members),
          createdAt: new Date(Date.now() - row.hoursAgo * 60 * 60 * 1000).toISOString(),
        };
      }).sort(function (a, b) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      team.posts = seeded.concat(kept);
      team.messages = HEALTH_FEED_THREADS.slice(-18).map(function (row, index) {
        var author = healthMemberByIndex(members, row.author);
        return {
          id: "m-health-" + (index + 1),
          authorId: author && author.id ? author.id : CURRENT_USER_ID,
          text: fillHealthNameTokens(row.text, members),
          createdAt: new Date(Date.now() - row.hoursAgo * 60 * 60 * 1000).toISOString(),
        };
      });
      team.announcements = HEALTH_ANNOUNCEMENTS.map(function (row) {
        return {
          id: row.id,
          title: row.title,
          text: row.text,
          createdAt: new Date(Date.now() - row.hoursAgo * 60 * 60 * 1000).toISOString(),
        };
      });
      team.healthFeedVersion = HEALTH_FEED_VERSION;
      changed = true;
    }
    return changed;
  }

  function familyMemberById(members, authorId) {
    var list = members || [];
    var found = list.find(function (member) {
      return member && member.id === authorId;
    });
    if (found) return found;
    return list.find(function (member) {
      return member && member.id === CURRENT_USER_ID;
    }) || null;
  }

  function seedFamilyCommunity(team) {
    if (!isFamilySharingTeam(team)) return false;
    var changed = false;
    if (team.prioritiesProfile !== "family") {
      team.prioritiesProfile = "family";
      changed = true;
    }
    if (
      window.StarlingPriorities &&
      typeof window.StarlingPriorities.ensurePriorities === "function"
    ) {
      var beforePriorityCount = (team.priorities || []).length;
      window.StarlingPriorities.ensurePriorities(team);
      if ((team.priorities || []).length !== beforePriorityCount) changed = true;
    }
    if (team.familyFeedVersion !== FAMILY_FEED_VERSION) {
      var members = team.members || [];
      var kept = (team.posts || []).filter(function (post) {
        return post && post.id && String(post.id).indexOf("p-family-") !== 0;
      });
      var seeded = FAMILY_FEED_THREADS.map(function (row, index) {
        var author = familyMemberById(members, row.authorId);
        return {
          id: "p-family-" + (index + 1),
          authorId: author && author.id ? author.id : CURRENT_USER_ID,
          text: row.text,
          createdAt: new Date(Date.now() - row.hoursAgo * 60 * 60 * 1000).toISOString(),
        };
      }).sort(function (a, b) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      team.posts = seeded.concat(kept);
      team.announcements = FAMILY_ANNOUNCEMENTS.map(function (row) {
        return {
          id: row.id,
          title: row.title,
          text: row.text,
          createdAt: new Date(Date.now() - row.hoursAgo * 60 * 60 * 1000).toISOString(),
        };
      });
      team.familyFeedVersion = FAMILY_FEED_VERSION;
      changed = true;
    }
    return changed;
  }

  function preserveSelfMember(team, joinedAt) {
    var existing = (team.members || []).find(function (m) {
      return m && m.id === CURRENT_USER_ID;
    });
    if (existing) {
      return Object.assign({}, existing, {
        joinedAt: existing.joinedAt || joinedAt,
      });
    }
    return {
      id: CURRENT_USER_ID,
      name: "You",
      emoji: "🐦",
      role: "founder",
      rank: "president",
      color: "#000000",
      joinedAt: joinedAt,
    };
  }

  function memberIdsMatch(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    var sortedA = a
      .map(function (m) {
        return m && m.id;
      })
      .filter(Boolean)
      .sort()
      .join("|");
    var sortedB = b
      .map(function (m) {
        return m && m.id;
      })
      .filter(Boolean)
      .sort()
      .join("|");
    return sortedA === sortedB;
  }

  function hashDelegationSeed(str) {
    var h = 2166136261;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createDelegationRng(seed) {
    var state = seed >>> 0;
    return function next() {
      state = (state + 0x6d2b79f5) | 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffleWithRng(arr, rng) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function isNonDelegatingMember(member) {
    if (!member || !member.name) return false;
    return !!NON_DELEGATING_MEMBER_NAMES[String(member.name).trim().toLowerCase()];
  }

  function countDelegatorsTo(delegates, targetId, voterIds) {
    var count = 0;
    Object.keys(delegates).forEach(function (fromId) {
      if (delegates[fromId] !== targetId) return;
      if (voterIds[fromId]) count++;
    });
    return count;
  }

  /**
   * Voters stand alone or delegate upward. Representatives receive 3+ voters,
   * except one sparse representative who represents exactly 2 voters.
   * Representatives delegate to community reps; community reps delegate to senior reps.
   */
  function seedTeamDelegationHierarchy(team) {
    if (isUserCreatedTeam(team) && !isHealthSharingTeam(team)) return false;
    if (!team || !team.members || team.members.length < 8) return false;
    migrateDelegatesToByContext(team);
    var seededContextCount = Object.keys(
      (team.delegatesByContext && team.delegatesByContext.hires) || {}
    ).length;
    if (
      team.delegationVersion === DELEGATION_VERSION &&
      seededContextCount >= 10
    ) {
      return false;
    }

    var membersById = {};
    var fixedIndependent = [];
    var poolEligible = [];
    team.members.forEach(function (member) {
      if (!member || !member.id) return;
      membersById[member.id] = member;
      if (member.id === CURRENT_USER_ID) return;
      if (isNonDelegatingMember(member)) {
        fixedIndependent.push(member);
      } else {
        poolEligible.push(member);
      }
    });

    var n = poolEligible.length;
    if (n < 7) return false;

    var rng = createDelegationRng(
      hashDelegationSeed(team.id + ":delegation:v" + DELEGATION_VERSION)
    );
    var shuffled = shuffleWithRng(poolEligible, rng);

    var repCount = Math.max(4, Math.min(10, Math.round(n * 0.14))) + 1;
    var communityRepCount = Math.max(2, Math.min(4, Math.round(n * 0.05)));
    var seniorRepCount = Math.max(1, Math.min(2, Math.round(n * 0.025)));
    var roleHolderCount = repCount + communityRepCount + seniorRepCount;

    function minVotersNeededForReps(count) {
      if (count <= 0) return 0;
      return (
        (count - 1) * MIN_VOTERS_FOR_REPRESENTATIVE +
        MIN_VOTERS_FOR_SPARSE_REPRESENTATIVE
      );
    }

    while (roleHolderCount > n - minVotersNeededForReps(repCount)) {
      repCount = Math.max(4, repCount - 1);
      roleHolderCount = repCount + communityRepCount + seniorRepCount;
    }

    var representatives = shuffled.slice(0, repCount);
    var sparseRep = representatives[representatives.length - 1];
    var sparseRepIds = {};
    if (sparseRep && sparseRep.id) sparseRepIds[sparseRep.id] = true;

    function minVotersForRep(repId) {
      return sparseRepIds[repId]
        ? MIN_VOTERS_FOR_SPARSE_REPRESENTATIVE
        : MIN_VOTERS_FOR_REPRESENTATIVE;
    }
    var communityReps = shuffled.slice(repCount, repCount + communityRepCount);
    var seniorReps = shuffled.slice(
      repCount + communityRepCount,
      roleHolderCount
    );
    var remainder = shuffled.slice(roleHolderCount);

    var repIds = {};
    var communityRepIds = {};
    var seniorRepIds = {};
    representatives.forEach(function (member) {
      repIds[member.id] = true;
    });
    communityReps.forEach(function (member) {
      communityRepIds[member.id] = true;
    });
    seniorReps.forEach(function (member) {
      seniorRepIds[member.id] = true;
    });

    var independentCount = Math.max(
      4,
      Math.min(
        remainder.length - minVotersNeededForReps(repCount),
        Math.floor(remainder.length * 0.28)
      )
    );
    if (independentCount < 0) independentCount = 0;

    var independent = fixedIndependent.concat(remainder.slice(0, independentCount));
    var delegatingVoters = remainder.slice(independentCount);
    var independentIds = {};
    independent.forEach(function (member) {
      independentIds[member.id] = true;
    });

    var voterIds = {};
    delegatingVoters.forEach(function (member) {
      voterIds[member.id] = true;
    });

    var delegates = {};
    var voterOrder = shuffleWithRng(delegatingVoters, rng);
    voterOrder.forEach(function (voter, index) {
      delegates[voter.id] = representatives[index % repCount].id;
    });

    function voterCountForRep(repId) {
      return countDelegatorsTo(delegates, repId, voterIds);
    }

    representatives.forEach(function (rep) {
      while (voterCountForRep(rep.id) < minVotersForRep(rep.id)) {
        var donor = null;
        var di;
        for (di = 0; di < independent.length; di++) {
          if (
            independentIds[independent[di].id] &&
            !isNonDelegatingMember(independent[di])
          ) {
            donor = independent[di];
            break;
          }
        }

        if (donor) {
          independentIds[donor.id] = false;
          voterIds[donor.id] = true;
          delegates[donor.id] = rep.id;
          voterOrder.push(donor);
          continue;
        }

        var fullestRep = null;
        var fullestCount = minVotersForRep(rep.id);
        representatives.forEach(function (candidate) {
          var count = voterCountForRep(candidate.id);
          if (count > fullestCount) {
            fullestCount = count;
            fullestRep = candidate;
          }
        });

        if (!fullestRep || fullestRep.id === rep.id) break;

        var movable = null;
        for (di = 0; di < voterOrder.length; di++) {
          if (delegates[voterOrder[di].id] === fullestRep.id) {
            movable = voterOrder[di];
            break;
          }
        }
        if (!movable) break;
        delegates[movable.id] = rep.id;
      }
    });

    if (sparseRep && sparseRep.id) {
      while (voterCountForRep(sparseRep.id) > MIN_VOTERS_FOR_SPARSE_REPRESENTATIVE) {
        var sparseMovable = null;
        var si;
        for (si = 0; si < voterOrder.length; si++) {
          if (delegates[voterOrder[si].id] === sparseRep.id) {
            sparseMovable = voterOrder[si];
            break;
          }
        }
        if (!sparseMovable) break;

        var sparseTarget = null;
        var sparseFewest = Infinity;
        representatives.forEach(function (candidate) {
          if (sparseRepIds[candidate.id]) return;
          var sparseCount = voterCountForRep(candidate.id);
          if (sparseCount < sparseFewest) {
            sparseFewest = sparseCount;
            sparseTarget = candidate;
          }
        });
        if (!sparseTarget) break;
        delegates[sparseMovable.id] = sparseTarget.id;
      }
    }

    representatives.forEach(function (rep, index) {
      if (isNonDelegatingMember(rep)) return;
      if (rng() < 0.72) {
        delegates[rep.id] = communityReps[index % communityRepCount].id;
      }
    });

    communityReps.forEach(function (communityRep, index) {
      if (isNonDelegatingMember(communityRep)) return;
      if (rng() < 0.65) {
        delegates[communityRep.id] = seniorReps[index % seniorRepCount].id;
      }
    });

    fixedIndependent.forEach(function (member) {
      delete delegates[member.id];
    });

    team.delegatesByContext = emptyDelegatesByContext();
    DELEGATION_CONTEXTS.forEach(function (ctx) {
      team.delegatesByContext[ctx.id] = Object.assign({}, delegates);
    });
    team.delegates = Object.assign({}, delegates);
    team.delegationVersion = DELEGATION_VERSION;
    applyComputedMemberRanks(team);
    return true;
  }

  function isDemoSeedTeam(team) {
    if (!team) return false;
    if (team.source === "demo-seed" || team.source === "canonical-seed") return true;
    if (DEMO_TEAM_IDS.indexOf(team.id) !== -1) return true;
    if (team.id === CANONICAL_DONOVAN_TEAM_ID) return true;
    return false;
  }

  function isSoloFounderTeam(team) {
    if (!team || isDemoSeedTeam(team) || isValuesSharingTeam(team)) return false;
    var members = team.members || [];
    if (members.length !== 1) return false;
    var self = members.find(function (member) {
      return member && member.id === CURRENT_USER_ID;
    });
    if (!self) return false;
    if (self.role === "founder" || self.rank === "president") return true;
    if (team.role === "founder") return true;
    return false;
  }

  function isUserCreatedTeam(team) {
    if (!team) return false;
    if (team.source === "created") return true;
    if (
      team.source === "joined" ||
      team.source === "demo-seed" ||
      team.source === "canonical-seed"
    ) {
      return false;
    }
    return isSoloFounderTeam(team);
  }

  function normalizeUserCreatedTeamMetadata(team) {
    if (!isUserCreatedTeam(team)) return false;
    var changed = false;
    if (team.source !== "created") {
      team.source = "created";
      changed = true;
    }
    if (!team.emptyTeamInitialized) {
      team.emptyTeamInitialized = true;
      changed = true;
    }
    if (!team.priorities) {
      team.priorities = [];
      changed = true;
    }
    if (team.rosterSeeded) {
      team.rosterSeeded = false;
      delete team.rosterVersion;
      changed = true;
    }
    if ((team.members || []).length === 1 && team.memberCount !== 1) {
      team.memberCount = 1;
      changed = true;
    }
    return changed;
  }

  function userCreatedTeamNeedsSanitize(team) {
    if (!isUserCreatedTeam(team) || team.emptyTeamInitialized) return false;
    if ((team.members || []).length > 1) return true;
    if ((team.posts || []).length) return true;
    if ((team.announcements || []).length) return true;
    if (team.delegates && Object.keys(team.delegates).length) return true;
    if (
      team.delegatesByContext &&
      DELEGATION_CONTEXTS.some(function (ctx) {
        return Object.keys(team.delegatesByContext[ctx.id] || {}).length > 0;
      })
    ) {
      return true;
    }
    if (team.rosterSeeded) return true;
    if (team.priorities && team.priorities.length) return true;
    if (team.schedule && team.schedule.tasks) {
      var scheduleKeys = Object.keys(team.schedule.tasks);
      if (scheduleKeys.length) return true;
    }
    return false;
  }

  function sanitizeUserCreatedTeam(team) {
    if (!isUserCreatedTeam(team)) return false;
    if (isHealthSharingTeam(team)) return false;
    if (isFamilySharingTeam(team)) return false;

    if (userCreatedTeamNeedsSanitize(team)) {
      var joinedAt = team.joinedAt || new Date().toISOString();
      team.members = [preserveSelfMember(team, joinedAt)];
      team.memberCount = 1;
      team.posts = [];
      team.announcements = [];
      team.delegates = {};
      team.delegatesByContext = emptyDelegatesByContext();
      delete team.delegationVersion;
      team.priorities = [];
      team.rosterSeeded = false;
      delete team.rosterVersion;
      delete team.schedule;
      team.emptyTeamInitialized = true;
      return true;
    }

    var changed = false;
    if (!team.emptyTeamInitialized) {
      team.emptyTeamInitialized = true;
      changed = true;
    }
    if (!team.priorities) {
      team.priorities = [];
      changed = true;
    }
    return changed;
  }

  function seedTeamRoster(team, teams) {
    if (!team || !team.id) return false;
    if (isUserCreatedTeam(team) && !isHealthSharingTeam(team)) return false;

    var target = rosterTargetSize(team);
    var offset = teamRosterOffset(team.id, teams || []);
    var joinedAt = team.joinedAt || new Date().toISOString();
    var nextMembers = [preserveSelfMember(team, joinedAt)];

    if (isHealthSharingTeam(team)) {
      var healthCount = Math.max(0, target - 1);
      for (var hi = 0; hi < healthCount; hi++) {
        nextMembers.push(buildHealthMember(hi, joinedAt));
      }
    } else {
      var genericCount = isValuesSharingTeam(team)
        ? PRIMARY_TEAM_SIZE - 1
        : target - 1;
      for (var i = 0; i < genericCount; i++) {
        nextMembers.push(buildRosterMember(offset + i, joinedAt));
      }

      if (isValuesSharingTeam(team)) {
        for (var vi = 0; vi < VALUES_TEAM_EXTRA; vi++) {
          var valuesMember = buildValuesTeamMember(vi, joinedAt);
          if (valuesMember) nextMembers.push(valuesMember);
        }
      }
    }

    var membersChanged =
      team.rosterVersion !== ROSTER_VERSION ||
      !team.rosterSeeded ||
      (team.members || []).length !== target ||
      !memberIdsMatch(team.members, nextMembers);

    if (membersChanged) {
      team.members = nextMembers;
      team.memberCount = nextMembers.length;
      team.rosterSeeded = true;
      team.rosterVersion = ROSTER_VERSION;
      team.maxMembers = Math.max(team.maxMembers || 10, target);

      var memberIdSet = {};
      nextMembers.forEach(function (m) {
        if (m && m.id) memberIdSet[m.id] = true;
      });
      team.posts = (team.posts || []).filter(function (post) {
        return post && post.authorId && memberIdSet[post.authorId];
      });
    }

    if (!team.posts) team.posts = [];
    var postsAdded = false;
    if (isHealthSharingTeam(team)) {
      postsAdded = seedHealthCommunity(team, nextMembers);
    } else {
      var postsByAuthor = {};
      team.posts.forEach(function (post) {
        if (post && post.authorId) postsByAuthor[post.authorId] = true;
      });
      nextMembers.forEach(function (member, index) {
        if (!member || !member.id || postsByAuthor[member.id]) return;
        team.posts.unshift(feedPostForMember(team, member, index));
        postsByAuthor[member.id] = true;
        postsAdded = true;
      });
    }

    var constitutionChanged = seedHealthConstitution(team);
    var delegationChanged = seedTeamDelegationHierarchy(team);
    return membersChanged || postsAdded || delegationChanged || constitutionChanged;
  }

  function applyAllTeamRosters(teams) {
    var changed = false;
    var next = teams.map(function (team) {
      var draft = Object.assign({}, team, {
        members: (team.members || []).slice(),
        posts: (team.posts || []).slice(),
      });
      var rosterChanged = seedTeamRoster(draft, teams);
      var locationChanged = applyValuesTeamLocations(draft);
      var availabilityChanged = seedValuesTeamAvailability(draft);
      if (rosterChanged || locationChanged || availabilityChanged) {
        changed = true;
        return normalizeTeamMembers(draft);
      }
      return team;
    });
    return { teams: next, changed: changed };
  }

  function patchBakeryDemoTeams(teams) {
    var changed = false;
    teams.forEach(function (t) {
      if (!t || t.id !== "team-demo-bakery-cherry-gardens") return;
      if (t.prioritiesProfile !== "bakery") {
        t.prioritiesProfile = "bakery";
        changed = true;
      }
      if (
        t.priorities &&
        t.priorities.length &&
        t.priorities[0].title === "Secure annual funding and grant applications"
      ) {
        delete t.priorities;
        changed = true;
      }
    });
    if (changed) {
      writeJson(STORAGE_KEY, teams);
    }
    return teams;
  }

  function patchUnionDemoTeams(teams) {
    var changed = false;
    var charityTitles = {
      "Secure annual funding and grant applications": true,
      "Recruit and onboard volunteers": true,
      "Plan fundraising events and donor outreach": true,
      "Deliver food and supplies to families in need": true,
      "Build partnerships with shelters and clinics": true,
      "Track program outcomes and impact reporting": true,
      "Maintain nonprofit compliance and governance": true,
    };
    teams.forEach(function (t) {
      if (!t || t.id !== "team-demo-amazon-accountability") return;
      if (t.prioritiesProfile !== "union") {
        t.prioritiesProfile = "union";
        changed = true;
      }
      var dropId = "pri-mt98uxfc";
      var dropTitle = "rules for establishing our commitment";
      if (!t.removedPriorityIds) t.removedPriorityIds = [];
      if (t.removedPriorityIds.indexOf(dropId) === -1) {
        t.removedPriorityIds.push(dropId);
        changed = true;
      }
      if (t.priorities && t.priorities.length) {
        var kept = t.priorities.filter(function (item) {
          if (!item) return false;
          var title = String(item.title || "").trim().toLowerCase();
          if (item.id === dropId || title === dropTitle) {
            if (item.id && t.removedPriorityIds.indexOf(item.id) === -1) {
              t.removedPriorityIds.push(item.id);
            }
            return false;
          }
          return true;
        });
        if (kept.length !== t.priorities.length) {
          t.priorities = kept;
          changed = true;
        }
      }
      try {
        localStorage.removeItem(whiteboardStoreKey(t.id, dropId));
      } catch (e) {
        /* ignore */
      }
      if (
        t.priorities &&
        t.priorities.length &&
        t.priorities.some(function (item) {
          return item && charityTitles[item.title];
        })
      ) {
        t.priorities = t.priorities.filter(function (item) {
          return item && !charityTitles[item.title];
        });
        if (!t.priorities.length) delete t.priorities;
        changed = true;
      }
    });
    if (changed) {
      writeJson(STORAGE_KEY, teams);
      writeCanonicalTeamsBackup(teams);
    }
    return teams;
  }

  function patchPlatformTeam(teams) {
    var changed = false;
    var charityTitles = {
      "Secure annual funding and grant applications": true,
      "Recruit and onboard volunteers": true,
      "Plan fundraising events and donor outreach": true,
      "Deliver food and supplies to families in need": true,
      "Build partnerships with shelters and clinics": true,
      "Track program outcomes and impact reporting": true,
      "Maintain nonprofit compliance and governance": true,
    };
    teams.forEach(function (t) {
      if (!t) return;
      var label = String(t.name || t.groupName || "").toLowerCase();
      var isPlatform =
        t.id === CANONICAL_DONOVAN_TEAM_ID ||
        t.prioritiesProfile === "platform" ||
        label.indexOf("better platform") !== -1;
      if (!isPlatform) return;
      if (t.prioritiesProfile !== "platform") {
        t.prioritiesProfile = "platform";
        changed = true;
      }
      if (
        t.priorities &&
        t.priorities.length &&
        t.priorities.some(function (item) {
          return item && charityTitles[item.title];
        })
      ) {
        t.priorities = t.priorities.filter(function (item) {
          return item && !charityTitles[item.title];
        });
        if (!t.priorities.length) delete t.priorities;
        changed = true;
      }
    });
    if (changed) {
      writeJson(STORAGE_KEY, teams);
      writeCanonicalTeamsBackup(teams);
    }
    return teams;
  }

  function patchHealthTeam(teams) {
    var changed = false;
    teams.forEach(function (t) {
      if (!t) return;
      var label = String(t.name || t.groupName || "").toLowerCase();
      var isHealth =
        t.id === "team-mtumyyxm" ||
        t.prioritiesProfile === "health" ||
        label === "group health" ||
        label.indexOf("crowdhealth") !== -1;
      if (!isHealth) return;
      if (t.prioritiesProfile !== "health") {
        t.prioritiesProfile = "health";
        changed = true;
      }
      if ((t.maxMembers || 0) < HEALTH_TEAM_SIZE) {
        t.maxMembers = HEALTH_TEAM_SIZE;
        changed = true;
      }
      if (seedHealthConstitution(t)) changed = true;
    });
    if (changed) {
      writeJson(STORAGE_KEY, teams);
      writeCanonicalTeamsBackup(teams);
    }
    return teams;
  }

  function patchFamilyTeam(teams) {
    var changed = false;
    teams.forEach(function (t) {
      if (!isFamilySharingTeam(t)) return;
      if (seedFamilyCommunity(t)) changed = true;
    });
    if (changed) {
      writeJson(STORAGE_KEY, teams);
      writeCanonicalTeamsBackup(teams);
    }
    return teams;
  }

  function sortTeamsForDisplay(teams) {
    var list = teams || [];
    var hasDisplayOrder = list.some(function (team) {
      return team && typeof team.displayOrder === "number";
    });
    if (hasDisplayOrder) {
      return list.slice().sort(function (a, b) {
        var ai = a && typeof a.displayOrder === "number" ? a.displayOrder : 9999;
        var bi = b && typeof b.displayOrder === "number" ? b.displayOrder : 9999;
        if (ai !== bi) return ai - bi;
        var aTime = new Date((a && a.createdAt) || (a && a.joinedAt) || 0).getTime();
        var bTime = new Date((b && b.createdAt) || (b && b.joinedAt) || 0).getTime();
        return bTime - aTime;
      });
    }
    return list.slice().sort(function (a, b) {
      var aCreated = isUserCreatedTeam(a) ? 1 : 0;
      var bCreated = isUserCreatedTeam(b) ? 1 : 0;
      if (aCreated !== bCreated) return bCreated - aCreated;
      var aTime = new Date((a && a.createdAt) || (a && a.joinedAt) || 0).getTime();
      var bTime = new Date((b && b.createdAt) || (b && b.joinedAt) || 0).getTime();
      return bTime - aTime;
    });
  }

  function getTeams() {
    if (!canAccessTeamData()) return [];

    if (
      window.StarlingWhiteboardLayoutMap &&
      typeof window.StarlingWhiteboardLayoutMap.hydrateShippedLayouts === "function"
    ) {
      window.StarlingWhiteboardLayoutMap.hydrateShippedLayouts();
    }

    if (isDonovanOwner()) {
      ensureActiveTeamInList();
      consolidateDonovanAccounts();
      migrateLegacyActiveTeam();
      var storedTeams = readJson(STORAGE_KEY, []);
      var ensuredTeams = ensureDonovanCanonicalTeam(storedTeams);
      if (ensuredTeams.length !== storedTeams.length) {
        saveTeams(ensuredTeams);
      }
      ensureSeedJoinedTeams();
    } else {
      migrateLegacyActiveTeam();
      ensureSeedJoinedTeams();
    }

    var teams = syncTeamsCredibility(readAccountTeams());
    if (isDonovanOwner()) {
      teams = patchBakeryDemoTeams(teams);
      teams = patchUnionDemoTeams(teams);
      teams = patchPlatformTeam(teams);
      teams = patchHealthTeam(teams);
      teams = patchFamilyTeam(teams);
    } else {
      teams = patchFamilyTeam(teams);
    }
    var userCreatedChanged = false;
    teams = teams.map(function (team) {
      var metaChanged = normalizeUserCreatedTeamMetadata(team);
      var sanitized = sanitizeUserCreatedTeam(team);
      if (!metaChanged && !sanitized) return team;
      userCreatedChanged = true;
      return normalizeTeamMembers(team);
    });
    if (userCreatedChanged) {
      writeAccountTeams(teams);
      var activeSanitized = readAccountActive();
      if (activeSanitized && activeSanitized.id) {
        var updatedActiveSanitized = teams.find(function (t) {
          return t && t.id === activeSanitized.id;
        });
        if (updatedActiveSanitized) writeAccountActive(updatedActiveSanitized);
      }
    }
    if (isDonovanOwner()) {
      var rosterResult = applyAllTeamRosters(teams);
      if (rosterResult.changed) {
        writeAccountTeams(rosterResult.teams);
        teams = rosterResult.teams;
        var active = readAccountActive();
        if (active && active.id) {
          var updatedActive = teams.find(function (t) {
            return t && t.id === active.id;
          });
          if (updatedActive) writeAccountActive(updatedActive);
        }
      }
    }
    var list = applyStoredWhiteboards(
      sortTeamsForDisplay(filterRemovedTeams(teams)).map(normalizeTeamMembers)
    ).map(applyRemovedPriorities);
    return applyTeamsListOrder(list);
  }

  function saveTeams(teams) {
    teams = filterRemovedTeams(teams);
    writeAccountTeams(teams);
    if (!isDonovanOwner()) return;
    var keepIds = {};
    (teams || []).forEach(function (team) {
      if (team && team.id) keepIds[team.id] = true;
    });
    var backup = filterRemovedTeams(readJson(CANONICAL_TEAMS_BACKUP_KEY, [])).filter(
      function (team) {
        return team && team.id && keepIds[team.id];
      }
    );
    var hasUserCreated = (teams || []).some(isUserCreatedTeam);
    if (
      !backup.length ||
      teamsListScore(teams) >= teamsListScore(backup) ||
      hasUserCreated
    ) {
      writeCanonicalTeamsBackup(
        overlayTeamsList(mergeTeamsById([backup, teams]), teams).filter(function (team) {
          return team && team.id && keepIds[team.id];
        })
      );
    } else {
      writeCanonicalTeamsBackup(backup);
    }
  }

  function getTeamById(id) {
    if (!id || !canAccessTeamData()) return null;
    var team = getTeams().find(function (t) {
      return t.id === id;
    });
    return team ? normalizeTeamMembers(team) : null;
  }

  function upsertTeam(team) {
    if (!team || !team.id || !canAccessTeamData()) return false;
    team = normalizeTeamMembers(team);
    var teams = readAccountTeams().map(normalizeTeamMembers);
    var index = teams.findIndex(function (t) {
      return t.id === team.id;
    });
    if (index === -1) {
      teams.unshift(team);
    } else {
      var incomingAdPolicy = team.adPolicy;
      var incomingAds = team.ads;
      var merged = mergeTeamRecords(teams[index], team);
      if (Array.isArray(team.priorities)) {
        var incomingPriorityIds = {};
        team.priorities.forEach(function (priority) {
          if (!priority) return;
          var priorityId = priority.id || priority.title;
          if (priorityId) incomingPriorityIds[priorityId] = true;
        });
        merged.priorities = filterRemovedPriorities(
          applyIncomingPriorityBoards(merged.priorities, team.priorities).filter(
            function (priority) {
              if (!priority) return false;
              return !!incomingPriorityIds[priority.id || priority.title];
            }
          ),
          merged.removedPriorityIds
        );
      } else {
        merged.priorities = filterRemovedPriorities(
          applyIncomingPriorityBoards(merged.priorities, team.priorities),
          merged.removedPriorityIds
        );
      }
      // Explicit upsert always wins for delegation (user just set these).
      if (team.delegatesByContext) {
        merged.delegatesByContext = team.delegatesByContext;
        merged.delegates = syncUnionDelegatesMap(
          Object.assign({}, merged, { delegatesByContext: team.delegatesByContext })
        );
      } else if (team.delegates) {
        merged.delegates = team.delegates;
      }
      if (team.delegationVersion != null) {
        merged.delegationVersion = team.delegationVersion;
      }
      if (incomingAdPolicy) merged.adPolicy = incomingAdPolicy;
      if (Array.isArray(incomingAds)) merged.ads = incomingAds;
      teams[index] = merged;
      team = merged;
    }
    saveTeams(teams);
    setActiveTeam(team);
    if (isDonovanOwner() && isUserCreatedTeam(team)) {
      var backup = readJson(CANONICAL_TEAMS_BACKUP_KEY, []);
      writeCanonicalTeamsBackup(overlayTeamsList(mergeTeamsById([backup, teams]), teams));
    }
    if (window.StarlingStore && typeof window.StarlingStore.flush === "function") {
      window.StarlingStore.flush();
    }
    return true;
  }

  function dismissDemoTeam(id) {
    if (!id) return;
    var dismissed = readJson(DISMISSED_DEMO_KEY, []);
    if (dismissed.indexOf(id) === -1) {
      dismissed.push(id);
      writeJson(DISMISSED_DEMO_KEY, dismissed);
    }
  }

  function clearActiveTeamIf(id) {
    var active = readAccountActive();
    if (!active || active.id !== id) return;
    var teams = filterRemovedTeams(readAccountTeams()).map(normalizeTeamMembers);
    if (teams.length) {
      setActiveTeam(teams[0]);
    } else {
      clearAccountActiveStorage();
    }
  }

  function removeTeam(id) {
    if (!id || !canAccessTeamData()) return false;
    markTeamRemoved(id);
    dropTeamsOrderId(id);

    var teams = readAccountTeams().map(normalizeTeamMembers);
    var index = teams.findIndex(function (t) {
      return t && t.id === id;
    });
    var removed = index === -1 ? null : teams[index];
    if (index !== -1) {
      teams.splice(index, 1);
    }
    writeAccountTeams(filterRemovedTeams(teams));

    if (isDonovanOwner()) {
      var backup = filterRemovedTeams(readJson(CANONICAL_TEAMS_BACKUP_KEY, [])).filter(
        function (t) {
          return t && t.id !== id;
        }
      );
      writeCanonicalTeamsBackup(backup);
    }

    if (
      (removed && removed.source === "demo-seed") ||
      String(id).indexOf("team-demo-") === 0
    ) {
      dismissDemoTeam(id);
    }

    clearActiveTeamIf(id);

    var notifMap = readNotificationsReadMap();
    if (notifMap[id]) {
      delete notifMap[id];
      writeJson(NOTIFICATIONS_READ_KEY, notifMap);
    }
    var annMap = readAnnouncementsReadMap();
    if (annMap[id]) {
      delete annMap[id];
      writeJson(ANNOUNCEMENTS_READ_KEY, annMap);
    }

    persistStore();
    return true;
  }

  function removeTeamByName(name) {
    var target = String(name || "").trim().toLowerCase();
    if (!target) return false;
    var teams = readAccountTeams();
    var match = teams.find(function (team) {
      if (!team) return false;
      var label = String(team.name || team.groupName || "").trim().toLowerCase();
      return label === target;
    });
    if (!match || !match.id) return false;
    return removeTeam(match.id);
  }

  function setActiveTeam(team) {
    if (!team || !canAccessTeamData()) return;
    writeAccountActive(team);
  }

  function getActiveTeam() {
    if (!canAccessTeamData()) return null;
    var legacy = readAccountActive();
    if (legacy && legacy.id) {
      if (isTeamRemoved(legacy.id)) {
        clearActiveTeamIf(legacy.id);
        legacy = readAccountActive();
      }
      if (legacy && legacy.id && !isTeamRemoved(legacy.id)) {
        var fromList = getTeamById(legacy.id);
        if (fromList) return fromList;
        return normalizeTeamMembers(legacy);
      }
    }
    var teams = getTeams();
    return teams.length ? teams[0] : null;
  }

  function slugify(name) {
    return (name || "team")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);
  }

  function defaultLaunchDate() {
    var d = new Date();
    d.setDate(d.getDate() + 14);
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function teamFromJoinRow(row) {
    var nameEl = row.querySelector(".join-team-name");
    var descEl = row.querySelector(".join-team-desc");
    var membersEl = row.querySelector(".join-members");
    var category = row.getAttribute("data-category") || "default";
    var teamNumberAttr = row.getAttribute("data-team-number");
    var teamNumber = teamNumberAttr ? parseInt(teamNumberAttr, 10) : null;
    var name = nameEl ? nameEl.textContent.trim() : "Team";
    var memberCount = membersEl ? parseInt(membersEl.textContent, 10) || 1 : 1;

    return {
      id: "team-" + slugify(name) + "-" + Date.now().toString(36),
      teamNumber: teamNumber,
      name: name,
      mission: descEl ? descEl.textContent.trim() : "",
      groupName: name,
      memberCount: memberCount,
      maxMembers: Math.max(memberCount + 10, 20),
      emoji: CATEGORY_EMOJI[category] || CATEGORY_EMOJI.default,
      color: "#000000",
      launchDate: defaultLaunchDate(),
      role: "member",
      source: "joined",
      category: category,
      members: [
        {
          id: "u-self",
          name: "You",
          emoji: "🐦",
          role: "member",
          rank: "voter",
          color: "#000000",
        },
      ],
      posts: [],
      messages: [],
      announcements: [],
      pendingInvites: [],
      isPublic: true,
      joinedAt: new Date().toISOString(),
    };
  }

  function hashTeamAccountSeed(str) {
    var h = 0;
    var s = String(str || "");
    for (var i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h);
  }

  function rndTeamAccountSeed(seed) {
    var x = Math.sin(seed) * 10000;
    return x - Math.floor(x);
  }

  /** Deterministic per-member deposits for treasury / vote weight (demo data). */
  function buildMemberInvestments(team) {
    if (isUserCreatedTeam(team)) {
      return [];
    }
    var seed = hashTeamAccountSeed((team.id || "team") + "::account");
    var members = (team.members || []).slice();
    if (!members.length) {
      members = [{ id: "u-self", name: "You", emoji: "🐦", color: "#000000" }];
    }

    var investments = members.map(function (member, index) {
      var memberSeed = seed + hashTeamAccountSeed(member.id || member.name || index);
      var base = 120 + rndTeamAccountSeed(memberSeed) * 680;
      if (member.id === "u-self" || member.name === "You") {
        base += 180 + rndTeamAccountSeed(seed + 7) * 220;
      }
      if (index < 3) base += 90;
      var amount = Math.round(base);
      return {
        id: member.id,
        name: member.name || "Member",
        emoji: member.emoji || "👤",
        color: member.color || "#000000",
        amount: amount,
      };
    });

    return applyQuadraticVotes(investments);
  }

  function memberVoteWeightsById(team) {
    var byId = {};
    buildMemberInvestments(team).forEach(function (row) {
      if (row.id) byId[row.id] = row.votes;
    });
    return byId;
  }

  function investmentAmount(row) {
    return Math.max(0, Number(row.amount != null ? row.amount : row.deposit) || 0);
  }

  /** Smallest positive deposit in the team; used to normalize quadratic vote weights. */
  function minTeamDeposit(investments) {
    var amounts = (investments || [])
      .map(investmentAmount)
      .filter(function (amount) {
        return amount > 0;
      });
    if (!amounts.length) return 1;
    return Math.min.apply(null, amounts);
  }

  /**
   * Quadratic funding vote weight relative to the team's smallest deposit.
   * Smallest depositor gets 1 vote; others scale as sqrt(deposit / minDeposit).
   */
  function quadraticVoteWeight(depositAmount, minDeposit) {
    var amount = Math.max(0, Number(depositAmount) || 0);
    var min = Math.max(0, Number(minDeposit) || 0);
    if (min <= 0) min = amount > 0 ? amount : 1;
    if (amount <= 0) return 1;
    return Math.sqrt(amount / min);
  }

  function applyQuadraticVotes(investments) {
    var minDeposit = minTeamDeposit(investments);
    return (investments || []).map(function (row) {
      var amount = investmentAmount(row);
      return Object.assign({}, row, {
        votes: quadraticVoteWeight(amount, minDeposit),
      });
    });
  }

  function formatQuadraticVoteWeight(votes) {
    var value = Number(votes) || 0;
    if (Math.abs(value - Math.round(value)) < 0.05) {
      return String(Math.round(value));
    }
    return value.toFixed(1);
  }

  function sumQuadraticVotes(investments) {
    var minDeposit = minTeamDeposit(investments);
    return (investments || []).reduce(function (sum, row) {
      var amount = investmentAmount(row);
      return sum + (row.votes != null ? row.votes : quadraticVoteWeight(amount, minDeposit));
    }, 0);
  }

  function teamVoteStatsFromInvestments(investments, approvalFraction) {
    var fraction = typeof approvalFraction === "number" ? approvalFraction : 2 / 3;
    var totalVotes = sumQuadraticVotes(investments);
    return {
      total: totalVotes,
      required: Math.ceil(totalVotes * fraction),
    };
  }

  window.StarlingUserTeams = {
    getTeams: getTeams,
    moveTeam: moveTeam,
    canAccessTeamData: canAccessTeamData,
    isDonovanOwner: isDonovanOwner,
    getDemoChatMembers: getDemoChatMembers,
    getTeamById: getTeamById,
    upsertTeam: upsertTeam,
    savePriorityWhiteboard: savePriorityWhiteboard,
    readPriorityWhiteboard: readPriorityWhiteboard,
    removePriorityWhiteboard: removePriorityWhiteboardStore,
    removeTeam: removeTeam,
    removeTeamByName: removeTeamByName,
    restoreTeam: restoreTeam,
    clearTeamRemoved: clearTeamRemoved,
    setActiveTeam: setActiveTeam,
    getActiveTeam: getActiveTeam,
    teamFromJoinRow: teamFromJoinRow,
    defaultLaunchDate: defaultLaunchDate,
    displayGroupName: displayGroupName,
    getTeamIconImage: getTeamIconImage,
    getTeamEmoji: getTeamEmoji,
    teamIconInnerHtml: teamIconInnerHtml,
    teamIconClassNames: teamIconClassNames,
    applyTeamIcon: applyTeamIcon,
    readTeamIconFile: readTeamIconFile,
    getJoinRules: getJoinRules,
    normalizeJoinRules: normalizeJoinRules,
    directoryJoinRules: directoryJoinRules,
    joinRulesForTeamInfo: joinRulesForTeamInfo,
    joinIdentityKey: joinIdentityKey,
    joinAcceptVotesNeeded: joinAcceptVotesNeeded,
    joinVoteFractionLabel: joinVoteFractionLabel,
    parseJoinVoteFraction: parseJoinVoteFraction,
    JOIN_VOTE_FRACTIONS: JOIN_VOTE_FRACTIONS,
    getPendingJoinApplications: getPendingJoinApplications,
    getMyJoinApplication: getMyJoinApplication,
    submitJoinApplication: submitJoinApplication,
    voteOnJoinApplication: voteOnJoinApplication,
    findTeamByDirectoryIdentity: findTeamByDirectoryIdentity,
    joinApplicantPublicLabel: joinApplicantPublicLabel,
    getGroupTypeLabel: getGroupTypeLabel,
    getGroupTypeOptions: getGroupTypeOptions,
    normalizeGroupType: normalizeGroupType,
    CATEGORY_LABELS: CATEGORY_LABELS,
    getMyPointsInTeam: getMyPointsInTeam,
    getMemberRanks: getMemberRanks,
    getMemberRankLabel: getMemberRankLabel,
    normalizeMemberRank: normalizeMemberRank,
    normalizeTeamMembers: normalizeTeamMembers,
    withMemberRank: withMemberRank,
    computeMemberRanksFromDelegation: computeMemberRanksFromDelegation,
    applyComputedMemberRanks: applyComputedMemberRanks,
    DELEGATION_CONTEXTS: DELEGATION_CONTEXTS,
    CURRENT_USER_ID: CURRENT_USER_ID,
    getDelegationContextLabel: getDelegationContextLabel,
    getDelegatesForContext: getDelegatesForContext,
    getMyDelegateForContext: getMyDelegateForContext,
    setMyDelegateForContext: setMyDelegateForContext,
    canCastInContext: canCastInContext,
    describeDelegationBlock: describeDelegationBlock,
    controlledVoteWeight: controlledVoteWeight,
    buildDelegationChildrenById: buildDelegationChildrenById,
    getDelegatorsForMember: getDelegatorsForMember,
    forEachControlledVoter: forEachControlledVoter,
    controlledVoterIds: controlledVoterIds,
    migrateDelegatesToByContext: migrateDelegatesToByContext,
    withMemberCredibility: withMemberCredibility,
    normalizeMemberCredibility: normalizeMemberCredibility,
    getPendingNotificationCount: getPendingNotificationCount,
    getPendingAnnouncementCount: getPendingAnnouncementCount,
    markTeamNotificationsRead: markTeamNotificationsRead,
    markTeamAnnouncementsRead: markTeamAnnouncementsRead,
    DEFAULT_USER_CREDIBILITY: DEFAULT_USER_CREDIBILITY,
    DEMO_MEMBER_PRESETS: DEMO_MEMBER_PRESETS,
    isUserCreatedTeam: isUserCreatedTeam,
    isHealthSharingTeam: isHealthSharingTeam,
    isFamilySharingTeam: isFamilySharingTeam,
    seedTeamRoster: seedTeamRoster,
    seedTeamDelegationHierarchy: seedTeamDelegationHierarchy,
    rosterTargetSize: rosterTargetSize,
    PRIMARY_TEAM_SIZE: PRIMARY_TEAM_SIZE,
    buildMemberInvestments: buildMemberInvestments,
    memberVoteWeightsById: memberVoteWeightsById,
    minTeamDeposit: minTeamDeposit,
    quadraticVoteWeight: quadraticVoteWeight,
    applyQuadraticVotes: applyQuadraticVotes,
    formatQuadraticVoteWeight: formatQuadraticVoteWeight,
    sumQuadraticVotes: sumQuadraticVotes,
    teamVoteStatsFromInvestments: teamVoteStatsFromInvestments,
    consolidateDonovanAccounts: consolidateDonovanAccounts,
    restoreDonovanCanonicalTeams: restoreDonovanCanonicalTeams,
    ensureSeedJoinedTeams: ensureSeedJoinedTeams,
    SEED_JOIN_TEAM_IDS: SEED_JOIN_TEAM_IDS,
    CANONICAL_DONOVAN_TEAM_ID: CANONICAL_DONOVAN_TEAM_ID,
  };
})();
