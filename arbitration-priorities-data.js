(function (global) {
  var THUMB_EMOJI = ["📋", "🤝", "💝", "🍎", "🏥", "📊", "⚖️", "🌱", "📣", "🛡️"];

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

  var EXPERTISE_LABELS = {
    business: "Business & contracts",
    software: "Software and Coding",
    labor: "Labor & workplace",
    consumer: "Consumer & marketplace",
    other: "Other",
  };

  /**
   * Arbitration panels: refund / payment-request case files awaiting ruling.
   * Case items include caseNumber + expertise for list/announcement display.
   */
  var ARBITRATION_DEFAULT_PRIORITIES = [
    {
      id: "case-sc-2847",
      kind: "case",
      caseNumber: "SC-2847",
      expertise: "business",
      status: "pending-review",
      thumb: "📁",
      title: "Escrow refund after incomplete software delivery",
      description:
        "Buyer seeks return of staged payments for a custom inventory system that missed contracted milestones. Review delivery evidence and escrow terms.",
      votes: 58,
    },
    {
      id: "case-sc-2839",
      kind: "case",
      caseNumber: "SC-2839",
      expertise: "labor",
      status: "pending-review",
      thumb: "📁",
      title: "Unpaid invoice request after accepted deliverables",
      description:
        "Contractor requests payment on an approved statement of work; client withholds the final invoice. Weigh acceptance records against payment schedule.",
      votes: 54,
    },
    {
      id: "case-sc-2831",
      kind: "case",
      caseNumber: "SC-2831",
      expertise: "consumer",
      status: "pending-review",
      thumb: "📁",
      title: "Marketplace refund refused after damaged shipment",
      description:
        "Seller cites final-sale policy; buyer submits carrier damage photos and requests a full refund. Apply platform rules and shipping records.",
      votes: 52,
    },
    {
      id: "case-sc-2824",
      kind: "case",
      caseNumber: "SC-2824",
      expertise: "software",
      status: "completed",
      completed: true,
      thumb: "📁",
      title: "SaaS subscription refund after cancelled seats",
      description:
        "Customer sought prorated refund when seats were removed mid-term. Ruling issued from cancellation policy and billing logs.",
      votes: 34,
    },
    {
      id: "case-sc-2818",
      kind: "case",
      caseNumber: "SC-2818",
      expertise: "business",
      status: "completed",
      completed: true,
      thumb: "📁",
      title: "Partial refund demand after short-shipped order",
      description:
        "Co-op paid for a full pallet; supplier delivered 70%. Partial refund and credit remedy closed.",
      votes: 31,
    },
    {
      id: "case-sc-2810",
      kind: "case",
      caseNumber: "SC-2810",
      expertise: "labor",
      status: "completed",
      completed: true,
      thumb: "📁",
      title: "Weekend premium payment request",
      description:
        "Workers requested unpaid weekend differential. Schedule logs and compensation rules settled the payment claim.",
      votes: 28,
    },
    {
      id: "case-sc-2803",
      kind: "case",
      caseNumber: "SC-2803",
      expertise: "consumer",
      status: "completed",
      completed: true,
      thumb: "📁",
      title: "Booth fee refund after cancelled market day",
      description:
        "Vendor sought fee return after weather cancellation. Refund issued under posted notice policy.",
      votes: 25,
    },
    {
      id: "case-sc-2796",
      kind: "case",
      caseNumber: "SC-2796",
      expertise: "software",
      status: "completed",
      completed: true,
      thumb: "📁",
      title: "In-app purchase refund after failed plugin unlock",
      description:
        "Buyer requested chargeback when a paid unlock never activated. Refund assigned from store receipt and activation logs.",
      votes: 22,
    },
  ];

  function caseWhiteboard(item) {
    var typeByExpertise = {
      business: "escrow",
      software: "staged-release",
      labor: "vesting",
      consumer: "conditional-vault",
    };
    var typeId = typeByExpertise[item.expertise] || "escrow";
    var closed = !!(item.completed || item.status === "completed");
    return {
      panX: 0,
      panY: 0,
      zoom: 1,
      strokes: [],
      texts: [
        {
          id: "text-" + item.caseNumber,
          x: 72,
          y: 36,
          width: 540,
          height: 72,
          text: "Case " + item.caseNumber + " — " + (item.title || "Ruling"),
          color: "#111111",
          fontFamily: "Source Sans 3",
        },
      ],
      contracts: [
        {
          id: "contract-" + item.caseNumber,
          x: 72,
          y: 140,
          width: 168,
          height: 120,
          typeId: typeId,
          href: "#",
        },
      ],
      consensus: [
        {
          id: "consensus-" + item.caseNumber,
          x: 280,
          y: 140,
          width: 176,
          height: 96,
          systemId: "supermajority",
          aim: closed ? "Ruling issued" : "Issue a ruling",
          voteSubjectType: "other",
          voteOptions: [],
          voteStartsAt: "2026-09-01T12:00:00.000Z",
          voteDurationMs: 7 * 24 * 3600 * 1000,
          voteClosed: closed,
        },
      ],
      polls: [],
      heatMaps: [],
      images: [],
      hires: [],
      staff: [],
      staffTiles: [],
      meetings: [],
      connectors: [],
      folders: [
        {
          id: "folder-evidence-" + item.caseNumber,
          name: "Evidence",
          x: 500,
          y: 140,
          width: 88,
          height: 96,
        },
      ],
      documents: [
        {
          id: "doc-brief-" + item.caseNumber,
          name: "Case brief",
          body: item.description || "",
          x: 500,
          y: 260,
          width: 80,
          height: 96,
        },
      ],
      history: ["text", "contract", "consensus", "folder", "document"],
    };
  }

  ARBITRATION_DEFAULT_PRIORITIES.forEach(function (item) {
    item.whiteboard = caseWhiteboard(item);
  });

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

  var DEFAULT_PRIORITIES = CHARITY_DEFAULT_PRIORITIES;

  var BAKERY_TEAM_IDS = {
    "team-demo-bakery-cherry-gardens": true,
  };

  var DEFAULT_THUMB_BY_ID = {};
  CHARITY_DEFAULT_PRIORITIES.forEach(function (item) {
    DEFAULT_THUMB_BY_ID[item.id] = item.thumb;
  });
  BAKERY_DEFAULT_PRIORITIES.forEach(function (item) {
    DEFAULT_THUMB_BY_ID[item.id] = item.thumb;
  });
  ARBITRATION_DEFAULT_PRIORITIES.forEach(function (item) {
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

  function isArbitrationRoom(team) {
    if (!team) return false;
    if (team.prioritiesProfile === "arbitration") return true;
    if (team.source === "arbitration-room") return true;
    if (team.groupType === "arbitration" || team.category === "arbitration") {
      return true;
    }
    return false;
  }

  function expertiseLabel(expertiseId) {
    if (
      window.StarlingArbitrationTeams &&
      window.StarlingArbitrationTeams.getCategoryLabel
    ) {
      return window.StarlingArbitrationTeams.getCategoryLabel(expertiseId);
    }
    return EXPERTISE_LABELS[expertiseId] || expertiseId || "General";
  }

  function bareCaseTitle(title, caseNumber) {
    var cleaned = String(title == null ? "" : title).trim();
    if (!cleaned) return "";
    var num = String(caseNumber || "").trim();
    if (!num) return cleaned;
    var escaped = num.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var re = new RegExp("^(#\\s*)?" + escaped + "\\s*[—–\\-:|]\\s*", "i");
    var guard = 0;
    while (re.test(cleaned) && guard < 64) {
      cleaned = cleaned.replace(re, "").trim();
      guard += 1;
    }
    return cleaned;
  }

  function displayCaseTitle(item) {
    if (!item) return "Untitled case";
    var bare = bareCaseTitle(item.title, item.caseNumber) || "Untitled case";
    if (item.caseNumber) return "#" + item.caseNumber + " — " + bare;
    return bare;
  }

  function enrichArbitrationItem(item) {
    if (!item) return item;
    ensureItemThumb(item);
    if (item.kind === "case" || item.caseNumber) {
      item.kind = "case";
      item.expertiseLabel =
        item.expertiseLabel || expertiseLabel(item.expertise);
      if (item.caseNumber && item.title) {
        var bare = bareCaseTitle(item.title, item.caseNumber);
        if (bare !== String(item.title || "").trim()) {
          item.title = bare || "Untitled case";
        }
      }
      if (item.completed || item.status === "completed") {
        item.completed = true;
        item.status = "completed";
      } else {
        item.status = item.status || "pending-review";
        item.completed = false;
      }
    } else {
      item.kind = item.kind || "ops";
    }
    return item;
  }

  function defaultPrioritiesForTeam(team) {
    if (isArbitrationRoom(team)) return ARBITRATION_DEFAULT_PRIORITIES;
    return isBakeryTeam(team) ? BAKERY_DEFAULT_PRIORITIES : CHARITY_DEFAULT_PRIORITIES;
  }

  function prioritiesMatchTemplate(items, template) {
    if (!items || !items.length || !template || !template.length) return false;
    return items[0].title === template[0].title;
  }

  function looksLikeCharityPriorities(items) {
    if (!items || !items.length) return false;
    var charityIds = {};
    CHARITY_DEFAULT_PRIORITIES.forEach(function (item) {
      charityIds[item.id] = true;
    });
    var hits = 0;
    items.forEach(function (item) {
      if (item && charityIds[item.id]) hits += 1;
    });
    return hits >= 3;
  }

  function cloneDefaults(team) {
    var source = team ? defaultPrioritiesForTeam(team) : CHARITY_DEFAULT_PRIORITIES;
    return source.map(function (item) {
      var cloned = {
        id: item.id,
        thumb: item.thumb,
        title: item.title,
        description: item.description,
        votes: item.votes,
      };
      if (item.kind) cloned.kind = item.kind;
      if (item.caseNumber) cloned.caseNumber = item.caseNumber;
      if (item.expertise) cloned.expertise = item.expertise;
      if (item.status) cloned.status = item.status;
      if (item.completed) cloned.completed = true;
      if (item.whiteboard) {
        try {
          cloned.whiteboard = JSON.parse(JSON.stringify(item.whiteboard));
        } catch (err) {
          cloned.whiteboard = item.whiteboard;
        }
      }
      if (isArbitrationRoom(team)) enrichArbitrationItem(cloned);
      return cloned;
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
      var cloned = {
        id: item.id,
        thumb: item.thumb,
        title: item.title,
        description: item.description,
        votes: item.votes,
      };
      if (item.kind) cloned.kind = item.kind;
      if (item.caseNumber) cloned.caseNumber = item.caseNumber;
      if (item.expertise) cloned.expertise = item.expertise;
      if (item.status) cloned.status = item.status;
      if (item.completed) cloned.completed = true;
      if (item.whiteboard) {
        try {
          cloned.whiteboard = JSON.parse(JSON.stringify(item.whiteboard));
        } catch (err) {
          cloned.whiteboard = item.whiteboard;
        }
      }
      if (isArbitrationRoom(team)) enrichArbitrationItem(cloned);
      team.priorities.push(cloned);
    });
  }

  function isUserCreatedTeam(team) {
    return !!(team && team.source === "created");
  }

  function ensurePriorities(team) {
    if (!team) return [];
    if (isUserCreatedTeam(team)) {
      if (!team.priorities) team.priorities = [];
      return sortByVotes(team.priorities);
    }
    if (!team.priorities || !team.priorities.length) {
      team.priorities = cloneDefaults(team);
    } else if (isArbitrationRoom(team) && looksLikeCharityPriorities(team.priorities)) {
      team.priorities = cloneDefaults(team);
    } else if (isArbitrationRoom(team)) {
      var caseItems = team.priorities.filter(function (item) {
        return item && (item.kind === "case" || item.caseNumber);
      });
      var hasNonCaseItems = team.priorities.some(function (item) {
        return !(item && (item.kind === "case" || item.caseNumber));
      });
      var demoById = {};
      ARBITRATION_DEFAULT_PRIORITIES.forEach(function (item) {
        demoById[item.id] = item;
      });
      var pureDemoList =
        caseItems.length > 0 &&
        caseItems.every(function (item) {
          return !!demoById[item.id];
        });

      if (!caseItems.length || looksLikeCharityPriorities(team.priorities)) {
        team.priorities = cloneDefaults(team);
      } else if (hasNonCaseItems) {
        team.priorities = caseItems;
        if (pureDemoList && !prioritiesMatchTemplate(team.priorities, ARBITRATION_DEFAULT_PRIORITIES)) {
          team.priorities = cloneDefaults(team);
        } else {
          team.priorities.forEach(enrichArbitrationItem);
        }
      } else if (
        pureDemoList &&
        !prioritiesMatchTemplate(team.priorities, ARBITRATION_DEFAULT_PRIORITIES)
      ) {
        // Refresh outdated demo case copy.
        team.priorities = cloneDefaults(team);
      } else {
        appendMissingTemplateItems(team, ARBITRATION_DEFAULT_PRIORITIES);
        team.priorities.forEach(enrichArbitrationItem);
      }
    } else if (
      isBakeryTeam(team) &&
      prioritiesMatchTemplate(team.priorities, CHARITY_DEFAULT_PRIORITIES)
    ) {
      team.priorities = cloneDefaults(team);
    } else if (isBakeryTeam(team)) {
      appendMissingTemplateItems(team, BAKERY_DEFAULT_PRIORITIES);
    }
    if (!team.priorities) team.priorities = [];
    var template = defaultPrioritiesForTeam(team) || [];
    var templateById = {};
    template.forEach(function (item) {
      if (item && item.id && item.whiteboard) templateById[item.id] = item.whiteboard;
    });
    team.priorities.forEach(function (item) {
      if (!item || !item.id || !templateById[item.id]) return;
      var board = item.whiteboard;
      var hasArrangements =
        board &&
        ["texts", "contracts", "consensus", "folders", "documents", "meetings", "images"].some(
          function (key) {
            return board[key] && board[key].length;
          }
        );
      if (!hasArrangements) {
        try {
          item.whiteboard = JSON.parse(JSON.stringify(templateById[item.id]));
        } catch (err) {
          item.whiteboard = templateById[item.id];
        }
      }
    });
    ensureAllThumbs(team.priorities);
    return sortByVotes(team.priorities);
  }

  function caseAnnouncementId(caseNumber) {
    return "a-case-" + String(caseNumber || "").toLowerCase();
  }

  function buildCaseAnnouncement(item, createdAt) {
    var number = item.caseNumber || "—";
    var label = item.expertiseLabel || expertiseLabel(item.expertise);
    return {
      id: caseAnnouncementId(number),
      type: "case",
      caseNumber: number,
      expertise: item.expertise || null,
      expertiseLabel: label,
      priorityId: item.id,
      title: "New case file #" + number,
      text:
        "Case file #" +
        number +
        " (" +
        label +
        ") was sent to the panel for ruling: " +
        (bareCaseTitle(item.title, item.caseNumber) || "Untitled case") +
        ".",
      createdAt: createdAt || new Date().toISOString(),
    };
  }

  function syncCaseAnnouncements(team) {
    if (!team || !isArbitrationRoom(team)) return false;
    ensurePriorities(team);
    if (!team.announcements) team.announcements = [];
    var byId = {};
    team.announcements.forEach(function (item) {
      if (item && item.id) byId[item.id] = item;
    });
    var changed = false;
    var baseTime = Date.now();
    var cases = team.priorities.filter(function (item) {
      return (
        item &&
        (item.kind === "case" || item.caseNumber) &&
        !(item.completed || item.status === "completed")
      );
    });
    cases.forEach(function (item, index) {
      var annId = caseAnnouncementId(item.caseNumber);
      var existing = byId[annId];
      if (existing) {
        var refreshed = buildCaseAnnouncement(item, existing.createdAt);
        if (
          existing.title !== refreshed.title ||
          existing.text !== refreshed.text ||
          existing.expertiseLabel !== refreshed.expertiseLabel
        ) {
          existing.title = refreshed.title;
          existing.text = refreshed.text;
          existing.expertise = refreshed.expertise;
          existing.expertiseLabel = refreshed.expertiseLabel;
          existing.priorityId = refreshed.priorityId;
          changed = true;
        }
        return;
      }
      var createdAt = new Date(baseTime - index * 3600000).toISOString();
      team.announcements.unshift(buildCaseAnnouncement(item, createdAt));
      byId[annId] = true;
      changed = true;
    });
    return changed;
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
      window.StarlingArbitrationRooms &&
      window.StarlingArbitrationRooms.canCastInContext &&
      !window.StarlingArbitrationRooms.canCastInContext(team, "priorities", "u-self")
    ) {
      return sortByVotes(team.priorities);
    }
    var multiplier =
      window.StarlingArbitrationRooms && window.StarlingArbitrationRooms.controlledVoterIds
        ? Math.max(
            1,
            window.StarlingArbitrationRooms.controlledVoterIds(team, "priorities", "u-self")
              .length
          )
        : 1;
    team.priorities[idx].votes = Math.max(
      0,
      (team.priorities[idx].votes || 0) + delta * multiplier
    );
    return sortByVotes(team.priorities);
  }

  function nextCaseNumber(team) {
    var max = 2847;
    (team.priorities || []).forEach(function (item) {
      if (!item || !item.caseNumber) return;
      var digits = String(item.caseNumber).replace(/\D+/g, "");
      var n = digits ? parseInt(digits, 10) : 0;
      if (n > max) max = n;
    });
    return "SC-" + (max + 1);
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
    if (isArbitrationRoom(team)) {
      item.id = "case-" + Date.now().toString(36);
      item.kind = "case";
      item.caseNumber = nextCaseNumber(team);
      item.expertise = "other";
      item.status = "pending-review";
      item.thumb = "📁";
      item.title = (title || "").trim() || "Untitled case";
      enrichArbitrationItem(item);
    }
    team.priorities.push(item);
    return sortByVotes(team.priorities);
  }

  function removeItem(team, id) {
    if (!team || !team.priorities) return [];
    team.priorities = team.priorities.filter(function (p) {
      return p.id !== id;
    });
    return sortByVotes(team.priorities);
  }

  function markComplete(team, id) {
    var idx = findIndex(team, id);
    if (idx < 0) return ensurePriorities(team);
    team.priorities[idx].completed = true;
    if (team.priorities[idx].kind === "case" || team.priorities[idx].caseNumber) {
      team.priorities[idx].status = "completed";
    }
    return sortByVotes(team.priorities);
  }

  function prioritiesPageUrl(team) {
    if (!team || !team.id) return "arbitration-priorities.html";
    return "arbitration-priorities.html?id=" + encodeURIComponent(team.id);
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
    function rich(board) {
      if (!board || typeof board !== "object") return false;
      return [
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
        "folders",
        "documents",
      ].some(function (key) {
        return board[key] && board[key].length;
      });
    }
    if (rich(stored)) {
      item.whiteboard = stored;
    } else if (!rich(item.whiteboard) && item.id) {
      var source = defaultPrioritiesForTeam(team) || [];
      for (var i = 0; i < source.length; i++) {
        if (source[i] && source[i].id === item.id && rich(source[i].whiteboard)) {
          try {
            item.whiteboard = JSON.parse(JSON.stringify(source[i].whiteboard));
          } catch (err) {
            item.whiteboard = source[i].whiteboard;
          }
          break;
        }
      }
    }
    var board = ensureWhiteboard(item);
    if (
      team &&
      team.id &&
      rich(board) &&
      !rich(stored) &&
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
        item ? item.id || priorityId : priorityId,
        board
      );
    }
    if (
      team.id &&
      window.StarlingArbitrationRooms &&
      typeof window.StarlingArbitrationRooms.upsertTeam === "function"
    ) {
      window.StarlingArbitrationRooms.upsertTeam(team);
      return true;
    }
    return false;
  }

  function whiteboardPageUrl(team, priorityId) {
    var url = "priority-whiteboard.html?priority=" + encodeURIComponent(priorityId || "");
    if (team && team.id) url += "&id=" + encodeURIComponent(team.id);
    return url;
  }

  function caseWorkspacePageUrl(team, priorityId) {
    var url = "arbitration-case.html?priority=" + encodeURIComponent(priorityId || "");
    if (team && team.id) url += "&id=" + encodeURIComponent(team.id);
    return url;
  }

  global.StarlingPriorities = {
    DEFAULT_PRIORITIES: DEFAULT_PRIORITIES,
    CHARITY_DEFAULT_PRIORITIES: CHARITY_DEFAULT_PRIORITIES,
    BAKERY_DEFAULT_PRIORITIES: BAKERY_DEFAULT_PRIORITIES,
    ARBITRATION_DEFAULT_PRIORITIES: ARBITRATION_DEFAULT_PRIORITIES,
    isBakeryTeam: isBakeryTeam,
    isArbitrationRoom: isArbitrationRoom,
    THUMB_EMOJI: THUMB_EMOJI,
    ensurePriorities: ensurePriorities,
    ensureItemThumb: ensureItemThumb,
    expertiseLabel: expertiseLabel,
    bareCaseTitle: bareCaseTitle,
    displayCaseTitle: displayCaseTitle,
    syncCaseAnnouncements: syncCaseAnnouncements,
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
    caseWorkspacePageUrl: caseWorkspacePageUrl,
  };
})(typeof window !== "undefined" ? window : this);
