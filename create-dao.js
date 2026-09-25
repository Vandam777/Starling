(function () {
  var input = document.getElementById("dao-name");
  var clearBtn = document.getElementById("dao-name-clear");
  var form = document.getElementById("create-dao-form");

  if (!input || !clearBtn) return;

  function requireSignIn() {
    if (window.StarlingSession && window.StarlingSession.getUser()) return true;
    window.location.replace("auth.html#signin");
    return false;
  }

  function updateClearVisibility() {
    if (input.value.trim().length > 0) {
      clearBtn.classList.remove("is-hidden");
    } else {
      clearBtn.classList.add("is-hidden");
    }
  }

  if (!requireSignIn()) return;

  input.addEventListener("input", updateClearVisibility);

  clearBtn.addEventListener("click", function () {
    input.value = "";
    updateClearVisibility();
    input.focus();
  });

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = input.value.trim();
      if (!name) {
        input.focus();
        return;
      }
      if (!window.StarlingDaos || !window.StarlingDaos.createDao) return;
      var created = window.StarlingDaos.createDao(name);
      if (!created) return;
      window.location.href = "my-teams.html#daos";
    });
  }

  updateClearVisibility();
  input.focus();
})();
