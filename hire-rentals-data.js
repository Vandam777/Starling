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

  function rentalPhotoUrl(tag, index) {
    return (
      "https://loremflickr.com/480/300/" +
      encodeURIComponent(tag) +
      "?lock=" +
      String(index + 1)
    );
  }

  var SPECS = [
    { t: "City bike — step-through frame", s: "small", c: "other", p: 18, u: "day", o: "Alex R.", g: "bicycle" },
    { t: "Mountain bike — trail ready", s: "small", c: "other", p: 22, u: "day", o: "Priya M.", g: "mountainbike" },
    { t: "Electric scooter — commuter", s: "small", c: "other", p: 28, u: "day", o: "Devon K.", g: "scooter" },
    { t: "Push lawn mower — 21 in.", s: "small", c: "tools", p: 25, u: "day", o: "Mike T.", g: "lawnmower" },
    { t: "Self-propelled lawn mower", s: "small", c: "tools", p: 38, u: "day", o: "Sandra L.", g: "lawnmower" },
    { t: "Pressure washer — 3000 PSI", s: "small", c: "tools", p: 32, u: "day", o: "Carlos V.", g: "pressurewasher" },
    { t: "Two-person camping kayak", s: "small", c: "other", p: 45, u: "day", o: "Hannah W.", g: "kayak" },
    { t: "Pop-up camping tent — sleeps 4", s: "small", c: "party", p: 20, u: "day", o: "Noah B.", g: "tent" },
    { t: "Cordless drill & bit kit", s: "small", c: "tools", p: 15, u: "day", o: "Riverside Hardware", g: "drill" },
    { t: "Extension ladder — 8 ft", s: "small", c: "tools", p: 18, u: "day", o: "Tom H.", g: "ladder" },
    { t: "Bike cargo trailer", s: "small", c: "other", p: 16, u: "day", o: "Elena S.", g: "bicycle,trailer" },
    { t: "Leaf blower — backpack", s: "small", c: "tools", p: 28, u: "day", o: "Green Yard Co.", g: "leafblower" },
    { t: "PA speaker system — 500W", s: "small", c: "party", p: 55, u: "day", o: "Sound & Stage LLC", g: "speaker" },
    { t: "Carpet cleaner — commercial", s: "small", c: "tools", p: 35, u: "day", o: "CleanPro Rent", g: "vacuum" },
    { t: "Midsize SUV — 7 passenger", s: "large", c: "vehicles", p: 89, u: "day", o: "Metro Drive Share", g: "suv" },
    { t: "Pickup truck — F-150", s: "large", c: "vehicles", p: 95, u: "day", o: "Harbor Truck Rentals", g: "pickup" },
    { t: "Cargo van — high roof", s: "large", c: "vehicles", p: 110, u: "day", o: "MoveFast Van Co.", g: "van" },
    { t: "Box trailer — 6×12 enclosed", s: "large", c: "vehicles", p: 45, u: "day", o: "Trailer Depot", g: "trailer" },
    { t: "Scissor lift — 19 ft", s: "large", c: "equipment", p: 185, u: "day", o: "Lift & Access CT", g: "scissorlift" },
    { t: "Mini excavator — 1.7 ton", s: "large", c: "equipment", p: 275, u: "day", o: "EarthWorks Rental", g: "excavator" },
    { t: "Skid steer loader", s: "large", c: "equipment", p: 320, u: "day", o: "SitePro Equipment", g: "skidsteer" },
    { t: "Farm tractor — 45 HP", s: "large", c: "equipment", p: 240, u: "day", o: "Valley Ag Rentals", g: "tractor" },
    { t: "Boat — 24 ft center console", s: "large", c: "vehicles", p: 350, u: "day", o: "Harbor Boat Club", g: "boat" },
    { t: "Moving truck — 16 ft box", s: "large", c: "vehicles", p: 79, u: "day", o: "Local Move Co.", g: "movingtruck" },
    { t: "Party tent — 20×40 ft", s: "large", c: "party", p: 225, u: "day", o: "Celebration Tents", g: "tent,party" },
    { t: "Bounce house — inflatable", s: "large", c: "party", p: 165, u: "day", o: "Jump Party CT", g: "bouncehouse" },
    { t: "Commercial zero-turn mower", s: "large", c: "equipment", p: 145, u: "day", o: "Green Yard Co.", g: "lawnmower" },
    { t: "Snow plow truck — 3/4 ton", s: "large", c: "equipment", p: 195, u: "day", o: "Winter Ready LLC", g: "snowplow" },
    { t: "RV camper — Class C sleeps 6", s: "large", c: "vehicles", p: 185, u: "day", o: "Open Road RV", g: "rv" },
    { t: "Flatbed trailer — 14 ft", s: "large", c: "vehicles", p: 55, u: "day", o: "Trailer Depot", g: "trailer" },
    { t: "Yacht — 45 ft sport cruiser", s: "very-large", c: "vehicles", p: 1850, u: "day", o: "Sound Yacht Charters", g: "yacht" },
    { t: "Yacht — 62 ft motor yacht", s: "very-large", c: "vehicles", p: 3200, u: "day", o: "Gold Coast Yachts", g: "yacht" },
    { t: "Bulldozer — D6 class", s: "very-large", c: "equipment", p: 950, u: "day", o: "Heavy Iron Rentals", g: "bulldozer" },
    { t: "Mobile crane truck — 40 ton", s: "very-large", c: "equipment", p: 1200, u: "day", o: "SkyLift Crane Co.", g: "crane" },
    { t: "Combine harvester", s: "very-large", c: "equipment", p: 890, u: "day", o: "Harvest Lane Machinery", g: "harvester" },
    { t: "Semi tractor — day cab", s: "very-large", c: "vehicles", p: 425, u: "day", o: "FreightLine Rentals", g: "semitruck" },
    { t: "Charter bus — 55 passenger", s: "very-large", c: "vehicles", p: 650, u: "day", o: "Coastal Coach Co.", g: "bus" },
    { t: "Helicopter scenic charter — 2 hr", s: "very-large", c: "other", p: 2400, u: "trip", o: "Skyview Helicopters", g: "helicopter" },
    { t: "Excavator — 20 ton", s: "very-large", c: "equipment", p: 780, u: "day", o: "EarthWorks Rental", g: "excavator" },
    { t: "Warehouse forklift — 8,000 lb", s: "very-large", c: "equipment", p: 310, u: "day", o: "Industrial Lift CT", g: "forklift" },
    { t: "Mobile concert stage rig", s: "very-large", c: "party", p: 1450, u: "day", o: "Sound & Stage LLC", g: "stage" },
    { t: "Diesel light tower trailer", s: "very-large", c: "equipment", p: 185, u: "day", o: "SitePro Equipment", g: "lighttower" },
    { t: "Luxury sports car — weekend", s: "large", c: "vehicles", p: 299, u: "day", o: "Elite Drive CT", g: "sportscar" },
    { t: "Chipper shredder — 12 in.", s: "large", c: "equipment", p: 125, u: "day", o: "TreeCare Rentals", g: "woodchipper" },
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
      image: rentalPhotoUrl(spec.g || "rental", index),
      photoTag: spec.g || "rental",
    };
  }

  window.STARLING_RENTAL_LISTINGS = SPECS.map(buildListing);
})();
