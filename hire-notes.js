(function (global) {
  var NOTES_KEY = "starling_hire_notes_v2";
  var CURRENT_USER_ID = "u-self";
  var NOTE_COLORS = ["yellow", "pink", "green", "blue"];

  var dialogEl = null;
  var dialogStackEl = null;
  var dialogTitleEl = null;
  var dialogLinkEl = null;
  var activeProId = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function userName() {
    if (global.StarlingSession && global.StarlingSession.getUser) {
      var user = global.StarlingSession.getUser();
      if (user && user.name) return user.name;
    }
    return "You";
  }

  function loadAllNotes() {
    try {
      var raw = localStorage.getItem(NOTES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveAllNotes(notes) {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }

  function loadNotes(id) {
    var all = loadAllNotes();
    return all[id] ? all[id].slice() : [];
  }

  function saveNotes(id, notes) {
    var all = loadAllNotes();
    all[id] = notes;
    saveAllNotes(all);
  }

  function claireSeedNotes() {
    return [
      {
        id: "note-claire-elena",
        authorId: "u-demo-elena",
        authorName: "Elena",
        text: "Claire trained in Lyon — strongest on croissants & laminated doughs. Worth the $58/hr if we fix lamination first.",
        color: "pink",
        readOnly: true,
      },
      {
        id: "note-claire-marcus",
        authorId: "u-demo-marcus",
        authorName: "Marcus",
        text: "Ask her to check our walk-in fridge temps before she quotes a follow-up visit.",
        color: "yellow",
        readOnly: true,
      },
      {
        id: "note-claire-jordan",
        authorId: "u-demo-jordan",
        authorName: "Jordan",
        text: "She can start around 4:30 a.m. — lines up with our morning bake schedule.",
        color: "green",
        readOnly: true,
      },
      {
        id: "note-claire-priya",
        authorId: "u-demo-priya",
        authorName: "Priya",
        text: "See if seasonal pastry case planning can be bundled into visit #2.",
        color: "blue",
        readOnly: true,
      },
      {
        id: "note-claire-cole",
        authorId: "u-demo-cole",
        authorName: "Cole",
        text: "Budget $230–290 for the first 4–5 hr session. Get group sign-off before we book.",
        color: "yellow",
        readOnly: true,
      },
      {
        id: "note-claire-sam",
        authorId: "u-demo-sam",
        authorName: "Sam",
        text: "Reviews mention macarons & tarts — flag if we want those on the menu later.",
        color: "pink",
        readOnly: true,
      },
      {
        id: "note-claire-self",
        authorId: CURRENT_USER_ID,
        authorName: userName(),
        text: "I'll coordinate the site visit date once Claire confirms availability.",
        color: "green",
        readOnly: false,
      },
    ];
  }

  function defaultSeedNotes() {
    return [
      {
        id: "note-default-1",
        authorId: CURRENT_USER_ID,
        authorName: userName(),
        text: "Jot down questions, budget, and timeline here…",
        color: "yellow",
        readOnly: false,
      },
    ];
  }

  function shouldReseedClaireNotes(notes) {
    if (!notes.length) return true;
    var groupAuthors = {
      "u-demo-elena": true,
      "u-demo-marcus": true,
      "u-demo-jordan": true,
      "u-demo-priya": true,
      "u-demo-cole": true,
      "u-demo-sam": true,
    };
    var hasGroupNote = notes.some(function (note) {
      return note.authorId && groupAuthors[note.authorId];
    });
    return !hasGroupNote;
  }

  function seedNotesForPro(id) {
    if (id === "pro-claire") return claireSeedNotes();
    return defaultSeedNotes();
  }

  function ensureNotesForPro(proId) {
    var notes = loadNotes(proId);
    if (!notes.length || (proId === "pro-claire" && shouldReseedClaireNotes(notes))) {
      notes = seedNotesForPro(proId);
      saveNotes(proId, notes);
    }
    return notes;
  }

  function createNoteId() {
    return "note-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
  }

  function isOwnNote(note) {
    if (!note) return false;
    if (note.readOnly) return false;
    if (!note.authorId || note.authorId === CURRENT_USER_ID) return true;
    return false;
  }

  function noteAuthorLabel(note) {
    return note.authorName || userName();
  }

  function getNoteCount(proId) {
    return ensureNotesForPro(proId).filter(function (note) {
      return String(note.text || "").trim().length > 0;
    }).length;
  }

  function notesMessageUrl(proId, boardId) {
    var url = "hire-message.html?pro=" + encodeURIComponent(proId);
    if (boardId) url += "&board=" + encodeURIComponent(boardId);
    if (global.StarlingHire && global.StarlingHire.appendWhiteboardContext) {
      return global.StarlingHire.appendWhiteboardContext(url);
    }
    try {
      var params = new URLSearchParams(location.search);
      if (params.get("priority")) {
        url += "&priority=" + encodeURIComponent(params.get("priority"));
      }
      if (params.get("id")) {
        url += "&id=" + encodeURIComponent(params.get("id"));
      }
    } catch (e) {
      /* ignore */
    }
    return url;
  }

  function stickyNoteIconSvg() {
    return (
      '<svg class="hire-notes-icon-svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M15.5 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V8.5L15.5 3Z"/>' +
      '<path d="M14 3v6h6"/>' +
      "</svg>"
    );
  }

  function notesIconButtonHtml(proId, proName, boardId) {
    var count = getNoteCount(proId);
    var label = "View team notes for " + (proName || "this professional");
    return (
      '<button type="button" class="hire-notes-icon-btn" data-pro-id="' +
      escapeHtml(proId) +
      '"' +
      (boardId ? ' data-board-id="' + escapeHtml(boardId) + '"' : "") +
      ' title="' +
      escapeHtml(label) +
      '" aria-label="' +
      escapeHtml(label) +
      '">' +
      stickyNoteIconSvg() +
      (count > 0
        ? '<span class="hire-notes-icon-count" aria-hidden="true">' + count + "</span>"
        : "") +
      "</button>"
    );
  }

  function renderNoteMarkup(note, index, editable) {
    var color = note.color || NOTE_COLORS[index % NOTE_COLORS.length];
    var author = noteAuthorLabel(note);
    var own = editable && isOwnNote(note);
    var body = own
      ? '<textarea class="hire-sticky-note hire-sticky-note--' +
        escapeHtml(color) +
        '" data-note-id="' +
        escapeHtml(note.id) +
        '" rows="3" placeholder="Write a note…">' +
        escapeHtml(note.text || "") +
        "</textarea>"
      : '<div class="hire-sticky-note hire-sticky-note--readonly hire-sticky-note--' +
        escapeHtml(color) +
        '" data-note-id="' +
        escapeHtml(note.id) +
        '">' +
        escapeHtml(note.text || "") +
        "</div>";

    return (
      '<div class="hire-sticky-note-wrap">' +
      '<span class="hire-sticky-note-author">' +
      escapeHtml(author) +
      "</span>" +
      body +
      (own
        ? '<button type="button" class="hire-sticky-note-remove" data-note-id="' +
          escapeHtml(note.id) +
          '" aria-label="Remove note">Remove</button>'
        : "") +
      "</div>"
    );
  }

  function bindNoteStackEvents(stack, proId, editable) {
    if (!stack || !editable) return;

    stack.querySelectorAll("textarea.hire-sticky-note").forEach(function (field) {
      field.addEventListener("input", function (e) {
        var id = e.target.getAttribute("data-note-id");
        var notes = loadNotes(proId);
        notes.forEach(function (note) {
          if (note.id === id) note.text = e.target.value;
        });
        saveNotes(proId, notes);
      });
    });

    stack.querySelectorAll(".hire-sticky-note-remove").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        var id = e.target.getAttribute("data-note-id");
        var notes = loadNotes(proId).filter(function (note) {
          return note.id !== id;
        });
        saveNotes(proId, notes);
        renderNotesStack(stack, proId, { editable: true });
      });
    });
  }

  function renderNotesStack(stack, proId, options) {
    if (!stack) return;
    var opts = options || {};
    var editable = !!opts.editable;
    var notes = ensureNotesForPro(proId);

    if (!notes.length) {
      stack.innerHTML =
        '<p class="hire-notes-dialog-empty">No notes yet. Open the message thread to add team notes.</p>';
      return;
    }

    stack.innerHTML = notes
      .map(function (note, index) {
        return renderNoteMarkup(note, index, editable);
      })
      .join("");

    bindNoteStackEvents(stack, proId, editable);
  }

  function ensureNotesDialog() {
    if (dialogEl) return dialogEl;

    dialogEl = document.createElement("dialog");
    dialogEl.id = "hireNotesDialog";
    dialogEl.className = "hire-notes-dialog";
    dialogEl.innerHTML =
      '<form method="dialog" class="hire-notes-dialog-inner">' +
      '<button type="submit" class="hire-notes-dialog-close" aria-label="Close">&times;</button>' +
      '<header class="hire-notes-dialog-header">' +
      '<h2 class="hire-notes-dialog-title" id="hireNotesDialogTitle">Team notes</h2>' +
      '<a class="hire-notes-dialog-link" id="hireNotesDialogLink" href="#">Open message thread</a>' +
      "</header>" +
      '<div class="hire-notes-dialog-pad">' +
      '<div class="hire-notes-dialog-stack" id="hireNotesDialogStack"></div>' +
      "</div>" +
      "</form>";

    document.body.appendChild(dialogEl);
    dialogTitleEl = dialogEl.querySelector("#hireNotesDialogTitle");
    dialogLinkEl = dialogEl.querySelector("#hireNotesDialogLink");
    dialogStackEl = dialogEl.querySelector("#hireNotesDialogStack");

    dialogEl.addEventListener("click", function (e) {
      if (e.target === dialogEl) dialogEl.close();
    });

    return dialogEl;
  }

  function openNotesDialog(proId, proName, boardId) {
    if (!proId) return;
    var dialog = ensureNotesDialog();
    activeProId = proId;

    if (dialogTitleEl) {
      dialogTitleEl.textContent = "Team notes · " + (proName || "Professional");
    }
    if (dialogLinkEl) {
      dialogLinkEl.href = notesMessageUrl(proId, boardId);
    }

    renderNotesStack(dialogStackEl, proId, { editable: false });
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  }

  function handleNotesIconClick(e) {
    var btn = e.target.closest(".hire-notes-icon-btn");
    if (!btn) return false;

    e.preventDefault();
    e.stopPropagation();

    var proId = btn.getAttribute("data-pro-id");
    var boardId = btn.getAttribute("data-board-id") || null;
    var proName = btn.getAttribute("data-pro-name") || "";

    if (!proName && global.StarlingHire && global.StarlingHire.getPro) {
      var pro = global.StarlingHire.getPro(proId);
      if (pro) proName = pro.name;
    }

    openNotesDialog(proId, proName, boardId);
    return true;
  }

  global.StarlingHireNotes = {
    NOTES_KEY: NOTES_KEY,
    CURRENT_USER_ID: CURRENT_USER_ID,
    NOTE_COLORS: NOTE_COLORS,
    loadNotes: loadNotes,
    saveNotes: saveNotes,
    ensureNotesForPro: ensureNotesForPro,
    seedNotesForPro: seedNotesForPro,
    shouldReseedClaireNotes: shouldReseedClaireNotes,
    createNoteId: createNoteId,
    isOwnNote: isOwnNote,
    noteAuthorLabel: noteAuthorLabel,
    getNoteCount: getNoteCount,
    notesMessageUrl: notesMessageUrl,
    stickyNoteIconSvg: stickyNoteIconSvg,
    notesIconButtonHtml: notesIconButtonHtml,
    renderNoteMarkup: renderNoteMarkup,
    renderNotesStack: renderNotesStack,
    bindNoteStackEvents: bindNoteStackEvents,
    openNotesDialog: openNotesDialog,
    handleNotesIconClick: handleNotesIconClick,
    userName: userName,
  };
})(window);
