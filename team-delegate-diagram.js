(function () {
  var RANK_FILL = {
    voter: "#eef2f7",
    representative: "#dbeafe",
    "community-representative": "#f5f5f5",
    "senior-representative": "#ffedd5",
    president: "#fef3c7",
  };

  var RANK_STROKE = {
    voter: "#94a3b8",
    representative: "#2563eb",
    "community-representative": "#000000",
    "senior-representative": "#ea580c",
    president: "#ca8a04",
  };

  function rankLabel(rankId, team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.getMemberRankLabel) {
      return window.StarlingUserTeams.getMemberRankLabel(rankId, team);
    }
    return rankId || "Voter";
  }

  function formatMemberVotes(votes) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.formatQuadraticVoteWeight) {
      return window.StarlingUserTeams.formatQuadraticVoteWeight(votes);
    }
    var value = Number(votes) || 0;
    if (Math.abs(value - Math.round(value)) < 0.05) {
      return String(Math.round(value));
    }
    return value.toFixed(1);
  }

  function memberVoteWeights(team) {
    if (window.StarlingUserTeams && window.StarlingUserTeams.memberVoteWeightsById) {
      return window.StarlingUserTeams.memberVoteWeightsById(team);
    }
    return {};
  }

  function childrenByRepresentative(layout) {
    var map = {};
    (layout.edges || []).forEach(function (edge) {
      if (!map[edge.from]) map[edge.from] = [];
      map[edge.from].push(edge.to);
    });
    return map;
  }

  function controlledVotesForMember(memberId, childrenById, votesById, stack) {
    stack = stack || {};
    if (stack[memberId]) return 0;
    stack[memberId] = true;
    var total = votesById[memberId] || 1;
    (childrenById[memberId] || []).forEach(function (childId) {
      total += controlledVotesForMember(childId, childrenById, votesById, stack);
    });
    return total;
  }

  function maxVoterColumnDepth(positions, membersById) {
    var depth = 0;
    Object.keys(positions).forEach(function (id) {
      var member = membersById[id];
      if (!member || (member.rank || "voter") !== "voter") return;
      depth = Math.max(depth, positions[id].depth);
    });
    return depth;
  }

  /**
   * Align delegation columns: representative groups and independent voters share
   * the same voter column (e.g. Iris's voters, Elise, Hassan, and You).
   */
  function alignDelegationColumns(positions, membersById, childrenById) {
    var targetVoterDepth = maxVoterColumnDepth(positions, membersById);
    if (targetVoterDepth <= 1) return;

    function bumpSubtree(nodeId, delta) {
      if (!delta || !positions[nodeId]) return;
      positions[nodeId].depth += delta;
      (childrenById[nodeId] || []).forEach(function (childId) {
        bumpSubtree(childId, delta);
      });
    }

    function maxVoterDepthInSubtree(repId) {
      var maxDepth = 0;
      function walk(nodeId) {
        var member = membersById[nodeId];
        if (member && (member.rank || "voter") === "voter") {
          maxDepth = Math.max(maxDepth, positions[nodeId].depth);
        }
        (childrenById[nodeId] || []).forEach(walk);
      }
      walk(repId);
      return maxDepth;
    }

    Object.keys(membersById).forEach(function (id) {
      var member = membersById[id];
      if (!member || member.rank !== "representative" || !positions[id]) return;
      var localMax = maxVoterDepthInSubtree(id);
      if (!localMax || localMax >= targetVoterDepth) return;
      bumpSubtree(id, targetVoterDepth - localMax);
    });

    targetVoterDepth = maxVoterColumnDepth(positions, membersById);
    if (targetVoterDepth <= 1) return;

    Object.keys(positions).forEach(function (id) {
      var member = membersById[id];
      if (!member || !positions[id]) return;
      var rank = member.rank || "voter";
      var isSelf = member.id === "u-self";
      if (rank !== "voter" && !isSelf) return;
      if (positions[id].depth < targetVoterDepth) {
        positions[id].depth = targetVoterDepth;
      }
    });
  }

  function memberFirstName(member) {
    if (!member || !member.name) return "";
    return String(member.name).trim().split(/\s+/)[0];
  }

  function collectSubtreeIds(rootId, childrenById, bucket) {
    bucket = bucket || {};
    if (!rootId || bucket[rootId]) return bucket;
    bucket[rootId] = true;
    (childrenById[rootId] || []).forEach(function (childId) {
      collectSubtreeIds(childId, childrenById, bucket);
    });
    return bucket;
  }

  function subtreeVerticalBounds(subtreeIds, positions, nodeHeight) {
    var ymin = Infinity;
    var ymax = -Infinity;
    Object.keys(subtreeIds).forEach(function (id) {
      if (!positions[id]) return;
      ymin = Math.min(ymin, positions[id].y);
      ymax = Math.max(ymax, positions[id].y + nodeHeight);
    });
    if (!isFinite(ymin)) return null;
    return { ymin: ymin, ymax: ymax };
  }

  /** Add breathing room above and below a representative-led group (e.g. Iris). */
  function addSpacingAroundLeaderGroup(
    positions,
    membersById,
    childrenById,
    nodeHeight,
    leaderId,
    spacing
  ) {
    if (!leaderId || !positions[leaderId] || spacing <= 0) return;

    var subtreeIds = collectSubtreeIds(leaderId, childrenById);
    var bounds = subtreeVerticalBounds(subtreeIds, positions, nodeHeight);
    if (!bounds) return;

    Object.keys(subtreeIds).forEach(function (id) {
      if (positions[id]) positions[id].y += spacing;
    });

    Object.keys(positions).forEach(function (id) {
      if (subtreeIds[id]) return;
      if (positions[id].y >= bounds.ymax) {
        positions[id].y += spacing * 2;
      }
    });
  }

  function findRepresentativeLeaderId(membersById, firstName) {
    var leaderId = null;
    Object.keys(membersById).forEach(function (id) {
      var member = membersById[id];
      if (!member || member.rank !== "representative") return;
      if (memberFirstName(member) !== firstName) return;
      leaderId = id;
    });
    return leaderId;
  }

  function maxLayoutY(positions, nodeHeight) {
    var maxY = 0;
    Object.keys(positions).forEach(function (id) {
      if (!positions[id]) return;
      maxY = Math.max(maxY, positions[id].y + nodeHeight);
    });
    return maxY;
  }

  function buildDelegateLayout(team, options) {
    options = options || {};
    var nodeWidth = options.nodeWidth || 148;
    var nodeHeight = options.nodeHeight || 40;
    var hGap = options.hGap || 56;
    var vGap = options.vGap || 10;
    var padX = options.padX || 24;
    var padY = options.padY || 36;
    var context = options.context || "all";

    if (!team || !team.members || !team.members.length) {
      return null;
    }

    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.migrateDelegatesToByContext
    ) {
      window.StarlingUserTeams.migrateDelegatesToByContext(team);
    }

    var membersById = {};
    var childrenById = {};
    var seenChild = {};

    team.members.forEach(function (member) {
      if (!member || !member.id) return;
      membersById[member.id] = member;
      childrenById[member.id] = [];
    });

    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.buildDelegationChildrenById
    ) {
      childrenById = window.StarlingUserTeams.buildDelegationChildrenById(
        team,
        context
      );
      Object.keys(childrenById).forEach(function (parentId) {
        (childrenById[parentId] || []).forEach(function (childId) {
          seenChild[childId] = true;
        });
      });
    } else {
      var delegates = team.delegates || {};
      Object.keys(delegates).forEach(function (memberId) {
        var delegateId = delegates[memberId];
        if (
          !membersById[memberId] ||
          !membersById[delegateId] ||
          memberId === delegateId
        ) {
          return;
        }
        childrenById[delegateId].push(memberId);
        seenChild[memberId] = true;
      });
    }

    function incomingDelegateCount(memberId) {
      return (childrenById[memberId] && childrenById[memberId].length) || 0;
    }

    function hasOutgoingDelegate(memberId) {
      return !!seenChild[memberId];
    }

    function compareMembersByDelegateStrength(a, b) {
      var aIncoming = incomingDelegateCount(a);
      var bIncoming = incomingDelegateCount(b);
      if (bIncoming !== aIncoming) return bIncoming - aIncoming;
      var aOutgoing = hasOutgoingDelegate(a) ? 1 : 0;
      var bOutgoing = hasOutgoingDelegate(b) ? 1 : 0;
      if (aOutgoing !== bOutgoing) return aOutgoing - bOutgoing;
      var aName = ((membersById[a] && membersById[a].name) || "").toLowerCase();
      var bName = ((membersById[b] && membersById[b].name) || "").toLowerCase();
      return aName.localeCompare(bName);
    }

    Object.keys(childrenById).forEach(function (id) {
      childrenById[id].sort(compareMembersByDelegateStrength);
    });

    var roots = team.members
      .filter(function (member) {
        return member && member.id && !seenChild[member.id];
      })
      .map(function (member) {
        return member.id;
      });

    if (!roots.length) {
      var self = team.members.find(function (m) {
        return m && m.id === "u-self";
      });
      if (self) roots = [self.id];
    }
    roots.sort(compareMembersByDelegateStrength);

    var positions = {};
    var edges = [];
    var placed = {};
    var yCursor = 0;
    var maxDepth = 0;

    function placeNode(nodeId, depth, stack) {
      if (placed[nodeId]) return positions[nodeId].y;
      stack = stack || {};
      if (stack[nodeId]) {
        positions[nodeId] = { depth: depth, y: yCursor };
        yCursor += nodeHeight + vGap;
        placed[nodeId] = true;
        maxDepth = Math.max(maxDepth, depth);
        return positions[nodeId].y;
      }

      stack[nodeId] = true;
      var children = childrenById[nodeId] || [];
      var childY = [];
      children.forEach(function (childId) {
        edges.push({ from: nodeId, to: childId });
        childY.push(placeNode(childId, depth + 1, Object.assign({}, stack)));
      });

      var y = childY.length
        ? (Math.min.apply(null, childY) + Math.max.apply(null, childY)) / 2
        : yCursor;
      if (!childY.length) yCursor += nodeHeight + vGap;
      positions[nodeId] = { depth: depth, y: y };
      placed[nodeId] = true;
      maxDepth = Math.max(maxDepth, depth);
      return y;
    }

    roots.forEach(function (rootId) {
      placeNode(rootId, 1, {});
    });

    Object.keys(membersById).forEach(function (id) {
      if (!placed[id]) placeNode(id, 1, {});
    });

    alignDelegationColumns(positions, membersById, childrenById);

    var irisLeaderId = findRepresentativeLeaderId(membersById, "Iris");
    if (irisLeaderId) {
      addSpacingAroundLeaderGroup(
        positions,
        membersById,
        childrenById,
        nodeHeight,
        irisLeaderId,
        Math.max(28, Math.round(vGap * 2.5))
      );
    }

    Object.keys(positions).forEach(function (id) {
      maxDepth = Math.max(maxDepth, positions[id].depth);
    });

    var logicalHeight = Math.max(
      nodeHeight + padY * 2,
      maxLayoutY(positions, nodeHeight) + padY
    );
    var logicalWidth =
      padX * 2 + (maxDepth + 1) * nodeWidth + maxDepth * hGap;

    return {
      team: team,
      membersById: membersById,
      positions: positions,
      edges: edges,
      maxDepth: maxDepth,
      width: logicalWidth,
      height: logicalHeight,
      nodeWidth: nodeWidth,
      nodeHeight: nodeHeight,
      hGap: hGap,
      padX: padX,
      padY: padY,
    };
  }

  function nodeX(layout, depth) {
    return (
      layout.padX +
      (depth - 1) * (layout.nodeWidth + layout.hGap)
    );
  }

  function columnLabelSpecs(layout) {
    var specs = [
      { rank: "voter", label: "Independent / voters" },
      { rank: "representative", label: "Representatives" },
      { rank: "community-representative", label: "Community reps" },
      { rank: "senior-representative", label: "Senior reps" },
      { rank: "president", label: "Leadership" },
    ];
    var labelY = Math.max(16, Math.round(layout.padY * 0.48));

    return specs
      .map(function (spec) {
        var centers = [];
        Object.keys(layout.membersById).forEach(function (id) {
          var member = layout.membersById[id];
          var pos = layout.positions[id];
          if (!member || !pos || (member.rank || "voter") !== spec.rank) return;
          centers.push(nodeX(layout, pos.depth) + layout.nodeWidth / 2);
        });
        if (!centers.length) return null;
        return {
          label: spec.label,
          x:
            centers.reduce(function (sum, x) {
              return sum + x;
            }, 0) / centers.length,
          y: labelY,
        };
      })
      .filter(Boolean);
  }

  function renderDelegateSvg(svg, layout) {
    if (!svg || !layout) return;

    var team = layout.team;
    var ns = "http://www.w3.org/2000/svg";
    svg.setAttribute("viewBox", "0 0 " + layout.width + " " + layout.height);
    svg.setAttribute("width", String(layout.width));
    svg.setAttribute("height", String(layout.height));
    svg.setAttribute("role", "img");
    svg.setAttribute(
      "aria-label",
      "Team delegation structure for " +
        (team.groupName || team.name || "team")
    );
    svg.innerHTML = "";

    var defs = document.createElementNS(ns, "defs");
    defs.innerHTML =
      '<marker id="tp-diagram-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">' +
      '<path d="M0,0 L8,4 L0,8 Z" fill="#64748b"/></marker>';
    svg.appendChild(defs);

    var bg = document.createElementNS(ns, "rect");
    bg.setAttribute("x", "0");
    bg.setAttribute("y", "0");
    bg.setAttribute("width", String(layout.width));
    bg.setAttribute("height", String(layout.height));
    bg.setAttribute("fill", "#fafbfc");
    svg.appendChild(bg);

    columnLabelSpecs(layout).forEach(function (spec) {
      var label = document.createElementNS(ns, "text");
      label.setAttribute("x", String(spec.x));
      label.setAttribute("y", String(spec.y));
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "tp-diagram-col-label");
      label.setAttribute("font-size", "11");
      label.setAttribute("fill", "#64748b");
      label.setAttribute("font-weight", "600");
      label.textContent = spec.label;
      svg.appendChild(label);
    });

    var votesById = memberVoteWeights(team);
    var delegateChildren = childrenByRepresentative(layout);

    layout.edges.forEach(function (edge) {
      var from = layout.positions[edge.from];
      var to = layout.positions[edge.to];
      if (!from || !to) return;

      var x1 = nodeX(layout, from.depth) + layout.nodeWidth;
      var y1 = layout.padY + from.y + layout.nodeHeight / 2;
      var x2 = nodeX(layout, to.depth);
      var y2 = layout.padY + to.y + layout.nodeHeight / 2;
      var c1 = x1 + (x2 - x1) * 0.45;
      var c2 = x1 + (x2 - x1) * 0.72;

      var path = document.createElementNS(ns, "path");
      path.setAttribute(
        "d",
        "M " +
          x1 +
          " " +
          y1 +
          " C " +
          c1 +
          " " +
          y1 +
          ", " +
          c2 +
          " " +
          y2 +
          ", " +
          x2 +
          " " +
          y2
      );
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", "#94a3b8");
      path.setAttribute("stroke-width", "1.5");
      path.setAttribute("marker-end", "url(#tp-diagram-arrow)");
      svg.appendChild(path);
    });

    Object.keys(layout.membersById).forEach(function (id) {
      var member = layout.membersById[id];
      var pos = layout.positions[id];
      if (!member || !pos) return;

      var rank = member.rank || "voter";
      var x = nodeX(layout, pos.depth);
      var y = layout.padY + pos.y;
      var fill = RANK_FILL[rank] || RANK_FILL.voter;
      var stroke = RANK_STROKE[rank] || RANK_STROKE.voter;

      var controlledVotes = controlledVotesForMember(id, delegateChildren, votesById, {});
      var voteLabel = formatMemberVotes(controlledVotes);

      var g = document.createElementNS(ns, "g");
      g.setAttribute("class", "tp-diagram-node");

      var nodeTitle = document.createElementNS(ns, "title");
      nodeTitle.textContent =
        (member.name || "Member") +
        " · " +
        voteLabel +
        " vote" +
        (controlledVotes === 1 ? "" : "s") +
        " controlled";
      g.appendChild(nodeTitle);

      var rect = document.createElementNS(ns, "rect");
      rect.setAttribute("x", String(x));
      rect.setAttribute("y", String(y));
      rect.setAttribute("width", String(layout.nodeWidth));
      rect.setAttribute("height", String(layout.nodeHeight));
      rect.setAttribute("rx", "6");
      rect.setAttribute("fill", fill);
      rect.setAttribute("stroke", stroke);
      rect.setAttribute("stroke-width", "1.5");
      g.appendChild(rect);

      var nameText = document.createElementNS(ns, "text");
      nameText.setAttribute("x", String(x + layout.nodeWidth / 2));
      nameText.setAttribute("y", String(y + 16));
      nameText.setAttribute("text-anchor", "middle");
      nameText.setAttribute("font-size", "12");
      nameText.setAttribute("font-weight", "700");
      nameText.setAttribute("fill", "#1e293b");
      nameText.textContent = member.name || "Member";
      g.appendChild(nameText);

      var rankText = document.createElementNS(ns, "text");
      rankText.setAttribute("x", String(x + layout.nodeWidth / 2));
      rankText.setAttribute("y", String(y + 31));
      rankText.setAttribute("text-anchor", "middle");
      rankText.setAttribute("font-size", "9.5");
      rankText.setAttribute("fill", "#64748b");
      rankText.textContent = rankLabel(rank, team);
      g.appendChild(rankText);

      var voteText = document.createElementNS(ns, "text");
      voteText.setAttribute("x", String(x + 6));
      voteText.setAttribute("y", String(y + 11));
      voteText.setAttribute("font-size", "8.5");
      voteText.setAttribute("font-weight", "700");
      voteText.setAttribute("fill", "#475569");
      voteText.textContent = voteLabel;
      g.appendChild(voteText);

      var incoming = (layout.edges || []).filter(function (e) {
        return e.from === id;
      }).length;
      if (incoming > 0) {
        var badge = document.createElementNS(ns, "circle");
        badge.setAttribute("cx", String(x + layout.nodeWidth - 4));
        badge.setAttribute("cy", String(y + 4));
        badge.setAttribute("r", "10");
        badge.setAttribute("fill", stroke);
        g.appendChild(badge);

        var countText = document.createElementNS(ns, "text");
        countText.setAttribute("x", String(x + layout.nodeWidth - 4));
        countText.setAttribute("y", String(y + 8));
        countText.setAttribute("text-anchor", "middle");
        countText.setAttribute("font-size", "9");
        countText.setAttribute("font-weight", "700");
        countText.setAttribute("fill", "#fff");
        countText.textContent = String(incoming);
        g.appendChild(countText);
      }

      svg.appendChild(g);
    });
  }

  function bindPanZoom(viewport, stage, layout, controls) {
    if (!viewport || !stage || !layout) return;

    var scale = 1;
    var tx = 0;
    var ty = 0;
    var dragging = false;
    var lastX = 0;
    var lastY = 0;

    function clampScale(next) {
      return Math.min(4, Math.max(0.12, next));
    }

    function applyTransform() {
      stage.style.transform =
        "translate(" + tx + "px, " + ty + "px) scale(" + scale + ")";
    }

    function fitToView() {
      var vw = viewport.clientWidth || 640;
      var vh = viewport.clientHeight || 420;
      scale = clampScale(
        Math.min(vw / layout.width, vh / layout.height) * 0.96
      );
      tx = (vw - layout.width * scale) / 2;
      ty = (vh - layout.height * scale) / 2;
      applyTransform();
    }

    function zoomAt(factor, clientX, clientY) {
      var rect = viewport.getBoundingClientRect();
      var mx = clientX - rect.left;
      var my = clientY - rect.top;
      var next = clampScale(scale * factor);
      tx = mx - ((mx - tx) * next) / scale;
      ty = my - ((my - ty) * next) / scale;
      scale = next;
      applyTransform();
    }

    viewport.addEventListener(
      "wheel",
      function (event) {
        event.preventDefault();
        var factor = event.deltaY < 0 ? 1.1 : 0.9;
        zoomAt(factor, event.clientX, event.clientY);
      },
      { passive: false }
    );

    viewport.addEventListener("mousedown", function (event) {
      if (event.button !== 0) return;
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      viewport.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", function (event) {
      if (!dragging) return;
      tx += event.clientX - lastX;
      ty += event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      applyTransform();
    });

    window.addEventListener("mouseup", function () {
      dragging = false;
      viewport.classList.remove("is-dragging");
    });

    viewport.addEventListener("touchstart", function (event) {
      if (!event.touches || event.touches.length !== 1) return;
      dragging = true;
      lastX = event.touches[0].clientX;
      lastY = event.touches[0].clientY;
    }, { passive: true });

    viewport.addEventListener("touchmove", function (event) {
      if (!dragging || !event.touches || event.touches.length !== 1) return;
      event.preventDefault();
      tx += event.touches[0].clientX - lastX;
      ty += event.touches[0].clientY - lastY;
      lastX = event.touches[0].clientX;
      lastY = event.touches[0].clientY;
      applyTransform();
    }, { passive: false });

    viewport.addEventListener("touchend", function () {
      dragging = false;
    });

    if (controls) {
      if (controls.zoomIn) {
        controls.zoomIn.addEventListener("click", function () {
          var rect = viewport.getBoundingClientRect();
          zoomAt(1.2, rect.left + rect.width / 2, rect.top + rect.height / 2);
        });
      }
      if (controls.zoomOut) {
        controls.zoomOut.addEventListener("click", function () {
          var rect = viewport.getBoundingClientRect();
          zoomAt(0.84, rect.left + rect.width / 2, rect.top + rect.height / 2);
        });
      }
      if (controls.reset) {
        controls.reset.addEventListener("click", fitToView);
      }
    }

    fitToView();
    window.addEventListener("resize", fitToView);
  }

  function mountZoomableDiagram(container, team, options) {
    if (!container || !team) return null;
    options = options || {};

    var layout = buildDelegateLayout(team, {
      nodeWidth: 152,
      nodeHeight: 42,
      hGap: 64,
      vGap: 12,
      context: options.context || "all",
    });
    if (!layout) return null;

    container.innerHTML =
      '<div class="tp-structure-viewport" id="tp-structure-viewport">' +
      '<div class="tp-structure-stage" id="tp-structure-stage">' +
      '<svg class="tp-structure-svg" id="tp-structure-svg"></svg>' +
      "</div></div>";

    var viewport = container.querySelector("#tp-structure-viewport");
    var stage = container.querySelector("#tp-structure-stage");
    var svg = container.querySelector("#tp-structure-svg");
    renderDelegateSvg(svg, layout);

    var pageControls = {
      zoomIn: document.getElementById("tp-structure-zoom-in"),
      zoomOut: document.getElementById("tp-structure-zoom-out"),
      reset: document.getElementById("tp-structure-zoom-reset"),
    };
    bindPanZoom(viewport, stage, layout, pageControls);

    return layout;
  }

  window.StarlingDelegateDiagram = {
    buildDelegateLayout: buildDelegateLayout,
    renderDelegateSvg: renderDelegateSvg,
    mountZoomableDiagram: mountZoomableDiagram,
  };
})();
