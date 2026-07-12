(function () {
  var STORAGE_KEY = "starling-arbitrator-agreed";
  var standards = document.getElementById("agreeStandards");
  var requirements = document.getElementById("agreeRequirements");
  var proceedBtn = document.getElementById("arbitratorProceedBtn");
  var form = document.getElementById("arbitratorAgreeForm");

  if (!standards || !requirements || !proceedBtn) return;

  function updateProceed() {
    var agreed = standards.checked && requirements.checked;
    proceedBtn.classList.toggle("is-disabled", !agreed);
    proceedBtn.setAttribute("aria-disabled", agreed ? "false" : "true");

    if (agreed) {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }

  standards.addEventListener("change", updateProceed);
  requirements.addEventListener("change", updateProceed);

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
    });
  }

  proceedBtn.addEventListener("click", function (e) {
    if (!standards.checked || !requirements.checked) {
      e.preventDefault();
    }
  });

  updateProceed();
})();
