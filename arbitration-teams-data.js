(function () {
  var TEAMS = [
    {
      id: "starling-council",
      name: "Starling Council",
      desc: "Starling\u2019s official arbitration panel for complex disputes spanning contracts, workplaces, marketplaces, and software teams.",
      categories: ["business", "software", "labor", "consumer", "other"],
      members: 5,
      rating: 4.9,
      rank: 1,
      reviewCount: 92,
      casesResolved: 342,
      memberSince: "2019",
      comments: [
        {
          client: "Regional Co-op Alliance",
          date: "2025-12",
          text: "The council handled a multi-party treasury dispute with clarity. Every team walked away understanding the ruling.",
        },
        {
          client: "Open Commerce Guild",
          date: "2025-09",
          text: "Highest-quality written decisions we have seen on Starling. Worth the permissioned wait to join.",
        },
        {
          client: "Teachers Bulk Buy Network",
          date: "2025-05",
          text: "Resolved a long-running vendor conflict that two other panels could not finish. Professional throughout.",
        },
      ],
    },
    {
      id: "chen-neutral",
      name: "Chen Neutral Services",
      desc: "Solo arbitrator for vendor contracts, escrow releases, and freelance payment disputes.",
      categories: ["business", "consumer"],
      members: 1,
      rating: 4.4,
      rank: 2,
      reviewCount: 47,
      casesResolved: 128,
      memberSince: "2021",
      comments: [
        {
          client: "Bulk Buy Teachers",
          date: "2025-11",
          text: "Clear ruling on a vendor shortfall dispute. Both sides understood the outcome and kept working together.",
        },
        {
          client: "Handmade Market Sellers",
          date: "2025-08",
          text: "Fast turnaround on a booth-fee disagreement. Written decision was fair and easy to follow.",
        },
        {
          client: "Freelance Designers Guild",
          date: "2025-03",
          text: "Handled a contract scope fight without taking sides. Would choose this panel again.",
        },
      ],
    },
    {
      id: "river-city-contract",
      name: "River City Contract Review",
      desc: "Small partnership for co-op bylaws, supplier contracts, and staged payment releases.",
      categories: ["business", "consumer"],
      members: 4,
      rating: 4.4,
      rank: 3,
      reviewCount: 38,
      casesResolved: 96,
      memberSince: "2020",
      comments: [
        {
          client: "Corner Store Collective",
          date: "2025-10",
          text: "Sorted out a distributor payment split in one review cycle. Very professional panel.",
        },
        {
          client: "Mobile Food Truck Collective",
          date: "2025-06",
          text: "They read every message thread before deciding. Outcome felt balanced.",
        },
      ],
    },
    {
      id: "open-source-desk",
      name: "Open Source Dispute Desk",
      desc: "Pair of arbitrators focused on contributor agreements, licensing, and repo governance.",
      categories: ["software", "business"],
      members: 2,
      rating: 4.3,
      rank: 4,
      reviewCount: 31,
      casesResolved: 74,
      memberSince: "2022",
      comments: [
        {
          client: "Dev Co-op Austin",
          date: "2025-09",
          text: "Understood OSS licensing nuances better than any general mediator we tried before.",
        },
        {
          client: "Plugin Maintainers Union",
          date: "2025-04",
          text: "Fair process for a fork dispute. Comments from both teams were taken seriously.",
        },
      ],
    },
    {
      id: "fair-market-neutrals",
      name: "Fair Market Neutrals",
      desc: "Consumer marketplace disputes, refund policies, and buyer–seller disagreements.",
      categories: ["consumer", "business"],
      members: 2,
      rating: 4.3,
      rank: 5,
      reviewCount: 29,
      casesResolved: 81,
      memberSince: "2021",
      comments: [
        {
          client: "Parent Group Bulk Buy",
          date: "2025-12",
          text: "Resolved a refund policy argument without blowing up the group chat.",
        },
        {
          client: "Green Energy Buyers Club",
          date: "2025-07",
          text: "Patient with a heated seller dispute. Decision referenced our team bylaws directly.",
        },
      ],
    },
    {
      id: "startup-founders-neutral",
      name: "Startup Founders Neutral",
      desc: "Equity splits, vesting disagreements, and early co-founder disputes.",
      categories: ["business", "software"],
      members: 2,
      rating: 4.3,
      rank: 6,
      reviewCount: 26,
      casesResolved: 58,
      memberSince: "2022",
      comments: [
        {
          client: "SaaS Founders Circle",
          date: "2025-10",
          text: "Helped us untangle a vesting cliff fight before lawyers got involved.",
        },
      ],
    },
    {
      id: "midwest-workplace",
      name: "Midwest Workplace Panel",
      desc: "Three labor neutrals covering membership votes, role changes, and workplace agreements.",
      categories: ["labor", "other"],
      members: 3,
      rating: 4.2,
      rank: 7,
      reviewCount: 24,
      casesResolved: 67,
      memberSince: "2020",
      comments: [
        {
          client: "Warehouse Co-op Midwest",
          date: "2025-08",
          text: "Neutral on a shift-schedule vote challenge. Members accepted the result.",
        },
        {
          client: "Teachers Aide Network",
          date: "2025-01",
          text: "Sensitive membership removal case handled with care and clarity.",
        },
      ],
    },
    {
      id: "marketplace-integrity",
      name: "Marketplace Integrity Co-op",
      desc: "Four arbitrators sharing case load for platform seller disputes and chargebacks.",
      categories: ["consumer", "software"],
      members: 4,
      rating: 4.2,
      rank: 8,
      reviewCount: 22,
      casesResolved: 91,
      memberSince: "2019",
      comments: [
        {
          client: "Farmers Market Split Orders",
          date: "2025-05",
          text: "Good at marketplace chargeback cases. Explained the reasoning in plain language.",
        },
      ],
    },
    {
      id: "tech-escrow-appeals",
      name: "Tech Escrow Appeals",
      desc: "Software escrow, milestone disputes, and API/service-level disagreements.",
      categories: ["software", "business"],
      members: 2,
      rating: 4.2,
      rank: 9,
      reviewCount: 19,
      casesResolved: 44,
      memberSince: "2023",
      comments: [
        {
          client: "API Builders Guild",
          date: "2025-11",
          text: "Milestone release dispute settled with a clear payment schedule.",
        },
      ],
    },
    {
      id: "guild-workplace",
      name: "Guild Workplace Neutrals",
      desc: "Workplace panels for scheduling conflicts, compensation votes, and team removals.",
      categories: ["labor"],
      members: 3,
      rating: 4.1,
      rank: 10,
      reviewCount: 18,
      casesResolved: 52,
      memberSince: "2021",
      comments: [
        {
          client: "Crossing Guard Schedule Team",
          date: "2025-09",
          text: "Fair review of a volunteer removal appeal. Process felt transparent.",
        },
      ],
    },
    {
      id: "retail-buyers-panel",
      name: "Retail Buyers Panel",
      desc: "Bulk-buy and group-purchase disagreements between members and organizers.",
      categories: ["consumer", "business"],
      members: 3,
      rating: 4.4,
      rank: 11,
      reviewCount: 16,
      casesResolved: 49,
      memberSince: "2022",
      comments: [
        {
          client: "Home Office Co-op",
          date: "2025-06",
          text: "Organizer vs member pricing dispute resolved quickly.",
        },
      ],
    },
    {
      id: "patel-solo",
      name: "Patel Solo Arbitration",
      desc: "Independent reviewer for small-business partnership splits and handshake deals.",
      categories: ["business"],
      members: 1,
      rating: 4.4,
      rank: 12,
      reviewCount: 15,
      casesResolved: 36,
      memberSince: "2023",
      comments: [
        {
          client: "Community Garden Startup",
          date: "2025-04",
          text: "Solo practitioner but very thorough. Good for small partnership splits.",
        },
      ],
    },
    {
      id: "union-adjacent",
      name: "Union Adjacent Neutrals",
      desc: "Two arbitrators for informal workplace teams without formal union structures.",
      categories: ["labor", "other"],
      members: 2,
      rating: 4.3,
      rank: 13,
      reviewCount: 12,
      casesResolved: 31,
      memberSince: "2023",
      comments: [
        {
          client: "Trade Skills Apprenticeship",
          date: "2025-02",
          text: "Helpful on a mentor–apprentice disagreement. Practical recommendations.",
        },
      ],
    },
    {
      id: "general-community",
      name: "General Community Panel",
      desc: "Flexible neutrals for mixed disputes when teams need an outside voice quickly.",
      categories: ["other", "labor", "consumer"],
      members: 2,
      rating: 4.3,
      rank: 14,
      reviewCount: 11,
      casesResolved: 28,
      memberSince: "2022",
      comments: [
        {
          client: "Neighborhood Clean-Up Crew",
          date: "2025-07",
          text: "Took a messy interpersonal dispute and gave us a path forward.",
        },
      ],
    },
    {
      id: "neighborhood-mediation",
      name: "Neighborhood Mediation Pair",
      desc: "Local permissioned team for block associations and informal community groups.",
      categories: ["other"],
      members: 2,
      rating: 4.2,
      rank: 15,
      reviewCount: 9,
      casesResolved: 22,
      memberSince: "2024",
      comments: [
        {
          client: "Park Restoration Project",
          date: "2025-05",
          text: "Local team that understands neighborhood dynamics. Comments were constructive.",
        },
      ],
    },
    {
      id: "code-review-tribunal",
      name: "Code Review Tribunal",
      desc: "Single specialist for open-source bounty disputes and maintainer conflicts.",
      categories: ["software"],
      members: 1,
      rating: 4.2,
      rank: 16,
      reviewCount: 8,
      casesResolved: 19,
      memberSince: "2024",
      comments: [
        {
          client: "Bounty Hunters Co-op",
          date: "2025-03",
          text: "Niche expertise for maintainer conflicts. Decision was technically sound.",
        },
      ],
    },
  ];

  var CATEGORY_LABELS = {
    business: "Business & contracts",
    software: "Software and Coding",
    labor: "Labor & workplace",
    consumer: "Consumer & marketplace",
    other: "Other",
  };

  var CATEGORY_PRINCIPLES = {
    business:
      "Written agreements, payment records, and documented intent guide every ruling.",
    software:
      "Repository history, contribution logs, and licensing terms take priority over informal claims.",
    labor:
      "Membership votes, role changes, and workplace agreements are weighed against team bylaws.",
    consumer:
      "Refund policies, marketplace rules, and buyer–seller records inform balanced outcomes.",
    other:
      "Community context, shared goals, and prior team decisions shape neutral recommendations.",
  };

  function getCategories(team) {
    if (!team) return [];
    if (Array.isArray(team.categories) && team.categories.length) {
      return team.categories.slice();
    }
    if (team.category) return [team.category];
    return [];
  }

  function getCategoryLabel(categoryId) {
    return CATEGORY_LABELS[categoryId] || categoryId;
  }

  function teamHasCategory(team, categoryId) {
    if (!categoryId || categoryId === "all") return true;
    return getCategories(team).indexOf(categoryId) >= 0;
  }

  function renderCategoryTagsHtml(team) {
    return getCategories(team)
      .map(function (categoryId) {
        return (
          '<span class="join-tag join-tag--' +
          categoryId +
          '">' +
          getCategoryLabel(categoryId) +
          "</span>"
        );
      })
      .join("");
  }

  function getById(id) {
    for (var i = 0; i < TEAMS.length; i++) {
      if (TEAMS[i].id === id) return TEAMS[i];
    }
    return null;
  }

  function getPrinciples(team) {
    if (!team) return "";
    if (team.principles) return team.principles;
    var cats = getCategories(team);
    if (!cats.length) {
      return "Neutrality, transparency, and written clarity guide every decision.";
    }
    return cats
      .map(function (id) {
        return CATEGORY_PRINCIPLES[id];
      })
      .filter(Boolean)
      .join(" ");
  }

  function getDecisionApproach(team) {
    if (!team) return "";
    if (team.decisionApproach) return team.decisionApproach;
    if (team.members >= 2) {
      return (
        "This panel convenes " +
        team.members +
        " arbitrators who review evidence in parallel. Decisions are issued once a quorum agrees. Teams with multiple members complete standard rulings in under 2 hours on average."
      );
    }
    return "As a solo practitioner, every case receives independent review of submitted evidence before a written ruling is issued. Typical turnaround is within one business day.";
  }

  function getAvgDecisionTimeLabel(team) {
    if (!team) return "";
    if (team.avgDecisionTime) return team.avgDecisionTime;
    if (team.members >= 2) return "< 2 hrs";
    return "~24 hrs";
  }

  function renderFiveStarHtml(rating) {
    var value = Math.max(0, Math.min(5, Number(rating) || 0));
    var full = Math.floor(value + 0.25);
    if (full > 5) full = 5;
    var html = "";
    for (var i = 1; i <= 5; i++) {
      html +=
        '<span class="join-arb-star join-arb-star--' +
        (i <= full ? "full" : "empty") +
        '">★</span>';
    }
    return (
      '<span class="join-arb-rating" role="img" aria-label="' +
      value.toFixed(1) +
      ' out of 5 stars">' +
      '<span class="join-arb-rating-stars" aria-hidden="true">' +
      html +
      "</span>" +
      '<span class="join-arb-rating-value">' +
      value.toFixed(1) +
      "</span>" +
      "</span>"
    );
  }

  window.StarlingArbitrationTeams = {
    teams: TEAMS,
    categoryLabels: CATEGORY_LABELS,
    getCategories: getCategories,
    getCategoryLabel: getCategoryLabel,
    teamHasCategory: teamHasCategory,
    renderCategoryTagsHtml: renderCategoryTagsHtml,
    getById: getById,
    getPrinciples: getPrinciples,
    getDecisionApproach: getDecisionApproach,
    getAvgDecisionTimeLabel: getAvgDecisionTimeLabel,
    renderFiveStarHtml: renderFiveStarHtml,
  };
})();
