(function () {
  function prefixHref(base, href) {
    if (!href) return href;
    if (/^(https?:|mailto:|tel:|#)/i.test(href)) return href;
    if (href.charAt(0) === "/") return href;
    return (base || "") + href;
  }

  function resolveBase() {
    var path = (location.pathname || "").replace(/\\/g, "/");
    if (path.indexOf("/jewelry-shop/") !== -1) return "../";
    return "";
  }

  function isDarkSurface(el) {
    if (!el) return false;
    var bg = window.getComputedStyle(el).backgroundColor;
    var m = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
    if (!m) return false;
    var alpha = m[4] === undefined ? 1 : parseFloat(m[4]);
    if (alpha < 0.5) return false;
    var r = parseInt(m[1], 10);
    var g = parseInt(m[2], 10);
    var b = parseInt(m[3], 10);
    var luma = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    return luma < 0.45;
  }

  function toneLandingHome(home) {
    var bar = home.closest ? home.closest(".top-bar") : null;
    if (isDarkSurface(bar)) {
      home.classList.add("top-bar-home--on-dark");
    } else {
      home.classList.remove("top-bar-home--on-dark");
    }
  }

  function mountLandingHome() {
    if (
      document.querySelector(".top-bar-home") ||
      document.querySelector(".cd-utility-brand") ||
      document.querySelector(".landing-brand") ||
      document.querySelector(".site-bird-logo") ||
      document.querySelector(".auth-logo")
    ) {
      return;
    }

    var base = resolveBase();
    var home = document.createElement("a");
    home.className = "top-bar-home";
    home.href = prefixHref(base, "landing.html");
    home.setAttribute("aria-label", "Starling home");
    home.title = "Starling home";

    var img = document.createElement("img");
    img.src = prefixHref(base, "assets/starling-profile-128.png");
    img.alt = "";
    img.width = 28;
    img.height = 28;
    img.decoding = "async";
    home.appendChild(img);

    function insertHome(parent) {
      parent.insertBefore(home, parent.firstChild);
    }

    var tabs = document.querySelector(".top-bar-tabs");
    if (tabs) {
      insertHome(tabs);
      toneLandingHome(home);
      return;
    }

    var inner = document.querySelector(".top-bar-inner");
    if (inner) {
      insertHome(inner);
      toneLandingHome(home);
      return;
    }

    var toolbarStart = document.querySelector(".wb-toolbar-start");
    if (toolbarStart) {
      insertHome(toolbarStart);
      return;
    }

    var main = document.querySelector("main");
    if (main) {
      home.classList.add("top-bar-home--inline");
      insertHome(main);
      return;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountLandingHome);
  } else {
    mountLandingHome();
  }
})();
