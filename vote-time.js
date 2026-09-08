(function () {
  var select = document.getElementById("vote-min-days");
  var form = document.getElementById("vote-time-form");

  function skipsVoteTime(consensusKey) {
    return consensusKey === "dictatorship" || consensusKey === "authoritarian";
  }

  try {
    var consensus = sessionStorage.getItem("starling-draft-consensus-system");
    if (!consensus) {
      window.location.replace("consensus-system.html");
    } else if (skipsVoteTime(consensus)) {
      window.location.replace("team-mission.html");
    }
  } catch (e) {
    /* ignore */
  }

  if (select) {
    var saved = null;
    try {
      saved = sessionStorage.getItem("starling-draft-vote-min-days");
    } catch (e) {
      /* ignore */
    }

    for (var day = 1; day <= 30; day += 1) {
      var option = document.createElement("option");
      option.value = String(day);
      option.textContent = day === 1 ? "1 day" : day + " days";
      if (saved === String(day)) {
        option.selected = true;
      }
      select.appendChild(option);
    }

    if (!saved) {
      select.value = "3";
    }
  }

  if (form && select) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var days = select.value;
      if (!days) return;

      try {
        sessionStorage.setItem("starling-draft-vote-min-days", days);
      } catch (e) {
        /* ignore */
      }

      window.location.href = "team-mission.html";
    });
  }
})();
