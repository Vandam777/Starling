(function (global) {
  var THUMB_EMOJI = ["📋", "🤝", "💝", "🍎", "🏥", "📊", "⚖️", "🌱", "📣", "🛡️"];
  var LEGACY_CHARITY_FIRST_TITLE = "Secure annual funding and grant applications";

  var CHARITY_DEFAULT_PRIORITIES = [
    {
      id: "pri-1",
      thumb: "📋",
      title: "Secure annual funding and grant applications",
      description:
        "Research grants, write proposals, and meet reporting deadlines so programs stay funded year-round.",
      votes: 42,
    },
    {
      id: "pri-2",
      thumb: "🤝",
      title: "Recruit and onboard volunteers",
      description:
        "Fill shifts for food drives, mentoring, and outreach with training and background checks.",
      votes: 38,
    },
    {
      id: "pri-3",
      thumb: "💝",
      title: "Plan fundraising events and donor outreach",
      description:
        "Organize galas, online campaigns, and thank-you touchpoints to grow the donor base.",
      votes: 35,
    },
    {
      id: "pri-4",
      thumb: "🍎",
      title: "Deliver food and supplies to families in need",
      description:
        "Coordinate pickups, packing, and delivery routes for pantry and emergency aid programs.",
      votes: 31,
    },
    {
      id: "pri-5",
      thumb: "🏥",
      title: "Build partnerships with shelters and clinics",
      description:
        "Align with local nonprofits and health providers to expand referral networks.",
      votes: 27,
    },
    {
      id: "pri-6",
      thumb: "📊",
      title: "Track program outcomes and impact reporting",
      description:
        "Collect metrics and stories for board updates, funders, and annual impact reports.",
      votes: 22,
    },
    {
      id: "pri-7",
      thumb: "⚖️",
      title: "Maintain nonprofit compliance and governance",
      description:
        "File 990s, renew registrations, and support board meetings and policy reviews.",
      votes: 18,
    },
  ];

  var UNION_DEFAULT_PRIORITIES = [
    {
      id: "union-1",
      thumb: "🤝",
      title: "Form a trusted organizing committee",
      description:
        "Identify a small group of coworkers who are trusted, representative of shifts and departments, and able to keep the campaign confidential.",
      votes: 44,
    },
    {
      id: "union-2",
      thumb: "🗺️",
      title: "Map the workplace and social networks",
      description:
        "Chart departments, shifts, supervisors, and who talks to whom so outreach covers the whole site without leaving gaps.",
      votes: 40,
    },
    {
      id: "union-3",
      thumb: "📋",
      title: "List the issues coworkers actually care about",
      description:
        "Collect pay, scheduling, safety, respect, and benefit concerns from conversations — not from rumors — so the campaign speaks to real problems.",
      votes: 37,
    },
    {
      id: "union-4",
      thumb: "💬",
      title: "Hold confidential one-on-one conversations",
      description:
        "Talk off the clock, in person or in private spaces. Listen first, share your own reasons, and never pressure or out anyone.",
      votes: 34,
    },
    {
      id: "union-5",
      thumb: "📵",
      title: "Keep organizing off company systems",
      description:
        "Stay off work email, chat, phones, and badges. Use personal devices and in-person meetings so management cannot monitor the committee.",
      votes: 31,
    },
    {
      id: "union-6",
      thumb: "⚖️",
      title: "Learn your legal right to organize",
      description:
        "Know that workers may discuss unions and working conditions. Document retaliation, and do not use company time or property for campaign work.",
      votes: 27,
    },
    {
      id: "union-7",
      thumb: "📞",
      title: "Connect with an established union organizer",
      description:
        "Reach a union that already represents similar workplaces for strategy, legal support, and a realistic path to recognition.",
      votes: 24,
    },
    {
      id: "union-8",
      thumb: "📊",
      title: "Gauge majority support before going public",
      description:
        "Track who is with you, unsure, or opposed. Stay quiet until a strong majority is ready so the first public step is not a surprise minority.",
      votes: 21,
    },
    {
      id: "union-9",
      thumb: "✍️",
      title: "Sign authorization cards when the time is right",
      description:
        "Collect signed cards only after support is solid. Keep them secure, and do not store names or copies on company devices.",
      votes: 18,
    },
    {
      id: "union-10",
      thumb: "🛡️",
      title: "Prepare coworkers for management's response",
      description:
        "Expect captive-audience meetings and anti-union messaging. Agree in advance how to stay united, document threats, and support anyone who is targeted.",
      votes: 15,
    },
  ];

  var PLATFORM_DEFAULT_PRIORITIES = [
    {
      id: "plat-1",
      thumb: "🧭",
      title: "Agree on a destination platform that matches our values",
      description:
        "Compare alternatives on moderation, data practices, and community fit, then pick where we will reconvene.",
      votes: 44,
    },
    {
      id: "plat-2",
      thumb: "🗺️",
      title: "Map who we need to bring and where they are now",
      description:
        "List current networks, group admins, and people who would be left behind if we move without a plan.",
      votes: 40,
    },
    {
      id: "plat-3",
      thumb: "📅",
      title: "Set a shared migration timeline and cutover date",
      description:
        "Choose when new posts stop on the old networks and when the new home becomes the official one.",
      votes: 36,
    },
    {
      id: "plat-4",
      thumb: "🔐",
      title: "Create the new accounts, pages, and admin roles",
      description:
        "Register the group presence, assign trusted admins, and lock down recovery and two-factor authentication.",
      votes: 32,
    },
    {
      id: "plat-5",
      thumb: "📦",
      title: "Export archives and move essential content",
      description:
        "Save posts, media, member lists, and links we still need so nothing important is stranded on the old networks.",
      votes: 28,
    },
    {
      id: "plat-6",
      thumb: "📣",
      title: "Announce the move and keep the community informed",
      description:
        "Post a clear why, where, and when — and pin reminders until most people have arrived.",
      votes: 24,
    },
    {
      id: "plat-7",
      thumb: "🤝",
      title: "Help members join and verify their new accounts",
      description:
        "Share setup guides, answer questions, and confirm people can find each other on the new platform.",
      votes: 20,
    },
    {
      id: "plat-8",
      thumb: "🔗",
      title: "Redirect links and wind down the old presence",
      description:
        "Update bios, websites, and pinned posts, then freeze or delete old pages once the move is complete.",
      votes: 16,
    },
  ];

  var BAKERY_HIRE_TRAIN_WHITEBOARD = {
    panX: 0,
    panY: 0,
    zoom: 1,
    strokes: [],
    texts: [
      {
        id: "text-bakery-crew",
        x: 72,
        y: 36,
        width: 420,
        height: 72,
        text: "Kitchen crew on the floor",
        color: "#111111",
        fontFamily: "Source Sans 3",
      },
      {
        id: "text-bakery-open-roles",
        x: 72,
        y: 368,
        width: 360,
        height: 56,
        text: "Open roles to hire",
        color: "#111111",
        fontFamily: "Source Sans 3",
      },
    ],
    contracts: [],
    consensus: [],
    polls: [],
    heatMaps: [],
    images: [],
    hires: [
      {
        id: "hire-bakery-counter",
        x: 72,
        y: 440,
        width: 360,
        height: 220,
        hireType: "service",
        role: "Counter staff — till, display & customer service",
        selectionCount: 2,
        selectAllQualifying: false,
        nominees: [],
        sources: [],
      },
      {
        id: "hire-bakery-trainer",
        x: 468,
        y: 440,
        width: 360,
        height: 220,
        hireType: "service",
        role: "Floor trainer — onboard bakers and counter staff",
        selectionCount: 1,
        selectAllQualifying: false,
        nominees: [],
        sources: [],
      },
    ],
    staff: [
      {
        id: "staff-bakery-contract-roster",
        x: 72,
        y: 128,
        width: 360,
        height: 280,
        title: "Staff under contract",
        members: [
          {
            id: "staff-alex",
            proId: "pro-alex-ramirez",
            name: "Alex Ramirez",
            title: "Baker assistant — dough prep, scaling & oven loading",
            avatar:
              "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=80",
            contract: "Under contract",
          },
          {
            id: "staff-jordan",
            proId: "pro-jordan-lee",
            name: "Jordan Lee",
            title: "Baker assistant — pastry finishing & display",
            avatar:
              "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&q=80",
            contract: "Under contract",
          },
          {
            id: "staff-sam",
            proId: "pro-sam-okafor",
            name: "Sam Okafor",
            title: "Baker assistant — packaging, labeling & delivery prep",
            avatar:
              "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&h=120&fit=crop&q=80",
            contract: "Under contract",
          },
          {
            id: "staff-taylor",
            proId: "pro-taylor-nguyen",
            name: "Taylor Nguyen",
            title: "Baker assistant — sanitation, inventory & prep lists",
            avatar:
              "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&q=80",
            contract: "Under contract",
          },
        ],
      },
    ],
    staffTiles: [
      {
        id: "tile-alex",
        x: 468,
        y: 128,
        width: 132,
        height: 148,
        name: "Alex Ramirez",
        role: "Dough prep",
        proId: "pro-alex-ramirez",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=80",
      },
      {
        id: "tile-jordan",
        x: 616,
        y: 128,
        width: 132,
        height: 148,
        name: "Jordan Lee",
        role: "Pastry finishing",
        proId: "pro-jordan-lee",
        avatar:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&q=80",
      },
      {
        id: "tile-sam",
        x: 468,
        y: 292,
        width: 132,
        height: 148,
        name: "Sam Okafor",
        role: "Packaging",
        proId: "pro-sam-okafor",
        avatar:
          "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&h=120&fit=crop&q=80",
      },
      {
        id: "tile-taylor",
        x: 616,
        y: 292,
        width: 132,
        height: 148,
        name: "Taylor Nguyen",
        role: "Sanitation",
        proId: "pro-taylor-nguyen",
        avatar:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&q=80",
      },
    ],
    meetings: [],
    connectors: [],
    folders: [],
    documents: [],
    history: ["text", "text", "staff", "staff-tile", "staff-tile", "staff-tile", "staff-tile", "hire", "hire"],
  };

  var BAKERY_DEFAULT_PRIORITIES = [
    {
      id: "bakery-1",
      thumb: "📝",
      title: "Write a business plan and financial projections",
      description:
        "Define your concept, target customers, startup costs, pricing, and break-even timeline.",
      votes: 45,
    },
    {
      id: "bakery-2",
      thumb: "💰",
      title: "Secure startup funding and business banking",
      description:
        "Open accounts, explore loans or investors, and set aside working capital for the first months.",
      votes: 41,
    },
    {
      id: "bakery-3",
      thumb: "📍",
      title: "Choose a location and negotiate lease terms",
      description:
        "Compare foot traffic, parking, utilities, and build-out allowances for Cherry Gardens Road or nearby.",
      votes: 37,
    },
    {
      id: "bakery-4",
      thumb: "📋",
      title: "Register the business and obtain licenses",
      description:
        "File company registration, tax IDs, food-handler permits, and any local bakery operating approvals.",
      votes: 33,
    },
    {
      id: "bakery-5",
      thumb: "🍞",
      title: "Design kitchen layout and source equipment",
      description:
        "Plan ovens, mixers, prep tables, refrigeration, and ventilation to match your menu and volume.",
      votes: 29,
    },
    {
      id: "bakery-6",
      thumb: "👨‍🍳",
      title: "Develop recipes and run test batches",
      description:
        "Standardize breads, pastries, and signature items; document yields, timing, and ingredient costs.",
      votes: 25,
    },
    {
      id: "bakery-7",
      thumb: "👥",
      title: "Hire and train bakery and counter staff",
      description:
        "Recruit bakers and front-of-house help, schedule shifts, and train on recipes, safety, and service.",
      votes: 21,
      whiteboard: BAKERY_HIRE_TRAIN_WHITEBOARD,
    },
    {
      id: "bakery-8",
      thumb: "📦",
      title: "Set up suppliers and inventory tracking",
      description:
        "Contract flour, dairy, and packaging vendors; track par levels, waste, and reorder points.",
      votes: 17,
    },
    {
      id: "bakery-9",
      thumb: "🎨",
      title: "Branding, signage, and pre-opening marketing",
      description:
        "Finalize name, logo, storefront signage, social pages, and a opening-week promotion plan.",
      votes: 14,
    },
    {
      id: "bakery-10",
      thumb: "✅",
      title: "Pass health inspections and run a soft opening",
      description:
        "Complete final inspections, invite neighbors for a trial service, and fix issues before grand opening.",
      votes: 11,
    },
    {
      id: "bakery-11",
      thumb: "🎉",
      title: "Grand opening and neighborhood outreach",
      description:
        "Launch publicly, coordinate bulk-order pickups, and collect feedback from Cherry Gardens Road customers.",
      votes: 8,
    },
    {
      id: "bakery-12",
      thumb: "📣",
      title: "Grow social media and local online listings",
      description:
        "Post daily on Instagram and Facebook, keep Google Business updated, and respond to reviews promptly.",
      votes: 7,
    },
    {
      id: "bakery-13",
      thumb: "🎁",
      title: "Launch a customer loyalty and referral program",
      description:
        "Offer punch cards, birthday treats, and neighbor referral discounts to turn first visits into repeat orders.",
      votes: 6,
    },
    {
      id: "bakery-14",
      thumb: "🏢",
      title: "Partner with offices and schools for catering",
      description:
        "Pitch weekly bread trays, meeting pastries, and event platters to nearby workplaces and parent groups.",
      votes: 5,
    },
    {
      id: "bakery-15",
      thumb: "🌟",
      title: "Run seasonal promotions and community events",
      description:
        "Plan holiday specials, weekend tastings, and pop-ups with local vendors to keep foot traffic growing.",
      votes: 4,
    },
  ];

  var FAMILY_DEFAULT_PRIORITIES = [
    {
      id: "family-1",
      thumb: "📅",
      title: "Family calendar and Sunday dinners",
      description:
        "Keep school, work, and gatherings on one calendar. Confirm Sunday dinner plans by Friday.",
      votes: 48,
    },
    {
      id: "family-2",
      thumb: "💰",
      title: "Shared household budget",
      description:
        "Track groceries, bills, and allowances so everyone can see what is already committed.",
      votes: 44,
    },
    {
      id: "family-3",
      thumb: "🎨",
      title: "Family crest, colors, and shared designs",
      description:
        "Hold the Cool Family crest, print colors, photo templates, and anything we put on shirts or cards.",
      votes: 41,
    },
    {
      id: "family-4",
      thumb: "🧳",
      title: "Vacations and reunions",
      description:
        "Pick dates, split travel costs, and keep packing lists in one place before anyone books.",
      votes: 36,
    },
    {
      id: "family-5",
      thumb: "🧹",
      title: "Chore and errand rotation",
      description:
        "Rotate kitchen, laundry, and weekend errands so the load stays visible and fair.",
      votes: 31,
    },
    {
      id: "family-6",
      thumb: "📷",
      title: "Photo album and keepsake archive",
      description:
        "Collect portraits, event photos, and scanned letters so designs and memories stay together.",
      votes: 27,
    },
    {
      id: "family-7",
      thumb: "🗂️",
      title: "School, health, and emergency documents",
      description:
        "Keep contacts, insurance cards, and school forms ready for whoever is on call.",
      votes: 22,
    },
  ];

  var DEFAULT_PRIORITIES = CHARITY_DEFAULT_PRIORITIES;

  var BAKERY_TEAM_IDS = {
    "team-demo-bakery-cherry-gardens": true,
  };

  var UNION_TEAM_IDS = {
    "team-demo-amazon-accountability": true,
  };

  var PLATFORM_TEAM_IDS = {
    "team-mpc6qag0": true,
  };

  var FAMILY_TEAM_IDS = {
    "team-demo-cool-family": true,
  };

  var DEFAULT_THUMB_BY_ID = {};
  CHARITY_DEFAULT_PRIORITIES.forEach(function (item) {
    DEFAULT_THUMB_BY_ID[item.id] = item.thumb;
  });
  BAKERY_DEFAULT_PRIORITIES.forEach(function (item) {
    DEFAULT_THUMB_BY_ID[item.id] = item.thumb;
  });
  UNION_DEFAULT_PRIORITIES.forEach(function (item) {
    DEFAULT_THUMB_BY_ID[item.id] = item.thumb;
  });
  PLATFORM_DEFAULT_PRIORITIES.forEach(function (item) {
    DEFAULT_THUMB_BY_ID[item.id] = item.thumb;
  });
  FAMILY_DEFAULT_PRIORITIES.forEach(function (item) {
    DEFAULT_THUMB_BY_ID[item.id] = item.thumb;
  });

  function thumbForId(id) {
    if (DEFAULT_THUMB_BY_ID[id]) return DEFAULT_THUMB_BY_ID[id];
    var hash = 0;
    for (var i = 0; i < id.length; i++) {
      hash = (hash + id.charCodeAt(i)) % THUMB_EMOJI.length;
    }
    return THUMB_EMOJI[hash];
  }

  function ensureItemThumb(item) {
    if (!item.thumb) {
      item.thumb = thumbForId(item.id);
    }
    return item.thumb;
  }

  function ensureAllThumbs(items) {
    if (!items) return;
    items.forEach(ensureItemThumb);
  }

  function isBakeryTeam(team) {
    if (!team) return false;
    if (BAKERY_TEAM_IDS[team.id]) return true;
    if (team.prioritiesProfile === "bakery") return true;
    return /bakery/i.test(team.name || team.groupName || "");
  }

  function isUnionTeam(team) {
    if (!team) return false;
    if (UNION_TEAM_IDS[team.id]) return true;
    if (team.prioritiesProfile === "union") return true;
    return false;
  }

  function isPlatformTeam(team) {
    if (!team) return false;
    if (PLATFORM_TEAM_IDS[team.id]) return true;
    if (team.prioritiesProfile === "platform") return true;
    var label = String(team.name || team.groupName || "").toLowerCase();
    return label.indexOf("better platform") !== -1;
  }

  function isFamilyTeam(team) {
    if (!team) return false;
    if (FAMILY_TEAM_IDS[team.id]) return true;
    if (team.prioritiesProfile === "family") return true;
    if (
      window.StarlingUserTeams &&
      typeof window.StarlingUserTeams.isCoolFamilyTeam === "function" &&
      window.StarlingUserTeams.isCoolFamilyTeam(team)
    ) {
      return true;
    }
    var label = String(team.name || team.groupName || "").trim().toLowerCase();
    return label === "cool family";
  }

  function defaultPrioritiesForTeam(team) {
    if (isFamilyTeam(team)) return FAMILY_DEFAULT_PRIORITIES;
    if (isBakeryTeam(team)) return BAKERY_DEFAULT_PRIORITIES;
    if (isUnionTeam(team)) return UNION_DEFAULT_PRIORITIES;
    if (isPlatformTeam(team)) return PLATFORM_DEFAULT_PRIORITIES;
    return CHARITY_DEFAULT_PRIORITIES;
  }

  function prioritiesMatchTemplate(items, template) {
    if (!items || !items.length || !template || !template.length) return false;
    return items[0].title === template[0].title;
  }

  function charityTemplateIdSet() {
    var charityIds = {};
    CHARITY_DEFAULT_PRIORITIES.forEach(function (item) {
      charityIds[item.id] = true;
    });
    return charityIds;
  }

  function hasCharityTemplateItems(items) {
    if (!items || !items.length) return false;
    var charityIds = charityTemplateIdSet();
    return items.some(function (item) {
      return !!(
        item &&
        (charityIds[item.id] || item.title === LEGACY_CHARITY_FIRST_TITLE)
      );
    });
  }

  function stripCharityTemplateItems(items) {
    var charityIds = charityTemplateIdSet();
    return (items || []).filter(function (item) {
      return (
        item &&
        !charityIds[item.id] &&
        item.title !== LEGACY_CHARITY_FIRST_TITLE
      );
    });
  }

  function removedPrioritySet(team) {
    var removed = {};
    if (!team || !team.removedPriorityIds) return removed;
    team.removedPriorityIds.forEach(function (id) {
      if (id) removed[id] = true;
    });
    return removed;
  }

  function isPriorityRemoved(team, item) {
    if (!item) return false;
    var removed = removedPrioritySet(team);
    if (typeof item === "string") return !!removed[item];
    return !!(removed[item.id] || (item.title && removed[item.title]));
  }

  function cloneWhiteboard(board) {
    if (!board || typeof board !== "object") return null;
    try {
      return JSON.parse(JSON.stringify(board));
    } catch (err) {
      return null;
    }
  }

  function whiteboardHasArrangements(board) {
    if (!board || typeof board !== "object") return false;
    var keys = [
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
    ];
    return keys.some(function (key) {
      return board[key] && board[key].length;
    });
  }

  function templateWhiteboardFor(team, priorityId) {
    var source = defaultPrioritiesForTeam(team);
    if (!source) return null;
    for (var i = 0; i < source.length; i++) {
      if (source[i] && source[i].id === priorityId && source[i].whiteboard) {
        return cloneWhiteboard(source[i].whiteboard);
      }
    }
    return null;
  }

  function clonePriorityRecord(item) {
    var copy = {
      id: item.id,
      thumb: item.thumb,
      title: item.title,
      description: item.description,
      votes: item.votes,
    };
    if (whiteboardHasArrangements(item.whiteboard)) {
      copy.whiteboard = cloneWhiteboard(item.whiteboard);
    }
    return copy;
  }

  function cloneDefaults(team) {
    var source = team ? defaultPrioritiesForTeam(team) : CHARITY_DEFAULT_PRIORITIES;
    return source
      .filter(function (item) {
        return !isPriorityRemoved(team, item);
      })
      .map(function (item) {
        return clonePriorityRecord(item);
      });
  }

  function sortByVotes(items) {
    return items.slice().sort(function (a, b) {
      if (b.votes !== a.votes) return b.votes - a.votes;
      return a.id.localeCompare(b.id);
    });
  }

  function appendMissingTemplateItems(team, template) {
    if (!team.priorities || !template) return;
    var existingIds = {};
    team.priorities.forEach(function (item) {
      existingIds[item.id] = true;
    });
    template.forEach(function (item) {
      if (existingIds[item.id]) return;
      if (isPriorityRemoved(team, item)) return;
      team.priorities.push(clonePriorityRecord(item));
    });
  }

  function hydrateTemplateWhiteboards(team) {
    if (!team || !team.priorities) return;
    var source = defaultPrioritiesForTeam(team);
    if (!source) return;
    var byId = {};
    source.forEach(function (item) {
      if (item && item.id && whiteboardHasArrangements(item.whiteboard)) {
        byId[item.id] = item.whiteboard;
      }
    });
    team.priorities.forEach(function (item) {
      if (!item || whiteboardHasArrangements(item.whiteboard)) return;
      var template = item.id && byId[item.id];
      if (!template) return;
      item.whiteboard = cloneWhiteboard(template);
    });
    source.forEach(function (item) {
      if (!item || !item.id) return;
      var match = team.priorities.find(function (priority) {
        return priority && priority.id === item.id;
      });
      if (!match) return;
      if (!match.title || match.title === match.id) match.title = item.title;
      if (!match.description) match.description = item.description;
      if (!match.thumb) match.thumb = item.thumb;
      if (match.votes == null) match.votes = item.votes;
    });
  }

  function isUserCreatedTeam(team) {
    return !!(team && team.source === "created");
  }

  function ensurePriorities(team) {
    if (!team) return [];
    stripRemovedPriorities(team);
    if (isUserCreatedTeam(team)) {
      if (!team.priorities) team.priorities = [];
      return sortByVotes(team.priorities);
    }
    var firstTitle =
      team.priorities && team.priorities[0] && team.priorities[0].title;
    var looksLikeCharity =
      prioritiesMatchTemplate(team.priorities, CHARITY_DEFAULT_PRIORITIES) ||
      firstTitle === LEGACY_CHARITY_FIRST_TITLE;
    if (!team.priorities || !team.priorities.length) {
      team.priorities = cloneDefaults(team);
    } else if (isBakeryTeam(team) && looksLikeCharity) {
      team.priorities = cloneDefaults(team);
    } else if (isBakeryTeam(team)) {
      appendMissingTemplateItems(team, BAKERY_DEFAULT_PRIORITIES);
    } else if (isUnionTeam(team) && hasCharityTemplateItems(team.priorities)) {
      team.priorities = stripCharityTemplateItems(team.priorities);
      if (!team.priorities.length) {
        team.priorities = cloneDefaults(team);
      } else {
        appendMissingTemplateItems(team, UNION_DEFAULT_PRIORITIES);
      }
    } else if (isUnionTeam(team)) {
      appendMissingTemplateItems(team, UNION_DEFAULT_PRIORITIES);
    } else if (isPlatformTeam(team) && hasCharityTemplateItems(team.priorities)) {
      team.priorities = stripCharityTemplateItems(team.priorities);
      if (!team.priorities.length) {
        team.priorities = cloneDefaults(team);
      } else {
        appendMissingTemplateItems(team, PLATFORM_DEFAULT_PRIORITIES);
      }
    } else if (isPlatformTeam(team)) {
      appendMissingTemplateItems(team, PLATFORM_DEFAULT_PRIORITIES);
    } else if (isFamilyTeam(team) && looksLikeCharity) {
      team.priorities = cloneDefaults(team);
    } else if (isFamilyTeam(team)) {
      appendMissingTemplateItems(team, FAMILY_DEFAULT_PRIORITIES);
    }
    stripRemovedPriorities(team);
    if (!team.priorities) team.priorities = [];
    hydrateTemplateWhiteboards(team);
    ensureAllThumbs(team.priorities);
    return sortByVotes(team.priorities);
  }

  function findIndex(team, id) {
    if (!team || !team.priorities) return -1;
    return team.priorities.findIndex(function (p) {
      return p.id === id;
    });
  }

  function vote(team, id, delta) {
    var idx = findIndex(team, id);
    if (idx < 0) return ensurePriorities(team);
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.canCastInContext &&
      !window.StarlingUserTeams.canCastInContext(team, "priorities", "u-self")
    ) {
      return sortByVotes(team.priorities);
    }
    var multiplier =
      window.StarlingUserTeams && window.StarlingUserTeams.controlledVoterIds
        ? Math.max(
            1,
            window.StarlingUserTeams.controlledVoterIds(team, "priorities", "u-self")
              .length
          )
        : 1;
    team.priorities[idx].votes = Math.max(
      0,
      (team.priorities[idx].votes || 0) + delta * multiplier
    );
    return sortByVotes(team.priorities);
  }

  function addItem(team, title, description) {
    ensurePriorities(team);
    var id = "pri-" + Date.now().toString(36);
    var item = {
      id: id,
      thumb: thumbForId(id),
      title: (title || "").trim() || "New priority",
      description: (description || "").trim(),
      votes: 0,
    };
    team.priorities.push(item);
    return sortByVotes(team.priorities);
  }

  function markPriorityRemoved(team, id) {
    if (!team || !id) return;
    if (!team.removedPriorityIds) team.removedPriorityIds = [];
    if (team.removedPriorityIds.indexOf(id) === -1) {
      team.removedPriorityIds.push(id);
    }
  }

  function stripRemovedPriorities(team) {
    if (!team || !team.priorities || !team.removedPriorityIds || !team.removedPriorityIds.length) {
      return;
    }
    var removed = {};
    team.removedPriorityIds.forEach(function (id) {
      if (id) removed[id] = true;
    });
    team.priorities = team.priorities.filter(function (item) {
      if (!item) return false;
      return !removed[item.id] && !removed[item.title];
    });
  }

  function removeItem(team, id) {
    if (!team || !team.priorities) return [];
    markPriorityRemoved(team, id);
    team.priorities = team.priorities.filter(function (p) {
      return p.id !== id;
    });
    if (
      team.id &&
      id &&
      window.StarlingUserTeams &&
      typeof window.StarlingUserTeams.removePriorityWhiteboard === "function"
    ) {
      window.StarlingUserTeams.removePriorityWhiteboard(team.id, id);
    }
    return sortByVotes(team.priorities);
  }

  function markComplete(team, id) {
    var idx = findIndex(team, id);
    if (idx < 0) return ensurePriorities(team);
    team.priorities[idx].completed = true;
    return sortByVotes(team.priorities);
  }

  function prioritiesPageUrl(team) {
    if (!team || !team.id) return "team-priorities.html";
    return "team-priorities.html?id=" + encodeURIComponent(team.id);
  }

  function getPriorityById(team, priorityId) {
    if (!team || !priorityId) return null;
    ensurePriorities(team);
    return (
      team.priorities.find(function (p) {
        return p.id === priorityId;
      }) || null
    );
  }

  function ensureWhiteboard(item) {
    if (!item.whiteboard) {
      item.whiteboard = {
        strokes: [],
        texts: [],
        contracts: [],
        consensus: [],
        polls: [],
        heatMaps: [],
        images: [],
        hires: [],
        staff: [],
        staffTiles: [],
        meetings: [],
        connectors: [],
        folders: [],
        documents: [],
        history: [],
        panX: 0,
        panY: 0,
        zoom: 1,
      };
    }
    if (!item.whiteboard.strokes) item.whiteboard.strokes = [];
    if (!item.whiteboard.texts) item.whiteboard.texts = [];
    if (!item.whiteboard.contracts) item.whiteboard.contracts = [];
    if (!item.whiteboard.consensus) item.whiteboard.consensus = [];
    if (!item.whiteboard.polls) item.whiteboard.polls = [];
    if (!item.whiteboard.heatMaps) item.whiteboard.heatMaps = [];
    if (!item.whiteboard.images) item.whiteboard.images = [];
    if (!item.whiteboard.hires) item.whiteboard.hires = [];
    if (!item.whiteboard.staff) item.whiteboard.staff = [];
    if (!item.whiteboard.staffTiles) item.whiteboard.staffTiles = [];
    if (!item.whiteboard.meetings) item.whiteboard.meetings = [];
    if (!item.whiteboard.connectors) item.whiteboard.connectors = [];
    if (!item.whiteboard.folders) item.whiteboard.folders = [];
    if (!item.whiteboard.documents) item.whiteboard.documents = [];
    if (!item.whiteboard.history) item.whiteboard.history = [];
    return item.whiteboard;
  }

  function getWhiteboard(team, priorityId) {
    var item = getPriorityById(team, priorityId);
    if (!item) {
      return {
        strokes: [],
        texts: [],
        contracts: [],
        consensus: [],
        polls: [],
        heatMaps: [],
        images: [],
        hires: [],
        staff: [],
        staffTiles: [],
        meetings: [],
        connectors: [],
        folders: [],
        documents: [],
        history: [],
        panX: 0,
        panY: 0,
        zoom: 1,
      };
    }
    var stored = null;
    if (
      team &&
      team.id &&
      window.StarlingUserTeams &&
      typeof window.StarlingUserTeams.readPriorityWhiteboard === "function"
    ) {
      stored = window.StarlingUserTeams.readPriorityWhiteboard(
        team.id,
        item.id || priorityId
      );
    }
    var fallback = templateWhiteboardFor(team, item.id || priorityId);
    if (whiteboardHasArrangements(stored)) {
      item.whiteboard = stored;
    } else if (whiteboardHasArrangements(item.whiteboard)) {
      item.whiteboard = cloneWhiteboard(item.whiteboard);
    } else if (whiteboardHasArrangements(fallback)) {
      item.whiteboard = fallback;
    }
    var board = ensureWhiteboard(item);
    if (
      team &&
      team.id &&
      whiteboardHasArrangements(board) &&
      !whiteboardHasArrangements(stored) &&
      window.StarlingUserTeams &&
      typeof window.StarlingUserTeams.savePriorityWhiteboard === "function"
    ) {
      window.StarlingUserTeams.savePriorityWhiteboard(
        team.id,
        item.id || priorityId,
        board
      );
    }
    return board;
  }

  function saveWhiteboard(team, priorityId, board) {
    if (!team || !priorityId || !board) return false;
    var item = getPriorityById(team, priorityId);
    if (item) item.whiteboard = board;
    if (
      team.id &&
      window.StarlingUserTeams &&
      typeof window.StarlingUserTeams.savePriorityWhiteboard === "function"
    ) {
      return window.StarlingUserTeams.savePriorityWhiteboard(
        team.id,
        item && item.id ? item.id : priorityId,
        board
      );
    }
    return false;
  }

  function whiteboardPageUrl(team, priorityId) {
    var url = "priority-whiteboard.html?priority=" + encodeURIComponent(priorityId || "");
    if (team && team.id) url += "&id=" + encodeURIComponent(team.id);
    return url;
  }

  global.StarlingPriorities = {
    DEFAULT_PRIORITIES: DEFAULT_PRIORITIES,
    CHARITY_DEFAULT_PRIORITIES: CHARITY_DEFAULT_PRIORITIES,
    BAKERY_DEFAULT_PRIORITIES: BAKERY_DEFAULT_PRIORITIES,
    UNION_DEFAULT_PRIORITIES: UNION_DEFAULT_PRIORITIES,
    PLATFORM_DEFAULT_PRIORITIES: PLATFORM_DEFAULT_PRIORITIES,
    FAMILY_DEFAULT_PRIORITIES: FAMILY_DEFAULT_PRIORITIES,
    isBakeryTeam: isBakeryTeam,
    isUnionTeam: isUnionTeam,
    isPlatformTeam: isPlatformTeam,
    isFamilyTeam: isFamilyTeam,
    THUMB_EMOJI: THUMB_EMOJI,
    ensurePriorities: ensurePriorities,
    ensureItemThumb: ensureItemThumb,
    getPriorityById: getPriorityById,
    getWhiteboard: getWhiteboard,
    saveWhiteboard: saveWhiteboard,
    ensureWhiteboard: ensureWhiteboard,
    sortByVotes: sortByVotes,
    vote: vote,
    addItem: addItem,
    removeItem: removeItem,
    markComplete: markComplete,
    prioritiesPageUrl: prioritiesPageUrl,
    whiteboardPageUrl: whiteboardPageUrl,
  };
})(typeof window !== "undefined" ? window : this);
