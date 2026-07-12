(function () {
  var input = document.getElementById("team-name");
  var clearBtn = document.getElementById("team-name-clear");
  var form = document.getElementById("create-team-form");

  if (!input || !clearBtn) return;

  function updateClearVisibility() {
    if (input.value.trim().length > 0) {
      clearBtn.classList.remove("is-hidden");
    } else {
      clearBtn.classList.add("is-hidden");
    }
  }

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
      try {
        sessionStorage.setItem("starling-draft-team-name", name);
      } catch (e) {
        /* ignore */
      }
      window.location.href = "consensus-system.html";
    });
  }

  updateClearVisibility();
  input.focus();
})();
