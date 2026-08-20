(function () {
  var form = document.getElementById("submit-consensus-form");
  var nameInput = document.getElementById("custom-consensus-name");
  var descInput = document.getElementById("custom-consensus-desc");

  try {
    if (!sessionStorage.getItem("starling-draft-team-name")) {
      window.location.replace("create-team.html");
      return;
    }
  } catch (e) {
    /* ignore */
  }

  try {
    var savedName = sessionStorage.getItem("starling-draft-consensus-label");
    var savedDesc = sessionStorage.getItem("starling-draft-consensus-description");
    if (nameInput && savedName) nameInput.value = savedName;
    if (descInput && savedDesc) descInput.value = savedDesc;
  } catch (e) {
    /* ignore */
  }

  if (!form || !nameInput) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = nameInput.value.trim();
    if (!name) {
      nameInput.focus();
      return;
    }
    var description = descInput ? descInput.value.trim() : "";

    try {
      sessionStorage.setItem("starling-draft-consensus-system", "custom");
      sessionStorage.setItem("starling-draft-consensus-label", name);
      if (description) {
        sessionStorage.setItem("starling-draft-consensus-description", description);
      } else {
        sessionStorage.removeItem("starling-draft-consensus-description");
      }
    } catch (e) {
      /* ignore */
    }

    window.location.href = "vote-time.html";
  });
})();
