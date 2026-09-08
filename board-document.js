(function () {
  var WRAP_STORAGE_KEY = "starling-wiki-soft-wrap";
  var STRUCTURE_STORAGE_KEY = "starling-board-doc-structure-mode";
  var team = null;
  var priority = null;
  var board = null;
  var docItem = null;
  var activeView = "article";
  var savedText = "";
  var dirty = false;
  var wordWrapEnabled = true;
  var structureMode = "sentences";
  var activeUnitIndex = 0;
  var structureUnits = [];
  var isAutoApplyingSuggestion = false;
  var activeVoteTooltip = null;
  var voteTooltipListenersBound = false;
  var VOTE_CONTEXT = "constitution";

  var MODE_META = {
    chapters: {
      title: "Chapters",
      lead: "Select a chapter and propose alternatives. Vote to choose the best wording; the leader is applied automatically.",
      current: "Current chapter",
      empty: "No chapters yet. Add an H2 heading (##) to create one.",
      renumber: "Number chapters",
      suggestPlaceholder: "Propose an alternative chapter (heading and body)…",
    },
    paragraphs: {
      title: "Paragraphs",
      lead: "Select a paragraph and propose alternatives. Vote to choose the best wording; the leader is applied automatically.",
      current: "Current paragraph",
      empty: "No paragraphs yet. Add a blank line between blocks of text.",
      renumber: "Number paragraphs",
      suggestPlaceholder: "Propose an alternative paragraph…",
    },
    sentences: {
      title: "Sentences",
      lead: "Select a sentence (source line) and propose alternatives — the same voting flow used for constitutions.",
      current: "Current sentence",
      empty: "No sentences yet.",
      renumber: "Number sentences",
      suggestPlaceholder: "Propose an alternative sentence for this line…",
    },
  };

  var el = {
    back: document.getElementById("wiki-back"),
    title: document.getElementById("wiki-title"),
    subtitle: document.getElementById("wiki-subtitle"),
    tabs: document.querySelectorAll(".wiki-tab"),
    viewArticle: document.getElementById("wiki-view-article"),
    viewEdit: document.getElementById("wiki-view-edit"),
    viewPreview: document.getElementById("wiki-view-preview"),
    articleContent: document.getElementById("wiki-article-content"),
    previewContent: document.getElementById("wiki-preview-content"),
    tocArticle: document.getElementById("wiki-toc-article"),
    tocPreview: document.getElementById("wiki-toc-preview"),
    tocNavArticle: document.getElementById("wiki-toc-nav-article"),
    tocNavPreview: document.getElementById("wiki-toc-nav-preview"),
    editorGutter: document.getElementById("wiki-editor-gutter"),
    lineNumbers: document.getElementById("wiki-line-numbers"),
    editorWrap: document.getElementById("wiki-editor-wrap"),
    editor: document.getElementById("wiki-editor"),
    structureToolbar: document.getElementById("wiki-structure-toolbar"),
    formatToolbar: document.querySelector(".wiki-toolbar--format"),
    wordWrapBtn: document.getElementById("wiki-word-wrap-btn"),
    editSummary: document.getElementById("wiki-edit-summary"),
    saveBtn: document.getElementById("wiki-save-btn"),
    cancelBtn: document.getElementById("wiki-cancel-btn"),
    editStatus: document.getElementById("wiki-edit-status"),
    showCheatsheet: document.getElementById("wiki-show-cheatsheet"),
    cheatsheet: document.getElementById("wiki-cheatsheet"),
    structureTitle: document.getElementById("wiki-structure-title"),
    structureLead: document.getElementById("wiki-structure-lead"),
    renumberBtn: document.getElementById("wiki-renumber-btn"),
    structureList: document.getElementById("wiki-structure-list"),
    structureEmpty: document.getElementById("wiki-structure-empty"),
    structureCurrentLabel: document.getElementById("wiki-structure-current-label"),
    unitSuggester: document.getElementById("wiki-unit-suggester"),
    unitSuggesterName: document.getElementById("wiki-unit-suggester-name"),
    currentUnit: document.getElementById("wiki-current-unit"),
    suggestionForm: document.getElementById("wiki-suggestion-form"),
    suggestionInput: document.getElementById("wiki-suggestion-input"),
    suggestBlankBtn: document.getElementById("wiki-suggest-blank-btn"),
    suggestionsList: document.getElementById("wiki-suggestions-list"),
    suggestionsEmpty: document.getElementById("wiki-suggestions-empty"),
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function readParams() {
    var params = new URLSearchParams(window.location.search);
    return {
      teamId: params.get("id"),
      priorityId: params.get("priority"),
      docId: params.get("doc"),
    };
  }

  function whiteboardReturnUrl() {
    var params = readParams();
    var url =
      "priority-whiteboard.html?priority=" +
      encodeURIComponent(params.priorityId || "");
    if (params.teamId) url += "&id=" + encodeURIComponent(params.teamId);
    return url;
  }

  function defaultTemplate(name) {
    var title = (name || "Document").trim() || "Document";
    return (
      "# " +
      title +
      "\n\n" +
      "## Overview\n\n" +
      "Describe the purpose of this document.\n\n" +
      "## Details\n\n" +
      "- Key point\n" +
      "- Key point\n\n" +
      "## Next steps\n\n" +
      "What should happen next.\n"
    );
  }

  function loadContext() {
    var params = readParams();
    if (!params.teamId || !params.priorityId || !params.docId) return false;
    if (!window.StarlingUserTeams || !window.StarlingPriorities) return false;

    team = window.StarlingUserTeams.getTeamById(params.teamId);
    if (!team) return false;
    priority = window.StarlingPriorities.getPriorityById(team, params.priorityId);
    if (!priority) return false;
    board = window.StarlingPriorities.getWhiteboard(team, params.priorityId);
    if (!board.documents) board.documents = [];
    docItem = board.documents.find(function (d) {
      return d.id === params.docId;
    });
    return !!docItem;
  }

  function persistBoard() {
    if (!team || !priority || !board) return;
    if (typeof window.StarlingPriorities.saveWhiteboard === "function") {
      window.StarlingPriorities.saveWhiteboard(team, priority.id, board);
    }
    if (window.StarlingStore && typeof window.StarlingStore.flush === "function") {
      window.StarlingStore.flush();
    }
  }

  function getCurrentUserDisplayName() {
    if (window.StarlingSession && typeof window.StarlingSession.getUser === "function") {
      var user = window.StarlingSession.getUser();
      if (user && (user.name || user.displayName)) return user.name || user.displayName;
    }
    return "Member";
  }

  function ensureDocSuggestions() {
    if (!docItem) return;
    if (!docItem.suggestions || typeof docItem.suggestions !== "object") {
      docItem.suggestions = {};
    }
  }

  function getSuggestionAuthorName(item) {
    return (item && item.authorName) || "Member";
  }

  function ensureSuggestionVoteLog(item) {
    if (!item) return;
    if (!Array.isArray(item.voteLog)) item.voteLog = [];
  }

  function getVoteLogEntries(item) {
    if (!item) return [];
    ensureSuggestionVoteLog(item);
    return item.voteLog.slice();
  }

  function syncSuggestionVoteTotal(item) {
    if (!item) return 0;
    ensureSuggestionVoteLog(item);
    if (item.voteLog.length) {
      var sum = item.voteLog.reduce(function (acc, entry) {
        return acc + ((entry && entry.delta) || 0);
      }, 0);
      item.votes = sum;
      return sum;
    }
    return (item.votes || 0) | 0;
  }

  function positionVoteTooltip(anchor, tip) {
    var rect = anchor.getBoundingClientRect();
    var gap = 6;
    tip.style.position = "fixed";
    tip.style.left = rect.left + rect.width / 2 + "px";
    tip.style.transform = "translateX(-50%)";
    tip.style.right = "auto";
    tip.style.bottom = "auto";
    tip.style.display = "block";
    tip.style.top = rect.bottom + gap + "px";
    tip.classList.remove("wiki-suggestion-voters--above");
    var tipRect = tip.getBoundingClientRect();
    if (tipRect.bottom > window.innerHeight - 8) {
      tip.style.top = Math.max(8, rect.top - gap - tipRect.height) + "px";
      tip.classList.add("wiki-suggestion-voters--above");
    }
  }

  function ensureVoteTooltipListeners() {
    if (voteTooltipListenersBound) return;
    voteTooltipListenersBound = true;
    function repositionActiveVoteTooltip() {
      if (!activeVoteTooltip) return;
      positionVoteTooltip(activeVoteTooltip.anchor, activeVoteTooltip.tip);
    }
    window.addEventListener("scroll", repositionActiveVoteTooltip, true);
    window.addEventListener("resize", repositionActiveVoteTooltip);
  }

  function bindVoteTooltip(anchor, tip) {
    ensureVoteTooltipListeners();
    function show() {
      activeVoteTooltip = { anchor: anchor, tip: tip };
      positionVoteTooltip(anchor, tip);
    }
    function hide() {
      if (activeVoteTooltip && activeVoteTooltip.tip === tip) activeVoteTooltip = null;
      tip.classList.remove("wiki-suggestion-voters--above");
      tip.style.position = "";
      tip.style.left = "";
      tip.style.top = "";
      tip.style.transform = "";
      tip.style.display = "";
    }
    anchor.addEventListener("mouseenter", show);
    anchor.addEventListener("mouseleave", hide);
    anchor.addEventListener("focusin", show);
    anchor.addEventListener("focusout", hide);
  }

  function getActiveUnit() {
    if (!structureUnits.length || activeUnitIndex < 0) return null;
    return structureUnits[activeUnitIndex] || null;
  }

  function getSuggestionKey(mode, unit) {
    if (!unit) return null;
    return String(mode || structureMode) + ":" + unit.startLine;
  }

  function getActiveUnitText() {
    var unit = getActiveUnit();
    return unit ? unit.text : "";
  }

  function replaceUnitTextInEditor(unit, newText) {
    if (!el.editor || !unit) return;
    var lines = getEditorText().split("\n");
    var before = lines.slice(0, unit.startLine);
    var after = lines.slice(unit.endLine + 1);
    var replacement = String(newText || "").split("\n");
    var merged = before.concat(replacement, after);
    var next = merged.join("\n");
    if (next === getEditorText()) return;
    isAutoApplyingSuggestion = true;
    el.editor.value = next;
    isAutoApplyingSuggestion = false;
    markDirty();
    refreshStructure(true);
  }

  function getTopSuggestionForUnit(mode, unit) {
    if (!docItem || !unit) return null;
    ensureDocSuggestions();
    var key = getSuggestionKey(mode, unit);
    var list = docItem.suggestions[key];
    if (!Array.isArray(list) || !list.length) return null;
    return sortSuggestions(list)[0] || null;
  }

  function autoApplyTopSuggestionForActiveUnit() {
    var unit = getActiveUnit();
    if (!unit) return;
    var top = getTopSuggestionForUnit(structureMode, unit);
    if (!top || typeof top.text !== "string") return;
    replaceUnitTextInEditor(unit, top.text);
  }

  function getSuggestionsForActiveUnit() {
    if (!docItem) return [];
    var unit = getActiveUnit();
    if (!unit) return [];
    ensureDocSuggestions();
    var key = getSuggestionKey(structureMode, unit);
    var list = docItem.suggestions[key];
    return Array.isArray(list) ? list : [];
  }

  function sortSuggestions(list) {
    return list
      .slice()
      .sort(function (a, b) {
        var av = (a && a.votes) || 0;
        var bv = (b && b.votes) || 0;
        if (bv !== av) return bv - av;
        var at = (a && a.createdAt) || "";
        var bt = (b && b.createdAt) || "";
        return String(bt).localeCompare(String(at));
      });
  }

  function renderSuggestionsPanel() {
    if (!el.currentUnit || !el.suggestionsList || !el.suggestionsEmpty) return;

    var meta = MODE_META[structureMode] || MODE_META.sentences;
    if (el.suggestionInput && el.suggestionInput.placeholder) {
      el.suggestionInput.placeholder = meta.suggestPlaceholder || "Propose an alternative…";
    }

    var unit = getActiveUnit();
    var unitText = getActiveUnitText();
    if (!unit) {
      el.currentUnit.textContent = "Select a unit to view it.";
    } else if (unitText === "") {
      el.currentUnit.textContent = "";
      el.currentUnit.setAttribute("data-empty", "true");
    } else {
      el.currentUnit.removeAttribute("data-empty");
      el.currentUnit.textContent = unitText;
    }

    var list = sortSuggestions(getSuggestionsForActiveUnit());
    el.suggestionsList.innerHTML = "";

    if (!list.length) {
      el.suggestionsEmpty.hidden = !unit;
      if (el.unitSuggester) el.unitSuggester.hidden = true;
      if (el.unitSuggesterName) el.unitSuggesterName.textContent = "";
      return;
    }
    el.suggestionsEmpty.hidden = true;

    var top = list[0] || null;
    if (el.unitSuggester && el.unitSuggesterName) {
      if (top) {
        el.unitSuggester.hidden = false;
        el.unitSuggesterName.textContent = getSuggestionAuthorName(top);
      } else {
        el.unitSuggester.hidden = true;
        el.unitSuggesterName.textContent = "";
      }
    }

    list.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "wiki-suggestion-item";

      var card = document.createElement("div");
      card.className = "wiki-suggestion-card";

      var text = document.createElement("div");
      text.className = "wiki-suggestion-text";

      var body = document.createElement("span");
      body.className = "wiki-suggestion-text-body";
      body.textContent = item && item.text ? item.text : "(blank line)";

      var author = document.createElement("span");
      author.className = "wiki-suggestion-author";
      author.textContent = " — " + getSuggestionAuthorName(item);

      text.appendChild(body);
      text.appendChild(author);

      var actions = document.createElement("div");
      actions.className = "wiki-suggestion-actions";

      var up = document.createElement("button");
      up.type = "button";
      up.className = "wiki-suggestion-vote";
      up.textContent = "▲";

      var down = document.createElement("button");
      down.type = "button";
      down.className = "wiki-suggestion-vote";
      down.textContent = "▼";

      var voteTotal = syncSuggestionVoteTotal(item);
      var scoreWrap = document.createElement("span");
      scoreWrap.className = "wiki-suggestion-score-wrap";

      var score = document.createElement("span");
      score.className = "wiki-suggestion-score";
      score.textContent = String(voteTotal);

      var voteEntries = getVoteLogEntries(item);
      if (voteTotal !== 0 || voteEntries.length) {
        score.setAttribute("tabindex", "0");
        var tipId = "wiki-voters-" + ((item && item.id) || "unknown");
        score.setAttribute("aria-describedby", tipId);

        var tip = document.createElement("div");
        tip.className = "wiki-suggestion-voters";
        tip.id = tipId;
        tip.setAttribute("role", "tooltip");

        if (voteEntries.length) {
          voteEntries.forEach(function (entry) {
            var row = document.createElement("div");
            row.className = "wiki-suggestion-voter";
            var name = (entry && entry.voterName) || "Member";
            var delta = (entry && entry.delta) || 0;
            row.textContent = name + (delta > 0 ? " ▲" : delta < 0 ? " ▼" : "");
            tip.appendChild(row);
          });
        } else {
          var legacy = document.createElement("div");
          legacy.className = "wiki-suggestion-voter wiki-suggestion-voter--legacy";
          legacy.textContent = "Votes recorded before names were tracked";
          tip.appendChild(legacy);
        }

        scoreWrap.appendChild(score);
        scoreWrap.appendChild(tip);
        bindVoteTooltip(scoreWrap, tip);
      } else {
        scoreWrap.appendChild(score);
      }

      up.addEventListener("click", function () {
        voteOnSuggestion(item && item.id, +1);
      });
      down.addEventListener("click", function () {
        voteOnSuggestion(item && item.id, -1);
      });

      actions.appendChild(up);
      actions.appendChild(down);
      actions.appendChild(scoreWrap);
      card.appendChild(text);
      card.appendChild(actions);
      li.appendChild(card);
      el.suggestionsList.appendChild(li);
    });
  }

  function addSuggestionForActiveUnit(text, options) {
    options = options || {};
    if (!docItem) return;
    var unit = getActiveUnit();
    if (!unit) return;
    var normalized = options.allowEmpty ? String(text || "") : String(text || "").trim();
    if (!options.allowEmpty && !normalized) return;
    ensureDocSuggestions();
    var key = getSuggestionKey(structureMode, unit);
    if (!Array.isArray(docItem.suggestions[key])) docItem.suggestions[key] = [];
    docItem.suggestions[key].push({
      id: "sug-" + Date.now() + "-" + Math.random().toString(16).slice(2),
      text: normalized,
      authorName: getCurrentUserDisplayName(),
      votes: 0,
      voteLog: [],
      createdAt: new Date().toISOString(),
    });
    persistBoard();
    autoApplyTopSuggestionForActiveUnit();
    renderSuggestionsPanel();
  }

  function suggestBlankForActiveUnit() {
    addSuggestionForActiveUnit("", { allowEmpty: true });
  }

  function insertEmptyLineAfterActiveUnit() {
    if (!el.editor) return;
    var lines = getEditorText().split("\n");
    var insertAt = lines.length;
    var unit = getActiveUnit();
    if (unit) insertAt = unit.endLine + 1;
    lines.splice(insertAt, 0, "");
    setEditorText(lines.join("\n"), false);
    refreshStructure(false);
    selectUnit(findUnitIndexForLine(insertAt), false);
    if (el.editStatus) {
      el.editStatus.textContent = "Blank line inserted.";
      setTimeout(function () {
        if (el.editStatus) el.editStatus.textContent = "";
      }, 2500);
    }
  }

  function voteOnSuggestion(id, delta) {
    if (!docItem || !id) return;
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.canCastInContext &&
      !window.StarlingUserTeams.canCastInContext(team, VOTE_CONTEXT, "u-self")
    ) {
      window.alert(
        (window.StarlingUserTeams.describeDelegationBlock &&
          window.StarlingUserTeams.describeDelegationBlock(team, VOTE_CONTEXT, "u-self")) ||
          "You delegated Constitution to another member."
      );
      return;
    }
    var unit = getActiveUnit();
    if (!unit) return;
    ensureDocSuggestions();
    var key = getSuggestionKey(structureMode, unit);
    var list = docItem.suggestions[key];
    if (!Array.isArray(list)) return;

    var found = list.find(function (x) {
      return x && x.id === id;
    });
    if (!found) return;
    ensureSuggestionVoteLog(found);
    var voteDelta = delta > 0 ? 1 : delta < 0 ? -1 : 0;
    if (!voteDelta) return;

    var voterIds =
      window.StarlingUserTeams && window.StarlingUserTeams.controlledVoterIds
        ? window.StarlingUserTeams.controlledVoterIds(team, VOTE_CONTEXT, "u-self")
        : ["u-self"];
    var existingVoters = {};
    found.voteLog.forEach(function (entry) {
      if (entry && entry.voterId) existingVoters[entry.voterId] = true;
    });
    var now = new Date().toISOString();
    var selfName = getCurrentUserDisplayName();
    voterIds.forEach(function (voterId) {
      if (voterId !== "u-self" && existingVoters[voterId]) return;
      var voterName = selfName;
      if (voterId !== "u-self") {
        var member = (team.members || []).find(function (m) {
          return m && m.id === voterId;
        });
        voterName = (member && member.name) || voterId;
      }
      found.voteLog.push({
        voterId: voterId,
        voterName: voterName,
        delta: voteDelta,
        at: now,
      });
    });
    syncSuggestionVoteTotal(found);
    persistBoard();
    autoApplyTopSuggestionForActiveUnit();
    renderSuggestionsPanel();
  }

  function slugify(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  function renderMarkdown(text) {
    if (!text || !text.trim()) return "";
    if (typeof marked === "undefined") return escapeHtml(text).replace(/\n/g, "<br>");
    var html = marked.parse(text, { gfm: true, breaks: false });
    if (typeof DOMPurify !== "undefined") {
      return DOMPurify.sanitize(html);
    }
    return html;
  }

  function extractHeadings(text) {
    var headings = [];
    if (!text) return headings;
    text.split("\n").forEach(function (line) {
      var match = line.match(/^(#{2,3})\s+(.+)$/);
      if (match) {
        headings.push({
          depth: match[1].length,
          text: match[2].replace(/\s+#+\s*$/, "").trim(),
        });
      }
    });
    return headings;
  }

  function buildToc(headings) {
    if (!headings.length) return "";
    return headings
      .map(function (h) {
        var id = slugify(h.text);
        var cls = h.depth >= 3 ? " wiki-toc-link--depth-3" : "";
        return (
          '<a class="wiki-toc-link' +
          cls +
          '" href="#' +
          escapeHtml(id) +
          '">' +
          escapeHtml(h.text) +
          "</a>"
        );
      })
      .join("");
  }

  function addHeadingIds(container) {
    if (!container) return;
    container.querySelectorAll("h2, h3").forEach(function (heading) {
      if (!heading.id) heading.id = slugify(heading.textContent || "");
    });
  }

  function getEditorText() {
    return el.editor ? el.editor.value : "";
  }

  function setEditorText(text, keepCursor) {
    if (!el.editor) return;
    var start = el.editor.selectionStart;
    var end = el.editor.selectionEnd;
    el.editor.value = text;
    if (keepCursor) {
      var max = text.length;
      el.editor.setSelectionRange(Math.min(start, max), Math.min(end, max));
    }
    markDirty();
    refreshStructure();
  }

  function lineStartOffset(lines, lineIndex) {
    var offset = 0;
    for (var i = 0; i < lineIndex && i < lines.length; i++) {
      offset += lines[i].length + 1;
    }
    return offset;
  }

  function cursorLineIndex() {
    if (!el.editor) return 0;
    var text = el.editor.value;
    var pos = el.editor.selectionStart || 0;
    return text.substring(0, pos).split("\n").length - 1;
  }

  function isChapterHeading(line) {
    return /^##\s+/.test(line || "");
  }

  function stripChapterNumber(title) {
    return String(title || "")
      .replace(/^chapter\s+\d+\s*[—–\-:.]?\s*/i, "")
      .replace(/^\d+[.)]\s+/, "")
      .trim();
  }

  function stripParagraphNumber(text) {
    return String(text || "").replace(/^\d+[.)]\s+/, "");
  }

  function parseChapters(text) {
    var lines = String(text || "").split("\n");
    var units = [];
    var current = null;
    lines.forEach(function (line, idx) {
      if (isChapterHeading(line)) {
        if (current) units.push(current);
        var rawTitle = line.replace(/^##\s+/, "").replace(/\s+#+\s*$/, "").trim();
        current = {
          index: units.length,
          number: units.length + 1,
          startLine: idx,
          endLine: idx,
          headingLine: idx,
          title: stripChapterNumber(rawTitle),
          text: line,
          preview: stripChapterNumber(rawTitle) || "Untitled chapter",
        };
        return;
      }
      if (current) {
        current.endLine = idx;
        current.text += "\n" + line;
      }
    });
    if (current) units.push(current);
    return units;
  }

  function parseParagraphs(text) {
    var lines = String(text || "").split("\n");
    var units = [];
    var start = null;
    var buf = [];

    function flush() {
      if (!buf.length) return;
      var block = buf.join("\n");
      var trimmed = block.trim();
      if (!trimmed) {
        buf = [];
        start = null;
        return;
      }
      if (/^#{1,6}\s+/.test(trimmed) && trimmed.indexOf("\n") === -1) {
        buf = [];
        start = null;
        return;
      }
      units.push({
        index: units.length,
        number: units.length + 1,
        startLine: start,
        endLine: start + buf.length - 1,
        text: block,
        preview: stripParagraphNumber(trimmed.replace(/\s+/g, " ")).slice(0, 90),
      });
      buf = [];
      start = null;
    }

    lines.forEach(function (line, idx) {
      if (!String(line).trim()) {
        flush();
        return;
      }
      if (start === null) start = idx;
      buf.push(line);
    });
    flush();
    return units;
  }

  function parseSentences(text) {
    var lines = String(text || "").split("\n");
    return lines.map(function (line, idx) {
      var preview = line.trim() || "(empty line)";
      return {
        index: idx,
        number: idx + 1,
        startLine: idx,
        endLine: idx,
        text: line,
        preview: preview.slice(0, 90),
      };
    });
  }

  function parseUnits(text, mode) {
    if (mode === "chapters") return parseChapters(text);
    if (mode === "paragraphs") return parseParagraphs(text);
    return parseSentences(text);
  }

  function gutterLabelsForMode(text, mode) {
    var lines = String(text || "").split("\n");
    var labels = lines.map(function () {
      return "·";
    });
    var units = parseUnits(text, mode);

    if (mode === "sentences") {
      return lines.map(function (_line, idx) {
        return String(idx + 1);
      });
    }

    units.forEach(function (unit) {
      var label =
        mode === "chapters" ? "C" + unit.number : "P" + unit.number;
      if (unit.startLine >= 0 && unit.startLine < labels.length) {
        labels[unit.startLine] = label;
      }
      if (mode === "chapters" && unit.headingLine != null) {
        labels[unit.headingLine] = label;
      }
    });
    return labels;
  }

  function refreshLineNumbers() {
    if (!el.editor || !el.lineNumbers) return;
    var value = el.editor.value;
    var labels = gutterLabelsForMode(value, structureMode);
    el.lineNumbers.textContent = labels.join("\n");
    if (el.editorGutter) {
      var widest = labels.reduce(function (max, label) {
        return Math.max(max, String(label).length);
      }, 1);
      el.editorGutter.style.minWidth =
        Math.min(6.5, Math.max(2.85, 0.85 + widest * 0.75)) + "rem";
    }
  }

  function syncGutterScroll() {
    if (!el.editorGutter || !el.editor) return;
    el.editorGutter.scrollTop = el.editor.scrollTop;
  }

  function applyWordWrap() {
    if (el.editorWrap) {
      el.editorWrap.setAttribute("data-word-wrap", wordWrapEnabled ? "on" : "off");
    }
    if (el.wordWrapBtn) {
      el.wordWrapBtn.classList.toggle("is-active", wordWrapEnabled);
      el.wordWrapBtn.setAttribute("aria-pressed", wordWrapEnabled ? "true" : "false");
    }
  }

  function toggleWordWrap() {
    wordWrapEnabled = !wordWrapEnabled;
    try {
      localStorage.setItem(WRAP_STORAGE_KEY, wordWrapEnabled ? "on" : "off");
    } catch (err) {}
    applyWordWrap();
  }

  function markDirty() {
    if (!el.editor) return;
    dirty = el.editor.value !== savedText;
  }

  function updateStructureChrome() {
    var meta = MODE_META[structureMode] || MODE_META.sentences;
    if (el.structureTitle) el.structureTitle.textContent = meta.title;
    if (el.structureLead) el.structureLead.textContent = meta.lead;
    if (el.structureCurrentLabel) el.structureCurrentLabel.textContent = meta.current;
    if (el.renumberBtn) el.renumberBtn.textContent = meta.renumber;
    if (el.structureToolbar) {
      el.structureToolbar.querySelectorAll("[data-structure]").forEach(function (btn) {
        var active = btn.getAttribute("data-structure") === structureMode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }
    if (el.editorWrap) el.editorWrap.setAttribute("data-structure", structureMode);
  }

  function findUnitIndexForLine(lineIdx) {
    for (var i = 0; i < structureUnits.length; i++) {
      var unit = structureUnits[i];
      if (lineIdx >= unit.startLine && lineIdx <= unit.endLine) return i;
    }
    return structureUnits.length ? 0 : -1;
  }

  function selectUnit(index, fromCursor) {
    if (!structureUnits.length) {
      activeUnitIndex = 0;
      renderStructureList();
      renderSuggestionsPanel();
      return;
    }
    activeUnitIndex = Math.max(0, Math.min(index, structureUnits.length - 1));
    renderStructureList();
    renderSuggestionsPanel();
    autoApplyTopSuggestionForActiveUnit();
    var unit = getActiveUnit();
    if (!fromCursor && el.editor && unit) {
      var lines = getEditorText().split("\n");
      var start = lineStartOffset(lines, unit.startLine);
      var end = lineStartOffset(lines, unit.endLine) + lines[unit.endLine].length;
      el.editor.focus();
      el.editor.setSelectionRange(start, end);
      var lineHeight = 1.55 * 14;
      el.editor.scrollTop = Math.max(0, unit.startLine * lineHeight - 40);
      syncGutterScroll();
    }
  }

  function renderStructureList() {
    if (!el.structureList) return;
    el.structureList.innerHTML = "";
    if (!structureUnits.length) {
      if (el.structureEmpty) {
        el.structureEmpty.hidden = false;
        el.structureEmpty.textContent =
          (MODE_META[structureMode] || MODE_META.sentences).empty;
      }
      return;
    }
    if (el.structureEmpty) el.structureEmpty.hidden = true;

    structureUnits.forEach(function (unit, idx) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "wiki-structure-item" + (idx === activeUnitIndex ? " is-selected" : "");
      btn.innerHTML =
        '<span class="wiki-structure-num">' +
        escapeHtml(String(unit.number)) +
        "</span>" +
        '<span class="wiki-structure-preview">' +
        escapeHtml(unit.preview) +
        "</span>";
      btn.addEventListener("click", function () {
        selectUnit(idx, false);
        if (el.suggestionInput) el.suggestionInput.focus();
      });
      li.appendChild(btn);
      el.structureList.appendChild(li);
    });
  }

  function refreshStructure(keepSelection) {
    var previousId = keepSelection ? activeUnitIndex : 0;
    structureUnits = parseUnits(getEditorText(), structureMode);
    updateStructureChrome();
    refreshLineNumbers();
    if (!structureUnits.length) {
      selectUnit(0, true);
      return;
    }
    if (keepSelection) {
      selectUnit(Math.min(previousId, structureUnits.length - 1), true);
    } else {
      selectUnit(findUnitIndexForLine(cursorLineIndex()), true);
    }
  }

  function setStructureMode(mode) {
    if (!MODE_META[mode]) mode = "sentences";
    structureMode = mode;
    try {
      localStorage.setItem(STRUCTURE_STORAGE_KEY, structureMode);
    } catch (err) {}
    refreshStructure(false);
    renderSuggestionsPanel();
  }

  function renumberChapters() {
    var lines = getEditorText().split("\n");
    var n = 0;
    var next = lines.map(function (line) {
      if (!isChapterHeading(line)) return line;
      n += 1;
      var raw = line.replace(/^##\s+/, "").replace(/\s+#+\s*$/, "").trim();
      var title = stripChapterNumber(raw) || "Untitled chapter";
      return "## " + n + ". " + title;
    });
    setEditorText(next.join("\n"), true);
  }

  function renumberParagraphs() {
    var units = parseParagraphs(getEditorText());
    if (!units.length) return;
    var lines = getEditorText().split("\n");
    units.forEach(function (unit) {
      var first = lines[unit.startLine] || "";
      var stripped = stripParagraphNumber(first);
      lines[unit.startLine] = unit.number + ". " + stripped;
    });
    setEditorText(lines.join("\n"), true);
  }

  function renumberSentences() {
    var lines = getEditorText().split("\n");
    var n = 0;
    var next = lines.map(function (line) {
      if (!String(line).trim()) return line;
      if (/^#{1,6}\s+/.test(line)) return line;
      n += 1;
      return n + ". " + stripParagraphNumber(line);
    });
    setEditorText(next.join("\n"), true);
  }

  function applyNumbers() {
    if (structureMode === "chapters") renumberChapters();
    else if (structureMode === "paragraphs") renumberParagraphs();
    else renumberSentences();
    if (el.editStatus) {
      el.editStatus.textContent = "Numbers applied in source.";
      setTimeout(function () {
        if (el.editStatus) el.editStatus.textContent = "";
      }, 2500);
    }
  }

  function renderArticleView() {
    var text = (docItem && docItem.body) || "";
    var trimmed = text.trim();
    if (!trimmed) {
      el.articleContent.innerHTML =
        '<p class="wiki-empty">This document is empty.</p>' +
        '<p class="wiki-empty-action"><button type="button" class="wiki-btn wiki-btn--primary" id="wiki-create-btn">Start writing</button></p>';
      if (el.tocArticle) el.tocArticle.hidden = true;
      var createBtn = document.getElementById("wiki-create-btn");
      if (createBtn) {
        createBtn.addEventListener("click", function () {
          if (el.editor && !el.editor.value.trim()) {
            el.editor.value = defaultTemplate(docItem.name);
            markDirty();
            refreshStructure(false);
          }
          setView("edit");
        });
      }
      return;
    }

    el.articleContent.innerHTML = renderMarkdown(text);
    addHeadingIds(el.articleContent);
    var headings = extractHeadings(text);
    if (headings.length && el.tocNavArticle && el.tocArticle) {
      el.tocNavArticle.innerHTML = buildToc(headings);
      el.tocArticle.hidden = false;
    } else if (el.tocArticle) {
      el.tocArticle.hidden = true;
    }
  }

  function renderPreviewView() {
    var text = el.editor ? el.editor.value : (docItem && docItem.body) || "";
    var trimmed = text.trim();
    if (!trimmed) {
      el.previewContent.innerHTML = '<p class="wiki-empty">Nothing to preview yet.</p>';
      if (el.tocPreview) el.tocPreview.hidden = true;
      return;
    }
    el.previewContent.innerHTML = renderMarkdown(text);
    addHeadingIds(el.previewContent);
    var headings = extractHeadings(text);
    if (headings.length && el.tocNavPreview && el.tocPreview) {
      el.tocNavPreview.innerHTML = buildToc(headings);
      el.tocPreview.hidden = false;
    } else if (el.tocPreview) {
      el.tocPreview.hidden = true;
    }
  }

  function setView(name) {
    if (dirty && activeView === "edit" && name !== "edit") {
      if (!window.confirm("You have unsaved changes. Leave without saving?")) {
        return;
      }
      if (el.editor) el.editor.value = savedText;
      dirty = false;
      refreshStructure(false);
    }

    activeView = name;
    el.tabs.forEach(function (tab) {
      tab.classList.toggle("is-active", tab.getAttribute("data-view") === name);
    });
    if (el.viewArticle) el.viewArticle.hidden = name !== "article";
    if (el.viewEdit) el.viewEdit.hidden = name !== "edit";
    if (el.viewPreview) el.viewPreview.hidden = name !== "preview";

    if (name === "article") renderArticleView();
    if (name === "preview") renderPreviewView();
    if (name === "edit") {
      refreshStructure(true);
      if (el.editor) el.editor.focus();
    }
  }

  function getFormattingTarget() {
    if (el.suggestionInput) {
      if (document.activeElement !== el.suggestionInput) el.suggestionInput.focus();
      return el.suggestionInput;
    }
    return null;
  }

  function wrapSelection(before, after, placeholder) {
    var textarea = getFormattingTarget();
    if (!textarea) return;
    var start = textarea.selectionStart;
    var end = textarea.selectionEnd;
    var selected = textarea.value.substring(start, end) || placeholder || "";
    var replacement = before + selected + after;
    textarea.value =
      textarea.value.substring(0, start) + replacement + textarea.value.substring(end);
    var cursorStart = start + before.length;
    var cursorEnd = cursorStart + selected.length;
    textarea.focus();
    textarea.setSelectionRange(cursorStart, cursorEnd);
  }

  function insertLinePrefix(prefix) {
    var textarea = getFormattingTarget();
    if (!textarea) return;
    var value = textarea.value;
    var start = textarea.selectionStart;
    var end = textarea.selectionEnd;
    var lineStart = value.lastIndexOf("\n", start - 1) + 1;
    var lineEnd = value.indexOf("\n", end);
    if (lineEnd < 0) lineEnd = value.length;
    var block = value.substring(lineStart, lineEnd);
    var prefixed = block
      .split("\n")
      .map(function (line) {
        return prefix + line;
      })
      .join("\n");
    textarea.value = value.substring(0, lineStart) + prefixed + value.substring(lineEnd);
    textarea.focus();
    textarea.setSelectionRange(lineStart, lineStart + prefixed.length);
  }

  function handleToolbarAction(action) {
    if (action === "toggle-wrap") {
      toggleWordWrap();
      return;
    }
    switch (action) {
      case "bold":
        wrapSelection("**", "**", "bold text");
        break;
      case "italic":
        wrapSelection("*", "*", "italic text");
        break;
      case "h2":
        insertLinePrefix("## ");
        break;
      case "h3":
        insertLinePrefix("### ");
        break;
      case "link":
        wrapSelection("[", "](https://)", "link text");
        break;
      case "bullet":
        insertLinePrefix("- ");
        break;
      case "number":
        insertLinePrefix("1. ");
        break;
      case "quote":
        insertLinePrefix("> ");
        break;
      case "rule":
        wrapSelection("\n\n---\n\n", "");
        break;
      case "blank-line":
        insertEmptyLineAfterActiveUnit();
        break;
      default:
        break;
    }
  }

  function saveDocument() {
    if (!el.editor || !docItem) return;
    var text = el.editor.value;
    docItem.body = text;
    docItem.updatedAt = new Date().toISOString();
    if (el.editSummary && el.editSummary.value.trim()) {
      docItem.lastEditSummary = el.editSummary.value.trim();
    }
    savedText = text;
    dirty = false;
    persistBoard();
    if (el.editSummary) el.editSummary.value = "";
    if (el.editStatus) {
      el.editStatus.textContent = "Document saved.";
      setTimeout(function () {
        if (el.editStatus) el.editStatus.textContent = "";
      }, 3000);
    }
    renderArticleView();
    setView("article");
  }

  function bindEvents() {
    el.tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        setView(tab.getAttribute("data-view"));
      });
    });

    if (el.structureToolbar) {
      el.structureToolbar.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-structure]");
        if (!btn) return;
        e.preventDefault();
        setStructureMode(btn.getAttribute("data-structure"));
      });
    }

    if (el.formatToolbar) {
      el.formatToolbar.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-action]");
        if (!btn) return;
        e.preventDefault();
        handleToolbarAction(btn.getAttribute("data-action"));
      });
    }

    if (el.editor) {
      el.editor.addEventListener("click", function () {
        selectUnit(findUnitIndexForLine(cursorLineIndex()), true);
      });
      el.editor.addEventListener("keyup", function () {
        selectUnit(findUnitIndexForLine(cursorLineIndex()), true);
      });
      el.editor.addEventListener("scroll", syncGutterScroll);
    }

    if (el.renumberBtn) el.renumberBtn.addEventListener("click", applyNumbers);

    if (el.suggestionForm) {
      el.suggestionForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!el.suggestionInput) return;
        var text = el.suggestionInput.value.trim();
        if (!text) return;
        addSuggestionForActiveUnit(text);
        el.suggestionInput.value = "";
        el.suggestionInput.focus();
      });
    }

    if (el.suggestBlankBtn) {
      el.suggestBlankBtn.addEventListener("click", function () {
        suggestBlankForActiveUnit();
        if (el.suggestionInput) el.suggestionInput.focus();
      });
    }

    if (el.saveBtn) el.saveBtn.addEventListener("click", saveDocument);
    if (el.cancelBtn) {
      el.cancelBtn.addEventListener("click", function () {
        if (dirty && !window.confirm("Discard unsaved changes?")) return;
        if (el.editor) el.editor.value = savedText;
        dirty = false;
        refreshStructure(false);
        setView("article");
      });
    }

    if (el.showCheatsheet && el.cheatsheet) {
      el.showCheatsheet.addEventListener("click", function () {
        el.cheatsheet.hidden = !el.cheatsheet.hidden;
      });
    }

    window.addEventListener("beforeunload", function (e) {
      if (!dirty) return;
      e.preventDefault();
      e.returnValue = "";
    });
  }

  function init() {
    if (!loadContext()) {
      if (el.articleContent) {
        el.articleContent.innerHTML =
          '<p class="wiki-empty">Document not found. Return to the whiteboard and try again.</p>';
      }
      if (el.back) el.back.href = "my-teams.html";
      return;
    }

    if (el.back) el.back.href = whiteboardReturnUrl();
    if (el.title) el.title.textContent = docItem.name || "Document";
    if (el.subtitle) {
      var teamName = team.groupName || team.name || "Team";
      var priorityTitle = priority.title || priority.name || "Whiteboard";
      el.subtitle.textContent = teamName + " · " + priorityTitle;
    }
    document.title = (docItem.name || "Document") + " — Starling";

    try {
      wordWrapEnabled = localStorage.getItem(WRAP_STORAGE_KEY) !== "off";
    } catch (err) {
      wordWrapEnabled = true;
    }
    try {
      var storedMode = localStorage.getItem(STRUCTURE_STORAGE_KEY);
      if (MODE_META[storedMode]) structureMode = storedMode;
    } catch (err2) {}
    applyWordWrap();

    savedText = typeof docItem.body === "string" ? docItem.body : "";
    ensureDocSuggestions();
    if (el.editor) {
      el.editor.value = savedText;
      dirty = false;
    }

    bindEvents();
    refreshStructure(false);

    if (!savedText.trim()) {
      setView("edit");
      if (el.editor && !el.editor.value.trim()) {
        el.editor.value = defaultTemplate(docItem.name);
        markDirty();
        refreshStructure(false);
      }
    } else {
      setView("article");
    }

    if (window.StarlingSession) window.StarlingSession.initTopBarAuth();
  }

  init();
})();
