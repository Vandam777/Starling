(function loadShippedWhiteboardLayouts() {
  if (typeof document === "undefined" || typeof document.write !== "function") return;
  if (!window.StarlingWhiteboardLayoutMap) {
    document.write('<script src="whiteboard-layout-map.js"><\/script>');
  }
  if (!window.StarlingShippedLayouts) {
    document.write('<script src="whiteboard-layouts.js"><\/script>');
  }
})();

(function () {
  var STORAGE_KEY = "starling-user-teams";
  var ACTIVE_KEY = "starling-active-team";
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
    "color",
    "category",
    "groupType",
    "isPublic",
    "rankLabels",
  ];

  function getGroupTypeOptions() {
    return [
      { id: "charity", label: CATEGORY_LABELS.charity },
      { id: "business", label: CATEGORY_LABELS.business },
      { id: "private", label: CATEGORY_LABELS.private },
      { id: "bulk", label: CATEGORY_LABELS.bulk },
      { id: "neighborhood", label: CATEGORY_LABELS.neighborhood },
      { id: "learning", label: CATEGORY_LABELS.learning },
      { id: "food", label: CATEGORY_LABELS.food },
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

  var CANONICAL_TEAMS_BACKUP_KEY = "starling-user-teams-canonical";
  var CANONICAL_DONOVAN_TEAM_ID = "team-mpc6qag0";
  var DEMO_TEAM_IDS = [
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

  function writeCanonicalTeamsBackup(teams) {
    if (!teams || !teams.length) return;
    writeJson(CANONICAL_TEAMS_BACKUP_KEY, filterRemovedTeams(teams));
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
    var index = teams.findIndex(function (team) {
      return team && team.id === CANONICAL_DONOVAN_TEAM_ID;
    });
    if (index === -1) {
      teams.unshift(normalizeTeamMembers(donovanValuesTeamTemplate()));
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
    if (merged.length) {
      writeCanonicalTeamsBackup(merged);
    }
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
    ensureExtraDemoTeams();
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
    ];

    var dismissed = readJson(DISMISSED_DEMO_KEY, []);
    var dismissedSet = {};
    dismissed.forEach(function (id) {
      if (id) dismissedSet[id] = true;
    });

    var added = false;
    templates.forEach(function (tpl) {
      if (!have[tpl.id] && !dismissedSet[tpl.id]) {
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
    if (!isValuesSharingTeam(team) || !team.members) return false;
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

  function rosterTargetSize(team) {
    if (!team) return PRIMARY_TEAM_SIZE;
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
    if (isUserCreatedTeam(team)) return false;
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

  var FAMILY_FEED_VERSION = 1;
  var FAMILY_ROSTER_VERSION = 1;
  var FAMILY_REMOVED_AUTHOR_IDS = {
    "u-fam-sam": true,
  };
  var FAMILY_HOUSEHOLD_MEMBERS = [
    {
      id: "u-fam-jordan",
      name: "Jordan",
      emoji: "🌿",
      rank: "representative",
      color: "#2563eb",
      credibility: { tier: "blue", stars: 4 },
    },
    {
      id: "u-fam-maya",
      name: "Maya",
      emoji: "🌟",
      rank: "voter",
      color: "#db2777",
      credibility: { tier: "green", stars: 3 },
    },
    {
      id: "u-fam-leo",
      name: "Leo",
      emoji: "🦊",
      rank: "voter",
      color: "#d97706",
      credibility: { tier: "yellow", stars: 2 },
    },
    {
      id: "u-fam-priya",
      name: "Priya",
      emoji: "💛",
      rank: "community-representative",
      color: "#059669",
      credibility: { tier: "purple", stars: 5 },
    },
  ];
  var FAMILY_FEED_POSTS = [
    {
      id: "p-fam-vacation-2027",
      authorId: "u-self",
      hoursAgo: 3,
      text:
        "Family vote: where should we go on vacation in 2027? I want a real consensus — not just whoever books first. Options so far are a beach week, a national-park road trip, or visiting cousins. Reply with your top choice, dates that work, and a budget you can live with.",
    },
    {
      id: "p-fam-vacation-school",
      authorId: "u-fam-jordan",
      hoursAgo: 5,
      text:
        "Before we pick the 2027 trip, can we check the school calendar? Spring break vs the first two weeks of August changes everything for Maya and Leo. Let’s agree on a window this weekend.",
    },
    {
      id: "p-fam-vacation-budget",
      authorId: "u-fam-maya",
      hoursAgo: 8,
      text:
        "If we’re deciding 2027 vacation as a family, I vote somewhere with hiking AND a pool. Also: are we splitting activities so nobody is stuck doing only what the adults want?",
    },
    {
      id: "p-fam-fridge",
      authorId: "u-fam-priya",
      hoursAgo: 14,
      text:
        "Consensus needed on the refrigerator: repair the one we have, or replace it this month? It’s been making that noise for weeks and I’m not putting another grocery run at risk.",
    },
    {
      id: "p-fam-neighbor",
      authorId: "u-self",
      hoursAgo: 20,
      text:
        "Do we want to hire a lawyer about the neighbor’s fence, or try one more written request first? I don’t want this turning into a fight, but I also don’t want to keep delaying. Family vote?",
    },
    {
      id: "p-fam-solar",
      authorId: "u-fam-jordan",
      hoursAgo: 28,
      text:
        "Solar panel quotes came in. Are we agreeing to install this year, wait until 2027, or skip it? This is a household money decision — we should all be okay with the monthly number before anyone signs.",
    },
    {
      id: "p-fam-thanksgiving",
      authorId: "u-fam-jordan",
      hoursAgo: 36,
      text:
        "Thanksgiving: host here, or travel to Priya’s? If we host, we need a caterer so nobody spends two days in the kitchen. Let’s decide as a family by Friday.",
    },
    {
      id: "p-fam-dog",
      authorId: "u-fam-leo",
      hoursAgo: 44,
      text:
        "Can we please vote on getting a dog? I will walk it. Maya said maybe. We should decide together instead of saying “we’ll see” for another year.",
    },
    {
      id: "p-fam-afterschool",
      authorId: "u-fam-maya",
      hoursAgo: 52,
      text:
        "After-school next term: soccer, tutoring, or both? If both, who is doing pickup? This needs a family yes/no, not a last-minute scramble in the group chat.",
    },
    {
      id: "p-fam-grandma",
      authorId: "u-fam-priya",
      hoursAgo: 60,
      text:
        "I’ve been thinking about moving in for the winter. I don’t want to assume — can the household take a proper vote on space, privacy, and how we share the kitchen?",
    },
    {
      id: "p-fam-second-car",
      authorId: "u-fam-jordan",
      hoursAgo: 70,
      text:
        "Should we sell the second car and use rides + one vehicle, or keep both until Maya is driving? Insurance and parking are adding up. Let’s put it on the family agenda.",
    },
    {
      id: "p-fam-screentime",
      authorId: "u-self",
      hoursAgo: 82,
      text:
        "Screen-time rules for weeknights: phones parked at 9, or trust people to self-manage? I want a rule we all agree to, including the adults.",
    },
    {
      id: "p-fam-camp",
      authorId: "u-fam-jordan",
      hoursAgo: 94,
      text:
        "Summer: week of camp for Leo, or a staycation with day trips? Spots fill up. We should choose together so nobody feels surprised by the plan.",
    },
    {
      id: "p-fam-holidays",
      authorId: "u-fam-leo",
      hoursAgo: 110,
      text:
        "Holiday gift budget: one bigger thing each, or lots of small stuff? Also can we agree no surprises that need a new outlet in my room.",
    },
  ];

  function isNamedFamilyHouseholdTeam(team) {
    if (!team) return false;
    if (team.prioritiesProfile === "family") return true;
    var label = String(team.name || team.groupName || "").toLowerCase();
    return /\b(family|household|home)\b/.test(label);
  }

  function isSeededFamilyMemberId(id) {
    return !!(id && String(id).indexOf("u-fam-") === 0);
  }

  function isFamilyFeedPostId(id) {
    return !!(id && String(id).indexOf("p-fam-") === 0);
  }

  function buildFamilyHouseholdMember(person, joinedAt) {
    return {
      id: person.id,
      name: person.name,
      emoji: person.emoji,
      role: "member",
      rank: person.rank,
      color: person.color,
      credibility: person.credibility,
      joinedAt: joinedAt,
    };
  }

  function familyRosterMatches(team) {
    if (!team || team.familyRosterVersion !== FAMILY_ROSTER_VERSION) return false;
    var intendedSeedIds = {};
    FAMILY_HOUSEHOLD_MEMBERS.forEach(function (person) {
      intendedSeedIds[person.id] = true;
    });
    var seeded = (team.members || []).filter(function (member) {
      return member && isSeededFamilyMemberId(member.id);
    });
    if (seeded.length !== FAMILY_HOUSEHOLD_MEMBERS.length) return false;
    return seeded.every(function (member) {
      return !!intendedSeedIds[member.id];
    });
  }

  function familyFeedNeedsSeed(team) {
    var have = {};
    (team.posts || []).forEach(function (post) {
      if (post && isFamilyFeedPostId(post.id)) have[post.id] = true;
    });
    return FAMILY_FEED_POSTS.some(function (item) {
      return !have[item.id];
    });
  }

  function seedFamilyHouseholdRoster(team) {
    if (!team || !isNamedFamilyHouseholdTeam(team)) return false;
    if (familyRosterMatches(team)) return false;

    if (!team.members) team.members = [];
    var selfId = CURRENT_USER_ID;
    var intendedIds = {};
    intendedIds[selfId] = true;
    FAMILY_HOUSEHOLD_MEMBERS.forEach(function (person) {
      intendedIds[person.id] = true;
    });

    var hasOutsideMembers = team.members.some(function (member) {
      return (
        member &&
        member.id &&
        !intendedIds[member.id] &&
        !isSeededFamilyMemberId(member.id)
      );
    });

    var existingById = {};
    team.members.forEach(function (member) {
      if (member && member.id && !existingById[member.id]) {
        existingById[member.id] = member;
      }
    });

    var nextMembers = [];
    var seen = {};
    function keepMember(member) {
      if (!member || !member.id || seen[member.id]) return;
      nextMembers.push(member);
      seen[member.id] = true;
    }

    var joinedAt = team.joinedAt || new Date().toISOString();
    keepMember(existingById[selfId] || preserveSelfMember(team, joinedAt));

    FAMILY_HOUSEHOLD_MEMBERS.forEach(function (person) {
      keepMember(
        existingById[person.id] || buildFamilyHouseholdMember(person, joinedAt)
      );
    });

    if (hasOutsideMembers) {
      team.members.forEach(function (member) {
        if (!member || !member.id || seen[member.id]) return;
        if (isSeededFamilyMemberId(member.id) && !intendedIds[member.id]) return;
        keepMember(member);
      });
    }

    team.members = nextMembers;
    team.memberCount = team.members.length;

    var fallbackAuthor = FAMILY_HOUSEHOLD_MEMBERS[0]
      ? FAMILY_HOUSEHOLD_MEMBERS[0].id
      : selfId;
    (team.posts || []).forEach(function (post) {
      if (post && FAMILY_REMOVED_AUTHOR_IDS[post.authorId]) {
        post.authorId = fallbackAuthor;
      }
    });

    team.familyRosterVersion = FAMILY_ROSTER_VERSION;
    return true;
  }

  function seedFamilyHouseholdFeed(team) {
    if (!team || !isNamedFamilyHouseholdTeam(team)) return false;
    if (!familyFeedNeedsSeed(team)) {
      if (team.familyFeedVersion !== FAMILY_FEED_VERSION) {
        team.familyFeedVersion = FAMILY_FEED_VERSION;
      }
      return false;
    }

    var memberIds = {};
    (team.members || []).forEach(function (member) {
      if (member && member.id) memberIds[member.id] = true;
    });

    var have = {};
    (team.posts || []).forEach(function (post) {
      if (post && post.id) have[post.id] = true;
    });

    var now = Date.now();
    var selfId = CURRENT_USER_ID;
    var added = [];
    FAMILY_FEED_POSTS.forEach(function (item) {
      if (have[item.id]) return;
      var authorId = item.authorId === "u-self" ? selfId : item.authorId;
      added.push({
        id: item.id,
        authorId: memberIds[authorId] ? authorId : selfId,
        text: item.text,
        createdAt: new Date(now - item.hoursAgo * 60 * 60 * 1000).toISOString(),
      });
    });
    if (!added.length) {
      team.familyFeedVersion = FAMILY_FEED_VERSION;
      return false;
    }

    var kept = (team.posts || []).filter(function (post) {
      return post && post.id && post.id !== "p-welcome";
    });
    team.posts = added.concat(kept);
    team.familyFeedVersion = FAMILY_FEED_VERSION;
    return true;
  }

  function ensureFamilyHouseholdTeam(team) {
    if (!team || !isNamedFamilyHouseholdTeam(team)) return false;
    var rosterChanged = seedFamilyHouseholdRoster(team);
    var feedChanged = seedFamilyHouseholdFeed(team);
    return rosterChanged || feedChanged;
  }

  function applyFamilyHouseholdTeams(teams) {
    var changed = false;
    var next = (teams || []).map(function (team) {
      if (!ensureFamilyHouseholdTeam(team)) return team;
      changed = true;
      return team;
    });
    return { teams: next, changed: changed };
  }

  function seedTeamRoster(team, teams) {
    if (!team || !team.id) return false;
    if (isUserCreatedTeam(team)) return false;

    var target = rosterTargetSize(team);
    var offset = teamRosterOffset(team.id, teams || []);
    var joinedAt = team.joinedAt || new Date().toISOString();
    var nextMembers = [preserveSelfMember(team, joinedAt)];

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
      team.maxMembers = Math.max(
        team.maxMembers || 10,
        isValuesSharingTeam(team) ? target : PRIMARY_TEAM_SIZE
      );

      var memberIdSet = {};
      nextMembers.forEach(function (m) {
        if (m && m.id) memberIdSet[m.id] = true;
      });
      team.posts = (team.posts || []).filter(function (post) {
        return post && post.authorId && memberIdSet[post.authorId];
      });
    }

    if (!team.posts) team.posts = [];
    var postsByAuthor = {};
    team.posts.forEach(function (post) {
      if (post && post.authorId) postsByAuthor[post.authorId] = true;
    });

    var postsAdded = false;
    nextMembers.forEach(function (member, index) {
      if (!member || !member.id || postsByAuthor[member.id]) return;
      team.posts.unshift(feedPostForMember(team, member, index));
      postsByAuthor[member.id] = true;
      postsAdded = true;
    });

    var delegationChanged = seedTeamDelegationHierarchy(team);
    return membersChanged || postsAdded || delegationChanged;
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

  function sortTeamsForDisplay(teams) {
    return (teams || []).slice().sort(function (a, b) {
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
      ensureExtraDemoTeams();
    } else {
      migrateLegacyActiveTeam();
    }

    var teams = syncTeamsCredibility(readAccountTeams());
    if (isDonovanOwner()) {
      teams = patchBakeryDemoTeams(teams);
      teams = patchUnionDemoTeams(teams);
      teams = patchPlatformTeam(teams);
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
    var familyResult = applyFamilyHouseholdTeams(teams);
    if (familyResult.changed) {
      writeAccountTeams(familyResult.teams);
      teams = familyResult.teams;
      var activeFamily = readAccountActive();
      if (activeFamily && activeFamily.id) {
        var updatedActiveFamily = teams.find(function (t) {
          return t && t.id === activeFamily.id;
        });
        if (updatedActiveFamily) writeAccountActive(updatedActiveFamily);
      }
    }
    return applyStoredWhiteboards(
      sortTeamsForDisplay(filterRemovedTeams(teams)).map(normalizeTeamMembers)
    ).map(applyRemovedPriorities);
  }

  function saveTeams(teams) {
    teams = filterRemovedTeams(teams);
    writeAccountTeams(teams);
    if (!isDonovanOwner()) return;
    var backup = filterRemovedTeams(readJson(CANONICAL_TEAMS_BACKUP_KEY, []));
    var hasUserCreated = (teams || []).some(isUserCreatedTeam);
    if (
      !backup.length ||
      teamsListScore(teams) >= teamsListScore(backup) ||
      hasUserCreated
    ) {
      writeCanonicalTeamsBackup(overlayTeamsList(mergeTeamsById([backup, teams]), teams));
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
      if (Array.isArray(team.members)) {
        merged.members = team.members;
        merged.memberCount = team.members.length;
      }
      if (team.familyRosterVersion != null) {
        merged.familyRosterVersion = team.familyRosterVersion;
      }
      if (team.familyFeedVersion != null) {
        merged.familyFeedVersion = team.familyFeedVersion;
      }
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

    var teams = filterRemovedTeams(readAccountTeams()).map(normalizeTeamMembers);
    var index = teams.findIndex(function (t) {
      return t.id === id;
    });
    if (index === -1) {
      if (isDonovanOwner()) {
        var backupOnly = filterRemovedTeams(readJson(CANONICAL_TEAMS_BACKUP_KEY, []));
        var hadInBackup = backupOnly.some(function (t) {
          return t && t.id === id;
        });
        if (hadInBackup) {
          writeCanonicalTeamsBackup(
            backupOnly.filter(function (t) {
              return t && t.id !== id;
            })
          );
        }
        clearActiveTeamIf(id);
        return hadInBackup || isTeamRemoved(id);
      }
      clearActiveTeamIf(id);
      return isTeamRemoved(id);
    }

    var removed = teams[index];
    teams.splice(index, 1);
    writeAccountTeams(teams);

    if (isDonovanOwner()) {
      var backup = filterRemovedTeams(readJson(CANONICAL_TEAMS_BACKUP_KEY, [])).filter(function (t) {
        return t && t.id !== id;
      });
      writeCanonicalTeamsBackup(backup);
    }

    if (removed.source === "demo-seed" || String(id).indexOf("team-demo-") === 0) {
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
    setActiveTeam: setActiveTeam,
    getActiveTeam: getActiveTeam,
    teamFromJoinRow: teamFromJoinRow,
    defaultLaunchDate: defaultLaunchDate,
    displayGroupName: displayGroupName,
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
    ensureFamilyHouseholdTeam: ensureFamilyHouseholdTeam,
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
    CANONICAL_DONOVAN_TEAM_ID: CANONICAL_DONOVAN_TEAM_ID,
  };
})();
