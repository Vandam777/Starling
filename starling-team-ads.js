/**
 * Team feed ads — policy votes, eligible advertisers, and vault payments.
 * Exposed as window.StarlingTeamAds.
 */
(function () {
  var DEFAULT_FREQUENCY = 5;
  var DEFAULT_PRICE_KAS = 250;
  var FREQUENCY_OPTIONS = [3, 5, 8, 10, 15];
  var SEARCH_FALLBACK_KM = 10;

  var KIND_LABELS = {
    sale: "Sale",
    deal: "New deal",
    promo: "Promo code",
    product: "New product",
  };

  var ADVERTISER_CATALOG = [
    {
      id: "biz-harvest-co-op",
      name: "Harvest Lane Co-op Grocery",
      sellerKind: "business",
      avatar:
        "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      distanceKm: 2.4,
      bio: "Member-owned neighborhood grocery with bulk pricing for teams.",
    },
    {
      id: "biz-kingston-wholesale",
      name: "Kingston Wholesale Foods",
      sellerKind: "business",
      avatar:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      distanceKm: 0.1,
      bio: "Full-line food wholesaler serving community buying groups.",
    },
    {
      id: "biz-island-pride-market",
      name: "Island Pride Supermarket",
      sellerKind: "business",
      avatar:
        "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      distanceKm: 2.8,
      bio: "Regional supermarket with a commercial desk for team orders.",
    },
    {
      id: "biz-grain-mill",
      name: "Stone Creek Grain Mill",
      sellerKind: "business",
      avatar:
        "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=120&h=120&fit=crop&q=80",
      distanceKm: 5.5,
      bio: "Small-batch stone-milled flours for bakeries and food co-ops.",
    },
    {
      id: "biz-maria-honey",
      name: "Maria's Meadow Honey",
      sellerKind: "individual",
      avatar:
        "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=120&h=120&fit=crop&q=80",
      distanceKm: 4.2,
      bio: "Small-batch raw honey and beeswax from backyard hives.",
    },
    {
      id: "biz-elena-ceramics",
      name: "Elena Ruiz Ceramics",
      sellerKind: "individual",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&q=80",
      distanceKm: 1.4,
      bio: "Hand-thrown pottery sold direct from the studio.",
    },
    {
      id: "biz-james-vintage",
      name: "James Okonkwo - Vintage Electronics",
      sellerKind: "individual",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=80",
      distanceKm: 2.1,
      bio: "Restored radios, turntables, and retro audio gear.",
    },
    {
      id: "biz-metro-bulk-merchant",
      name: "Metro Bulk Merchant Co.",
      sellerKind: "business",
      avatar:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      distanceKm: 3.7,
      bio: "Pallet and split-case staples for neighborhood teams.",
    },
  ];

  var DEMO_AD_TEMPLATES = {
    "biz-harvest-co-op": {
      kind: "promo",
      headline: "Bulk flour week — 10% off",
      text: "Stock the team kitchen with 5 kg and 10 kg sacks this week. Pallet splits welcome.",
      promoCode: "TEAMFLOUR",
    },
    "biz-kingston-wholesale": {
      kind: "sale",
      headline: "Case-lot eggs and oil on sale",
      text: "Restaurant cases priced for buying clubs through Friday. Minimum mixed half-pallet.",
      promoCode: "",
    },
    "biz-island-pride-market": {
      kind: "deal",
      headline: "Weekend rice & egg deal",
      text: "Island Pride commercial desk is running a weekend bundle for teams and institutions.",
      promoCode: "PRIDEWKND",
    },
    "biz-grain-mill": {
      kind: "product",
      headline: "New rye grind just milled",
      text: "Fresh 10 kg rye and 25 kg bread flour sacks from this week's regional wheat.",
      promoCode: "",
    },
    "biz-maria-honey": {
      kind: "product",
      headline: "New wildflower harvest is bottled",
      text: "Small-batch 500 g jars and 1 kg orange blossom honey. Local delivery within 10 km.",
      promoCode: "HIVE10",
    },
    "biz-elena-ceramics": {
      kind: "sale",
      headline: "Studio seconds — mug pairs $18",
      text: "Slight glaze variation, same stoneware. Pickup at Riverside Arts Co-op this weekend.",
      promoCode: "",
    },
    "biz-james-vintage": {
      kind: "deal",
      headline: "Restored turntable — $240",
      text: "New belt, tested cartridge, ready to play. Evenings and weekends by appointment.",
      promoCode: "",
    },
    "biz-metro-bulk-merchant": {
      kind: "promo",
      headline: "First pallet: $20 off delivery",
      text: "Use this code on your team's first Commerce Way pickup or drop.",
      promoCode: "FIRSTPALLET",
    },
  };

  function currentMemberId() {
    if (window.StarlingUserTeams && window.StarlingUserTeams.CURRENT_USER_ID) {
      return window.StarlingUserTeams.CURRENT_USER_ID;
    }
    return "u-self";
  }

  function memberCount(team) {
    return (team && team.members && team.members.length) || team.memberCount || 1;
  }

  function cloneStringArray(list) {
    return (Array.isArray(list) ? list : [])
      .map(function (id) {
        return String(id || "").trim();
      })
      .filter(Boolean);
  }

  function cloneNumberMap(map) {
    var out = {};
    if (!map || typeof map !== "object") return out;
    Object.keys(map).forEach(function (key) {
      var n = Number(map[key]);
      if (Number.isFinite(n)) out[key] = n;
    });
    return out;
  }

  function uniqueIds(list) {
    var seen = {};
    var out = [];
    cloneStringArray(list).forEach(function (id) {
      if (seen[id]) return;
      seen[id] = true;
      out.push(id);
    });
    return out;
  }

  function median(values, fallback) {
    var nums = (values || [])
      .map(function (n) {
        return Number(n);
      })
      .filter(function (n) {
        return Number.isFinite(n);
      })
      .sort(function (a, b) {
        return a - b;
      });
    if (!nums.length) return fallback;
    var mid = Math.floor(nums.length / 2);
    if (nums.length % 2) return nums[mid];
    return Math.round((nums[mid - 1] + nums[mid]) / 2);
  }

  function normalizeFrequency(value) {
    var n = Math.round(Number(value) || DEFAULT_FREQUENCY);
    if (FREQUENCY_OPTIONS.indexOf(n) !== -1) return n;
    var closest = FREQUENCY_OPTIONS[0];
    FREQUENCY_OPTIONS.forEach(function (opt) {
      if (Math.abs(opt - n) < Math.abs(closest - n)) closest = opt;
    });
    return closest;
  }

  function normalizePrice(value) {
    var n = Math.round(Number(value) || DEFAULT_PRICE_KAS);
    if (n < 25) n = 25;
    if (n > 25000) n = 25000;
    return n;
  }

  function emptyPolicy() {
    return {
      allowYes: [],
      allowNo: [],
      frequencyVotes: {},
      priceVotes: {},
      associatedBusinessIds: [],
      demoSeeded: false,
    };
  }

  function normalizePolicy(team) {
    var raw = (team && team.adPolicy) || {};
    return {
      allowYes: uniqueIds(raw.allowYes),
      allowNo: uniqueIds(raw.allowNo),
      frequencyVotes: cloneNumberMap(raw.frequencyVotes),
      priceVotes: cloneNumberMap(raw.priceVotes),
      associatedBusinessIds: uniqueIds(raw.associatedBusinessIds),
      demoSeeded: !!raw.demoSeeded,
    };
  }

  function resolvePolicy(team) {
    var policy = normalizePolicy(team);
    var yes = policy.allowYes.length;
    var no = policy.allowNo.length;
    var freqValues = Object.keys(policy.frequencyVotes).map(function (id) {
      return policy.frequencyVotes[id];
    });
    var priceValues = Object.keys(policy.priceVotes).map(function (id) {
      return policy.priceVotes[id];
    });
    return {
      allowed: yes > no,
      yesCount: yes,
      noCount: no,
      votedCount: yes + no,
      memberCount: memberCount(team),
      messagesPerAd: normalizeFrequency(median(freqValues, DEFAULT_FREQUENCY)),
      priceKas: normalizePrice(median(priceValues, DEFAULT_PRICE_KAS)),
      associatedBusinessIds: policy.associatedBusinessIds.slice(),
      demoSeeded: policy.demoSeeded,
      myAllowVote: memberVote(policy, currentMemberId()),
      myFrequency: policy.frequencyVotes[currentMemberId()] || null,
      myPrice: policy.priceVotes[currentMemberId()] || null,
    };
  }

  function memberVote(policy, memberId) {
    if (policy.allowYes.indexOf(memberId) !== -1) return "yes";
    if (policy.allowNo.indexOf(memberId) !== -1) return "no";
    return null;
  }

  function persistTeam(team, extra) {
    if (!team || !window.StarlingUserTeams || !window.StarlingUserTeams.upsertTeam) {
      return team;
    }
    var next = Object.assign({}, team, extra || {});
    window.StarlingUserTeams.upsertTeam(next);
    return window.StarlingUserTeams.getTeamById
      ? window.StarlingUserTeams.getTeamById(team.id) || next
      : next;
  }

  function voterIds(team, memberId) {
    memberId = memberId || currentMemberId();
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.controlledVoterIds
    ) {
      return window.StarlingUserTeams.controlledVoterIds(team, "consensus", memberId) || [
        memberId,
      ];
    }
    return [memberId];
  }

  function voteAllow(team, choice, memberId) {
    if (!team) return null;
    var policy = normalizePolicy(team);
    var yesSet = {};
    var noSet = {};
    policy.allowYes.forEach(function (id) {
      yesSet[id] = true;
    });
    policy.allowNo.forEach(function (id) {
      noSet[id] = true;
    });
    var ids = voterIds(team, memberId);
    ids.forEach(function (id) {
      delete yesSet[id];
      delete noSet[id];
      if (choice === "yes") yesSet[id] = true;
      if (choice === "no") noSet[id] = true;
    });
    policy.allowYes = Object.keys(yesSet);
    policy.allowNo = Object.keys(noSet);
    var next = persistTeam(team, { adPolicy: policy });
    if (resolvePolicy(next).allowed) maybeSeedDemoAds(next);
    return window.StarlingUserTeams && window.StarlingUserTeams.getTeamById
      ? window.StarlingUserTeams.getTeamById(team.id) || next
      : next;
  }

  function voteFrequency(team, value, memberId) {
    if (!team) return null;
    var policy = normalizePolicy(team);
    var n = normalizeFrequency(value);
    voterIds(team, memberId).forEach(function (id) {
      policy.frequencyVotes[id] = n;
    });
    return persistTeam(team, { adPolicy: policy });
  }

  function votePrice(team, value, memberId) {
    if (!team) return null;
    var policy = normalizePolicy(team);
    var n = normalizePrice(value);
    voterIds(team, memberId).forEach(function (id) {
      policy.priceVotes[id] = n;
    });
    return persistTeam(team, { adPolicy: policy });
  }

  function setAssociatedBusinesses(team, ids) {
    if (!team) return null;
    var policy = normalizePolicy(team);
    policy.associatedBusinessIds = uniqueIds(ids);
    return persistTeam(team, { adPolicy: policy });
  }

  function mergeAdvertiser(base, extra) {
    if (!extra) return base;
    return Object.assign({}, base || {}, extra);
  }

  function listCatalogAdvertisers() {
    return ADVERTISER_CATALOG.map(function (row) {
      var fromHire =
        window.StarlingHire && window.StarlingHire.getBusinessById
          ? window.StarlingHire.getBusinessById(row.id)
          : null;
      return mergeAdvertiser(row, fromHire);
    });
  }

  function allKnownAdvertisers() {
    var byId = {};
    listCatalogAdvertisers().forEach(function (row) {
      if (row && row.id) byId[row.id] = row;
    });
    if (window.StarlingHire && typeof window.StarlingHire.listBusinesses === "function") {
      (window.StarlingHire.listBusinesses() || []).forEach(function (row) {
        if (!row || !row.id) return;
        byId[row.id] = mergeAdvertiser(byId[row.id], row);
      });
    }
    return Object.keys(byId).map(function (id) {
      return byId[id];
    });
  }

  function getAdvertiser(id) {
    if (!id) return null;
    if (window.StarlingHire && window.StarlingHire.getBusinessById) {
      var fromHire = window.StarlingHire.getBusinessById(id);
      if (fromHire) return fromHire;
    }
    for (var i = 0; i < ADVERTISER_CATALOG.length; i++) {
      if (ADVERTISER_CATALOG[i].id === id) return ADVERTISER_CATALOG[i];
    }
    return null;
  }

  function advertiserKindLabel(advertiser) {
    if (!advertiser) return "Business";
    if (advertiser.sellerKind === "individual") return "Individual";
    return "Business";
  }

  function inSearchArea(advertiser) {
    if (!advertiser) return false;
    var map = window.StarlingBusinessMap;
    if (map && typeof map.hydrateSearchArea === "function") {
      map.hydrateSearchArea();
    }
    if (map && typeof map.businessInSearchArea === "function") {
      return !!map.businessInSearchArea(advertiser);
    }
    var km = Number(advertiser.distanceKm);
    if (!Number.isFinite(km)) return true;
    return km <= SEARCH_FALLBACK_KM;
  }

  function isEligible(team, advertiser) {
    if (!advertiser || !advertiser.id) return false;
    var policy = resolvePolicy(team);
    if (policy.associatedBusinessIds.indexOf(advertiser.id) !== -1) return true;
    return inSearchArea(advertiser);
  }

  function eligibleAdvertisers(team) {
    return allKnownAdvertisers().filter(function (row) {
      return isEligible(team, row);
    });
  }

  function pickerAdvertisers() {
    return listCatalogAdvertisers();
  }

  function advertiserProfileUrl(id) {
    if (window.StarlingHire && window.StarlingHire.businessProfileUrl && id) {
      return window.StarlingHire.businessProfileUrl(id);
    }
    return "hire-business.html?biz=" + encodeURIComponent(id || "");
  }

  function listAds(team) {
    return ((team && team.ads) || []).filter(function (ad) {
      return ad && ad.id;
    });
  }

  function mixFeedItems(posts, ads, messagesPerAd) {
    var feedPosts = Array.isArray(posts) ? posts : [];
    var feedAds = Array.isArray(ads) ? ads.filter(Boolean) : [];
    var everyN = Math.max(1, normalizeFrequency(messagesPerAd));
    var out = [];
    if (!feedAds.length) {
      feedPosts.forEach(function (post) {
        out.push({ type: "post", post: post });
      });
      return out;
    }
    var adIndex = 0;
    var sinceAd = 0;
    feedPosts.forEach(function (post) {
      out.push({ type: "post", post: post });
      sinceAd += 1;
      if (sinceAd >= everyN && adIndex < feedAds.length) {
        out.push({ type: "ad", ad: feedAds[adIndex] });
        adIndex += 1;
        sinceAd = 0;
      }
    });
    if (feedPosts.length && adIndex === 0) {
      out.push({ type: "ad", ad: feedAds[0] });
    }
    return out;
  }

  function creditVault(team, amount, advertiserName) {
    if (!window.StarlingTeamVaults || typeof window.StarlingTeamVaults.deposit !== "function") {
      return null;
    }
    return window.StarlingTeamVaults.deposit(team, amount, {
      wallet: "Ad: " + (advertiserName || "advertiser"),
    });
  }

  function buildAdRecord(team, draft, advertiser, priceKas) {
    var kind = KIND_LABELS[draft.kind] ? draft.kind : "deal";
    return {
      id: "ad-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      businessId: advertiser.id,
      businessName: advertiser.name,
      sellerKind: advertiser.sellerKind === "individual" ? "individual" : "business",
      avatar: advertiser.avatar || "",
      kind: kind,
      headline: String(draft.headline || advertiser.name).trim(),
      text: String(draft.text || "").trim(),
      promoCode: String(draft.promoCode || "").trim().toUpperCase(),
      mediaUrl: draft.mediaUrl || "",
      createdAt: new Date().toISOString(),
      paidKas: priceKas,
    };
  }

  function runAd(team, draft) {
    if (!team) return { ok: false, error: "Team not found." };
    var resolved = resolvePolicy(team);
    if (!resolved.allowed) {
      return { ok: false, error: "This team has not voted to allow ads in the feed." };
    }
    draft = draft || {};
    var advertiser = getAdvertiser(draft.businessId);
    if (!advertiser) return { ok: false, error: "Choose a business or individual to advertise." };
    if (!isEligible(team, advertiser)) {
      return {
        ok: false,
        error:
          "That advertiser is not associated with this team and is outside the current search range.",
      };
    }
    var headline = String(draft.headline || "").trim();
    var text = String(draft.text || "").trim();
    if (!headline && !text) {
      return { ok: false, error: "Add a headline or a short message for the ad." };
    }
    var ad = buildAdRecord(team, draft, advertiser, resolved.priceKas);
    var ads = [ad].concat(listAds(team));
    var next = persistTeam(team, { ads: ads });
    creditVault(next, resolved.priceKas, advertiser.name);
    return { ok: true, ad: ad, team: next, paidKas: resolved.priceKas };
  }

  function maybeSeedDemoAds(team) {
    if (!team) return team;
    var resolved = resolvePolicy(team);
    if (!resolved.allowed || resolved.demoSeeded) return team;
    if (listAds(team).length) {
      var policy = normalizePolicy(team);
      policy.demoSeeded = true;
      return persistTeam(team, { adPolicy: policy });
    }
    var pool = eligibleAdvertisers(team);
    if (!pool.length) pool = listCatalogAdvertisers();
    var ads = [];
    var totalKas = 0;
    pool.slice(0, 3).forEach(function (advertiser, index) {
      var template = DEMO_AD_TEMPLATES[advertiser.id] || {
        kind: "deal",
        headline: advertiser.name,
        text: advertiser.bio || "Now available to teams in this area.",
        promoCode: "",
      };
      var created = new Date(Date.now() - (index + 1) * 3600000).toISOString();
      ads.push(
        Object.assign(
          buildAdRecord(team, template, advertiser, resolved.priceKas),
          { id: "ad-demo-" + team.id + "-" + advertiser.id, createdAt: created }
        )
      );
      totalKas += resolved.priceKas;
    });
    var policy = normalizePolicy(team);
    policy.demoSeeded = true;
    var next = persistTeam(team, { ads: ads, adPolicy: policy });
    if (totalKas) creditVault(next, totalKas, "Nearby advertisers");
    return window.StarlingUserTeams && window.StarlingUserTeams.getTeamById
      ? window.StarlingUserTeams.getTeamById(team.id) || next
      : next;
  }

  function kindLabel(kind) {
    return KIND_LABELS[kind] || "Sponsored";
  }

  function formatKas(amount) {
    return Math.round(Number(amount) || 0).toLocaleString("en-US") + " KAS";
  }

  function allowSummary(team) {
    var resolved = resolvePolicy(team);
    if (!resolved.votedCount) {
      return "No votes yet. Ads stay off until more members vote to allow them than to block them.";
    }
    return (
      resolved.yesCount +
      " allow · " +
      resolved.noCount +
      " block (" +
      resolved.votedCount +
      " of " +
      resolved.memberCount +
      " members voted). Ads " +
      (resolved.allowed ? "are running" : "stay off until yes votes outnumber no votes") +
      "."
    );
  }

  window.StarlingTeamAds = {
    DEFAULT_FREQUENCY: DEFAULT_FREQUENCY,
    DEFAULT_PRICE_KAS: DEFAULT_PRICE_KAS,
    FREQUENCY_OPTIONS: FREQUENCY_OPTIONS,
    KIND_LABELS: KIND_LABELS,
    normalizePolicy: normalizePolicy,
    resolvePolicy: resolvePolicy,
    voteAllow: voteAllow,
    voteFrequency: voteFrequency,
    votePrice: votePrice,
    setAssociatedBusinesses: setAssociatedBusinesses,
    pickerAdvertisers: pickerAdvertisers,
    eligibleAdvertisers: eligibleAdvertisers,
    getAdvertiser: getAdvertiser,
    isEligible: isEligible,
    advertiserKindLabel: advertiserKindLabel,
    advertiserProfileUrl: advertiserProfileUrl,
    listAds: listAds,
    mixFeedItems: mixFeedItems,
    runAd: runAd,
    maybeSeedDemoAds: maybeSeedDemoAds,
    kindLabel: kindLabel,
    formatKas: formatKas,
    allowSummary: allowSummary,
  };
})();
