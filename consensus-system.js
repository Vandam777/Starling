(function () {
  var form = document.getElementById("consensus-form");
  var fieldset = document.getElementById("consensus-options");
  var learnOpen = document.getElementById("learn-more-open");
  var learnClose = document.getElementById("learn-more-close");
  var dialog = document.getElementById("learn-more-dialog");

  if (!fieldset) return;

  var cards = fieldset.querySelectorAll(".consensus-card");

  function syncSelectedState() {
    cards.forEach(function (card) {
      var radio = card.querySelector(".consensus-radio");
      if (radio && radio.checked) {
        card.classList.add("is-selected");
      } else {
        card.classList.remove("is-selected");
      }
    });
  }

  cards.forEach(function (card) {
    var radio = card.querySelector(".consensus-radio");
    if (!radio) return;

    card.addEventListener("click", function (event) {
      if (event.target === radio) return;
      radio.checked = true;
      syncSelectedState();
    });

    radio.addEventListener("change", syncSelectedState);
  });

  syncSelectedState();

  if (learnOpen && dialog) {
    learnOpen.addEventListener("click", function () {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      }
    });
  }

  if (learnClose && dialog) {
    learnClose.addEventListener("click", function () {
      dialog.close();
    });

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      dialog.close();
    });
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var selected = fieldset.querySelector('input[name="consensusSystem"]:checked');
      if (!selected) return;

      try {
        sessionStorage.setItem("starling-draft-consensus-system", selected.value);
      } catch (e) {
        /* ignore */
      }

      window.location.href = "vote-time.html";
    });
  }

  try {
    var teamName = sessionStorage.getItem("starling-draft-team-name");
    if (!teamName) {
      window.location.replace("create-team.html");
    }
  } catch (e) {
    /* ignore */
  }
})();
