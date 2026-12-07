(function (global) {
  var COLLECTION_KINDS = [
    { key: "strokes", kind: "stroke" },
    { key: "texts", kind: "text" },
    { key: "contracts", kind: "contract" },
    { key: "consensus", kind: "consensus" },
    { key: "polls", kind: "poll" },
    { key: "heatMaps", kind: "heat-map" },
    { key: "images", kind: "photo" },
    { key: "hires", kind: "hire" },
    { key: "staff", kind: "staff" },
    { key: "staffTiles", kind: "staff-tile" },
    { key: "meetings", kind: "meeting" },
    { key: "folders", kind: "folder" },
    { key: "documents", kind: "document" },
    { key: "connectors", kind: "connector" },
  ];

  var EXTRA_KEYS = [
    "starling_hire_board_nominees_v1",
    "starling_hire_board_sources_v1",
    "starling_hire_notes_v2",
    "starling-meeting-availability",
    "starling-team-vaults",
  ];

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function cloneJson(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function boardKey(teamId, priorityId) {
    return String(teamId || "") + ":" + String(priorityId || "");
  }

  function whiteboardStoreKey(teamId, priorityId) {
    return "starling-whiteboard:" + boardKey(teamId, priorityId);
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function collectionLength(board, key) {
    return asArray(board && board[key]).length;
  }

  function boardRichness(board) {
    if (!board) return 0;
    var score = 0;
    COLLECTION_KINDS.forEach(function (entry) {
      score += collectionLength(board, entry.key);
    });
    if (board.layout && asArray(board.layout.elements).length) {
      score += board.layout.elements.length;
    }
    return score;
  }

  function findItem(board, kind, id) {
    if (!board || !id) return null;
    var entry = COLLECTION_KINDS.filter(function (item) {
      return item.kind === kind;
    })[0];
    if (!entry) return null;
    return (
      asArray(board[entry.key]).filter(function (item) {
        return item && item.id === id;
      })[0] || null
    );
  }

  function itemBounds(item) {
    if (!item) return null;
    var width = Number(item.width);
    var height = Number(item.height);
    if (!width || isNaN(width)) width = 0;
    if (!height || isNaN(height)) height = 0;
    return {
      x: Number(item.x) || 0,
      y: Number(item.y) || 0,
      width: width,
      height: height,
    };
  }

  function anchorPointFromBounds(bounds, side, t) {
    var x = bounds.x;
    var y = bounds.y;
    var w = bounds.width;
    var h = bounds.height;
    var along = typeof t === "number" ? Math.max(0, Math.min(1, t)) : 0.5;
    if (side === "n") return { x: x + w * along, y: y };
    if (side === "s") return { x: x + w * along, y: y + h };
    if (side === "e") return { x: x + w, y: y + h * along };
    if (side === "w") return { x: x, y: y + h * along };
    return { x: x + w * 0.5, y: y + h * 0.5 };
  }

  function resolveEndpoint(board, ref) {
    if (!ref) return null;
    if (ref.type === "point" || (!ref.type && (ref.x != null || ref.y != null) && !ref.id)) {
      return { x: Number(ref.x) || 0, y: Number(ref.y) || 0 };
    }
    var item = findItem(board, ref.type, ref.id);
    if (item) {
      var bounds = itemBounds(item);
      if (bounds && (bounds.width || bounds.height || bounds.x || bounds.y)) {
        return anchorPointFromBounds(bounds, ref.side, ref.t);
      }
    }
    if (ref.x != null && ref.y != null) {
      return { x: Number(ref.x) || 0, y: Number(ref.y) || 0 };
    }
    return null;
  }

  function freezeConnectorRef(board, ref) {
    if (!ref || typeof ref !== "object") return ref;
    var point = resolveEndpoint(board, ref);
    if (!point) return ref;
    ref.x = point.x;
    ref.y = point.y;
    return ref;
  }

  function freezeBoardLayout(board) {
    if (!board || typeof board !== "object") return board;
    var elements = [];
    COLLECTION_KINDS.forEach(function (entry) {
      asArray(board[entry.key]).forEach(function (item, index) {
        if (!item) return;
        var record = {
          id: item.id || entry.kind + "-" + index,
          kind: entry.kind,
          collection: entry.key,
          x: item.x,
          y: item.y,
          width: item.width,
          height: item.height,
        };
        if (entry.kind === "stroke" && item.points) {
          record.points = item.points;
        }
        if (entry.kind === "connector") {
          freezeConnectorRef(board, item.from);
          freezeConnectorRef(board, item.to);
          record.from = item.from ? cloneJson(item.from) : null;
          record.to = item.to ? cloneJson(item.to) : null;
          record.pathStyle = item.pathStyle || "straight";
          if (item.points) record.points = item.points;
          record.fromPoint = resolveEndpoint(board, item.from);
          record.toPoint = resolveEndpoint(board, item.to);
        }
        elements.push(record);
      });
    });
    board.layout = {
      version: 1,
      camera: {
        panX: board.panX || 0,
        panY: board.panY || 0,
        zoom: board.zoom == null ? 1 : board.zoom,
      },
      elements: elements,
    };
    return board;
  }

  function applyBoardLayout(board) {
    if (!board || typeof board !== "object") return board;
    var layout = board.layout;
    if (layout && layout.camera) {
      if (board.panX == null) board.panX = layout.camera.panX || 0;
      if (board.panY == null) board.panY = layout.camera.panY || 0;
      if (board.zoom == null) board.zoom = layout.camera.zoom == null ? 1 : layout.camera.zoom;
    }
    asArray(layout && layout.elements).forEach(function (record) {
      if (!record) return;
      if (record.kind === "connector") {
        var connector = findItem(board, "connector", record.id);
        if (!connector) return;
        if (record.from) connector.from = Object.assign({}, connector.from || {}, record.from);
        if (record.to) connector.to = Object.assign({}, connector.to || {}, record.to);
        if (record.fromPoint) {
          connector.from = Object.assign({}, connector.from || {}, {
            x: record.fromPoint.x,
            y: record.fromPoint.y,
          });
        }
        if (record.toPoint) {
          connector.to = Object.assign({}, connector.to || {}, {
            x: record.toPoint.x,
            y: record.toPoint.y,
          });
        }
        freezeConnectorRef(board, connector.from);
        freezeConnectorRef(board, connector.to);
        return;
      }
      var item = findItem(board, record.kind, record.id);
      if (!item) return;
      if (record.x != null) item.x = record.x;
      if (record.y != null) item.y = record.y;
      if (record.width != null) item.width = record.width;
      if (record.height != null) item.height = record.height;
      if (record.points) item.points = record.points;
    });
    asArray(board.connectors).forEach(function (connector) {
      freezeConnectorRef(board, connector && connector.from);
      freezeConnectorRef(board, connector && connector.to);
    });
    return board;
  }

  function preferBoard(current, incoming) {
    if (!incoming) return current;
    if (!current) return incoming;
    var incomingConnectors = collectionLength(incoming, "connectors");
    var currentConnectors = collectionLength(current, "connectors");
    if (incomingConnectors > currentConnectors) return incoming;
    if (boardRichness(incoming) > boardRichness(current)) return incoming;
    if (
      incoming.layout &&
      asArray(incoming.layout.elements).length >
        asArray(current.layout && current.layout.elements).length
    ) {
      return incoming;
    }
    return current;
  }

  function shippedPayload() {
    return global.StarlingShippedLayouts || null;
  }

  function shippedWhiteboard(teamId, priorityId) {
    var payload = shippedPayload();
    if (!payload || !payload.whiteboards) return null;
    var board = payload.whiteboards[boardKey(teamId, priorityId)];
    return board ? cloneJson(board) : null;
  }

  function mergeShippedPriority(localPriority, shippedPriority) {
    if (!shippedPriority) return localPriority;
    if (!localPriority) return cloneJson(shippedPriority);
    var localBoard = localPriority.whiteboard;
    var shippedBoard = shippedPriority.whiteboard;
    var next = Object.assign({}, localPriority, {
      title: localPriority.title || shippedPriority.title,
      description: localPriority.description || shippedPriority.description,
      thumb: localPriority.thumb || shippedPriority.thumb,
    });
    next.whiteboard = preferBoard(localBoard, shippedBoard);
    if (next.whiteboard) {
      freezeBoardLayout(next.whiteboard);
      applyBoardLayout(next.whiteboard);
    }
    return next;
  }

  function mergeShippedTeam(localTeam, shippedTeam) {
    if (!shippedTeam) return localTeam;
    if (!localTeam) return cloneJson(shippedTeam);
    var byId = {};
    asArray(localTeam.priorities).forEach(function (priority) {
      if (priority && (priority.id || priority.title)) {
        byId[priority.id || priority.title] = priority;
      }
    });
    asArray(shippedTeam.priorities).forEach(function (priority) {
      if (!priority) return;
      var id = priority.id || priority.title;
      byId[id] = mergeShippedPriority(byId[id], priority);
    });
    var next = Object.assign({}, localTeam);
    next.priorities = Object.keys(byId).map(function (id) {
      return byId[id];
    });
    if (shippedTeam.prioritiesProfile && !next.prioritiesProfile) {
      next.prioritiesProfile = shippedTeam.prioritiesProfile;
    }
    return next;
  }

  function readRemovedTeamIds() {
    try {
      var raw = localStorage.getItem("starling-removed-team-ids");
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function hydrateShippedLayouts() {
    var payload = shippedPayload();
    if (!payload) return { applied: false, boards: 0, teams: 0 };

    var removed = {};
    readRemovedTeamIds().forEach(function (id) {
      if (id) removed[id] = true;
    });

    var appliedBoards = 0;
    Object.keys(payload.whiteboards || {}).forEach(function (key) {
      var parts = String(key).split(":");
      if (parts.length < 2) return;
      var teamId = parts[0];
      if (removed[teamId]) return;
      var priorityId = parts.slice(1).join(":");
      var storeKey = whiteboardStoreKey(teamId, priorityId);
      var shipped = cloneJson(payload.whiteboards[key]);
      freezeBoardLayout(shipped);
      applyBoardLayout(shipped);
      var existing = readJson(storeKey, null);
      var chosen = preferBoard(existing, shipped);
      if (chosen === shipped || !existing) {
        writeJson(storeKey, chosen);
        appliedBoards += 1;
      } else if (existing) {
        freezeBoardLayout(existing);
        applyBoardLayout(existing);
        if (collectionLength(existing, "connectors") < collectionLength(shipped, "connectors")) {
          existing.connectors = cloneJson(shipped.connectors || []);
          if (shipped.layout) existing.layout = cloneJson(shipped.layout);
          applyBoardLayout(existing);
          writeJson(storeKey, existing);
          appliedBoards += 1;
        }
      }
    });

    var extras = payload.extras || {};
    Object.keys(extras).forEach(function (key) {
      var current = localStorage.getItem(key);
      if (current == null || current === "" || current === "{}" || current === "[]") {
        writeJson(key, extras[key]);
      }
    });

    var shippedTeams = asArray(payload.teams);
    if (!shippedTeams.length) {
      return { applied: appliedBoards > 0, boards: appliedBoards, teams: 0 };
    }

    var localTeams = readJson("starling-user-teams", []);
    var byId = {};
    asArray(localTeams).forEach(function (team) {
      if (team && team.id) byId[team.id] = team;
    });
    var changedTeams = 0;
    shippedTeams.forEach(function (shippedTeam) {
      if (!shippedTeam || !shippedTeam.id || removed[shippedTeam.id]) return;
      // Membership is handled by ensureSeedJoinedTeams; do not auto-join here.
      if (!byId[shippedTeam.id]) return;
      var merged = mergeShippedTeam(byId[shippedTeam.id], shippedTeam);
      if (merged !== byId[shippedTeam.id]) changedTeams += 1;
      byId[shippedTeam.id] = merged;
    });
    if (!localTeams.length) {
      return { applied: appliedBoards > 0, boards: appliedBoards, teams: 0 };
    }
    var nextTeams = Object.keys(byId)
      .map(function (id) {
        return byId[id];
      })
      .filter(function (team) {
        return team && team.id && !removed[team.id];
      });
    writeJson("starling-user-teams", nextTeams);
    var canonical = asArray(readJson("starling-user-teams-canonical", [])).filter(function (team) {
      return team && team.id && !removed[team.id];
    });
    if (!canonical.length || boardRichnessFromTeams(canonical) < boardRichnessFromTeams(nextTeams)) {
      writeJson("starling-user-teams-canonical", nextTeams);
    } else {
      writeJson("starling-user-teams-canonical", canonical);
    }
    return { applied: true, boards: appliedBoards, teams: changedTeams };
  }

  function boardRichnessFromTeams(teams) {
    var score = 0;
    asArray(teams).forEach(function (team) {
      asArray(team && team.priorities).forEach(function (priority) {
        score += boardRichness(priority && priority.whiteboard);
      });
    });
    return score;
  }

  function resolveWhiteboard(teamId, priorityId, current) {
    var shipped = shippedWhiteboard(teamId, priorityId);
    var stored = readJson(whiteboardStoreKey(teamId, priorityId), null);
    var chosen = preferBoard(preferBoard(current, stored), shipped);
    if (chosen) {
      freezeBoardLayout(chosen);
      applyBoardLayout(chosen);
    }
    return chosen || current || null;
  }

  global.StarlingWhiteboardLayoutMap = {
    COLLECTION_KINDS: COLLECTION_KINDS,
    EXTRA_KEYS: EXTRA_KEYS,
    boardKey: boardKey,
    whiteboardStoreKey: whiteboardStoreKey,
    boardRichness: boardRichness,
    freezeBoardLayout: freezeBoardLayout,
    applyBoardLayout: applyBoardLayout,
    resolveEndpoint: resolveEndpoint,
    hydrateShippedLayouts: hydrateShippedLayouts,
    resolveWhiteboard: resolveWhiteboard,
    shippedWhiteboard: shippedWhiteboard,
    preferBoard: preferBoard,
  };
})(window);
