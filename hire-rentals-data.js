(function () {
  var AREAS = [
    "142 Oak St, Riverside",
    "88 Main St, Stamford, CT",
    "220 Bedford St, Stamford, CT",
    "680 Connecticut Ave, Norwalk, CT",
    "945 E Putnam Ave, Greenwich, CT",
    "1200 E Main St, Bridgeport, CT",
    "301 Harvest Ln, Riverside",
    "15 Mill Rd, Stone Creek",
    "501 Industrial Blvd, Riverside",
    "44 Harbor Rd, Norwalk, CT",
  ];

  var SPECS = [
    { t: "City bike — step-through frame", s: "small", c: "other", p: 18, u: "day", o: "Alex R.", img: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Bicycle_in_The_Hague_09.JPG/960px-Bicycle_in_The_Hague_09.JPG" },
    { t: "Mountain bike — trail ready", s: "small", c: "other", p: 22, u: "day", o: "Priya M.", img: "https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?auto=format&fit=crop&w=960&h=600&q=80" },
    { t: "Electric scooter — commuter", s: "small", c: "other", p: 28, u: "day", o: "Devon K.", img: "https://live.staticflickr.com/65535/51291420012_81694e9dc1_b.jpg" },
    { t: "Push lawn mower — 21 in.", s: "small", c: "tools", p: 25, u: "day", o: "Mike T.", img: "https://live.staticflickr.com/5102/5664724292_23bb18f216_b.jpg" },
    { t: "Self-propelled lawn mower", s: "small", c: "tools", p: 38, u: "day", o: "Sandra L.", img: "https://live.staticflickr.com/2010/1806174159_5de307850e_b.jpg" },
    { t: "Pressure washer — 3000 PSI", s: "small", c: "tools", p: 32, u: "day", o: "Carlos V.", img: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/H%C3%B6gtryckstv%C3%A4tt_-_Pressure_washer_-_Ystad-2011.jpg/960px-H%C3%B6gtryckstv%C3%A4tt_-_Pressure_washer_-_Ystad-2011.jpg" },
    { t: "Two-person camping kayak", s: "small", c: "other", p: 45, u: "day", o: "Hannah W.", img: "https://live.staticflickr.com/55/175216433_70756971bb_b.jpg" },
    { t: "Pop-up camping tent — sleeps 4", s: "small", c: "party", p: 20, u: "day", o: "Noah B.", img: "https://live.staticflickr.com/4062/4649244786_9be72f2193_b.jpg" },
    { t: "Cordless drill & bit kit", s: "small", c: "tools", p: 15, u: "day", o: "Riverside Hardware", img: "https://upload.wikimedia.org/wikipedia/commons/8/85/Cordless_Power_Drill_%2849253538983%29.jpg" },
    { t: "Extension ladder — 8 ft", s: "small", c: "tools", p: 18, u: "day", o: "Tom H.", img: "https://live.staticflickr.com/3254/2913096806_2bc19b9736_b.jpg" },
    { t: "Bike cargo trailer", s: "small", c: "other", p: 16, u: "day", o: "Elena S.", img: "https://live.staticflickr.com/3195/3043032607_9eebdcc72d_b.jpg" },
    { t: "Leaf blower — backpack", s: "small", c: "tools", p: 28, u: "day", o: "Green Yard Co.", img: "https://live.staticflickr.com/2672/4166757332_c86e32d34f_b.jpg" },
    { t: "PA speaker system — 500W", s: "small", c: "party", p: 55, u: "day", o: "Sound & Stage LLC", img: "https://live.staticflickr.com/7045/6926277324_6d5b78ba83_b.jpg" },
    { t: "Carpet cleaner — commercial", s: "small", c: "tools", p: 35, u: "day", o: "CleanPro Rent", img: "https://live.staticflickr.com/65535/48787170773_daed7ff24e_b.jpg" },
    { t: "Midsize SUV — 7 passenger", s: "large", c: "vehicles", p: 89, u: "day", o: "Metro Drive Share", img: "https://live.staticflickr.com/2784/4144530066_a1521ac8bc_b.jpg" },
    { t: "Pickup truck — F-150", s: "large", c: "vehicles", p: 95, u: "day", o: "Harbor Truck Rentals", img: "https://live.staticflickr.com/7317/9735767057_e7ef1590cf_b.jpg" },
    { t: "Cargo van — high roof", s: "large", c: "vehicles", p: 110, u: "day", o: "MoveFast Van Co.", img: "https://live.staticflickr.com/65535/47707795742_477e76ee4f_b.jpg" },
    { t: "Box trailer — 6×12 enclosed", s: "large", c: "vehicles", p: 45, u: "day", o: "Trailer Depot", img: "https://live.staticflickr.com/3834/12999612885_68f441f953_b.jpg" },
    { t: "Scissor lift — 19 ft", s: "large", c: "equipment", p: 185, u: "day", o: "Lift & Access CT", img: "https://live.staticflickr.com/53/135815182_4111c33eff_b.jpg" },
    { t: "Mini excavator — 1.7 ton", s: "large", c: "equipment", p: 275, u: "day", o: "EarthWorks Rental", img: "https://live.staticflickr.com/1708/25166314693_176808a8b5_b.jpg" },
    { t: "Skid steer loader", s: "large", c: "equipment", p: 320, u: "day", o: "SitePro Equipment", img: "https://live.staticflickr.com/3589/3586530365_3fffdb3ee1.jpg" },
    { t: "Farm tractor — 45 HP", s: "large", c: "equipment", p: 240, u: "day", o: "Valley Ag Rentals", img: "https://live.staticflickr.com/4127/4955106230_7c3051d1f1_b.jpg" },
    { t: "Boat — 24 ft center console", s: "large", c: "vehicles", p: 350, u: "day", o: "Harbor Boat Club", img: "https://live.staticflickr.com/957/41783098892_72e9b3ee1c_b.jpg" },
    { t: "Moving truck — 16 ft box", s: "large", c: "vehicles", p: 79, u: "day", o: "Local Move Co.", img: "https://live.staticflickr.com/1237/1376711273_b6dd04400a_b.jpg" },
    { t: "Party tent — 20×40 ft", s: "large", c: "party", p: 225, u: "day", o: "Celebration Tents", img: "https://live.staticflickr.com/4154/5432682631_5300b6f2e8.jpg" },
    { t: "Bounce house — inflatable", s: "large", c: "party", p: 165, u: "day", o: "Jump Party CT", img: "https://live.staticflickr.com/7209/6921182127_9a994104b6.jpg" },
    { t: "Commercial zero-turn mower", s: "large", c: "equipment", p: 145, u: "day", o: "Green Yard Co.", img: "https://live.staticflickr.com/5058/5394827325_f3a2b90e23_b.jpg" },
    { t: "Snow plow truck — 3/4 ton", s: "large", c: "equipment", p: 195, u: "day", o: "Winter Ready LLC", img: "https://live.staticflickr.com/5331/6939957906_a0eb31865a_b.jpg" },
    { t: "RV camper — Class C sleeps 6", s: "large", c: "vehicles", p: 185, u: "day", o: "Open Road RV", img: "https://live.staticflickr.com/511/31473776770_67c3959b9a_b.jpg" },
    { t: "Flatbed trailer — 14 ft", s: "large", c: "vehicles", p: 55, u: "day", o: "Trailer Depot", img: "https://live.staticflickr.com/8438/7798393094_8fd72b15d7.jpg" },
    { t: "Yacht — 45 ft sport cruiser", s: "very-large", c: "vehicles", p: 1850, u: "day", o: "Sound Yacht Charters", img: "https://live.staticflickr.com/6196/6090170219_9ee1488f71_b.jpg" },
    { t: "Yacht — 62 ft motor yacht", s: "very-large", c: "vehicles", p: 3200, u: "day", o: "Gold Coast Yachts", img: "https://live.staticflickr.com/8288/7753460006_4e816c348a_b.jpg" },
    { t: "Bulldozer — D6 class", s: "very-large", c: "equipment", p: 950, u: "day", o: "Heavy Iron Rentals", img: "https://live.staticflickr.com/3747/13874831445_b338a3dae1_b.jpg" },
    { t: "Mobile crane truck — 40 ton", s: "very-large", c: "equipment", p: 1200, u: "day", o: "SkyLift Crane Co.", img: "https://live.staticflickr.com/3493/3198779693_5d2167718e_b.jpg" },
    { t: "Combine harvester", s: "very-large", c: "equipment", p: 890, u: "day", o: "Harvest Lane Machinery", img: "https://live.staticflickr.com/2592/3972513002_2d4b90db10_b.jpg" },
    { t: "Semi tractor — day cab", s: "very-large", c: "vehicles", p: 425, u: "day", o: "FreightLine Rentals", img: "https://live.staticflickr.com/5679/20507384743_79dd1497fe_b.jpg" },
    { t: "Charter bus — 55 passenger", s: "very-large", c: "vehicles", p: 650, u: "day", o: "Coastal Coach Co.", img: "https://live.staticflickr.com/8178/8003330011_775c6c6663_b.jpg" },
    { t: "Helicopter scenic charter — 2 hr", s: "very-large", c: "other", p: 2400, u: "trip", o: "Skyview Helicopters", img: "https://live.staticflickr.com/2112/1960876732_fa3ad57f1f_b.jpg" },
    { t: "Excavator — 20 ton", s: "very-large", c: "equipment", p: 780, u: "day", o: "EarthWorks Rental", img: "https://live.staticflickr.com/1585/23877807710_9272ba9751_b.jpg" },
    { t: "Warehouse forklift — 8,000 lb", s: "very-large", c: "equipment", p: 310, u: "day", o: "Industrial Lift CT", img: "https://live.staticflickr.com/5513/14445901388_b748b73c90_b.jpg" },
    { t: "Mobile concert stage rig", s: "very-large", c: "party", p: 1450, u: "day", o: "Sound & Stage LLC", img: "https://live.staticflickr.com/3498/3735171010_90582fc99c_b.jpg" },
    { t: "Diesel light tower trailer", s: "very-large", c: "equipment", p: 185, u: "day", o: "SitePro Equipment", img: "https://live.staticflickr.com/8357/8267762969_4b075e3ffb_b.jpg" },
    { t: "Luxury sports car — weekend", s: "large", c: "vehicles", p: 299, u: "day", o: "Elite Drive CT", img: "https://live.staticflickr.com/5565/15129105538_f248c5599f_b.jpg" },
    { t: "Chipper shredder — 12 in.", s: "large", c: "equipment", p: 125, u: "day", o: "TreeCare Rentals", img: "https://live.staticflickr.com/3886/14512586621_010a52aff0.jpg" },
  ];

  function buildListing(spec, index) {
    var dist = 1.3 + ((index * 0.17) % 8.6);
    return {
      id: "rent-" + String(index + 1).padStart(2, "0"),
      title: spec.t,
      size: spec.s,
      rentalCategory: spec.c,
      price: spec.p,
      rateUnit: spec.u,
      owner: spec.o,
      address: AREAS[index % AREAS.length],
      distanceKm: Math.round(dist * 10) / 10,
      image: spec.img,
    };
  }

  window.STARLING_RENTAL_LISTINGS = SPECS.map(buildListing);
})();
