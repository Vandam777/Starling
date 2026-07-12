(function () {
  var STORAGE_KEY = "starling_hire_messages_v2";

  var els = {};
  var pro = null;
  var proId = null;
  var boardId = null;

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function userName() {
    if (window.StarlingSession && window.StarlingSession.getUser) {
      var user = window.StarlingSession.getUser();
      if (user && user.name) return user.name;
    }
    return "You";
  }

  function loadAllThreads() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveAllThreads(threads) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
  }

  function loadThread(id) {
    var threads = loadAllThreads();
    return threads[id] ? threads[id].slice() : [];
  }

  function saveThread(id, messages) {
    var threads = loadAllThreads();
    threads[id] = messages;
    saveAllThreads(threads);
  }

  function formatTime(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch (e) {
      return "";
    }
  }

  function seedMessage(id, from, text, offsetMs) {
    return {
      id: id,
      from: from,
      text: text,
      sentAt: new Date(Date.now() - offsetMs).toISOString(),
    };
  }

  function claireSeedThread() {
    var hour = 60 * 60 * 1000;
    return [
      seedMessage(
        "msg-claire-1",
        "pro",
        "Hi! I'm Claire Dubois. Thanks for reaching out — tell me about your bakery and what you're hoping to improve.",
        52 * hour
      ),
      seedMessage(
        "msg-claire-2",
        "user",
        "Hi Claire — we're opening a small neighborhood bakery and struggling with our croissant lamination. Butter keeps pooling and the layers look uneven. Would you be open to consulting?",
        50 * hour
      ),
      seedMessage(
        "msg-claire-3",
        "pro",
        "Absolutely — that's one of the most common issues I see. Usually it's a mix of butter temperature, dough relaxation, and fold timing. I'd start with a half-day on site to watch your full process and check your fridge temps.",
        48 * hour
      ),
      seedMessage(
        "msg-claire-4",
        "user",
        "What would a first visit look like, and roughly how many hours should we budget?",
        30 * hour
      ),
      seedMessage(
        "msg-claire-5",
        "pro",
        "Plan on 4–5 hours for the first visit: review your recipe, observe two folds, and taste yesterday's bake. I'll leave you a short punch list and a target timeline for the next two weeks. My rate is $58/hr, so you're looking at about $230–290 for that session.",
        28 * hour
      ),
      seedMessage(
        "msg-claire-6",
        "user",
        "We bake mornings only right now — can you work around an early shift schedule?",
        20 * hour
      ),
      seedMessage(
        "msg-claire-7",
        "pro",
        "Yes. I often arrive around 4:30 a.m. to catch the butter lock-in and first turn, then stay through the proof before your oven load. If that's too early, we can split across two shorter visits instead.",
        18 * hour
      ),
      seedMessage(
        "msg-claire-8",
        "user",
        "Do you also help with seasonal pastry case planning, or is it mostly technique?",
        6 * hour
      ),
      seedMessage(
        "msg-claire-9",
        "pro",
        "Both. After lamination is stable, I usually help teams map a seasonal case — what to prep ahead, what to bake day-of, and how to rotate items without overloading the line. Happy to include that on the same engagement if useful.",
        4 * hour
      ),
      seedMessage(
        "msg-claire-10",
        "user",
        "Before the site visit, would a quick video call work? We could walk you through our mixer setup and walk-in layout.",
        3 * hour
      ),
      seedMessage(
        "msg-claire-11",
        "pro",
        "Perfect idea — a 30-minute call saves time on site. I'm free Thursday at 2 p.m. or Friday at 10 a.m. your time. Either works on my end.",
        2.5 * hour
      ),
      seedMessage(
        "msg-claire-12",
        "user",
        "Thursday at 2 p.m. is great. We'll have our head baker on too. Do you prefer Starling video or should we send a Zoom link?",
        2 * hour
      ),
      seedMessage(
        "msg-claire-13",
        "pro",
        "Starling video is fine — I'll send the room link here once we're confirmed.",
        1.5 * hour
      ),
      seedMessage(
        "msg-claire-14",
        "user",
        "Sounds good — see you Thursday at 2.",
        1 * hour
      ),
      {
        id: "msg-claire-15",
        type: "videoCall",
        videoCall: {
          title: "Pastry consult · Mar 28",
          elapsed: "12:04",
          duration: "34:12",
          participants: [
            {
              name: "Sophie (owner)",
              photo:
                "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=640&h=576&fit=crop&q=80",
            },
            {
              name: "Marcus (head baker)",
              photo:
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=640&h=576&fit=crop&q=80",
            },
          ],
        },
        sentAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      },
    ];
  }

  function shouldReseedClaireThread(messages) {
    if (
      !messages.some(function (msg) {
        return msg.id === "msg-claire-10";
      })
    ) {
      return true;
    }
    var videoMsg = messages.find(function (msg) {
      return msg.id === "msg-claire-15";
    });
    if (!videoMsg) return true;
    if (videoMsg.text || videoMsg.image) return true;
    if (videoMsg.type !== "videoCall" || !videoMsg.videoCall) return true;
    return false;
  }

  function renderVideoCallMarkup(videoCall) {
    if (!videoCall || !videoCall.participants || !videoCall.participants.length) return "";
    var tiles = videoCall.participants
      .map(function (participant) {
        return (
          '<div class="hire-msg-video-tile">' +
          '<img class="hire-msg-video-photo" src="' +
          escapeHtml(participant.photo || "") +
          '" alt="' +
          escapeHtml(participant.name || "Participant") +
          '" width="320" height="180" loading="lazy" decoding="async" referrerpolicy="no-referrer" />' +
          '<span class="hire-msg-video-name">' +
          escapeHtml(participant.name || "Participant") +
          "</span></div>"
        );
      })
      .join("");

    return (
      '<figure class="hire-msg-video-call" aria-label="Video conference with two participants">' +
      '<div class="hire-msg-video-shell">' +
      '<div class="hire-msg-video-bar">' +
      '<span class="hire-msg-video-live"><span class="hire-msg-video-dot" aria-hidden="true"></span>REC</span>' +
      '<span class="hire-msg-video-title">' +
      escapeHtml(videoCall.title || "Video call") +
      "</span></div>" +
      '<div class="hire-msg-video-stage">' +
      tiles +
      "</div>" +
      '<div class="hire-msg-video-controls">' +
      '<span class="hire-msg-video-play" aria-hidden="true"></span>' +
      '<div class="hire-msg-video-scrub">' +
      '<div class="hire-msg-video-progress"></div>' +
      '<span class="hire-msg-video-thumb" aria-hidden="true"></span></div>' +
      '<span class="hire-msg-video-time">' +
      escapeHtml(videoCall.elapsed || "0:00") +
      " / " +
      escapeHtml(videoCall.duration || "0:00") +
      "</span></div></div></figure>"
    );
  }

  function defaultSeedThread() {
    return [
      seedMessage(
        "msg-welcome-" + proId,
        "pro",
        "Hi! I'm " +
          pro.name +
          ". Thanks for reaching out — tell me about your project and I'll reply as soon as I can.",
        0
      ),
    ];
  }

  function seedThreadForPro(id) {
    if (id === "pro-claire") return claireSeedThread();
    return defaultSeedThread();
  }

  function notesApi() {
    return window.StarlingHireNotes;
  }

  function renderNotes(notes) {
    if (!els.notesStack || !notesApi()) return;
    notesApi().renderNotesStack(els.notesStack, proId, { editable: true });
  }

  function addNote() {
    var api = notesApi();
    if (!api || !els.notesStack) return;
    var notes = api.loadNotes(proId);
    notes.push({
      id: api.createNoteId(),
      authorId: api.CURRENT_USER_ID,
      authorName: api.userName(),
      text: "",
      color: api.NOTE_COLORS[notes.length % api.NOTE_COLORS.length],
      readOnly: false,
    });
    api.saveNotes(proId, notes);
    renderNotes(notes);
    var fields = els.notesStack.querySelectorAll("textarea.hire-sticky-note");
    var last = fields[fields.length - 1];
    if (last) last.focus();
  }

  function isOnlyWelcomeThread(messages) {
    return (
      messages.length === 1 &&
      messages[0].from === "pro" &&
      String(messages[0].id || "").indexOf("msg-welcome") === 0
    );
  }

  function renderProHeader() {
    var avatarHtml =
      window.StarlingHire && window.StarlingHire.proAvatarImgHtml
        ? window.StarlingHire.proAvatarImgHtml(pro, "hire-msg-pro-avatar", 56)
        : '<img class="hire-msg-pro-avatar" src="' +
          escapeHtml(pro.avatar) +
          '" alt="" width="56" height="56" />';
    els.proHeader.innerHTML =
      avatarHtml +
      '<div class="hire-msg-pro-meta">' +
      "<h1>" +
      escapeHtml(pro.name) +
      "</h1>" +
      '<p class="hire-msg-pro-title">' +
      escapeHtml(pro.title) +
      "</p>" +
      '<p class="hire-msg-pro-rate"><strong>$' +
      pro.rate +
      "/hr</strong> · " +
      pro.rating.toFixed(1) +
      " ★</p>" +
      "</div>";
    document.title = "Message " + pro.name + " — Starling Hire";
  }

  function renderFolder() {
    if (!els.folder || !window.StarlingHireProFiles) return;
    els.folder.setAttribute("data-pro-name", pro.name || "");
    window.StarlingHireProFiles.renderFolder(els.folder, proId, pro.name, { compact: true });
  }

  function renderMessages(messages) {
    if (!messages.length) {
      els.thread.innerHTML = '<p class="hire-msg-empty">Say hello to start the conversation.</p>';
      return;
    }

    els.thread.innerHTML = messages
      .map(function (msg) {
        if (msg.type === "videoCall" && msg.videoCall) {
          return (
            '<div class="hire-msg-video-wrap">' +
            renderVideoCallMarkup(msg.videoCall) +
            "</div>"
          );
        }

        var isUser = msg.from === "user";
        var media = "";
        if (msg.image) {
          media =
            '<figure class="hire-msg-media">' +
            '<img src="' +
            escapeHtml(msg.image) +
            '" alt="' +
            escapeHtml(msg.imageAlt || "Attached image") +
            '" loading="lazy" />' +
            (msg.imageCaption
              ? '<figcaption class="hire-msg-media-caption">' +
                escapeHtml(msg.imageCaption) +
                "</figcaption>"
              : "") +
            "</figure>";
        }
        return (
          '<div class="hire-msg-bubble hire-msg-bubble--' +
          (isUser ? "user" : "pro") +
          '">' +
          (msg.text ? "<p class=\"hire-msg-text\">" + escapeHtml(msg.text) + "</p>" : "") +
          media +
          '<span class="hire-msg-meta">' +
          escapeHtml(isUser ? userName() : pro.name) +
          " · " +
          escapeHtml(formatTime(msg.sentAt)) +
          "</span></div>"
        );
      })
      .join("");

    var last = els.thread.lastElementChild;
    if (last && last.scrollIntoView) {
      last.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function appendMessage(text, from) {
    var messages = loadThread(proId);
    messages.push({
      id: "msg-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      from: from,
      text: text,
      sentAt: new Date().toISOString(),
    });
    saveThread(proId, messages);
    renderMessages(messages);
    return messages;
  }

  function maybeReply(messages, userText) {
    var lower = userText.toLowerCase();
    var reply =
      "Thanks for the note! I typically reply within a few hours. Feel free to share timeline, budget, and any reference links.";

    if (/rate|price|cost|budget|\$|hour/.test(lower)) {
      reply =
        "My starting rate is $" +
        pro.rate +
        "/hr. For scoped projects I can also quote a flat fee once I understand the deliverables.";
    } else if (/when|timeline|deadline|date|available/.test(lower)) {
      reply =
        "I have openings over the next couple of weeks. Share your target dates and I'll confirm what fits.";
    } else if (/hello|hi|hey/.test(lower)) {
      reply = "Hello! Happy to help — what are you looking to get done?";
    }

    window.setTimeout(function () {
      var current = loadThread(proId);
      if (current.length !== messages.length) return;
      appendMessage(reply, "pro");
    }, 900 + Math.floor(Math.random() * 700));
  }

  function backUrl() {
    if (window.StarlingHire && window.StarlingHire.whiteboardBackUrl) {
      var whiteboardUrl = window.StarlingHire.whiteboardBackUrl(location.search);
      if (whiteboardUrl) return whiteboardUrl;
    }
    var url = "hire.html";
    var qs = [];
    if (boardId) qs.push("board=" + encodeURIComponent(boardId));
    var params = new URLSearchParams(location.search);
    if (params.get("priority")) qs.push("priority=" + encodeURIComponent(params.get("priority")));
    if (params.get("id")) qs.push("id=" + encodeURIComponent(params.get("id")));
    if (qs.length) url += "?" + qs.join("&");
    return url;
  }

  function updateBackLink() {
    if (!els.back) return;
    var url = backUrl();
    els.back.href = url;
    els.back.textContent =
      url.indexOf("priority-whiteboard.html") === 0
        ? "← Back to whiteboard"
        : "← Back to Hire";
  }

  function showComposeHint(text) {
    if (!els.composeHint) return;
    if (!text) {
      els.composeHint.hidden = true;
      els.composeHint.textContent = "";
      return;
    }
    els.composeHint.textContent = text;
    els.composeHint.hidden = false;
  }

  function bindCapabilityButtons() {
    if (els.videoBtn) {
      els.videoBtn.addEventListener("click", function () {
        showComposeHint("Video call with " + pro.name + " — ready to start when you are.");
      });
    }

    if (els.voiceBtn) {
      els.voiceBtn.addEventListener("click", function () {
        showComposeHint("Voice message — hold to record or tap again to stop.");
      });
    }

    if (els.attachBtn && els.attachInput) {
      els.attachBtn.addEventListener("click", function () {
        els.attachInput.click();
      });

      els.attachInput.addEventListener("change", function () {
        var files = els.attachInput.files;
        if (!files || !files.length) {
          showComposeHint("");
          return;
        }
        var names = [];
        for (var i = 0; i < files.length; i++) {
          names.push(files[i].name);
        }
        showComposeHint(
          names.length === 1
            ? "Attached: " + names[0]
            : names.length + " files attached: " + names.join(", ")
        );
      });
    }
  }

  function bindEvents() {
    updateBackLink();
    bindCapabilityButtons();

    els.form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = String(els.input.value || "").trim();
      if (!text) return;
      var messages = appendMessage(text, "user");
      els.input.value = "";
      showComposeHint("");
      if (els.attachInput) els.attachInput.value = "";
      maybeReply(messages, text);
    });

    if (els.notesAdd) {
      els.notesAdd.addEventListener("click", addNote);
    }
  }

  function init() {
    els = {
      back: $("hireMsgBack"),
      proHeader: $("hireMsgPro"),
      folder: $("hireMsgFolder"),
      thread: $("hireMsgThread"),
      form: $("hireMsgForm"),
      input: $("hireMsgInput"),
      notesStack: $("hireNotesStack"),
      notesAdd: $("hireNotesAdd"),
      videoBtn: $("hireMsgVideoBtn"),
      voiceBtn: $("hireMsgVoiceBtn"),
      attachBtn: $("hireMsgAttachBtn"),
      attachInput: $("hireMsgAttachInput"),
      composeHint: $("hireMsgComposeHint"),
    };

    if (!window.StarlingHire || !window.StarlingHire.getPro) {
      window.location.href = "hire.html";
      return;
    }

    var params = new URLSearchParams(location.search);
    proId = params.get("pro");
    boardId = params.get("board");
    pro = window.StarlingHire.getPro(proId);

    if (!pro) {
      window.location.href = "hire.html";
      return;
    }

    renderProHeader();
    renderFolder();

    var messages = loadThread(proId);
    if (
      !messages.length ||
      (proId === "pro-claire" &&
        (isOnlyWelcomeThread(messages) || shouldReseedClaireThread(messages)))
    ) {
      messages = seedThreadForPro(proId);
      saveThread(proId, messages);
    }
    renderMessages(messages);

    if (!notesApi()) {
      window.location.href = "hire.html";
      return;
    }
    var notes = notesApi().ensureNotesForPro(proId);
    renderNotes(notes);

    bindEvents();

    if (window.StarlingSession) window.StarlingSession.initTopBarAuth();
    els.input.focus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
