/* PastelGems â€” jewelry storefront */

const PRODUCTS = [
  {
    id: "p1",
    title: "Rose Gold Halo Diamond Ring",
    category: "rings",
    price: 289.99,
    was: 429.99,
    rating: 4.8,
    reviews: 1247,
    image: "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=400&h=400&fit=crop",
    deal: true,
    bestseller: true,
    isNew: false,
    desc: "Stunning rose gold band with a brilliant-cut center stone and micro-pavÃ© halo. Perfect for engagements or anniversaries.",
  },
  {
    id: "p2",
    title: "Pastel Pearl Drop Earrings",
    category: "earrings",
    price: 45.99,
    was: 62.0,
    rating: 4.6,
    reviews: 892,
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&h=400&fit=crop",
    deal: true,
    bestseller: true,
    isNew: true,
    desc: "Delicate freshwater pearls on 14k gold-plated hooks. Lightweight and elegant for everyday wear.",
  },
  {
    id: "p3",
    title: "Layered Gold Chain Necklace",
    category: "necklaces",
    price: 78.5,
    was: null,
    rating: 4.9,
    reviews: 2103,
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop",
    deal: false,
    bestseller: true,
    isNew: false,
    desc: "Three delicate chains in 18k vermeil â€” wear together or separately. Adjustable 16â€“18 inch length.",
  },
  {
    id: "p4",
    title: "Mint Opal Tennis Bracelet",
    category: "bracelets",
    price: 156.0,
    was: 199.0,
    rating: 4.5,
    reviews: 534,
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop",
    deal: true,
    bestseller: false,
    isNew: true,
    desc: "Lab-created opals set in sterling silver with a secure box clasp. A soft pop of pastel color.",
  },
  {
    id: "p5",
    title: "Vintage Art Deco Ring",
    category: "rings",
    price: 199.0,
    was: null,
    rating: 4.7,
    reviews: 421,
    image: "https://images.unsplash.com/photo-1598560917505-59a3ad559071?w=400&h=400&fit=crop",
    deal: false,
    bestseller: true,
    isNew: false,
    desc: "Inspired by 1920s geometry with baguette crystals and antique-finish band.",
  },
  {
    id: "p6",
    title: "Crystal Hoop Earrings Set",
    category: "earrings",
    price: 32.99,
    was: 44.99,
    rating: 4.4,
    reviews: 678,
    image: "https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=400&h=400&fit=crop",
    deal: true,
    bestseller: false,
    isNew: true,
    desc: "Set of three hoop sizes with pastel crystal accents. Hypoallergenic stainless steel posts.",
  },
  {
    id: "p7",
    title: "Heart Locket Necklace",
    category: "necklaces",
    price: 54.0,
    was: null,
    rating: 4.8,
    reviews: 1567,
    image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop",
    deal: false,
    bestseller: true,
    isNew: false,
    desc: "Opens to hold two tiny photos. Rose gold tone with engraved floral detail.",
  },
  {
    id: "p8",
    title: "Charm Stack Bracelet",
    category: "bracelets",
    price: 38.5,
    was: 49.0,
    rating: 4.3,
    reviews: 312,
    image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&h=400&fit=crop",
    deal: true,
    bestseller: false,
    isNew: true,
    desc: "Mix-and-match charms: star, moon, and heart. Adjustable bolo clasp fits most wrists.",
  },
  {
    id: "p9",
    title: "Solitaire Emerald Ring",
    category: "rings",
    price: 425.0,
    was: 550.0,
    rating: 4.9,
    reviews: 198,
    image: "https://images.unsplash.com/photo-1589674781759-c21c37956a44?w=400&h=400&fit=crop",
    deal: true,
    bestseller: false,
    isNew: false,
    desc: "Lab-grown emerald in a classic four-prong white gold setting. Certificate included.",
  },
  {
    id: "p10",
    title: "Minimalist Bar Necklace",
    category: "necklaces",
    price: 29.99,
    was: null,
    rating: 4.5,
    reviews: 945,
    image: "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=400&h=400&fit=crop",
    deal: false,
    bestseller: false,
    isNew: true,
    desc: "Sleek horizontal bar on a fine chain. Available engraving â€” add initials at checkout.",
  },
  {
    id: "p11",
    title: "Butterfly Stud Earrings",
    category: "earrings",
    price: 24.99,
    was: 34.99,
    rating: 4.6,
    reviews: 1102,
    image: "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=400&h=400&fit=crop",
    deal: true,
    bestseller: true,
    isNew: false,
    desc: "Enamel butterflies in soft lavender and blush. Perfect gift for all ages.",
  },
  {
    id: "p12",
    title: "Pearl Cuff Bracelet",
    category: "bracelets",
    price: 89.0,
    was: null,
    rating: 4.7,
    reviews: 267,
    image: "https://images.unsplash.com/photo-1506630448388-4e683c67ddb0?w=400&h=400&fit=crop",
    deal: false,
    bestseller: false,
    isNew: true,
    desc: "Open cuff design with graduated pearls. Flexible fit, no clasp needed.",
  },
];

