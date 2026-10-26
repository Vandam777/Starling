(function () {
  "use strict";

  var canvas = document.getElementById("landing-flock-canvas");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;
  var birdSymbol = new Path2D(
    "M120 8 170 0l19 134-19 134-50-8 15-97-105 82-30-40 91-71L0 64l30-40 105 81z"
  );

  var reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  var coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  var birds = [];
  var width = 0;
  var height = 0;
  var dpr = 1;
  var frameId = 0;
  var lastTime = 0;
  var pointer = {
    x: window.innerWidth * 0.68,
    y: window.innerHeight * 0.42,
    active: false,
    lastMove: 0,
  };

  var flockDefaults = {
    neighborRadius: 28,
    separationRadius: 8,
    maxSpeed: coarsePointer ? 1.85 : 2.35,
    minSpeed: 0.42,
    maxForce: 0.055,
    alignment: 0.78,
    cohesion: 0.62,
    separation: 2.28,
    seek: 0.68,
    flockCount: 7,
    spread: 1,
    avoid: 1.55,
    shared: 0.16,
    wander: 1,
    sizeScale: 1,
    birdCount: 0,
  };
  var flockParams = {
    neighborRadius: flockDefaults.neighborRadius,
    separationRadius: flockDefaults.separationRadius,
    maxSpeed: flockDefaults.maxSpeed,
    minSpeed: flockDefaults.minSpeed,
    maxForce: flockDefaults.maxForce,
    alignment: flockDefaults.alignment,
    cohesion: flockDefaults.cohesion,
    separation: flockDefaults.separation,
    seek: flockDefaults.seek,
    flockCount: flockDefaults.flockCount,
    spread: flockDefaults.spread,
    avoid: flockDefaults.avoid,
    shared: flockDefaults.shared,
    wander: flockDefaults.wander,
    sizeScale: flockDefaults.sizeScale,
    birdCount: flockDefaults.birdCount,
  };
  var flockFields = [
    {
      group: "Movement",
      key: "maxSpeed",
      label: "Max speed",
      min: 0.2,
      max: 8,
      step: 0.05,
      digits: 2,
      title: "Speed cap for every bird",
    },
    {
      key: "minSpeed",
      label: "Min speed",
      min: 0,
      max: 4,
      step: 0.01,
      digits: 2,
      title: "Slowest a bird is allowed to fly",
    },
    {
      key: "maxForce",
      label: "Steering",
      min: 0.005,
      max: 0.4,
      step: 0.005,
      digits: 3,
      title: "How sharply birds can turn",
    },
    {
      key: "seek",
      label: "Follow",
      min: 0,
      max: 2.5,
      step: 0.01,
      digits: 2,
      title: "Pull toward the pointer and the moving target",
    },
    {
      group: "Boids",
      key: "neighborRadius",
      label: "Sight range",
      min: 8,
      max: 160,
      step: 1,
      digits: 0,
      title: "How far a bird looks for neighbors",
    },
    {
      key: "separationRadius",
      label: "Spacing",
      min: 1,
      max: 80,
      step: 1,
      digits: 0,
      title: "Distance birds try to keep from each other",
    },
    {
      key: "separation",
      label: "Separation",
      min: 0,
      max: 6,
      step: 0.01,
      digits: 2,
      title: "Strength of the spacing force",
    },
    {
      key: "alignment",
      label: "Alignment",
      min: 0,
      max: 4,
      step: 0.01,
      digits: 2,
      title: "How strongly birds match their neighbors' direction",
    },
    {
      key: "cohesion",
      label: "Cohesion",
      min: 0,
      max: 4,
      step: 0.01,
      digits: 2,
      title: "How strongly birds steer toward their neighbors",
    },
    {
      group: "Flocks",
      key: "flockCount",
      label: "Flocks",
      min: 1,
      max: 16,
      step: 1,
      digits: 0,
      title: "Number of independent flocks",
    },
    {
      key: "spread",
      label: "Spread",
      min: 0,
      max: 3,
      step: 0.01,
      digits: 2,
      title: "How far separate flocks orbit apart",
    },
    {
      key: "avoid",
      label: "Avoid others",
      min: 0,
      max: 4,
      step: 0.01,
      digits: 2,
      title: "How hard a flock pushes away from other flocks",
    },
    {
      key: "shared",
      label: "Shared pull",
      min: 0,
      max: 1.5,
      step: 0.01,
      digits: 2,
      title: "Pull toward the whole cloud, across every flock",
    },
    {
      key: "wander",
      label: "Wander",
      min: 0,
      max: 4,
      step: 0.01,
      digits: 2,
      title: "Small wobble so each bird does not fly a perfect path",
    },
    {
      group: "Size",
      key: "sizeScale",
      label: "Bird size",
      min: 0.25,
      max: 4,
      step: 0.05,
      digits: 2,
      title: "Drawn size of every bird",
    },
    {
      key: "birdCount",
      label: "Bird count",
      min: 40,
      max: 3000,
      step: 10,
      digits: 0,
      title: "How many birds are in the flock",
    },
  ];
  var FLOCK_STORAGE_KEY = "starling-landing-flock";

  function flockField(key) {
    for (var i = 0; i < flockFields.length; i++) {
      if (flockFields[i].key === key) return flockFields[i];
    }
    return null;
  }

  function clampFlockParam(key, value) {
    if (key === "birdCount" && !(value > 0)) return 0;
    var field = flockField(key);
    if (!field || !isFinite(value)) return flockDefaults[key];
    return Math.min(field.max, Math.max(field.min, value));
  }

  function formatFlockValue(field, value) {
    if (!field || field.digits === 0) return String(Math.round(value));
    return Number(value).toFixed(field.digits);
  }

  function loadFlockParams() {
    try {
      var raw = localStorage.getItem(FLOCK_STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      Object.keys(flockDefaults).forEach(function (key) {
        if (typeof saved[key] === "number" && isFinite(saved[key])) {
          flockParams[key] = clampFlockParam(key, saved[key]);
        }
      });
    } catch (err) {
      /* ignore */
    }
  }

  function saveFlockParams() {
    try {
      localStorage.setItem(FLOCK_STORAGE_KEY, JSON.stringify(flockParams));
    } catch (err) {
      /* ignore */
    }
  }

  function searchRadius() {
    return Math.max(
      flockParams.neighborRadius,
      flockParams.separationRadius,
      4
    );
  }

  function gridSpec() {
    var radius = searchRadius();
    var cell = Math.max(16, radius);
    return {
      cell: cell,
      reach: Math.ceil(radius / cell) + 1,
    };
  }

  loadFlockParams();
  // Deterministic PRNG so equal viewports replay the same flock motion.
  var seed = 0xc0ffee51;

  function reseed() {
    seed =
      (0x9e3779b9 ^
        (Math.round(width) * 73856093) ^
        (Math.round(height) * 19349663) ^
        (coarsePointer ? 1 : 0)) >>>
      0;
    if (seed === 0) seed = 0x9e3779b9;
  }

  function random(min, max) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return min + (seed / 4294967296) * (max - min);
  }

  function limitVector(x, y, limit) {
    var length = Math.sqrt(x * x + y * y);
    if (length > limit && length > 0) {
      return { x: (x / length) * limit, y: (y / length) * limit };
    }
    return { x: x, y: y };
  }

  function createBird(index, tiny) {
    var angle = random(0, Math.PI * 2);
    var speedCap = Math.max(0.05, flockParams.maxSpeed);
    var speed = random(Math.min(0.65, speedCap), speedCap);
    var size = tiny ? random(1.45, 2.1) : random(1.85, 2.85);
    return {
      x: random(0, width),
      y: random(0, height),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: size,
      baseSize: size,
      tiny: !!tiny,
      giant: false,
      phase: random(0, Math.PI * 2),
      drift: random(-0.018, 0.018),
      index: index,
    };
  }

  // Promote 7 of the smallest birds so they become the largest of all.
  var GIANT_COUNT = 7;
  var GIANT_SIZE = 4.35;

  function enlargeSmallestBirds() {
    if (birds.length < GIANT_COUNT) return;

    for (var i = 0; i < birds.length; i++) {
      birds[i].size = birds[i].baseSize;
      birds[i].giant = false;
    }

    var ranked = birds.slice().sort(function (a, b) {
      return a.baseSize - b.baseSize;
    });

    var maxOthers = ranked[GIANT_COUNT].baseSize;
    var giantSize = Math.max(GIANT_SIZE, maxOthers + 1.2);
    for (i = 0; i < GIANT_COUNT; i++) {
      ranked[i].size = giantSize;
      ranked[i].tiny = false;
      ranked[i].giant = true;
    }
  }

  function autoBaseCount() {
    var areaCount = Math.round((width * height) / 1300);
    if (coarsePointer) return Math.max(360, Math.min(580, areaCount));
    return Math.max(720, Math.min(1120, areaCount));
  }

  function syncBirdCount() {
    var normalsTarget;
    var tiniesTarget;
    if (flockParams.birdCount > 0) {
      var total = Math.max(2, Math.round(flockParams.birdCount));
      normalsTarget = Math.ceil(total / 2);
      tiniesTarget = total - normalsTarget;
    } else {
      normalsTarget = autoBaseCount();
      tiniesTarget = normalsTarget;
    }
    var normals = [];
    var tinies = [];
    for (var i = 0; i < birds.length; i++) {
      if (birds[i].tiny) tinies.push(birds[i]);
      else normals.push(birds[i]);
    }
    while (normals.length < normalsTarget) {
      normals.push(createBird(normals.length, false));
    }
    while (tinies.length < tiniesTarget) {
      tinies.push(createBird(tinies.length, true));
    }
    if (normals.length > normalsTarget) normals.length = normalsTarget;
    if (tinies.length > tiniesTarget) tinies.length = tiniesTarget;
    birds = normals.concat(tinies);
    for (i = 0; i < birds.length; i++) birds[i].index = i;
    canvas.dataset.boidCount = String(birds.length);
    enlargeSmallestBirds();
    refreshCountReadout();
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    var oldWidth = width || rect.width;
    var oldHeight = height || rect.height;
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 1.6);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (birds.length) {
      var xScale = width / oldWidth;
      var yScale = height / oldHeight;
      birds.forEach(function (bird) {
        bird.x *= xScale;
        bird.y *= yScale;
      });
    } else {
      reseed();
    }

    syncBirdCount();
  }

  function pointerPosition(event) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = ((event.clientX - rect.left) / rect.width) * width;
    pointer.y = ((event.clientY - rect.top) / rect.height) * height;
    pointer.active = true;
    pointer.lastMove = performance.now();
  }

  function buildGrid(spec) {
    var grid = Object.create(null);
    birds.forEach(function (bird) {
      var gx = Math.floor(bird.x / spec.cell);
      var gy = Math.floor(bird.y / spec.cell);
      var key = gx + ":" + gy;
      if (!grid[key]) grid[key] = [];
      grid[key].push(bird);
    });
    return grid;
  }

  function targetAt(time) {
    if (pointer.active && time - pointer.lastMove < 4200) {
      return { x: pointer.x, y: pointer.y, strength: 1 };
    }

    pointer.active = false;
    return {
      x: width * (0.58 + Math.sin(time * 0.00019) * 0.24),
      y: height * (0.42 + Math.cos(time * 0.00023) * 0.22),
      strength: 0.46,
    };
  }

  function steerBird(bird, grid, target, centerOfMass, time, spec) {
    var gx = Math.floor(bird.x / spec.cell);
    var gy = Math.floor(bird.y / spec.cell);
    var sight = flockParams.neighborRadius;
    var spacing = flockParams.separationRadius;
    var sightSq = sight * sight;
    var spacingSq = spacing * spacing;
    var searchLimit = Math.max(sight, spacing);
    var searchSq = searchLimit * searchLimit;
    var flocks = Math.max(1, Math.round(flockParams.flockCount) || 1);
    var subgroup = bird.index % flocks;
    var alignX = 0;
    var alignY = 0;
    var centerX = 0;
    var centerY = 0;
    var separateX = 0;
    var separateY = 0;
    var neighbors = 0;

    for (var ox = -spec.reach; ox <= spec.reach; ox++) {
      for (var oy = -spec.reach; oy <= spec.reach; oy++) {
        var bucket = grid[gx + ox + ":" + (gy + oy)];
        if (!bucket) continue;

        for (var n = 0; n < bucket.length; n++) {
          var other = bucket[n];
          if (other === bird) continue;
          var dx = other.x - bird.x;
          var dy = other.y - bird.y;
          var distanceSquared = dx * dx + dy * dy;
          if (distanceSquared === 0 || distanceSquared > searchSq) continue;

          if (distanceSquared <= sightSq && other.index % flocks === subgroup) {
            neighbors++;
            alignX += other.vx;
            alignY += other.vy;
            centerX += other.x;
            centerY += other.y;
          }

          if (distanceSquared < spacingSq) {
            var inverse = 1 / Math.max(distanceSquared, 1);
            var separationBoost =
              other.index % flocks === subgroup ? 1 : flockParams.avoid;
            separateX -= dx * inverse * separationBoost;
            separateY -= dy * inverse * separationBoost;
          }
        }
      }
    }

    var forceX = 0;
    var forceY = 0;

    if (neighbors) {
      alignX /= neighbors;
      alignY /= neighbors;
      var alignment = limitVector(
        alignX - bird.vx,
        alignY - bird.vy,
        flockParams.maxForce
      );
      forceX += alignment.x * flockParams.alignment;
      forceY += alignment.y * flockParams.alignment;

      centerX = centerX / neighbors - bird.x;
      centerY = centerY / neighbors - bird.y;
      var cohesion = limitVector(centerX, centerY, flockParams.maxForce);
      forceX += cohesion.x * flockParams.cohesion;
      forceY += cohesion.y * flockParams.cohesion;

      var separation = limitVector(
        separateX,
        separateY,
        flockParams.maxForce * 1.7
      );
      forceX += separation.x * flockParams.separation;
      forceY += separation.y * flockParams.separation;
    }

    var massPull = limitVector(
      centerOfMass.x - bird.x,
      centerOfMass.y - bird.y,
      flockParams.maxForce
    );
    forceX += massPull.x * flockParams.shared;
    forceY += massPull.y * flockParams.shared;

    var screenPull = limitVector(
      width * 0.5 - bird.x,
      height * 0.44 - bird.y,
      flockParams.maxForce
    );
    var screenWeight = 0.34 / Math.max(1, flockParams.spread);
    forceX += screenPull.x * screenWeight;
    forceY += screenPull.y * screenWeight;

    var subgroupAngle =
      (subgroup / flocks) * Math.PI * 2 +
      time * (0.000075 + (subgroup % 2) * 0.000025);
    var rawSplitCycle =
      (Math.sin(time * 0.00048 - Math.PI / 2) + 1) * 0.5;
    var splitCycle = Math.pow(rawSplitCycle, 1.35);
    var spreadScale = flocks <= 1 ? 0 : flockParams.spread;
    var subgroupRadius =
      spreadScale *
      (36 +
        splitCycle * 95 +
        (subgroup % 3) * 10 +
        Math.sin(time * 0.00055 + subgroup) * 12);
    var centeredTargetX = target.x * 0.72 + width * 0.5 * 0.28;
    var centeredTargetY = target.y * 0.72 + height * 0.44 * 0.28;
    var localTargetX =
      centeredTargetX + Math.cos(subgroupAngle) * subgroupRadius;
    var localTargetY =
      centeredTargetY + Math.sin(subgroupAngle) * subgroupRadius * 0.62;
    var targetX = localTargetX - bird.x;
    var targetY = localTargetY - bird.y;
    var targetDistance = Math.sqrt(targetX * targetX + targetY * targetY) || 1;
    var maxSpeed = Math.max(0.05, flockParams.maxSpeed);
    var desiredSpeed = maxSpeed;

    if (targetDistance < 70) {
      desiredSpeed *= Math.max(0.34, targetDistance / 70);
      var orbitDirection = bird.index % 2 ? 1 : -1;
      forceX += (-targetY / targetDistance) * 0.019 * orbitDirection;
      forceY += (targetX / targetDistance) * 0.019 * orbitDirection;
    }

    var seekX = (targetX / targetDistance) * desiredSpeed - bird.vx;
    var seekY = (targetY / targetDistance) * desiredSpeed - bird.vy;
    var seek = limitVector(seekX, seekY, flockParams.maxForce);
    forceX += seek.x * (flockParams.seek * target.strength);
    forceY += seek.y * (flockParams.seek * target.strength);

    var wave = time * 0.0008 + bird.phase;
    var flutter = flockParams.wander;
    forceX += (Math.cos(wave) * 0.006 + bird.drift) * flutter;
    forceY += Math.sin(wave * 0.83) * 0.006 * flutter;

    var margin = 72;
    if (bird.x < margin) forceX += ((margin - bird.x) / margin) * 0.11;
    if (bird.x > width - margin) {
      forceX -= ((bird.x - (width - margin)) / margin) * 0.11;
    }
    if (bird.y < margin) forceY += ((margin - bird.y) / margin) * 0.11;
    if (bird.y > height - margin) {
      forceY -= ((bird.y - (height - margin)) / margin) * 0.11;
    }

    return { x: forceX, y: forceY };
  }

  function update(time, delta) {
    var spec = gridSpec();
    var grid = buildGrid(spec);
    var target = targetAt(time);
    var timeScale = Math.min(1.65, Math.max(0.45, delta / 16.667));
    var centerOfMass = birds.reduce(
      function (center, bird) {
        center.x += bird.x;
        center.y += bird.y;
        return center;
      },
      { x: 0, y: 0 }
    );
    centerOfMass.x /= birds.length || 1;
    centerOfMass.y /= birds.length || 1;

    birds.forEach(function (bird) {
      var force = steerBird(bird, grid, target, centerOfMass, time, spec);
      bird.vx += force.x * timeScale;
      bird.vy += force.y * timeScale;

      var maxSpeed = Math.max(0.05, flockParams.maxSpeed);
      var minSpeed = Math.min(Math.max(0, flockParams.minSpeed), maxSpeed);
      var speed = Math.sqrt(bird.vx * bird.vx + bird.vy * bird.vy);
      if (speed > maxSpeed) {
        bird.vx = (bird.vx / speed) * maxSpeed;
        bird.vy = (bird.vy / speed) * maxSpeed;
      } else if (minSpeed > 0 && speed < minSpeed && speed > 0) {
        bird.vx = (bird.vx / speed) * minSpeed;
        bird.vy = (bird.vy / speed) * minSpeed;
      }

      bird.x += bird.vx * timeScale;
      bird.y += bird.vy * timeScale;
    });
  }

  function drawBird(bird, time) {
    var angle = Math.atan2(bird.vy, bird.vx);
    var flap = Math.sin(time * 0.011 + bird.phase);
    var size = bird.size * flockParams.sizeScale;
    var symbolScale = size * 0.009;

    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(angle);
    ctx.scale(symbolScale, symbolScale * (0.92 + flap * 0.08));
    ctx.translate(-94.5, -134);
    ctx.fillStyle = "rgba(0, 0, 0, 0.72)";
    ctx.fill(birdSymbol);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 12;
    ctx.strokeStyle = "rgba(0, 0, 0, 1)";
    ctx.stroke(birdSymbol);
    ctx.restore();
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    birds.forEach(function (bird) {
      drawBird(bird, time);
    });
  }

  function animate(time) {
    var delta = lastTime ? time - lastTime : 16.667;
    lastTime = time;
    update(time, delta);
    draw(time);
    frameId = requestAnimationFrame(animate);
  }

  function drawReducedMotionFlock() {
    var target = {
      x: width * 0.68,
      y: height * 0.42,
    };
    birds.forEach(function (bird, index) {
      var spiral = index * 0.52;
      var radius = 18 + (index % 34) * 4.2;
      bird.x = target.x + Math.cos(spiral) * radius;
      bird.y = target.y + Math.sin(spiral) * radius * 0.52;
      bird.vx = Math.cos(spiral + Math.PI / 2);
      bird.vy = Math.sin(spiral + Math.PI / 2);
    });
    draw(0);
  }

  function start() {
    resize();
    if (reducedMotion) {
      drawReducedMotionFlock();
      return;
    }
    frameId = requestAnimationFrame(animate);
  }

  window.addEventListener("pointermove", pointerPosition, { passive: true });
  window.addEventListener("pointerdown", pointerPosition, { passive: true });
  window.addEventListener("resize", function () {
    window.clearTimeout(resize._timer);
    resize._timer = window.setTimeout(function () {
      resize();
      if (reducedMotion) drawReducedMotionFlock();
    }, 100);
  });
  function refreshCountReadout() {
    var input = document.getElementById("flock-param-birdCount");
    var output = document.getElementById("flock-out-birdCount");
    if (!input || !output) return;
    if (flockParams.birdCount > 0) {
      output.textContent = formatFlockValue(
        flockField("birdCount"),
        flockParams.birdCount
      );
      return;
    }
    input.value = String(birds.length);
    output.textContent = String(birds.length);
  }

  function resetFlockParams() {
    Object.keys(flockDefaults).forEach(function (key) {
      flockParams[key] = flockDefaults[key];
    });
    try {
      localStorage.removeItem(FLOCK_STORAGE_KEY);
    } catch (err) {
      /* ignore */
    }
    syncBirdCount();
    paintFlockControls();
    if (reducedMotion) drawReducedMotionFlock();
  }

  function paintFlockControls() {
    flockFields.forEach(function (field) {
      var input = document.getElementById("flock-param-" + field.key);
      var output = document.getElementById("flock-out-" + field.key);
      if (!input || !output) return;
      var value =
        field.key === "birdCount" && !(flockParams.birdCount > 0)
          ? birds.length
          : flockParams[field.key];
      input.value = String(value);
      output.textContent = formatFlockValue(field, value);
    });
  }

  function mountFlockControls() {
    var root = document.getElementById("flock-controls");
    var tab = document.getElementById("flock-controls-tab");
    var panel = document.getElementById("flock-controls-panel");
    var fields = document.getElementById("flock-controls-fields");
    var reset = document.getElementById("flock-controls-reset");
    if (!root || !tab || !panel || !fields || !reset) return;

    var currentGroup = "";
    flockFields.forEach(function (field) {
      if (field.group && field.group !== currentGroup) {
        currentGroup = field.group;
        var heading = document.createElement("p");
        heading.className = "flock-controls-group";
        heading.textContent = field.group;
        fields.appendChild(heading);
      }

      var label = document.createElement("label");
      label.className = "flock-field";
      label.title = field.title || "";

      var name = document.createElement("span");
      name.textContent = field.label;

      var output = document.createElement("output");
      output.id = "flock-out-" + field.key;
      output.htmlFor = "flock-param-" + field.key;

      var input = document.createElement("input");
      input.type = "range";
      input.id = "flock-param-" + field.key;
      input.min = String(field.min);
      input.max = String(field.max);
      input.step = String(field.step);
      input.setAttribute("aria-label", field.label);

      label.appendChild(name);
      label.appendChild(output);
      label.appendChild(input);
      fields.appendChild(label);

      input.addEventListener("input", function () {
        flockParams[field.key] = clampFlockParam(field.key, Number(input.value));
        output.textContent = formatFlockValue(field, flockParams[field.key]);
        if (field.key === "birdCount") syncBirdCount();
        saveFlockParams();
        if (reducedMotion) drawReducedMotionFlock();
      });
    });

    function setOpen(open) {
      panel.hidden = !open;
      tab.setAttribute("aria-expanded", open ? "true" : "false");
      root.classList.toggle("is-open", open);
    }

    tab.addEventListener("click", function () {
      setOpen(panel.hidden);
    });
    reset.addEventListener("click", resetFlockParams);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) setOpen(false);
    });
    panel.addEventListener("submit", function (event) {
      event.preventDefault();
    });

    paintFlockControls();
  }

  window.__starlingFlock = {
    get count() {
      return birds.length;
    },
    get params() {
      return flockParams;
    },
    get target() {
      return { x: pointer.x, y: pointer.y, active: pointer.active };
    },
    get running() {
      return reducedMotion ? false : !!frameId;
    },
  };

  mountFlockControls();
  start();
})();
