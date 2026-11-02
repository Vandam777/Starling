(function () {
  var STORAGE_KEY = "starling-community-articles";
  var APPROVAL_FRACTION = 0.51;

  var CATEGORIES = [
    { id: "bulk", label: "Bulk buying & deals" },
    { id: "farm", label: "Shared ownership" },
    { id: "charity", label: "Charity & volunteering" },
    { id: "health", label: "Group health" },
    { id: "accountability", label: "Accountability" },
    { id: "housing", label: "Housing" },
    { id: "care", label: "Mutual aid" },
    { id: "neighborhood", label: "Neighborhood projects" },
    { id: "learning", label: "Learning & skills" },
    { id: "work", label: "Workplace groups" },
    { id: "creative", label: "Creative collaborations" },
    { id: "business-coop", label: "Group business" },
    { id: "government", label: "Government" },
    { id: "arbitration", label: "Arbitration" },
  ];

  var CATEGORY_IMAGES = {
    bulk: "https://images.unsplash.com/photo-1719159381962-4170890ada4e?w=800&h=500&fit=crop&q=80",
    farm: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1200&h=675&fit=crop&q=80",
    charity: "https://images.unsplash.com/photo-1755599629285-91cc09a185c7?w=800&h=500&fit=crop&q=80",
    health: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=500&fit=crop&q=80",
    accountability: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&h=500&fit=crop&q=80",
    housing: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&h=500&fit=crop&q=80",
    care: "https://images.unsplash.com/photo-1576765607924-3f7b8410a787?w=800&h=500&fit=crop&q=80",
    neighborhood: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=500&fit=crop&q=80",
    learning: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=500&fit=crop&q=80",
    work: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&h=500&fit=crop&q=80",
    creative: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=800&h=500&fit=crop&q=80",
    "business-coop": "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&h=500&fit=crop&q=80",
    government: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800&h=500&fit=crop&q=80",
    arbitration: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&h=500&fit=crop&q=80",
  };

  var TEMPLATES = [
    {
      id: "blank",
      label: "Start blank",
      description: "Empty canvas for your story.",
      title: "",
      subtitle: "",
      body: "",
    },
    {
      id: "update",
      label: "Team update",
      description: "Share progress and next steps with the community.",
      title: "What our team accomplished this month",
      subtitle: "A short recap for neighbors and collaborators following our work.",
      body:
        "## Highlights\n\nSummarize your biggest wins this period - deals closed, people helped, or milestones reached.\n\n## What comes next\n\nOutline the next initiative your team is pursuing and how readers can stay involved.\n\n## How to participate\n\nExplain who can join, what time commitment looks like, and where to reach your team.",
    },
    {
      id: "deal",
      label: "Deal spotlight",
      description: "Tell the story behind a group purchase or shared bargain.",
      title: "How we negotiated a better deal together",
      subtitle: "Lessons from coordinating a group buy that saved everyone money.",
      body:
        "## The opportunity\n\nDescribe what your team wanted to buy or fund and why individual purchases were too expensive.\n\n## How we organized\n\nWalk through how members pooled demand, compared vendors, and made decisions together.\n\n## Results\n\nShare concrete savings, delivery timelines, and tips for other teams trying something similar.",
    },
    {
      id: "howto",
      label: "How we did it",
      description: "A practical playbook other teams can follow.",
      title: "A playbook for running this kind of project",
      subtitle: "Step-by-step notes from a team that has done it before.",
      body:
        "## The problem\n\nSet the scene - what challenge were you solving for your community?\n\n## Our approach\n\nBreak the work into phases: planning, fundraising, execution, and follow-up.\n\n## Outcome\n\nShare measurable results and honest lessons about what you would do differently.",
    },
    {
      id: "impact",
      label: "Community impact",
      description: "Celebrate outcomes and thank contributors.",
      title: "The difference our team made this season",
      subtitle: "Stories and numbers from a community-led effort.",
      body:
        "## Who we served\n\nIntroduce the people, places, or causes your team supported.\n\n## What we delivered\n\nList supplies, hours volunteered, funds raised, or other tangible outcomes.\n\n## Thank you\n\nRecognize members, partners, and neighbors who made the work possible.",
    },
  ];

  function readArticles() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function writeArticles(articles) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
      return true;
    } catch (e) {
      return false;
    }
  }

  function uid(prefix) {
    return (prefix || "article") + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function categoryLabel(categoryId) {
    var cat = CATEGORIES.find(function (c) {
      return c.id === categoryId;
    });
    return cat ? cat.label : "Neighborhood projects";
  }

  function getTeamVoteContext(team) {
    var investments =
      window.StarlingUserTeams && window.StarlingUserTeams.buildMemberInvestments
        ? window.StarlingUserTeams.buildMemberInvestments(team)
        : [];
    var total =
      window.StarlingUserTeams && window.StarlingUserTeams.sumQuadraticVotes
        ? window.StarlingUserTeams.sumQuadraticVotes(investments)
        : (team.members || []).length || 1;
    var required = Math.ceil(total * APPROVAL_FRACTION);
    var weightByMember = {};
    investments.forEach(function (row) {
      if (row.id) weightByMember[row.id] = row.votes || 1;
    });
    (team.members || []).forEach(function (member) {
      if (member && member.id && weightByMember[member.id] == null) {
        weightByMember[member.id] = 1;
      }
    });
    return {
      investments: investments,
      totalVotes: total,
      requiredVotes: required,
      weightByMember: weightByMember,
    };
  }

  function voteTally(article, team) {
    var ctx = getTeamVoteContext(team);
    var yes = 0;
    var no = 0;
    var ballots = (article.votes || []).slice();
    ballots.forEach(function (ballot) {
      var weight = ctx.weightByMember[ballot.memberId] || 1;
      if (ballot.vote === "yes") yes += weight;
      else if (ballot.vote === "no") no += weight;
    });
    return {
      yes: yes,
      no: no,
      totalPool: ctx.totalVotes,
      required: ctx.requiredVotes,
      approved: yes >= ctx.requiredVotes,
      ballots: ballots,
      weightByMember: ctx.weightByMember,
    };
  }

  function getArticlesForTeam(teamId) {
    return readArticles()
      .filter(function (a) {
        return a.teamId === teamId;
      })
      .sort(function (a, b) {
        return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
      });
  }

  function getArticleById(id) {
    return readArticles().find(function (a) {
      return a.id === id;
    }) || null;
  }

  function getPublishedArticles() {
    return readArticles()
      .filter(function (a) {
        return a.status === "published";
      })
      .sort(function (a, b) {
        return new Date(b.publishedAt || b.updatedAt) - new Date(a.publishedAt || a.updatedAt);
      });
  }

  function saveArticle(article) {
    var articles = readArticles();
    var index = articles.findIndex(function (a) {
      return a.id === article.id;
    });
    var now = new Date().toISOString();
    var next = Object.assign({}, article, { updatedAt: now });
    if (index === -1) {
      next.createdAt = next.createdAt || now;
      articles.unshift(next);
    } else {
      next.createdAt = articles[index].createdAt || now;
      articles[index] = next;
    }
    writeArticles(articles);
    return next;
  }

  function createDraft(team, author) {
    var template = TEMPLATES[1];
    return saveArticle({
      id: uid("article"),
      teamId: team.id,
      teamName:
        window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
          ? window.StarlingUserTeams.displayGroupName(team)
          : team.name || "Team",
      teamEmoji: team.emoji || "ðŸ¦",
      authorId: (author && author.id) || "u-self",
      authorName: (author && author.name) || "You",
      title: template.title,
      subtitle: template.subtitle,
      body: template.body,
      category: "neighborhood",
      templateId: template.id,
      status: "draft",
      votes: [],
    });
  }

  function submitForVote(articleId, team) {
    var article = getArticleById(articleId);
    if (!article || article.status !== "draft") return null;
    article.status = "voting";
    article.submittedAt = new Date().toISOString();
    article.votes = [];
    return saveArticle(article);
  }

  function castVote(articleId, team, memberId, vote) {
    var article = getArticleById(articleId);
    if (!article || article.status !== "voting") return null;
    var api = window.StarlingUserTeams;
    if (
      api &&
      api.canCastInContext &&
      !api.canCastInContext(team, "publish", memberId)
    ) {
      return null;
    }

    var voterIds =
      api && api.controlledVoterIds
        ? api.controlledVoterIds(team, "publish", memberId)
        : [memberId];
    var existingByMember = {};
    (article.votes || []).forEach(function (ballot) {
      if (ballot && ballot.memberId) existingByMember[ballot.memberId] = ballot;
    });

    var ballots = (article.votes || []).slice();
    var now = new Date().toISOString();
    voterIds.forEach(function (voterId) {
      if (voterId !== memberId && existingByMember[voterId]) return;
      ballots = ballots.filter(function (b) {
        return b.memberId !== voterId;
      });
      ballots.push({ memberId: voterId, vote: vote, at: now });
    });
    article.votes = ballots;
    var tally = voteTally(article, team);
    if (tally.approved) {
      article.status = "published";
      article.publishedAt = new Date().toISOString();
      article.categoryLabel = categoryLabel(article.category);
      article.imageUrl = CATEGORY_IMAGES[article.category] || CATEGORY_IMAGES.neighborhood;
    }
    return saveArticle(article);
  }

  function deleteArticle(articleId) {
    var articles = readArticles().filter(function (a) {
      return a.id !== articleId;
    });
    writeArticles(articles);
    return true;
  }

  function excerpt(text, max) {
    var plain = String(text || "")
      .replace(/^#+\s+/gm, "")
      .replace(/\n+/g, " ")
      .trim();
    if (plain.length <= max) return plain;
    return plain.slice(0, max).trim() + "...";
  }

  window.StarlingCommunityNews = {
    STORAGE_KEY: STORAGE_KEY,
    APPROVAL_FRACTION: APPROVAL_FRACTION,
    CATEGORIES: CATEGORIES,
    TEMPLATES: TEMPLATES,
    CATEGORY_IMAGES: CATEGORY_IMAGES,
    readArticles: readArticles,
    getArticlesForTeam: getArticlesForTeam,
    getArticleById: getArticleById,
    getPublishedArticles: getPublishedArticles,
    saveArticle: saveArticle,
    createDraft: createDraft,
    submitForVote: submitForVote,
    castVote: castVote,
    deleteArticle: deleteArticle,
    voteTally: voteTally,
    getTeamVoteContext: getTeamVoteContext,
    categoryLabel: categoryLabel,
    excerpt: excerpt,
  };
})();
