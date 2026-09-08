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

  var CELL_SIZE = 22;
  var NEIGHBOR_RADIUS = 28;
  var SEPARATION_RADIUS = 8;
  var MAX_SPEED = coarsePointer ? 1.85 : 2.35;
  var MAX_FORCE = 0.055;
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
    var speed = random(0.65, MAX_SPEED);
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

  function desiredBirdCount() {
    var areaCount = Math.round((width * height) / 1300);
    if (coarsePointer) return Math.max(360, Math.min(580, areaCount));
    return Math.max(720, Math.min(1120, areaCount));
  }

  function syncBirdCount() {
    var base = desiredBirdCount();
    var normals = [];
    var tinies = [];
    for (var i = 0; i < birds.length; i++) {
      if (birds[i].tiny) tinies.push(birds[i]);
      else normals.push(birds[i]);
    }
    while (normals.length < base) normals.push(createBird(normals.length, false));
    while (tinies.length < base) tinies.push(createBird(tinies.length, true));
    if (normals.length > base) normals.length = base;
    if (tinies.length > base) tinies.length = base;
    birds = normals.concat(tinies);
    for (i = 0; i < birds.length; i++) birds[i].index = i;
    canvas.dataset.boidCount = String(birds.length);
    enlargeSmallestBirds();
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

  function buildGrid() {
    var grid = Object.create(null);
    birds.forEach(function (bird) {
      var gx = Math.floor(bird.x / CELL_SIZE);
      var gy = Math.floor(bird.y / CELL_SIZE);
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

  function steerBird(bird, grid, target, centerOfMass, time) {
    var gx = Math.floor(bird.x / CELL_SIZE);
    var gy = Math.floor(bird.y / CELL_SIZE);
    var subgroup = bird.index % 7;
    var alignX = 0;
    var alignY = 0;
    var centerX = 0;
    var centerY = 0;
    var separateX = 0;
    var separateY = 0;
    var neighbors = 0;

    for (var ox = -1; ox <= 1; ox++) {
      for (var oy = -1; oy <= 1; oy++) {
        var bucket = grid[gx + ox + ":" + (gy + oy)];
        if (!bucket) continue;

        for (var n = 0; n < bucket.length; n++) {
          var other = bucket[n];
          if (other === bird) continue;
          var dx = other.x - bird.x;
          var dy = other.y - bird.y;
          var distanceSquared = dx * dx + dy * dy;
          if (
            distanceSquared === 0 ||
            distanceSquared > NEIGHBOR_RADIUS * NEIGHBOR_RADIUS
          ) {
            continue;
          }

          if (other.index % 7 === subgroup) {
            neighbors++;
            alignX += other.vx;
            alignY += other.vy;
            centerX += other.x;
            centerY += other.y;
          }

          if (distanceSquared < SEPARATION_RADIUS * SEPARATION_RADIUS) {
            var inverse = 1 / Math.max(distanceSquared, 1);
            var separationBoost = other.index % 7 === subgroup ? 1 : 1.55;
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
        MAX_FORCE
      );
      forceX += alignment.x * 0.78;
      forceY += alignment.y * 0.78;

      centerX = centerX / neighbors - bird.x;
      centerY = centerY / neighbors - bird.y;
      var cohesion = limitVector(centerX, centerY, MAX_FORCE);
      forceX += cohesion.x * 0.62;
      forceY += cohesion.y * 0.62;

      var separation = limitVector(separateX, separateY, MAX_FORCE * 1.7);
      forceX += separation.x * 2.28;
      forceY += separation.y * 2.28;
    }

    var massPull = limitVector(
      centerOfMass.x - bird.x,
      centerOfMass.y - bird.y,
      MAX_FORCE
    );
    forceX += massPull.x * 0.16;
    forceY += massPull.y * 0.16;

    var screenPull = limitVector(
      width * 0.5 - bird.x,
      height * 0.44 - bird.y,
      MAX_FORCE
    );
    forceX += screenPull.x * 0.34;
    forceY += screenPull.y * 0.34;

    var subgroupAngle =
      (subgroup / 7) * Math.PI * 2 +
      time * (0.000075 + (subgroup % 2) * 0.000025);
    var rawSplitCycle =
      (Math.sin(time * 0.00048 - Math.PI / 2) + 1) * 0.5;
    var splitCycle = Math.pow(rawSplitCycle, 1.35);
    var subgroupRadius =
      36 +
      splitCycle * 95 +
      (subgroup % 3) * 10 +
      Math.sin(time * 0.00055 + subgroup) * 12;
    var centeredTargetX = target.x * 0.72 + width * 0.5 * 0.28;
    var centeredTargetY = target.y * 0.72 + height * 0.44 * 0.28;
    var localTargetX =
      centeredTargetX + Math.cos(subgroupAngle) * subgroupRadius;
    var localTargetY =
      centeredTargetY + Math.sin(subgroupAngle) * subgroupRadius * 0.62;
    var targetX = localTargetX - bird.x;
    var targetY = localTargetY - bird.y;
    var targetDistance = Math.sqrt(targetX * targetX + targetY * targetY) || 1;
    var desiredSpeed = MAX_SPEED;

    if (targetDistance < 70) {
      desiredSpeed *= Math.max(0.34, targetDistance / 70);
      var orbitDirection = bird.index % 2 ? 1 : -1;
      forceX += (-targetY / targetDistance) * 0.019 * orbitDirection;
      forceY += (targetX / targetDistance) * 0.019 * orbitDirection;
    }

    var seekX = (targetX / targetDistance) * desiredSpeed - bird.vx;
    var seekY = (targetY / targetDistance) * desiredSpeed - bird.vy;
    var seek = limitVector(seekX, seekY, MAX_FORCE);
    forceX += seek.x * (0.68 * target.strength);
    forceY += seek.y * (0.68 * target.strength);

    var wave = time * 0.0008 + bird.phase;
    forceX += Math.cos(wave) * 0.006 + bird.drift;
    forceY += Math.sin(wave * 0.83) * 0.006;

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
    var grid = buildGrid();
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
      var force = steerBird(bird, grid, target, centerOfMass, time);
      bird.vx += force.x * timeScale;
      bird.vy += force.y * timeScale;

      var speed = Math.sqrt(bird.vx * bird.vx + bird.vy * bird.vy);
      if (speed > MAX_SPEED) {
        bird.vx = (bird.vx / speed) * MAX_SPEED;
        bird.vy = (bird.vy / speed) * MAX_SPEED;
      } else if (speed < 0.42 && speed > 0) {
        bird.vx = (bird.vx / speed) * 0.42;
        bird.vy = (bird.vy / speed) * 0.42;
      }

      bird.x += bird.vx * timeScale;
      bird.y += bird.vy * timeScale;
    });
  }

  function drawBird(bird, time) {
    var angle = Math.atan2(bird.vy, bird.vx);
    var flap = Math.sin(time * 0.011 + bird.phase);
    var size = bird.size;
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
  window.__starlingFlock = {
    get count() {
      return birds.length;
    },
    get target() {
      return { x: pointer.x, y: pointer.y, active: pointer.active };
    },
    get running() {
      return reducedMotion ? false : !!frameId;
    },
  };

  start();
})();
