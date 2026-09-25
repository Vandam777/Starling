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

  var HEALTH_DEFAULT_PRIORITIES = [
    {
      id: "health-1",
      thumb: "⚖️",
      title: "Write the member covenant and not-insurance disclosures",
      description:
        "State that Group Health is voluntary peer-to-peer medical sharing, not insurance and not a guarantee of payment. Spell out what members owe each other, what the group never promises, and how disputes are voted.",
      votes: 48,
    },
    {
      id: "health-2",
      thumb: "📋",
      title: "Set membership eligibility and prior-condition waiting periods",
      description:
        "Decide who can join, what health history must be disclosed, and when bills tied to already-known conditions become shareable. CrowdHealth-style groups typically wait two years, then cap prior-condition sharing.",
      votes: 45,
    },
    {
      id: "health-3",
      thumb: "💰",
      title: "Fix monthly costs: ops fee, share cap, and first-dollar member share",
      description:
        "Separate a small fee that pays advocates and tools from the monthly amount members send to someone with a bill. Set a hard monthly cap and a per-event member share (CrowdHealth uses $500, or $3,000 for maternity).",
      votes: 42,
    },
    {
      id: "health-4",
      thumb: "🔗",
      title: "Stand up member-to-member payment rails",
      description:
        "Match contributors to a specific member bill so money moves person-to-person, or use the team vault with a published matching record. Do not quietly pool funds. Open the receiving account when a member joins.",
      votes: 39,
    },
    {
      id: "health-5",
      thumb: "🤝",
      title: "Hire care advocates who stay with each family",
      description:
        "Pair every member with one advocate who knows their story, finds cash-pay doctors, and coordinates bills. This is the core hire at groups like CrowdHealth — not a rotating call center.",
      votes: 36,
    },
    {
      id: "health-6",
      thumb: "💼",
      title: "Hire bill negotiators with hospital coding experience",
      description:
        "Staff people who have worked medical coding or hospital billing, plus legal backup for inflated emergency invoices. Their job is to get cash prices and challenge chargemaster rates before the crowd is asked to fund.",
      votes: 33,
    },
    {
      id: "health-7",
      thumb: "🏥",
      title: "Build a cash-pay doctor and DPC directory",
      description:
        "Collect members' trusted physicians and add direct-primary-care, imaging, and surgery centers that quote cash. There is no insurance network — members may keep their doctor if that doctor will take a cash price.",
      votes: 30,
    },
    {
      id: "health-8",
      thumb: "📊",
      title: "Design bill intake, fair-price review, and funding ratings",
      description:
        "Members upload bills after paying the cash price (or before paying a large emergency bill). Review for legitimacy and fair market rate, then mark requests green or red so members know what is worth funding.",
      votes: 27,
    },
    {
      id: "health-9",
      thumb: "💊",
      title: "Partner for prescription discounts and short-term med sharing",
      description:
        "Issue a discount card at the pharmacy and share acute prescriptions tied to a health event for a limited window (often 12 months). Long-term maintenance drugs stay on the discount card, not the crowd.",
      votes: 24,
    },
    {
      id: "health-10",
      thumb: "📱",
      title: "Add virtual primary care, urgent care, and talk therapy",
      description:
        "Contract licensed virtual visits in all member states so everyday care does not hit an ER. Make those visits eligible for sharing so members use them first.",
      votes: 21,
    },
    {
      id: "health-11",
      thumb: "🌱",
      title: "Fund annual wellness without the first-dollar share",
      description:
        "Each year, share a modest wellness amount (exam, labs, well-child, gynecology, dental cleaning, vision exam, or a DPC membership fee) so members stay healthy before a crisis.",
      votes: 18,
    },
    {
      id: "health-12",
      thumb: "🚑",
      title: "Write emergency and planned-surgery playbooks",
      description:
        "Emergencies: notify the advocate before paying if the bill is large, then negotiate. Planned care: shop and pre-negotiate cash prices so the crowd funds a known amount before the procedure.",
      votes: 15,
    },
    {
      id: "health-13",
      thumb: "💝",
      title: "Map maternity as one event with a higher member share",
      description:
        "Treat prenatal, delivery, and postpartum as a single pregnancy event with a larger first-dollar share. Newborn wellness is a separate member event once the baby is added.",
      votes: 12,
    },
    {
      id: "health-14",
      thumb: "🛡️",
      title: "Keep state insurance mandates separate from sharing",
      description:
        "This membership does not satisfy Minimum Essential Coverage. Members in mandate states (including CA, MA, NJ, RI, VT, and DC) still need qualifying coverage on their own. Publish that in onboarding.",
      votes: 9,
    },
    {
      id: "health-15",
      thumb: "📣",
      title: "Recruit founding members and publish monthly funding reports",
      description:
        "Invite a first cohort large enough to spread big bills, track who actually contributes, and post what was asked, what was funded, and what was negotiated off. Transparency is what keeps a crowd funding the next bill.",
      votes: 6,
    },
  ];

  var FAMILY_DEFAULT_PRIORITIES = [
    {
      id: "family-1",
      thumb: "🧊",
      title: "Repair the refrigerator",
      description:
        "Hire an appliance technician to diagnose the leak and compressor noise, replace the failing part, and check whether a new fridge is cheaper than another repair.",
      votes: 44,
    },
    {
      id: "family-2",
      thumb: "☀️",
      title: "Buy and install solar panels",
      description:
        "Get three quotes for rooftop solar and a battery, confirm the roof can take the array, and hire a licensed installer before the rebate window closes.",
      votes: 42,
    },
    {
      id: "family-3",
      thumb: "✂️",
      title: "Hire an at-home barber",
      description:
        "Book a mobile barber or hairdresser who can do the whole household on Sundays so nobody loses a Saturday to the shop.",
      votes: 41,
    },
    {
      id: "family-4",
      thumb: "⚖️",
      title: "Get a lawyer for the neighbor dispute",
      description:
        "Hire a property lawyer for the fence line, noise, and drainage complaints next door. Send a letter before this turns into a court date.",
      votes: 40,
    },
    {
      id: "family-5",
      thumb: "🚿",
      title: "Hire a plumber for the downstairs leak",
      description:
        "Stop the ceiling stain in the den. Camera the line, replace the failed joint, and check the water heater while they are here.",
      votes: 39,
    },
    {
      id: "family-6",
      thumb: "💡",
      title: "Hire an electrician for the kitchen circuit",
      description:
        "The outlets trip when the kettle and toaster run together. Upgrade the circuit, add GFCI, and get the panel labeled.",
      votes: 38,
    },
    {
      id: "family-7",
      thumb: "🌬️",
      title: "Service the HVAC before winter",
      description:
        "Tune the furnace and A/C, replace filters, and decide whether the 18-year-old unit gets another season or a replacement bid.",
      votes: 37,
    },
    {
      id: "family-8",
      thumb: "🏠",
      title: "Replace the roof and inspect flashing",
      description:
        "Hire a roofer after the last storm. Compare shingle vs metal, check the chimney flashing, and confirm the warranty in writing.",
      votes: 36,
    },
    {
      id: "family-9",
      thumb: "🐛",
      title: "Pest control for the attic and garage",
      description:
        "Treat for mice, ants, and the wasp nest over the side door. Seal entry points so this is not a monthly emergency.",
      votes: 35,
    },
    {
      id: "family-10",
      thumb: "🧹",
      title: "Hire a weekly house cleaner",
      description:
        "Find a bonded cleaning crew for bathrooms, kitchen, and floors so weekends are family time instead of a second job.",
      votes: 34,
    },
    {
      id: "family-11",
      thumb: "🌿",
      title: "Hire a landscaper for lawn and garden",
      description:
        "Mow, edge, prune, and redo the front beds. Ask for a spring and fall package, not a one-off visit.",
      votes: 33,
    },
    {
      id: "family-12",
      thumb: "🧸",
      title: "Hire a nanny or after-school sitter",
      description:
        "Cover the 3–6 p.m. gap, homework, and pickup days. Check references, driving, and backup coverage for sick days.",
      votes: 32,
    },
    {
      id: "family-13",
      thumb: "📚",
      title: "Hire tutors for math and reading",
      description:
        "Weekly in-home or online help before report cards. Match a tutor to each kid instead of one generic session.",
      votes: 31,
    },
    {
      id: "family-14",
      thumb: "🐕",
      title: "Hire a dog walker and overnight pet sitter",
      description:
        "Weekday walks plus coverage when we travel. Meet the sitter at the house before the first overnight.",
      votes: 30,
    },
    {
      id: "family-15",
      thumb: "💪",
      title: "Hire a personal trainer for the household",
      description:
        "Someone who can do a family session at home — kids included — instead of four unused gym memberships.",
      votes: 29,
    },
    {
      id: "family-16",
      thumb: "🧾",
      title: "Hire a tax accountant for the household",
      description:
        "File the return, track side-gig income, and set estimated payments so April is not a scramble.",
      votes: 28,
    },
    {
      id: "family-17",
      thumb: "📜",
      title: "Hire an estate lawyer to update the will",
      description:
        "Guardianship, the house, and the accounts. Add a living will and powers of attorney while everyone is healthy.",
      votes: 27,
    },
    {
      id: "family-18",
      thumb: "🏡",
      title: "Hire a realtor to price the guest house",
      description:
        "Get a market opinion if we rent or sell the back unit. Compare property-management fees before listing.",
      votes: 26,
    },
    {
      id: "family-19",
      thumb: "📦",
      title: "Hire movers for Grandma's downsizing",
      description:
        "Pack, move, and donate. Book a crew that will also haul the furniture she does not want to keep.",
      votes: 25,
    },
    {
      id: "family-20",
      thumb: "🎨",
      title: "Hire painters for the bedrooms",
      description:
        "Prep, prime, and paint the kids' rooms and the hall. Get a lead-safe crew if the old paint might be pre-1978.",
      votes: 24,
    },
    {
      id: "family-21",
      thumb: "🔨",
      title: "Hire a carpenter to rebuild the deck",
      description:
        "Replace the rot, railings, and stairs. Pull the permit and confirm the joists before anyone hosts a cookout on it.",
      votes: 23,
    },
    {
      id: "family-22",
      thumb: "🔑",
      title: "Rekey the house after the lost keys",
      description:
        "Hire a locksmith for every exterior door, the garage, and the shed. Add a coded lock so we stop hiding a spare rock.",
      votes: 22,
    },
    {
      id: "family-23",
      thumb: "🚗",
      title: "Take the minivan to a mechanic",
      description:
        "Brakes, inspection, and the check-engine light. Get a written estimate before authorizing anything over $400.",
      votes: 21,
    },
    {
      id: "family-24",
      thumb: "🎹",
      title: "Hire a piano teacher",
      description:
        "Weekly lessons at home. Confirm they will teach both kids and whether we rent or buy the upright.",
      votes: 20,
    },
    {
      id: "family-25",
      thumb: "📷",
      title: "Book a family portrait photographer",
      description:
        "Outdoor session before the holidays. Get digital files in the contract, not just a print package.",
      votes: 19,
    },
    {
      id: "family-26",
      thumb: "🍽️",
      title: "Hire a caterer for the family reunion",
      description:
        "Food, plates, and a setup crew for 40 people in the backyard. Confirm dietary notes and rain backup.",
      votes: 18,
    },
    {
      id: "family-27",
      thumb: "🪵",
      title: "Install a fence along the property line",
      description:
        "Survey first, then hire a fence crew. Match height and material to the neighbor agreement so we do not pay twice.",
      votes: 17,
    },
    {
      id: "family-28",
      thumb: "🏊",
      title: "Hire pool and spa maintenance",
      description:
        "Weekly chemistry, filter, and cover. Ask for an opening/closing package if we only use it five months a year.",
      votes: 16,
    },
    {
      id: "family-29",
      thumb: "🍂",
      title: "Clean the gutters and add leaf guards",
      description:
        "Hire a gutter crew before the next storm. Photograph the roof edge so we know what they actually did.",
      votes: 15,
    },
    {
      id: "family-30",
      thumb: "🌳",
      title: "Remove the tree hanging over the driveway",
      description:
        "Hire a licensed arborist, not a guy with a chainsaw. Confirm insurance, stump grinding, and who hauls the wood.",
      votes: 14,
    },
    {
      id: "family-31",
      thumb: "🔍",
      title: "Hire a home inspector before the renovation",
      description:
        "Full inspection plus moisture and electrical. Use the report to sequence kitchen work and avoid surprise rot.",
      votes: 13,
    },
    {
      id: "family-32",
      thumb: "🛡️",
      title: "Review home and auto insurance with a broker",
      description:
        "Compare deductibles, umbrella coverage, and whether the solar and rebuild cost are actually covered.",
      votes: 12,
    },
    {
      id: "family-33",
      thumb: "💻",
      title: "Hire IT help for family devices and backups",
      description:
        "Set up shared photos, password manager, kid screen limits, and an off-site backup so a dead laptop is not a crisis.",
      votes: 11,
    },
    {
      id: "family-34",
      thumb: "🩺",
      title: "Arrange visiting nurse or elder-care help",
      description:
        "A few hours a week for a parent — meds, meals, and rides. Check agency vs independent caregiver and backup coverage.",
      votes: 10,
    },
    {
      id: "family-35",
      thumb: "🔥",
      title: "Sweep the chimney and service the fireplace",
      description:
        "Creosote, damper, and the cracked firebrick. Do this before anyone lights the first fire of the season.",
      votes: 9,
    },
    {
      id: "family-36",
      thumb: "💧",
      title: "Service the well or septic system",
      description:
        "Pump, inspect, and test water quality. Get the next service date on the calendar so we are not calling in a backup.",
      votes: 8,
    },
  ];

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

  var UNION_TEAM_IDS = {
    "team-demo-amazon-accountability": true,
  };

  var PLATFORM_TEAM_IDS = {
    "team-mpc6qag0": true,
  };

  var HEALTH_TEAM_IDS = {
    "team-mtumyyxm": true,
  };

  var FAMILY_TEAM_IDS = {
    "team-mtjnlhyr": true,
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
  HEALTH_DEFAULT_PRIORITIES.forEach(function (item) {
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

  function isHealthTeam(team) {
    if (!team) return false;
    if (HEALTH_TEAM_IDS[team.id]) return true;
    if (team.prioritiesProfile === "health") return true;
    var label = String(team.name || team.groupName || "").toLowerCase();
    return label === "group health" || label.indexOf("crowdhealth") !== -1;
  }

  function isFamilyTeam(team) {
    if (!team) return false;
    if (FAMILY_TEAM_IDS[team.id]) return true;
    if (team.prioritiesProfile === "family") return true;
    var label = String(team.name || team.groupName || "").toLowerCase();
    return label.indexOf("cool family") !== -1;
  }

  function defaultPrioritiesForTeam(team) {
    if (isBakeryTeam(team)) return BAKERY_DEFAULT_PRIORITIES;
    if (isUnionTeam(team)) return UNION_DEFAULT_PRIORITIES;
    if (isPlatformTeam(team)) return PLATFORM_DEFAULT_PRIORITIES;
    if (isHealthTeam(team)) return HEALTH_DEFAULT_PRIORITIES;
    if (isFamilyTeam(team)) return FAMILY_DEFAULT_PRIORITIES;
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

  function cloneDefaults(team) {
    var source = team ? defaultPrioritiesForTeam(team) : CHARITY_DEFAULT_PRIORITIES;
    return source
      .filter(function (item) {
        return !isPriorityRemoved(team, item);
      })
      .map(function (item) {
        return {
          id: item.id,
          thumb: item.thumb,
          title: item.title,
          description: item.description,
          votes: item.votes,
        };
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
      team.priorities.push({
        id: item.id,
        thumb: item.thumb,
        title: item.title,
        description: item.description,
        votes: item.votes,
      });
    });
  }

  function isUserCreatedTeam(team) {
    return !!(team && team.source === "created");
  }

  function ensurePriorities(team) {
    if (!team) return [];
    stripRemovedPriorities(team);
    if (isHealthTeam(team)) {
      if (!team.priorities || !team.priorities.length) {
        team.priorities = cloneDefaults(team);
      } else if (hasCharityTemplateItems(team.priorities)) {
        team.priorities = stripCharityTemplateItems(team.priorities);
        if (!team.priorities.length) {
          team.priorities = cloneDefaults(team);
        } else {
          appendMissingTemplateItems(team, HEALTH_DEFAULT_PRIORITIES);
        }
      } else {
        appendMissingTemplateItems(team, HEALTH_DEFAULT_PRIORITIES);
      }
      stripRemovedPriorities(team);
      ensureAllThumbs(team.priorities);
      return sortByVotes(team.priorities);
    }
    if (isFamilyTeam(team)) {
      if (!team.priorities || !team.priorities.length) {
        team.priorities = cloneDefaults(team);
      } else if (hasCharityTemplateItems(team.priorities)) {
        team.priorities = stripCharityTemplateItems(team.priorities);
        if (!team.priorities.length) {
          team.priorities = cloneDefaults(team);
        } else {
          appendMissingTemplateItems(team, FAMILY_DEFAULT_PRIORITIES);
        }
      } else {
        appendMissingTemplateItems(team, FAMILY_DEFAULT_PRIORITIES);
      }
      stripRemovedPriorities(team);
      ensureAllThumbs(team.priorities);
      return sortByVotes(team.priorities);
    }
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
    }
    stripRemovedPriorities(team);
    if (!team.priorities) team.priorities = [];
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
    if (
      team &&
      team.id &&
      window.StarlingWhiteboardLayoutMap &&
      typeof window.StarlingWhiteboardLayoutMap.resolveWhiteboard === "function"
    ) {
      item.whiteboard = window.StarlingWhiteboardLayoutMap.resolveWhiteboard(
        team.id,
        item.id || priorityId,
        stored || item.whiteboard
      );
    } else if (stored) {
      item.whiteboard = stored;
    }
    return ensureWhiteboard(item);
  }

  function saveWhiteboard(team, priorityId, board) {
    if (!team || !priorityId || !board) return false;
    if (
      window.StarlingWhiteboardLayoutMap &&
      typeof window.StarlingWhiteboardLayoutMap.freezeBoardLayout === "function"
    ) {
      window.StarlingWhiteboardLayoutMap.freezeBoardLayout(board);
    }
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
    HEALTH_DEFAULT_PRIORITIES: HEALTH_DEFAULT_PRIORITIES,
    FAMILY_DEFAULT_PRIORITIES: FAMILY_DEFAULT_PRIORITIES,
    isBakeryTeam: isBakeryTeam,
    isUnionTeam: isUnionTeam,
    isPlatformTeam: isPlatformTeam,
    isHealthTeam: isHealthTeam,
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
