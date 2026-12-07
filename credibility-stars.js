(function () {
  var TIERS = ["green", "blue", "purple", "yellow"];
  var TIER_COLORS = {
    green: "#22c55e",
    blue: "#3b82f6",
    purple: "#000000",
    yellow: "#eab308",
  };
  var TIER_LABELS = {
    green: "Green",
    blue: "Blue",
    purple: "Purple",
    yellow: "Yellow",
  };
  var DEFAULT_CREDIBILITY = { tier: "green", stars: 3 };
  var MAX_STARS = 7;
  /* Tier markers are shapes now: circles < triangles < squares.
     One shape type per member, chosen by tier colour; the count (0-7) is kept. */
  var TIER_SHAPES = {
    green: "circle",
    blue: "triangle",
    purple: "square",
    yellow: "square",
  };
  var SHAPE_NAMES = {
    circle: ["circle", "circles"],
    triangle: ["triangle", "triangles"],
    square: ["square", "squares"],
  };

  function shapeForTier(tier) {
    return TIER_SHAPES[tier] || "circle";
  }

  function shapeWord(tier, count) {
    var names = SHAPE_NAMES[shapeForTier(tier)];
    return count === 1 ? names[0] : names[1];
  }

  /** Inline SVG shape. size is any CSS length (e.g. "6px" or "1em"). */
  function renderShapeSvg(shape, color, size) {
    var body;
    if (shape === "triangle") {
      body = '<polygon points="5,0.9 9.6,8.9 0.4,8.9"/>';
    } else if (shape === "square") {
      body = '<rect x="1" y="1" width="8" height="8" rx="0.6"/>';
    } else {
      body = '<circle cx="5" cy="5" r="4.2"/>';
    }
    return (
      '<svg class="credibility-shape-svg" viewBox="0 0 10 10" width="' +
      size +
      '" height="' +
      size +
      '" focusable="false" aria-hidden="true" style="display:block;overflow:visible">' +
      '<g fill="' +
      color +
      '" stroke="rgba(0,0,0,0.65)" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke">' +
      body +
      "</g></svg>"
    );
  }

  function renderShapeForTier(tier, size) {
    return renderShapeSvg(shapeForTier(tier), TIER_COLORS[tier], size);
  }

  function normalizeCredibility(cred) {
    if (!cred || typeof cred !== "object") {
      return { tier: DEFAULT_CREDIBILITY.tier, stars: DEFAULT_CREDIBILITY.stars };
    }
    var tier = TIERS.indexOf(cred.tier) >= 0 ? cred.tier : DEFAULT_CREDIBILITY.tier;
    var stars = parseInt(cred.stars, 10);
    if (isNaN(stars)) stars = DEFAULT_CREDIBILITY.stars;
    stars = Math.max(0, Math.min(MAX_STARS, stars));
    return { tier: tier, stars: stars };
  }

  function getTierIndex(cred) {
    return TIERS.indexOf(normalizeCredibility(cred).tier);
  }

  function isMaxCredibility(cred) {
    var c = normalizeCredibility(cred);
    return c.tier === "yellow" && c.stars === MAX_STARS;
  }

  function getCredibilityLabel(cred) {
    var c = normalizeCredibility(cred);
    if (c.stars === 0) return "No credibility shapes";
    var tierName = TIER_LABELS[c.tier] || c.tier;
    return c.stars + " " + tierName.toLowerCase() + " " + shapeWord(c.tier, c.stars);
  }

  function getCredibilitySummary(cred) {
    var c = normalizeCredibility(cred);
    if (isMaxCredibility(c)) {
      return "Highest credibility — 7 yellow squares";
    }
    if (c.stars === 0) {
      return "Building credibility — no shapes yet";
    }
    var tierName = TIER_LABELS[c.tier] || c.tier;
    var next =
      c.stars < MAX_STARS
        ? MAX_STARS - c.stars + " more " + tierName.toLowerCase() + " " +
          shapeWord(c.tier, MAX_STARS - c.stars) +
          " to advance"
        : "Ready to advance to " +
          (TIER_LABELS[TIERS[getTierIndex(c) + 1]] || "the next tier").toLowerCase() +
          " " +
          shapeWord(TIERS[getTierIndex(c) + 1], 2);
    return c.stars + " of 7 " + tierName.toLowerCase() + " " + shapeWord(c.tier, c.stars) + " · " + next;
  }

  function ringRadiusPercent(size) {
    if (size === "xl" || size === "lg") return 43;
    if (size === "invite") return 42;
    if (size === "sm" || size === "xs") return 40;
    return 41;
  }

  /** Arc along the bottom of the avatar (centered at 90°). */
  function starArcAngles(count, size) {
    if (count <= 0) return [];
    if (count === 1) return [90];
    var arc =
      count <= 3 ? 48 : count <= 5 ? 64 : count <= 6 ? 78 : 90;
    if (size === "xs" || size === "sm") arc *= 0.9;
    var center = 90;
    var start = center - arc / 2;
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push(start + (arc * i) / (count - 1));
    }
    return out;
  }

  function starLayoutPositions(count, size) {
    if (count <= 0) return [];
    var radius = ringRadiusPercent(size);
    return starArcAngles(count, size).map(function (deg) {
      var rad = (deg * Math.PI) / 180;
      return {
        x: 50 + radius * Math.cos(rad),
        y: 50 + radius * Math.sin(rad),
      };
    });
  }

  function starPixelSize(size) {
    if (size === "xs") return 3;
    if (size === "sm") return 4;
    if (size === "invite") return 5;
    if (size === "lg") return 9;
    if (size === "xl") return 10;
    return 6;
  }

  function renderStarsRingHtml(cred, size) {
    var c = normalizeCredibility(cred);
    if (c.stars === 0) return "";
    var px = starPixelSize(size);
    var shapePx = Math.round(px * 1.15 * 10) / 10;
    var color = TIER_COLORS[c.tier];
    var positions = starLayoutPositions(c.stars, size);
    return (
      '<span class="credibility-star-ring credibility-star-ring--arc" aria-hidden="true">' +
      positions
        .map(function (pos) {
          return (
            '<span class="credibility-star credibility-shape credibility-shape--' +
            shapeForTier(c.tier) +
            " credibility-star--" +
            c.tier +
            '" style="left:' +
            pos.x.toFixed(1) +
            "%;top:" +
            pos.y.toFixed(1) +
            "%;color:" +
            color +
            ";font-size:" +
            px +
            'px" aria-hidden="true">' +
            renderShapeSvg(shapeForTier(c.tier), color, shapePx + "px") +
            "</span>"
          );
        })
        .join("") +
      "</span>"
    );
  }

  function renderCredibilityBadgeHtml(cred, size) {
    var c = normalizeCredibility(cred);
    if (c.stars === 0) {
      return '<span class="credibility-badge credibility-badge--empty">No shapes</span>';
    }
    var color = TIER_COLORS[c.tier];
    var stars = "";
    for (var i = 0; i < c.stars; i++) {
      stars +=
        '<span class="credibility-badge-star credibility-badge-shape" style="color:' +
        color +
        '">' +
        renderShapeForTier(c.tier, "1em") +
        "</span>";
    }
    var tierName = TIER_LABELS[c.tier] || c.tier;
    return (
      '<div class="credibility-badge credibility-badge--' +
      (size || "md") +
      '" role="img" aria-label="' +
      getCredibilityLabel(c) +
      '">' +
      '<span class="credibility-badge-stars">' +
      stars +
      "</span>" +
      '<span class="credibility-badge-tier">' +
      tierName +
      " tier</span>" +
      "</div>"
    );
  }

  function ensureWrap(avatarEl, size) {
    var parent = avatarEl.parentElement;
    if (parent && parent.classList.contains("avatar-with-credibility")) {
      parent.className =
        "avatar-with-credibility avatar-with-credibility--" + (size || "md");
      return parent;
    }
    var wrap = document.createElement("span");
    wrap.className =
      "avatar-with-credibility avatar-with-credibility--" + (size || "md");
    avatarEl.parentNode.insertBefore(wrap, avatarEl);
    wrap.appendChild(avatarEl);
    return wrap;
  }

  function applyToAvatar(avatarEl, cred, size) {
    if (!avatarEl) return;
    var c = normalizeCredibility(cred);
    var wrap = ensureWrap(avatarEl, size);
    wrap.setAttribute("title", getCredibilityLabel(c));
    var existing = wrap.querySelector(".credibility-star-ring");
    if (existing) existing.remove();
    if (c.stars > 0) {
      var temp = document.createElement("span");
      temp.innerHTML = renderStarsRingHtml(c, size);
      wrap.insertBefore(temp.firstChild, avatarEl);
    }
  }

  /** Adds a star ring inside an already-positioned circular element (e.g. invite slot). */
  function attachStars(containerEl, cred, size) {
    if (!containerEl) return;
    var c = normalizeCredibility(cred);
    containerEl.setAttribute("title", getCredibilityLabel(c));
    var existing = containerEl.querySelector(":scope > .credibility-star-ring");
    if (existing) existing.remove();
    if (c.stars > 0) {
      var temp = document.createElement("span");
      temp.innerHTML = renderStarsRingHtml(c, size);
      containerEl.insertBefore(temp.firstChild, containerEl.firstChild);
    }
  }

  function buildAvatarHtml(opts) {
    var className = opts.className || "";
    var bg = opts.background || "#000000";
    var emoji = opts.emoji != null ? opts.emoji : "?";
    var size = opts.size || "md";
    var cred = normalizeCredibility(opts.credibility);
    var ring = renderStarsRingHtml(cred, size);
    return (
      '<span class="avatar-with-credibility avatar-with-credibility--' +
      size +
      '" title="' +
      escapeAttr(getCredibilityLabel(cred)) +
      '">' +
      ring +
      '<span class="' +
      escapeAttr(className) +
      '" style="background:' +
      escapeAttr(bg) +
      '">' +
      escapeHtml(String(emoji)) +
      "</span></span>"
    );
  }

  function createAvatarElement(opts) {
    var wrap = document.createElement("span");
    wrap.className =
      "avatar-with-credibility avatar-with-credibility--" + (opts.size || "md");
    var cred = normalizeCredibility(opts.credibility);
    wrap.setAttribute("title", getCredibilityLabel(cred));
    if (cred.stars > 0) {
      var ringFrag = document.createElement("span");
      ringFrag.innerHTML = renderStarsRingHtml(cred, opts.size || "md");
      wrap.appendChild(ringFrag.firstChild);
    }
    var avatar = document.createElement("span");
    avatar.className = opts.className || "";
    avatar.textContent = opts.emoji != null ? opts.emoji : "?";
    if (opts.background) avatar.style.background = opts.background;
    wrap.appendChild(avatar);
    return wrap;
  }

  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function escapeAttr(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  function getMemberCredibility(member) {
    if (!member) return normalizeCredibility(null);

    if (member.id === "u-self") {
      if (window.StarlingSession && window.StarlingSession.getUser) {
        var user = window.StarlingSession.getUser();
        if (user && user.credibility) {
          return normalizeCredibility(user.credibility);
        }
      }
      if (window.StarlingSession && window.StarlingSession.DEFAULT_CREDIBILITY) {
        return normalizeCredibility(window.StarlingSession.DEFAULT_CREDIBILITY);
      }
    }

    if (
      member.id &&
      window.StarlingUserTeams &&
      window.StarlingUserTeams.DEMO_MEMBER_PRESETS &&
      window.StarlingUserTeams.DEMO_MEMBER_PRESETS[member.id]
    ) {
      return normalizeCredibility(
        window.StarlingUserTeams.DEMO_MEMBER_PRESETS[member.id]
      );
    }

    if (member.credibility) {
      return normalizeCredibility(member.credibility);
    }

    return normalizeCredibility(null);
  }

  window.StarlingCredibility = {
    TIERS: TIERS,
    TIER_COLORS: TIER_COLORS,
    TIER_LABELS: TIER_LABELS,
    DEFAULT_CREDIBILITY: DEFAULT_CREDIBILITY,
    MAX_STARS: MAX_STARS,
    TIER_SHAPES: TIER_SHAPES,
    getShape: shapeForTier,
    getShapeWord: shapeWord,
    renderShapeSvg: renderShapeSvg,
    renderShapeForTier: renderShapeForTier,
    normalize: normalizeCredibility,
    getLabel: getCredibilityLabel,
    getSummary: getCredibilitySummary,
    isMax: isMaxCredibility,
    getMemberCredibility: getMemberCredibility,
    renderStarsRingHtml: renderStarsRingHtml,
    renderCredibilityBadgeHtml: renderCredibilityBadgeHtml,
    buildAvatarHtml: buildAvatarHtml,
    createAvatarElement: createAvatarElement,
    applyToAvatar: applyToAvatar,
    attachStars: attachStars,
  };
})();
