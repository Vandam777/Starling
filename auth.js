(function () {
  var TAGLINES = [
    "Divide the work and multiply the impact.",
    "Shared goals turn strangers into collaborators.",
    "Teams move faster when everyone's voice counts.",
    "Collective decisions build trust that lasts.",
    "Your skills plus theirs equals what none of you could do alone.",
    "Accountability grows when you're not working alone.",
    "Small groups can change neighborhoods — and the world.",
  ];

  var SECURITY_STORAGE_KEY = "starling-signup-security";

  var CYCLE_MS = 4500;
  var taglineEl = document.getElementById("auth-tagline");
  var taglineIndex = 0;
  var taglineTimer = null;

  function setTagline(text, animate) {
    if (!taglineEl) return;
    if (!animate) {
      taglineEl.textContent = text;
      taglineEl.classList.remove("is-exiting", "is-entering");
      return;
    }
    taglineEl.classList.add("is-exiting");
    window.setTimeout(function () {
      taglineEl.textContent = text;
      taglineEl.classList.remove("is-exiting");
      taglineEl.classList.add("is-entering");
      window.requestAnimationFrame(function () {
        taglineEl.classList.remove("is-entering");
      });
    }, 400);
  }

  function startTaglineCycle() {
    if (!taglineEl) return;
    stopTaglineCycle();
    setTagline(TAGLINES[0], false);
    taglineIndex = 0;
    taglineTimer = window.setInterval(function () {
      taglineIndex = (taglineIndex + 1) % TAGLINES.length;
      setTagline(TAGLINES[taglineIndex], true);
    }, CYCLE_MS);
  }

  function stopTaglineCycle() {
    if (taglineTimer) {
      window.clearInterval(taglineTimer);
      taglineTimer = null;
    }
  }

  var views = {
    welcome: document.getElementById("auth-welcome"),
    security: document.getElementById("auth-security"),
    signup: document.getElementById("auth-signup"),
    signin: document.getElementById("auth-signin"),
  };

  function clearSecuritySelection() {
    document.querySelectorAll(".auth-security-option").forEach(function (btn) {
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-pressed", "false");
    });
  }

  function selectSecurity(method) {
    clearSecuritySelection();
    var option = document.querySelector('.auth-security-option[data-security="' + method + '"]');
    if (option) {
      option.classList.add("is-selected");
      option.setAttribute("aria-pressed", "true");
    }
    try {
      sessionStorage.setItem(SECURITY_STORAGE_KEY, method);
    } catch (err) {
      /* ignore */
    }
  }

  function showView(name) {
    Object.keys(views).forEach(function (key) {
      var el = views[key];
      if (!el) return;
      var active = key === name;
      el.classList.toggle("is-active", active);
      el.hidden = !active;
    });
    if (name === "welcome") {
      startTaglineCycle();
    } else {
      stopTaglineCycle();
    }
    if (name === "welcome") {
      history.replaceState(null, "", "auth.html");
    } else {
      history.replaceState(null, "", "auth.html#" + name);
    }
  }

  function initFromHash() {
    var hash = (location.hash || "").replace("#", "");
    if (hash === "security" || hash === "signup" || hash === "signin") {
      showView(hash);
    } else {
      showView("welcome");
    }
  }

  document.getElementById("auth-go-signup")?.addEventListener("click", function (e) {
    e.preventDefault();
    showView("security");
  });

  document.getElementById("auth-go-signin")?.addEventListener("click", function (e) {
    e.preventDefault();
    showView("signin");
  });

  document.querySelectorAll("[data-auth-back]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-auth-back") || "welcome";
      showView(target);
    });
  });

  document.querySelectorAll("[data-auth-switch]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-auth-switch");
      if (target === "signup") {
        showView("security");
      } else if (target) {
        showView(target);
      }
    });
  });

  document.querySelectorAll(".auth-security-option").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var method = btn.getAttribute("data-security");
      if (!method) return;
      selectSecurity(method);
      showView("signup");
    });
  });

  function getReturnUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      var ret = params.get("return");
      if (!ret) return null;
      var qs = new URLSearchParams();
      ["id", "priority", "consensus", "board", "q"].forEach(function (key) {
        var value = params.get(key);
        if (value) qs.set(key, value);
      });
      var query = qs.toString();
      return query ? ret + "?" + query : ret;
    } catch (err) {
      return null;
    }
  }

  function completeAuth(redirectTo, account) {
    if (window.StarlingSession) {
      window.StarlingSession.signIn(
        account || { name: window.StarlingSession.DEFAULT_NAME }
      );
    }
    window.location.href = getReturnUrl() || redirectTo;
  }

  function completeSignUp() {
    var nameEl = document.getElementById("signup-name");
    var emailEl = document.getElementById("signup-email");
    completeAuth("teams.html", {
      name: nameEl ? nameEl.value : "",
      email: emailEl ? emailEl.value : "",
    });
  }

  function completeSignIn() {
    var emailEl = document.getElementById("signin-email");
    var email = emailEl ? emailEl.value : "";
    var localPart = String(email || "").split("@")[0];
    completeAuth("my-teams.html", {
      name: localPart,
      email: email,
    });
  }

  document.getElementById("auth-signup-form")?.addEventListener("submit", function (e) {
    e.preventDefault();
    completeSignUp();
  });

  document.getElementById("auth-signin-form")?.addEventListener("submit", function (e) {
    e.preventDefault();
    completeSignIn();
  });

  window.addEventListener("hashchange", initFromHash);
  initFromHash();
})();
