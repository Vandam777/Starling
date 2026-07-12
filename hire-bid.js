(function () {
  var focusedJobId = null;
  var displayJobs = [];
  var jobsById = {};
  var offerSortByJob = {};
  var els = {};
  var COLUMNS_HEIGHT_KEY = "starling-hire-bid-columns-height";
  var COLUMNS_HEIGHT_MIN = 176;
  var COLUMNS_HEIGHT_VIEWPORT_PAD = 128;

  function $(id) {
    return document.getElementById(id);
  }

  function hireApi() {
    return window.StarlingHire || {};
  }

  function escapeHtml(str) {
    var api = hireApi();
    if (api.escapeHtml) return api.escapeHtml(str);
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function categoryLabel(id) {
    var api = hireApi();
    if (api.categoryLabel) return api.categoryLabel(id);
    return id;
  }

  function loadJobs() {
    var api = hireApi();
    if (api.loadJobs) return api.loadJobs();
    return [];
  }

  function saveJobs(jobs) {
    var api = hireApi();
    if (api.saveJobs) api.saveJobs(jobs);
  }

  function getOffers(jobRecord) {
    if (jobRecord.offers && jobRecord.offers.length) return jobRecord.offers;
    if (jobRecord.bids && jobRecord.bids.length) {
      return jobRecord.bids.map(function (bid) {
        return {
          id: bid.id,
          proId: bid.proId || "",
          businessId: bid.businessId || "",
          offererName: bid.proName || bid.offererName || "Professional",
          amount: bid.amount,
          days: bid.days,
          message: bid.message || "",
          status: bid.status === "declined" ? "rejected" : bid.status || "pending",
          submittedAt: bid.submittedAt || jobRecord.postedAt,
          negotiation: bid.negotiation || [],
          negotiationStatus: bid.negotiationStatus || "none",
          productDetails: bid.productDetails || null,
          explicitlyRejected: !!bid.explicitlyRejected,
        };
      });
    }
    return [];
  }

  function setOffers(jobRecord, offers) {
    jobRecord.offers = offers;
    jobRecord.bids = offers.map(function (offer) {
      return {
        id: offer.id,
        proId: offer.proId || "",
        businessId: offer.businessId || "",
        proName: offer.offererName,
        amount: offer.amount,
        days: offer.days,
        message: offer.message,
        status: offer.status === "rejected" ? "declined" : offer.status,
        submittedAt: offer.submittedAt,
        negotiation: offer.negotiation || [],
        negotiationStatus: offer.negotiationStatus || "none",
        productDetails: offer.productDetails || null,
        explicitlyRejected: !!offer.explicitlyRejected,
      };
    });
  }

  function getOfferDetails(offer, job) {
    if (offer.productDetails && offer.productDetails.links && offer.productDetails.links.length) {
      return offer.productDetails;
    }
    var api = hireApi();
    if (api.buildOfferDetails) return api.buildOfferDetails(offer, job);
    return null;
  }

  function offerDetailsDropdownHtml(offer, job) {
    var details = getOfferDetails(offer, job);
    if (!details) return "";

    var isBusiness = !!(offer.businessId || resolveBusinessForOffer(offer));
    var toggleLabel = isBusiness ? "Product details" : "Service details";

    var highlightsHtml = "";
    if (details.highlights && details.highlights.length) {
      highlightsHtml =
        '<ul class="hire-bid-offer-details-highlights">' +
        details.highlights
          .map(function (item) {
            return "<li>" + escapeHtml(item) + "</li>";
          })
          .join("") +
        "</ul>";
    }

    var linksHtml = "";
    if (details.links && details.links.length) {
      linksHtml =
        '<div class="hire-bid-offer-details-links">' +
        '<p class="hire-bid-offer-details-links-label">More information</p>' +
        '<ul class="hire-bid-offer-details-link-list">' +
        details.links
          .map(function (link) {
            var external = link.external !== false;
            return (
              "<li>" +
              '<a class="hire-bid-offer-details-link" href="' +
              escapeHtml(link.url) +
              '"' +
              (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
              ">" +
              escapeHtml(link.label) +
              (external
                ? ' <svg class="hire-bid-offer-details-ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>'
                : "") +
              "</a></li>"
            );
          })
          .join("") +
        "</ul></div>";
    }

    return (
      '<div class="hire-bid-offer-details">' +
      '<button type="button" class="hire-bid-offer-details-toggle" aria-expanded="false">' +
      "<span>" +
      escapeHtml(toggleLabel) +
      "</span>" +
      '<span class="hire-bid-counter-history-chevron" aria-hidden="true">▼</span>' +
      "</button>" +
      '<div class="hire-bid-offer-details-panel" hidden>' +
      (details.title
        ? '<p class="hire-bid-offer-details-title">' + escapeHtml(details.title) + "</p>"
        : "") +
      (details.description
        ? '<p class="hire-bid-offer-details-desc">' + escapeHtml(details.description) + "</p>"
        : "") +
      highlightsHtml +
      linksHtml +
      "</div></div>"
    );
  }

  function enrichOffersWithDetails(jobRecord) {
    var api = hireApi();
    if (!api.buildOfferDetails) return jobRecord;

    var original = getOffers(jobRecord);
    var changed = false;
    var offers = original.map(function (offer) {
      if (offer.productDetails && offer.productDetails.links && offer.productDetails.links.length) {
        return offer;
      }
      var details = api.buildOfferDetails(offer, jobRecord);
      if (!details) return offer;
      changed = true;
      return Object.assign({}, offer, { productDetails: details });
    });

    if (!changed) return jobRecord;
    var updated = Object.assign({}, jobRecord);
    setOffers(updated, offers);
    return updated;
  }

  function getNegotiation(offer) {
    return offer.negotiation || [];
  }

  function getCurrentTerms(offer) {
    var history = getNegotiation(offer);
    if (history.length) {
      var latest = history[history.length - 1];
      return {
        amount: latest.amount,
        days: latest.days,
        message: latest.message || "",
        from: latest.from,
      };
    }
    return {
      amount: offer.amount,
      days: offer.days,
      message: offer.message || "",
      from: "offerer",
    };
  }

  function posterName() {
    if (window.StarlingSession && window.StarlingSession.getUser) {
      var user = window.StarlingSession.getUser();
      if (user && user.name) return user.name;
    }
    return "Your team";
  }

  function offererLabel(offer) {
    var pro = resolveProForOffer(offer);
    if (pro) return pro.name;
    var business = resolveBusinessForOffer(offer);
    if (business) return business.name;
    return offer.offererName || "Offerer";
  }

  function fromLabel(from, offer) {
    if (from === "poster") return posterName();
    return offererLabel(offer);
  }

  function negotiationHistoryHtml(offer, compact) {
    var history = getNegotiation(offer);
    if (!history.length) return "";

    var initialTerms = {
      amount: offer.amount,
      days: offer.days,
      message: offer.message || "",
      from: "offerer",
      createdAt: offer.submittedAt,
      isInitial: true,
    };
    var allEntries = [initialTerms].concat(history);

    return allEntries
      .map(function (entry, idx) {
        var isInitial = entry.isInitial;
        var from = entry.from;
        var fromClass =
          from === "poster" ? "hire-bid-counter-history-from--poster" : "hire-bid-counter-history-from--offerer";
        var pendingBadge = "";
        if (
          !isInitial &&
          idx === allEntries.length - 1 &&
          offer.negotiationStatus &&
          offer.negotiationStatus !== "none" &&
          offer.status === "pending"
        ) {
          pendingBadge = '<span class="hire-bid-offer-negotiation-pending">Awaiting response</span>';
        }
        var prefix = compact ? "hire-bid-offer-negotiation" : "hire-bid-counter-history";
        return (
          '<li class="' +
          prefix +
          "-item" +
          (compact ? "" : " hire-bid-counter-history-item") +
          '">' +
          '<div class="' +
          prefix +
          '-item-head hire-bid-counter-history-item-head">' +
          '<span class="hire-bid-counter-history-from ' +
          fromClass +
          '">' +
          escapeHtml(isInitial ? "Original offer · " + fromLabel(from, offer) : fromLabel(from, offer)) +
          "</span>" +
          pendingBadge +
          '<span class="hire-bid-counter-history-time">' +
          escapeHtml(formatTime(entry.createdAt)) +
          "</span></div>" +
          '<p class="hire-bid-counter-history-price">$' +
          entry.amount +
          " · " +
          entry.days +
          " day" +
          (entry.days === 1 ? "" : "s") +
          "</p>" +
          (entry.message
            ? '<p class="hire-bid-counter-history-msg">' + escapeHtml(entry.message) + "</p>"
            : "") +
          "</li>"
        );
      })
      .join("");
  }

  function offerNegotiationDropdownHtml(offer) {
    var history = getNegotiation(offer);
    if (!history.length) return "";

    var count = history.length + 1;
    var statusHint = "";
    if (offer.negotiationStatus === "awaiting-offerer") {
      statusHint = " · waiting on " + offererLabel(offer);
    } else if (offer.negotiationStatus === "awaiting-poster") {
      statusHint = " · your turn";
    }

    return (
      '<div class="hire-bid-offer-negotiation">' +
      '<button type="button" class="hire-bid-offer-negotiation-toggle" aria-expanded="false">' +
      "<span>Counter offers &amp; messages" +
      statusHint +
      '<span class="hire-bid-offer-negotiation-badge">' +
      count +
      "</span></span>" +
      '<span class="hire-bid-counter-history-chevron" aria-hidden="true">▼</span>' +
      "</button>" +
      '<ul class="hire-bid-offer-negotiation-list" hidden>' +
      negotiationHistoryHtml(offer, true) +
      "</ul></div>"
    );
  }

  var counterDialogContext = null;

  function findOfferInJob(job, offerId) {
    var offers = getOffers(job);
    for (var i = 0; i < offers.length; i++) {
      if (offers[i].id === offerId) return offers[i];
    }
    return null;
  }

  function openCounterDialog(jobId, offerId) {
    var job = jobsById[jobId];
    var offer = job && findOfferInJob(job, offerId);
    var dialog = $("hireBidCounterDialog");
    var body = $("hireBidCounterBody");
    if (!job || !offer || !dialog || !body) return;

    counterDialogContext = { jobId: jobId, offerId: offerId };
    body.innerHTML = counterDialogHtml(job, offer);
    dialog.showModal();
  }

  function counterDialogHtml(job, offer) {
    var terms = getCurrentTerms(offer);
    var history = getNegotiation(offer);
    var offerer = offererLabel(offer);
    var canCounter =
      offer.status === "pending" &&
      (!offer.negotiationStatus ||
        offer.negotiationStatus === "none" ||
        offer.negotiationStatus === "awaiting-poster");
    var waitingOnOfferer = offer.negotiationStatus === "awaiting-offerer";
    var needsPosterResponse = offer.negotiationStatus === "awaiting-poster" && offer.status === "pending";

    var historyBlock = "";
    if (history.length) {
      historyBlock =
        '<div class="hire-bid-counter-history">' +
        '<button type="button" class="hire-bid-counter-history-toggle" aria-expanded="true">' +
        "<span>Negotiation history (" +
        (history.length + 1) +
        ")</span>" +
        '<span class="hire-bid-counter-history-chevron" aria-hidden="true">▼</span>' +
        "</button>" +
        '<ul class="hire-bid-counter-history-list">' +
        negotiationHistoryHtml(offer, false) +
        "</ul></div>";
    }

    var waitingBlock = waitingOnOfferer
      ? '<p class="hire-bid-counter-waiting">Your counter offer was sent to <strong>' +
        escapeHtml(offerer) +
        "</strong>. They can accept, reject, or send another counter offer.</p>"
      : "";

    var respondBlock = "";
    if (needsPosterResponse) {
      var latest = history[history.length - 1];
      respondBlock =
        '<div class="hire-bid-counter-respond">' +
        "<h3>Respond to counter offer</h3>" +
        "<p><strong>" +
        escapeHtml(offerer) +
        "</strong> countered at <strong>$" +
        latest.amount +
        "</strong> (" +
        latest.days +
        " day" +
        (latest.days === 1 ? "" : "s") +
        ").</p>" +
        '<div class="hire-bid-counter-respond-actions">' +
        '<button type="button" class="btn btn-primary hire-bid-counter-accept" data-offer-id="' +
        escapeHtml(offer.id) +
        '">Accept counter</button>' +
        '<button type="button" class="btn btn-ghost hire-bid-counter-reject" data-offer-id="' +
        escapeHtml(offer.id) +
        '">Reject</button>' +
        '<button type="button" class="btn btn-ghost hire-bid-counter-switch-form">Send counter</button>' +
        "</div></div>";
    }

    var formBlock = "";
    if (canCounter && offer.status === "pending") {
      formBlock =
        '<form class="hire-bid-counter-form" id="hireBidCounterForm">' +
        "<h3>" +
        (history.length ? "Send a counter offer" : "Make a counter offer") +
        "</h3>" +
        '<div class="hire-bid-counter-fields">' +
        '<div class="hire-bid-counter-field">' +
        '<label for="hireBidCounterAmount">Your price ($)</label>' +
        '<input type="number" id="hireBidCounterAmount" class="field" min="1" step="1" value="' +
        terms.amount +
        '" required />' +
        "</div>" +
        '<div class="hire-bid-counter-field">' +
        '<label for="hireBidCounterDays">Timeline (days)</label>' +
        '<input type="number" id="hireBidCounterDays" class="field" min="1" step="1" value="' +
        terms.days +
        '" required />' +
        "</div></div>" +
        '<label class="hire-bid-counter-msg-label" for="hireBidCounterMessage">Message to ' +
        escapeHtml(offerer) +
        "</label>" +
        '<textarea id="hireBidCounterMessage" class="field hire-bid-counter-msg" rows="3" placeholder="Explain your counter offer or ask a question…"></textarea>' +
        '<div class="hire-bid-counter-actions">' +
        '<button type="submit" class="btn btn-primary">Send counter offer</button>' +
        "</div>" +
        '<p class="hire-bid-counter-error" id="hireBidCounterError" hidden></p>' +
        '<p class="hire-bid-counter-note" id="hireBidCounterNote" role="status" aria-live="polite"></p>' +
        "</form>";
    }

    var offererDemoBlock = "";
    if (waitingOnOfferer && offer.status === "pending") {
      offererDemoBlock =
        '<div class="hire-bid-counter-respond">' +
        "<h3>Offerer response (preview)</h3>" +
        "<p>In production, <strong>" +
        escapeHtml(offerer) +
        "</strong> would see your counter and respond here.</p>" +
        '<div class="hire-bid-counter-respond-actions">' +
        '<button type="button" class="btn btn-primary hire-bid-offerer-accept" data-offer-id="' +
        escapeHtml(offer.id) +
        '">Accept (as offerer)</button>' +
        '<button type="button" class="btn btn-ghost hire-bid-offerer-reject" data-offer-id="' +
        escapeHtml(offer.id) +
        '">Reject (as offerer)</button>' +
        '<button type="button" class="btn btn-ghost hire-bid-offerer-counter" data-offer-id="' +
        escapeHtml(offer.id) +
        '">Counter back (as offerer)</button>' +
        "</div></div>" +
        '<form class="hire-bid-counter-form hire-bid-offerer-counter-form" id="hireBidOffererCounterForm" hidden>' +
        "<h3>Offerer counter offer (preview)</h3>" +
        '<div class="hire-bid-counter-fields">' +
        '<div class="hire-bid-counter-field">' +
        '<label for="hireBidOffererCounterAmount">Price ($)</label>' +
        '<input type="number" id="hireBidOffererCounterAmount" class="field" min="1" step="1" value="' +
        (terms.amount + 5) +
        '" required />' +
        "</div>" +
        '<div class="hire-bid-counter-field">' +
        '<label for="hireBidOffererCounterDays">Timeline (days)</label>' +
        '<input type="number" id="hireBidOffererCounterDays" class="field" min="1" step="1" value="' +
        terms.days +
        '" required />' +
        "</div></div>" +
        '<label class="hire-bid-counter-msg-label" for="hireBidOffererCounterMessage">Message</label>' +
        '<textarea id="hireBidOffererCounterMessage" class="field hire-bid-counter-msg" rows="3" placeholder="Offerer response…"></textarea>' +
        '<div class="hire-bid-counter-actions">' +
        '<button type="submit" class="btn btn-primary">Send as offerer</button>' +
        '<button type="button" class="btn btn-ghost hire-bid-offerer-counter-cancel">Cancel</button>' +
        "</div></form>";
    }

    return (
      '<div class="hire-bid-counter-head">' +
      '<h2 id="hireBidCounterTitle">Counter offer</h2>' +
      "<p>Negotiate with <strong>" +
      escapeHtml(offerer) +
      "</strong> on <em>" +
      escapeHtml(job.title) +
      "</em></p></div>" +
      '<div class="hire-bid-counter-current">' +
      '<p class="hire-bid-counter-current-label">Current terms</p>' +
      '<p class="hire-bid-counter-current-price">$' +
      terms.amount +
      " · " +
      terms.days +
      " day" +
      (terms.days === 1 ? "" : "s") +
      "</p>" +
      '<p class="hire-bid-counter-current-meta">From ' +
      escapeHtml(fromLabel(terms.from, offer)) +
      (history.length ? " · " + history.length + " counter" + (history.length === 1 ? "" : "s") : "") +
      "</p>" +
      (terms.message
        ? '<p class="hire-bid-counter-current-msg">' + escapeHtml(terms.message) + "</p>"
        : "") +
      "</div>" +
      historyBlock +
      waitingBlock +
      respondBlock +
      formBlock +
      offererDemoBlock
    );
  }

  function addCounterOffer(jobId, offerId, from, amount, days, message) {
    var job = jobsById[jobId];
    if (!job) return false;

    var offers = getOffers(job).slice();
    var found = false;

    offers.forEach(function (offer) {
      if (offer.id !== offerId) return;
      found = true;
      if (offer.status !== "pending") return;

      var entry = {
        id: "neg-" + Date.now(),
        from: from,
        amount: amount,
        days: days,
        message: message || "",
        createdAt: new Date().toISOString(),
      };

      offer.negotiation = getNegotiation(offer).concat(entry);
      offer.negotiationStatus = from === "poster" ? "awaiting-offerer" : "awaiting-poster";
    });

    if (!found) return false;

    var updated = Object.assign({}, job);
    setOffers(updated, offers);
    persistJob(updated);
    renderColumn(jobId);
    return true;
  }

  function acceptCounterTerms(jobId, offerId) {
    updateOfferStatus(jobId, offerId, "accepted");
  }

  function refreshCounterDialog() {
    if (!counterDialogContext) return;
    var job = jobsById[counterDialogContext.jobId];
    var offer = job && findOfferInJob(job, counterDialogContext.offerId);
    var body = $("hireBidCounterBody");
    if (!job || !offer || !body) return;
    body.innerHTML = counterDialogHtml(job, offer);
  }

  function proCompletedDeals(pro) {
    var api = hireApi();
    if (api.proCompletedDeals) return api.proCompletedDeals(pro);
    if (!pro) return 0;
    return Math.max(0, Math.round((pro.reviews || 0) * 0.72));
  }

  function favoriteCmpForOffers(a, b) {
    var proA = resolveProForOffer(a);
    var proB = resolveProForOffer(b);
    if (window.StarlingHireFavorites && proA && proB) {
      return window.StarlingHireFavorites.compareFavorites(proA, proB, function (pro) {
        return pro.id;
      });
    }
    return 0;
  }

  function sortOffers(offers, sortKey) {
    var sorted = offers.slice();
    sorted.sort(function (a, b) {
      var fav = favoriteCmpForOffers(a, b);
      if (fav) return fav;

      var proA = resolveProForOffer(a);
      var proB = resolveProForOffer(b);

      switch (sortKey) {
        case "price-low":
          return (a.amount || 0) - (b.amount || 0) || a.days - b.days;
        case "price-high":
          return (b.amount || 0) - (a.amount || 0) || a.days - b.days;
        case "rating":
          return (
            (proB ? proB.rating : 0) - (proA ? proA.rating : 0) ||
            (proB ? proB.reviews : 0) - (proA ? proA.reviews : 0)
          );
        case "deals":
          return proCompletedDeals(proB) - proCompletedDeals(proA);
        case "newest":
          return new Date(b.submittedAt) - new Date(a.submittedAt);
        default:
          return (
            (proB ? proB.rating * proB.reviews : 0) - (proA ? proA.rating * proA.reviews : 0) ||
            new Date(b.submittedAt) - new Date(a.submittedAt)
          );
      }
    });
    return sorted;
  }

  function resolveProForOffer(offer) {
    var api = hireApi();
    if (offer.proId && api.getPro) {
      var byId = api.getPro(offer.proId);
      if (byId) return byId;
    }
    if (api.getProByName) return api.getProByName(offer.offererName);
    return null;
  }

  function resolveBusinessForOffer(offer) {
    var api = hireApi();
    if (offer.businessId && api.getBusinessById) {
      return api.getBusinessById(offer.businessId);
    }
    return null;
  }

  function businessProfileUrl(businessId) {
    var api = hireApi();
    if (api.businessProfileUrl && businessId) return api.businessProfileUrl(businessId);
    return "hire-business.html?biz=" + encodeURIComponent(businessId);
  }

  function supplierTypeLabel(type) {
    var api = hireApi();
    if (api.supplierTypeLabel) return api.supplierTypeLabel(type);
    return type || "";
  }

  function profileUrlForPro(proId) {
    var api = hireApi();
    if (api.profileUrl && proId) return api.profileUrl(proId);
    return "hire-profile.html?pro=" + encodeURIComponent(proId);
  }

  function messageUrlForPro(proId) {
    var api = hireApi();
    if (api.messageUrl && proId) return api.messageUrl(proId);
    return "hire-message.html?pro=" + encodeURIComponent(proId);
  }

  function favoriteButtonHtml(proId) {
    if (window.StarlingHireFavorites) {
      return window.StarlingHireFavorites.favoriteButtonHtml(proId, "hire-bid-offer-favorite");
    }
    return "";
  }

  function ratingHtml(pro, profileHref) {
    return (
      '<a class="hire-pro-rating hire-bid-offer-rating" href="' +
      escapeHtml(profileHref) +
      '" aria-label="' +
      escapeHtml(pro.rating.toFixed(1) + " out of 5, " + pro.reviews + " reviews") +
      '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>' +
      pro.rating.toFixed(1) +
      " · " +
      pro.reviews +
      " reviews</a>"
    );
  }

  function enrichOffersWithProIds(jobRecord) {
    var original = getOffers(jobRecord);
    var changed = false;
    var offers = original.map(function (offer) {
      if (offer.proId && resolveProForOffer(offer)) return offer;
      var pro = resolveProForOffer(offer);
      if (!pro) return offer;
      changed = true;
      return Object.assign({}, offer, {
        proId: pro.id,
        offererName: pro.name,
      });
    });
    if (!changed) return jobRecord;
    var updated = Object.assign({}, jobRecord);
    setOffers(updated, offers);
    return updated;
  }

  function findJob(id) {
    var jobs = loadJobs();
    for (var i = 0; i < jobs.length; i++) {
      if (jobs[i].id === id) return jobs[i];
    }
    return null;
  }

  function deleteJob(jobId) {
    var jobs = loadJobs().filter(function (job) {
      return job.id !== jobId;
    });
    saveJobs(jobs);
    removeJobFromBoard(jobId);

    if (focusedJobId === jobId) {
      var url = new URL(location.href);
      url.searchParams.delete("id");
      var nextUrl = url.pathname + url.search + url.hash;
      history.replaceState(null, "", nextUrl);
      focusedJobId = null;
    }
  }

  function persistJob(updated) {
    var jobs = loadJobs();
    var found = false;
    for (var i = 0; i < jobs.length; i++) {
      if (jobs[i].id === updated.id) {
        jobs[i] = updated;
        found = true;
        break;
      }
    }
    if (!found) jobs.unshift(updated);
    saveJobs(jobs);
    jobsById[updated.id] = updated;
    for (var j = 0; j < displayJobs.length; j++) {
      if (displayJobs[j].id === updated.id) {
        displayJobs[j] = updated;
        break;
      }
    }
    if (
      updated.teamId &&
      window.StarlingHire &&
      window.StarlingHire.syncBidOffersToTeamAnnouncements
    ) {
      window.StarlingHire.syncBidOffersToTeamAnnouncements(updated.teamId);
    }
  }

  function formatDate(value) {
    if (!value) return "Flexible";
    if (value === "asap") return "ASAP";
    try {
      return new Date(value).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch (e) {
      return value;
    }
  }

  function formatTime(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch (e) {
      return "";
    }
  }

  function countOffersByStatus(offers) {
    var accepted = 0;
    var pending = 0;
    for (var i = 0; i < offers.length; i++) {
      if (offers[i].status === "accepted") accepted++;
      else if (offers[i].status === "pending") pending++;
    }
    return { accepted: accepted, pending: pending };
  }

  function restoreRemainingOffers(jobRecord) {
    var offers = getOffers(jobRecord);
    var counts = countOffersByStatus(offers);
    if (!counts.accepted || counts.pending) return jobRecord;

    var changed = false;
    var restored = offers.map(function (offer) {
      if (offer.status !== "rejected" || offer.explicitlyRejected) return offer;
      changed = true;
      return Object.assign({}, offer, { status: "pending" });
    });

    if (!changed) return jobRecord;
    var updated = Object.assign({}, jobRecord);
    setOffers(updated, restored);
    return updated;
  }

  function acceptedStampHtml() {
    return (
      '<div class="hire-bid-accepted-stamp" role="status" aria-label="Accepted">' +
      '<div class="hire-bid-accepted-stamp-inner">' +
      '<svg class="hire-bid-accepted-stamp-svg" viewBox="0 0 220 88" aria-hidden="true">' +
      '<rect class="hire-bid-accepted-stamp-border hire-bid-accepted-stamp-border--outer" x="3" y="3" width="214" height="82" rx="5" ry="5" />' +
      '<rect class="hire-bid-accepted-stamp-border hire-bid-accepted-stamp-border--inner" x="11" y="11" width="198" height="66" rx="3" ry="3" />' +
      '<text class="hire-bid-accepted-stamp-text" x="110" y="56" text-anchor="middle">ACCEPTED</text>' +
      "</svg></div></div>"
    );
  }

  function comparePostedAt(a, b) {
    return new Date(b.postedAt || 0) - new Date(a.postedAt || 0);
  }

  function buildDisplayJobs(focusId) {
    var api = hireApi();
    var teamId = api.resolveTeamContext ? api.resolveTeamContext() : null;
    var allJobs = api.jobsForTeam ? api.jobsForTeam(teamId) : loadJobs().slice();
    allJobs.sort(comparePostedAt);

    if (!focusId) {
      return { jobs: allJobs, missing: false };
    }

    var focused = findJob(focusId);
    if (!focused) {
      return { jobs: allJobs, missing: true };
    }

    if (teamId && !focused.teamId && api.repairJobTeamContext) {
      focused = api.repairJobTeamContext(focused);
      allJobs = api.jobsForTeam ? api.jobsForTeam(teamId) : allJobs;
      allJobs.sort(comparePostedAt);
    }

    if (teamId && api.jobBelongsToTeam) {
      if (!api.jobBelongsToTeam(focused, teamId)) {
        return { jobs: allJobs, missing: true };
      }
    } else if (teamId) {
      if (!focused.teamId || focused.teamId !== teamId) {
        return { jobs: allJobs, missing: true };
      }
    } else if (focused.teamId || focused.hireBoardId) {
      return { jobs: allJobs, missing: true };
    }

    var includesFocused = false;
    for (var i = 0; i < allJobs.length; i++) {
      if (allJobs[i].id === focusId) {
        includesFocused = true;
        break;
      }
    }

    if (!includesFocused) {
      allJobs.push(focused);
      allJobs.sort(comparePostedAt);
    }

    return { jobs: allJobs, missing: false };
  }

  function locationSummaryText(job) {
    var showLocation = job.showLocationOnBid !== false;
    var searchArea = job.searchArea || {};
    var scopeText = searchArea.scopeLabel || "Not specified";
    if (searchArea.homeLabel) {
      scopeText = searchArea.homeLabel + " · " + scopeText;
    }
    if (!showLocation) {
      if (job.remote) return "Remote OK";
      return "Not shared publicly";
    }
    return job.remote ? "Remote OK · " + scopeText : scopeText;
  }

  function summaryHtml(job) {
    var bidType = job.bidType || "service";
    var typeLabel = bidType === "good" ? "Goods bid" : "Service bid";
    var budget = job.budget ? "$" + job.budget : "Flexible";

    return (
      '<aside class="hire-bid-summary" aria-label="Bid details for ' +
      escapeHtml(job.title) +
      '">' +
      '<button type="button" class="hire-bid-delete" data-job-id="' +
      escapeHtml(job.id) +
      '" aria-label="Delete bid ' +
      escapeHtml(job.title) +
      '">×</button>' +
      '<p class="hire-bid-summary-eyebrow">' +
      escapeHtml(typeLabel) +
      "</p>" +
      '<h2 class="hire-bid-summary-title">' +
      escapeHtml(job.title) +
      "</h2>" +
      '<dl class="hire-bid-summary-meta">' +
      (job.bidType === "good" && job.supplierTypes && job.supplierTypes.length
        ? '<div><dt>Supplier types</dt><dd>' +
          escapeHtml(
            job.supplierTypes
              .map(function (id) {
                var api = hireApi();
                return api.supplierTypeLabel ? api.supplierTypeLabel(id) : id;
              })
              .join(", ")
          ) +
          "</dd></div>"
        : job.targetProfessional
          ? '<div><dt>Looking for</dt><dd>' +
            escapeHtml(job.targetProfessional) +
            "</dd></div>"
          : "") +
      '<div><dt>Category</dt><dd>' +
      escapeHtml(categoryLabel(job.category)) +
      "</dd></div>" +
      '<div><dt>Budget</dt><dd>' +
      escapeHtml(budget) +
      "</dd></div>" +
      '<div><dt>Location</dt><dd>' +
      escapeHtml(locationSummaryText(job)) +
      "</dd></div>" +
      '<div><dt>Needed by</dt><dd>' +
      escapeHtml(formatDate(job.deadline)) +
      "</dd></div>" +
      '<div><dt>Posted</dt><dd>' +
      escapeHtml(formatDate(job.postedAt)) +
      "</dd></div>" +
      "</dl>" +
      (job.description
        ? '<p class="hire-bid-summary-desc">' + escapeHtml(job.description) + "</p>"
        : "") +
      "</aside>"
    );
  }

  function offerCardHtml(offer, job) {
    var status = offer.status || "pending";
    var cardClass = "hire-bid-offer-card";
    if (status === "accepted") cardClass += " is-accepted";
    if (status === "rejected") cardClass += " is-rejected";
    if (
      status === "pending" &&
      offer.negotiationStatus &&
      offer.negotiationStatus !== "none"
    ) {
      cardClass += " is-negotiating";
    }

    var currentTerms = getCurrentTerms(offer);
    var displayAmount = currentTerms.amount;
    var displayDays = currentTerms.days;

    var pro = resolveProForOffer(offer);
    var business = !pro ? resolveBusinessForOffer(offer) : null;
    var profileHref = pro
      ? profileUrlForPro(pro.id)
      : business
        ? businessProfileUrl(business.id)
        : "";
    var api = hireApi();
    var proBlock = "";

    if (pro) {
      proBlock =
        '<div class="hire-bid-offer-pro">' +
        '<a class="hire-bid-offer-avatar-link" href="' +
        escapeHtml(profileHref) +
        '">' +
        (api.proAvatarImgHtml
          ? api.proAvatarImgHtml(pro, "hire-bid-offer-avatar")
          : '<img class="hire-pro-avatar hire-bid-offer-avatar" src="' +
            escapeHtml(pro.avatar) +
            '" alt="" width="52" height="52" loading="lazy" decoding="async" referrerpolicy="no-referrer" />') +
        "</a>" +
        '<div class="hire-bid-offer-pro-meta">' +
        '<div class="hire-bid-offer-card-head">' +
        '<div class="hire-bid-offer-name-row">' +
        '<a class="hire-pro-name hire-pro-name-link hire-bid-offer-name" href="' +
        escapeHtml(profileHref) +
        '">' +
        escapeHtml(pro.name) +
        "</a>" +
        favoriteButtonHtml(pro.id) +
        "</div>" +
        '<p class="hire-bid-offer-price">$' +
        displayAmount +
        " · " +
        displayDays +
        " day" +
        (displayDays === 1 ? "" : "s") +
        "</p>" +
        "</div>" +
        '<p class="hire-pro-title hire-bid-offer-title">' +
        escapeHtml(pro.title) +
        "</p>" +
        ratingHtml(pro, profileHref) +
        "</div></div>";
    } else if (business) {
      var typeLabel = supplierTypeLabel(business.supplierType);
      proBlock =
        '<div class="hire-bid-offer-pro">' +
        '<a class="hire-bid-offer-avatar-link" href="' +
        escapeHtml(profileHref) +
        '">' +
        (api.businessAvatarImgHtml
          ? api.businessAvatarImgHtml(business, "hire-bid-offer-avatar")
          : '<img class="hire-pro-avatar hire-bid-offer-avatar" src="' +
            escapeHtml(business.avatar) +
            '" alt="' +
            escapeHtml(business.name) +
            '" width="52" height="52" loading="lazy" decoding="async" referrerpolicy="no-referrer" />') +
        "</a>" +
        '<div class="hire-bid-offer-pro-meta">' +
        '<div class="hire-bid-offer-card-head">' +
        '<div class="hire-bid-offer-name-row">' +
        '<a class="hire-pro-name hire-pro-name-link hire-bid-offer-name" href="' +
        escapeHtml(profileHref) +
        '">' +
        escapeHtml(business.name) +
        "</a>" +
        "</div>" +
        '<p class="hire-bid-offer-price">$' +
        displayAmount +
        " · " +
        displayDays +
        " day" +
        (displayDays === 1 ? "" : "s") +
        "</p>" +
        "</div>" +
        (typeLabel
          ? '<p class="hire-pro-title hire-bid-offer-title">' + escapeHtml(typeLabel) + "</p>"
          : "") +
        '<a class="hire-pro-rating hire-bid-offer-rating" href="' +
        escapeHtml(profileHref) +
        '" aria-label="' +
        escapeHtml(business.rating.toFixed(1) + " out of 5, " + business.reviews + " reviews") +
        '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>' +
        business.rating.toFixed(1) +
        " · " +
        business.reviews +
        " reviews</a>" +
        "</div></div>";
    } else {
      proBlock =
        '<div class="hire-bid-offer-pro">' +
        '<div class="hire-bid-offer-avatar hire-bid-offer-avatar hire-bid-offer-avatar--fallback" aria-hidden="true">' +
        escapeHtml((offer.offererName || "?").charAt(0).toUpperCase()) +
        "</div>" +
        '<div class="hire-bid-offer-pro-meta">' +
        '<div class="hire-bid-offer-card-head">' +
        '<p class="hire-pro-name hire-bid-offer-name">' +
        escapeHtml(offer.offererName) +
        "</p>" +
        '<p class="hire-bid-offer-price">$' +
        displayAmount +
        " · " +
        displayDays +
        " day" +
        (displayDays === 1 ? "" : "s") +
        "</p>" +
        "</div></div></div>";
    }

    var quickMsg = "";
    if (pro) {
      quickMsg =
        '<form class="hire-bid-quick-msg" data-pro-id="' +
        escapeHtml(pro.id) +
        '" hidden>' +
        '<label class="visually-hidden" for="hireBidQuickMsg-' +
        escapeHtml(offer.id) +
        '">Quick message to ' +
        escapeHtml(pro.name) +
        "</label>" +
        '<textarea id="hireBidQuickMsg-' +
        escapeHtml(offer.id) +
        '" class="field hire-bid-quick-msg-input" rows="2" placeholder="Ask a quick question or share details…"></textarea>' +
        '<div class="hire-bid-quick-msg-actions">' +
        '<button type="submit" class="btn btn-primary">Send</button>' +
        '<a class="hire-bid-quick-msg-full" href="' +
        escapeHtml(messageUrlForPro(pro.id)) +
        '">Open conversation</a>' +
        "</div>" +
        '<p class="hire-bid-quick-msg-note" role="status" aria-live="polite"></p>' +
        "</form>";
    }

    var actions = "";
    if (status === "rejected") {
      actions = '<span class="hire-bid-offer-status hire-bid-offer-status--rejected">Rejected</span>';
    } else if (status === "pending") {
      var negotiatingStatus = "";
      if (offer.negotiationStatus === "awaiting-offerer") {
        negotiatingStatus =
          '<span class="hire-bid-offer-status hire-bid-offer-status--negotiating">Awaiting ' +
          escapeHtml(offererLabel(offer)) +
          "</span>";
      } else if (offer.negotiationStatus === "awaiting-poster") {
        negotiatingStatus =
          '<span class="hire-bid-offer-status hire-bid-offer-status--negotiating">Counter received</span>';
      }
      actions =
        '<div class="hire-bid-offer-actions">' +
        (pro
          ? '<button type="button" class="btn btn-ghost hire-bid-msg-toggle" data-offer-id="' +
            escapeHtml(offer.id) +
            '" aria-expanded="false">Message</button>'
          : "") +
        '<button type="button" class="btn btn-ghost hire-bid-counter-offer" data-offer-id="' +
        escapeHtml(offer.id) +
        '">Counter</button>' +
        '<button type="button" class="btn btn-primary hire-bid-accept-offer" data-offer-id="' +
        escapeHtml(offer.id) +
        '">Accept</button>' +
        '<button type="button" class="btn btn-ghost hire-bid-reject-offer" data-offer-id="' +
        escapeHtml(offer.id) +
        '">Reject</button>' +
        "</div>" +
        negotiatingStatus;
    }

    var displayMessage = offer.message;
    if (getNegotiation(offer).length && currentTerms.message) {
      displayMessage = currentTerms.message;
    }

    return (
      '<li class="' +
      cardClass +
      '" data-offer-id="' +
      escapeHtml(offer.id) +
      '">' +
      (status === "accepted" ? acceptedStampHtml() : "") +
      proBlock +
      (displayMessage
        ? '<p class="hire-bid-offer-message">' + escapeHtml(displayMessage) + "</p>"
        : "") +
      offerNegotiationDropdownHtml(offer) +
      quickMsg +
      '<div class="hire-bid-offer-foot">' +
      '<p class="hire-bid-offer-time">Submitted ' +
      escapeHtml(formatTime(offer.submittedAt)) +
      "</p>" +
      actions +
      "</div>" +
      offerDetailsDropdownHtml(offer, job) +
      "</li>"
    );
  }

  function offersSectionHtml(job) {
    var offers = getOffers(job);
    var sortKey = offerSortByJob[job.id] || "recommended";
    var sortHidden = !offers.length;
    var counts = countOffersByStatus(offers);

    var offersListHtml = "";
    if (!offers.length) {
      offersListHtml =
        '<p class="hire-bid-offers-empty">No offers yet. Professionals and sellers will respond here.</p>';
    } else {
      offersListHtml =
        '<ul class="hire-bid-offers-list" aria-label="Offers on ' +
        escapeHtml(job.title) +
        '">' +
        sortOffers(offers, sortKey)
          .map(function (offer) {
            return offerCardHtml(offer, job);
          })
          .join("") +
        "</ul>";
    }

    var lede;
    if (counts.accepted && counts.pending) {
      lede =
        counts.accepted +
        " offer" +
        (counts.accepted === 1 ? "" : "s") +
        " accepted. You can still accept or reject others.";
    } else if (counts.accepted) {
      lede =
        counts.accepted +
        " offer" +
        (counts.accepted === 1 ? "" : "s") +
        " accepted on this bid.";
    } else {
      lede = "Professionals and sellers can respond with price and timeline. Use Counter to negotiate.";
    }

    return (
      '<section class="hire-bid-column-offers" aria-label="Offers for ' +
      escapeHtml(job.title) +
      '">' +
      '<header class="hire-bid-offers-head">' +
      '<div class="hire-bid-offers-head-row">' +
      "<div>" +
      "<h3>Offers</h3>" +
      '<p class="hire-bid-offers-lede">' +
      escapeHtml(lede) +
      "</p>" +
      "</div>" +
      '<div class="hire-bid-offers-sort-wrap"' +
      (sortHidden ? " hidden" : "") +
      ">" +
      '<label class="hire-bid-offers-sort-label">Sort by</label>' +
      '<select class="field hire-bid-offers-sort" data-job-id="' +
      escapeHtml(job.id) +
      '">' +
      '<option value="recommended"' +
      (sortKey === "recommended" ? " selected" : "") +
      ">Recommended</option>" +
      '<option value="price-low"' +
      (sortKey === "price-low" ? " selected" : "") +
      ">Lowest price</option>" +
      '<option value="price-high"' +
      (sortKey === "price-high" ? " selected" : "") +
      ">Highest price</option>" +
      '<option value="rating"' +
      (sortKey === "rating" ? " selected" : "") +
      ">Highest rating</option>" +
      '<option value="deals"' +
      (sortKey === "deals" ? " selected" : "") +
      ">Most completed deals</option>" +
      '<option value="newest"' +
      (sortKey === "newest" ? " selected" : "") +
      ">Newest first</option>" +
      "</select>" +
      "</div>" +
      "</div>" +
      "</header>" +
      '<div class="hire-bid-column-offers-body">' +
      offersListHtml +
      "</div>" +
      "</section>"
    );
  }

  function columnHtml(job) {
    return (
      '<article class="hire-bid-column" data-job-id="' +
      escapeHtml(job.id) +
      '">' +
      summaryHtml(job) +
      offersSectionHtml(job) +
      "</article>"
    );
  }

  function getJobFromColumnEl(column) {
    if (!column) return null;
    var jobId = column.getAttribute("data-job-id");
    return jobsById[jobId] || null;
  }

  function jobForZoneSearch() {
    if (focusedJobId && jobsById[focusedJobId]) return jobsById[focusedJobId];
    return displayJobs.length ? displayJobs[0] : null;
  }

  function renderZoneSearchResults() {
    if (!els.zoneResults) return;
    var job = jobForZoneSearch();
    var api = hireApi();
    if (!job || !api.searchZoneResultsForBid) {
      els.zoneResults.hidden = true;
      return;
    }

    var data = api.searchZoneResultsForBid(job);
    if (!data.query) {
      els.zoneResults.hidden = true;
      return;
    }

    els.zoneResults.hidden = false;
    if (els.zoneResultsTitle) {
      els.zoneResultsTitle.textContent =
        data.kind === "business" ? "Sellers in your search zone" : "Professionals in your search zone";
    }
    if (els.zoneResultsLede) {
      els.zoneResultsLede.textContent =
        'Showing results for "' +
        data.query +
        '" in ' +
        data.areaLabel +
        ". Browse options while you wait for offers on your bid.";
    }

    if (!data.items.length) {
      if (els.zoneResultsGrid) els.zoneResultsGrid.innerHTML = "";
      if (els.zoneResultsEmpty) els.zoneResultsEmpty.hidden = false;
      return;
    }

    if (els.zoneResultsEmpty) els.zoneResultsEmpty.hidden = true;
    if (els.zoneResultsGrid) {
      els.zoneResultsGrid.innerHTML = data.items
        .map(function (item) {
          if (item.type === "pro" && api.proZoneResultCardHtml) {
            return api.proZoneResultCardHtml(item.pro);
          }
          if (item.type === "business" && api.businessZoneResultCardHtml) {
            return api.businessZoneResultCardHtml(item.row);
          }
          return "";
        })
        .join("");
    }
  }

  function renderBoard() {
    els.columns.innerHTML = displayJobs
      .map(function (job) {
        return columnHtml(job);
      })
      .join("");
    renderZoneSearchResults();
  }

  function renderColumn(jobId) {
    var job = jobsById[jobId];
    var column = els.columns.querySelector('.hire-bid-column[data-job-id="' + jobId + '"]');
    if (!job || !column) return;
    column.innerHTML = summaryHtml(job) + offersSectionHtml(job);
  }

  function updateOfferStatus(jobId, offerId, nextStatus) {
    var job = jobsById[jobId];
    if (!job) return;

    var offers = getOffers(job).slice();

    offers.forEach(function (offer) {
      if (offer.id !== offerId) return;
      if (nextStatus === "accepted") {
        var terms = getCurrentTerms(offer);
        offer.amount = terms.amount;
        offer.days = terms.days;
        if (terms.message) offer.message = terms.message;
        offer.negotiationStatus = "none";
      }
      if (nextStatus === "rejected") {
        offer.explicitlyRejected = true;
      }
      offer.status = nextStatus;
    });

    var updated = Object.assign({}, job);
    setOffers(updated, offers);
    persistJob(updated);
    if (nextStatus === "accepted") {
      var acceptedOffer = null;
      offers.forEach(function (offer) {
        if (offer.id === offerId) acceptedOffer = offer;
      });
      var api = hireApi();
      if (api.syncAcceptedOfferToHireBoard && acceptedOffer) {
        api.syncAcceptedOfferToHireBoard(updated, acceptedOffer);
      }
    }
    renderColumn(jobId);
  }

  function removeJobFromBoard(jobId) {
    displayJobs = displayJobs.filter(function (job) {
      return job.id !== jobId;
    });
    delete jobsById[jobId];

    if (!displayJobs.length) {
      els.board.hidden = true;
      els.empty.hidden = false;
      return;
    }

    renderBoard();
  }

  function bindCounterDialogEvents() {
    var dialog = $("hireBidCounterDialog");
    if (!dialog || dialog._counterBound) return;
    dialog._counterBound = true;

    dialog.addEventListener("click", function (e) {
      if (e.target.closest("#hireBidCounterClose")) {
        dialog.close();
        return;
      }
      if (!counterDialogContext) return;
      var jobId = counterDialogContext.jobId;
      var offerId = counterDialogContext.offerId;

      var historyToggle = e.target.closest(".hire-bid-counter-history-toggle");
      if (historyToggle) {
        var expanded = historyToggle.getAttribute("aria-expanded") === "true";
        historyToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
        var list = historyToggle.nextElementSibling;
        if (list) list.hidden = expanded;
        return;
      }

      var switchForm = e.target.closest(".hire-bid-counter-switch-form");
      if (switchForm) {
        var form = $("hireBidCounterForm");
        if (form) form.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }

      var acceptCounter = e.target.closest(".hire-bid-counter-accept");
      if (acceptCounter) {
        acceptCounterTerms(jobId, acceptCounter.getAttribute("data-offer-id"));
        dialog.close();
        counterDialogContext = null;
        return;
      }

      var rejectCounter = e.target.closest(".hire-bid-counter-reject");
      if (rejectCounter) {
        updateOfferStatus(jobId, rejectCounter.getAttribute("data-offer-id"), "rejected");
        dialog.close();
        counterDialogContext = null;
        return;
      }

      var offererAccept = e.target.closest(".hire-bid-offerer-accept");
      if (offererAccept) {
        acceptCounterTerms(jobId, offererAccept.getAttribute("data-offer-id"));
        dialog.close();
        counterDialogContext = null;
        return;
      }

      var offererReject = e.target.closest(".hire-bid-offerer-reject");
      if (offererReject) {
        updateOfferStatus(jobId, offererReject.getAttribute("data-offer-id"), "rejected");
        dialog.close();
        counterDialogContext = null;
        return;
      }

      var offererCounterBtn = e.target.closest(".hire-bid-offerer-counter");
      if (offererCounterBtn) {
        var offererForm = $("hireBidOffererCounterForm");
        if (offererForm) offererForm.hidden = false;
        return;
      }

      var offererCancel = e.target.closest(".hire-bid-offerer-counter-cancel");
      if (offererCancel) {
        var hideForm = $("hireBidOffererCounterForm");
        if (hideForm) hideForm.hidden = true;
      }
    });

    dialog.addEventListener("submit", function (e) {
      if (!counterDialogContext) return;

      var posterForm = e.target.closest("#hireBidCounterForm");
      if (posterForm) {
        e.preventDefault();
        var amountEl = $("hireBidCounterAmount");
        var daysEl = $("hireBidCounterDays");
        var msgEl = $("hireBidCounterMessage");
        var errEl = $("hireBidCounterError");
        var amount = amountEl ? parseInt(amountEl.value, 10) : 0;
        var days = daysEl ? parseInt(daysEl.value, 10) : 0;
        var message = msgEl ? msgEl.value.trim() : "";

        if (!amount || amount < 1 || !days || days < 1) {
          if (errEl) {
            errEl.textContent = "Enter a valid price and timeline.";
            errEl.hidden = false;
          }
          return;
        }
        if (errEl) errEl.hidden = true;

        if (
          addCounterOffer(
            counterDialogContext.jobId,
            counterDialogContext.offerId,
            "poster",
            amount,
            days,
            message
          )
        ) {
          refreshCounterDialog();
          var note = $("hireBidCounterNote");
          if (note) {
            note.textContent = "Counter offer sent.";
            window.setTimeout(function () {
              note.textContent = "";
            }, 3000);
          }
        }
        return;
      }

      var offererForm = e.target.closest("#hireBidOffererCounterForm");
      if (offererForm) {
        e.preventDefault();
        var oAmountEl = $("hireBidOffererCounterAmount");
        var oDaysEl = $("hireBidOffererCounterDays");
        var oMsgEl = $("hireBidOffererCounterMessage");
        var oAmount = oAmountEl ? parseInt(oAmountEl.value, 10) : 0;
        var oDays = oDaysEl ? parseInt(oDaysEl.value, 10) : 0;
        var oMessage = oMsgEl ? oMsgEl.value.trim() : "";

        if (!oAmount || oAmount < 1 || !oDays || oDays < 1) return;

        if (
          addCounterOffer(
            counterDialogContext.jobId,
            counterDialogContext.offerId,
            "offerer",
            oAmount,
            oDays,
            oMessage
        )
        ) {
          refreshCounterDialog();
        }
      }
    });

    dialog.addEventListener("close", function () {
      counterDialogContext = null;
    });
  }

  function columnsHeightMax() {
    return Math.max(COLUMNS_HEIGHT_MIN, window.innerHeight - COLUMNS_HEIGHT_VIEWPORT_PAD);
  }

  function applyColumnsHeight(px) {
    if (!els.columnsShell) return;
    var next = Math.max(COLUMNS_HEIGHT_MIN, Math.min(px, columnsHeightMax()));
    els.columnsShell.style.setProperty("--hire-bid-board-height", next + "px");
    try {
      localStorage.setItem(COLUMNS_HEIGHT_KEY, String(next));
    } catch (e) {
      /* ignore */
    }
  }

  function loadColumnsHeight() {
    if (!els.columnsShell) return;
    try {
      var raw = localStorage.getItem(COLUMNS_HEIGHT_KEY);
      if (!raw) return;
      var px = parseInt(raw, 10);
      if (!isNaN(px) && px >= COLUMNS_HEIGHT_MIN) applyColumnsHeight(px);
    } catch (e) {
      /* ignore */
    }
  }

  function bindColumnsResize() {
    if (!els.columnsResize || !els.columnsShell || els.columnsResize._resizeBound) return;
    els.columnsResize._resizeBound = true;

    var dragging = false;
    var startY = 0;
    var startHeight = 0;

    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      els.columnsResize.classList.remove("is-dragging");
      document.body.classList.remove("hire-bid-columns-resizing");
      try {
        if (e && e.pointerId != null) {
          els.columnsResize.releasePointerCapture(e.pointerId);
        }
      } catch (err) {
        /* ignore */
      }
    }

    els.columnsResize.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true;
      startY = e.clientY;
      startHeight = els.columnsShell.getBoundingClientRect().height;
      els.columnsResize.classList.add("is-dragging");
      document.body.classList.add("hire-bid-columns-resizing");
      els.columnsResize.setPointerCapture(e.pointerId);
      e.preventDefault();
    });

    els.columnsResize.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      applyColumnsHeight(startHeight + (e.clientY - startY));
    });

    els.columnsResize.addEventListener("pointerup", endDrag);
    els.columnsResize.addEventListener("pointercancel", endDrag);

    els.columnsResize.addEventListener("keydown", function (e) {
      var step = e.shiftKey ? 40 : 16;
      var current = els.columnsShell.getBoundingClientRect().height;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        applyColumnsHeight(current + step);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        applyColumnsHeight(current - step);
      }
    });

    window.addEventListener("resize", function () {
      if (!els.columnsShell) return;
      var current = els.columnsShell.getBoundingClientRect().height;
      if (current > columnsHeightMax()) applyColumnsHeight(columnsHeightMax());
    });
  }

  function bindEvents() {
    bindCounterDialogEvents();
    bindColumnsResize();

    els.columns.addEventListener("click", function (e) {
      if (window.StarlingHireFavorites && window.StarlingHireFavorites.handleClick(e)) {
        var favColumn = e.target.closest(".hire-bid-column");
        var favJob = getJobFromColumnEl(favColumn);
        if (favJob) renderColumn(favJob.id);
        return;
      }

      var column = e.target.closest(".hire-bid-column");
      var job = getJobFromColumnEl(column);
      if (!job) return;

      var deleteBtn = e.target.closest(".hire-bid-delete");
      if (deleteBtn) {
        var confirmMsg =
          'Delete this bid? "' +
          job.title +
          '" and all offers on it will be removed permanently.';
        if (window.confirm(confirmMsg)) {
          deleteJob(job.id);
        }
        return;
      }

      var toggle = e.target.closest(".hire-bid-msg-toggle");
      if (toggle) {
        var card = toggle.closest(".hire-bid-offer-card");
        var form = card && card.querySelector(".hire-bid-quick-msg");
        if (form) {
          var open = form.hidden;
          form.hidden = !open;
          toggle.setAttribute("aria-expanded", open ? "true" : "false");
          if (open) {
            var input = form.querySelector("textarea");
            if (input) input.focus();
          }
        }
        return;
      }

      var negToggle = e.target.closest(".hire-bid-offer-negotiation-toggle");
      if (negToggle) {
        var expanded = negToggle.getAttribute("aria-expanded") === "true";
        negToggle.setAttribute("aria-expanded", expanded ? "false" : "true");
        var negList = negToggle.nextElementSibling;
        if (negList) negList.hidden = expanded;
        return;
      }

      var detailsToggle = e.target.closest(".hire-bid-offer-details-toggle");
      if (detailsToggle) {
        var detailsExpanded = detailsToggle.getAttribute("aria-expanded") === "true";
        detailsToggle.setAttribute("aria-expanded", detailsExpanded ? "false" : "true");
        var detailsPanel = detailsToggle.nextElementSibling;
        if (detailsPanel) detailsPanel.hidden = detailsExpanded;
        return;
      }

      var counterBtn = e.target.closest(".hire-bid-counter-offer");
      if (counterBtn) {
        openCounterDialog(job.id, counterBtn.getAttribute("data-offer-id"));
        return;
      }

      var accept = e.target.closest(".hire-bid-accept-offer");
      var reject = e.target.closest(".hire-bid-reject-offer");
      if (accept) {
        updateOfferStatus(job.id, accept.getAttribute("data-offer-id"), "accepted");
        return;
      }
      if (reject) {
        updateOfferStatus(job.id, reject.getAttribute("data-offer-id"), "rejected");
      }
    });

    els.columns.addEventListener("submit", function (e) {
      var quickForm = e.target.closest(".hire-bid-quick-msg");
      if (!quickForm) return;
      e.preventDefault();
      var proId = quickForm.getAttribute("data-pro-id");
      var input = quickForm.querySelector("textarea");
      var note = quickForm.querySelector(".hire-bid-quick-msg-note");
      var text = input ? input.value : "";
      var api = hireApi();
      if (api.sendQuickMessage && api.sendQuickMessage(proId, text)) {
        if (input) input.value = "";
        if (note) {
          note.textContent = "Message sent — they'll see it in your conversation.";
          window.setTimeout(function () {
            note.textContent = "";
          }, 3000);
        }
      }
    });

    els.columns.addEventListener("change", function (e) {
      var sort = e.target.closest(".hire-bid-offers-sort");
      if (!sort) return;
      var jobId = sort.getAttribute("data-job-id");
      offerSortByJob[jobId] = sort.value || "recommended";
      renderColumn(jobId);
    });

    window.addEventListener("hirefavorites:change", function () {
      displayJobs.forEach(function (job) {
        renderColumn(job.id);
      });
    });
  }

  function scrollToFocusedJob() {
    if (!focusedJobId) return;
    var column = els.columns.querySelector('.hire-bid-column[data-job-id="' + focusedJobId + '"]');
    if (column) {
      window.requestAnimationFrame(function () {
        column.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
      });
    }
  }

  function prepareJobs(jobs) {
    var api = hireApi();
    return jobs.map(function (job) {
      var current = job;
      var enriched = enrichOffersWithProIds(current);
      if (enriched !== current) {
        persistJob(enriched);
        current = enriched;
      }
      var withDetails = enrichOffersWithDetails(current);
      if (withDetails !== current) {
        persistJob(withDetails);
        current = withDetails;
      }
      var restored = restoreRemainingOffers(current);
      if (restored !== current) {
        persistJob(restored);
        current = restored;
      }
      if (api.seedBidOffers && !getOffers(current).length) {
        var seeded = api.seedBidOffers(current);
        if (seeded !== current) {
          persistJob(seeded);
          current = seeded;
        }
      } else if (api.seedBarberOffers && !getOffers(current).length) {
        var seeded = api.seedBarberOffers(current);
        if (seeded !== current) {
          persistJob(seeded);
          current = seeded;
        }
      }
      jobsById[current.id] = current;
      return current;
    });
  }

  function init() {
    var api = hireApi();
    if (api.applyHirePageContext) api.applyHirePageContext();

    var params = new URLSearchParams(location.search);
    focusedJobId = params.get("id");
    if (focusedJobId && focusedJobId.indexOf("job-") !== 0) {
      focusedJobId = null;
    }

    if (api.openBidsPageUrl) {
      var teamScopedUrl = api.openBidsPageUrl();
      document.querySelectorAll('a[href="hire-bid.html"], a[href="hire.html#post"]').forEach(function (link) {
        if (link.getAttribute("href") === "hire-bid.html") link.href = teamScopedUrl;
        if (link.getAttribute("href") === "hire.html#post" && api.appendWhiteboardContext) {
          link.href = api.appendWhiteboardContext("hire.html#post");
        }
      });
    }

    var result = buildDisplayJobs(focusedJobId);
    if (result.missing) {
      els.missing.hidden = false;
      return;
    }

    if (
      !result.jobs.length &&
      api.repairRecentOrphanJobsForTeam &&
      api.resolveTeamContext
    ) {
      var teamId = api.resolveTeamContext();
      if (teamId && api.repairRecentOrphanJobsForTeam(teamId)) {
        result = buildDisplayJobs(focusedJobId);
      }
    }

    if (!result.jobs.length && api.normalizeJobTeamIds && api.jobsForTeam) {
      api.normalizeJobTeamIds(api.loadJobs ? api.loadJobs() : loadJobs());
      result = buildDisplayJobs(focusedJobId);
    }

    if (!result.jobs.length) {
      els.empty.hidden = false;
      return;
    }

    displayJobs = prepareJobs(result.jobs);
    els.board.hidden = false;
    loadColumnsHeight();
    renderBoard();
    bindEvents();
    scrollToFocusedJob();
  }

  function boot() {
    els = {
      board: $("hireBidBoard"),
      columnsShell: $("hireBidColumnsShell"),
      columns: $("hireBidColumns"),
      columnsResize: $("hireBidColumnsResize"),
      zoneResults: $("hireBidZoneResults"),
      zoneResultsTitle: $("hireBidZoneResultsTitle"),
      zoneResultsLede: $("hireBidZoneResultsLede"),
      zoneResultsGrid: $("hireBidZoneResultsGrid"),
      zoneResultsEmpty: $("hireBidZoneResultsEmpty"),
      empty: $("hireBidEmpty"),
      missing: $("hireBidMissing"),
    };
    init();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
