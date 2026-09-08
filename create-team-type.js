(function () {
  var form = document.getElementById("team-type-form");
  var fieldset = document.getElementById("team-type-options");
  var DRAFT_KEY = "starling-draft-team-category";

  function readDraft(key) {
    try {
      return sessionStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  try {
    if (!readDraft("starling-draft-team-name")) {
      window.location.replace("create-team.html");
    }
  } catch (e) {
    /* ignore */
  }

  if (!fieldset) return;

  var cards = fieldset.querySelectorAll(".team-type-card");

  function syncSelectedState() {
    cards.forEach(function (card) {
      var radio = card.querySelector(".team-type-radio");
      card.classList.toggle("is-selected", !!(radio && radio.checked));
    });
  }

  var saved = readDraft(DRAFT_KEY);
  if (saved) {
    var savedRadio = fieldset.querySelector(
      'input[name="teamCategory"][value="' + saved + '"]'
    );
    if (savedRadio) savedRadio.checked = true;
  }

  cards.forEach(function (card) {
    var radio = card.querySelector(".team-type-radio");
    if (!radio) return;

    card.addEventListener("click", function (event) {
      if (event.target === radio) return;
      radio.checked = true;
      syncSelectedState();
    });

    radio.addEventListener("change", syncSelectedState);
  });

  syncSelectedState();

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var selected = fieldset.querySelector('input[name="teamCategory"]:checked');
      if (!selected) return;

      try {
        sessionStorage.setItem(DRAFT_KEY, selected.value);
      } catch (e) {
        /* ignore */
      }

      window.location.href = "consensus-system.html";
    });
  }
})();
