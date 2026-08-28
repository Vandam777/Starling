(function () {
  var STORAGE_KEY = "starling-active-team";

  var DEFAULT_TEMPLATE =
    "# Constitution\n\n" +
    "## Article I — Name and purpose\n\n" +
    "Describe the team's name and primary purpose.\n\n" +
    "## Article II — Membership\n\n" +
    "- Who may join\n" +
    "- Expectations of members\n\n" +
    "## Article III — Governance\n\n" +
    "How decisions are made, including voting rules and quorum.\n\n" +
    "## Article IV — Amendments\n\n" +
    "How this constitution may be changed.\n";

  var team = null;
  var currentUser = null;
  var activeView = "article";
  var savedText = "";
  var dirty = false;
  var wordWrapEnabled = true;
  var wrapMeasureEl = null;
  var wrapResizePending = null;
  var WRAP_STORAGE_KEY = "starling-wiki-soft-wrap";
  var activeLineNumber = 1;
  var isAutoApplyingSuggestion = false;
  var TRAILING_SUGGESTION_LINES = 7;
  var pdfExporting = false;
  var activeVoteTooltip = null;
  var voteTooltipListenersBound = false;

  var el = {
    back: document.getElementById("wiki-back"),
    title: document.getElementById("wiki-title"),
    subtitle: document.getElementById("wiki-subtitle"),
    tabs: document.querySelectorAll(".wiki-tab"),
    viewArticle: document.getElementById("wiki-view-article"),
    viewEdit: document.getElementById("wiki-view-edit"),
    viewPreview: document.getElementById("wiki-view-preview"),
    viewHistory: document.getElementById("wiki-view-history"),
    articleContent: document.getElementById("wiki-article-content"),
    downloadPdfBtn: document.getElementById("wiki-download-pdf-btn"),
    previewContent: document.getElementById("wiki-preview-content"),
    tocArticle: document.getElementById("wiki-toc-article"),
    tocPreview: document.getElementById("wiki-toc-preview"),
    tocNavArticle: document.getElementById("wiki-toc-nav-article"),
    tocNavPreview: document.getElementById("wiki-toc-nav-preview"),
    editorGutter: document.getElementById("wiki-editor-gutter"),
    lineNumbers: document.getElementById("wiki-line-numbers"),
    editorWrap: document.getElementById("wiki-editor-wrap"),
    editor: document.getElementById("wiki-editor"),
    sourceView: document.getElementById("wiki-source-view"),
    wordWrapBtn: document.getElementById("wiki-word-wrap-btn"),
    lineSuggester: document.getElementById("wiki-line-suggester"),
    lineSuggesterName: document.getElementById("wiki-line-suggester-name"),
    suggestionsLineInput: document.getElementById("wiki-suggestions-line"),
    currentSentence: document.getElementById("wiki-current-sentence"),
    suggestionForm: document.getElementById("wiki-suggestion-form"),
    suggestionInput: document.getElementById("wiki-suggestion-input"),
    suggestionsList: document.getElementById("wiki-suggestions-list"),
    suggestionsEmpty: document.getElementById("wiki-suggestions-empty"),
    editSummary: document.getElementById("wiki-edit-summary"),
    saveBtn: document.getElementById("wiki-save-btn"),
    cancelBtn: document.getElementById("wiki-cancel-btn"),
    editStatus: document.getElementById("wiki-edit-status"),
    cheatsheet: document.getElementById("wiki-cheatsheet"),
    showCheatsheet: document.getElementById("wiki-show-cheatsheet"),
    historyList: document.getElementById("wiki-history-list"),
    historyEmpty: document.getElementById("wiki-history-empty"),
    formatToolbar: document.querySelector(".wiki-toolbar--format"),
  };

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  }

  function getTeamIdFromUrl() {
    try {
      return new URLSearchParams(window.location.search).get("id");
    } catch (e) {
      return null;
    }
  }

  function getModeFromUrl() {
    try {
      return new URLSearchParams(window.location.search).get("mode");
    } catch (e) {
      return null;
    }
  }

  function loadTeam() {
    var teamId = getTeamIdFromUrl();

    if (teamId && window.StarlingUserTeams) {
      var fromList = window.StarlingUserTeams.getTeamById(teamId);
      if (fromList) {
        window.StarlingUserTeams.setActiveTeam(fromList);
        return fromList;
      }
    }

    if (window.StarlingUserTeams) {
      var active = window.StarlingUserTeams.getActiveTeam();
      if (active) return active;
    }

    // Account-scoped teams live in StarlingUserTeams; do not fall back to the shared key.
    if (window.StarlingUserTeams) return null;

    var raw = readStorage(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function saveTeam() {
    if (!team) return;
    if (window.StarlingUserTeams) {
      window.StarlingUserTeams.upsertTeam(team);
      return;
    }
    writeStorage(STORAGE_KEY, JSON.stringify(team));
  }

  function teamPageUrl() {
    if (!team || !team.id) return "team-page.html";
    return "team-page.html?id=" + encodeURIComponent(team.id);
  }

  function countSourceLines(text) {
    if (text === "" || text === null || typeof text === "undefined") return 1;
    return text.split("\n").length;
  }

  function getDocumentParts(text) {
    var parts = (text || "").split("\n");
    if (!parts.length) parts = [""];
    return parts;
  }

  function getLastContentLineNumber(parts) {
    for (var i = parts.length - 1; i >= 0; i--) {
      if ((parts[i] || "").trim().length) return i + 1;
    }
    return 0;
  }

  function countDisplayLines(text) {
    var parts = getDocumentParts(text);
    var lastContent = getLastContentLineNumber(parts);
    return Math.max(1, lastContent) + TRAILING_SUGGESTION_LINES;
  }

  function getDisplayLineText(parts, lineNumber) {
    var idx = lineNumber - 1;
    if (idx < 0) return "";
    return idx < parts.length ? parts[idx] : "";
  }

  function buildDisplayText(text) {
    var parts = getDocumentParts(text);
    var count = countDisplayLines(text);
    var lines = [];
    var i;
    for (i = 1; i <= count; i++) {
      lines.push(getDisplayLineText(parts, i));
    }
    return lines.join("\n");
  }

  function ensureConstitutionSuggestions(teamObj) {
    if (!teamObj) return;
    if (!teamObj.constitutionSuggestions || typeof teamObj.constitutionSuggestions !== "object") {
      teamObj.constitutionSuggestions = {};
    }
  }

  function getCurrentUserDisplayName() {
    return (currentUser && (currentUser.name || currentUser.displayName)) || "Member";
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
      if (activeVoteTooltip && activeVoteTooltip.tip === tip) {
        activeVoteTooltip = null;
      }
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

  function clampLineNumber(line) {
    var max = el.editor ? countDisplayLines(el.editor.value) : 1 + TRAILING_SUGGESTION_LINES;
    return Math.min(max, Math.max(1, line || 1));
  }

  function getLineText(text, lineNumber) {
    var parts = getDocumentParts(text);
    return getDisplayLineText(parts, lineNumber).trim();
  }

  function replaceLineTextInEditor(lineNumber, newText) {
    if (!el.editor) return;
    var parts = el.editor.value.split("\n");
    var idx = Math.max(0, (lineNumber || 1) - 1);
    while (idx >= parts.length) parts.push("");

    var existing = parts[idx] || "";
    var next = String(newText || "");
    if (existing === next) return;

    parts[idx] = next;
    isAutoApplyingSuggestion = true;
    el.editor.value = parts.join("\n");
    isAutoApplyingSuggestion = false;

    markDirty();
    refreshLineNumbers();
  }

  function getTopSuggestionForLine(lineNumber) {
    if (!team) return null;
    ensureConstitutionSuggestions(team);
    var key = String(lineNumber);
    var list = team.constitutionSuggestions[key];
    if (!Array.isArray(list) || !list.length) return null;
    var sorted = sortSuggestions(list);
    return sorted[0] || null;
  }

  function autoApplyTopSuggestionForActiveLine() {
    if (!el.editor || !team) return;
    var top = getTopSuggestionForLine(activeLineNumber);
    if (!top || !top.text) return;
    replaceLineTextInEditor(activeLineNumber, top.text);
  }

  function getActiveLineSentence() {
    if (!el.editor) return "";
    return getLineText(el.editor.value, activeLineNumber);
  }

  function setActiveLine(lineNumber) {
    activeLineNumber = clampLineNumber(lineNumber);
    renderSuggestionsPanel();
    renderSourceViewSelection();
  }

  function setActiveLineFromSourceClick(lineNumber) {
    setActiveLine(lineNumber);
    if (el.suggestionInput) el.suggestionInput.focus();
  }

  function setActiveLineFromPicker() {
    if (!el.suggestionsLineInput) return;
    var parsed = parseInt(el.suggestionsLineInput.value, 10);
    setActiveLine(isNaN(parsed) ? 1 : parsed);
  }

  function getSuggestionsForActiveLine() {
    if (!team) return [];
    ensureConstitutionSuggestions(team);
    var key = String(activeLineNumber);
    var list = team.constitutionSuggestions[key];
    if (!Array.isArray(list)) list = [];
    return list;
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
    if (!el.suggestionsLineInput || !el.currentSentence || !el.suggestionsList || !el.suggestionsEmpty) {
      return;
    }

    var maxLines = el.editor ? countDisplayLines(el.editor.value) : 1 + TRAILING_SUGGESTION_LINES;
    el.suggestionsLineInput.max = String(maxLines);
    el.suggestionsLineInput.value = String(activeLineNumber);

    var sentence = getActiveLineSentence();
    el.currentSentence.textContent = sentence || "—";

    var list = sortSuggestions(getSuggestionsForActiveLine());
    el.suggestionsList.innerHTML = "";

    if (!list.length) {
      el.suggestionsEmpty.hidden = false;
      return;
    }
    el.suggestionsEmpty.hidden = true;

    var top = list[0] || null;
    if (el.lineSuggester && el.lineSuggesterName) {
      if (top) {
        el.lineSuggester.hidden = false;
        el.lineSuggesterName.textContent = getSuggestionAuthorName(top);
      } else {
        el.lineSuggester.hidden = true;
        el.lineSuggesterName.textContent = "";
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
      body.textContent = (item && item.text) || "";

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

  function addSuggestionForActiveLine(text) {
    if (!team) return;
    ensureConstitutionSuggestions(team);
    var key = String(activeLineNumber);
    if (!Array.isArray(team.constitutionSuggestions[key])) team.constitutionSuggestions[key] = [];
    team.constitutionSuggestions[key].push({
      id: "sug-" + Date.now() + "-" + Math.random().toString(16).slice(2),
      text: String(text || "").trim(),
      authorName: getCurrentUserDisplayName(),
      votes: 0,
      voteLog: [],
      createdAt: new Date().toISOString(),
    });
    saveTeam();
    autoApplyTopSuggestionForActiveLine();
    renderSuggestionsPanel();
  }

  function voteOnSuggestion(id, delta) {
    if (!team || !id) return;
    if (
      window.StarlingUserTeams &&
      window.StarlingUserTeams.canCastInContext &&
      !window.StarlingUserTeams.canCastInContext(team, "constitution", "u-self")
    ) {
      window.alert(
        (window.StarlingUserTeams.describeDelegationBlock &&
          window.StarlingUserTeams.describeDelegationBlock(
            team,
            "constitution",
            "u-self"
          )) ||
          "You delegated Constitution to another member."
      );
      return;
    }
    ensureConstitutionSuggestions(team);
    var key = String(activeLineNumber);
    var list = team.constitutionSuggestions[key];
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
        ? window.StarlingUserTeams.controlledVoterIds(team, "constitution", "u-self")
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
    saveTeam();
    autoApplyTopSuggestionForActiveLine();
    renderSuggestionsPanel();
  }

  function loadWordWrapPref() {
    try {
      var v = localStorage.getItem(WRAP_STORAGE_KEY);
      if (v === null) return true;
      return v === "1" || v === "true";
    } catch (e) {
      return true;
    }
  }

  function saveWordWrapPref(on) {
    try {
      localStorage.setItem(WRAP_STORAGE_KEY, on ? "1" : "0");
    } catch (e) {
      /* ignore */
    }
  }

  function applyWordWrapUI() {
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
    saveWordWrapPref(wordWrapEnabled);
    applyWordWrapUI();
    scheduleWrapRemeasure();
  }

  function getSourceContentWidth() {
    var node = el.sourceView || el.editor;
    if (!node) return 0;
    var cs = window.getComputedStyle(node);
    var pl = parseFloat(cs.paddingLeft) || 0;
    var pr = parseFloat(cs.paddingRight) || 0;
    return Math.max(0, node.clientWidth - pl - pr);
  }

  function ensureWrapMeasurer() {
    if (!wrapMeasureEl) {
      wrapMeasureEl = document.createElement("div");
      wrapMeasureEl.className = "wiki-wrap-measurer";
      wrapMeasureEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(wrapMeasureEl);
    }
    return wrapMeasureEl;
  }

  function measureWrappedLineHeights(rawText) {
    var ref = el.sourceView || el.editor;
    if (!ref) return null;
    var m = ensureWrapMeasurer();
    var cw = getSourceContentWidth();
    if (cw < 16) return null;
    var cs = window.getComputedStyle(ref);
    var tabSize = cs.tabSize || "8";
    m.style.cssText =
      "position:absolute;left:-9999px;top:0;visibility:hidden;width:" +
      cw +
      "px;white-space:pre-wrap;overflow-wrap:break-word;word-break:break-word;" +
      "font:" +
      cs.font +
      ";line-height:" +
      cs.lineHeight +
      ";letter-spacing:" +
      cs.letterSpacing +
      ";tab-size:" +
      tabSize +
      ";box-sizing:border-box;padding:0;margin:0;";
    var parts = rawText.split(/\n/);
    var heights = [];
    var i;
    for (i = 0; i < parts.length; i++) {
      var line = parts[i];
      m.textContent = line.length ? line : "\u00a0";
      heights.push(m.offsetHeight);
    }
    return heights;
  }

  function scheduleWrapRemeasure() {
    if (wrapResizePending) cancelAnimationFrame(wrapResizePending);
    wrapResizePending = requestAnimationFrame(function () {
      wrapResizePending = null;
      refreshLineNumbers();
    });
  }

  function syncGutterScroll() {
    if (!el.editorGutter || !el.sourceView) return;
    el.editorGutter.scrollTop = el.sourceView.scrollTop;
  }

  function renderSourceViewSelection() {
    if (!el.sourceView) return;
    el.sourceView.querySelectorAll(".wiki-source-line").forEach(function (lineEl) {
      var ln = parseInt(lineEl.getAttribute("data-line"), 10);
      lineEl.classList.toggle("is-selected", ln === activeLineNumber);
      lineEl.setAttribute("aria-selected", ln === activeLineNumber ? "true" : "false");
    });
    if (el.sourceView.getAttribute("role") === "listbox") {
      el.sourceView.setAttribute("aria-activedescendant", "wiki-source-line-" + activeLineNumber);
    }
  }

  function renderSourceView() {
    if (!el.sourceView || !el.editor) return;
    var value = el.editor.value;
    var parts = getDocumentParts(value);
    var displayLines = countDisplayLines(value);
    var lastContent = getLastContentLineNumber(parts);
    var displayText = buildDisplayText(value);
    var mergedHeights = wordWrapEnabled ? measureWrappedLineHeights(displayText) : null;
    var frag = document.createDocumentFragment();
    var i;
    for (i = 1; i <= displayLines; i++) {
      var lineNum = i;
      var lineEl = document.createElement("div");
      lineEl.className = "wiki-source-line";
      if (lineNum > lastContent) lineEl.classList.add("wiki-source-line--pad");
      lineEl.id = "wiki-source-line-" + lineNum;
      lineEl.setAttribute("data-line", String(lineNum));
      lineEl.setAttribute("role", "option");
      lineEl.setAttribute("tabindex", "-1");
      lineEl.setAttribute("aria-selected", lineNum === activeLineNumber ? "true" : "false");
      if (lineNum === activeLineNumber) lineEl.classList.add("is-selected");
      var h = mergedHeights ? mergedHeights[i - 1] : null;
      if (h != null) {
        lineEl.style.minHeight = h + "px";
        lineEl.style.height = h + "px";
      }
      var text = getDisplayLineText(parts, lineNum);
      lineEl.textContent = text.length ? text : "\u00a0";
      frag.appendChild(lineEl);
    }
    el.sourceView.innerHTML = "";
    el.sourceView.appendChild(frag);
  }

  function refreshLineNumbers() {
    if (!el.editor || !el.lineNumbers) return;
    var value = el.editor.value;
    var displayText = buildDisplayText(value);
    var lines = countDisplayLines(value);
    var digits = String(lines).length;
    if (el.editorGutter) {
      el.editorGutter.style.minWidth = Math.min(6, Math.max(2.85, 0.85 + digits * 0.75)) + "rem";
    }
    var mergedHeights = wordWrapEnabled ? measureWrappedLineHeights(displayText) : null;
    if (mergedHeights && mergedHeights.length !== lines) mergedHeights = null;
    var html = "";
    var j;
    for (j = 1; j <= lines; j++) {
      var h = mergedHeights ? mergedHeights[j - 1] : null;
      var hs = h != null ? ' style="min-height:' + h + "px;height:" + h + 'px"' : "";
      html += '<span class="wiki-line-number"' + hs + ">" + j + "</span>";
    }
    el.lineNumbers.innerHTML = html;
    renderSourceView();
    syncGutterScroll();
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function slugify(text) {
    return text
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
      if (!heading.id) {
        heading.id = slugify(heading.textContent || "");
      }
    });
  }

  function hasArticleContent() {
    return !!(team && team.constitution && team.constitution.trim());
  }

  function getPdfFilename() {
    var name = (team && (team.groupName || team.name)) || "constitution";
    var safe = name
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
    if (!safe) safe = "constitution";
    return safe + "-constitution.pdf";
  }

  function updateArticleDownloadButton() {
    if (!el.downloadPdfBtn) return;
    var enabled = hasArticleContent() && !pdfExporting;
    el.downloadPdfBtn.disabled = !enabled;
    el.downloadPdfBtn.setAttribute("aria-busy", pdfExporting ? "true" : "false");
    el.downloadPdfBtn.textContent = pdfExporting ? "Generating PDF…" : "Download PDF";
  }

  function buildPdfExportNode() {
    var wrap = document.createElement("div");
    wrap.className = "wiki-pdf-export";

    var heading = document.createElement("h1");
    heading.className = "wiki-pdf-export-title";
    heading.textContent = el.title ? el.title.textContent : "Constitution";
    wrap.appendChild(heading);

    if (el.subtitle && el.subtitle.textContent) {
      var sub = document.createElement("p");
      sub.className = "wiki-pdf-export-subtitle";
      sub.textContent = el.subtitle.textContent;
      wrap.appendChild(sub);
    }

    var body = document.createElement("div");
    body.className = "wiki-pdf-export-body wiki-content";
    body.innerHTML = el.articleContent ? el.articleContent.innerHTML : "";
    wrap.appendChild(body);

    return wrap;
  }

  function downloadArticlePdf() {
    if (!hasArticleContent() || !el.articleContent) return;
    if (typeof html2pdf === "undefined") {
      window.alert("PDF export could not load. Check your connection and refresh the page.");
      return;
    }
    if (pdfExporting) return;

    var node = buildPdfExportNode();
    node.setAttribute("aria-hidden", "true");
    node.style.cssText = "position:fixed;left:-10000px;top:0;width:42rem;background:#fff;";
    document.body.appendChild(node);

    pdfExporting = true;
    updateArticleDownloadButton();

    var opt = {
      margin: [0.65, 0.65, 0.65, 0.65],
      filename: getPdfFilename(),
      image: { type: "jpeg", quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
      pagebreak: { mode: ["css", "legacy"] },
    };

    html2pdf()
      .set(opt)
      .from(node)
      .save()
      .then(function () {
        if (node.parentNode) node.parentNode.removeChild(node);
        pdfExporting = false;
        updateArticleDownloadButton();
      })
      .catch(function () {
        if (node.parentNode) node.parentNode.removeChild(node);
        pdfExporting = false;
        updateArticleDownloadButton();
        window.alert("Could not generate the PDF. Please try again.");
      });
  }

  function renderArticleView() {
    var text = (team && team.constitution) || "";
    var trimmed = text.trim();

    if (!trimmed) {
      el.articleContent.innerHTML =
        '<p class="wiki-empty">This team has not written a constitution yet.</p>' +
        '<p class="wiki-empty-action"><button type="button" class="wiki-btn wiki-btn--primary" id="wiki-create-btn">Create constitution</button></p>';
      if (el.tocArticle) el.tocArticle.hidden = true;

      var createBtn = document.getElementById("wiki-create-btn");
      if (createBtn) {
        createBtn.addEventListener("click", function () {
          if (el.editor && !el.editor.value.trim()) {
            el.editor.value = DEFAULT_TEMPLATE;
            markDirty();
          }
          setView("edit");
        });
      }
      updateArticleDownloadButton();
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

    updateArticleDownloadButton();
  }

  function renderPreviewView() {
    var text = el.editor ? el.editor.value : (team && team.constitution) || "";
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

  function formatTimestamp(ts) {
    try {
      return new Date(ts).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch (e) {
      return ts;
    }
  }

  function renderHistory() {
    if (!el.historyList) return;
    var history = (team && team.constitutionHistory) || [];
    el.historyList.innerHTML = "";

    if (!history.length) {
      if (el.historyEmpty) el.historyEmpty.hidden = false;
      return;
    }

    if (el.historyEmpty) el.historyEmpty.hidden = true;

    history.slice().reverse().forEach(function (entry, index) {
      var li = document.createElement("li");
      li.className = "wiki-history-item";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wiki-history-link";
      var summary = entry.summary ? " — " + entry.summary : "";
      btn.textContent = formatTimestamp(entry.timestamp) + summary;

      var meta = document.createElement("div");
      meta.className = "wiki-history-meta";
      meta.textContent = "By " + (entry.authorName || "Unknown");

      btn.addEventListener("click", function () {
        if (el.editor) {
          el.editor.value = entry.text || "";
          markDirty();
          refreshLineNumbers();
        }
        setView("preview");
      });

      li.appendChild(btn);
      li.appendChild(meta);
      el.historyList.appendChild(li);
    });
  }

  function markDirty() {
    if (!el.editor) return;
    dirty = el.editor.value !== savedText;
  }

  function setView(name) {
    if (dirty && activeView === "edit" && name !== "edit") {
      if (!window.confirm("You have unsaved changes. Leave without saving?")) {
        return;
      }
    }

    activeView = name;

    el.tabs.forEach(function (tab) {
      tab.classList.toggle("is-active", tab.getAttribute("data-view") === name);
    });

    if (el.viewArticle) el.viewArticle.hidden = name !== "article";
    if (el.viewEdit) el.viewEdit.hidden = name !== "edit";
    if (el.viewPreview) el.viewPreview.hidden = name !== "preview";
    if (el.viewHistory) el.viewHistory.hidden = name !== "history";

    if (name === "article") renderArticleView();
    if (name === "preview") renderPreviewView();
    if (name === "history") renderHistory();
    if (name === "edit") {
      refreshLineNumbers();
      renderSuggestionsPanel();
      if (el.suggestionInput) el.suggestionInput.focus();
    }
  }

  function getFormattingTarget() {
    return el.suggestionInput || null;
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
    var start = textarea.selectionStart;
    var end = textarea.selectionEnd;
    var value = textarea.value;
    var lineStart = value.lastIndexOf("\n", start - 1) + 1;
    var lineEnd = value.indexOf("\n", end);
    if (lineEnd === -1) lineEnd = value.length;
    var block = value.substring(lineStart, lineEnd);
    var lines = block.split("\n");
    var prefixed = lines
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
      default:
        break;
    }
  }

  function bindToolbar(toolbarNode) {
    if (!toolbarNode) return;
    toolbarNode.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-action]");
      if (!btn) return;
      e.preventDefault();
      handleToolbarAction(btn.getAttribute("data-action"));
    });
  }

  function saveConstitution() {
    if (!el.editor || !team) return;
    var text = el.editor.value.trim();
    var previous = savedText;

    if (text !== previous) {
      if (!team.constitutionHistory) team.constitutionHistory = [];
      team.constitutionHistory.push({
        id: "rev-" + Date.now(),
        text: previous,
        authorName: getCurrentUserDisplayName(),
        timestamp: new Date().toISOString(),
        summary: el.editSummary ? el.editSummary.value.trim() : "",
      });
      if (team.constitutionHistory.length > 50) {
        team.constitutionHistory.shift();
      }
    }

    team.constitution = text;
    team.constitutionUpdatedAt = new Date().toISOString();
    savedText = text;
    dirty = false;
    saveTeam();

    if (el.editSummary) el.editSummary.value = "";
    if (el.editStatus) {
      el.editStatus.textContent = "Changes published.";
      setTimeout(function () {
        if (el.editStatus) el.editStatus.textContent = "";
      }, 3000);
    }

    renderArticleView();
    setView("article");
  }

  function initEditor() {
    savedText = ((team && team.constitution) || "").trim();
    if (el.editor) {
      el.editor.value = savedText;
      dirty = false;
      refreshLineNumbers();
      activeLineNumber = 1;
      renderSuggestionsPanel();
    }
  }

  function bindEvents() {
    el.tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        setView(tab.getAttribute("data-view"));
      });
    });

    if (el.sourceView) {
      el.sourceView.addEventListener("click", function (e) {
        var lineEl = e.target.closest(".wiki-source-line");
        if (!lineEl) return;
        var ln = parseInt(lineEl.getAttribute("data-line"), 10);
        if (!isNaN(ln)) setActiveLineFromSourceClick(ln);
      });
      el.sourceView.addEventListener("scroll", syncGutterScroll);
      el.sourceView.addEventListener("keydown", function (e) {
        var max = el.editor ? countDisplayLines(el.editor.value) : 1 + TRAILING_SUGGESTION_LINES;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setActiveLine(activeLineNumber + 1);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          setActiveLine(activeLineNumber - 1);
        } else if (e.key === "Home") {
          e.preventDefault();
          setActiveLine(1);
        } else if (e.key === "End") {
          e.preventDefault();
          setActiveLine(max);
        }
      });
    }

    if (el.suggestionsLineInput) {
      el.suggestionsLineInput.addEventListener("change", setActiveLineFromPicker);
    }

    if (el.suggestionForm) {
      el.suggestionForm.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!el.suggestionInput) return;
        var text = el.suggestionInput.value.trim();
        if (!text) return;
        addSuggestionForActiveLine(text);
        el.suggestionInput.value = "";
        el.suggestionInput.focus();
      });
    }

    if (el.saveBtn) {
      el.saveBtn.addEventListener("click", saveConstitution);
    }

    if (el.cancelBtn) {
      el.cancelBtn.addEventListener("click", function () {
        if (dirty && !window.confirm("Discard unsaved changes?")) return;
        if (el.editor) el.editor.value = savedText;
        dirty = false;
        refreshLineNumbers();
        setView("article");
      });
    }

    bindToolbar(el.formatToolbar);

    if (el.showCheatsheet && el.cheatsheet) {
      el.showCheatsheet.addEventListener("click", function () {
        el.cheatsheet.hidden = !el.cheatsheet.hidden;
      });
    }

    if (el.downloadPdfBtn) {
      el.downloadPdfBtn.addEventListener("click", downloadArticlePdf);
    }

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key === "s" && activeView === "edit") {
        e.preventDefault();
        saveConstitution();
      }
    });

    window.addEventListener("beforeunload", function (e) {
      if (dirty && activeView === "edit") {
        e.preventDefault();
        e.returnValue = "";
      }
    });

    if (typeof ResizeObserver !== "undefined" && el.editorWrap) {
      var ro = new ResizeObserver(function () {
        if (activeView === "edit") scheduleWrapRemeasure();
      });
      ro.observe(el.editorWrap);
    }
  }

  function init() {
    team = loadTeam();
    if (window.StarlingSession && window.StarlingSession.getUser) {
      currentUser = window.StarlingSession.getUser();
    }

    if (!team) {
      window.location.replace("my-teams.html");
      return;
    }

    if (el.back) el.back.href = teamPageUrl();
    var teamLabel =
      window.StarlingUserTeams && window.StarlingUserTeams.displayGroupName
        ? window.StarlingUserTeams.displayGroupName(team)
        : team.groupName || team.name || "your team";
    if (el.title) {
      el.title.textContent = "Constitution of " + teamLabel;
    }
    if (el.subtitle) {
      el.subtitle.textContent = "Governing document for " + teamLabel;
    }

    wordWrapEnabled = loadWordWrapPref();
    applyWordWrapUI();
    ensureConstitutionSuggestions(team);

    document.title = "Constitution — " + teamLabel;

    initEditor();
    bindEvents();
    renderArticleView();

    if (getModeFromUrl() === "edit") {
      setView("edit");
      requestAnimationFrame(function () {
        if (activeView === "edit") refreshLineNumbers();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
