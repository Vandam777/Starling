(function () {
  var STORAGE_KEY = "starling-arbitrator-agreed";
  var PROFILE_KEY = "starling-arbitrator-profile";

  if (sessionStorage.getItem(STORAGE_KEY) !== "1") {
    location.replace("arbitrator.html#get-started");
    return;
  }

  var form = document.getElementById("arbitratorProfileForm");
  var note = document.getElementById("profileNote");

  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(form);
    var expertise = fd.getAll("expertise").filter(function (value) {
      return typeof value === "string" && value.trim();
    });
    var profile = {
      displayName: String(fd.get("displayName") || "").trim(),
      expertise: expertise,
      summary: String(fd.get("summary") || "").trim(),
      responseTime: fd.get("responseTime"),
      casePayment: !!fd.get("casePayment"),
      caseGovernance: !!fd.get("caseGovernance"),
      caseMarketplace: !!fd.get("caseMarketplace"),
      publishedAt: new Date().toISOString(),
    };

    if (!profile.displayName || !profile.expertise.length || !profile.summary || !profile.responseTime) {
      if (note) {
        note.textContent = !profile.expertise.length
          ? "Select at least one area of expertise."
          : "";
        note.style.color = !profile.expertise.length ? "#b45309" : "";
      }
      return;
    }

    if (note) {
      note.style.color = "";
    }

    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
      sessionStorage.setItem("starling-arbitrator-just-published", "1");
    } catch (err) {
      /* ignore storage errors in demo */
    }

    window.location.href = "join-arbitration.html";
  });
})();