const CART_KEY = "pastelgems-cart";
const AUTH_KEY = "pastelgems-auth";

const ACCOUNT_HISTORY = [
  { date: "May 12, 2026", title: "Pastel Pearl Drop Earrings", amount: 45.99, status: "Delivered" },
  { date: "Apr 28, 2026", title: "Rose Gold Halo Diamond Ring", amount: 289.99, status: "Delivered" },
  { date: "Apr 3, 2026", title: "Layered Gold Chain Necklace", amount: 78.5, status: "Delivered" },
];

let cart = loadCart();
let activeFilter = "all";
let searchQuery = "";
let heroIndex = 0;
let heroTimer = null;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatPrice(n) {
  return "$" + n.toFixed(2);
}

function stars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  return "â˜…".repeat(full) + (half ? "Â½" : "") + "â˜†".repeat(5 - full - half);
}

function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

function filteredProducts() {
  let list = [...PRODUCTS];

  if (activeFilter !== "all") {
    list = list.filter((p) => p.category === activeFilter);
  }

  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.desc.toLowerCase().includes(q)
    );
  }

  const sort = $("#sortSelect")?.value || "featured";
  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);

  return list;
}

function renderProductCard(product) {
  const dealBadge = product.deal
    ? '<span class="badge-deal">Deal</span>'
    : product.isNew
      ? '<span class="badge-deal badge-new">New</span>'
      : "";

  const wasPrice = product.was
    ? `<span class="price-was">${formatPrice(product.was)}</span>`
    : "";

  return `
    <article class="product-card" data-id="${product.id}" tabindex="0">
      <div class="product-image-wrap">
        ${dealBadge}
        <img src="${product.image}" alt="${product.title}" loading="lazy" />
      </div>
      <h3 class="product-title">${product.title}</h3>
      <div class="product-rating">
        <span class="stars">${stars(product.rating)}</span>
        <span class="rating-count">(${product.reviews.toLocaleString()})</span>
      </div>
      <div class="product-price">
        <span class="price-current">${formatPrice(product.price)}</span>
        ${wasPrice}
        <span class="prime-tag">âœ¦ PastelPrime</span>
      </div>
      <button type="button" class="btn-add" data-add="${product.id}">Add to Cart</button>
    </article>
  `;
}

function renderGrid(containerId, products) {
  const el = document.getElementById(containerId);
  if (!el) return;

  if (!products.length) {
    el.innerHTML = `
      <div class="empty-state">
        <span>ðŸ’Ž</span>
        <p>No jewelry found. Try another search or category.</p>
      </div>
    `;
    return;
  }

  el.innerHTML = products.map(renderProductCard).join("");
}

function renderAll() {
  renderGrid("dealsGrid", PRODUCTS.filter((p) => p.deal).slice(0, 4));
  renderGrid("bestsellersGrid", PRODUCTS.filter((p) => p.bestseller).slice(0, 4));
  renderGrid("newGrid", PRODUCTS.filter((p) => p.isNew).slice(0, 4));

  const catalog = filteredProducts();
  renderGrid("catalogGrid", catalog);

  const countEl = $("#resultCount");
  if (countEl) {
    countEl.textContent = `${catalog.length} result${catalog.length !== 1 ? "s" : ""}`;
  }

  const title = $("#catalogTitle");
  if (title) {
    const labels = {
      rings: "Rings",
      necklaces: "Necklaces",
      earrings: "Earrings",
      bracelets: "Bracelets",
      watches: "Watches",
    };
    title.textContent =
      activeFilter === "all"
        ? searchQuery
          ? `Results for "${searchQuery}"`
          : "All Jewelry"
        : labels[activeFilter] || "Jewelry";
  }
}

