(function () {
  var STORAGE_KEY = "starling_hire_jobs_v1";
  var BOARD_TEAM_KEY = "starling_hire_board_teams_v1";
  var DRAFT_KEY = "starling_hire_bid_draft_v1";

  var CATEGORIES = [
    { id: "all", label: "All" },
    { id: "design", label: "Design & creative" },
    { id: "dev", label: "Development & tech" },
    { id: "writing", label: "Writing & content" },
    { id: "business", label: "Business & finance" },
    { id: "banking", label: "Banking & loans" },
    { id: "legal", label: "Legal & compliance" },
    { id: "home", label: "Home & local services" },
    { id: "food", label: "Food & hospitality" },
    { id: "farm", label: "Farm & equipment" },
    { id: "education", label: "Training & coaching" },
    { id: "other", label: "Other" },
  ];

  var GOODS_CATEGORIES = [
    { id: "food-groceries", label: "Food & groceries" },
    { id: "clothing", label: "Clothing, shoes & jewelry" },
    { id: "electronics-tech", label: "Electronics, computers & phones" },
    { id: "home-living", label: "Home, kitchen, appliances & furniture" },
    { id: "tools-garden", label: "Tools, hardware & garden" },
    { id: "sports-outdoors", label: "Sports & outdoors" },
    { id: "toys-media", label: "Toys, games, books & entertainment" },
    { id: "baby-kids", label: "Baby & kids" },
    { id: "beauty-health", label: "Beauty, health & personal care" },
    { id: "pet-supplies", label: "Pet supplies" },
    { id: "office-school", label: "Office & school supplies" },
    { id: "arts-crafts", label: "Arts, crafts & sewing" },
    { id: "industrial-equipment", label: "Industrial & commercial equipment" },
    { id: "automotive", label: "Automotive parts & vehicles" },
    { id: "boats-aircraft", label: "Boats, aircraft & aviation" },
    { id: "farm-ag", label: "Farm & agricultural supplies" },
    { id: "construction", label: "Building & construction materials" },
    { id: "medical", label: "Medical & dental supplies" },
    { id: "software-digital", label: "Software & digital goods" },
    { id: "other-goods", label: "Other" },
  ];

  var SHOP_CATEGORIES = [
    { id: "all", label: "All" },
    { id: "food-groceries", label: "Food & groceries" },
    { id: "home-living", label: "Home & kitchen" },
    { id: "tools-garden", label: "Tools & garden" },
    { id: "farm-ag", label: "Farm & local" },
    { id: "industrial-equipment", label: "Equipment" },
    { id: "other-goods", label: "Other" },
  ];

  var SHOP_SELLER_TYPES = [
    { id: "all", label: "All sellers" },
    { id: "business", label: "Businesses" },
    { id: "individual", label: "Individuals" },
  ];

  var RENTAL_CATEGORIES = [
    { id: "all", label: "All" },
    { id: "tools", label: "Tools & hardware" },
    { id: "equipment", label: "Equipment & machinery" },
    { id: "vehicles", label: "Trailers & vehicles" },
    { id: "party", label: "Events & party" },
    { id: "other", label: "Other" },
  ];

  var RENTAL_LISTINGS = window.STARLING_RENTAL_LISTINGS || [];

  var GOODS_CATEGORY_LEGACY_LABELS = {
    "grocery-food": "Food & groceries",
    "fresh-produce": "Food & groceries",
    beverages: "Food & groceries",
    computers: "Electronics, computers & phones",
    phones: "Electronics, computers & phones",
    "home-kitchen": "Home, kitchen, appliances & furniture",
    appliances: "Home, kitchen, appliances & furniture",
    furniture: "Home, kitchen, appliances & furniture",
    "tools-home-improvement": "Tools, hardware & garden",
    "patio-garden": "Tools, hardware & garden",
    "toys-games": "Toys, games, books & entertainment",
    books: "Toys, games, books & entertainment",
    "movies-music": "Toys, games, books & entertainment",
    baby: "Baby & kids",
    beauty: "Beauty, health & personal care",
    "health-household": "Beauty, health & personal care",
    office: "Office & school supplies",
    "arts-crafts": "Arts, crafts & sewing",
    "industrial-scientific": "Industrial & commercial equipment",
    "commercial-equipment": "Industrial & commercial equipment",
    "automotive-parts": "Automotive parts & vehicles",
    automobiles: "Automotive parts & vehicles",
    motorcycles: "Automotive parts & vehicles",
    boats: "Boats, aircraft & aviation",
    aircraft: "Boats, aircraft & aviation",
  };

  var PROFESSIONALS = [
    {
      id: "pro-maya",
      name: "Maya Chen",
      title: "Brand & logo designer for co-ops and small teams",
      category: "design",
      skills: ["Logo design", "Brand guides", "Social kits"],
      rate: 65,
      rating: 4.9,
      reviews: 128,
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&h=120&fit=crop&q=80",
      bio: "Helps community groups and startups launch cohesive visual identities without agency prices.",
    },
    {
      id: "pro-james",
      name: "James Okonkwo",
      title: "Full-stack developer - web apps & integrations",
      category: "dev",
      skills: ["React", "Node.js", "APIs"],
      rate: 85,
      rating: 5,
      reviews: 94,
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=80",
      bio: "Builds member portals, booking tools, and lightweight dashboards for teams on Starling.",
    },
    {
      id: "pro-elena",
      name: "Elena Vasquez",
      title: "Grant writer & nonprofit copywriter",
      category: "writing",
      skills: ["Grants", "Proposals", "Annual reports"],
      rate: 55,
      rating: 4.8,
      reviews: 76,
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=120&h=120&fit=crop&q=80",
      bio: "Specializes in civic and community funding applications with clear, persuasive narratives.",
    },
    {
      id: "pro-david",
      name: "David Park",
      title: "Bookkeeper for small businesses & buying clubs",
      category: "business",
      skills: ["QuickBooks", "Payroll", "Tax prep handoff"],
      rate: 45,
      rating: 4.9,
      reviews: 201,
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&q=80",
      bio: "Monthly closes, co-op expense splits, and clean books before you talk to your CPA.",
    },
    {
      id: "pro-sarah",
      name: "Sarah Mitchell",
      title: "Employment & small-business attorney",
      category: "legal",
      skills: ["Contracts", "LLC setup", "Policies"],
      rate: 120,
      rating: 4.7,
      reviews: 52,
      avatar: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=120&h=120&fit=crop&q=80",
      bio: "Flat-fee contract reviews and entity formation for neighborhood businesses and teams.",
    },
    {
      id: "pro-marcus",
      name: "Marcus Webb",
      title: "Licensed electrician - residential & barn wiring",
      category: "home",
      skills: ["Panel upgrades", "EV chargers", "Inspections"],
      rate: 75,
      rating: 4.9,
      reviews: 143,
      avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&h=120&fit=crop&q=80",
      bio: "Serving rural counties within 100 km. Fully insured; references on request.",
    },
    {
      id: "pro-rita",
      name: "Rita Johansson",
      title: "Farm equipment mechanic & seasonal maintenance",
      category: "farm",
      skills: ["Combines", "Tractors", "Hydraulics"],
      rate: 70,
      rating: 5,
      reviews: 89,
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=120&h=120&fit=crop&q=80",
      bio: "Works with machinery circles and family farms; pre-season tune-ups and harvest support.",
    },
    {
      id: "pro-tyler",
      name: "Tyler Brooks",
      title: "Facilitation & team leadership coach",
      category: "education",
      skills: ["Workshops", "Conflict skills", "Retreats"],
      rate: 60,
      rating: 4.8,
      reviews: 61,
      avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=120&h=120&fit=crop&q=80",
      bio: "Helps Starling teams run better meetings, delegate fairly, and onboard new members.",
    },
    {
      id: "pro-amina",
      name: "Amina Hassan",
      title: "WordPress & Shopify developer",
      category: "dev",
      skills: ["E-commerce", "Themes", "SEO basics"],
      rate: 55,
      rating: 4.6,
      reviews: 112,
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop&q=80",
      bio: "Launches online stores for maker groups and bulk-buy catalogs in days, not months.",
    },
    {
      id: "pro-chris",
      name: "Chris Delgado",
      title: "Video editor for campaigns & fundraisers",
      category: "design",
      skills: ["Premiere", "Short-form", "Captions"],
      rate: 50,
      rating: 4.8,
      reviews: 67,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop&q=80",
      bio: "Turns raw community footage into shareable stories for social and town-hall events.",
    },
    {
      id: "pro-nina",
      name: "Nina Patel",
      title: "Pastry chef - custom cakes, bread, and plated desserts",
      category: "food",
      skills: ["Pastry", "Cakes", "Bread", "Viennoiserie"],
      rate: 48,
      rating: 4.9,
      reviews: 84,
      avatar: "https://images.unsplash.com/photo-1581299894007-aaa50297cf16?w=120&h=120&fit=crop&q=80",
      bio: "Bakery pop-ups, wedding tiers, and production support for small kitchens and co-op cafÃ©s.",
    },
    {
      id: "pro-claire",
      name: "Claire Dubois",
      title: "Pastry chef - French pÃ¢tisserie & laminated doughs",
      category: "food",
      skills: ["Croissants", "Tarts", "Macarons", "Pastry chef"],
      rate: 58,
      rating: 5,
      reviews: 96,
      avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=120&h=120&fit=crop&q=80",
      bio: "Classically trained in Lyon; helps bakeries refine laminated programs and seasonal pastry cases.",
    },
    {
      id: "pro-marcus-k",
      name: "Marcus Kim",
      title: "Pastry chef - wedding cakes & celebration desserts",
      category: "food",
      skills: ["Wedding cakes", "Sugar flowers", "Pastry", "Tier design"],
      rate: 72,
      rating: 4.9,
      reviews: 118,
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop&q=80",
      bio: "Designs show-stopping celebration cakes and trains teams on assembly, delivery, and client tastings.",
    },
    {
      id: "pro-sofia",
      name: "Sofia Reyes",
      title: "Pastry chef - gluten-free & allergen-aware baking",
      category: "food",
      skills: ["Gluten-free", "Pastry chef", "Recipe development", "Cross-contamination"],
      rate: 54,
      rating: 4.8,
      reviews: 73,
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&q=80",
      bio: "Builds inclusive pastry menus so bakeries can serve nut-free, GF, and vegan customers confidently.",
    },
    {
      id: "pro-ethan",
      name: "Ethan Walsh",
      title: "Pastry chef - artisan bread & morning bake programs",
      category: "food",
      skills: ["Sourdough", "Bread", "Pastry", "Overnight production"],
      rate: 46,
      rating: 4.9,
      reviews: 62,
      avatar: "https://images.unsplash.com/photo-1504257432389-52343af06ae3?w=120&h=120&fit=crop&q=80",
      bio: "Sets up scalable morning bakes for cafÃ©s - sourdough, rolls, and viennoiserie on a tight schedule.",
    },
    {
      id: "pro-yuki",
      name: "Yuki Tanaka",
      title: "Pastry chef - Japanese-French fusion & mochi desserts",
      category: "food",
      skills: ["Mochi", "Pastry chef", "Plated desserts", "Matcha"],
      rate: 52,
      rating: 4.7,
      reviews: 49,
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=120&h=120&fit=crop&q=80",
      bio: "Brings delicate fusion pastries to counter service - dorayaki, matcha Ã©clairs, and seasonal mochi.",
    },
    {
      id: "pro-diane",
      name: "Diane Foster",
      title: "Pastry chef consultant - menu costing & kitchen workflow",
      category: "food",
      skills: ["Pastry chef", "Food costing", "Recipe scaling", "Training"],
      rate: 65,
      rating: 4.8,
      reviews: 88,
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&h=120&fit=crop&q=80",
      bio: "Former bakery owner who helps teams tighten recipes, reduce waste, and hire the right pastry bench.",
    },
    {
      id: "pro-luis",
      name: "Luis Ortega",
      title: "Executive chef for catering, pop-ups, and counter service",
      category: "food",
      skills: ["Menu planning", "Kitchen lead", "Catering", "Line cook training"],
      rate: 62,
      rating: 4.8,
      reviews: 57,
      avatar: "https://images.unsplash.com/photo-1566554273541-37a9ca77b91f?w=120&h=120&fit=crop&q=80",
      bio: "Helps bakeries and cafÃ©s stand up service, train counter staff, and run one-off events.",
    },
    {
      id: "pro-hannah",
      name: "Hannah Brooks",
      title: "Counter staff trainer & front-of-house lead",
      category: "food",
      skills: ["Customer service", "POS", "Opening/closing", "Team onboarding"],
      rate: 35,
      rating: 4.7,
      reviews: 41,
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&h=120&fit=crop&q=80",
      bio: "Gets new bakery and cafÃ© hires confident on the floor before the morning rush.",
    },
    {
      id: "pro-alex-ramirez",
      name: "Alex Ramirez",
      title: "Baker assistant - dough prep, scaling & oven loading",
      category: "food",
      skills: ["Dough prep", "Baker assistant", "Scaling", "Early shifts"],
      rate: 24,
      rating: 4.8,
      reviews: 56,
      avatar: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=120&h=120&fit=crop&q=80",
      bio: "Reliable morning-shift baker assistant for mixing, bench work, and getting trays into the oven on time.",
    },
    {
      id: "pro-jordan-lee",
      name: "Jordan Lee",
      title: "Baker assistant - pastry finishing & display",
      category: "food",
      skills: ["Baker assistant", "Glazing", "Display cases", "Finishing"],
      rate: 26,
      rating: 4.7,
      reviews: 44,
      avatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=120&h=120&fit=crop&q=80",
      bio: "Keeps pastry cases full and photo-ready - glazing, piping, and rotating day-old items before open.",
    },
    {
      id: "pro-sam-okafor",
      name: "Sam Okafor",
      title: "Baker assistant - packaging, labeling & delivery prep",
      category: "food",
      skills: ["Baker assistant", "Packaging", "Labeling", "Bulk orders"],
      rate: 22,
      rating: 4.9,
      reviews: 38,
      avatar: "https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=120&h=120&fit=crop&q=80",
      bio: "Boxes wholesale trays, labels allergen info, and stages neighborhood pickup orders for the counter team.",
    },
    {
      id: "pro-taylor-nguyen",
      name: "Taylor Nguyen",
      title: "Baker assistant - sanitation, inventory & prep lists",
      category: "food",
      skills: ["Baker assistant", "Sanitation", "Inventory", "Prep lists"],
      rate: 23,
      rating: 4.6,
      reviews: 31,
      avatar: "https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?w=120&h=120&fit=crop&q=80",
      bio: "Runs nightly cleanup, restocks dry storage, and leaves a clear prep list so the morning bake starts smoothly.",
    },
    {
      id: "pro-miguel-santos",
      name: "Miguel Santos",
      title: "Artisan baker - sourdough, rye & hearth loaves",
      category: "food",
      skills: ["Baker", "Sourdough", "Hearth baking", "Fermentation"],
      rate: 38,
      rating: 4.9,
      reviews: 91,
      avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop&q=80",
      bio: "Ten years on deck ovens - builds starter programs, trains night bakers, and keeps consistent crumb on high-volume days.",
    },
    {
      id: "pro-keisha-williams",
      name: "Keisha Williams",
      title: "Baker - sweet rolls, buns & breakfast pastries",
      category: "food",
      skills: ["Baker", "Enriched dough", "Cinnamon rolls", "Morning bake"],
      rate: 34,
      rating: 4.8,
      reviews: 67,
      avatar: "https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=120&h=120&fit=crop&q=80",
      bio: "Specializes in soft buns and laminated breakfast items for neighborhood bakeries opening at 6 a.m.",
    },
    {
      id: "pro-oliver-grant",
      name: "Oliver Grant",
      title: "Head baker - production scheduling & recipe scaling",
      category: "food",
      skills: ["Baker", "Head baker", "Production", "Recipe scaling"],
      rate: 52,
      rating: 4.9,
      reviews: 104,
      avatar: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=120&h=120&fit=crop&q=80",
      bio: "Former bakery production lead who can stand up a full daily bake sheet and train a two-person bench crew.",
    },
    {
      id: "pro-amara-osei",
      name: "Amara Osei",
      title: "Baker - West African breads & savory pies",
      category: "food",
      skills: ["Baker", "Injera", "Meat pies", "Recipe development"],
      rate: 36,
      rating: 4.7,
      reviews: 48,
      avatar: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?w=120&h=120&fit=crop&q=80",
      bio: "Brings regional bread traditions to community bakeries - injera, puff-puff batches, and spiced savory hand pies.",
    },
    {
      id: "pro-ryan-chen",
      name: "Ryan Chen",
      title: "Baker - bagels, pretzels & boiled breads",
      category: "food",
      skills: ["Baker", "Bagels", "Pretzels", "Boiled dough"],
      rate: 40,
      rating: 4.8,
      reviews: 59,
      avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=120&h=120&fit=crop&q=80",
      bio: "Sets up bagel and pretzel lines from scratch - kettle workflow, toppings station, and same-day retail pacing.",
    },
    {
      id: "pro-lena-volkov",
      name: "Lena Volkov",
      title: "Baker - Eastern European rye, babka & holiday bakes",
      category: "food",
      skills: ["Baker", "Rye bread", "Babka", "Holiday production"],
      rate: 42,
      rating: 4.9,
      reviews: 76,
      avatar: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=120&h=120&fit=crop&q=80",
      bio: "Handles dense rye programs and seasonal holiday volumes - babka, kulich, and bulk pre-order fulfillment.",
    },
    {
      id: "pro-darnell-brooks",
      name: "Darnell Brooks",
      title: "Mobile barber - fades, line-ups & house calls",
      category: "home",
      skills: ["Barber", "Fades", "Line-ups", "House calls"],
      rate: 35,
      rating: 4.9,
      reviews: 118,
      distanceKm: 2.3,
      avatar: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=120&h=120&fit=crop&q=80",
      bio: "Comes to you with chair and clippers - sharp fades, tapers, and beard work within 10 km.",
    },
    {
      id: "pro-mia-torres",
      name: "Mia Torres",
      title: "Neighborhood barber - cuts for adults & kids",
      category: "home",
      skills: ["Barber", "Haircuts", "Kids cuts", "Beard trim"],
      rate: 28,
      rating: 4.8,
      reviews: 94,
      distanceKm: 5.1,
      avatar: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=120&h=120&fit=crop&q=80",
      bio: "Shop and house-call appointments. Walk-ins welcome on Saturdays; kid-friendly setup.",
    },
    {
      id: "pro-andre-washington",
      name: "Andre Washington",
      title: "Master barber - classic cuts & modern styles",
      category: "home",
      skills: ["Barber", "Scissor cuts", "Hot towel shave", "Design work"],
      rate: 42,
      rating: 5,
      reviews: 156,
      distanceKm: 8.4,
      avatar: "https://images.unsplash.com/photo-1552058544-f2b08422138a?w=120&h=120&fit=crop&q=80",
      bio: "Twenty years in the chair. Precision work for interviews, events, and regular upkeep.",
    },
    {
      id: "pro-jasmine-reed",
      name: "Jasmine Reed",
      title: "Barber & stylist - home visits & edge-ups",
      category: "home",
      skills: ["Barber", "Edge-ups", "Home visits", "Line design"],
      rate: 32,
      rating: 4.9,
      reviews: 87,
      distanceKm: 9.6,
      avatar: "https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=120&h=120&fit=crop&q=80",
      bio: "Mobile setup for house calls - evening slots available, all tools sanitized between clients.",
    },
    {
      id: "pro-carlos-mendez",
      name: "Carlos Mendez",
      title: "Independent refrigerator & freezer repair technician",
      category: "home",
      skills: ["Refrigerator repair", "Freezer repair", "Compressor diagnostics", "House calls"],
      rate: 68,
      rating: 4.9,
      reviews: 142,
      distanceKm: 2.8,
      avatar: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=120&h=120&fit=crop&q=80",
      bio: "Same-week service on not-cooling, leaking, and noisy fridge issues. EPA-certified; parts sourced locally when possible.",
    },
    {
      id: "pro-patricia-nguyen",
      name: "Patricia Nguyen",
      title: "Appliance repair - refrigerators, ice makers & wine coolers",
      category: "home",
      skills: ["Refrigerator repair", "Ice maker repair", "Wine coolers", "Seal replacement"],
      rate: 72,
      rating: 5,
      reviews: 98,
      distanceKm: 4.6,
      avatar: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=120&h=120&fit=crop&q=80",
      bio: "Specializes in residential and small commercial units. Flat diagnostic fee credited toward repair.",
    },
    {
      id: "pro-roberto-silva",
      name: "Roberto Silva",
      title: "Mobile fridge repair - evenings & weekends",
      category: "home",
      skills: ["Refrigerator repair", "Thermostat replacement", "Evaporator coils", "Mobile service"],
      rate: 58,
      rating: 4.8,
      reviews: 76,
      distanceKm: 6.2,
      avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?w=120&h=120&fit=crop&q=80",
      bio: "After-hours appointments for busy households. Common brands: Whirlpool, GE, Samsung, LG, Frigidaire.",
    },
    {
      id: "pro-angela-brooks",
      name: "Angela Brooks",
      title: "Certified appliance repair - refrigeration specialist",
      category: "home",
      skills: ["Refrigerator repair", "Freon recharge", "Control boards", "Warranty work"],
      rate: 78,
      rating: 4.9,
      reviews: 164,
      distanceKm: 8.1,
      avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=120&h=120&fit=crop&q=80",
      bio: "Factory-trained on major brands. Written estimate before work; 90-day labor warranty on completed repairs.",
    },
    {
      id: "pro-chilltech",
      name: "ChillTech Appliance Repair Co.",
      title: "Licensed refrigerator repair shop - same-day dispatch",
      category: "home",
      skills: ["Refrigerator repair", "Commercial coolers", "Walk-in service", "Parts in stock"],
      rate: 85,
      rating: 4.7,
      reviews: 312,
      distanceKm: 3.5,
      avatar: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=120&h=120&fit=crop&q=80",
      bio: "Family-owned shop with a stocked van fleet. Shop rate includes trip charge within 10 km; most fixes done in one visit.",
    },
    {
      id: "pro-frostline",
      name: "FrostLine Refrigeration Services",
      title: "Refrigerator & freezer repair for homes and cafÃ©s",
      category: "home",
      skills: ["Refrigerator repair", "Freezer repair", "Gasket kits", "Small business accounts"],
      rate: 74,
      rating: 4.8,
      reviews: 189,
      distanceKm: 5.9,
      avatar: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=120&h=120&fit=crop&q=80",
      bio: "Serves households and neighborhood cafÃ©s. Maintenance plans available for teams running shared kitchen space.",
    },
    {
      id: "pro-metro-cool",
      name: "Metro Cool Appliance Works",
      title: "Full-service refrigerator repair & installation",
      category: "home",
      skills: ["Refrigerator repair", "Installation", "Water line hookups", "Disposal haul-away"],
      rate: 80,
      rating: 4.6,
      reviews: 241,
      distanceKm: 9.4,
      avatar: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=120&h=120&fit=crop&q=80",
      bio: "Repair, install, and haul-away in one call. Team-friendly invoicing for co-op kitchens and rental properties.",
    },
    {
      id: "org-kaspacom",
      kind: "organization",
      name: "KaspaCom",
      mark: "KC",
      network: "Kaspa",
      title: "Company on Kaspa — loans, swaps, wallet, and token tools",
      category: "banking",
      skills: ["Loans", "Banking", "Lending", "Borrowing", "Token swaps", "Kaspa"],
      services: [
        {
          name: "Loans",
          detail:
            "Supply assets or borrow against collateral. KaspaCom describes this as a non-custodial lending market on Kaspa layer 2.",
          href: "https://defi.kaspa.com/lending/dashboard",
        },
        {
          name: "Token swaps",
          detail: "Trade tokens through liquidity pools on KaspaCom DeFi.",
          href: "https://defi.kaspa.com/",
        },
        {
          name: "Wallet, launchpad, NFTs, and names",
          detail:
            "KaspaCom also publishes a web wallet, the LFG.KASPA launchpad, an NFT marketplace, and KNS domain names.",
          href: "https://kaspa.com/",
        },
      ],
      bio: "Community platform for the Kaspa network. Starling only links to KaspaCom’s public apps. Loans and trades settle on their protocol.",
    },
    {
      id: "org-kaskad",
      kind: "organization",
      name: "Kaskad",
      mark: "KK",
      network: "Kaspa",
      title: "Company on Kaspa — collateralized loans and liquidity",
      category: "banking",
      skills: ["Loans", "Banking", "Lending", "Borrowing", "Liquidity", "Kaspa"],
      services: [
        {
          name: "Loans",
          detail:
            "Supply assets, borrow against collateral, and join on-chain liquidity markets. Kaskad runs on Igra, an EVM layer anchored to Kaspa, and is operated by POW Incentives S.A.",
          href: "https://docs.kaskad.app/docs",
        },
      ],
      bio: "Lending protocol for Kaspa. Interest, collateral, and liquidations are enforced by Kaskad’s contracts, not by Starling.",
    },
    {
      id: "org-zealous",
      kind: "organization",
      name: "Zealous Swap",
      mark: "ZS",
      network: "Kaspa",
      title: "Company on Kaspa — token swaps and on-chain auctions",
      category: "banking",
      skills: ["Token swaps", "Trading", "Liquidity", "Kaspa"],
      services: [
        {
          name: "Token swaps",
          detail:
            "Trade on a Kaspa exchange with liquidity pools, flash swaps, and an insurance fund.",
          href: "https://www.zealousswap.com/",
        },
        {
          name: "Auctions",
          detail:
            "Zealous Auction Protocol collects bids on-chain and settles them at one clearing price.",
          href: "https://www.zealousswap.com/",
        },
      ],
      bio: "Kaspa exchange built by Louis Saad, Ramy Lahoud, and their contractors. Swaps happen in Zealous Swap pools.",
    },
    {
      id: "org-kaspium",
      kind: "organization",
      name: "Kaspium",
      mark: "KP",
      network: "Kaspa",
      title: "Company on Kaspa — self-custodial wallet",
      category: "banking",
      skills: ["Wallet", "Payments", "Send and receive", "Kaspa"],
      services: [
        {
          name: "Wallet",
          detail:
            "Create or import a wallet, send and receive KAS, and check balances. Published by Andromeda Software SRL. Keys stay on the device.",
          href: "https://play.google.com/store/apps/details?id=io.kaspium.kaspiumwallet",
        },
      ],
      bio: "Mobile wallet for the Kaspa network. Starling does not hold the keys or the balance.",
    },
    {
      id: "org-igra",
      kind: "organization",
      name: "Igra Labs",
      mark: "IG",
      network: "Kaspa",
      title: "Company on Kaspa — smart contracts and KAS bridging",
      category: "banking",
      skills: ["Smart contracts", "Bridge", "Kaspa", "Banking"],
      services: [
        {
          name: "Igra network",
          detail:
            "EVM network anchored to Kaspa. Ethereum-style smart contracts run here, and Kaspa’s proof-of-work orders the transactions.",
          href: "https://igralabs.com/",
        },
        {
          name: "Bridge",
          detail:
            "Wrap KAS from Kaspa into iKAS on Igra, and withdraw iKAS back to Kaspa. Igra’s network docs point to this bridge.",
          href: "https://ikas.katbridge.com/",
        },
        {
          name: "Smart contracts",
          detail:
            "Deploy a Solidity or Vyper contract with Hardhat or Foundry. Confirmations are typically under a second.",
          href: "https://igra-labs.gitbook.io/igralabs-docs/quickstart/deploy-your-first-contract",
        },
        {
          name: "Explorer",
          detail: "Look up Igra transactions, addresses, and contracts.",
          href: "https://explorer.igralabs.com",
        },
      ],
      bio: "Igra Labs runs the contract layer on Kaspa. Kaskad, Zealous Swap, and KaspaCom DeFi settle there. Starling only links to Igra’s public sites.",
    },
    {
      id: "org-kasia",
      kind: "organization",
      name: "Kasia",
      mark: "KA",
      network: "Kaspa",
      title: "Company on Kaspa — encrypted wallet-to-wallet messages",
      category: "other",
      skills: ["Messaging", "Payments", "Kaspa"],
      services: [
        {
          name: "Private messages",
          detail:
            "Encrypted messages between Kaspa wallets, with no phone number or email account. Built by K-Kluster.",
          href: "https://kasia.fyi/",
        },
      ],
      bio: "Messaging app carried on Kaspa. Kasia says it does not store private keys or read message contents.",
    },
    {
      id: "org-kachat",
      kind: "organization",
      name: "KaChat",
      mark: "CH",
      network: "Kaspa",
      title: "Company on Kaspa — private chat and KAS payments",
      category: "other",
      skills: ["Messaging", "Payments", "Kaspa", "Send and receive"],
      services: [
        {
          name: "Private messages and payments",
          detail:
            "End-to-end encrypted chat, plus KAS transfers that can include an encrypted payment note. Payloads ride in Kaspa transactions.",
          href: "https://kachat.app/",
        },
      ],
      bio: "Chat and payments on Kaspa. Message text is encrypted before it leaves the device. Transfer amounts stay visible on-chain.",
    },
  ];

  var SUPPLIER_TYPE_LABELS = {
    supermarket: "Supermarkets",
    "farmers-market": "Farmer's markets",
    wholesaler: "Wholesalers",
    "merchant-distributor": "Merchant distributors",
    "specialty-retailer": "Specialty retailers",
    "convenience-store": "Convenience stores",
    "ag-equipment-dealer": "Agricultural equipment dealers",
    "industrial-equipment-dealer": "Industrial equipment dealers",
    "implement-dealer": "Implement & attachment dealers",
    "used-equipment-dealer": "Used equipment dealers",
  };

  function businessSupplierTypeLabel(type) {
    var singular = {
      supermarket: "Supermarket",
      "farmers-market": "Farmer's market",
      wholesaler: "Wholesaler",
      "merchant-distributor": "Merchant distributor",
      "specialty-retailer": "Specialty retailer",
      "convenience-store": "Convenience store",
      "ag-equipment-dealer": "Agricultural equipment dealer",
      "industrial-equipment-dealer": "Industrial equipment dealer",
      "implement-dealer": "Implement & attachment dealer",
      "used-equipment-dealer": "Used equipment dealer",
    };
    return singular[type] || SUPPLIER_TYPE_LABELS[type] || type || "";
  }

  var LOCAL_BUSINESSES = [
    {
      id: "biz-harvest-co-op",
      name: "Harvest Lane Co-op Grocery",
      supplierType: "supermarket",
      address: "301 Harvest Ln, Riverside",
      distance: "2.4 km",
      distanceKm: 2.4,
      rating: 4.7,
      reviews: 392,
      hours: "Mon-Sat 8am-8pm",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Member-owned neighborhood grocery with a dedicated bulk aisle for co-ops and buying clubs. Pallet and split-case pricing available on request.",
      products: [
        "All-purpose flour (5 kg)",
        "Bread flour (10 kg)",
        "Long-grain white rice (10 kg)",
        "Brown rice (5 kg)",
        "Rolled oats (3 kg)",
        "Dry beans (bulk bins)",
        "Cooking oil (20 L)",
      ],
    },
    {
      id: "biz-grain-mill",
      name: "Stone Creek Grain Mill",
      supplierType: "specialty-retailer",
      address: "15 Mill Rd, Stone Creek",
      distance: "5.5 km",
      distanceKm: 5.5,
      rating: 4.9,
      reviews: 56,
      hours: "Wed-Sun 9am-5pm",
      avatar: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=120&h=120&fit=crop&q=80",
      bio: "Small-batch stone-milled flours sourced from regional farms. Ships flour in 25 kg sacks and custom grinds for bakeries and food co-ops.",
      products: [
        "Stone-ground whole wheat flour (25 kg)",
        "Unbleached bread flour (25 kg)",
        "Rye flour (10 kg)",
        "Brown long-grain rice (10 kg)",
        "Semolina flour (10 kg)",
        "Wheat berries (25 kg)",
        "Cornmeal (10 kg)",
      ],
    },
    {
      id: "biz-kingston-wholesale",
      name: "Kingston Wholesale Foods",
      supplierType: "wholesaler",
      address: "88 Industrial Pkwy, Kingston",
      distance: "0.1 km",
      distanceKm: 0.1,
      rating: 4.6,
      reviews: 128,
      hours: "Mon-Fri 6am-6pm, Sat 7am-2pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Full-line food wholesaler serving restaurants, schools, and community buying groups across the metro area. Minimum order 1 pallet or mixed half-pallet.",
      products: [
        "All-purpose flour (25 kg sacks)",
        "High-gluten flour (25 kg)",
        "Parboiled long-grain rice (20 kg)",
        "Jasmine rice (20 kg)",
        "Basmati rice (10 kg)",
        "Grade A large eggs (15 dozen case) - $26.50",
        "Liquid whole eggs (20 lb) - $32.99",
        "Pinto beans (25 kg)",
        "Vegetable oil (20 L)",
        "Granulated sugar (25 kg) - $18.90",
        "Brown sugar (10 kg) - $12.40",
        "Powdered sugar (10 kg) - $11.80",
      ],
    },
    {
      id: "biz-island-pride-market",
      name: "Island Pride Supermarket",
      supplierType: "supermarket",
      address: "420 Hope Rd, Kingston",
      distance: "2.8 km",
      distanceKm: 2.8,
      rating: 4.5,
      reviews: 891,
      hours: "Daily 7am-10pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Island Pride is the largest supermarket chain in the region, with store-brand staples and a commercial desk for bulk orders to teams and institutions.",
      products: [
        "Store-brand flour (10 kg)",
        "Store-brand rice (10 kg)",
        "Large grade A eggs (12 ct) - $2.89",
        "Cage-free brown eggs (12 ct) - $3.79",
        "Granulated sugar (4 lb) - $3.29",
        "Brown sugar (2 lb) - $2.49",
        "Jasmine rice (5 kg)",
        "Brown rice (5 kg)",
        "Split peas (2 kg)",
        "Cornmeal (2 kg)",
        "Pasta (case lots)",
      ],
    },
    {
      id: "biz-carib-grain-distributors",
      name: "Caribbean Grain Distributors",
      supplierType: "merchant-distributor",
      address: "12 Dockside Blvd, Port Royal",
      distance: "6.5 km",
      distanceKm: 6.5,
      rating: 4.8,
      reviews: 74,
      hours: "Mon-Sat 8am-5pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Import distributor specializing in rice, flour, and dry staples for retailers and institutional buyers. Container and LTL delivery available.",
      products: [
        "Parboiled rice (50 kg)",
        "Long-grain white rice (50 kg)",
        "Broken rice (25 kg)",
        "Wheat flour (50 kg)",
        "Self-rising flour (25 kg)",
        "Corn flour (25 kg)",
        "Granulated sugar (50 kg) - $34.50",
        "Raw cane sugar (25 kg) - $22.00",
        "Red kidney beans (25 kg)",
      ],
    },
    {
      id: "biz-golden-harvest-rice",
      name: "Golden Harvest Rice Importers",
      supplierType: "wholesaler",
      address: "55 Harbor View Rd, Kingston",
      distance: "9.8 km",
      distanceKm: 9.8,
      rating: 4.7,
      reviews: 63,
      hours: "Mon-Fri 7am-4pm",
      avatar: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=120&h=120&fit=crop&q=80",
      bio: "Rice specialists since 1988 - jasmine, basmati, parboiled, and broken grades for wholesalers, caterers, and large co-op orders.",
      products: [
        "Thai jasmine rice (25 kg)",
        "Indian basmati rice (20 kg)",
        "Parboiled rice (50 kg)",
        "Brown long-grain rice (10 kg)",
        "Rice flour (10 kg)",
        "Rice bran (bulk)",
      ],
    },
    {
      id: "biz-metro-bulk-merchant",
      name: "Metro Bulk Merchant Co.",
      supplierType: "merchant-distributor",
      address: "200 Commerce Way, Spanish Town",
      distance: "3.7 km",
      distanceKm: 3.7,
      rating: 4.4,
      reviews: 201,
      hours: "Mon-Sat 6am-7pm",
      avatar: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=120&h=120&fit=crop&q=80",
      bio: "Regional merchant distributor stocking dry groceries for supermarkets, corner shops, and institutional kitchens. Route delivery twice weekly.",
      products: [
        "All-purpose flour (25 kg)",
        "Cake flour (10 kg)",
        "White rice (25 kg)",
        "Large eggs (30 ct tray) - $6.49",
        "Granulated sugar (25 kg) - $17.95",
        "Brown sugar (10 kg) - $11.50",
        "Yellow cornmeal (25 kg)",
        "Lentils (25 kg)",
        "Black beans (25 kg)",
        "Evaporated milk (cases)",
      ],
    },
    {
      id: "biz-farmers-market-collective",
      name: "Riverside Farmers Market Collective",
      supplierType: "farmers-market",
      address: "Town Square, Riverside",
      distance: "3.4 km",
      distanceKm: 3.4,
      rating: 4.6,
      reviews: 89,
      hours: "Sat 7am-12pm",
      avatar: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=120&h=120&fit=crop&q=80",
      bio: "Saturday market hub where local growers and millers sell direct. Several vendors offer flour and rice in club-size bags for pre-orders.",
      products: [
        "Fresh-milled flour (5 kg)",
        "Brown rice (5 kg)",
        "Red rice (3 kg)",
        "Fresh eggs (trays)",
        "Seasonal produce",
        "Honey (1 L)",
        "Herbs (bundles)",
      ],
    },
    {
      id: "biz-valley-mills-flour",
      name: "Valley Mills Flour & Feed",
      supplierType: "specialty-retailer",
      address: "77 Valley Rd, Linstead",
      distance: "18.6 km",
      distanceKm: 18.6,
      rating: 4.9,
      reviews: 41,
      hours: "Mon-Fri 8am-4pm, Sat 8am-12pm",
      avatar: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=120&h=120&fit=crop&q=80",
      bio: "Family-run flour mill and feed store supplying bakeries, schools, and community kitchens with sack flour and custom blends.",
      products: [
        "Patent flour (25 kg)",
        "Whole wheat flour (25 kg)",
        "Parboiled rice (25 kg)",
        "Pastry flour (10 kg)",
        "Rye flour (10 kg)",
        "Baking mixes (10 kg)",
        "Animal feed (50 kg bags)",
      ],
    },
    {
      id: "biz-community-depot",
      name: "Community Buying Club Depot",
      supplierType: "wholesaler",
      address: "14 Union St, Riverside",
      distance: "4.0 km",
      distanceKm: 4.0,
      rating: 4.8,
      reviews: 156,
      hours: "Tue & Fri 10am-6pm",
      avatar: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=120&h=120&fit=crop&q=80",
      bio: "Warehouse built for neighborhood buying clubs - pooled orders on flour, rice, and pantry staples with transparent per-member splits.",
      products: [
        "Co-op flour bundle (25 kg)",
        "Co-op rice bundle (20 kg)",
        "Oats (10 kg)",
        "Sugar (10 kg)",
        "Salt (25 kg)",
        "Cooking oil (10 L)",
        "Toilet paper (cases)",
      ],
    },
    {
      id: "biz-northside-foodservice",
      name: "Northside Foodservice Supply",
      supplierType: "merchant-distributor",
      address: "600 Kitchener Ave, Kingston",
      distance: "3.8 km",
      distanceKm: 3.8,
      rating: 4.5,
      reviews: 312,
      hours: "Mon-Sat 5am-8pm",
      avatar: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=120&h=120&fit=crop&q=80",
      bio: "Commercial foodservice distributor with a dry-goods catalog for caterers, cafeterias, and large teams. Net-30 accounts available.",
      products: [
        "High-volume flour (22.7 kg)",
        "Converted rice (22.7 kg)",
        "Instant rice (10 kg)",
        "Shell eggs (15 dozen case) - $29.90",
        "Liquid eggs (30 lb) - $41.50",
        "Granulated sugar (50 lb) - $24.99",
        "Brown sugar (25 lb) - $15.99",
        "Breadcrumbs (10 kg)",
        "Spices (1 kg tins)",
        "Canned goods (cases)",
        "Disposable serviceware",
      ],
    },
    {
      id: "biz-portside-trading",
      name: "Portside General Trading",
      supplierType: "merchant-distributor",
      address: "3 Wharf St, Kingston",
      distance: "9.5 km",
      distanceKm: 9.5,
      rating: 4.3,
      reviews: 97,
      hours: "Mon-Fri 8am-5pm",
      avatar: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?w=120&h=120&fit=crop&q=80",
      bio: "Import trading house moving container loads of rice and wheat products from regional ports to wholesalers and large buyers.",
      products: [
        "Imported white rice (50 kg)",
        "Broken rice (50 kg)",
        "Wheat flour (50 kg)",
        "Corn starch (25 kg)",
        "Granulated sugar (50 kg) - $33.75",
        "Baking powder (10 kg)",
        "Yeast (bulk)",
        "Dry milk powder (25 kg)",
      ],
    },
    {
      id: "biz-green-valley-supermarket",
      name: "Green Valley Supermarket",
      supplierType: "supermarket",
      address: "19 Constant Spring Rd, Kingston",
      distance: "4.3 km",
      distanceKm: 4.3,
      rating: 4.4,
      reviews: 544,
      hours: "Daily 8am-9pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Full-service supermarket with a bulk-order desk for churches, schools, and team buying programs on staple grains.",
      products: [
        "House-brand flour (10 kg)",
        "House-brand rice (10 kg)",
        "Large white eggs (12 ct) - $2.99",
        "Organic free-range eggs (12 ct) - $4.89",
        "Granulated sugar (4 lb) - $3.49",
        "Powdered sugar (2 lb) - $2.79",
        "Parboiled rice (5 kg)",
        "Flour tortillas (cases)",
        "Canned vegetables (cases)",
        "Juice concentrate (cases)",
      ],
    },
    {
      id: "biz-harbor-egg-co",
      name: "Harbor Egg Co.",
      supplierType: "specialty-retailer",
      address: "18 Pier St, Kingston",
      distance: "3.2 km",
      distanceKm: 3.2,
      rating: 4.8,
      reviews: 214,
      hours: "Mon-Sat 7am-6pm",
      avatar: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=120&h=120&fit=crop&q=80",
      bio: "Egg specialists for bakeries and households - cartons, flats, and case lots of grade A, cage-free, and pasture-raised eggs. Same-day pickup for team orders.",
      products: [
        "Grade A large eggs (12 ct) - $2.79",
        "Cage-free large eggs (12 ct) - $3.59",
        "Pasture-raised eggs (12 ct) - $5.49",
        "Egg flats (30 ct) - $6.25",
        "Grade A large eggs (15 dozen case) - $27.90",
        "Duck eggs (6 ct) - $4.50",
      ],
    },
    {
      id: "biz-sunrise-poultry-market",
      name: "Sunrise Poultry & Eggs Market",
      supplierType: "farmers-market",
      address: "90 Orange St, Kingston",
      distance: "1.9 km",
      distanceKm: 1.9,
      rating: 4.7,
      reviews: 168,
      hours: "Daily 6:30am-5pm",
      avatar: "https://images.unsplash.com/photo-1498654077810-12c21d4d6dc3?w=120&h=120&fit=crop&q=80",
      bio: "Neighborhood poultry counter with farm-direct eggs delivered every morning. Popular with Cherry Gardens bakers for fresh trays and brown eggs.",
      products: [
        "Farm-fresh eggs (12 ct) - $3.19",
        "Brown eggs (12 ct) - $3.49",
        "Fresh eggs (trays / 30 ct) - $6.95",
        "Quail eggs (12 ct) - $4.25",
        "Whole chicken (kg)",
        "Chicken stock bones",
      ],
    },
    {
      id: "biz-downtown-dairy-eggs",
      name: "Downtown Dairy & Eggs",
      supplierType: "supermarket",
      address: "245 King St, Kingston",
      distance: "4.5 km",
      distanceKm: 4.5,
      rating: 4.6,
      reviews: 502,
      hours: "Daily 7am-9pm",
      avatar: "https://images.unsplash.com/photo-1598965675045-45c5e72c7d05?w=120&h=120&fit=crop&q=80",
      bio: "Compact grocery focused on dairy, eggs, and baking staples. Weekly specials on dozen and 18-count egg cartons for households and small teams.",
      products: [
        "Large eggs (12 ct) - $2.69",
        "Extra-large eggs (12 ct) - $3.09",
        "Organic eggs (12 ct) - $4.79",
        "Eggs (18 ct) - $3.99",
        "Granulated sugar (4 lb) - $3.39",
        "Butter (salted, 1 lb)",
        "Whole milk (1 gal)",
        "Heavy cream (1 qt)",
      ],
    },
    {
      id: "biz-sweet-cane-sugar",
      name: "Sweet Cane Sugar Depot",
      supplierType: "specialty-retailer",
      address: "72 Harbour St, Kingston",
      distance: "2.1 km",
      distanceKm: 2.1,
      rating: 4.9,
      reviews: 187,
      hours: "Mon-Sat 8am-5pm",
      avatar: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=120&h=120&fit=crop&q=80",
      bio: "Baking sugar specialists for home bakers and commercial kitchens - granulated, brown, powdered, and raw cane in retail and sack sizes.",
      products: [
        "Granulated sugar (4 lb) - $2.99",
        "Granulated sugar (10 kg) - $8.90",
        "Light brown sugar (2 lb) - $2.29",
        "Dark brown sugar (2 lb) - $2.39",
        "Powdered sugar (2 lb) - $2.59",
        "Raw cane sugar (5 kg) - $7.50",
        "Caster sugar (2 lb) - $3.19",
      ],
    },
    {
      id: "biz-bakery-pantry-supply",
      name: "Bakery Pantry Supply Co.",
      supplierType: "wholesaler",
      address: "410 Spanish Town Rd, Kingston",
      distance: "5.2 km",
      distanceKm: 5.2,
      rating: 4.7,
      reviews: 96,
      hours: "Mon-Fri 6am-4pm",
      avatar: "https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=120&h=120&fit=crop&q=80",
      bio: "Wholesale pantry for bakeries and catering teams. Case and sack pricing on sugar, flour, and finishing sugars with same-week delivery.",
      products: [
        "Granulated sugar (25 kg) - $16.80",
        "Baker's sugar (25 kg) - $19.40",
        "Brown sugar (10 kg) - $10.95",
        "Powdered sugar (10 kg) - $11.20",
        "Sanding sugar (5 kg) - $14.50",
        "Invert sugar syrup (5 L) - $18.00",
      ],
    },
    {
      id: "biz-riverside-bakery",
      name: "Riverside Community Bakery",
      address: "142 Main St, Riverside",
      distance: "1.3 km",
      rating: 4.8,
      reviews: 214,
      hours: "Tue-Sun 6am-4pm",
      avatar: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=120&h=120&fit=crop&q=80",
      products: ["bread", "sourdough", "croissants", "bagels", "pastry", "cakes", "cookies"],
    },
    {
      id: "biz-morning-rise",
      name: "Morning Rise Bakehouse",
      address: "88 Oak Ave, Riverside",
      distance: "1.9 km",
      rating: 4.9,
      reviews: 167,
      hours: "Daily 5:30am-2pm",
      avatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?w=120&h=120&fit=crop&q=80",
      products: ["bread", "sourdough", "rye", "rolls", "buns", "pretzels"],
    },
    {
      id: "biz-sunny-acres",
      name: "Sunny Acres Farm Stand",
      address: "220 County Rd 12, Riverside",
      distance: "6.8 km",
      rating: 4.8,
      reviews: 103,
      hours: "Fri-Sun 9am-5pm",
      avatar: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=120&h=120&fit=crop&q=80",
      products: ["eggs", "produce", "honey", "milk", "cheese", "flowers"],
    },
    {
      id: "biz-village-deli",
      name: "Village Corner Deli",
      address: "7 Bridge St, Riverside",
      distance: "0.8 km",
      rating: 4.5,
      reviews: 278,
      hours: "Mon-Sat 7am-7pm",
      avatar: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=120&h=120&fit=crop&q=80",
      products: ["bread", "sandwiches", "cheese", "deli meat", "coffee", "pastry"],
    },
    {
      id: "biz-artisan-patisserie",
      name: "Claire's Artisan Patisserie",
      address: "56 Elm St, Riverside",
      distance: "1.6 km",
      rating: 5,
      reviews: 142,
      hours: "Wed-Sun 7am-3pm",
      avatar: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=120&h=120&fit=crop&q=80",
      products: ["croissants", "pastry", "cakes", "macarons", "bread", "tarts"],
    },
    {
      id: "biz-heartland-ag-equipment",
      name: "Heartland Ag Equipment",
      supplierType: "ag-equipment-dealer",
      offersRentals: true,
      rentalCategory: "equipment",
      address: "4100 S 72nd St, Omaha, NE",
      distance: "1,420 km",
      distanceKm: 1420,
      rating: 4.8,
      reviews: 214,
      hours: "Mon-Fri 7am-6pm, Sat 8am-2pm",
      avatar: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=120&h=120&fit=crop&q=80",
      bio: "Authorized Hagie and John Deere dealer serving row-crop growers across the Great Plains. New and certified-preowned self-propelled sprayers.",
      products: [
        "Hagie STS16 self-propelled sprayer",
        "Hagie STS12 self-propelled sprayer",
        "John Deere R4044 sprayer",
        "Case IH Patriot 50 sprayer",
        "RoGator C Series sprayer",
        "Sprayer trade-ins",
        "Precision ag packages",
        "Sprayer rental (daily) - $1,850",
        "Combine rental (weekly) - $4,200",
      ],
    },
    {
      id: "biz-prairie-states-machinery",
      name: "Prairie States Machinery",
      supplierType: "ag-equipment-dealer",
      offersRentals: true,
      rentalCategory: "equipment",
      address: "2801 Main Ave, Fargo, ND",
      distance: "2,180 km",
      distanceKm: 2180,
      rating: 4.7,
      reviews: 156,
      hours: "Mon-Sat 7am-5pm",
      avatar: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=120&h=120&fit=crop&q=80",
      bio: "Full-line ag machinery dealership with sprayer specialists on staff. Ships self-propelled units nationwide from our Red River Valley lot.",
      products: [
        "Hagie STS16 sprayer",
        "Hagie STS10 sprayer",
        "New Holland Guardian sprayer",
        "Apache AS630 sprayer",
        "Sprayer demos and field days",
        "Extended warranty programs",
        "Self-propelled sprayer rental (daily) - $1,650",
      ],
    },
    {
      id: "biz-great-plains-implement",
      name: "Great Plains Implement Co.",
      supplierType: "implement-dealer",
      offersRentals: true,
      rentalCategory: "equipment",
      address: "5902 Avenue A, Lubbock, TX",
      distance: "2,650 km",
      distanceKm: 2650,
      rating: 4.6,
      reviews: 98,
      hours: "Mon-Fri 7:30am-5:30pm",
      avatar: "https://images.unsplash.com/photo-1560493676-04071c5f467b?w=120&h=120&fit=crop&q=80",
      bio: "South Plains implement dealer focused on sprayers, planters, and tillage. Competitive quotes on Hagie and RoGator lines.",
      products: [
        "Self-propelled agricultural sprayer",
        "Hagie STS16",
        "Hagie STS12",
        "RoGator G5 sprayer",
        "Pull-type sprayers",
        "Boom and nozzle upgrades",
        "Sprayer rental (daily) - $1,420",
      ],
    },
    {
      id: "biz-midwest-industrial-equipment",
      name: "Midwest Industrial Equipment",
      supplierType: "industrial-equipment-dealer",
      address: "1200 E Pershing Rd, Decatur, IL",
      distance: "1,280 km",
      distanceKm: 1280,
      rating: 4.5,
      reviews: 187,
      hours: "Mon-Fri 8am-5pm",
      avatar: "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=120&h=120&fit=crop&q=80",
      bio: "Industrial and agricultural machinery distributor for commercial fleets and co-op buying groups across the Midwest.",
      products: [
        "Industrial sprayer systems",
        "Hagie STS16 agricultural sprayer",
        "Case IH Patriot sprayer line",
        "Fleet pricing for cooperatives",
        "Freight and rigging coordination",
        "Operator training packages",
      ],
    },
    {
      id: "biz-delta-row-crop-supply",
      name: "Delta Row Crop Supply",
      supplierType: "merchant-distributor",
      address: "4550 American Way, Memphis, TN",
      distance: "1,650 km",
      distanceKm: 1650,
      rating: 4.4,
      reviews: 241,
      hours: "Mon-Fri 7am-6pm, Sat 8am-12pm",
      avatar: "https://images.unsplash.com/photo-1595113316349-9fa4eb24f884?w=120&h=120&fit=crop&q=80",
      bio: "Regional merchant distributor moving high-clearance sprayers and application equipment to growers in the Mississippi Delta and Southeast.",
      products: [
        "Self-propelled sprayer",
        "Hagie STS16",
        "John Deere R4045 sprayer",
        "Miller Nitro sprayer",
        "Application technology bundles",
        "Net-30 fleet accounts",
      ],
    },
    {
      id: "biz-california-ag-sprayer",
      name: "California Ag Sprayer Sales",
      supplierType: "ag-equipment-dealer",
      address: "4825 N Golden State Blvd, Fresno, CA",
      distance: "3,950 km",
      distanceKm: 3950,
      rating: 4.9,
      reviews: 132,
      hours: "Mon-Fri 7am-5pm",
      avatar: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=120&h=120&fit=crop&q=80",
      bio: "West Coast Hagie specialist with valley-floor inventory and export-ready documentation for specialty crop operations.",
      products: [
        "Hagie STS16 self-propelled sprayer",
        "Hagie STS12",
        "Hagie DTS10",
        "Specialty crop sprayer configs",
        "California emissions compliance setup",
        "On-farm delivery",
      ],
    },
    {
      id: "biz-iron-ridge-used-equipment",
      name: "Iron Ridge Used Equipment",
      supplierType: "used-equipment-dealer",
      address: "1900 55th St NW, Rochester, MN",
      distance: "1,750 km",
      distanceKm: 1750,
      rating: 4.3,
      reviews: 89,
      hours: "Mon-Sat 8am-4pm",
      avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=120&h=120&fit=crop&q=80",
      bio: "Pre-owned self-propelled sprayers inspected and warrantied. Rotating inventory of Hagie, RoGator, and Patriot units from trade-ins.",
      products: [
        "Used Hagie STS16 sprayer",
        "Used Hagie STS12 sprayer",
        "Used RoGator sprayer",
        "Used Case IH Patriot sprayer",
        "Low-hour trade-ins",
        "Third-party inspections",
      ],
    },
    {
      id: "biz-sioux-falls-farm-field",
      name: "Sioux Falls Farm & Field",
      supplierType: "ag-equipment-dealer",
      address: "3601 W 41st St, Sioux Falls, SD",
      distance: "2,020 km",
      distanceKm: 2020,
      rating: 4.7,
      reviews: 173,
      hours: "Mon-Fri 7am-6pm",
      avatar: "https://images.unsplash.com/photo-1589923188900-85dae523342b?w=120&h=120&fit=crop&q=80",
      bio: "Northern Plains dealer group with sprayer inventory for corn and soybean growers. Factory-order slots available on Hagie STS series.",
      products: [
        "Hagie STS16",
        "Hagie STS14",
        "John Deere R4038 sprayer",
        "Apache sprayer line",
        "Seasonal financing",
        "Winter storage programs",
      ],
    },
    {
      id: "biz-hoosier-machinery-group",
      name: "Hoosier Machinery Group",
      supplierType: "industrial-equipment-dealer",
      address: "7202 E 21st St, Indianapolis, IN",
      distance: "1,120 km",
      distanceKm: 1120,
      rating: 4.6,
      reviews: 205,
      hours: "Mon-Fri 8am-5:30pm",
      avatar: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=120&h=120&fit=crop&q=80",
      bio: "Industrial machinery sales desk serving ag co-ops and municipal spray fleets. Quotes on Hagie STS units and comparable high-clearance sprayers.",
      products: [
        "Industrial agricultural sprayer",
        "Hagie STS16 sprayer",
        "Hagie STS12 sprayer",
        "High-clearance sprayer options",
        "Co-op volume pricing",
        "Multi-unit fleet quotes",
      ],
    },
    {
      id: "biz-plains-equipment-auction",
      name: "Plains Equipment Auction & Sales",
      supplierType: "used-equipment-dealer",
      address: "8800 NE 96th St, Kansas City, MO",
      distance: "1,580 km",
      distanceKm: 1580,
      rating: 4.2,
      reviews: 64,
      hours: "Auction days Wed & Sat, office Mon-Fri 9am-4pm",
      avatar: "https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?w=120&h=120&fit=crop&q=80",
      bio: "Monthly equipment auctions plus buy-now sprayer listings. Frequent Hagie and RoGator consignments from retiring operators.",
      products: [
        "Auction: self-propelled sprayer",
        "Hagie STS16 (consignment)",
        "Hagie STS10 (consignment)",
        "RoGator C sprayer",
        "Buy-now sprayer listings",
        "Online bidding",
      ],
    },
    {
      id: "biz-carolina-crop-machinery",
      name: "Carolina Crop Machinery",
      supplierType: "implement-dealer",
      address: "2100 US-70 Hwy, Raleigh, NC",
      distance: "760 km",
      distanceKm: 760,
      rating: 4.5,
      reviews: 118,
      hours: "Mon-Fri 7:30am-5pm, Sat 8am-12pm",
      avatar: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=120&h=120&fit=crop&q=80",
      bio: "Southeast implement dealer with sprayer trade expertise. Side-by-side quotes on Hagie STS16 and competing self-propelled models.",
      products: [
        "Self-propelled sprayer",
        "Hagie STS16",
        "Case IH Patriot 44",
        "Miller Condor sprayer",
        "Sprayer attachments",
        "Delivery throughout the Southeast",
      ],
    },
    {
      id: "biz-maria-honey",
      name: "Maria's Meadow Honey",
      sellerKind: "individual",
      supplierType: "specialty-retailer",
      shopCategory: "farm-ag",
      address: "12 Beech Ln, Riverside",
      distance: "4.2 km",
      distanceKm: 4.2,
      rating: 4.9,
      reviews: 87,
      hours: "Sat 9am-2pm · online orders daily",
      avatar: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=120&h=120&fit=crop&q=80",
      bio: "Small-batch raw honey, beeswax candles, and pollen from backyard hives. Pickup at the farm stand or local delivery within 10 km.",
      products: [
        "Wildflower honey (500 g) - $12.00",
        "Orange blossom honey (1 kg) - $22.00",
        "Beeswax candle set - $18.00",
        "Pollen granules (200 g) - $15.00",
        "Gift basket - $45.00",
      ],
    },
    {
      id: "biz-james-vintage",
      name: "James Okonkwo - Vintage Electronics",
      sellerKind: "individual",
      supplierType: "specialty-retailer",
      shopCategory: "other-goods",
      address: "34 Park Ave, Riverside",
      distance: "2.1 km",
      distanceKm: 2.1,
      rating: 4.7,
      reviews: 64,
      hours: "Evenings & weekends by appointment",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&q=80",
      bio: "Independent seller of restored radios, turntables, and retro audio gear. Each item tested and listed at a fixed buy-now price.",
      products: [
        "Restored tube radio (1950s) - $185.00",
        "Turntable with new belt - $240.00",
        "Vintage cassette deck - $95.00",
        "Bluetooth adapter kit - $35.00",
        "Speaker pair (refurbished) - $120.00",
      ],
    },
    {
      id: "biz-elena-ceramics",
      name: "Elena Ruiz Ceramics",
      sellerKind: "individual",
      supplierType: "specialty-retailer",
      shopCategory: "home-living",
      address: "Studio 4, Riverside Arts Co-op",
      distance: "1.4 km",
      distanceKm: 1.4,
      rating: 5,
      reviews: 51,
      hours: "Wed-Sun 11am-6pm",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&q=80",
      bio: "Hand-thrown pottery and kitchenware sold direct from the studio. Fixed prices - no auctions. Local pickup or ship within the region.",
      products: [
        "Stoneware dinner plate set (4) - $68.00",
        "Pour-over coffee dripper - $32.00",
        "Serving bowl (medium) - $28.00",
        "Mug pair - $24.00",
        "Custom commission (quote) - $85.00",
      ],
    },
    {
      id: "biz-riverside-hardware",
      name: "Riverside Hardware & Supply Co.",
      sellerKind: "business",
      supplierType: "specialty-retailer",
      shopCategory: "tools-garden",
      offersRentals: true,
      rentalCategory: "tools",
      address: "501 Industrial Blvd, Riverside",
      distance: "3.8 km",
      distanceKm: 3.8,
      rating: 4.6,
      reviews: 412,
      hours: "Mon-Sat 7am-7pm, Sun 9am-5pm",
      avatar: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=120&h=120&fit=crop&q=80",
      bio: "Full-line hardware store for contractors and homeowners. Buy tools, fasteners, and garden supplies at listed prices - no bidding.",
      products: [
        "Cordless drill kit - $129.00",
        "Garden hose (50 ft) - $34.00",
        "Pressure-treated lumber (8 ft) - $12.00",
        "Paint (1 gal, interior) - $42.00",
        "Tool rental (daily) - $25.00",
      ],
    },
    {
      id: "biz-walmart-riverside",
      name: "Walmart Supercenter",
      brand: "Walmart",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "1180 E Main St, Stamford, CT",
      distance: "3.2 km",
      distanceKm: 3.2,
      rating: 4.3,
      reviews: 4821,
      hours: "Daily 6am-11pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Full-service supercenter with grocery, household, and pickup. Great Value staples and same-day grocery pickup.",
      products: [
        "Great Value all-purpose flour (5 lb) - $3.48",
        "Great Value bread flour (5 lb) - $3.98",
        "Large grade A eggs (12 ct) - $2.98",
        "Great Value granulated sugar (4 lb) - $3.24",
        "Great Value brown sugar (2 lb) - $2.14",
        "Great Value whole milk (1 gal) - $3.67",
        "Great Value butter (4 sticks) - $3.98",
      ],
    },
    {
      id: "biz-walmart-norwalk",
      name: "Walmart Supercenter",
      brand: "Walmart",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "680 Connecticut Ave, Norwalk, CT",
      distance: "6.8 km",
      distanceKm: 6.8,
      rating: 4.2,
      reviews: 3104,
      hours: "Daily 6am-11pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Walmart Supercenter with grocery pickup and delivery. Great Value flour, eggs, and sugar in stock daily.",
      products: [
        "Great Value all-purpose flour (5 lb) - $3.48",
        "Great Value bread flour (5 lb) - $3.98",
        "Large grade A eggs (12 ct) - $2.98",
        "Great Value granulated sugar (4 lb) - $3.24",
        "Great Value brown sugar (2 lb) - $2.14",
      ],
    },
    {
      id: "biz-walmart-greenwich",
      name: "Walmart Neighborhood Market",
      brand: "Walmart",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "945 E Putnam Ave, Greenwich, CT",
      distance: "5.4 km",
      distanceKm: 5.4,
      rating: 4.4,
      reviews: 1876,
      hours: "Daily 6am-11pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Neighborhood Market format - quick grocery runs with Great Value staples and online pickup.",
      products: [
        "Great Value all-purpose flour (5 lb) - $3.48",
        "Large grade A eggs (12 ct) - $2.98",
        "Great Value granulated sugar (4 lb) - $3.24",
        "Great Value whole milk (1 gal) - $3.67",
      ],
    },
    {
      id: "biz-costco-stamford",
      name: "Costco Wholesale",
      brand: "Costco",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "1000 Washington Blvd, Stamford, CT",
      distance: "4.8 km",
      distanceKm: 4.8,
      rating: 4.7,
      reviews: 3240,
      hours: "Mon-Fri 10am-8:30pm, Sat-Sun 9:30am-6pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Membership warehouse club - bulk pantry staples at warehouse pricing. Kirkland Signature flour, eggs, and sugar in club packs.",
      products: [
        "Kirkland Signature all-purpose flour (25 lb) - $8.99",
        "Kirkland Signature organic flour (10 lb) - $7.49",
        "Kirkland Signature large eggs (24 ct) - $4.79",
        "Kirkland Signature granulated sugar (10 lb) - $6.49",
        "Kirkland Signature brown sugar (4 lb) - $4.29",
        "Kirkland Signature pure maple syrup (33.8 oz) - $12.99",
        "Kirkland Signature olive oil (2 L) - $14.99",
      ],
    },
    {
      id: "biz-costco-norwalk",
      name: "Costco Wholesale",
      brand: "Costco",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "779 Connecticut Ave, Norwalk, CT",
      distance: "7.2 km",
      distanceKm: 7.2,
      rating: 4.6,
      reviews: 2187,
      hours: "Mon-Fri 10am-8:30pm, Sat-Sun 9:30am-6pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Second area Costco warehouse - same Kirkland bulk pricing on flour, eggs, and sugar.",
      products: [
        "Kirkland Signature all-purpose flour (25 lb) - $8.99",
        "Kirkland Signature large eggs (24 ct) - $4.79",
        "Kirkland Signature granulated sugar (10 lb) - $6.49",
        "Kirkland Signature organic flour (10 lb) - $7.49",
      ],
    },
    {
      id: "biz-sams-club",
      name: "Sam's Club",
      brand: "Sam's Club",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "75 Harbor View Ave, Stamford, CT",
      distance: "5.6 km",
      distanceKm: 5.6,
      rating: 4.5,
      reviews: 1892,
      hours: "Mon-Sat 8am-9pm, Sun 10am-6pm",
      avatar: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=120&h=120&fit=crop&q=80",
      bio: "Membership warehouse with Scan & Go and business buying desk. Member's Mark bulk flour, eggs, and baking staples.",
      products: [
        "Member's Mark all-purpose flour (25 lb) - $9.28",
        "Member's Mark bread flour (10 lb) - $6.98",
        "Member's Mark large eggs (60 ct) - $11.48",
        "Member's Mark granulated sugar (10 lb) - $6.78",
        "Member's Mark powdered sugar (4 lb) - $4.98",
        "Member's Mark vanilla extract (32 oz) - $8.98",
      ],
    },
    {
      id: "biz-target-riverside",
      name: "Target",
      brand: "Target",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "21 River Rd, Cos Cob, CT",
      distance: "2.1 km",
      distanceKm: 2.1,
      rating: 4.4,
      reviews: 2156,
      hours: "Daily 8am-10pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Neighborhood Target with expanded grocery - Good & Gather staples, Drive Up pickup, and same-day delivery.",
      products: [
        "Good & Gather all-purpose flour (5 lb) - $3.79",
        "Good & Gather cage-free eggs (12 ct) - $3.49",
        "Good & Gather granulated sugar (4 lb) - $3.49",
        "Good & Gather organic flour (5 lb) - $5.99",
        "Good & Gather brown sugar (2 lb) - $2.49",
        "Good & Gather whole milk (1 gal) - $3.99",
      ],
    },
    {
      id: "biz-target-stamford",
      name: "Target",
      brand: "Target",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "1100 Washington Blvd, Stamford, CT",
      distance: "4.5 km",
      distanceKm: 4.5,
      rating: 4.3,
      reviews: 1642,
      hours: "Daily 8am-10pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Target store with full grocery - Good & Gather baking staples and Drive Up pickup.",
      products: [
        "Good & Gather all-purpose flour (5 lb) - $3.79",
        "Good & Gather cage-free eggs (12 ct) - $3.49",
        "Good & Gather granulated sugar (4 lb) - $3.49",
        "Good & Gather brown sugar (2 lb) - $2.49",
      ],
    },
    {
      id: "biz-aldi-greenwich",
      name: "ALDI",
      brand: "ALDI",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "909 E Putnam Ave, Greenwich, CT",
      distance: "4.4 km",
      distanceKm: 4.4,
      rating: 4.6,
      reviews: 987,
      hours: "Daily 9am-8pm",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Discount grocer with private-label staples at everyday low prices. Bring a quarter for the cart - leave with savings.",
      products: [
        "Baker's Corner all-purpose flour (5 lb) - $2.19",
        "Goldhen large eggs (12 ct) - $2.49",
        "Baker's Corner granulated sugar (4 lb) - $2.89",
        "Baker's Corner powdered sugar (2 lb) - $1.99",
        "Friendly Farms whole milk (1 gal) - $3.29",
        "Countryside Creamery butter (4 sticks) - $3.49",
      ],
    },
    {
      id: "biz-bjs-wholesale",
      name: "BJ's Wholesale Club",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "2200 Summer St, Stamford, CT",
      distance: "6.3 km",
      distanceKm: 6.3,
      rating: 4.4,
      reviews: 1543,
      hours: "Mon-Sat 8am-10pm, Sun 9am-7pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Regional warehouse club with ExpressPay and business memberships. Wellsley Farms bulk baking staples for families and teams.",
      products: [
        "Wellsley Farms all-purpose flour (25 lb) - $9.49",
        "Wellsley Farms large eggs (18 ct) - $4.29",
        "Wellsley Farms granulated sugar (10 lb) - $6.99",
        "Wellsley Farms organic eggs (12 ct) - $5.49",
        "Wellsley Farms bread flour (10 lb) - $7.29",
        "Wellsley Farms confectioners sugar (4 lb) - $4.79",
      ],
    },
    {
      id: "biz-shoprite-port-chester",
      name: "ShopRite",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "245 Main St, Port Chester, NY",
      distance: "7.8 km",
      distanceKm: 7.8,
      rating: 4.5,
      reviews: 2341,
      hours: "Daily 7am-11pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Community supermarket with bakery, deli, and digital coupons. ShopRite brand staples and weekly loss-leader deals on eggs and flour.",
      products: [
        "ShopRite all-purpose flour (5 lb) - $3.29",
        "ShopRite large eggs (12 ct) - $2.79",
        "ShopRite granulated sugar (4 lb) - $3.19",
        "ShopRite bread flour (5 lb) - $3.69",
        "ShopRite organic eggs (12 ct) - $4.99",
        "ShopRite light brown sugar (2 lb) - $2.39",
      ],
    },
    {
      id: "biz-stop-shop",
      name: "Stop & Shop",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "1200 E Putnam Ave, Riverside, CT",
      distance: "2.8 km",
      distanceKm: 2.8,
      rating: 4.3,
      reviews: 1876,
      hours: "Daily 7am-10pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Full-line grocery with Peapod delivery and GO rewards. Own-brand flour, eggs, and sugar with weekly circular specials.",
      products: [
        "Stop & Shop all-purpose flour (5 lb) - $3.39",
        "Stop & Shop large eggs (12 ct) - $3.19",
        "Stop & Shop granulated sugar (4 lb) - $3.29",
        "Nature's Promise organic flour (5 lb) - $5.49",
        "Stop & Shop extra-large eggs (12 ct) - $3.69",
        "Stop & Shop powdered sugar (2 lb) - $2.29",
      ],
    },
    {
      id: "biz-wegmans-harrison",
      name: "Wegmans",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "130 Union Ave, Harrison, NY",
      distance: "9.4 km",
      distanceKm: 9.4,
      rating: 4.8,
      reviews: 4120,
      hours: "Daily 6am-12am",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Premium supermarket with in-store bakery, bulk foods aisle, and restaurant-quality ingredients. Wegmans brand and organic options.",
      products: [
        "Wegmans all-purpose flour (5 lb) - $3.99",
        "Wegmans large brown eggs (12 ct) - $3.89",
        "Wegmans granulated sugar (4 lb) - $3.59",
        "Wegmans organic all-purpose flour (5 lb) - $6.49",
        "Wegmans organic cage-free eggs (12 ct) - $5.29",
        "Wegmans confectioners sugar (2 lb) - $2.69",
      ],
    },
    {
      id: "biz-trader-joes",
      name: "Trader Joe's",
      sellerKind: "business",
      supplierType: "specialty-retailer",
      shopCategory: "food-groceries",
      address: "1100 E Putnam Ave, Greenwich, CT",
      distance: "5.1 km",
      distanceKm: 5.1,
      rating: 4.8,
      reviews: 2890,
      hours: "Daily 8am-9pm",
      avatar: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=120&h=120&fit=crop&q=80",
      bio: "Curated grocery with unique private-label products. All-in pricing - no sales, no coupons. Popular for organic eggs and baking staples.",
      products: [
        "Unbleached all-purpose flour (5 lb) - $3.49",
        "Cage-free large eggs (12 ct) - $3.99",
        "Organic cane sugar (2 lb) - $3.49",
        "Organic free-range eggs (12 ct) - $4.99",
        "Pumpkin bread mix - $2.99",
        "Everything but the Bagel seasoning - $1.99",
      ],
    },
    {
      id: "biz-whole-foods",
      name: "Whole Foods Market",
      sellerKind: "business",
      supplierType: "specialty-retailer",
      shopCategory: "food-groceries",
      address: "99 E Putnam Ave, Greenwich, CT",
      distance: "4.6 km",
      distanceKm: 4.6,
      rating: 4.5,
      reviews: 1987,
      hours: "Daily 8am-10pm",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Organic and natural foods supermarket. Amazon Prime member deals. 365 by Whole Foods value line on flour, eggs, and sugar.",
      products: [
        "365 all-purpose flour (5 lb) - $4.29",
        "365 large cage-free eggs (12 ct) - $4.49",
        "365 organic cane sugar (4 lb) - $5.99",
        "365 organic all-purpose flour (5 lb) - $5.49",
        "365 pasture-raised eggs (12 ct) - $5.99",
        "365 light brown sugar (2 lb) - $3.29",
      ],
    },
    {
      id: "biz-restaurant-depot",
      name: "Restaurant Depot",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "500 W Main St, Stamford, CT",
      distance: "6.9 km",
      distanceKm: 6.9,
      rating: 4.6,
      reviews: 876,
      hours: "Sat-Sun 8am-4pm (members); pickup by appointment weekdays",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Cash-and-carry wholesale for restaurants, caterers, and buying clubs. Lowest per-unit pricing on flour, eggs, and sugar in case and sack quantities.",
      products: [
        "High-gluten flour (50 lb sack) - $12.99",
        "All-purpose flour (50 lb sack) - $11.49",
        "Grade A large eggs (15 dozen case) - $28.50",
        "Granulated sugar (25 lb) - $14.99",
        "Light brown sugar (25 lb) - $16.49",
        "Powdered sugar (10 lb) - $8.99",
        "Liquid whole eggs (20 lb) - $34.99",
      ],
    },
    {
      id: "biz-gfs-store",
      name: "Gordon Food Service Store",
      sellerKind: "business",
      supplierType: "merchant-distributor",
      shopCategory: "food-groceries",
      address: "25 Harbor Park Dr, Stamford, CT",
      distance: "5.4 km",
      distanceKm: 5.4,
      rating: 4.5,
      reviews: 654,
      hours: "Mon-Sat 8am-6pm",
      avatar: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=120&h=120&fit=crop&q=80",
      bio: "Public wholesale store - no membership required. Restaurant-quality ingredients in bulk for teams, churches, and serious home bakers.",
      products: [
        "Supremo all-purpose flour (25 lb) - $10.49",
        "Supremo bread flour (25 lb) - $11.99",
        "Large eggs (30 ct tray) - $6.89",
        "Granulated sugar (25 lb) - $15.49",
        "Confectioners sugar (10 lb) - $9.29",
        "Honey granulated sugar blend (5 lb) - $7.99",
      ],
    },
    {
      id: "biz-smart-final",
      name: "Smart & Final",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "800 E Main St, Stamford, CT",
      distance: "4.1 km",
      distanceKm: 4.1,
      rating: 4.4,
      reviews: 743,
      hours: "Daily 7am-9pm",
      avatar: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=120&h=120&fit=crop&q=80",
      bio: "Warehouse-style grocer for households and small businesses. First Street brand bulk packs - fewer trips, lower per-unit cost.",
      products: [
        "First Street all-purpose flour (25 lb) - $9.99",
        "First Street large eggs (18 ct) - $4.59",
        "First Street granulated sugar (10 lb) - $7.49",
        "First Street bread flour (10 lb) - $7.99",
        "First Street powdered sugar (4 lb) - $4.49",
        "Sun Harvest organic eggs (12 ct) - $5.29",
      ],
    },
    {
      id: "biz-stew-leonards",
      name: "Stew Leonard's",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "99 Federal Rd, Norwalk, CT",
      distance: "8.6 km",
      distanceKm: 8.6,
      rating: 4.7,
      reviews: 5621,
      hours: "Daily 8am-9pm",
      avatar: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=120&h=120&fit=crop&q=80",
      bio: "Famous dairy store and grocer with farm-fresh eggs, in-store bakery, and family-size staples. Known for quality and experience.",
      products: [
        "Stew Leonard's all-purpose flour (5 lb) - $3.69",
        "Farm-fresh large eggs (12 ct) - $3.29",
        "Granulated sugar (4 lb) - $3.39",
        "Stew Leonard's bread flour (5 lb) - $4.19",
        "Organic brown eggs (12 ct) - $5.49",
        "Fresh butter (1 lb) - $4.99",
      ],
    },
    {
      id: "biz-king-kullen",
      name: "King Kullen",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "130 Main St, Port Chester, NY",
      distance: "7.5 km",
      distanceKm: 7.5,
      rating: 4.3,
      reviews: 1432,
      hours: "Daily 7am-10pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "America's first supermarket - neighborhood grocer with weekly sales on pantry staples. P&G brand and store-label value packs.",
      products: [
        "King Kullen all-purpose flour (5 lb) - $3.19",
        "King Kullen large eggs (12 ct) - $2.89",
        "King Kullen granulated sugar (4 lb) - $3.09",
        "King Kullen whole wheat flour (5 lb) - $3.79",
        "King Kullen extra-large eggs (12 ct) - $3.49",
        "King Kullen brown sugar (2 lb) - $2.19",
      ],
    },
    {
      id: "biz-price-rite",
      name: "Price Rite Marketplace",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "45 Lockwood Ave, Stamford, CT",
      distance: "5.9 km",
      distanceKm: 5.9,
      rating: 4.2,
      reviews: 892,
      hours: "Daily 8am-9pm",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Hard-discount supermarket with warehouse-style aisles and bag-your-own groceries. Among the lowest everyday retail prices in the area.",
      products: [
        "Price Rite all-purpose flour (5 lb) - $2.49",
        "Price Rite large eggs (12 ct) - $2.39",
        "Price Rite granulated sugar (4 lb) - $2.79",
        "Price Rite bread flour (5 lb) - $2.99",
        "Price Rite powdered sugar (2 lb) - $1.89",
        "Price Rite vegetable oil (48 oz) - $2.99",
      ],
    },
    {
      id: "biz-kroger-delivery",
      name: "Kroger Marketplace",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "300 Tresser Blvd, Stamford, CT",
      distance: "4.3 km",
      distanceKm: 4.3,
      rating: 4.4,
      reviews: 1678,
      hours: "Daily 6am-11pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Kroger Marketplace with Simple Truth organic line, pickup, and delivery. Competitive pricing on baking staples and dairy.",
      products: [
        "Kroger all-purpose flour (5 lb) - $3.29",
        "Kroger grade A eggs (12 ct) - $2.89",
        "Kroger granulated sugar (4 lb) - $3.19",
        "Simple Truth organic flour (5 lb) - $5.99",
        "Simple Truth cage-free eggs (12 ct) - $4.49",
        "Kroger light brown sugar (2 lb) - $2.29",
      ],
    },
    {
      id: "biz-sysco-cash-carry",
      name: "Sysco Cash & Carry",
      sellerKind: "business",
      supplierType: "merchant-distributor",
      shopCategory: "food-groceries",
      address: "15 Harbor Dr, Stamford, CT",
      distance: "6.1 km",
      distanceKm: 6.1,
      rating: 4.4,
      reviews: 521,
      hours: "Mon-Fri 7am-4pm, Sat 8am-12pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Foodservice distributor open to qualified buyers and co-ops. Case-lot flour, eggs, and sugar at commercial pricing - ideal for bulk orders.",
      products: [
        "Sysco classic flour (50 lb) - $11.89",
        "Sysco high-gluten flour (50 lb) - $13.49",
        "Liquid eggs (30 lb) - $42.99",
        "Granulated sugar (50 lb) - $24.99",
        "Egg whites (20 lb) - $38.50",
        "Brown sugar (25 lb) - $15.99",
      ],
    },
    {
      id: "biz-mg-walmart-riverside",
      name: "Walmart Supercenter",
      brand: "Walmart",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "19500 NW 27th Ave, Miami Gardens, FL",
      distance: "3.2 km",
      distanceKm: 3.2,
      rating: 4.3,
      reviews: 4821,
      hours: "Daily 6am-11pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Full-service supercenter with grocery, household, and pickup. Great Value staples and same-day grocery pickup.",
      products: [
        "Great Value all-purpose flour (5 lb) - $3.48",
        "Great Value bread flour (5 lb) - $3.98",
        "Large grade A eggs (12 ct) - $2.98",
        "Great Value granulated sugar (4 lb) - $3.24",
        "Great Value brown sugar (2 lb) - $2.14",
        "Great Value whole milk (1 gal) - $3.67",
        "Great Value butter (4 sticks) - $3.98",
      ],
    },
    {
      id: "biz-mg-walmart-norwalk",
      name: "Walmart Supercenter",
      brand: "Walmart",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "3300 W 20th Ave, Hialeah, FL",
      distance: "6.8 km",
      distanceKm: 6.8,
      rating: 4.2,
      reviews: 3104,
      hours: "Daily 6am-11pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Walmart Supercenter with grocery pickup and delivery. Great Value flour, eggs, and sugar in stock daily.",
      products: [
        "Great Value all-purpose flour (5 lb) - $3.48",
        "Great Value bread flour (5 lb) - $3.98",
        "Large grade A eggs (12 ct) - $2.98",
        "Great Value granulated sugar (4 lb) - $3.24",
        "Great Value brown sugar (2 lb) - $2.14",
      ],
    },
    {
      id: "biz-mg-walmart-greenwich",
      name: "Walmart Neighborhood Market",
      brand: "Walmart",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "6767 Miami Lakes Dr, Miami Lakes, FL",
      distance: "5.4 km",
      distanceKm: 5.4,
      rating: 4.4,
      reviews: 1876,
      hours: "Daily 6am-11pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Neighborhood Market format - quick grocery runs with Great Value staples and online pickup.",
      products: [
        "Great Value all-purpose flour (5 lb) - $3.48",
        "Large grade A eggs (12 ct) - $2.98",
        "Great Value granulated sugar (4 lb) - $3.24",
        "Great Value whole milk (1 gal) - $3.67",
      ],
    },
    {
      id: "biz-mg-costco-stamford",
      name: "Costco Wholesale",
      brand: "Costco",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "7795 NW 71st St, Miami, FL",
      distance: "4.8 km",
      distanceKm: 4.8,
      rating: 4.7,
      reviews: 3240,
      hours: "Mon-Fri 10am-8:30pm, Sat-Sun 9:30am-6pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Membership warehouse club - bulk pantry staples at warehouse pricing. Kirkland Signature flour, eggs, and sugar in club packs.",
      products: [
        "Kirkland Signature all-purpose flour (25 lb) - $8.99",
        "Kirkland Signature organic flour (10 lb) - $7.49",
        "Kirkland Signature large eggs (24 ct) - $4.79",
        "Kirkland Signature granulated sugar (10 lb) - $6.49",
        "Kirkland Signature brown sugar (4 lb) - $4.29",
        "Kirkland Signature pure maple syrup (33.8 oz) - $12.99",
        "Kirkland Signature olive oil (2 L) - $14.99",
      ],
    },
    {
      id: "biz-mg-costco-norwalk",
      name: "Costco Wholesale",
      brand: "Costco",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "13401 NW 20th St, Miami, FL",
      distance: "7.2 km",
      distanceKm: 7.2,
      rating: 4.6,
      reviews: 2187,
      hours: "Mon-Fri 10am-8:30pm, Sat-Sun 9:30am-6pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Second area Costco warehouse - same Kirkland bulk pricing on flour, eggs, and sugar.",
      products: [
        "Kirkland Signature all-purpose flour (25 lb) - $8.99",
        "Kirkland Signature large eggs (24 ct) - $4.79",
        "Kirkland Signature granulated sugar (10 lb) - $6.49",
        "Kirkland Signature organic flour (10 lb) - $7.49",
      ],
    },
    {
      id: "biz-mg-sams-club",
      name: "Sam's Club",
      brand: "Sam's Club",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "18701 NW 27th Ave, Miami Gardens, FL",
      distance: "5.6 km",
      distanceKm: 5.6,
      rating: 4.5,
      reviews: 1892,
      hours: "Mon-Sat 8am-9pm, Sun 10am-6pm",
      avatar: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=120&h=120&fit=crop&q=80",
      bio: "Membership warehouse with Scan & Go and business buying desk. Member's Mark bulk flour, eggs, and baking staples.",
      products: [
        "Member's Mark all-purpose flour (25 lb) - $9.28",
        "Member's Mark bread flour (10 lb) - $6.98",
        "Member's Mark large eggs (60 ct) - $11.48",
        "Member's Mark granulated sugar (10 lb) - $6.78",
        "Member's Mark powdered sugar (4 lb) - $4.98",
        "Member's Mark vanilla extract (32 oz) - $8.98",
      ],
    },
    {
      id: "biz-mg-target-riverside",
      name: "Target",
      brand: "Target",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "16851 NW 27th Ave, Miami Gardens, FL",
      distance: "2.1 km",
      distanceKm: 2.1,
      rating: 4.4,
      reviews: 2156,
      hours: "Daily 8am-10pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Neighborhood Target with expanded grocery - Good & Gather staples, Drive Up pickup, and same-day delivery.",
      products: [
        "Good & Gather all-purpose flour (5 lb) - $3.79",
        "Good & Gather cage-free eggs (12 ct) - $3.49",
        "Good & Gather granulated sugar (4 lb) - $3.49",
        "Good & Gather organic flour (5 lb) - $5.99",
        "Good & Gather brown sugar (2 lb) - $2.49",
        "Good & Gather whole milk (1 gal) - $3.99",
      ],
    },
    {
      id: "biz-mg-target-stamford",
      name: "Target",
      brand: "Target",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "7795 Biscayne Blvd, Miami, FL",
      distance: "4.5 km",
      distanceKm: 4.5,
      rating: 4.3,
      reviews: 1642,
      hours: "Daily 8am-10pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Target store with full grocery - Good & Gather baking staples and Drive Up pickup.",
      products: [
        "Good & Gather all-purpose flour (5 lb) - $3.79",
        "Good & Gather cage-free eggs (12 ct) - $3.49",
        "Good & Gather granulated sugar (4 lb) - $3.49",
        "Good & Gather brown sugar (2 lb) - $2.49",
      ],
    },
    {
      id: "biz-mg-aldi-greenwich",
      name: "ALDI",
      brand: "ALDI",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "11901 NW 7th Ave, Miami, FL",
      distance: "4.4 km",
      distanceKm: 4.4,
      rating: 4.6,
      reviews: 987,
      hours: "Daily 9am-8pm",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Discount grocer with private-label staples at everyday low prices. Bring a quarter for the cart - leave with savings.",
      products: [
        "Baker's Corner all-purpose flour (5 lb) - $2.19",
        "Goldhen large eggs (12 ct) - $2.49",
        "Baker's Corner granulated sugar (4 lb) - $2.89",
        "Baker's Corner powdered sugar (2 lb) - $1.99",
        "Friendly Farms whole milk (1 gal) - $3.29",
        "Countryside Creamery butter (4 sticks) - $3.49",
      ],
    },
    {
      id: "biz-mg-bjs-wholesale",
      name: "BJ's Wholesale Club",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "12901 Hialeah Rd, Hialeah, FL",
      distance: "6.3 km",
      distanceKm: 6.3,
      rating: 4.4,
      reviews: 1543,
      hours: "Mon-Sat 8am-10pm, Sun 9am-7pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Regional warehouse club with ExpressPay and business memberships. Wellsley Farms bulk baking staples for families and teams.",
      products: [
        "Wellsley Farms all-purpose flour (25 lb) - $9.49",
        "Wellsley Farms large eggs (18 ct) - $4.29",
        "Wellsley Farms granulated sugar (10 lb) - $6.99",
        "Wellsley Farms organic eggs (12 ct) - $5.49",
        "Wellsley Farms bread flour (10 lb) - $7.29",
        "Wellsley Farms confectioners sugar (4 lb) - $4.79",
      ],
    },
    {
      id: "biz-mg-shoprite-port-chester",
      name: "ShopRite",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "18335 NW 12th Ave, Miami Gardens, FL",
      distance: "7.8 km",
      distanceKm: 7.8,
      rating: 4.5,
      reviews: 2341,
      hours: "Daily 7am-11pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "Community supermarket with bakery, deli, and digital coupons. ShopRite brand staples and weekly loss-leader deals on eggs and flour.",
      products: [
        "ShopRite all-purpose flour (5 lb) - $3.29",
        "ShopRite large eggs (12 ct) - $2.79",
        "ShopRite granulated sugar (4 lb) - $3.19",
        "ShopRite bread flour (5 lb) - $3.69",
        "ShopRite organic eggs (12 ct) - $4.99",
        "ShopRite light brown sugar (2 lb) - $2.39",
      ],
    },
    {
      id: "biz-mg-stop-shop",
      name: "Stop & Shop",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "15450 NW 27th Ave, Miami Gardens, FL",
      distance: "2.8 km",
      distanceKm: 2.8,
      rating: 4.3,
      reviews: 1876,
      hours: "Daily 7am-10pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Full-line grocery with Peapod delivery and GO rewards. Own-brand flour, eggs, and sugar with weekly circular specials.",
      products: [
        "Stop & Shop all-purpose flour (5 lb) - $3.39",
        "Stop & Shop large eggs (12 ct) - $3.19",
        "Stop & Shop granulated sugar (4 lb) - $3.29",
        "Nature's Promise organic flour (5 lb) - $5.49",
        "Stop & Shop extra-large eggs (12 ct) - $3.69",
        "Stop & Shop powdered sugar (2 lb) - $2.29",
      ],
    },
    {
      id: "biz-mg-wegmans-harrison",
      name: "Wegmans",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "15050 NW 27th Ave, Miami Gardens, FL",
      distance: "9.4 km",
      distanceKm: 9.4,
      rating: 4.8,
      reviews: 4120,
      hours: "Daily 6am-12am",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Premium supermarket with in-store bakery, bulk foods aisle, and restaurant-quality ingredients. Wegmans brand and organic options.",
      products: [
        "Wegmans all-purpose flour (5 lb) - $3.99",
        "Wegmans large brown eggs (12 ct) - $3.89",
        "Wegmans granulated sugar (4 lb) - $3.59",
        "Wegmans organic all-purpose flour (5 lb) - $6.49",
        "Wegmans organic cage-free eggs (12 ct) - $5.29",
        "Wegmans confectioners sugar (2 lb) - $2.69",
      ],
    },
    {
      id: "biz-mg-trader-joes",
      name: "Trader Joe's",
      sellerKind: "business",
      supplierType: "specialty-retailer",
      shopCategory: "food-groceries",
      address: "8371 Biscayne Blvd, Miami, FL",
      distance: "5.1 km",
      distanceKm: 5.1,
      rating: 4.8,
      reviews: 2890,
      hours: "Daily 8am-9pm",
      avatar: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=120&h=120&fit=crop&q=80",
      bio: "Curated grocery with unique private-label products. All-in pricing - no sales, no coupons. Popular for organic eggs and baking staples.",
      products: [
        "Unbleached all-purpose flour (5 lb) - $3.49",
        "Cage-free large eggs (12 ct) - $3.99",
        "Organic cane sugar (2 lb) - $3.49",
        "Organic free-range eggs (12 ct) - $4.99",
        "Pumpkin bread mix - $2.99",
        "Everything but the Bagel seasoning - $1.99",
      ],
    },
    {
      id: "biz-mg-whole-foods",
      name: "Whole Foods Market",
      sellerKind: "business",
      supplierType: "specialty-retailer",
      shopCategory: "food-groceries",
      address: "7880 Bird Rd, Miami, FL",
      distance: "4.6 km",
      distanceKm: 4.6,
      rating: 4.5,
      reviews: 1987,
      hours: "Daily 8am-10pm",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Organic and natural foods supermarket. Amazon Prime member deals. 365 by Whole Foods value line on flour, eggs, and sugar.",
      products: [
        "365 all-purpose flour (5 lb) - $4.29",
        "365 large cage-free eggs (12 ct) - $4.49",
        "365 organic cane sugar (4 lb) - $5.99",
        "365 organic all-purpose flour (5 lb) - $5.49",
        "365 pasture-raised eggs (12 ct) - $5.99",
        "365 light brown sugar (2 lb) - $3.29",
      ],
    },
    {
      id: "biz-mg-restaurant-depot",
      name: "Restaurant Depot",
      sellerKind: "business",
      supplierType: "wholesaler",
      shopCategory: "food-groceries",
      address: "12921 NW 25th St, Miami, FL",
      distance: "6.9 km",
      distanceKm: 6.9,
      rating: 4.6,
      reviews: 876,
      hours: "Sat-Sun 8am-4pm (members); pickup by appointment weekdays",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Cash-and-carry wholesale for restaurants, caterers, and buying clubs. Lowest per-unit pricing on flour, eggs, and sugar in case and sack quantities.",
      products: [
        "High-gluten flour (50 lb sack) - $12.99",
        "All-purpose flour (50 lb sack) - $11.49",
        "Grade A large eggs (15 dozen case) - $28.50",
        "Granulated sugar (25 lb) - $14.99",
        "Light brown sugar (25 lb) - $16.49",
        "Powdered sugar (10 lb) - $8.99",
        "Liquid whole eggs (20 lb) - $34.99",
      ],
    },
    {
      id: "biz-mg-gfs-store",
      name: "Gordon Food Service Store",
      sellerKind: "business",
      supplierType: "merchant-distributor",
      shopCategory: "food-groceries",
      address: "11801 NW 41st St, Doral, FL",
      distance: "5.4 km",
      distanceKm: 5.4,
      rating: 4.5,
      reviews: 654,
      hours: "Mon-Sat 8am-6pm",
      avatar: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=120&h=120&fit=crop&q=80",
      bio: "Public wholesale store - no membership required. Restaurant-quality ingredients in bulk for teams, churches, and serious home bakers.",
      products: [
        "Supremo all-purpose flour (25 lb) - $10.49",
        "Supremo bread flour (25 lb) - $11.99",
        "Large eggs (30 ct tray) - $6.89",
        "Granulated sugar (25 lb) - $15.49",
        "Confectioners sugar (10 lb) - $9.29",
        "Honey granulated sugar blend (5 lb) - $7.99",
      ],
    },
    {
      id: "biz-mg-smart-final",
      name: "Smart & Final",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "450 NW 183rd St, Miami Gardens, FL",
      distance: "4.1 km",
      distanceKm: 4.1,
      rating: 4.4,
      reviews: 743,
      hours: "Daily 7am-9pm",
      avatar: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=120&h=120&fit=crop&q=80",
      bio: "Warehouse-style grocer for households and small businesses. First Street brand bulk packs - fewer trips, lower per-unit cost.",
      products: [
        "First Street all-purpose flour (25 lb) - $9.99",
        "First Street large eggs (18 ct) - $4.59",
        "First Street granulated sugar (10 lb) - $7.49",
        "First Street bread flour (10 lb) - $7.99",
        "First Street powdered sugar (4 lb) - $4.49",
        "Sun Harvest organic eggs (12 ct) - $5.29",
      ],
    },
    {
      id: "biz-mg-stew-leonards",
      name: "Stew Leonard's",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "12250 NW 27th Ave, Miami Gardens, FL",
      distance: "8.6 km",
      distanceKm: 8.6,
      rating: 4.7,
      reviews: 5621,
      hours: "Daily 8am-9pm",
      avatar: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=120&h=120&fit=crop&q=80",
      bio: "Famous dairy store and grocer with farm-fresh eggs, in-store bakery, and family-size staples. Known for quality and experience.",
      products: [
        "Stew Leonard's all-purpose flour (5 lb) - $3.69",
        "Farm-fresh large eggs (12 ct) - $3.29",
        "Granulated sugar (4 lb) - $3.39",
        "Stew Leonard's bread flour (5 lb) - $4.19",
        "Organic brown eggs (12 ct) - $5.49",
        "Fresh butter (1 lb) - $4.99",
      ],
    },
    {
      id: "biz-mg-king-kullen",
      name: "King Kullen",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "2050 NW 199th St, Miami Gardens, FL",
      distance: "7.5 km",
      distanceKm: 7.5,
      rating: 4.3,
      reviews: 1432,
      hours: "Daily 7am-10pm",
      avatar: "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=120&h=120&fit=crop&q=80",
      bio: "America's first supermarket - neighborhood grocer with weekly sales on pantry staples. P&G brand and store-label value packs.",
      products: [
        "King Kullen all-purpose flour (5 lb) - $3.19",
        "King Kullen large eggs (12 ct) - $2.89",
        "King Kullen granulated sugar (4 lb) - $3.09",
        "King Kullen whole wheat flour (5 lb) - $3.79",
        "King Kullen extra-large eggs (12 ct) - $3.49",
        "King Kullen brown sugar (2 lb) - $2.19",
      ],
    },
    {
      id: "biz-mg-price-rite",
      name: "Price Rite Marketplace",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "16700 NW 27th Ave, Miami Gardens, FL",
      distance: "5.9 km",
      distanceKm: 5.9,
      rating: 4.2,
      reviews: 892,
      hours: "Daily 8am-9pm",
      avatar: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=120&h=120&fit=crop&q=80",
      bio: "Hard-discount supermarket with warehouse-style aisles and bag-your-own groceries. Among the lowest everyday retail prices in the area.",
      products: [
        "Price Rite all-purpose flour (5 lb) - $2.49",
        "Price Rite large eggs (12 ct) - $2.39",
        "Price Rite granulated sugar (4 lb) - $2.79",
        "Price Rite bread flour (5 lb) - $2.99",
        "Price Rite powdered sugar (2 lb) - $1.89",
        "Price Rite vegetable oil (48 oz) - $2.99",
      ],
    },
    {
      id: "biz-mg-kroger-delivery",
      name: "Kroger Marketplace",
      sellerKind: "business",
      supplierType: "supermarket",
      shopCategory: "food-groceries",
      address: "2501 NW 183rd St, Miami Gardens, FL",
      distance: "4.3 km",
      distanceKm: 4.3,
      rating: 4.4,
      reviews: 1678,
      hours: "Daily 6am-11pm",
      avatar: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=120&h=120&fit=crop&q=80",
      bio: "Kroger Marketplace with Simple Truth organic line, pickup, and delivery. Competitive pricing on baking staples and dairy.",
      products: [
        "Kroger all-purpose flour (5 lb) - $3.29",
        "Kroger grade A eggs (12 ct) - $2.89",
        "Kroger granulated sugar (4 lb) - $3.19",
        "Simple Truth organic flour (5 lb) - $5.99",
        "Simple Truth cage-free eggs (12 ct) - $4.49",
        "Kroger light brown sugar (2 lb) - $2.29",
      ],
    },
    {
      id: "biz-mg-sysco-cash-carry",
      name: "Sysco Cash & Carry",
      sellerKind: "business",
      supplierType: "merchant-distributor",
      shopCategory: "food-groceries",
      address: "11900 NW 25th St, Miami, FL",
      distance: "6.1 km",
      distanceKm: 6.1,
      rating: 4.4,
      reviews: 521,
      hours: "Mon-Fri 7am-4pm, Sat 8am-12pm",
      avatar: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=120&h=120&fit=crop&q=80",
      bio: "Foodservice distributor open to qualified buyers and co-ops. Case-lot flour, eggs, and sugar at commercial pricing - ideal for bulk orders.",
      products: [
        "Sysco classic flour (50 lb) - $11.89",
        "Sysco high-gluten flour (50 lb) - $13.49",
        "Liquid eggs (30 lb) - $42.99",
        "Granulated sugar (50 lb) - $24.99",
        "Egg whites (20 lb) - $38.50",
        "Brown sugar (25 lb) - $15.99",
      ],
    },
  ];

  var BUSINESS_GEO = {
    "biz-harvest-co-op": { lat: 41.034, lng: -73.762, country: "United States" },
    "biz-grain-mill": { lat: 41.281, lng: -73.894, country: "United States" },
    "biz-kingston-wholesale": { lat: 40.712, lng: -74.006, country: "United States" },
    "biz-island-pride-market": { lat: 40.735, lng: -73.99, country: "United States" },
    "biz-carib-grain-distributors": { lat: 40.678, lng: -73.944, country: "United States" },
    "biz-farmers-market-collective": { lat: 41.05, lng: -73.78, country: "United States" },
    "biz-valley-mills-flour": { lat: 41.12, lng: -73.82, country: "United States" },
    "biz-community-depot": { lat: 41.02, lng: -73.75, country: "United States" },
    "biz-northside-foodservice": { lat: 40.69, lng: -74.04, country: "United States" },
    "biz-portside-trading": { lat: 40.645, lng: -74.075, country: "United States" },
    "biz-green-valley-supermarket": { lat: 40.748, lng: -73.985, country: "United States" },
    "biz-harbor-egg-co": { lat: 40.722, lng: -73.98, country: "United States" },
    "biz-sunrise-poultry-market": { lat: 40.718, lng: -74.0, country: "United States" },
    "biz-downtown-dairy-eggs": { lat: 40.738, lng: -73.992, country: "United States" },
    "biz-sweet-cane-sugar": { lat: 40.72, lng: -73.988, country: "United States" },
    "biz-bakery-pantry-supply": { lat: 40.705, lng: -73.97, country: "United States" },
    "biz-golden-harvest-rice": { lat: 40.73, lng: -73.955, country: "United States" },
    "biz-metro-bulk-merchant": { lat: 40.725, lng: -73.965, country: "United States" },
    "biz-riverside-bakery": { lat: 41.01, lng: -73.77, country: "United States" },
    "biz-morning-rise": { lat: 41.015, lng: -73.765, country: "United States" },
    "biz-sunny-acres": { lat: 41.045, lng: -73.8, country: "United States" },
    "biz-village-deli": { lat: 41.008, lng: -73.768, country: "United States" },
    "biz-artisan-patisserie": { lat: 41.012, lng: -73.772, country: "United States" },
    "biz-heartland-ag-equipment": {
      lat: 41.2565,
      lng: -95.9345,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-heartland-ag-equipment/120/120",
    },
    "biz-prairie-states-machinery": {
      lat: 46.8772,
      lng: -96.7898,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-prairie-states-machinery/120/120",
    },
    "biz-great-plains-implement": {
      lat: 33.5779,
      lng: -101.8552,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-great-plains-implement/120/120",
    },
    "biz-midwest-industrial-equipment": {
      lat: 39.8403,
      lng: -88.9548,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-midwest-industrial-equipment/120/120",
    },
    "biz-delta-row-crop-supply": {
      lat: 35.1495,
      lng: -90.049,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-delta-row-crop-supply/120/120",
    },
    "biz-california-ag-sprayer": {
      lat: 36.7378,
      lng: -119.7871,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-california-ag-sprayer/120/120",
    },
    "biz-iron-ridge-used-equipment": {
      lat: 44.0121,
      lng: -92.4802,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-iron-ridge-used-equipment/120/120",
    },
    "biz-sioux-falls-farm-field": {
      lat: 43.546,
      lng: -96.7313,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-sioux-falls-farm-field/120/120",
    },
    "biz-hoosier-machinery-group": {
      lat: 39.7684,
      lng: -86.1581,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-hoosier-machinery-group/120/120",
    },
    "biz-plains-equipment-auction": {
      lat: 39.0997,
      lng: -94.5786,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-plains-equipment-auction/120/120",
    },
    "biz-carolina-crop-machinery": {
      lat: 35.7796,
      lng: -78.6382,
      country: "United States",
      avatar: "https://picsum.photos/seed/biz-carolina-crop-machinery/120/120",
    },
    "biz-maria-honey": { lat: 41.038, lng: -73.785, country: "United States" },
    "biz-james-vintage": { lat: 41.022, lng: -73.758, country: "United States" },
    "biz-elena-ceramics": { lat: 41.014, lng: -73.771, country: "United States" },
    "biz-riverside-hardware": { lat: 41.028, lng: -73.792, country: "United States" },
    "biz-walmart-riverside": { lat: 41.053, lng: -73.539, country: "United States" },
    "biz-walmart-norwalk": { lat: 41.118, lng: -73.408, country: "United States" },
    "biz-walmart-greenwich": { lat: 41.032, lng: -73.582, country: "United States" },
    "biz-costco-stamford": { lat: 41.045, lng: -73.552, country: "United States" },
    "biz-costco-norwalk": { lat: 41.105, lng: -73.418, country: "United States" },
    "biz-sams-club": { lat: 41.038, lng: -73.528, country: "United States" },
    "biz-target-riverside": { lat: 41.037, lng: -73.6, country: "United States" },
    "biz-target-stamford": { lat: 41.05, lng: -73.545, country: "United States" },
    "biz-aldi-greenwich": { lat: 41.026, lng: -73.582, country: "United States" },
    "biz-bjs-wholesale": { lat: 41.058, lng: -73.545, country: "United States" },
    "biz-shoprite-port-chester": { lat: 41.002, lng: -73.666, country: "United States" },
    "biz-stop-shop": { lat: 41.034, lng: -73.578, country: "United States" },
    "biz-wegmans-harrison": { lat: 40.969, lng: -73.713, country: "United States" },
    "biz-trader-joes": { lat: 41.026, lng: -73.578, country: "United States" },
    "biz-whole-foods": { lat: 41.028, lng: -73.58, country: "United States" },
    "biz-restaurant-depot": { lat: 41.055, lng: -73.542, country: "United States" },
    "biz-gfs-store": { lat: 41.04, lng: -73.53, country: "United States" },
    "biz-smart-final": { lat: 41.052, lng: -73.538, country: "United States" },
    "biz-stew-leonards": { lat: 41.118, lng: -73.405, country: "United States" },
    "biz-king-kullen": { lat: 41.001, lng: -73.664, country: "United States" },
    "biz-price-rite": { lat: 41.048, lng: -73.535, country: "United States" },
    "biz-kroger-delivery": { lat: 41.05, lng: -73.54, country: "United States" },
    "biz-sysco-cash-carry": { lat: 41.042, lng: -73.525, country: "United States" },
    "biz-mg-walmart-riverside": { lat: 25.951, lng: -80.245, country: "United States" },
    "biz-mg-walmart-norwalk": { lat: 25.858, lng: -80.298, country: "United States" },
    "biz-mg-walmart-greenwich": { lat: 25.914, lng: -80.309, country: "United States" },
    "biz-mg-costco-stamford": { lat: 25.838, lng: -80.32, country: "United States" },
    "biz-mg-costco-norwalk": { lat: 25.795, lng: -80.328, country: "United States" },
    "biz-mg-sams-club": { lat: 25.945, lng: -80.248, country: "United States" },
    "biz-mg-target-riverside": { lat: 25.935, lng: -80.244, country: "United States" },
    "biz-mg-target-stamford": { lat: 25.845, lng: -80.185, country: "United States" },
    "biz-mg-aldi-greenwich": { lat: 25.882, lng: -80.21, country: "United States" },
    "biz-mg-bjs-wholesale": { lat: 25.87, lng: -80.325, country: "United States" },
    "biz-mg-shoprite-port-chester": { lat: 25.928, lng: -80.252, country: "United States" },
    "biz-mg-stop-shop": { lat: 25.938, lng: -80.246, country: "United States" },
    "biz-mg-wegmans-harrison": { lat: 25.932, lng: -80.247, country: "United States" },
    "biz-mg-trader-joes": { lat: 25.865, lng: -80.188, country: "United States" },
    "biz-mg-whole-foods": { lat: 25.732, lng: -80.328, country: "United States" },
    "biz-mg-restaurant-depot": { lat: 25.808, lng: -80.335, country: "United States" },
    "biz-mg-gfs-store": { lat: 25.82, lng: -80.355, country: "United States" },
    "biz-mg-smart-final": { lat: 25.941, lng: -80.249, country: "United States" },
    "biz-mg-stew-leonards": { lat: 25.948, lng: -80.244, country: "United States" },
    "biz-mg-king-kullen": { lat: 25.962, lng: -80.242, country: "United States" },
    "biz-mg-price-rite": { lat: 25.936, lng: -80.245, country: "United States" },
    "biz-mg-kroger-delivery": { lat: 25.94, lng: -80.248, country: "United States" },
    "biz-mg-sysco-cash-carry": { lat: 25.805, lng: -80.338, country: "United States" },
  };

  LOCAL_BUSINESSES.forEach(function (biz) {
    var geo = BUSINESS_GEO[biz.id];
    if (geo) {
      if (geo.lat != null) biz.lat = geo.lat;
      if (geo.lng != null) biz.lng = geo.lng;
      if (geo.country) biz.country = geo.country;
      if (geo.avatar) biz.avatar = geo.avatar;
    }
    if (!biz.country) biz.country = "United States";
    if (!biz.sellerKind) biz.sellerKind = inferSellerKind(biz);
    if (!biz.shopCategory) biz.shopCategory = inferBusinessShopCategory(biz);
    if (!biz.supplierType && biz.sellerKind === "individual") {
      biz.supplierType = "specialty-retailer";
    }
  });

  function inferSellerKind(biz) {
    if (biz.sellerKind) return biz.sellerKind;
    var localShopIds = [
      "biz-riverside-bakery",
      "biz-morning-rise",
      "biz-sunny-acres",
      "biz-village-deli",
      "biz-artisan-patisserie",
    ];
    if (localShopIds.indexOf(biz.id) !== -1) return "individual";
    if (!biz.supplierType && (biz.reviews || 0) < 350) return "individual";
    return "business";
  }

  function inferBusinessShopCategory(biz) {
    if (biz.shopCategory) return biz.shopCategory;
    var type = biz.supplierType || "";
    var equipmentTypes = [
      "ag-equipment-dealer",
      "industrial-equipment-dealer",
      "implement-dealer",
      "used-equipment-dealer",
    ];
    var hay = (
      (biz.products || []).join(" ") +
      " " +
      (biz.bio || "") +
      " " +
      biz.name
    ).toLowerCase();
    if (
      equipmentTypes.indexOf(type) !== -1 ||
      /\bsprayer\b|\bmachinery\b|\bequipment\b/.test(hay)
    ) {
      return /\bfarm\b|\bcrop\b|\bag\b/.test(hay) ? "farm-ag" : "industrial-equipment";
    }
    if (type === "farmers-market" || /\bproduce\b|\beggs\b|\bhoney\b|\bfarm stand\b/.test(hay)) {
      return "farm-ag";
    }
    if (
      type === "supermarket" ||
      type === "wholesaler" ||
      type === "merchant-distributor" ||
      /\bflour\b|\brice\b|\bbread\b|\bbakery\b|\bgrocery\b|\bfood\b/.test(hay)
    ) {
      return "food-groceries";
    }
    if (/\btool\b|\bgarden\b|\bhardware\b|\blumber\b/.test(hay)) {
      return "tools-garden";
    }
    if (/\bfurniture\b|\bkitchen\b|\bceramic\b|\bhome\b/.test(hay)) {
      return "home-living";
    }
    return "other-goods";
  }

  var BID_POOL = [
    { proId: "pro-maya", amount: 420, days: 7 },
    { proId: "pro-james", amount: 890, days: 14 },
    { proId: "pro-elena", amount: 350, days: 5 },
    { proId: "pro-david", amount: 275, days: 3 },
    { proId: "pro-sarah", amount: 650, days: 10 },
    { proId: "pro-marcus", amount: 480, days: 4 },
    { proId: "pro-rita", amount: 520, days: 6 },
    { proId: "pro-tyler", amount: 380, days: 8 },
    { proId: "pro-amina", amount: 310, days: 5 },
    { proId: "pro-chris", amount: 295, days: 4 },
    { proId: "pro-nina", amount: 360, days: 5 },
    { proId: "pro-claire", amount: 420, days: 6 },
    { proId: "pro-marcus-k", amount: 580, days: 8 },
    { proId: "pro-sofia", amount: 390, days: 5 },
    { proId: "pro-ethan", amount: 340, days: 4 },
    { proId: "pro-yuki", amount: 375, days: 5 },
    { proId: "pro-diane", amount: 495, days: 7 },
    { proId: "pro-luis", amount: 540, days: 7 },
    { proId: "pro-hannah", amount: 220, days: 3 },
    { proId: "pro-alex-ramirez", amount: 180, days: 3 },
    { proId: "pro-jordan-lee", amount: 195, days: 3 },
    { proId: "pro-sam-okafor", amount: 165, days: 2 },
    { proId: "pro-taylor-nguyen", amount: 170, days: 2 },
    { proId: "pro-miguel-santos", amount: 320, days: 5 },
    { proId: "pro-keisha-williams", amount: 285, days: 4 },
    { proId: "pro-oliver-grant", amount: 450, days: 7 },
    { proId: "pro-amara-osei", amount: 300, days: 5 },
    { proId: "pro-ryan-chen", amount: 335, days: 5 },
    { proId: "pro-lena-volkov", amount: 355, days: 6 },
  ];

  var state = {
    query: "",
    category: "all",
    sort: "recommended",
    mode: "browse",
    bidType: null,
    bidStep2Complete: false,
    taxiRequest: null,
    hireBoardId: null,
    whiteboardPriority: null,
    whiteboardTeamId: null,
    nominatedProIds: {},
    productItems: [],
    productSearch: [],
    shopQuery: "",
    shopSearchKind: null,
    mapAreaExpanded: null,
    shopCategory: "all",
    shopSort: "total-cost",
    shopSellerType: "all",
    rentalQuery: "",
    rentalCategory: "all",
    rentalSort: "recommended",
  };

  var lastAutoBidTitle = "";

  var els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function loadJobs() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveJobs(jobs) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
  }

  var MESSAGE_STORAGE_KEY = "starling_hire_messages_v2";

  function sendQuickMessage(proId, text) {
    var trimmed = String(text || "").trim();
    if (!proId || !trimmed) return false;
    try {
      var raw = localStorage.getItem(MESSAGE_STORAGE_KEY);
      var threads = raw ? JSON.parse(raw) : {};
      var messages = threads[proId] ? threads[proId].slice() : [];
      messages.push({
        id: "msg-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
        from: "user",
        text: trimmed,
        sentAt: new Date().toISOString(),
      });
      threads[proId] = messages;
      localStorage.setItem(MESSAGE_STORAGE_KEY, JSON.stringify(threads));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadBidDraft() {
    try {
      var raw = sessionStorage.getItem(DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveBidDraft(draft) {
    var prior = loadBidDraft();
    if (
      prior &&
      typeof prior.showLocationOnBid === "boolean" &&
      typeof draft.showLocationOnBid !== "boolean"
    ) {
      draft.showLocationOnBid = prior.showLocationOnBid;
    }
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }

  function clearBidDraft() {
    sessionStorage.removeItem(DRAFT_KEY);
  }

  function bidUrl(jobId) {
    var url = "hire-bid.html?id=" + encodeURIComponent(jobId);
    var teamId = null;
    var jobs = loadJobs();
    for (var i = 0; i < jobs.length; i++) {
      if (jobs[i].id === jobId) {
        if (jobs[i].teamId) teamId = jobs[i].teamId;
        break;
      }
    }
    if (!teamId) teamId = resolveTeamContext();
    if (teamId) url += "&team=" + encodeURIComponent(teamId);
    return appendWhiteboardContext(url);
  }

  function openBidsPageUrl() {
    var teamId = resolveTeamContext();
    var url = "hire-bid.html";
    if (teamId) url += "?team=" + encodeURIComponent(teamId);
    return appendWhiteboardContext(url);
  }

  function jobOffers(job) {
    if (!job) return [];
    if (job.offers && job.offers.length) return job.offers;
    if (job.bids && job.bids.length) return job.bids;
    return [];
  }

  function offerAnnouncementId(jobId, offerId) {
    return "a-bid-" + jobId + "-" + offerId;
  }

  function offererNameFromOffer(offer) {
    if (!offer) return "Someone";
    return offer.offererName || offer.proName || offer.businessName || "A professional";
  }

  function bidOfferAnnouncementText(job, offer) {
    var name = offererNameFromOffer(offer);
    var parts = [];
    if (typeof offer.amount === "number") parts.push("$" + offer.amount);
    if (typeof offer.days === "number") {
      parts.push(offer.days + " day" + (offer.days === 1 ? "" : "s"));
    }
    var meta = parts.join(" · ");
    return (
      "New offer on \"" +
      (job.title || "your bid") +
      "\" from " +
      name +
      (meta ? " - " + meta : "")
    );
  }

  function syncBidOffersToTeamAnnouncements(teamId) {
    if (!teamId || !window.StarlingUserTeams) return false;
    var team = window.StarlingUserTeams.getTeamById(teamId);
    if (!team) return false;

    if (!team.announcements) team.announcements = [];

    var existingIds = {};
    team.announcements.forEach(function (item) {
      if (item && item.id) existingIds[item.id] = true;
    });

    var jobs = normalizeJobTeamIds(loadJobs()).filter(function (job) {
      return job && job.teamId === teamId;
    });

    var changed = false;
    jobs.forEach(function (job) {
      jobOffers(job).forEach(function (offer) {
        if (!offer || !offer.id) return;
        var annId = offerAnnouncementId(job.id, offer.id);
        if (existingIds[annId]) return;
        team.announcements.unshift({
          id: annId,
          type: "bid-response",
          jobId: job.id,
          offerId: offer.id,
          text: bidOfferAnnouncementText(job, offer),
          href: bidUrl(job.id),
          createdAt: offer.submittedAt || job.postedAt || new Date().toISOString(),
        });
        existingIds[annId] = true;
        changed = true;
      });
    });

    if (changed) {
      window.StarlingUserTeams.upsertTeam(team);
    }
    return changed;
  }

  function syncAcceptedOfferToHireBoard(job, offer) {
    if (!job || !offer || !job.hireBoardId) return false;

    var hireBoardId = job.hireBoardId;
    var isGoods =
      job.bidType === "good" || isGoodsBid(job) || !!(offer.businessId && !offer.proId);

    if (isGoods) {
      if (!window.StarlingHireSources || !offer.businessId) return false;
      var biz = businessById(offer.businessId);
      if (!biz) return false;

      var productRaw =
        (offer.productDetails && offer.productDetails.title) || job.title || "Product";
      var snapshot = window.StarlingHireSources.sourceSnapshot(biz, productRaw, {
        productDisplayName: productDisplayName,
        productDisplayPrice: function () {
          return typeof offer.amount === "number"
            ? offer.amount.toFixed(2)
            : productDisplayPrice(productRaw);
        },
      });
      return window.StarlingHireSources.queueSource(hireBoardId, snapshot);
    }

    if (!window.StarlingHireNominations) return false;

    var pro = offer.proId ? proById(offer.proId) : null;
    if (!pro && offer.offererName) pro = proByName(offer.offererName);
    if (!pro) return false;

    return window.StarlingHireNominations.queueNomination(hireBoardId, pro);
  }

  function openBidsSummary() {
    var jobs = jobsForTeam();
    var offerCount = 0;
    var pendingOfferCount = 0;
    jobs.forEach(function (job) {
      var offers = jobOffers(job);
      offerCount += offers.length;
      offers.forEach(function (offer) {
        if ((offer.status || "pending") === "pending") pendingOfferCount++;
      });
    });
    return {
      jobCount: jobs.length,
      offerCount: offerCount,
      pendingOfferCount: pendingOfferCount,
    };
  }

  function renderOpenBidsLink() {
    if (!els.openBidsLink) return;
    els.openBidsLink.href = openBidsPageUrl();
    var summary = openBidsSummary();
    var badge = els.openBidsBadge;
    if (!summary.jobCount) {
      els.openBidsLink.setAttribute("aria-label", "Open bids - no bids posted yet");
      if (badge) {
        badge.hidden = true;
        badge.textContent = "";
      }
      return;
    }

    var badgeText;
    if (summary.pendingOfferCount > 0) {
      badgeText =
        summary.pendingOfferCount +
        " new offer" +
        (summary.pendingOfferCount === 1 ? "" : "s");
    } else if (summary.offerCount > 0) {
      badgeText =
        summary.offerCount + " offer" + (summary.offerCount === 1 ? "" : "s");
    } else {
      badgeText =
        summary.jobCount + " open bid" + (summary.jobCount === 1 ? "" : "s");
    }

    if (badge) {
      badge.hidden = false;
      badge.textContent = badgeText;
    }
    els.openBidsLink.setAttribute(
      "aria-label",
      "Open bids - " +
        summary.jobCount +
        " posted, " +
        summary.offerCount +
        " offers received"
    );
  }

  function proById(id) {
    for (var i = 0; i < PROFESSIONALS.length; i++) {
      if (PROFESSIONALS[i].id === id) return PROFESSIONALS[i];
    }
    return null;
  }

  function proByName(name) {
    var target = String(name || "").trim().toLowerCase();
    if (!target) return null;
    for (var i = 0; i < PROFESSIONALS.length; i++) {
      if (PROFESSIONALS[i].name.toLowerCase() === target) return PROFESSIONALS[i];
    }
    return null;
  }

  function proCompletedDeals(pro) {
    if (!pro) return 0;
    if (typeof pro.completedDeals === "number") return pro.completedDeals;
    return Math.max(0, Math.round((pro.reviews || 0) * 0.72));
  }

  function whiteboardBackUrlFromQuery(search) {
    var params = new URLSearchParams(search || location.search);
    var priority = params.get("priority") || state.whiteboardPriority;
    if (!priority) return null;
    var url = "priority-whiteboard.html?priority=" + encodeURIComponent(priority);
    var teamId = params.get("team") || state.whiteboardTeamId;
    if (!teamId) {
      var idParam = params.get("id");
      if (idParam && idParam.indexOf("job-") !== 0) teamId = idParam;
    }
    if (teamId) url += "&id=" + encodeURIComponent(teamId);
    return url;
  }

  function queryContext() {
    var params = new URLSearchParams(location.search);
    return {
      board: state.hireBoardId || params.get("board"),
      priority: state.whiteboardPriority || params.get("priority"),
      teamId: resolveTeamContext(),
    };
  }

  function readBoardTeamMap() {
    try {
      var raw = localStorage.getItem(BOARD_TEAM_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function rememberHireBoardTeam(hireBoardId, teamId) {
    if (!hireBoardId || !teamId) return;
    try {
      var map = readBoardTeamMap();
      map[hireBoardId] = teamId;
      localStorage.setItem(BOARD_TEAM_KEY, JSON.stringify(map));
    } catch (e) {
      /* ignore */
    }
  }

  function readActiveTeamId() {
    if (window.StarlingUserTeams && window.StarlingUserTeams.getActiveTeam) {
      var active = window.StarlingUserTeams.getActiveTeam();
      if (active && active.id) return active.id;
    }
    if (window.StarlingUserTeams) return null;
    try {
      var raw = localStorage.getItem("starling-active-team");
      if (!raw) return null;
      var team = JSON.parse(raw);
      return team && team.id ? team.id : null;
    } catch (e) {
      return null;
    }
  }

  function collectTeamHireBoardIds(team) {
    var boards = {};
    if (!team) return boards;
    (team.priorities || []).forEach(function (priority) {
      var wb = priority && priority.whiteboard;
      if (!wb || !wb.hires) return;
      wb.hires.forEach(function (hire) {
        if (hire && hire.id) boards[hire.id] = true;
      });
    });
    return boards;
  }

  function teamIdForHireBoard(hireBoardId) {
    if (!hireBoardId) return null;
    var map = readBoardTeamMap();
    if (map[hireBoardId]) return map[hireBoardId];
    if (!window.StarlingUserTeams || !window.StarlingUserTeams.getTeams) {
      return null;
    }
    var teams = window.StarlingUserTeams.getTeams();
    for (var i = 0; i < teams.length; i++) {
      var team = teams[i];
      if (!team || !team.id) continue;
      if (collectTeamHireBoardIds(team)[hireBoardId]) return team.id;
    }
    return null;
  }

  function jobBelongsToTeam(job, teamId) {
    if (!job) return false;
    if (!teamId) return !job.teamId && !job.hireBoardId;
    if (job.teamId === teamId) return true;
    if (!job.hireBoardId) return false;
    return teamIdForHireBoard(job.hireBoardId) === teamId;
  }

  function applyHirePageContext() {
    var params = new URLSearchParams(location.search);
    if (params.get("board")) state.hireBoardId = params.get("board");
    if (params.get("priority")) state.whiteboardPriority = params.get("priority");
    var page = (location.pathname || "").replace(/\\/g, "/").split("/").pop() || "";
    if (page === "hire-bid.html") {
      if (params.get("team")) state.whiteboardTeamId = params.get("team");
    } else {
      var idParam = params.get("id");
      if (idParam) state.whiteboardTeamId = idParam;
    }
  }

  function resolveTeamContext() {
    var params = new URLSearchParams(location.search);
    var page = (location.pathname || "").replace(/\\/g, "/").split("/").pop() || "";

    var teamId = state.whiteboardTeamId || null;
    if (page === "hire-bid.html") {
      teamId = teamId || params.get("team");
    } else {
      teamId = teamId || params.get("id");
    }

    if (!teamId) teamId = readActiveTeamId();
    return teamId || null;
  }

  function normalizeJobTeamIds(jobs) {
    var changed = false;
    var normalized = (jobs || []).map(function (job) {
      if (!job || job.teamId || !job.hireBoardId) return job;
      var inferred = teamIdForHireBoard(job.hireBoardId);
      if (!inferred) return job;
      changed = true;
      return Object.assign({}, job, { teamId: inferred });
    });
    if (changed) saveJobs(normalized);
    return normalized;
  }

  function jobsForTeam(teamId) {
    teamId = teamId || resolveTeamContext();
    var jobs = normalizeJobTeamIds(loadJobs());
    return jobs.filter(function (job) {
      return jobBelongsToTeam(job, teamId);
    });
  }

  function appendWhiteboardContext(url) {
    var ctx = queryContext();
    if (!ctx.priority && !ctx.teamId) return url;

    var hash = "";
    var hashIndex = url.indexOf("#");
    if (hashIndex >= 0) {
      hash = url.slice(hashIndex);
      url = url.slice(0, hashIndex);
    }

    var joiner = url.indexOf("?") >= 0 ? "&" : "?";
    if (ctx.priority) {
      url += joiner + "priority=" + encodeURIComponent(ctx.priority);
      joiner = "&";
    }
    if (ctx.teamId) {
      if (url.indexOf("hire-bid.html") >= 0 && url.indexOf("team=") < 0) {
        url += joiner + "team=" + encodeURIComponent(ctx.teamId);
      } else if (url.indexOf("team=") < 0 && url.indexOf("id=") < 0) {
        url += joiner + "id=" + encodeURIComponent(ctx.teamId);
      }
    }
    return url + hash;
  }

  function stampJobTeamContext(job) {
    if (!job) return job;
    var params = new URLSearchParams(location.search);
    var teamId = resolveTeamContext() || readActiveTeamId();
    if (!teamId && job.hireBoardId) teamId = teamIdForHireBoard(job.hireBoardId);
    if (teamId) job.teamId = teamId;
    var board = state.hireBoardId || params.get("board");
    var priority = state.whiteboardPriority || params.get("priority");
    if (board) job.hireBoardId = board;
    if (priority) job.priorityId = priority;
    if (job.hireBoardId && job.teamId) rememberHireBoardTeam(job.hireBoardId, job.teamId);
    return job;
  }

  function repairJobTeamContext(job) {
    if (!job || job.teamId) return job;
    var teamId = resolveTeamContext();
    if (!teamId) return job;

    var updated = stampJobTeamContext(Object.assign({}, job));
    var jobs = loadJobs();
    var changed = false;
    for (var i = 0; i < jobs.length; i++) {
      if (jobs[i].id === updated.id) {
        jobs[i] = updated;
        changed = true;
        break;
      }
    }
    if (changed) saveJobs(jobs);
    return updated;
  }

  function repairRecentOrphanJobsForTeam(teamId) {
    if (!teamId) return false;
    var cutoff = Date.now() - 48 * 60 * 60 * 1000;
    var jobs = loadJobs();
    var changed = false;
    jobs.forEach(function (job, i) {
      if (!job || job.teamId) return;
      if (job.hireBoardId && jobBelongsToTeam(job, teamId)) {
        jobs[i] = stampJobTeamContext(Object.assign({}, job));
        changed = true;
        return;
      }
      var posted = new Date(job.postedAt || 0).getTime();
      if (isNaN(posted) || posted < cutoff) return;
      jobs[i] = stampJobTeamContext(Object.assign({}, job));
      changed = true;
    });
    if (changed) saveJobs(jobs);
    return changed;
  }

  function proMessageUrl(proId, boardId) {
    var ctx = queryContext();
    var url = "hire-message.html?pro=" + encodeURIComponent(proId);
    var board = boardId || ctx.board;
    if (board) url += "&board=" + encodeURIComponent(board);
    return appendWhiteboardContext(url);
  }

  function businessProfileUrl(bizId, boardId) {
    var ctx = queryContext();
    var url = "hire-business.html?biz=" + encodeURIComponent(bizId);
    var board = boardId || ctx.board;
    if (board) url += "&board=" + encodeURIComponent(board);
    return appendWhiteboardContext(url);
  }

  function proProfileUrl(proId, boardId) {
    var ctx = queryContext();
    var url = "hire-profile.html?pro=" + encodeURIComponent(proId);
    var board = boardId || ctx.board;
    if (board) url += "&board=" + encodeURIComponent(board);
    return appendWhiteboardContext(url);
  }

  function updateHireSignInReturnUrl() {
    var params = new URLSearchParams(location.search);
    if (!params.get("priority") && !params.get("board")) return;
    var signIn = document.querySelector(".top-bar-link--sign-in");
    if (!signIn) return;
    var href = signIn.getAttribute("href") || "";
    if (href.indexOf("auth.html") !== 0) return;

    var authParams = new URLSearchParams();
    authParams.set("return", "hire.html");
    ["priority", "id", "board", "q"].forEach(function (key) {
      var value = params.get(key);
      if (value) authParams.set(key, value);
    });
    signIn.href = "auth.html?" + authParams.toString();
  }

  function categoryLabel(id) {
    if (GOODS_CATEGORY_LEGACY_LABELS[id]) return GOODS_CATEGORY_LEGACY_LABELS[id];
    var lists = [CATEGORIES, GOODS_CATEGORIES];
    for (var l = 0; l < lists.length; l++) {
      for (var i = 0; i < lists[l].length; i++) {
        if (lists[l][i].id === id) return lists[l][i].label;
      }
    }
    return id;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function proAvatarFallback(proId) {
    return "https://i.pravatar.cc/120?u=" + encodeURIComponent(proId || "starling");
  }

  function businessAvatarFallback(bizId) {
    return (
      "https://picsum.photos/seed/" +
      encodeURIComponent(String(bizId || "biz") + "-avatar") +
      "/120/120"
    );
  }

  function businessAvatarImgHtml(biz, extraClass, size) {
    var px = size || 52;
    var className = "hire-pro-avatar" + (extraClass ? " " + extraClass : "");
    var src = (biz && biz.avatar) || businessAvatarFallback(biz && biz.id);
    var alt = biz && biz.name ? escapeHtml(biz.name) : "";
    var fallback = businessAvatarFallback((biz && biz.id) || "biz-fallback");
    return (
      '<img class="' +
      className +
      '" src="' +
      escapeHtml(src) +
      '" alt="' +
      alt +
      '" width="' +
      px +
      '" height="' +
      px +
      '" loading="lazy" decoding="async" referrerpolicy="no-referrer" ' +
      'onerror="this.onerror=null;this.src=\'' +
      fallback +
      '\';" />'
    );
  }

  function proAvatarImgHtml(pro, extraClass, size) {
    var px = size || 52;
    var className = "hire-pro-avatar" + (extraClass ? " " + extraClass : "");
    if (isOrganization(pro)) {
      return (
        '<span class="' +
        className +
        ' hire-pro-avatar--org" style="width:' +
        px +
        "px;height:" +
        px +
        'px" aria-hidden="true">' +
        escapeHtml(pro.mark || pro.name.charAt(0)) +
        "</span>"
      );
    }
    var fallback = proAvatarFallback(pro.id);
    return (
      '<img class="' +
      className +
      '" src="' +
      escapeHtml(pro.avatar) +
      '" alt="" width="' +
      px +
      '" height="' +
      px +
      '" loading="lazy" decoding="async" referrerpolicy="no-referrer" ' +
      'onerror="this.onerror=null;this.src=\'' +
      fallback +
      '\';" />'
    );
  }

  function matchesQuery(pro, q) {
    if (!q) return true;
    var serviceText = (pro.services || [])
      .map(function (service) {
        return service.name + " " + service.detail;
      })
      .join(" ");
    var hay = (
      pro.name +
      " " +
      pro.title +
      " " +
      (pro.bio || "") +
      " " +
      pro.skills.join(" ") +
      " " +
      serviceText +
      " " +
      (pro.network || "") +
      " " +
      categoryLabel(pro.category)
    ).toLowerCase();
    var terms = q.split(/\s+/).filter(Boolean);
    for (var i = 0; i < terms.length; i++) {
      if (hay.indexOf(terms[i]) === -1) return false;
    }
    return true;
  }

  function sortPros(list) {
    var sorted = list.slice();
    function favoriteCmp(a, b) {
      if (window.StarlingHireFavorites) {
        return window.StarlingHireFavorites.compareFavorites(a, b, function (pro) {
          return pro.id;
        });
      }
      return 0;
    }
    switch (state.sort) {
      case "rating":
        sorted.sort(function (a, b) {
          var fav = favoriteCmp(a, b);
          if (fav) return fav;
          return (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0);
        });
        break;
      case "rate-low":
        sorted.sort(function (a, b) {
          var fav = favoriteCmp(a, b);
          if (fav) return fav;
          return (a.rate || 0) - (b.rate || 0);
        });
        break;
      case "rate-high":
        sorted.sort(function (a, b) {
          var fav = favoriteCmp(a, b);
          if (fav) return fav;
          return (b.rate || 0) - (a.rate || 0);
        });
        break;
      default:
        sorted.sort(function (a, b) {
          var fav = favoriteCmp(a, b);
          if (fav) return fav;
          return (b.rating || 0) * (b.reviews || 0) - (a.rating || 0) * (a.reviews || 0);
        });
    }
    return sorted;
  }

  function filteredPros() {
    var q = state.query.trim().toLowerCase();
    var list = sortPros(
      PROFESSIONALS.filter(function (pro) {
        if (state.category !== "all" && pro.category !== state.category) return false;
        return matchesQuery(pro, q);
      })
    );

    return list;
  }

  function getNominatedPros() {
    if (!state.hireBoardId) return [];
    var pros = [];
    Object.keys(state.nominatedProIds).forEach(function (proId) {
      if (!state.nominatedProIds[proId]) return;
      var pro = proById(proId);
      if (pro) pros.push(pro);
    });
    return sortPros(pros);
  }

  function splitProsByNomination(list) {
    if (!state.hireBoardId) {
      return { nominated: [], rest: list };
    }
    var nominated = getNominatedPros();
    var nominatedIds = {};
    nominated.forEach(function (pro) {
      nominatedIds[pro.id] = true;
    });
    var rest = list.filter(function (pro) {
      return !nominatedIds[pro.id];
    });
    return { nominated: nominated, rest: rest };
  }

  function refreshNominatedState() {
    state.nominatedProIds = {};
    if (!state.hireBoardId || !window.StarlingHireNominations) return;
    window.StarlingHireNominations.getNominatedProIds(state.hireBoardId).forEach(function (proId) {
      state.nominatedProIds[proId] = true;
    });
  }

  function isProNominated(proId) {
    return !!state.nominatedProIds[proId];
  }

  function nominatePro(proId) {
    if (!state.hireBoardId || !window.StarlingHireNominations) return false;
    var pro = proById(proId);
    if (!pro) return false;
    if (isProNominated(proId)) return false;
    if (!window.StarlingHireNominations.queueNomination(state.hireBoardId, pro)) return false;
    state.nominatedProIds[proId] = true;
    return true;
  }

  function nominateButtonHtml(proId, extraClass) {
    if (!state.hireBoardId) return "";
    var nominated = isProNominated(proId);
    return (
      '<button type="button" class="hire-nominate-btn' +
      (extraClass ? " " + extraClass : "") +
      '" data-pro-id="' +
      escapeHtml(proId) +
      '"' +
      (nominated ? " disabled aria-disabled=\"true\"" : "") +
      ">" +
      (nominated ? "On board" : "Nominate") +
      "</button>"
    );
  }

  function updateNominateBanner() {
    var banner = $("hireNominateBanner");
    if (!state.hireBoardId) {
      document.body.classList.remove("hire-page--nominating");
      if (banner) banner.hidden = true;
      return;
    }
    document.body.classList.add("hire-page--nominating");
    if (!banner) return;
    var role = state.query.trim() || "this role";
    banner.textContent =
      "Nominate professionals for " +
      role +
      ". Nominated candidates appear in the On hiring board section above the full list.";
    banner.hidden = false;
  }

  function notesIconHtml(pro) {
    if (!state.hireBoardId || !window.StarlingHireNotes) return "";
    if (!isProNominated(pro.id)) return "";
    return window.StarlingHireNotes.notesIconButtonHtml(pro.id, pro.name, state.hireBoardId);
  }

  function folderIconHtml(pro) {
    if (!state.hireBoardId || !window.StarlingHireProFiles) return "";
    if (!isProNominated(pro.id)) return "";
    return window.StarlingHireProFiles.folderIconLinkHtml(pro.id, pro.name, state.hireBoardId);
  }

  function favoriteButtonHtml(proId) {
    if (window.StarlingHireFavorites) {
      return window.StarlingHireFavorites.favoriteButtonHtml(proId);
    }
    return "";
  }

  function isOrganization(pro) {
    return !!(pro && pro.kind === "organization");
  }

  function availabilityLabel(list) {
    var companies = 0;
    list.forEach(function (pro) {
      if (isOrganization(pro)) companies += 1;
    });
    var people = list.length - companies;
    var parts = [];
    if (companies) {
      parts.push(companies + (companies === 1 ? " company" : " companies"));
    }
    if (people) {
      parts.push(people + (people === 1 ? " professional" : " professionals"));
    }
    return parts.join(" · ") + " available";
  }

  function orgServicesHtml(pro) {
    return (pro.services || [])
      .map(function (service) {
        return (
          "<li><a href=\"" +
          escapeHtml(service.href) +
          "\" target=\"_blank\" rel=\"noopener noreferrer\">" +
          escapeHtml(service.name) +
          "</a><p>" +
          escapeHtml(service.detail) +
          "</p></li>"
        );
      })
      .join("");
  }

  function proCardHtml(pro) {
    var skills = pro.skills
      .map(function (s) {
        return '<li class="hire-pro-skill">' + escapeHtml(s) + "</li>";
      })
      .join("");

    var onBoard = state.hireBoardId && isProNominated(pro.id);
    return (
      '<li class="hire-pro-card' +
      (onBoard ? " is-on-hiring-board" : "") +
      '" data-pro-id="' +
      escapeHtml(pro.id) +
      '" data-category="' +
      escapeHtml(pro.category || "") +
      '">' +
      (onBoard ? '<span class="hire-pro-board-badge">On hiring board</span>' : "") +
      '<div class="hire-pro-head">' +
      nominateButtonHtml(pro.id) +
      proAvatarImgHtml(pro) +
      '<div class="hire-pro-meta">' +
      '<div class="hire-pro-name-row">' +
      (onBoard
        ? '<a class="hire-pro-name hire-pro-name-link" href="' +
          escapeHtml(proProfileUrl(pro.id)) +
          '">' +
          escapeHtml(pro.name) +
          "</a>"
        : "<h3 class=\"hire-pro-name\">" + escapeHtml(pro.name) + "</h3>") +
      favoriteButtonHtml(pro.id) +
      notesIconHtml(pro) +
      folderIconHtml(pro) +
      "</div>" +
      '<p class="hire-pro-title">' +
      escapeHtml(pro.title) +
      "</p>" +
      (isOrganization(pro)
        ? '<p class="hire-pro-org">Company · ' + escapeHtml(pro.network || "Kaspa") + "</p>"
        : '<div class="hire-pro-rating" aria-label="Rating ' +
          pro.rating +
          ' out of 5">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>' +
          pro.rating.toFixed(1) +
          " (" +
          pro.reviews +
          ")" +
          "</div>") +
      "</div></div>" +
      '<ul class="hire-pro-skills">' +
      skills +
      "</ul>" +
      '<div class="hire-pro-foot">' +
      (isOrganization(pro)
        ? '<div class="hire-pro-rate"><strong>Open on their site</strong></div>'
        : '<div class="hire-pro-rate"><strong>$' + pro.rate + "/hr</strong> starting at</div>") +
      '<div class="hire-pro-actions">' +
      '<button type="button" class="btn btn-ghost hire-view-btn" data-pro-id="' +
      escapeHtml(pro.id) +
      '">Profile</button>' +
      (isOrganization(pro) && pro.services && pro.services[0]
        ? '<a class="btn btn-primary" href="' +
          escapeHtml(pro.services[0].href) +
          '" target="_blank" rel="noopener noreferrer">Open service</a>'
        : '<button type="button" class="btn btn-primary hire-contact-btn" data-pro-id="' +
          escapeHtml(pro.id) +
          '">Contact</button>') +
      "</div></div></li>"
    );
  }

  function populateProfessionTypeSelect() {
    var select = els.professionTypeSelect;
    if (!select) return;
    var list = CATEGORIES.filter(function (c) {
      return c.id !== "all";
    });
    select.innerHTML =
      '<option value="">Select profession type (optional)...</option>' +
      list
        .map(function (c) {
          return (
            '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.label) + "</option>"
          );
        })
        .join("");
    var draft = loadBidDraft();
    if (draft && draft.bidType === "service" && draft.category) {
      var hasDraft = list.some(function (c) {
        return c.id === draft.category;
      });
      if (hasDraft) select.value = draft.category;
    }
  }

  function populateCategorySelect(context) {
    var select = els.jobCategory;
    if (!select) return;
    var list;
    if (context === "good") {
      list = GOODS_CATEGORIES;
    } else if (context === "post-service") {
      list = CATEGORIES.filter(function (c) {
        return c.id !== "all";
      });
    } else {
      list = CATEGORIES;
    }
    select.innerHTML = list
      .map(function (c) {
        return (
          '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.label) + "</option>"
        );
      })
      .join("");
    if (context === "browse") {
      var keep = list.some(function (c) {
        return c.id === state.category;
      });
      if (keep) select.value = state.category;
      else {
        select.value = "all";
        state.category = "all";
      }
      renderServiceCategories();
      return;
    }
    var previous = select.value || state.category;
    var hasPrevious = list.some(function (c) {
      return c.id === previous;
    });
    if (hasPrevious) {
      select.value = previous;
      state.category = previous;
    } else if (list.length) {
      select.value = list[0].id;
      state.category = list[0].id;
    }
  }

  var categorySelectContext = "";

  function updateCategorySelectForMode() {
    var context = "browse";
    if (state.mode === "post" && state.bidType === "good") context = "good";
    else if (state.mode === "post" && state.bidType) context = "post-service";
    if (context === categorySelectContext) {
      if (els.categoryLabel && context === "browse") els.categoryLabel.textContent = "Category";
      return;
    }
    categorySelectContext = context;
    populateCategorySelect(context);
    if (els.categoryLabel) {
      var isGood = state.mode === "post" && state.bidType === "good";
      els.categoryLabel.textContent = isGood ? "Product category" : "Category";
    }
  }

  function selectedBidCategory() {
    if (state.mode === "post" && state.bidType === "service" && els.professionTypeSelect) {
      return String(els.professionTypeSelect.value || "").trim();
    }
    if (!els.jobCategory) return state.category === "all" ? "" : state.category;
    var value = String(els.jobCategory.value || "").trim();
    return value === "all" ? "" : value;
  }

  function searchAreaKey() {
    var api = window.StarlingBusinessMap;
    if (!api || !api.getSearchArea) return "default";
    var area = api.getSearchArea() || {};
    var home = area.home || (api.getHome ? api.getHome() : null);
    return [
      area.mode || "",
      area.radiusKm != null ? area.radiusKm : "",
      area.country || "",
      area.countries ? area.countries.join(",") : "",
      home && home.lat != null ? Number(home.lat).toFixed(3) : "",
      home && home.lng != null ? Number(home.lng).toFixed(3) : "",
    ].join("|");
  }

  function tryFilterProCards() {
    if (state.hireBoardId || state.query.trim()) return false;
    if (!els.grid || els.grid.getAttribute("data-catalog") !== "pros") return false;
    if (els.grid.getAttribute("data-catalog-sort") !== state.sort) return false;
    var cards = els.grid.querySelectorAll(".hire-pro-card");
    if (!cards.length) return false;
    var visible = 0;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var show = state.category === "all" || card.getAttribute("data-category") === state.category;
      if (card.hidden !== !show) card.hidden = !show;
      if (show) visible += 1;
    }
    if (!visible) {
      els.summary.textContent = "";
      els.empty.hidden = false;
      els.empty.textContent = "No professionals match your search. Try another keyword or category.";
    } else {
      els.empty.hidden = true;
      els.summary.textContent = availabilityLabel(filteredPros());
    }
    if (els.allSection) els.allSection.hidden = !visible;
    if (state.mode === "browse") syncMap();
    return true;
  }

  function renderPros() {
    if (state.hireBoardId) refreshNominatedState();
    if (tryFilterProCards()) return;
    var list = filteredPros();
    var split = splitProsByNomination(list);
    var onBoardCount = split.nominated.length;
    var workerCount = split.rest.length;
    var visibleCount = onBoardCount + workerCount;

    if (visibleCount === 0) {
      els.summary.textContent = "";
    } else if (state.hireBoardId && onBoardCount > 0) {
      els.summary.textContent =
        onBoardCount +
        " on hiring board · " +
        workerCount +
        " other professional" +
        (workerCount === 1 ? "" : "s") +
        " shown";
    } else {
      els.summary.textContent = availabilityLabel(split.rest);
    }

    if (visibleCount === 0) {
      if (els.nominatedSection) els.nominatedSection.hidden = true;
      if (els.nominatedGrid) els.nominatedGrid.innerHTML = "";
      if (els.allSection) els.allSection.hidden = true;
      if (els.allHeading) els.allHeading.hidden = true;
      els.grid.innerHTML = "";
      els.grid.removeAttribute("data-catalog");
      els.empty.hidden = false;
      if (state.query.trim()) {
        els.empty.textContent =
          'No professionals match "' +
          state.query.trim() +
          '". Try another keyword or category.';
      } else {
        els.empty.textContent =
          "No professionals match your search. Try another keyword or category.";
      }
      return;
    }

    els.empty.hidden = true;

    if (els.nominatedSection && els.nominatedGrid) {
      if (onBoardCount > 0) {
        els.nominatedSection.hidden = false;
        els.nominatedGrid.innerHTML = split.nominated.map(proCardHtml).join("");
      } else {
        els.nominatedSection.hidden = true;
        els.nominatedGrid.innerHTML = "";
      }
    }

    var showAllSection = split.rest.length > 0;
    if (els.allSection) els.allSection.hidden = !showAllSection;
    if (els.allHeading) {
      els.allHeading.hidden = !(state.hireBoardId && onBoardCount > 0 && showAllSection);
    }

    els.grid.innerHTML = split.rest.map(proCardHtml).join("");
    if (!state.hireBoardId && !state.query.trim() && state.category === "all") {
      els.grid.setAttribute("data-catalog", "pros");
      els.grid.setAttribute("data-catalog-sort", state.sort);
    } else {
      els.grid.removeAttribute("data-catalog");
    }

    if (state.mode === "browse") syncMap();
  }

  function openProDialog(proId) {
    var pro = proById(proId);
    if (!pro || !els.dialog) return;
    var onBoard = state.hireBoardId && isProNominated(proId);

    els.dialogBody.innerHTML =
      '<div class="hire-dialog-pro">' +
      (onBoard ? '<span class="hire-pro-board-badge hire-pro-board-badge--dialog">On hiring board</span>' : "") +
      nominateButtonHtml(proId, "hire-nominate-btn--dialog") +
      proAvatarImgHtml(pro, "", 72) +
      "<h2 id=\"hireProDialogTitle\">" +
      escapeHtml(pro.name) +
      "</h2>" +
      '<p class="hire-pro-title">' +
      escapeHtml(pro.title) +
      "</p>" +
      "<p>" +
      escapeHtml(pro.bio) +
      "</p>" +
      (isOrganization(pro)
        ? '<p class="hire-pro-org">Company · ' +
          escapeHtml(pro.network || "Kaspa") +
          " · " +
          escapeHtml(categoryLabel(pro.category)) +
          "</p>" +
          '<ul class="hire-org-services">' +
          orgServicesHtml(pro) +
          "</ul>"
        : '<p><strong>$' +
          pro.rate +
          "/hr</strong> · " +
          pro.rating.toFixed(1) +
          " ★ · " +
          escapeHtml(categoryLabel(pro.category)) +
          "</p>" +
          '<button type="button" class="btn btn-primary" id="dialogContactBtn">Send message</button>') +
      "</div>";

    els.dialog.showModal();
    var nominateBtn = $("dialogNominateBtn");
    if (!nominateBtn) {
      nominateBtn = els.dialogBody.querySelector(".hire-nominate-btn--dialog");
    }
    if (nominateBtn && !nominateBtn.disabled) {
      nominateBtn.addEventListener("click", function () {
        if (nominatePro(proId)) {
          nominateBtn.textContent = "On board";
          nominateBtn.disabled = true;
          nominateBtn.setAttribute("aria-disabled", "true");
          renderPros();
        }
      });
    }
    var contact = $("dialogContactBtn");
    if (contact) {
      contact.addEventListener("click", function () {
        window.location.href = proMessageUrl(proId);
      });
    }
  }

  function barberPros() {
    return PROFESSIONALS.filter(function (pro) {
      var skills = (pro.skills || []).join(" ").toLowerCase();
      return skills.indexOf("barber") !== -1;
    });
  }

  function refrigeratorRepairPros() {
    return PROFESSIONALS.filter(function (pro) {
      var skills = (pro.skills || []).join(" ").toLowerCase();
      return skills.indexOf("refrigerator repair") !== -1;
    });
  }

  function isBarberBid(record) {
    if (!record) return false;
    var hay = (
      (record.targetProfessional || "") +
      " " +
      (record.title || "") +
      " " +
      (record.description || "")
    ).toLowerCase();
    return /\bbarber\b|\bhaircut\b|\bline-?up\b|\bfade\b|\btrim\b|\bcut\b|\bshave\b/.test(hay);
  }

  function isRefrigeratorRepairBid(record) {
    if (!record) return false;
    var hay = (
      (record.targetProfessional || "") +
      " " +
      (record.title || "") +
      " " +
      (record.description || "")
    ).toLowerCase();
    return (
      /\brefrigerator\b|\bfridge\b|\bfreezer\b|\bice maker\b|\brefrigeration\b|\bnot cooling\b|\bcompressor\b/.test(
        hay
      ) && /\brepair\b|\bfix\b|\bservice\b|\bbroken\b|\bnot working\b/.test(hay)
    );
  }

  function isGoodsBid(record) {
    return !!(record && record.bidType === "good");
  }

  function businessesForGoodsBid(record) {
    var supplierData = filteredSuppliersForGoodsBid(record);
    var results = supplierData.results;
    var types = record && record.supplierTypes ? record.supplierTypes : [];
    if (types.length) {
      results = results.filter(function (row) {
        return types.indexOf(row.business.supplierType) !== -1;
      });
    }
    var seen = {};
    var unique = [];
    results.forEach(function (row) {
      if (!seen[row.business.id]) {
        seen[row.business.id] = true;
        unique.push(row.business);
      }
    });
    return unique;
  }

  function generateOffersFromPros(job, pros) {
    var messages = [
      "I can come to your place this week - fade, lineup, and cleanup included.",
      "Happy to do a house call. I bring my chair and full clipper set.",
      "Available on short notice. Can work within your budget.",
      "Weekend slots open - kid-friendly setup if needed.",
    ];
    if (isRefrigeratorRepairBid(job)) {
      messages = [
        "Can diagnose and repair most cooling issues in one visit - parts extra if needed.",
        "Same-week house call available. Diagnostic fee credited toward the repair.",
        "Mobile van stocked with common fridge parts - compressor, thermostat, and seal kits.",
        "Evening and weekend slots open for urgent not-cooling calls.",
      ];
    }
    var templates = [
      { amount: 45, days: 1 },
      { amount: 50, days: 1 },
      { amount: 48, days: 2 },
      { amount: 55, days: 1 },
    ];
    if (isRefrigeratorRepairBid(job)) {
      templates = [
        { amount: 85, days: 1 },
        { amount: 95, days: 1 },
        { amount: 78, days: 2 },
        { amount: 110, days: 1 },
      ];
    }
    var scale = job.budget ? job.budget / 50 : 1;
    var baseTime = Date.now();

    return pros.slice(0, 4).map(function (pro, i) {
      var tmpl = templates[i % templates.length];
      return {
        id: "offer-" + baseTime + "-" + i,
        proId: pro.id,
        offererName: pro.name,
        amount: Math.max(15, Math.round(tmpl.amount * scale)),
        days: tmpl.days,
        message: messages[i % messages.length],
        status: "pending",
        submittedAt: new Date(baseTime - (i + 1) * 18 * 60 * 1000).toISOString(),
        productDetails: buildProOfferDetails(pro, job, i),
      };
    });
  }

  function businessWebsiteBase(biz) {
    var slug = biz.id.replace(/^biz-/, "").replace(/-/g, "");
    return "https://www." + slug + ".com";
  }

  function buildProOfferDetails(pro, job, index) {
    var scopeLines = [
      "Scope covers everything described in your bid: " + (job.title || "requested service") + ".",
      "Includes a brief consultation, written estimate confirmation, and completion within the quoted timeline.",
      "Materials and travel within the posted search area are included unless noted otherwise.",
      "Follow-up check-in included within 7 days of completion.",
    ];
    var highlightSets = [
      ["Licensed & insured", "References available on request", "Flexible scheduling"],
      ["Same-week availability", "Written scope before work begins", "Satisfaction guarantee"],
      ["Local to your search area", "Transparent pricing", "Team-friendly invoicing"],
      ["Equipment & supplies included", "Before/after photos on request", "Repeat-client discount available"],
    ];
    var proSlug = pro.id.replace(/^pro-/, "");
    return {
      title: pro.title || "Professional service",
      description: pro.bio || scopeLines[index % scopeLines.length],
      highlights: highlightSets[index % highlightSets.length],
      links: [
        {
          label: "View full profile",
          url: proProfileUrl(pro.id),
          external: false,
        },
        {
          label: "Work samples & photos",
          url: "https://portfolio." + proSlug + ".example/work",
          external: true,
        },
        {
          label: "Professional website",
          url: "https://www." + proSlug + ".example",
          external: true,
        },
      ],
    };
  }

  function buildBusinessOfferDetails(biz, job, index) {
    var base = businessWebsiteBase(biz);
    var isEquipment = isEquipmentGoodsBid(job);
    var jobTitle = job.title || "Requested goods";

    if (isEquipment) {
      var equipmentTitles = [
        "Hagie STS16 Self-Propelled Sprayer",
        "Hagie STS16 - Certified Pre-Owned",
        "Hagie STS16 with Precision Package",
        "Self-Propelled Sprayer - Hagie STS16 Class",
      ];
      var equipmentDescs = [
        "Low-hour unit from our lot with precision package, delivery and setup included.",
        "Factory-warranty eligible unit with full inspection report and boom certification.",
        "Trade-in ready STS16 with extended service plan options for fleet buyers.",
        "Comparable STS12 and Patriot units also available if timeline is flexible.",
      ];
      var equipmentHighlights = [
        ["Approx. 1,240 engine hours", "120' carbon fiber boom", "Delivery & setup included", "Inspection report available"],
        ["2022 model year", "Factory warranty through 2026", "Precision ag package", "Freight quote included"],
        ["Extended service plan available", "Operator training session", "Side-by-side model comparisons", "Financing desk on site"],
        ["Low-hour trade-in", "Full fluid analysis on file", "Southeast delivery network", "Setup & calibration included"],
      ];
      var slug = "hagie-sts16";
      return {
        title: equipmentTitles[index % equipmentTitles.length],
        description: equipmentDescs[index % equipmentDescs.length],
        highlights: equipmentHighlights[index % equipmentHighlights.length],
        links: [
          { label: "View listing on our website", url: base + "/inventory/" + slug, external: true },
          { label: "Product photos & spec sheet", url: base + "/gallery/" + slug, external: true },
          { label: "Visit our company website", url: base + "/", external: true },
        ],
      };
    }

    var matchedProduct = (biz.products && biz.products[index % biz.products.length]) || jobTitle;
    var bulkDescs = [
      "Quoted from our bulk catalog - pickup or local delivery available for your team order.",
      "Sack and pallet pricing with transparent per-unit breakdown for buying clubs.",
      "In-stock items ready within your posted timeline; split-case options available.",
      "Net pricing available for repeat community and institutional orders.",
    ];
    var bulkHighlights = [
      ["Pickup or local delivery", "Split-case / pallet options", "Product spec sheets available", "Co-op friendly invoicing"],
      ["Minimum order clearly stated", "Lot traceability on request", "Storage guidance included", "Reorder discount eligible"],
      ["Matched to your bid category", "Fresh rotation stock", "Bulk aisle photos available", "Delivery window confirmed at order"],
      ["Institutional accounts welcome", "Sample available on request", "Nutrition / spec labels provided", "Route delivery twice weekly"],
    ];
    var catalogSlug = matchedProduct
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40);

    return {
      title: matchedProduct,
      description: bulkDescs[index % bulkDescs.length] + " Fulfilling: " + jobTitle + ".",
      highlights: bulkHighlights[index % bulkHighlights.length],
      links: [
        { label: "View product on our website", url: base + "/catalog/" + catalogSlug, external: true },
        { label: "Photos & bulk pricing", url: base + "/bulk-order/" + catalogSlug, external: true },
        { label: "Visit our company website", url: base + "/", external: true },
      ],
    };
  }

  function buildOfferDetails(offer, job) {
    if (offer.productDetails && offer.productDetails.links && offer.productDetails.links.length) {
      return offer.productDetails;
    }
    if (offer.businessId) {
      var biz = businessById(offer.businessId);
      if (biz) {
        var bizIndex = 0;
        if (job && getJobOffers(job).length) {
          getJobOffers(job).forEach(function (o, i) {
            if (o.id === offer.id) bizIndex = i;
          });
        }
        return buildBusinessOfferDetails(biz, job || {}, bizIndex);
      }
    }
    if (offer.proId) {
      var pro = proById(offer.proId);
      if (pro) {
        var proIndex = 0;
        if (job && getJobOffers(job).length) {
          getJobOffers(job).forEach(function (o, i) {
            if (o.id === offer.id) proIndex = i;
          });
        }
        return buildProOfferDetails(pro, job || {}, proIndex);
      }
    }
    return null;
  }

  function generateOffersFromBusinesses(job, businesses) {
    var isEquipment = isEquipmentGoodsBid(job);
    var messages = isEquipment
      ? [
          "STS16 available from our lot - full precision package, delivery and setup included.",
          "Can source a Hagie STS16 with factory warranty. Comparable STS12 and Patriot units also in stock.",
          "Fleet quote ready: Hagie STS16 plus extended service plan for your operation.",
          "Low-hour trade-in STS16 on the yard - inspection report available on request.",
          "Factory-order slot open for STS16; similar RoGator and Patriot sprayers available sooner.",
        ]
      : [
          "We can fulfill this order from our bulk catalog - pickup or local delivery available.",
          "Happy to quote sack pricing for your team. Minimum order may apply.",
          "We stock matching products and can have them ready within your timeline.",
          "Pooled order desk available - we split cases for buying clubs.",
          "Net pricing available for repeat orders from community groups.",
        ];
    var templates = isEquipment
      ? [
          { amount: 385000, days: 21 },
          { amount: 392000, days: 14 },
          { amount: 368000, days: 28 },
          { amount: 349000, days: 10 },
          { amount: 401000, days: 18 },
        ]
      : [
          { amount: 185, days: 3 },
          { amount: 210, days: 2 },
          { amount: 195, days: 4 },
          { amount: 220, days: 2 },
          { amount: 175, days: 5 },
        ];
    var scale = isEquipment
      ? job.budget
        ? job.budget / 400000
        : 1
      : job.budget
        ? job.budget / 200
        : 1;
    var baseTime = Date.now();
    var count = Math.min(4, Math.max(3, businesses.length));

    return businesses.slice(0, count).map(function (biz, i) {
      var tmpl = templates[i % templates.length];
      return {
        id: "offer-" + baseTime + "-" + i,
        businessId: biz.id,
        offererName: biz.name,
        amount: Math.max(isEquipment ? 275000 : 50, Math.round(tmpl.amount * scale)),
        days: tmpl.days,
        message: messages[i % messages.length],
        status: "pending",
        submittedAt: new Date(baseTime - (i + 1) * 24 * 60 * 1000).toISOString(),
        productDetails: buildBusinessOfferDetails(biz, job, i),
      };
    });
  }

  function seedBidOffers(job) {
    if (!job || getJobOffers(job).length) return job;
    var updated = Object.assign({}, job);

    if (isGoodsBid(job)) {
      var businesses = businessesForGoodsBid(job);
      if (businesses.length) {
        updated.offers = generateOffersFromBusinesses(updated, businesses);
      }
      return updated;
    }

    if (isBarberBid(job)) {
      updated.offers = generateOffersFromPros(updated, barberPros().slice(0, 3));
    } else if (isRefrigeratorRepairBid(job)) {
      updated.offers = generateOffersFromPros(updated, refrigeratorRepairPros().slice(0, 3));
    }
    return updated;
  }

  function seedBarberOffers(job) {
    return seedBidOffers(job);
  }

  function getJobOffers(jobRecord) {
    if (jobRecord.offers && jobRecord.offers.length) return jobRecord.offers;
    if (jobRecord.bids && jobRecord.bids.length) return jobRecord.bids;
    return [];
  }

  function generateBids(job) {
    var count = 2 + Math.floor(Math.random() * 3);
    var pool = BID_POOL.slice().sort(function () {
      return Math.random() - 0.5;
    });
    var bids = [];
    for (var i = 0; i < count && i < pool.length; i++) {
      var template = pool[i];
      var pro = proById(template.proId);
      if (!pro) continue;
      var scale = job.budget ? job.budget / 500 : 1;
      bids.push({
        id: "bid-" + Date.now() + "-" + i,
        proId: pro.id,
        proName: pro.name,
        amount: Math.round(template.amount * scale),
        days: template.days,
        status: "pending",
      });
    }
    return bids;
  }

  function renderJobs() {
    if (!els.jobsList || !els.myJobsHint) return;
    renderOpenBidsLink();
    var jobs = loadJobs();
    if (!jobs.length) {
      els.jobsList.innerHTML = "";
      els.myJobsHint.textContent =
        "No jobs posted yet. Fill out the form to post your first job and receive bids.";
      return;
    }

    els.myJobsHint.textContent = jobs.length + " job" + (jobs.length === 1 ? "" : "s") + " posted.";

    els.jobsList.innerHTML = jobs
      .map(function (job) {
        var bidsHtml =
          job.bids && job.bids.length
            ? job.bids
                .map(function (bid) {
                  var accepted = bid.status === "accepted";
                  return (
                    '<li class="hire-bid">' +
                    '<span class="hire-bid-pro">' +
                    escapeHtml(bid.proName) +
                    "</span>" +
                    '<span class="hire-bid-amount">$' +
                    bid.amount +
                    " · " +
                    bid.days +
                    " days</span>" +
                    '<span class="hire-bid-actions">' +
                    (accepted
                      ? '<span class="hire-bid-accepted">Accepted</span>'
                      : '<button type="button" class="btn btn-primary hire-accept-bid" data-job-id="' +
                        escapeHtml(job.id) +
                        '" data-bid-id="' +
                        escapeHtml(bid.id) +
                        '">Accept bid</button>') +
                    "</span></li>"
                  );
                })
                .join("")
            : '<li class="hire-jobs-empty">Waiting for bids...</li>';

        var budget = job.budget ? "$" + job.budget + " budget" : "Budget flexible";
        var deadline = "";
        if (job.deadline === "asap") {
          deadline = " · ASAP";
        } else if (job.deadline) {
          deadline = " · Due " + new Date(job.deadline).toLocaleDateString();
        }

        return (
          '<li class="hire-job-card" data-job-id="' +
          escapeHtml(job.id) +
          '">' +
          "<h3>" +
          escapeHtml(job.title) +
          "</h3>" +
          '<p class="hire-job-card-meta">' +
          escapeHtml(categoryLabel(job.category)) +
          " · " +
          budget +
          deadline +
          "</p>" +
          "<p>" +
          escapeHtml(job.description) +
          "</p>" +
          '<ul class="hire-bids" aria-label="Bids on this job">' +
          bidsHtml +
          "</ul></li>"
        );
      })
      .join("");
  }

  function businessMatchesItem(business, item) {
    var term = item.toLowerCase().trim();
    if (!term) return false;
    var hay = (
      business.name +
      " " +
      (business.bio || "") +
      " " +
      business.products.join(" ") +
      " " +
      business.address
    ).toLowerCase();
    if (hay.indexOf(term) !== -1) return true;
    for (var i = 0; i < business.products.length; i++) {
      var product = business.products[i].toLowerCase();
      if (product.indexOf(term) !== -1 || term.indexOf(product) !== -1) return true;
    }
    return false;
  }

  function businessSuppliesBulkGrains(business) {
    var hay = (business.products || []).join(" ").toLowerCase();
    return hay.indexOf("flour") !== -1 && hay.indexOf("rice") !== -1;
  }

  var EQUIPMENT_SUPPLIER_TYPES = [
    "ag-equipment-dealer",
    "industrial-equipment-dealer",
    "implement-dealer",
    "used-equipment-dealer",
    "merchant-distributor",
  ];

  function isEquipmentGoodsBid(draft) {
    var hay = (
      (draft && draft.title ? draft.title : "") +
      " " +
      (draft && draft.description ? draft.description : "")
    ).toLowerCase();
    return /\bsprayer\b|\bhagie\b|\bsts\d+\b|\brogator\b|\bpatriot\b|\bself[- ]propelled\b|\bagricultural equipment\b|\bindustrial machinery\b|\bhigh[- ]clearance\b|\bapplication equipment\b/.test(
      hay
    );
  }

  function businessSuppliesIndustrialEquipment(business) {
    if (!business || EQUIPMENT_SUPPLIER_TYPES.indexOf(business.supplierType) === -1) {
      return false;
    }
    var hay = (
      (business.products || []).join(" ") +
      " " +
      (business.bio || "") +
      " " +
      (business.name || "")
    ).toLowerCase();
    return /\bsprayer\b|\bhagie\b|\bsts\d+\b|\bself-propelled\b|\brogator\b|\bpatriot\b|\bapplication equipment\b/.test(
      hay
    );
  }

  function goodsBidSearchTerms(draft) {
    if (isEquipmentGoodsBid(draft)) {
      return equipmentBidSearchTerms(draft);
    }
    var title = (draft && draft.title ? draft.title : "").trim();
    if (title) return [title];
    var hay = (
      (draft && draft.title ? draft.title : "") +
      " " +
      (draft && draft.description ? draft.description : "")
    ).toLowerCase();
    var terms = [];
    if (hay.indexOf("flour") !== -1 || !hay.trim()) terms.push("flour");
    if (hay.indexOf("rice") !== -1 || !hay.trim()) terms.push("rice");
    if (!terms.length) terms = ["flour", "rice"];
    return terms;
  }

  function equipmentBidSearchTerms(draft) {
    var hay = (
      (draft && draft.title ? draft.title : "") +
      " " +
      (draft && draft.description ? draft.description : "")
    ).toLowerCase();
    var terms = [];
    if (hay.indexOf("hagie") !== -1 || hay.indexOf("sts16") !== -1 || hay.indexOf("sts12") !== -1) {
      terms.push("Hagie STS16");
    }
    if (hay.indexOf("sprayer") !== -1 || !terms.length) {
      terms.push("self-propelled sprayer");
    }
    if (!terms.length) terms = ["agricultural sprayer", "self-propelled sprayer"];
    return terms;
  }

  function businessesInSearchArea(businesses) {
    var api = window.StarlingBusinessMap;
    if (!api || !api.businessInSearchArea) return businesses;
    return businesses.filter(function (biz) {
      return api.businessInSearchArea(biz);
    });
  }

  function filteredSuppliersForGoodsBid(draft) {
    var terms = goodsBidSearchTerms(draft);
    var pool = isEquipmentGoodsBid(draft)
      ? LOCAL_BUSINESSES.filter(businessSuppliesIndustrialEquipment)
      : LOCAL_BUSINESSES.filter(businessSuppliesBulkGrains);
    pool = businessesInSearchArea(pool);
    var results = pool
      .map(function (biz) {
        var matched = businessMatchScore(biz, terms);
        return { business: biz, matched: matched, score: matched.length };
      })
      .filter(function (row) {
        return row.score > 0;
      });

    results.sort(function (a, b) {
      return (
        b.score - a.score ||
        (a.business.distanceKm || 99) - (b.business.distanceKm || 99)
      );
    });

    if (!results.length && isEquipmentGoodsBid(draft)) {
      results = pool.map(function (biz) {
        return { business: biz, matched: terms.slice(), score: 0 };
      });
      results.sort(function (a, b) {
        return (a.business.distanceKm || 99) - (b.business.distanceKm || 99);
      });
    }

    return { terms: terms, results: results };
  }

  function businessById(id) {
    for (var i = 0; i < LOCAL_BUSINESSES.length; i++) {
      if (LOCAL_BUSINESSES[i].id === id) return LOCAL_BUSINESSES[i];
    }
    return null;
  }

  function businessMatchScore(business, items) {
    var matched = [];
    items.forEach(function (item) {
      if (businessMatchesItem(business, item)) matched.push(item);
    });
    return matched;
  }

  function productDisplayPrice(productName) {
    var match = String(productName).match(/\$\s*([\d,.]+)/);
    if (match) return match[1];
    var hash = 0;
    for (var i = 0; i < productName.length; i++) {
      hash += productName.charCodeAt(i);
    }
    return ((hash % 4800) / 100 + 4.99).toFixed(2);
  }

  function productDisplayName(productName) {
    return String(productName)
      .replace(/\s+\S*\s*\$[\d,.]+$/, "")
      .replace(/\s*\$[\d,.]+$/, "")
      .trim();
  }

  function productMatchesItem(product, item) {
    var term = item.toLowerCase().trim();
    if (!term) return false;
    var name = productDisplayName(product).toLowerCase();
    var full = String(product).toLowerCase();
    if (name.indexOf(term) !== -1 || full.indexOf(term) !== -1) return true;
    if (term.length >= 3 && name.indexOf(term) !== -1) return true;
    var words = term.split(/\s+/).filter(Boolean);
    if (!words.length) return false;
    return words.every(function (word) {
      return full.indexOf(word) !== -1;
    });
  }

  function matchesBusinessNameOnly(business, query) {
    if (!query) return true;
    var q = query.toLowerCase();
    if (business.brand && business.brand.toLowerCase().indexOf(q) !== -1) return true;
    return business.name.toLowerCase().indexOf(q) !== -1;
  }

  function detectShopSearchKind(query) {
    var q = query.trim().toLowerCase();
    if (!q) return null;

    var nameMatches = LOCAL_BUSINESSES.filter(function (biz) {
      return matchesBusinessNameOnly(biz, q);
    });
    var productMatches = LOCAL_BUSINESSES.filter(function (biz) {
      return businessMatchScore(biz, [query.trim()]).length > 0;
    });

    // Common product terms (e.g. flour) can appear in a store name without meaning
    // "find this chain" - prefer product search when many sellers carry the item.
    if (productMatches.length >= 3 && productMatches.length > nameMatches.length) {
      return "goods";
    }

    var brandHit = LOCAL_BUSINESSES.some(function (biz) {
      if (!biz.brand) return false;
      var brand = biz.brand.toLowerCase();
      return brand === q || brand.indexOf(q) !== -1;
    });
    if (brandHit) return "business";

    if (nameMatches.length > 0 && productMatches.length <= nameMatches.length) {
      return "business";
    }

    return "goods";
  }

  function matchesShopQuery(business, query) {
    if (!query) return true;
    var hay = (
      business.name +
      " " +
      (business.bio || "") +
      " " +
      (business.products || []).join(" ") +
      " " +
      business.address +
      " " +
      businessSupplierTypeLabel(business.supplierType)
    ).toLowerCase();
    return hay.indexOf(query) !== -1;
  }

  function shopListTotalCost(biz, items) {
    if (!items || !items.length) return null;
    var total = 0;
    var matched = 0;
    items.forEach(function (item) {
      var best = bestMatchingProduct(biz, item);
      if (!best) return;
      total += best.price;
      matched++;
    });
    if (!matched) return null;
    return {
      total: total,
      matched: matched,
      complete: matched === items.length,
    };
  }

  function compareShopBusinesses(aBiz, bBiz, items) {
    if (state.shopSort === "total-cost" && items && items.length) {
      var costA = shopListTotalCost(aBiz, items);
      var costB = shopListTotalCost(bBiz, items);
      if (!costA && !costB) return 0;
      if (!costA) return 1;
      if (!costB) return -1;
      if (costA.complete !== costB.complete) return costA.complete ? -1 : 1;
      if (costA.matched !== costB.matched) return costB.matched - costA.matched;
      var byTotal = costA.total - costB.total;
      if (byTotal) return byTotal;
      return (aBiz.distanceKm || 99) - (bBiz.distanceKm || 99);
    }

    switch (state.shopSort) {
      case "rating":
        return bBiz.rating - aBiz.rating || bBiz.reviews - aBiz.reviews;
      case "distance":
        return (aBiz.distanceKm || 9999) - (bBiz.distanceKm || 9999);
      case "reviews":
        return bBiz.reviews - aBiz.reviews;
      default:
        return bBiz.rating * bBiz.reviews - aBiz.rating * aBiz.reviews;
    }
  }

  function sortShopBusinesses(list, items) {
    var sorted = list.slice();
    sorted.sort(function (a, b) {
      var bizA = a.business || a;
      var bizB = b.business || b;
      return compareShopBusinesses(bizA, bizB, items);
    });
    return sorted;
  }

  function sortShopSearchResults(results, items) {
    if (state.shopSort === "recommended" && items && items.length) {
      var sorted = results.slice();
      sorted.sort(function (a, b) {
        return (
          b.score - a.score ||
          (a.business.distanceKm || 99) - (b.business.distanceKm || 99)
        );
      });
      return sorted;
    }
    return sortShopBusinesses(results, items);
  }

  function activeProductSearchTerms() {
    return state.productSearch.filter(function (s) {
      return s.trim();
    });
  }

  function rentalListingInSearchArea(listing) {
    var api = window.StarlingBusinessMap;
    if (!api || !api.businessInSearchArea) return true;
    return api.businessInSearchArea({
      id: listing.id,
      distanceKm: listing.distanceKm,
    });
  }

  function matchesRentalQuery(listing, q) {
    if (!q) return true;
    var hay = (
      listing.title +
      " " +
      listing.owner +
      " " +
      listing.address +
      " " +
      listing.size +
      " " +
      listing.rentalCategory
    ).toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function sortRentalListings(pool) {
    var items = pool.slice();
    switch (state.rentalSort) {
      case "distance":
        items.sort(function (a, b) {
          return a.distanceKm - b.distanceKm;
        });
        break;
      case "rating":
      case "reviews":
        items.sort(function (a, b) {
          return a.price - b.price;
        });
        break;
      default:
        items.sort(function (a, b) {
          return a.distanceKm - b.distanceKm || a.price - b.price;
        });
        break;
    }
    return items;
  }

  function filteredRentalListings() {
    var q = state.rentalQuery.trim().toLowerCase();
    var pool = RENTAL_LISTINGS.filter(function (listing) {
      if (state.rentalCategory !== "all" && listing.rentalCategory !== state.rentalCategory) {
        return false;
      }
      if (!matchesRentalQuery(listing, q)) return false;
      return rentalListingInSearchArea(listing);
    });
    if (!pool.length && !q) {
      pool = RENTAL_LISTINGS.filter(function (listing) {
        if (state.rentalCategory !== "all" && listing.rentalCategory !== state.rentalCategory) {
          return false;
        }
        return rentalListingInSearchArea(listing);
      });
    }
    if (!pool.length) {
      pool = RENTAL_LISTINGS.filter(function (listing) {
        if (state.rentalCategory !== "all" && listing.rentalCategory !== state.rentalCategory) {
          return false;
        }
        return matchesRentalQuery(listing, q);
      });
    }
    return { results: sortRentalListings(pool) };
  }

  function rentalSizeLabel(size) {
    if (size === "very-large") return "Very large";
    if (size === "large") return "Large";
    return "Small";
  }

  function rentalListingCardHtml(listing) {
    return (
      '<li class="hire-rental-card" data-rental-id="' +
      escapeHtml(listing.id) +
      '" data-rental-category="' +
      escapeHtml(listing.rentalCategory || "") +
      '">' +
      '<div class="hire-rental-media">' +
      '<img class="hire-rental-image" src="' +
      escapeHtml(listing.image) +
      '" alt="' +
      escapeHtml(listing.title) +
      '" width="320" height="200" loading="lazy" decoding="async" />' +
      '<span class="hire-rental-size hire-rental-size--' +
      escapeHtml(listing.size) +
      '">' +
      escapeHtml(rentalSizeLabel(listing.size)) +
      "</span></div>" +
      '<div class="hire-rental-body">' +
      '<h3 class="hire-rental-title">' +
      escapeHtml(listing.title) +
      "</h3>" +
      '<p class="hire-rental-owner">Listed by ' +
      escapeHtml(listing.owner) +
      "</p>" +
      '<p class="hire-rental-address">' +
      escapeHtml(listing.address) +
      "</p>" +
      '<div class="hire-rental-foot">' +
      '<span class="hire-rental-price"><strong>$' +
      String(listing.price) +
      "</strong> / " +
      escapeHtml(listing.rateUnit) +
      "</span>" +
      '<span class="hire-rental-distance">' +
      listing.distanceKm.toFixed(1) +
      " km away</span>" +
      "</div></div></li>"
    );
  }

  function buildRentalMapItems(listings) {
    return (listings || []).map(function (listing) {
      return {
        id: listing.id,
        kind: "biz",
        name: listing.title,
        subtitle: listing.owner + " · $" + listing.price + "/" + listing.rateUnit,
        distanceKm: listing.distanceKm,
        detailHtml:
          "<strong>" +
          escapeHtml(rentalSizeLabel(listing.size)) +
          "</strong> · " +
          escapeHtml(listing.address),
      };
    });
  }

  function filteredShopBusinesses() {
    var items = activeProductSearchTerms();
    var q = state.shopQuery.trim().toLowerCase();
    var pool = LOCAL_BUSINESSES.filter(function (biz) {
      if (state.shopCategory !== "all" && biz.shopCategory !== state.shopCategory) return false;
      if (state.shopSellerType === "business" && biz.sellerKind !== "business") return false;
      if (state.shopSellerType === "individual" && biz.sellerKind !== "individual") return false;
      return true;
    });
    pool = businessesInSearchArea(pool);

    if (state.shopSearchKind === "business" && q) {
      pool = pool.filter(function (biz) {
        return matchesBusinessNameOnly(biz, q);
      });
      var sorted = sortShopBusinesses(pool, items);
      return {
        mode: "business",
        results: sorted.map(function (biz) {
          return { business: biz, matched: [], score: 0 };
        }),
        items: items,
        brandQuery: q,
      };
    }

    if (items.length) {
      if (q && state.shopSearchKind !== "business") {
        pool = pool.filter(function (biz) {
          return matchesShopQuery(biz, q) || businessMatchScore(biz, [q]).length > 0;
        });
      } else if (q) {
        pool = pool.filter(function (biz) {
          return matchesShopQuery(biz, q);
        });
      }
      var results = pool
        .map(function (biz) {
          var matched = businessMatchScore(biz, items);
          return { business: biz, matched: matched, score: matched.length };
        })
        .filter(function (row) {
          return row.score > 0;
        });
      results = sortShopSearchResults(results, items);
      return { mode: "search", results: results, items: items };
    }

    if (q && state.shopSearchKind === "goods") {
      var goodsResults = pool
        .map(function (biz) {
          var matched = businessMatchScore(biz, [q]);
          return { business: biz, matched: matched, score: matched.length };
        })
        .filter(function (row) {
          return row.score > 0;
        });
      goodsResults = sortShopSearchResults(goodsResults, [q]);
      return { mode: "search", results: goodsResults, items: [q] };
    }

    if (q) {
      pool = pool.filter(function (biz) {
        return matchesShopQuery(biz, q);
      });
    }

    var sortedBrowse = sortShopBusinesses(pool, items);
    return {
      mode: "browse",
      results: sortedBrowse.map(function (biz) {
        return { business: biz, matched: [], score: 0 };
      }),
      items: [],
    };
  }

  function filteredBusinesses() {
    return filteredShopBusinesses().results;
  }

  function businessProductListHtml(biz, limit) {
    var max = limit || 8;
    var products = (biz.products || []).slice(0, max);
    return (
      '<ul class="hire-business-products">' +
      products
        .map(function (product) {
          return "<li>" + escapeHtml(product) + "</li>";
        })
        .join("") +
      (biz.products && biz.products.length > max
        ? '<li class="hire-business-products-more">+' +
          (biz.products.length - max) +
          " more</li>"
        : "") +
      "</ul>"
    );
  }

  function businessSellerCardHtml(row) {
    var biz = row.business;
    var typeLabel = businessSupplierTypeLabel(biz.supplierType);
    var profileUrl = businessProfileUrl(biz.id);

    return (
      '<li class="hire-business-card hire-business-card--compact" data-business-id="' +
      escapeHtml(biz.id) +
      '">' +
      '<a class="hire-business-compact-link" href="' +
      escapeHtml(profileUrl) +
      '">' +
      '<div class="hire-business-head">' +
      '<img class="hire-business-avatar hire-business-avatar--sm" src="' +
      escapeHtml(biz.avatar) +
      '" alt="' +
      escapeHtml(biz.name) +
      '" width="40" height="40" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
      '<div class="hire-business-meta">' +
      (typeLabel
        ? '<span class="hire-business-type">' + escapeHtml(typeLabel) + "</span>"
        : "") +
      "<h3 class=\"hire-business-name\">" +
      escapeHtml(biz.name) +
      "</h3>" +
      '<p class="hire-business-address">' +
      escapeHtml(biz.address) +
      "</p>" +
      "</div></div>" +
      '<div class="hire-business-compact-foot">' +
      '<span class="hire-business-distance">' +
      escapeHtml(biz.distance) +
      " away</span>" +
      '<span class="hire-business-rating" aria-label="Rating ' +
      biz.rating +
      ' out of 5">' +
      biz.rating.toFixed(1) +
      " â˜…</span>" +
      '<span class="hire-business-profile-link">View profile</span>' +
      "</div></a></li>"
    );
  }

  function bestMatchingProduct(biz, item) {
    var matches = (biz.products || []).filter(function (product) {
      return productMatchesItem(product, item);
    });
    if (!matches.length) return null;
    var best = null;
    matches.forEach(function (product) {
      var price = parseFloat(productDisplayPrice(product));
      if (isNaN(price)) return;
      if (!best || price < best.price) {
        best = {
          product: product,
          name: productDisplayName(product),
          price: price,
          priceLabel: productDisplayPrice(product),
        };
      }
    });
    return best;
  }

  function shopCardHtml(row, allItems) {
    var biz = row.business;
    var profileUrl = businessProfileUrl(biz.id);
    var typeLabel = businessSupplierTypeLabel(biz.supplierType);
    var sellerBadge =
      biz.sellerKind === "individual"
        ? "Individual seller"
        : typeLabel || "Business";
    var searchMode = allItems && allItems.length > 0;

    var productSection = "";
    if (searchMode) {
      var listTotal = 0;
      var matchedCount = 0;
      var listingHtml = allItems
        .map(function (item) {
          var best = bestMatchingProduct(biz, item);
          if (!best) return "";
          listTotal += best.price;
          matchedCount++;
          return (
            '<li class="hire-shop-listing">' +
            '<span class="hire-shop-listing-name">' +
            escapeHtml(best.name) +
            "</span>" +
            '<span class="hire-shop-listing-price">$' +
            escapeHtml(best.priceLabel) +
            "</span>" +
            '<span class="hire-shop-listing-badge">Source</span>' +
            "</li>"
          );
        })
        .filter(Boolean)
        .join("");
      if (listingHtml) {
        var totalHtml =
          allItems.length > 1
            ? '<li class="hire-shop-listing hire-shop-listing-total">' +
              '<span class="hire-shop-listing-name">' +
              (matchedCount === allItems.length ? "Total" : "Partial total") +
              "</span>" +
              '<span class="hire-shop-listing-price">$' +
              escapeHtml(listTotal.toFixed(2)) +
              "</span>" +
              "</li>"
            : "";
        productSection =
          '<ul class="hire-shop-listings" aria-label="Matching products">' +
          listingHtml +
          totalHtml +
          "</ul>";
      }
    }

    return (
      '<li class="hire-business-card hire-shop-card" data-business-id="' +
      escapeHtml(biz.id) +
      '" data-shop-category="' +
      escapeHtml(biz.shopCategory || "") +
      '" data-seller-kind="' +
      escapeHtml(biz.sellerKind || "") +
      '">' +
      '<div class="hire-business-head">' +
      '<img class="hire-business-avatar" src="' +
      escapeHtml(biz.avatar) +
      '" alt="" width="52" height="52" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
      '<div class="hire-business-meta">' +
      '<span class="hire-shop-seller-badge">' +
      escapeHtml(sellerBadge) +
      "</span>" +
      '<h3 class="hire-business-name">' +
      '<a class="hire-shop-name-link" href="' +
      escapeHtml(profileUrl) +
      '">' +
      escapeHtml(biz.name) +
      "</a></h3>" +
      '<p class="hire-business-address">' +
      escapeHtml(biz.address) +
      "</p>" +
      '<span class="hire-business-distance">' +
      escapeHtml(biz.distance) +
      " away</span>" +
      "</div></div>" +
      (biz.bio && !searchMode
        ? '<p class="hire-shop-bio">' + escapeHtml(biz.bio.slice(0, 120)) + (biz.bio.length > 120 ? "..." : "") + "</p>"
        : "") +
      productSection +
      '<div class="hire-business-foot hire-shop-foot">' +
      '<span class="hire-business-rating" aria-label="Rating ' +
      biz.rating +
      ' out of 5">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>' +
      biz.rating.toFixed(1) +
      " (" +
      biz.reviews +
      ")" +
      "</span>" +
      "<span>" +
      escapeHtml(biz.hours) +
      "</span>" +
      "</div>" +
      '<div class="hire-shop-actions">' +
      '<a class="btn btn-ghost hire-shop-profile-btn" href="' +
      escapeHtml(profileUrl) +
      '">View store</a>' +
      '<a class="btn btn-primary hire-shop-buy-btn" href="' +
      escapeHtml(profileUrl) +
      '">Shop now</a>' +
      "</div></li>"
    );
  }

  function businessCardHtml(row, allItems) {
    return shopCardHtml(row, allItems);
  }

  function renderGoodsBidSellers() {
    if (!els.bidSellerPanel) return;
    var isGoodsBid =
      state.mode === "post" && state.bidType === "good" && state.bidStep2Complete;
    els.bidSellerPanel.hidden = !isGoodsBid;
    if (!isGoodsBid) return;

    var draft = loadBidDraft();
    var supplierData = filteredSuppliersForGoodsBid(draft);
    var results = supplierData.results;
    var terms = supplierData.terms;
    var equipmentBid = isEquipmentGoodsBid(draft);

    if (els.bidSellerTitle) {
      els.bidSellerTitle.textContent = equipmentBid
        ? "Sprayer dealers across America"
        : "Bulk suppliers in your search area";
    }

    if (els.bidSellerSummary) {
      els.bidSellerSummary.textContent = equipmentBid
        ? results.length +
          " dealer" +
          (results.length === 1 ? "" : "s") +
          " across America that can quote on " +
          terms.join(" and ") +
          "."
        : results.length +
          " supplier" +
          (results.length === 1 ? "" : "s") +
          " near you that can supply " +
          terms.join(" and ") +
          " in bulk.";
    }

    if (!els.bidSellerGrid) return;
    if (!results.length) {
      els.bidSellerGrid.innerHTML = isEquipmentGoodsBid(draft)
        ? '<li class="hire-empty-inline">No sprayer dealers matched this bid yet.</li>'
        : '<li class="hire-empty-inline">No bulk flour or rice suppliers found in this area yet.</li>';
      return;
    }

    els.bidSellerGrid.innerHTML = results
      .map(function (row) {
        return businessSellerCardHtml(row);
      })
      .join("");
  }

  function syncActiveChips(container, attr, activeId) {
    if (!container) return false;
    var buttons = container.querySelectorAll("[" + attr + "]");
    if (!buttons.length) return false;
    for (var i = 0; i < buttons.length; i++) {
      var btn = buttons[i];
      var on = btn.getAttribute(attr) === activeId;
      btn.classList.toggle("is-active", on);
      if (on) btn.setAttribute("aria-pressed", "true");
      else btn.removeAttribute("aria-pressed");
    }
    return true;
  }

  function renderShopCategories() {
    if (!els.shopCategories) return;
    if (syncActiveChips(els.shopCategories, "data-shop-category", state.shopCategory)) return;
    els.shopCategories.innerHTML = SHOP_CATEGORIES.map(function (cat) {
      var active = cat.id === state.shopCategory ? " is-active" : "";
      return (
        '<button type="button" class="hire-cat-chip' +
        active +
        '" data-shop-category="' +
        escapeHtml(cat.id) +
        '">' +
        escapeHtml(cat.label) +
        "</button>"
      );
    }).join("");
  }

  function renderServiceCategories() {
    if (!els.serviceCategories) return;
    if (syncActiveChips(els.serviceCategories, "data-service-category", state.category)) return;
    els.serviceCategories.innerHTML = CATEGORIES.map(function (cat) {
      var active = cat.id === state.category ? " is-active" : "";
      return (
        '<button type="button" class="hire-cat-chip' +
        active +
        '" data-service-category="' +
        escapeHtml(cat.id) +
        '">' +
        escapeHtml(cat.label) +
        "</button>"
      );
    }).join("");
  }

  function renderShopSellerTypes() {
    if (!els.shopSellerTypes) return;
    if (syncActiveChips(els.shopSellerTypes, "data-shop-seller", state.shopSellerType)) return;
    els.shopSellerTypes.innerHTML = SHOP_SELLER_TYPES.map(function (type) {
      var active = type.id === state.shopSellerType ? " is-active" : "";
      return (
        '<button type="button" class="hire-shop-seller-chip' +
        active +
        '" data-shop-seller="' +
        escapeHtml(type.id) +
        '">' +
        escapeHtml(type.label) +
        "</button>"
      );
    }).join("");
  }

  function renderRentalCategories() {
    if (!els.rentalCategories) return;
    if (syncActiveChips(els.rentalCategories, "data-rental-category", state.rentalCategory)) return;
    els.rentalCategories.innerHTML = RENTAL_CATEGORIES.map(function (cat) {
      var active = cat.id === state.rentalCategory ? " is-active" : "";
      return (
        '<button type="button" class="hire-cat-chip' +
        active +
        '" data-rental-category="' +
        escapeHtml(cat.id) +
        '">' +
        escapeHtml(cat.label) +
        "</button>"
      );
    }).join("");
  }

  function rentalCatalogKey() {
    return state.rentalSort + "~" + searchAreaKey();
  }

  function tryFilterRentalCards() {
    if (!els.rentalGrid || !els.rentalSummary || !els.rentalEmpty || state.rentalQuery.trim()) return false;
    if (els.rentalGrid.getAttribute("data-catalog-key") !== rentalCatalogKey()) return false;
    var cards = els.rentalGrid.querySelectorAll(".hire-rental-card");
    if (!cards.length) return false;
    var visible = 0;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var show =
        state.rentalCategory === "all" ||
        card.getAttribute("data-rental-category") === state.rentalCategory;
      if (card.hidden !== !show) card.hidden = !show;
      if (show) visible += 1;
    }
    if (!visible && state.rentalCategory !== "all") return false;
    if (!visible) {
      els.rentalSummary.textContent = "";
      els.rentalEmpty.hidden = false;
      els.rentalEmpty.textContent =
        "No rentals match your filters in this area. Try a different category or expand your search radius.";
    } else {
      els.rentalEmpty.hidden = true;
      var results = filteredRentalListings().results;
      var smallCount = 0;
      var largeCount = 0;
      var veryLargeCount = 0;
      results.forEach(function (item) {
        if (item.size === "small") smallCount += 1;
        else if (item.size === "large") largeCount += 1;
        else if (item.size === "very-large") veryLargeCount += 1;
      });
      els.rentalSummary.textContent =
        results.length +
        " rentals near you · " +
        smallCount +
        " small · " +
        largeCount +
        " large · " +
        veryLargeCount +
        " very large";
    }
    if (state.mode === "rental") syncMap();
    return true;
  }

  function renderRentals() {
    if (!els.rentalGrid || !els.rentalSummary || !els.rentalEmpty) return;
    if (tryFilterRentalCards()) return;
    var data = filteredRentalListings();
    var results = data.results;

    if (!results.length) {
      els.rentalSummary.textContent = "";
      els.rentalGrid.innerHTML = "";
      els.rentalEmpty.hidden = false;
      if (state.rentalQuery.trim()) {
        els.rentalEmpty.textContent =
          'No rentals match "' +
          state.rentalQuery.trim() +
          '" in your area. Try another keyword or expand your search radius.';
      } else {
        els.rentalEmpty.textContent =
          "No rentals match your filters in this area. Try a different category or expand your search radius.";
      }
      els.rentalGrid.removeAttribute("data-catalog-key");
      if (state.mode === "rental") syncMap();
      return;
    }

    els.rentalEmpty.hidden = true;
    var smallCount = results.filter(function (item) {
      return item.size === "small";
    }).length;
    var largeCount = results.filter(function (item) {
      return item.size === "large";
    }).length;
    var veryLargeCount = results.filter(function (item) {
      return item.size === "very-large";
    }).length;
    els.rentalSummary.textContent =
      results.length +
      " rentals near you · " +
      smallCount +
      " small · " +
      largeCount +
      " large · " +
      veryLargeCount +
      " very large";
    els.rentalGrid.innerHTML = results.map(rentalListingCardHtml).join("");
    if (!state.rentalQuery.trim() && state.rentalCategory === "all") {
      els.rentalGrid.setAttribute("data-catalog-key", rentalCatalogKey());
    } else {
      els.rentalGrid.removeAttribute("data-catalog-key");
    }
    if (state.mode === "rental") syncMap();
  }

  function shopCatalogKey() {
    return state.shopSort + "~" + searchAreaKey();
  }

  function tryFilterShopCards() {
    if (!els.businessGrid) return false;
    if (
      state.shopQuery.trim() ||
      state.shopSearchKind ||
      activeProductSearchTerms().length
    ) {
      return false;
    }
    if (els.businessGrid.getAttribute("data-catalog-key") !== shopCatalogKey()) return false;
    var cards = els.businessGrid.querySelectorAll(".hire-shop-card");
    if (!cards.length) return false;
    var visible = 0;
    var individuals = 0;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var catOk =
        state.shopCategory === "all" ||
        card.getAttribute("data-shop-category") === state.shopCategory;
      var seller = card.getAttribute("data-seller-kind") || "";
      var sellerOk = state.shopSellerType === "all" || seller === state.shopSellerType;
      var show = catOk && sellerOk;
      if (card.hidden !== !show) card.hidden = !show;
      if (!show) continue;
      visible += 1;
      if (seller === "individual") individuals += 1;
    }
    if (els.productsEmpty) els.productsEmpty.hidden = visible !== 0;
    if (els.productsSummary) {
      if (!visible) {
        els.productsSummary.textContent = "";
        if (els.productsEmpty) {
          els.productsEmpty.textContent =
            "No sellers match your filters in this area. Try a different category or expand your search radius.";
        }
      } else {
        els.productsSummary.textContent =
          visible +
          " seller" +
          (visible === 1 ? "" : "s") +
          " near you" +
          (individuals
            ? " · " + individuals + " individual" + (individuals === 1 ? "" : "s")
            : "");
      }
    }
    if (state.mode === "products") syncMap();
    return true;
  }

  function renderBusinesses() {
    if (!els.businessGrid) return;
    if (tryFilterShopCards()) return;
    var data = filteredShopBusinesses();
    var results = data.results;
    var items = data.items;
    var hasProductSearch = items.length > 0;

    if (!results.length) {
      els.productsSummary.textContent = "";
      els.businessGrid.innerHTML = "";
      els.productsEmpty.hidden = false;
      if (hasProductSearch) {
        els.productsEmpty.textContent =
          'No sellers in your area carry "' +
          items.join('", "') +
          '". Try different items or expand your search radius.';
      } else if (state.shopSearchKind === "business" && state.shopQuery.trim()) {
        els.productsEmpty.textContent =
          "No " +
          state.shopQuery.trim() +
          " locations in your search area. Try another name or expand your search radius.";
      } else if (state.shopQuery.trim()) {
        els.productsEmpty.textContent =
          'No sellers match "' +
          state.shopQuery.trim() +
          '" in your area. Try another keyword or expand your search radius.';
      } else {
        els.productsEmpty.textContent =
          "No sellers match your filters in this area. Try a different category or expand your search radius.";
      }
      els.businessGrid.removeAttribute("data-catalog-key");
      if (state.mode === "products") syncMap();
      return;
    }

    els.productsEmpty.hidden = true;
    var businessCount = results.length;
    var individualCount = results.filter(function (row) {
      return row.business.sellerKind === "individual";
    }).length;

    if (data.mode === "search") {
      var fullMatch = results.filter(function (r) {
        return r.score === items.length;
      }).length;
      els.productsSummary.textContent =
        businessCount +
        " seller" +
        (businessCount === 1 ? "" : "s") +
        " in your area" +
        (fullMatch
          ? " · " +
            fullMatch +
            " carry all " +
            items.length +
            " item" +
            (items.length === 1 ? "" : "s")
          : "");
    } else if (data.mode === "business") {
      var brandLabel = data.brandQuery || state.shopQuery.trim();
      els.productsSummary.textContent =
        businessCount +
        " " +
        brandLabel.charAt(0).toUpperCase() +
        brandLabel.slice(1) +
        " location" +
        (businessCount === 1 ? "" : "s") +
        " in your search area";
    } else {
      els.productsSummary.textContent =
        businessCount +
        " seller" +
        (businessCount === 1 ? "" : "s") +
        " near you" +
        (individualCount
          ? " · " + individualCount + " individual" + (individualCount === 1 ? "" : "s")
          : "");
    }

    els.businessGrid.innerHTML = results
      .map(function (row) {
        return shopCardHtml(row, items);
      })
      .join("");
    if (
      data.mode === "browse" &&
      !state.shopQuery.trim() &&
      state.shopCategory === "all" &&
      state.shopSellerType === "all"
    ) {
      els.businessGrid.setAttribute("data-catalog-key", shopCatalogKey());
    } else {
      els.businessGrid.removeAttribute("data-catalog-key");
    }

    if (state.mode === "products") syncMap();
  }

  /* ----------------------------------------------------- nearby map sync */

  var mapInited = false;
  var mapSyncFrame = 0;
  var lastMapHomeKey = null;

  function mapHomeKey(home) {
    if (!home || !Number.isFinite(home.lat) || !Number.isFinite(home.lng)) return null;
    return home.lat.toFixed(5) + "," + home.lng.toFixed(5);
  }

  function hasSearchAreaChosen() {
    var api = window.StarlingBusinessMap;
    if (!api || !api.getHome) return false;
    return !!mapHomeKey(api.getHome());
  }

  function mapCollapseSummaryText() {
    var summary = $("hireMapSummary");
    if (summary && summary.textContent) return summary.textContent;
    var api = window.StarlingBusinessMap;
    if (!api || !api.getHome) return "Set your home location and search radius";
    var home = api.getHome();
    if (!home) return "Tap to set your home location and radius";
    var area = api.getSearchArea ? api.getSearchArea() : null;
    var place = home.label || "Your location";
    if (area && area.mode === "country") {
      return place + " · " + (area.country || "entire country");
    }
    if (area && area.mode === "world") return "Worldwide search";
    if (area && area.mode === "distance" && area.radiusKm != null) {
      return place + " · within " + area.radiusKm + " km";
    }
    return place;
  }

  function updateMapPanelCollapseUI() {
    var panel = els.mapPanel;
    var toggle = els.mapCollapseToggle;
    if (!panel || panel.hidden || !toggle) return;

    if (state.mapAreaExpanded === null) {
      state.mapAreaExpanded = false;
    }

    var expanded = !!state.mapAreaExpanded;
    panel.classList.toggle("is-collapsed", !expanded);
    toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    toggle.setAttribute(
      "aria-label",
      expanded ? "Collapse search area" : "Expand search area to change location or radius"
    );

    if (els.mapCollapseSummary) {
      els.mapCollapseSummary.textContent = mapCollapseSummaryText();
    }
  }

  function handleSearchAreaHomeChange(event) {
    var api = window.StarlingBusinessMap;
    var home = api && api.getHome ? api.getHome() : null;
    var key = mapHomeKey(home);
    var keepOpen = !!(event && event.detail && event.detail.keepMapOpen);
    if (key && key !== lastMapHomeKey && !keepOpen) {
      state.mapAreaExpanded = false;
    }
    lastMapHomeKey = key;
    updateMapPanelCollapseUI();
  }

  function proMapDetailHtml(pro) {
    var lead = isOrganization(pro)
      ? "Company · " + (pro.network || "Kaspa")
      : "$" + pro.rate + "/hr · " + pro.rating.toFixed(1) + " ★";
    var access =
      isOrganization(pro) && pro.services && pro.services[0]
        ? '<br><a href="' +
          escapeHtml(pro.services[0].href) +
          '" target="_blank" rel="noopener noreferrer">Open service</a>'
        : "";
    return (
      escapeHtml(lead) +
      " · " +
      escapeHtml(categoryLabel(pro.category)) +
      access +
      '<br><a href="' +
      escapeHtml(proProfileUrl(pro.id)) +
      '">View profile</a>'
    );
  }

  function bizMapDetailHtml(biz) {
    var typeLabel = businessSupplierTypeLabel(biz.supplierType);
    return (
      '<div class="bizmap-popup-biz bizmap-popup-biz--compact">' +
      '<img class="bizmap-popup-logo" src="' +
      escapeHtml(biz.avatar) +
      '" alt="" width="40" height="40" loading="lazy" decoding="async" />' +
      '<div class="bizmap-popup-biz-body">' +
      (typeLabel
        ? '<span class="bizmap-popup-type">' + escapeHtml(typeLabel) + "</span>"
        : "") +
      "<p>" +
      biz.rating.toFixed(1) +
      " â˜… (" +
      biz.reviews +
      ") · " +
      escapeHtml(biz.hours) +
      "</p>" +
      '<a href="' +
      escapeHtml(businessProfileUrl(biz.id)) +
      '">View company profile</a></div></div>'
    );
  }

  function buildProItems(proList) {
    var source = proList || PROFESSIONALS;
    return source.map(function (pro) {
      var item = {
        id: pro.id,
        kind: "pro",
        name: pro.name,
        subtitle: pro.title,
        detailHtml: proMapDetailHtml(pro),
      };
      if (typeof pro.distanceKm === "number") {
        item.distanceKm = pro.distanceKm;
      }
      return item;
    });
  }

  function buildBusinessItems(businessList) {
    var source = businessList || LOCAL_BUSINESSES;
    return source.map(function (biz) {
      return {
        id: biz.id,
        kind: "biz",
        name: biz.name,
        subtitle: biz.address,
        lat: biz.lat,
        lng: biz.lng,
        country: biz.country,
        distanceKm:
          typeof biz.distanceKm === "number"
            ? biz.distanceKm
            : parseFloat(String(biz.distance).replace(/[^0-9.]/g, "")) || null,
        detailHtml: bizMapDetailHtml(biz),
      };
    });
  }

  function syncMap() {
    if (mapSyncFrame) return;
    mapSyncFrame = requestAnimationFrame(function () {
      mapSyncFrame = 0;
      syncMapNow();
    });
  }

  function syncMapNow() {
    if (!window.StarlingBusinessMap) return;
    var panel = $("hireMapPanel");
    var title = $("hireMapTitle");

    if (state.mode === "offer") {
      if (panel) panel.hidden = true;
      return;
    }

    var inBidStep3 = state.mode === "post" && !!state.bidType && state.bidStep2Complete;
    var taxiStep3 =
      inBidStep3 && state.bidType === "service" && isTaxiQuery(state.query);
    if (state.mode === "post" && (!state.bidType || !state.bidStep2Complete || taxiStep3)) {
      if (panel) panel.hidden = true;
      updateBidStep3UI();
      return;
    }

    var revealMap = !!(panel && panel.hidden);
    if (panel) panel.hidden = false;

    if (!mapInited) {
      window.StarlingBusinessMap.init({
        mapId: "hireMapCanvas",
        searchId: "hireMapSearch",
        searchResultsId: "hireMapSearchResults",
        locateId: "hireMapLocate",
        radiusId: "hireMapRadius",
        radiusSliderId: "hireMapRadiusSlider",
        radiusValueId: "hireMapRadiusValue",
        presetAddId: "hireMapPresetAdd",
        presetPickerId: "hireMapPresetPicker",
        presetPickerListId: "hireMapPresetPickerList",
        customPresetListId: "hireMapCustomPresetList",
        savePresetBtnId: "hireMapSavePreset",
        savePresetPanelId: "hireMapPresetSave",
        savePresetLabelId: "hireMapPresetLabel",
        savePresetDraftId: "hireMapPresetDraft",
        savePresetDraftEmptyId: "hireMapPresetDraftEmpty",
        savePresetCancelId: "hireMapPresetSaveCancel",
        savePresetConfirmId: "hireMapPresetSaveConfirm",
        hintId: "hireMapHint",
        summaryId: "hireMapSummary",
        itemNoun: "professional",
      });
      mapInited = true;
      var initialHome = window.StarlingBusinessMap.getHome
        ? window.StarlingBusinessMap.getHome()
        : null;
      lastMapHomeKey = mapHomeKey(initialHome);
      if (state.mapAreaExpanded === null) {
        state.mapAreaExpanded = false;
      }
    }

    if (revealMap) window.StarlingBusinessMap.refresh();

    updateBidStep3UI();

    if (state.mode === "products") {
      if (title) title.textContent = "Sellers near you";
      var shopData = filteredShopBusinesses();
      var bizIds = shopData.results.map(function (row) {
        return row.business.id;
      });
      window.StarlingBusinessMap.update({
        items: buildBusinessItems(),
        highlightIds: bizIds,
        itemNoun: "seller",
        itemNounPlural: "sellers",
        viewKey: "sellers",
        refit: revealMap,
      });
    } else if (state.mode === "rental") {
      if (title) title.textContent = "Rentals near you";
      var rentalData = filteredRentalListings();
      var rentalIds = rentalData.results.map(function (listing) {
        return listing.id;
      });
      window.StarlingBusinessMap.update({
        items: buildRentalMapItems(state.rentalQuery.trim() ? rentalData.results : RENTAL_LISTINGS),
        highlightIds: rentalIds,
        itemNoun: "rental",
        itemNounPlural: "rentals",
        viewKey: "rentals",
        refit: revealMap,
      });
    } else if (state.mode === "post") {
      if (title) {
        var equipmentPostBid = state.bidType === "good" && isEquipmentGoodsBid(loadBidDraft());
        title.textContent =
          state.bidType === "good"
            ? equipmentPostBid
              ? "Dealers who can bid on your equipment"
              : "Sellers who can bid in your region"
            : "Professionals who can bid in your region";
      }
      var draft = loadBidDraft();
      if (state.bidType === "good") {
        var supplierData = filteredSuppliersForGoodsBid(draft);
        var suppliers = supplierData.results.map(function (row) {
          return row.business;
        });
        var terms = supplierData.terms;
        var highlightIds = supplierData.results
          .filter(function (row) {
            return row.score === terms.length;
          })
          .map(function (row) {
            return row.business.id;
          });
        if (!highlightIds.length) {
          highlightIds = suppliers.map(function (biz) {
            return biz.id;
          });
        }
        window.StarlingBusinessMap.update({
          items: buildBusinessItems(suppliers),
          highlightIds: highlightIds,
          itemNoun: "seller",
          itemNounPlural: "sellers",
          viewKey: "bid-sellers",
          refit: revealMap,
        });
        renderGoodsBidSellers();
      } else {
        var mapPros = PROFESSIONALS;
        var proHighlightIds = [];
        if (isBarberBid(draft)) {
          mapPros = barberPros();
          proHighlightIds = mapPros.map(function (pro) {
            return pro.id;
          });
        } else if (isRefrigeratorRepairBid(draft)) {
          mapPros = refrigeratorRepairPros();
          proHighlightIds = mapPros.map(function (pro) {
            return pro.id;
          });
        }
        window.StarlingBusinessMap.update({
          items: buildProItems(mapPros),
          highlightIds: proHighlightIds,
          itemNoun: "professional",
          itemNounPlural: "professionals",
          viewKey: "bid-pros",
          refit: revealMap,
        });
        renderGoodsBidSellers();
      }
    } else {
      if (title) title.textContent = "Services near you";
      var proIds = filteredPros().map(function (pro) {
        return pro.id;
      });
      window.StarlingBusinessMap.update({
        items: buildProItems(),
        highlightIds: proIds,
        itemNoun: "professional",
        viewKey: "pros",
        refit: revealMap,
      });
    }

    updateMapPanelCollapseUI();
  }

  function collectProductItems() {
    if (!els.productList) return;
    var chips = els.productList.querySelectorAll(".hire-product-chip-text");
    if (chips.length) {
      state.productItems = [];
      chips.forEach(function (span) {
        state.productItems.push(span.textContent);
      });
      return;
    }
    var inputs = els.productList.querySelectorAll(".hire-product-input");
    if (!inputs.length) return;
    state.productItems = [];
    inputs.forEach(function (input) {
      state.productItems.push(String(input.value || "").trim() === "" ? "" : input.value);
    });
  }

  function updateHeroShoppingListUI() {
    var hasItems = state.productItems.some(function (s) {
      return String(s).trim();
    });
    if (els.heroShoppingList) els.heroShoppingList.hidden = !hasItems;
  }

  function renderProductRows() {
    if (!els.productList) return;
    var items = state.productItems.filter(function (s) {
      return String(s).trim();
    });
    if (!items.length) {
      els.productList.innerHTML = "";
      updateHeroShoppingListUI();
      return;
    }
    els.productList.innerHTML = items
      .map(function (value, index) {
        return (
          '<li class="hire-product-chip">' +
          '<span class="hire-product-chip-text">' +
          escapeHtml(value) +
          "</span>" +
          '<button type="button" class="hire-product-chip-remove" data-index="' +
          index +
          '" aria-label="Remove ' +
          escapeHtml(value) +
          '">&times;</button>' +
          "</li>"
        );
      })
      .join("");
    updateHeroShoppingListUI();
  }

  function syncShoppingListCompare() {
    collectProductItems();
    state.productSearch = state.productItems
      .map(function (s) {
        return String(s).trim();
      })
      .filter(Boolean);
    state.shopSearchKind = null;
    state.shopQuery = "";
    renderBusinesses();
  }

  function addQueryToShoppingList() {
    var q = els.shopQueryInput ? els.shopQueryInput.value.trim() : "";
    if (!q) return;
    collectProductItems();
    var terms = state.productItems
      .map(function (s) {
        return String(s).trim();
      })
      .filter(Boolean);
    if (terms.indexOf(q) === -1) terms.push(q);
    state.productItems = terms;
    if (els.shopQueryInput) els.shopQueryInput.value = "";
    renderProductRows();
    syncShoppingListCompare();
    maybeRefreshBidTitleFromSearch();
    if (els.productsPanel && state.mode === "products") {
      els.productsPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function removeProductRow(index) {
    collectProductItems();
    state.productItems.splice(index, 1);
    renderProductRows();
    syncShoppingListCompare();
    maybeRefreshBidTitleFromSearch();
  }

  function runShopSearch() {
    collectProductItems();
    var q = els.shopQueryInput ? els.shopQueryInput.value.trim() : "";
    if (state.mode === "rental") {
      state.rentalQuery = q;
      renderRentals();
      if (els.rentalPanel && q) {
        els.rentalPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      syncMap();
      return;
    }
    state.shopQuery = q;
    state.shopSearchKind = q ? detectShopSearchKind(q) : null;

    var listTerms = state.productItems
      .map(function (s) {
        return String(s).trim();
      })
      .filter(Boolean);

    if (state.shopSearchKind === "goods" && q) {
      var merged = listTerms.slice();
      if (merged.indexOf(q) === -1) merged.push(q);
      state.productSearch = merged;
    } else {
      state.productSearch = listTerms;
    }

    renderProductRows();
    renderBusinesses();
    if (els.productsPanel && (q || state.productSearch.length)) {
      els.productsPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function runProductSearch() {
    if (els.shopQueryInput) els.shopQueryInput.value = "";
    syncShoppingListCompare();
    if (els.productsPanel && state.productSearch.length) {
      els.productsPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function updateHeroSearch(mode) {
    var products = mode === "products";
    var rental = mode === "rental";
    var catalog = products || rental;
    if (els.searchForm) els.searchForm.hidden = catalog;
    if (els.productSearchWrap) els.productSearchWrap.hidden = !catalog;
    if (els.shopAddItem) els.shopAddItem.hidden = rental;
    document.body.classList.toggle("hire-page--shopping", products);
    document.body.classList.toggle("hire-page--rental", rental);
    if (els.shopQueryInput) {
      els.shopQueryInput.placeholder = rental
        ? "Search tools, equipment, trailers, party gear…"
        : "Search stores, merchants, or products…";
      if (rental) els.shopQueryInput.value = state.rentalQuery || "";
      else if (products) els.shopQueryInput.value = state.shopQuery || "";
    }
    var shopHint = $("hireShopSearchHint");
    if (shopHint) {
      shopHint.innerHTML = rental
        ? "Search rentals near you — tools, machinery, trailers, and more."
        : 'Search a business to see nearby locations, or press <strong>+</strong> to add goods to your list.';
    }
    var lede = document.querySelector(".hire-hero-lede");
    var h1 = document.querySelector(".hire-hero h1");
    if (lede) {
      lede.textContent = rental
        ? "Search local businesses for equipment, tools, and gear available to rent by the day or week."
        : products
          ? "Browse local businesses and individual sellers near you. Fixed buy-now prices - no bidding."
          : "Search vetted freelancers and local pros for any project-or post a job and let qualified professionals come to you.";
    }
    if (h1) {
      h1.textContent = rental
        ? "Rent what you need nearby."
        : products
          ? "Shop local. Buy from businesses near you."
          : "Find professionals. Post jobs. Get bids.";
    }
    syncQuickSearch();
  }

  function syncQuickSearch() {
    var nav = $("hireQuickSearch");
    if (!nav) return;
    var catalog = state.mode === "products" || state.mode === "rental";
    var current = catalog
      ? (els.shopQueryInput && els.shopQueryInput.value) || ""
      : (els.queryInput && els.queryInput.value) || state.query || "";
    current = String(current).trim().toLowerCase();
    nav.querySelectorAll("[data-quick-search]").forEach(function (btn) {
      var term = (btn.getAttribute("data-quick-search") || "").toLowerCase();
      var on = term && term === current;
      btn.classList.toggle("is-active", on);
      if (on) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });
  }

  function populateJobCategories(bidType) {
    categorySelectContext = bidType === "good" ? "good" : "post-service";
    populateCategorySelect(categorySelectContext);
  }

  function showLocationOnBidFromDraft(draft) {
    return !draft || draft.showLocationOnBid !== false;
  }

  function syncShowLocationCheckbox() {
    if (!els.bidShowLocation) return;
    var draft = loadBidDraft();
    els.bidShowLocation.checked = showLocationOnBidFromDraft(draft);
  }

  function persistShowLocationPref() {
    if (!els.bidShowLocation) return;
    var draft = loadBidDraft();
    if (!draft) return;
    draft.showLocationOnBid = !!els.bidShowLocation.checked;
    saveBidDraft(draft);
  }

  function updateBidStep3UI() {
    var inBidStep3 = state.mode === "post" && !!state.bidType && state.bidStep2Complete;
    var taxiStep3 = inBidStep3 && state.bidType === "service" && isTaxiQuery(state.query);

    if (els.bidStep3Wrap) els.bidStep3Wrap.hidden = !inBidStep3 || taxiStep3;
    if (els.bidPostWrap) els.bidPostWrap.hidden = !inBidStep3 || taxiStep3;
    if (els.mapPanel) {
      els.mapPanel.classList.toggle("is-bid-step-3", inBidStep3 && !taxiStep3);
      if (taxiStep3) els.mapPanel.hidden = true;
    }
    if (inBidStep3 && !taxiStep3) {
      state.mapAreaExpanded = true;
      updateMapPanelCollapseUI();
    }

    if (state.mode !== "post") {
      if (els.bidSellerPanel) els.bidSellerPanel.hidden = true;
      return;
    }

    if (!inBidStep3 || taxiStep3) {
      if (els.bidDistanceControls) els.bidDistanceControls.hidden = false;
      if (els.bidSellerPanel) els.bidSellerPanel.hidden = true;
      if (taxiStep3) return;
      var sliderRow = $("hireMapRadiusSlider") && $("hireMapRadiusSlider").closest(".bizmap-radius-slider-row");
      var presetRow = $("hireMapRadius") && $("hireMapRadius").closest(".bizmap-radius-row");
      if (sliderRow) sliderRow.hidden = false;
      if (presetRow) presetRow.hidden = false;
      return;
    }

    if (els.bidDistanceControls) els.bidDistanceControls.hidden = false;
    syncShowLocationCheckbox();
    renderGoodsBidSellers();

    var hint = $("hireMapHint");
    if (hint) {
      hint.textContent =
        "Set your location and choose how far to search. Results within your radius are shown on the map.";
    }

    if (els.bidPostLede) {
      els.bidPostLede.textContent =
        state.bidType === "good"
          ? "When your search area looks right, post the bid so local sellers can submit offers."
          : "When your search area looks right, post the bid so professionals can submit offers.";
    }
  }

  function postBidFromDraft() {
    var draft = loadBidDraft();
    if (!draft || !draft.title) return false;

    var home =
      window.StarlingBusinessMap && window.StarlingBusinessMap.getHome
        ? window.StarlingBusinessMap.getHome()
        : null;
    var summaryEl = $("hireMapSummary");
    var scopeLabel = summaryEl ? String(summaryEl.textContent || "").trim() : "";

    persistShowLocationPref();

    var job = {
      id: "job-" + Date.now(),
      bidType: draft.bidType || state.bidType || "service",
      title: draft.title,
      targetProfessional: draft.targetProfessional || "",
      supplierTypes: draft.supplierTypes || [],
      category: draft.category,
      description: draft.description,
      budget: draft.budget || 0,
      deadline: draft.deadline || "",
      remote: !!draft.remote,
      showLocationOnBid: showLocationOnBidFromDraft(loadBidDraft()),
      postedAt: new Date().toISOString(),
      searchArea: {
        homeLabel: home ? home.label : "",
        scopeLabel: scopeLabel,
      },
      offers: [],
    };

    stampJobTeamContext(job);

    if (isBarberBid(draft)) {
      job.offers = generateOffersFromPros(job, barberPros().slice(0, 3));
    } else if (isRefrigeratorRepairBid(draft)) {
      job.offers = generateOffersFromPros(job, refrigeratorRepairPros().slice(0, 3));
    } else if (isGoodsBid(draft)) {
      var businesses = businessesForGoodsBid(draft);
      if (businesses.length) {
        job.offers = generateOffersFromBusinesses(job, businesses);
      }
    }

    var jobs = loadJobs();
    jobs.unshift(job);
    saveJobs(jobs);
    if (job.teamId) syncBidOffersToTeamAnnouncements(job.teamId);
    clearBidDraft();
    state.bidStep2Complete = false;
    state.bidType = null;
    window.location.href = bidUrl(job.id);
    return true;
  }

  function advanceToBidStep3() {
    state.bidStep2Complete = true;
    updateBidFlow();
    syncMap();
    if (els.bidStep3Wrap) {
      els.bidStep3Wrap.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (els.mapPanel) {
      els.mapPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function formatSupplierTypes(types) {
    return (types || [])
      .map(function (id) {
        return SUPPLIER_TYPE_LABELS[id] || id;
      })
      .join(", ");
  }

  function serviceBidTitleSearchTerm() {
    if (state.query.trim()) return state.query.trim();
    if (els.queryInput && els.queryInput.value.trim()) {
      return els.queryInput.value.trim();
    }
    return "";
  }

  function goodsBidTitleSearchTerm() {
    collectProductItems();
    var productTerms = (state.productItems || [])
      .map(function (s) {
        return String(s).trim();
      })
      .filter(Boolean);
    if (productTerms.length) return productTerms.join(", ");
    if (state.shopQuery.trim()) return state.shopQuery.trim();
    if (els.shopQueryInput && els.shopQueryInput.value.trim()) {
      return els.shopQueryInput.value.trim();
    }
    return "";
  }

  function bidTitleSearchTerm(bidType) {
    bidType = bidType || state.bidType || "service";
    var term = bidType === "good" ? goodsBidTitleSearchTerm() : serviceBidTitleSearchTerm();
    if (!term && bidType === "good") {
      term = serviceBidTitleSearchTerm();
    }
    return term;
  }

  function applyBidTitleFromSearch(options) {
    options = options || {};
    if (!els.bidTitle) return;
    var term = bidTitleSearchTerm(state.bidType);
    if (!term) return;
    term = term.slice(0, 120);
    var current = els.bidTitle.value.trim();
    if (!options.force && current && current !== lastAutoBidTitle) return;
    els.bidTitle.value = term;
    lastAutoBidTitle = term;
  }

  function maybeRefreshBidTitleFromSearch() {
    if (state.mode !== "post" || !state.bidType || state.bidStep2Complete) return;
    applyBidTitleFromSearch();
  }

  function deadlineFromFormData(fd) {
    var mode = String(fd.get("deadlineMode") || "asap");
    if (mode === "date") {
      return String(fd.get("deadline") || "").trim();
    }
    return "asap";
  }

  function updateDeadlineFieldState() {
    if (!els.deadlineDateWrap || !els.jobForm) return;
    var modeInput = els.jobForm.querySelector('input[name="deadlineMode"]:checked');
    var isDate = modeInput && modeInput.value === "date";
    els.deadlineDateWrap.hidden = !isDate;
    if (els.deadlineDate) {
      els.deadlineDate.required = false;
      if (!isDate) els.deadlineDate.value = "";
    }
  }

  function bindDeadlineField() {
    if (!els.jobForm) return;
    els.jobForm.addEventListener("change", function (e) {
      if (e.target && e.target.name === "deadlineMode") {
        updateDeadlineFieldState();
        if (e.target.value === "date" && els.deadlineDate) {
          els.deadlineDate.focus();
        }
      }
    });
    updateDeadlineFieldState();
  }

  function collectSupplierTypes(form) {
    var types = [];
    if (!form) return types;
    form.querySelectorAll('input[name="supplierTypes"]:checked').forEach(function (input) {
      if (input.value) types.push(input.value);
    });
    return types;
  }

  function getSupplierTypeInputs() {
    return els.jobForm
      ? els.jobForm.querySelectorAll('input[name="supplierTypes"]')
      : [];
  }

  function allSupplierTypesSelected() {
    var inputs = getSupplierTypeInputs();
    if (!inputs.length) return false;
    for (var i = 0; i < inputs.length; i++) {
      if (!inputs[i].checked) return false;
    }
    return true;
  }

  function setAllSupplierTypes(checked) {
    getSupplierTypeInputs().forEach(function (input) {
      input.checked = checked;
    });
    updateSupplierSelectAllLabel();
    if (els.supplierTypesField) els.supplierTypesField.classList.remove("is-invalid");
  }

  function updateSupplierSelectAllLabel() {
    if (!els.supplierSelectAll) return;
    els.supplierSelectAll.textContent = allSupplierTypesSelected() ? "Clear all" : "Select all";
    els.supplierSelectAll.setAttribute(
      "aria-pressed",
      allSupplierTypesSelected() ? "true" : "false"
    );
  }

  function updateBidFormForType(type) {
    var isGood = type === "good";
    var isService = type === "service";

    if (els.formLede) {
      els.formLede.textContent = isGood
        ? "Local businesses on Starling can submit bids with price and availability."
        : "Professionals on Starling can submit bids with price and timeline.";
    }

    if (els.supplierTypesField) {
      els.supplierTypesField.hidden = !isGood;
    }
    if (els.professionTypeField) {
      els.professionTypeField.hidden = !isService;
    }
    if (isGood) {
      populateJobCategories(type);
    } else {
      populateProfessionTypeSelect();
    }
    if (els.serviceOnlyOptions) {
      els.serviceOnlyOptions.hidden = isGood;
    }
    if (els.remoteField) {
      els.remoteField.hidden = isGood;
      var remoteInput = els.remoteField.querySelector('input[name="remote"]');
      if (remoteInput) remoteInput.disabled = isGood;
    }

    if (els.bidTitle) {
      els.bidTitle.placeholder = isGood
        ? "e.g. Weekly grocery staples for our co-op"
        : "e.g. QuickBooks cleanup for small co-op";
    }

    if (els.categoryLabel) {
      els.categoryLabel.textContent = isGood ? "Product category" : "Category";
    }
    if (isGood) {
      updateSupplierSelectAllLabel();
    }

    var descriptionField = els.jobForm && els.jobForm.querySelector('[name="description"]');
    if (descriptionField) {
      descriptionField.placeholder = isGood
        ? "Product details, quantities, packaging, and delivery preferences..."
        : "Scope, deliverables, and any deadlines...";
    }
  }

  function setBidType(type, options) {
    options = options || {};
    var typeChanged = state.bidType !== type;
    state.bidType = type;
    if (typeChanged && !options.keepProgress) state.bidStep2Complete = false;

    if (els.bidStep2Title) {
      els.bidStep2Title.textContent =
        type === "good" ? "Describe the good you need" : "Describe what you need";
    }

    if (els.bidTypeService) {
      els.bidTypeService.classList.toggle("is-active", type === "service");
      els.bidTypeService.setAttribute("aria-pressed", type === "service" ? "true" : "false");
    }
    if (els.bidTypeGood) {
      els.bidTypeGood.classList.toggle("is-active", type === "good");
      els.bidTypeGood.setAttribute("aria-pressed", type === "good" ? "true" : "false");
    }

    if (els.bidServiceFlow) els.bidServiceFlow.hidden = type !== "service" && type !== "good";
    if (els.bidGoodFlow) els.bidGoodFlow.hidden = true;
    updateBidFormForType(type);
    applyBidTitleFromSearch({ force: typeChanged });
    updateBidFlow();
    syncMap();
  }

  function syncBidFormFields() {
    updateBidFormForType(state.bidType);
  }

  function updateBidFlow() {
    var post = state.mode === "post";
    if (els.bidStep1) els.bidStep1.hidden = !post;

    var hasBidType = post && !!state.bidType;
    var inBidStep3 = hasBidType && state.bidStep2Complete;
    var taxiFlow =
      hasBidType && state.bidType === "service" && isTaxiQuery(state.query);
    if (els.postPanel) {
      els.postPanel.hidden = !hasBidType;
      els.postPanel.classList.toggle("is-active", hasBidType);
    }
    if (els.bidStep2Wrap) els.bidStep2Wrap.hidden = !hasBidType || inBidStep3 || taxiFlow;
    if (els.bidServiceFlow) {
      els.bidServiceFlow.hidden = !hasBidType || (inBidStep3 && !taxiFlow);
    }
    if (els.jobForm) {
      els.jobForm.hidden = taxiFlow;
    }
    syncBidFormFields();
    updateBidStep3UI();
    syncTaxiPanel();
  }

  function isTaxiQuery(query) {
    return /\btaxis?\b/i.test(String(query || ""));
  }

  function syncTaxiPanel() {
    var isTaxi =
      state.mode === "post" &&
      state.bidType === "service" &&
      isTaxiQuery(state.query);
    var step3 = isTaxi && state.bidStep2Complete;
    if (window.StarlingHireTaxi) {
      window.StarlingHireTaxi.setActive(isTaxi);
      window.StarlingHireTaxi.setOffersActive(step3, state.taxiRequest || null);
    }
  }

  function enterTaxiBid() {
    state.bidStep2Complete = false;
    state.taxiRequest = null;
    state.bidType = "service";
    if (state.mode !== "post") {
      setMode("post");
      return;
    }
    setBidType("service", { keepProgress: true });
  }

  var modePaintToken = 0;

  function paintModeContent(mode) {
    if (state.mode !== mode) return;
    if (mode === "post") renderJobs();
    if (mode === "products") {
      renderProductRows();
      renderShopCategories();
      renderShopSellerTypes();
      renderBusinesses();
    }
    if (mode === "rental") {
      renderRentalCategories();
      renderRentals();
    }
    syncMap();
  }

  function scheduleModeContent(mode) {
    var ready =
      mode === "products"
        ? !!(els.businessGrid && els.businessGrid.childElementCount)
        : mode === "rental"
          ? !!(els.rentalGrid && els.rentalGrid.childElementCount)
          : true;
    if (ready) {
      paintModeContent(mode);
      return;
    }
    var token = ++modePaintToken;
    requestAnimationFrame(function () {
      if (token !== modePaintToken || state.mode !== mode) return;
      paintModeContent(mode);
    });
  }

  function setMode(mode) {
    if (state.mode === mode) return;
    state.mode = mode;
    var browse = mode === "browse";
    var post = mode === "post";
    var products = mode === "products";
    var rental = mode === "rental";
    var offer = mode === "offer";

    if (!post) {
      state.bidType = null;
      state.bidStep2Complete = false;
      state.taxiRequest = null;
    }

    els.modeBrowse.classList.toggle("is-active", browse);
    els.modePost.classList.toggle("is-active", post);
    if (els.modeProducts) els.modeProducts.classList.toggle("is-active", products);
    if (els.modeRental) els.modeRental.classList.toggle("is-active", rental);

    els.modeBrowse.setAttribute("aria-selected", browse ? "true" : "false");
    els.modePost.setAttribute("aria-selected", post ? "true" : "false");
    if (els.modeProducts) els.modeProducts.setAttribute("aria-selected", products ? "true" : "false");
    if (els.modeRental) els.modeRental.setAttribute("aria-selected", rental ? "true" : "false");

    els.browsePanel.hidden = !browse;
    els.browsePanel.classList.toggle("is-active", browse);
    if (post && state.bidType) {
      setBidType(state.bidType, { keepProgress: true });
    } else {
      if (els.bidTypeService) {
        els.bidTypeService.classList.remove("is-active");
        els.bidTypeService.setAttribute("aria-pressed", "false");
      }
      if (els.bidTypeGood) {
        els.bidTypeGood.classList.remove("is-active");
        els.bidTypeGood.setAttribute("aria-pressed", "false");
      }
      if (els.bidServiceFlow) els.bidServiceFlow.hidden = true;
      if (els.bidGoodFlow) els.bidGoodFlow.hidden = true;
      updateBidFlow();
    }
    if (els.productsPanel) {
      els.productsPanel.hidden = !products;
      els.productsPanel.classList.toggle("is-active", products);
    }
    if (els.rentalPanel) {
      els.rentalPanel.hidden = !rental;
      els.rentalPanel.classList.toggle("is-active", rental);
    }
    els.offerPanel.hidden = !offer;
    els.offerPanel.classList.toggle("is-active", offer);

    updateHeroSearch(mode);

    if (mode !== "post") {
      updateBidStep3UI();
    }
    updateCategorySelectForMode();
    scheduleModeContent(mode);
  }

  function applyHashMode() {
    var hash = location.hash.replace("#", "");
    if (hash === "post") {
      setMode("post");
    } else if (hash === "products") {
      setMode("products");
    } else if (hash === "rental") {
      setMode("rental");
    } else if (hash === "offer") {
      setMode("offer");
    } else if (hash === "arbitrator") {
      location.replace("arbitrator.html");
    }
  }

  function bindEvents() {
    els.searchForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var wasTaxi = state.mode === "post" && isTaxiQuery(state.query);
      state.query = els.queryInput.value;
      if (isTaxiQuery(state.query)) {
        enterTaxiBid();
        syncQuickSearch();
        return;
      }
      if (wasTaxi) setMode("browse");
      renderPros();
      maybeRefreshBidTitleFromSearch();
      syncQuickSearch();
    });

    var queryTimer = 0;
    els.queryInput.addEventListener("input", function () {
      state.query = els.queryInput.value;
      if (queryTimer) clearTimeout(queryTimer);
      queryTimer = setTimeout(function () {
        queryTimer = 0;
        renderPros();
        maybeRefreshBidTitleFromSearch();
      }, 90);
    });

    if (els.jobCategory) {
      els.jobCategory.addEventListener("change", function () {
        state.category = els.jobCategory.value;
        renderServiceCategories();
        renderPros();
        syncMap();
      });
    }

    if (els.serviceCategories) {
      els.serviceCategories.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-service-category]");
        if (!btn) return;
        state.category = btn.getAttribute("data-service-category") || "all";
        if (els.jobCategory) els.jobCategory.value = state.category;
        renderServiceCategories();
        renderPros();
        syncMap();
      });
    }

    els.sortSelect.addEventListener("change", function () {
      state.sort = els.sortSelect.value;
      renderPros();
    });

    els.modeBrowse.addEventListener("click", function () {
      setMode("browse");
    });

    els.modePost.addEventListener("click", function () {
      setMode("post");
    });

    if (els.modeProducts) {
      els.modeProducts.addEventListener("click", function () {
        setMode("products");
      });
    }

    if (els.modeRental) {
      els.modeRental.addEventListener("click", function () {
        setMode("rental");
      });
    }

    if (els.bidTypeService) {
      els.bidTypeService.addEventListener("click", function () {
        setMode("post");
        setBidType("service");
      });
    }

    if (els.bidTypeGood) {
      els.bidTypeGood.addEventListener("click", function () {
        setMode("post");
        setBidType("good");
      });
    }

    if (els.mapCollapseToggle) {
      els.mapCollapseToggle.addEventListener("click", function () {
        state.mapAreaExpanded = !state.mapAreaExpanded;
        updateMapPanelCollapseUI();
        if (state.mapAreaExpanded && window.StarlingBusinessMap) {
          window.setTimeout(function () {
            window.StarlingBusinessMap.refresh();
          }, 80);
        }
      });
    }

    if (els.shopAddItem) {
      els.shopAddItem.addEventListener("click", addQueryToShoppingList);
    }

    if (els.shopSearchForm) {
      els.shopSearchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        runShopSearch();
        maybeRefreshBidTitleFromSearch();
        syncQuickSearch();
      });
    }

    var quickSearch = $("hireQuickSearch");
    if (quickSearch) {
      quickSearch.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-quick-search]");
        if (!btn) return;
        var term = btn.getAttribute("data-quick-search") || "";
        var catalog = state.mode === "products" || state.mode === "rental";
        if (catalog && els.shopQueryInput) {
          els.shopQueryInput.value = term;
          runShopSearch();
          maybeRefreshBidTitleFromSearch();
          syncQuickSearch();
          return;
        }
        if (els.queryInput) els.queryInput.value = term;
        if (els.searchForm && els.searchForm.requestSubmit) {
          els.searchForm.requestSubmit();
        }
      });
    }

    if (els.shopQueryInput) {
      els.shopQueryInput.addEventListener("input", function () {
        maybeRefreshBidTitleFromSearch();
      });
      els.shopQueryInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && e.shiftKey) {
          e.preventDefault();
          addQueryToShoppingList();
        }
      });
    }

    if (els.heroProductList) {
      els.heroProductList.addEventListener("click", function (e) {
        var btn = e.target.closest(".hire-product-chip-remove");
        if (!btn) return;
        var index = parseInt(btn.getAttribute("data-index"), 10);
        if (!isNaN(index)) removeProductRow(index);
      });
    }

    if (els.shopCategories) {
      els.shopCategories.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-shop-category]");
        if (!btn) return;
        state.shopCategory = btn.getAttribute("data-shop-category");
        renderShopCategories();
        renderBusinesses();
      });
    }

    if (els.rentalCategories) {
      els.rentalCategories.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-rental-category]");
        if (!btn) return;
        state.rentalCategory = btn.getAttribute("data-rental-category") || "all";
        renderRentalCategories();
        renderRentals();
      });
    }

    if (els.shopSellerTypes) {
      els.shopSellerTypes.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-shop-seller]");
        if (!btn) return;
        state.shopSellerType = btn.getAttribute("data-shop-seller");
        renderShopSellerTypes();
        renderBusinesses();
      });
    }

    if (els.shopSortSelect) {
      els.shopSortSelect.addEventListener("change", function () {
        state.shopSort = els.shopSortSelect.value;
        renderBusinesses();
      });
    }

    if (els.rentalSortSelect) {
      els.rentalSortSelect.addEventListener("change", function () {
        state.rentalSort = els.rentalSortSelect.value;
        renderRentals();
      });
    }

    if (els.productsPanel) {
      els.productsPanel.addEventListener("click", function (e) {
        if (e.target.closest(".hire-shop-name-link")) return;
        if (e.target.closest(".hire-shop-profile-btn")) return;
        if (e.target.closest(".hire-shop-buy-btn")) return;
        var card = e.target.closest(".hire-shop-card");
        if (!card) return;
        var bizId = card.getAttribute("data-business-id");
        if (bizId) window.location.href = businessProfileUrl(bizId);
      });
    }

    els.browsePanel.addEventListener("click", function (e) {
      if (window.StarlingHireFavorites && window.StarlingHireFavorites.handleClick(e)) {
        renderPros();
        return;
      }
      if (window.StarlingHireNotes && window.StarlingHireNotes.handleNotesIconClick(e)) {
        return;
      }
      var nominate = e.target.closest(".hire-nominate-btn");
      if (nominate && !nominate.disabled) {
        var nomId = nominate.getAttribute("data-pro-id");
        if (nomId && nominatePro(nomId)) {
          nominate.textContent = "On board";
          nominate.disabled = true;
          nominate.setAttribute("aria-disabled", "true");
          renderPros();
        }
        return;
      }
      if (e.target.closest(".hire-pro-name-link")) return;
      if (e.target.closest(".hire-folder-icon-link")) return;
      if (e.target.closest(".hire-favorite-btn")) return;
      var view = e.target.closest(".hire-view-btn");
      var contact = e.target.closest(".hire-contact-btn");
      var card = e.target.closest(".hire-pro-card");
      var id =
        (view && view.getAttribute("data-pro-id")) ||
        (contact && contact.getAttribute("data-pro-id")) ||
        (card && card.getAttribute("data-pro-id"));
      if (!id) return;
      if (contact) {
        window.location.href = proMessageUrl(id);
        return;
      }
      window.location.href = proProfileUrl(id);
    });

    if (els.supplierSelectAll) {
      els.supplierSelectAll.addEventListener("click", function () {
        setAllSupplierTypes(!allSupplierTypesSelected());
      });
    }

    if (els.supplierTypesField) {
      els.supplierTypesField.addEventListener("change", function (e) {
        if (e.target && e.target.name === "supplierTypes") {
          updateSupplierSelectAllLabel();
          els.supplierTypesField.classList.remove("is-invalid");
        }
      });
    }

    bindDeadlineField();

    els.jobForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(els.jobForm);
      var bidType = state.bidType || "service";
      var supplierTypes = bidType === "good" ? collectSupplierTypes(els.jobForm) : [];
      var deadlineMode = String(fd.get("deadlineMode") || "asap");
      var deadline = deadlineFromFormData(fd);

      var draft = {
        bidType: bidType,
        title: String(fd.get("title") || "").trim(),
        supplierTypes: supplierTypes,
        category: selectedBidCategory(),
        description: String(fd.get("description") || "").trim(),
        budget: parseInt(fd.get("budget"), 10) || 0,
        deadline: deadline,
        remote: bidType === "good" ? false : !!fd.get("remote"),
      };

      if (!draft.title) return;

      saveBidDraft(draft);
      advanceToBidStep3();
    });

    if (els.jobsList) {
    els.jobsList.addEventListener("click", function (e) {
      var btn = e.target.closest(".hire-accept-bid");
      if (!btn) return;
      var jobId = btn.getAttribute("data-job-id");
      var bidId = btn.getAttribute("data-bid-id");
      var jobs = loadJobs();
      jobs.forEach(function (job) {
        if (job.id !== jobId) return;
        job.bids.forEach(function (bid) {
          bid.status = bid.id === bidId ? "accepted" : "declined";
        });
      });
      saveJobs(jobs);
      renderJobs();
    });
    }

    var goodContinue = $("hireBidGoodContinue");
    if (goodContinue) {
      goodContinue.addEventListener("click", function () {
        var title = bidTitleSearchTerm("good") || "Product request";
        saveBidDraft({
          bidType: "good",
          title: title,
          category: selectedBidCategory() || "food-groceries",
          description: "Requesting bids on a physical good from local sellers.",
          budget: 0,
          deadline: "",
          remote: false,
        });
        advanceToBidStep3();
      });
    }

    if (els.bidShowLocation) {
      els.bidShowLocation.addEventListener("change", persistShowLocationPref);
    }

    if (els.bidPostBtn) {
      els.bidPostBtn.addEventListener("click", function () {
        postBidFromDraft();
      });
    }

    if (els.offerForm) {
      els.offerForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (els.offerNote) {
          els.offerNote.textContent =
            "Thanks - your profile is saved. You can now receive direct hires and bid on posted jobs.";
        }
        els.offerForm.reset();
        var direct = els.offerForm.querySelector('[name="workDirect"]');
        var bids = els.offerForm.querySelector('[name="workBids"]');
        if (direct) direct.checked = true;
        if (bids) bids.checked = true;
      });
    }

    applyHashMode();
    window.addEventListener("hashchange", applyHashMode);
  }

  function populateOfferCategories() {
    var select = document.getElementById("offerCategory");
    if (!select) return;
    select.innerHTML = CATEGORIES.filter(function (c) {
      return c.id !== "all";
    })
      .map(function (c) {
        return (
          '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.label) + "</option>"
        );
      })
      .join("");
  }

  function bidSearchQuery(job) {
    return String(job && job.title ? job.title : "").trim();
  }

  function zoneAreaLabel(job) {
    var searchArea = job && job.searchArea ? job.searchArea : {};
    if (searchArea.homeLabel && searchArea.scopeLabel) {
      return searchArea.homeLabel + " · " + searchArea.scopeLabel;
    }
    if (searchArea.scopeLabel) return searchArea.scopeLabel;
    if (searchArea.homeLabel) return searchArea.homeLabel;

    var api = window.StarlingBusinessMap;
    if (api && api.hydrateSearchArea) api.hydrateSearchArea();
    if (api && api.getSearchArea) {
      var area = api.getSearchArea();
      if (area.mode === "world") return "Worldwide";
      if (area.mode === "countries" && area.countries && area.countries.length) {
        return area.countries.join(", ");
      }
      if (area.mode === "country" && area.country) return area.country;
      if (area.mode === "distance") {
        var homeLabel = area.home && area.home.label ? area.home.label : "Your area";
        if (typeof area.radiusKm === "number") {
          return homeLabel + " · " + area.radiusKm + " km";
        }
        return homeLabel;
      }
    }
    return "your search area";
  }

  function prosInSearchZoneForBid(job) {
    if (!job || job.bidType === "good") return [];
    var api = window.StarlingBusinessMap;
    if (api && api.hydrateSearchArea) api.hydrateSearchArea();

    var q = bidSearchQuery(job).toLowerCase();
    var category = job.category || "";
    return sortPros(
      PROFESSIONALS.filter(function (pro) {
        if (category && pro.category !== category) return false;
        if (!matchesQuery(pro, q)) return false;
        if (api && api.proInSearchArea) return api.proInSearchArea(pro);
        return true;
      })
    );
  }

  function businessesInSearchZoneForBid(job) {
    if (!job || job.bidType !== "good") return [];
    var supplierData = filteredSuppliersForGoodsBid(job);
    var results = supplierData.results || [];
    var types = job.supplierTypes || [];
    if (types.length) {
      results = results.filter(function (row) {
        return types.indexOf(row.business.supplierType) !== -1;
      });
    }
    return results;
  }

  function searchZoneResultsForBid(job) {
    if (!job) {
      return { query: "", areaLabel: "", kind: "pro", items: [] };
    }
    var query = bidSearchQuery(job);
    var areaLabel = zoneAreaLabel(job);
    if (job.bidType === "good") {
      return {
        query: query,
        areaLabel: areaLabel,
        kind: "business",
        items: businessesInSearchZoneForBid(job)
          .slice(0, 12)
          .map(function (row) {
            return { type: "business", row: row };
          }),
      };
    }
    return {
      query: query,
      areaLabel: areaLabel,
      kind: "pro",
      items: prosInSearchZoneForBid(job)
        .slice(0, 12)
        .map(function (pro) {
          return { type: "pro", pro: pro };
        }),
    };
  }

  function proZoneResultCardHtml(pro) {
    return (
      '<li class="hire-pro-card hire-pro-card--zone">' +
      '<div class="hire-pro-head">' +
      proAvatarImgHtml(pro) +
      '<div class="hire-pro-meta">' +
      '<h3 class="hire-pro-name"><a class="hire-pro-name-link" href="' +
      escapeHtml(proProfileUrl(pro.id)) +
      '">' +
      escapeHtml(pro.name) +
      "</a></h3>" +
      '<p class="hire-pro-title">' +
      escapeHtml(pro.title) +
      "</p>" +
      (isOrganization(pro)
        ? '<p class="hire-pro-org">Company · ' + escapeHtml(pro.network || "Kaspa") + "</p>"
        : '<div class="hire-pro-rating" aria-label="Rating ' +
          pro.rating +
          ' out of 5">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>' +
          pro.rating.toFixed(1) +
          " (" +
          pro.reviews +
          ")" +
          "</div>") +
      "</div></div>" +
      '<div class="hire-pro-foot">' +
      (isOrganization(pro)
        ? '<div class="hire-pro-rate"><strong>Open on their site</strong></div>'
        : '<div class="hire-pro-rate"><strong>$' + pro.rate + "/hr</strong></div>") +
      '<div class="hire-pro-actions">' +
      '<a class="btn btn-ghost" href="' +
      escapeHtml(proProfileUrl(pro.id)) +
      '">Profile</a>' +
      (isOrganization(pro) && pro.services && pro.services[0]
        ? '<a class="btn btn-primary" href="' +
          escapeHtml(pro.services[0].href) +
          '" target="_blank" rel="noopener noreferrer">Open service</a>'
        : '<a class="btn btn-primary" href="' +
          escapeHtml(proMessageUrl(pro.id)) +
          '">Contact</a>') +
      "</div></div></li>"
    );
  }

  function businessZoneResultCardHtml(row) {
    return businessSellerCardHtml(row);
  }

  function init() {
    if (window.StarlingSession && window.StarlingSession.initTopBarAuth) {
      window.StarlingSession.initTopBarAuth();
    }

    applyHirePageContext();

    var params = new URLSearchParams(location.search);
    var profileProId = params.get("pro");
    if (profileProId && proById(profileProId) && $("hireProGrid")) {
      window.location.replace(proProfileUrl(profileProId));
      return;
    }

    if (!$("hireProGrid")) return;

    els = {
      searchForm: $("hireSearchForm"),
      queryInput: $("hireQuery"),
      jobCategory: $("jobCategory"),
      sortSelect: $("hireSort"),
      summary: $("hireResultsSummary"),
      grid: $("hireProGrid"),
      nominatedSection: $("hireNominatedSection"),
      nominatedGrid: $("hireNominatedGrid"),
      allSection: $("hireAllSection"),
      allHeading: $("hireAllHeading"),
      empty: $("hireEmpty"),
      modeBrowse: $("hireModeBrowse"),
      modePost: $("hireModePost"),
      modeProducts: $("hireModeProducts"),
      modeRental: $("hireModeRental"),
      bidStep1: $("hireBidStep1"),
      bidTypeService: $("hireBidTypeService"),
      bidTypeGood: $("hireBidTypeGood"),
      bidServiceFlow: $("hireBidServiceFlow"),
      bidGoodFlow: $("hireBidGoodFlow"),
      bidStep2Wrap: $("hireBidStep2Wrap"),
      bidStep2Title: $("hireBidStep2Title"),
      bidStep3Wrap: $("hireBidStep3Wrap"),
      bidDistanceControls: $("hireBidDistanceControls"),
      bidPostWrap: $("hireBidPostWrap"),
      bidPostLede: $("hireBidPostLede"),
      bidPostLocationField: $("hireBidPostLocationField"),
      bidShowLocation: $("hireBidShowLocation"),
      bidPostBtn: $("hireBidPostBtn"),
      bidSellerPanel: $("hireBidSellerPanel"),
      bidSellerTitle: $("hireBidSellerTitle"),
      bidSellerSummary: $("hireBidSellerSummary"),
      bidSellerGrid: $("hireBidSellerGrid"),
      mapPanel: $("hireMapPanel"),
      mapCollapseToggle: $("hireMapCollapseToggle"),
      mapCollapseBody: $("hireMapCollapseBody"),
      mapCollapseSummary: $("hireMapCollapseSummary"),
      browsePanel: $("hireBrowsePanel"),
      postPanel: $("hirePostPanel"),
      productsPanel: $("hireProductsPanel"),
      rentalPanel: $("hireRentalPanel"),
      productSearchWrap: $("hireProductSearch"),
      heroShoppingList: $("hireHeroShoppingList"),
      heroProductList: $("hireHeroProductList"),
      productList: $("hireHeroProductList"),
      shopAddItem: $("hireShopAddItem"),
      productsSummary: $("hireProductsSummary"),
      businessGrid: $("hireBusinessGrid"),
      productsEmpty: $("hireProductsEmpty"),
      shopSearchForm: $("hireShopSearchForm"),
      shopQueryInput: $("hireShopQuery"),
      shopCategories: $("hireShopCategories"),
      serviceCategories: $("hireServiceCategories"),
      shopSellerTypes: $("hireShopSellerTypes"),
      shopSortSelect: $("hireShopSort"),
      shopGeoNote: $("hireShopGeoNote"),
      rentalCategories: $("hireRentalCategories"),
      rentalSummary: $("hireRentalSummary"),
      rentalGrid: $("hireRentalGrid"),
      rentalEmpty: $("hireRentalEmpty"),
      rentalSortSelect: $("hireRentalSort"),
      rentalGeoNote: $("hireRentalGeoNote"),
      offerPanel: $("hireOfferPanel"),
      offerForm: $("hireOfferForm"),
      offerNote: $("hireOfferNote"),
      formLede: $("hireFormLede"),
      supplierTypesField: $("hireSupplierTypesField"),
      professionTypeField: $("hireProfessionTypeField"),
      professionTypeSelect: $("hireProfessionType"),
      supplierSelectAll: $("hireSupplierSelectAll"),
      serviceOnlyOptions: $("hireServiceOnlyOptions"),
      categoryLabel: $("hireCategoryLabel"),
      remoteField: $("hireRemoteField"),
      bidTitle: $("hireBidTitle"),
      openBidsLink: $("hireOpenBidsLink"),
      openBidsBadge: $("hireOpenBidsBadge"),
      deadlineDateWrap: $("hireDeadlineDateWrap"),
      deadlineDate: $("hireDeadlineDate"),
      jobForm: $("hireJobForm"),
      jobsList: $("hireJobsList"),
      myJobsHint: $("myJobsHint"),
      dialog: $("hireProDialog"),
      dialogBody: $("hireProDialogBody"),
    };

    populateOfferCategories();
    populateProfessionTypeSelect();
    updateCategorySelectForMode();
    renderShopCategories();
    renderRentalCategories();
    renderServiceCategories();
    renderShopSellerTypes();
    if (els.shopSortSelect) els.shopSortSelect.value = state.shopSort;
    if (els.rentalSortSelect) els.rentalSortSelect.value = state.rentalSort;
    updateBidFormForType(state.bidType);

    if (params.get("q")) {
      state.query = params.get("q");
    }
    refreshNominatedState();

    renderPros();
    renderJobs();
    renderOpenBidsLink();
    bindEvents();
    updateNominateBanner();

    window.StarlingHireTaxiAdvance = function (request) {
      state.taxiRequest = request || null;
      state.bidStep2Complete = true;
      updateBidFlow();
      syncMap();
    };
    window.StarlingHireTaxiBack = function () {
      state.bidStep2Complete = false;
      updateBidFlow();
      syncMap();
    };

    if (params.get("q")) {
      var hash = location.hash.replace("#", "");
      if (hash === "products") {
        state.productItems = [params.get("q")];
        renderProductRows();
        setMode("products");
        runProductSearch();
      } else {
        els.queryInput.value = params.get("q");
        setMode("browse");
      }
      maybeRefreshBidTitleFromSearch();
    }

    updateHireSignInReturnUrl();

    window.addEventListener("focus", function () {
      if (window.StarlingSession && window.StarlingSession.initTopBarAuth) {
        window.StarlingSession.initTopBarAuth();
      }
      renderOpenBidsLink();
      if (!state.hireBoardId) return;
      refreshNominatedState();
      renderPros();
    });

    window.addEventListener("hirefavorites:change", function () {
      renderPros();
    });

    window.addEventListener("starlingsearcharea:change", function (event) {
      handleSearchAreaHomeChange(event);
      if (state.mode === "products") {
        renderBusinesses();
      }
      if (state.mode === "rental") {
        renderRentals();
      }
      if (state.mode === "browse" || state.mode === "post" || state.mode === "products" || state.mode === "rental") {
        syncMap();
      }
    });
  }

  window.StarlingHire = {
    getPro: proById,
    getProByName: proByName,
    proCompletedDeals: proCompletedDeals,
    proAvatarImgHtml: proAvatarImgHtml,
    businessAvatarImgHtml: businessAvatarImgHtml,
    messageUrl: proMessageUrl,
    profileUrl: proProfileUrl,
    bidUrl: bidUrl,
    openBidsPageUrl: openBidsPageUrl,
    openBidsSummary: openBidsSummary,
    loadJobs: loadJobs,
    saveJobs: saveJobs,
    sendQuickMessage: sendQuickMessage,
    getBusinessById: businessById,
    listBusinesses: function () {
      return LOCAL_BUSINESSES.slice();
    },
    businessProfileUrl: businessProfileUrl,
    supplierTypeLabel: businessSupplierTypeLabel,
    categoryLabel: categoryLabel,
    goodsCategories: GOODS_CATEGORIES,
    shopCategories: SHOP_CATEGORIES,
    productDisplayPrice: productDisplayPrice,
    productDisplayName: productDisplayName,
    escapeHtml: escapeHtml,
    isBarberBid: isBarberBid,
    isRefrigeratorRepairBid: isRefrigeratorRepairBid,
    isGoodsBid: isGoodsBid,
    seedBidOffers: seedBidOffers,
    seedBarberOffers: seedBarberOffers,
    buildOfferDetails: buildOfferDetails,
    whiteboardBackUrl: whiteboardBackUrlFromQuery,
    appendWhiteboardContext: appendWhiteboardContext,
    bidSearchQuery: bidSearchQuery,
    zoneAreaLabel: zoneAreaLabel,
    searchZoneResultsForBid: searchZoneResultsForBid,
    proZoneResultCardHtml: proZoneResultCardHtml,
    businessZoneResultCardHtml: businessZoneResultCardHtml,
    syncBidOffersToTeamAnnouncements: syncBidOffersToTeamAnnouncements,
    syncAcceptedOfferToHireBoard: syncAcceptedOfferToHireBoard,
    resolveTeamContext: resolveTeamContext,
    jobsForTeam: jobsForTeam,
    stampJobTeamContext: stampJobTeamContext,
    repairJobTeamContext: repairJobTeamContext,
    repairRecentOrphanJobsForTeam: repairRecentOrphanJobsForTeam,
    normalizeJobTeamIds: normalizeJobTeamIds,
    jobBelongsToTeam: jobBelongsToTeam,
    applyHirePageContext: applyHirePageContext,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
