(function () {
  var WORD_LIMIT = 100;
  var textarea = document.getElementById("team-mission");
  var form = document.getElementById("team-mission-form");
  var counter = document.getElementById("team-mission-counter");
  var wordCountEl = document.getElementById("team-mission-word-count");
  var continueBtn = document.getElementById("team-mission-continue");

  function skipsVoteTime(consensusKey) {
    return consensusKey === "dictatorship" || consensusKey === "authoritarian";
  }

  function readDraft(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  try {
    var consensus = readDraft("starling-draft-consensus-system");
    var voteDays = readDraft("starling-draft-vote-min-days");
    if (!consensus) {
      window.location.replace("consensus-system.html");
    } else if (!skipsVoteTime(consensus) && !voteDays) {
      window.location.replace("vote-time.html");
    }
  } catch (e) {
    /* ignore */
  }

  var backLink = document.querySelector(".team-mission-back");
  if (backLink) {
    var consensusForBack = readDraft("starling-draft-consensus-system");
    backLink.href = skipsVoteTime(consensusForBack)
      ? "consensus-system.html"
      : "vote-time.html";
  }

  function countWords(text) {
    var trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }

  function trimToWordLimit(text, limit) {
    var trimmed = text.trim();
    if (!trimmed) return "";
    var words = trimmed.split(/\s+/);
    if (words.length <= limit) return text;
    return words.slice(0, limit).join(" ");
  }

  function updateUI() {
    if (!textarea) return 0;

    var count = countWords(textarea.value);

    if (wordCountEl) {
      wordCountEl.textContent = String(count);
    }
    if (counter) {
      counter.classList.toggle("is-at-limit", count >= WORD_LIMIT);
    }
    if (continueBtn) {
      continueBtn.disabled = count === 0;
    }

    return count;
  }

  function enforceLimit() {
    if (!textarea) return;

    var count = countWords(textarea.value);
    if (count > WORD_LIMIT) {
      var cursor = textarea.selectionStart;
      var before = textarea.value;
      textarea.value = trimToWordLimit(textarea.value, WORD_LIMIT);
      var diff = before.length - textarea.value.length;
      textarea.selectionStart = Math.max(0, cursor - diff);
      textarea.selectionEnd = textarea.selectionStart;
    }
    updateUI();
  }

  if (textarea) {
    try {
      var saved = sessionStorage.getItem("starling-draft-team-mission");
      if (saved) {
        textarea.value = saved;
      }
    } catch (e) {
      /* ignore */
    }

    textarea.addEventListener("input", enforceLimit);
    textarea.addEventListener("paste", function () {
      window.setTimeout(enforceLimit, 0);
    });

    updateUI();
    textarea.focus();
  }

  if (form && textarea) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var mission = textarea.value.trim();
      if (!mission || countWords(mission) > WORD_LIMIT) {
        textarea.focus();
        return;
      }

      try {
        sessionStorage.setItem("starling-draft-team-mission", mission);
      } catch (e) {
        /* ignore */
      }

      window.location.href = "team-ready.html";
    });
  }
})();