function updateCartUI() {
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => {
    const p = getProduct(i.id);
    return s + (p ? p.price * i.qty : 0);
  }, 0);

  $("#cartCount").textContent = totalItems;
  $("#cartItemCount").textContent = totalItems;
  $("#cartSubtotal").textContent = formatPrice(subtotal);

  const body = $("#cartItems");
  if (!cart.length) {
    body.innerHTML = `<p class="cart-empty">Your cart is empty.<br />Add some sparkle! âœ¨</p>`;
    return;
  }

  body.innerHTML = cart
    .map((item) => {
      const p = getProduct(item.id);
      if (!p) return "";
      return `
        <div class="cart-item">
          <img src="${p.image}" alt="" />
          <div class="cart-item-info">
            <p class="cart-item-title">${p.title}</p>
            <p class="cart-item-price">${formatPrice(p.price)}</p>
            <div class="cart-item-qty">
              <button type="button" data-qty-minus="${item.id}" aria-label="Decrease">âˆ’</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-plus="${item.id}" aria-label="Increase">+</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

function addToCart(id, qty = 1) {
  const existing = cart.find((i) => i.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id, qty });
  saveCart();
  updateCartUI();
  showToast("Added to cart âœ¨");
}

function setQty(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.id !== id);
  saveCart();
  updateCartUI();
}

function openCart() {
  closeAccountMenu();
  $("#cartDrawer").classList.add("open");
  $("#cartDrawer").setAttribute("aria-hidden", "false");
  $("#overlay").classList.add("visible");
}

function closeCart() {
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  $("#overlay").classList.remove("visible");
}

function showToast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove("show"), 2500);
}

function openProductModal(id) {
  const p = getProduct(id);
  if (!p) return;

  const modal = $("#productModal");
  $("#modalContent").innerHTML = `
    <img src="${p.image}" alt="${p.title}" />
    <div class="modal-details">
      <h2>${p.title}</h2>
      <div class="product-rating">
        <span class="stars">${stars(p.rating)}</span>
        <span class="rating-count">${p.reviews.toLocaleString()} ratings</span>
      </div>
      <p class="modal-price">${formatPrice(p.price)}${p.was ? ` <span class="price-was">${formatPrice(p.was)}</span>` : ""}</p>
      <p class="modal-desc">${p.desc}</p>
      <span class="prime-tag">âœ¦ Free PastelPrime delivery</span>
      <br /><br />
      <button type="button" class="btn btn-primary" data-add="${p.id}">Add to Cart</button>
    </div>
  `;

  modal.showModal();
}

/* Hero carousel */
function setHeroSlide(index) {
  const slides = $$(".hero-slide");
  const dots = $$(".hero-dot");
  if (!slides.length) return;

  heroIndex = ((index % slides.length) + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle("active", i === heroIndex));
  dots.forEach((d, i) => d.classList.toggle("active", i === heroIndex));
}

function initHero() {
  const dotsContainer = $("#heroDots");
  const count = $$(".hero-slide").length;
  dotsContainer.innerHTML = Array.from({ length: count }, (_, i) =>
    `<button type="button" class="hero-dot${i === 0 ? " active" : ""}" data-dot="${i}" aria-label="Slide ${i + 1}"></button>`
  ).join("");

  $("#heroPrev").addEventListener("click", () => setHeroSlide(heroIndex - 1));
  $("#heroNext").addEventListener("click", () => setHeroSlide(heroIndex + 1));
  dotsContainer.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-dot]");
    if (dot) setHeroSlide(Number(dot.dataset.dot));
  });

  heroTimer = setInterval(() => setHeroSlide(heroIndex + 1), 6000);
  $(".hero").addEventListener("mouseenter", () => clearInterval(heroTimer));
  $(".hero").addEventListener("mouseleave", () => {
    heroTimer = setInterval(() => setHeroSlide(heroIndex + 1), 6000);
  });
}

function setFilter(category) {
  activeFilter = category;
  renderAll();
  const catalog = $("#catalog");
  if (catalog) catalog.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* Event delegation */
document.addEventListener("click", (e) => {
  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    e.stopPropagation();
    addToCart(addBtn.dataset.add);
    return;
  }

  const card = e.target.closest(".product-card");
  if (card && !e.target.closest(".btn-add")) {
    openProductModal(card.dataset.id);
    return;
  }

  const minus = e.target.closest("[data-qty-minus]");
  if (minus) {
    setQty(minus.dataset.qtyMinus, -1);
    return;
  }

  const plus = e.target.closest("[data-qty-plus]");
  if (plus) {
    setQty(plus.dataset.qtyPlus, 1);
  }
});

document.addEventListener("keydown", (e) => {
  const card = e.target.closest(".product-card");
  if (card && (e.key === "Enter" || e.key === " ")) {
    e.preventDefault();
    openProductModal(card.dataset.id);
  }
});

$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const cat = $("#searchCategory").value;
  searchQuery = $("#searchInput").value.trim();
  if (cat !== "all") activeFilter = cat;
  renderAll();
  $("#catalog").scrollIntoView({ behavior: "smooth" });
});

$("#sortSelect").addEventListener("change", renderAll);

$$("[data-filter]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    setFilter(el.dataset.filter);
  });
});

$("#cartBtn").addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closeCart);
$("#overlay").addEventListener("click", closeCart);

$("#modalClose").addEventListener("click", () => $("#productModal").close());
$("#productModal").addEventListener("click", (e) => {
  if (e.target === $("#productModal")) $("#productModal").close();
});

$("#checkoutBtn").addEventListener("click", () => {
  if (!cart.length) {
    showToast("Your cart is empty");
    return;
  }
  showToast("Checkout is a demo â€” thanks for shopping! ðŸ’–");
  closeCart();
});

$("#backToTop").addEventListener("click", () =>
  window.scrollTo({ top: 0, behavior: "smooth" })
);

$("#sellBtn").addEventListener("click", () =>
  showToast("Seller signup coming soon! Email hello@pastelgems.demo")
);

/* Account dropdown */
let accountMenuOpen = false;

function isSignedIn() {
  return localStorage.getItem(AUTH_KEY) !== "signed-out";
}

function renderAccountHistory() {
  const list = $("#accountHistory");
  if (!list) return;

  list.innerHTML = ACCOUNT_HISTORY.map(
    (item) => `
      <li>
        <div>
          <p class="account-history-title">${item.title}</p>
          <p class="account-history-meta">${item.date} Â· ${item.status}</p>
        </div>
        <span class="account-history-amount">${formatPrice(item.amount)}</span>
      </li>
    `
  ).join("");
}

function updateAccountUI() {
  const signedIn = isSignedIn();
  const greeting = $("#accountGreeting");
  const header = $("#accountDropdownHeader");
  const historySection = $("#accountHistorySection");
  const links = $("#accountLinks");
  const footer = $("#accountFooter");
  const signedOut = $("#accountSignedOut");

  if (greeting) {
    greeting.textContent = signedIn ? "Hello, Sparkle" : "Hello, Sign in";
  }

  if (header) header.hidden = !signedIn;
  if (historySection) historySection.hidden = !signedIn;
  if (links) links.hidden = !signedIn;
  if (footer) footer.hidden = !signedIn;
  if (signedOut) signedOut.hidden = signedIn;

  if (signedIn) renderAccountHistory();
}

function openAccountMenu() {
  closeCart();
  accountMenuOpen = true;
  const dropdown = $("#accountDropdown");
  const btn = $("#accountBtn");
  dropdown.hidden = false;
  btn.setAttribute("aria-expanded", "true");
  updateAccountUI();
}

function closeAccountMenu() {
  accountMenuOpen = false;
  const dropdown = $("#accountDropdown");
  const btn = $("#accountBtn");
  dropdown.hidden = true;
  btn.setAttribute("aria-expanded", "false");
}

function toggleAccountMenu() {
  if (accountMenuOpen) closeAccountMenu();
  else openAccountMenu();
}

$("#accountBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  toggleAccountMenu();
});

$("#logoutBtn").addEventListener("click", () => {
  localStorage.setItem(AUTH_KEY, "signed-out");
  updateAccountUI();
  closeAccountMenu();
  showToast("You have been signed out");
});

$("#signInBtn").addEventListener("click", () => {
  localStorage.removeItem(AUTH_KEY);
  updateAccountUI();
  showToast("Welcome back, Sparkle! âœ¨");
});

$("#accountDropdown").addEventListener("click", (e) => {
  const item = e.target.closest("[data-account-action]");
  if (!item) return;

  const actions = {
    orders: "Opening your ordersâ€¦",
    wishlist: "Your wish list is empty â€” add some favorites!",
    settings: "Account settings (demo)",
    payment: "Payment methods (demo)",
    addresses: "Your saved addresses (demo)",
  };

  const key = item.dataset.accountAction;
  showToast(actions[key] || "Coming soon");
  closeAccountMenu();
});

document.addEventListener("click", (e) => {
  const wrap = $("#accountMenuWrap");
  if (accountMenuOpen && wrap && !wrap.contains(e.target)) {
    closeAccountMenu();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && accountMenuOpen) closeAccountMenu();
});

$("#ordersBtn").addEventListener("click", () =>
  showToast("No orders yet â€” start shopping!")
);

$("#deliverBtn").addEventListener("click", () => {
  const places = ["Your doorstep", "New York 10001", "Los Angeles 90001", "Chicago 60601"];
  const el = $("#deliverPlace");
  const i = places.indexOf(el.textContent);
  el.textContent = places[(i + 1) % places.length];
});

$("#menuBtn").addEventListener("click", () => {
  activeFilter = "all";
  searchQuery = "";
  $("#searchInput").value = "";
  renderAll();
  showToast("Showing all categories");
});

/* Init */
initHero();
renderAll();
updateCartUI();
updateAccountUI();
