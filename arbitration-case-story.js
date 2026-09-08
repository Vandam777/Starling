(function () {
  function escapeHtml(text) {
    var div = document.createElement("div");
    div.textContent = text || "";
    return div.innerHTML;
  }

  function formatDate(iso) {
    try {
      var stamp = String(iso || "").slice(0, 10);
      var parts = stamp.split("-");
      if (parts.length === 3) {
        var local = new Date(
          Number(parts[0]),
          Number(parts[1]) - 1,
          Number(parts[2])
        );
        return local.toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        });
      }
      return new Date(iso).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return String(iso || "");
    }
  }

  function queryCaseId() {
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get("case") || params.get("id") || "";
    } catch (e) {
      return "";
    }
  }

  function showEmpty() {
    var empty = document.getElementById("acs-empty");
    var main = document.getElementById("acs-main");
    if (empty) empty.hidden = false;
    if (main) main.hidden = true;
    document.title = "Case not found — Starling";
  }

  function render(caseItem) {
    var empty = document.getElementById("acs-empty");
    var main = document.getElementById("acs-main");
    if (empty) empty.hidden = true;
    if (main) main.hidden = false;

    document.title = (caseItem.title || "Arbitration case") + " — Starling";

    var kicker = document.getElementById("acs-kicker");
    if (kicker) {
      var filer =
        (caseItem.parties && caseItem.parties.claimant) || "Claimant";
      kicker.textContent =
        "Arbitration filing · " +
        (caseItem.caseNumber || "Case") +
        " · Filed by " +
        filer;
    }

    var title = document.getElementById("acs-title");
    if (title) title.textContent = caseItem.title || "Case filing";

    var dek = document.getElementById("acs-dek");
    if (dek) {
      dek.textContent = caseItem.subtitle || "";
      dek.hidden = !caseItem.subtitle;
    }

    var meta = document.getElementById("acs-meta");
    if (meta) {
      meta.innerHTML =
        '<a class="acs-meta-tag" href="arbitration-stories.html">Arbitration</a>' +
        "<span>" +
        escapeHtml(caseItem.panelName || "Arbitration panel") +
        "</span>" +
        (caseItem.publishedAt
          ? "<time datetime=\"" +
            escapeHtml(caseItem.publishedAt) +
            '">' +
            escapeHtml(formatDate(caseItem.publishedAt)) +
            "</time>"
          : "");
    }

    var hero = document.getElementById("acs-hero");
    if (hero) hero.hidden = true;

    var facts = document.getElementById("acs-facts");
    if (facts) {
      var rows = [
        { label: "Case number", value: caseItem.caseNumber },
        { label: "Panel", value: caseItem.panelName },
        { label: "Case type", value: caseItem.caseType || caseItem.expertise },
        {
          label: "In dispute",
          value:
            caseItem.amountKas != null
              ? "K " +
                Number(caseItem.amountKas).toLocaleString("en-US", {
                  maximumFractionDigits: 0,
                })
              : "",
        },
        { label: "Status", value: caseItem.status },
        {
          label: "Claimant",
          value: caseItem.parties && caseItem.parties.claimant,
        },
        {
          label: "Respondent",
          value: caseItem.parties && caseItem.parties.respondent,
        },
        {
          label: "Published",
          value: caseItem.publishedAt ? formatDate(caseItem.publishedAt) : "",
        },
      ].filter(function (row) {
        return !!row.value;
      });

      facts.innerHTML = rows
        .map(function (row) {
          return (
            "<li><span class=\"acs-fact-label\">" +
            escapeHtml(row.label) +
            '</span><span class="acs-fact-value">' +
            escapeHtml(row.value) +
            "</span></li>"
          );
        })
        .join("");
    }

    var summary = document.getElementById("acs-summary");
    if (summary) summary.textContent = caseItem.summary || "";

    var issues = document.getElementById("acs-issues");
    if (issues) {
      var list = Array.isArray(caseItem.issues) ? caseItem.issues : [];
      issues.innerHTML = list
        .map(function (item) {
          return "<li>" + escapeHtml(item) + "</li>";
        })
        .join("");
    }

    var docs = document.getElementById("acs-docs");
    if (docs) {
      var documents = Array.isArray(caseItem.documents) ? caseItem.documents : [];
      docs.innerHTML = documents
        .map(function (doc, index) {
          var kind = String(doc.kind || "FILE").toUpperCase();
          return (
            '<li class="acs-doc">' +
            '<span class="acs-doc-icon" aria-hidden="true">' +
            escapeHtml(kind) +
            "</span>" +
            '<div class="acs-doc-body">' +
            '<p class="acs-doc-name">' +
            escapeHtml(doc.name || "Document") +
            "</p>" +
            '<p class="acs-doc-meta">' +
            escapeHtml(doc.group || "Case file") +
            " · " +
            escapeHtml(kind) +
            "</p></div>" +
            '<button type="button" class="acs-doc-action" data-doc-index="' +
            index +
            '">View</button>' +
            "</li>"
          );
        })
        .join("");

      docs.querySelectorAll(".acs-doc-action").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var idx = parseInt(btn.getAttribute("data-doc-index") || "0", 10) || 0;
          var doc = documents[idx];
          if (!doc) return;
          window.alert(
            (doc.name || "Document") +
              "\n\nThis is a published case exhibit. In production, this opens the filed " +
              String(doc.kind || "file") +
              "."
          );
        });
      });
    }

    var ruling = document.getElementById("acs-ruling");
    if (ruling && caseItem.ruling) {
      ruling.innerHTML =
        '<p class="acs-ruling-outcome">' +
        escapeHtml(caseItem.ruling.outcome || "Ruling issued") +
        "</p>" +
        (caseItem.ruling.date
          ? '<p class="acs-ruling-date">Issued ' +
            escapeHtml(formatDate(caseItem.ruling.date)) +
            "</p>"
          : "") +
        '<p class="acs-ruling-text">' +
        escapeHtml(caseItem.ruling.text || "") +
        "</p>";
    }
  }

  var api = window.StarlingArbitrationCases;
  if (!api || !api.getCaseById) {
    showEmpty();
    return;
  }

  var caseId = queryCaseId();
  var caseItem = caseId ? api.getCaseById(caseId) : null;
  if (!caseItem && !caseId) {
    var published = api.getPublishedCases ? api.getPublishedCases() : [];
    caseItem = published[0] || null;
  }

  if (!caseItem) {
    showEmpty();
    return;
  }

  render(caseItem);
})();
