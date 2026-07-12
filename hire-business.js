(function () {
  var biz = null;
  var bizId = null;
  var hireBoardId = null;

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    if (window.StarlingHire && window.StarlingHire.escapeHtml) {
      return window.StarlingHire.escapeHtml(str);
    }
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function supplierTypeLabel(type) {
    if (window.StarlingHire && window.StarlingHire.supplierTypeLabel) {
      return window.StarlingHire.supplierTypeLabel(type);
    }
    return type || "";
  }

  function productDisplayPrice(productName) {
    if (window.StarlingHire && window.StarlingHire.productDisplayPrice) {
      return window.StarlingHire.productDisplayPrice(productName);
    }
    return "0.00";
  }

  function productDisplayName(productName) {
    if (window.StarlingHire && window.StarlingHire.productDisplayName) {
      return window.StarlingHire.productDisplayName(productName);
    }
    return String(productName);
  }

  function productHelpers() {
    return {
      productDisplayName: productDisplayName,
      productDisplayPrice: productDisplayPrice,
    };
  }

  function isProductSourced(productRaw) {
    if (!hireBoardId || !window.StarlingHireSources || !biz) return false;
    return window.StarlingHireSources.isSourced(
      hireBoardId,
      biz.id,
      productDisplayName(productRaw)
    );
  }

  function sourceButtonHtml(productRaw) {
    var onBoard = isProductSourced(productRaw);
    var label = onBoard ? "On board" : "Source";
    return (
      '<button type="button" class="btn btn-primary hire-shop-profile-source-btn' +
      (onBoard ? " is-sourced" : "") +
      '" data-product="' +
      encodeURIComponent(productRaw) +
      '" aria-pressed="' +
      (onBoard ? "true" : "false") +
      '"' +
      (onBoard ? ' disabled aria-label="Already on source board"' : ' aria-label="Add to source board"') +
      ">" +
      escapeHtml(label) +
      "</button>"
    );
  }

  function renderProfile() {
    var typeLabel = supplierTypeLabel(biz.supplierType);
    var sellerBadge =
      biz.sellerKind === "individual" ? "Individual seller" : typeLabel || "Business";
    var products = (biz.products || [])
      .map(function (product) {
        var name = productDisplayName(product);
        var price = productDisplayPrice(product);
        return (
          '<li class="hire-shop-profile-listing">' +
          '<div class="hire-shop-profile-listing-info">' +
          '<span class="hire-shop-profile-listing-org">' +
          escapeHtml(biz.name) +
          "</span>" +
          '<span class="hire-shop-profile-listing-name">' +
          escapeHtml(name) +
          "</span>" +
          '<span class="hire-shop-profile-listing-price">$' +
          escapeHtml(price) +
          "</span>" +
          "</div>" +
          sourceButtonHtml(product) +
          "</li>"
        );
      })
      .join("");

    $("hireBusinessCard").innerHTML =
      (window.StarlingHire.businessAvatarImgHtml
        ? window.StarlingHire.businessAvatarImgHtml(biz, "hire-profile-avatar", 88)
        : '<img class="hire-profile-avatar" src="' +
          escapeHtml(biz.avatar) +
          '" alt="' +
          escapeHtml(biz.name) +
          '" width="88" height="88" loading="lazy" decoding="async" referrerpolicy="no-referrer" />') +
      '<div class="hire-profile-body">' +
      '<span class="hire-profile-board-badge">' +
      escapeHtml(sellerBadge) +
      "</span>" +
      "<h1>" +
      escapeHtml(biz.name) +
      "</h1>" +
      '<p class="hire-profile-title">' +
      escapeHtml(biz.address) +
      " · " +
      escapeHtml(biz.distance) +
      " away</p>" +
      (biz.bio ? '<p class="hire-profile-bio">' + escapeHtml(biz.bio) + "</p>" : "") +
      '<p class="hire-profile-stats"><strong>' +
      biz.rating.toFixed(1) +
      " ★</strong> (" +
      biz.reviews +
      " reviews) · " +
      escapeHtml(biz.hours) +
      "</p>" +
      '<p class="hire-shop-profile-note">' +
      (hireBoardId
        ? "Press <strong>Source</strong> on a listing to add it to your source board."
        : "Fixed buy-now prices. No bidding on this marketplace.") +
      "</p>" +
      (products
        ? '<h2 class="hire-business-catalog-title">Listings</h2><ul class="hire-shop-profile-listings">' +
          products +
          "</ul>"
        : "") +
      "</div>";

    document.title = biz.name + " — Starling Shopping";
    bindSourceButtons();
  }

  function bindSourceButtons() {
    var card = $("hireBusinessCard");
    if (!card) return;
    card.querySelectorAll(".hire-shop-profile-source-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!hireBoardId) {
          window.alert("Open this seller from a sourcing board on your priority whiteboard to add items.");
          return;
        }
        if (!window.StarlingHireSources) return;
        var productRaw = decodeURIComponent(btn.getAttribute("data-product") || "");
        if (!productRaw) return;
        var snapshot = window.StarlingHireSources.sourceSnapshot(biz, productRaw, productHelpers());
        var added = window.StarlingHireSources.queueSource(hireBoardId, snapshot);
        btn.textContent = "On board";
        btn.classList.add("is-sourced");
        btn.setAttribute("aria-pressed", "true");
        btn.disabled = true;
        btn.setAttribute("aria-label", "Already on source board");
        if (added) {
          btn.classList.add("is-just-added");
          window.setTimeout(function () {
            btn.classList.remove("is-just-added");
          }, 1200);
        }
      });
    });
  }

  function init() {
    if (!window.StarlingHire || !window.StarlingHire.getBusinessById) {
      window.location.href = "hire.html#products";
      return;
    }

    var params = new URLSearchParams(location.search);
    bizId = params.get("biz");
    hireBoardId = params.get("board");
    biz = window.StarlingHire.getBusinessById(bizId);

    if (!biz) {
      window.location.href = "hire.html#products";
      return;
    }

    var back = $("hireBusinessBack");
    if (back) {
      if (hireBoardId && window.StarlingHire.whiteboardBackUrl) {
        back.href = window.StarlingHire.whiteboardBackUrl(location.search) || "hire.html#products";
      } else {
        back.href = "hire.html#products";
      }
    }

    renderProfile();

    if (window.StarlingSession) window.StarlingSession.initTopBarAuth();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
