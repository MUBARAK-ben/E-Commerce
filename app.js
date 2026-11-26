const products = [
  {
    id: 1,
    name: "Tailored Linen Overshirt",
    category: "fashion",
    price: 28500,
    icon: "👔",
    desc: "Breathable cotton-linen blend designed for smart-casual comfort."
  },
  {
    id: 2,
    name: "Minimalist Wireless Headphones",
    category: "tech",
    price: 65000,
    icon: "🎧",
    desc: "Active noise cancellation with 35-hour battery life and deep bass."
  },
  {
    id: 3,
    name: "Full-Grain Leather Tote",
    category: "accessories",
    price: 42000,
    icon: "👜",
    desc: "Handcrafted everyday carry bag with padded 15-inch laptop sleeve."
  },
  {
    id: 4,
    name: "Classic Chronograph Watch",
    category: "accessories",
    price: 54000,
    icon: "⌚",
    desc: "Stainless steel case with sapphire-coated mineral glass."
  },
  {
    id: 5,
    name: "Mechanical Keychron Keyboard",
    category: "tech",
    price: 78000,
    icon: "⌨️",
    desc: "Compact wireless tactile mechanical keyboard for developers."
  },
  {
    id: 6,
    name: "Structured Chino Trousers",
    category: "fashion",
    price: 24000,
    icon: "👖",
    desc: "Stretch-woven tapered fit tailored for all-day movement."
  }
];

let cart = JSON.parse(localStorage.getItem("aurelia_cart")) || [];
let orders = JSON.parse(localStorage.getItem("aurelia_orders")) || [];
const SHIPPING_FEE = 2500;

// DOM Elements
const productGrid = document.getElementById("productGrid");
const categoryFilters = document.getElementById("categoryFilters");
const searchInput = document.getElementById("searchInput");
const cartCount = document.getElementById("cartCount");
const cartItemsContainer = document.getElementById("cartItems");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const cartTotalEl = document.getElementById("cartTotal");
const modalTotalEl = document.getElementById("modalTotal");

const overlay = document.getElementById("overlay");
const cartDrawer = document.getElementById("cartDrawer");
const checkoutModal = document.getElementById("checkoutModal");
const trackingModal = document.getElementById("trackingModal");

// Format Currency
const formatNaira = (amount) => `₦${amount.toLocaleString()}`;

// Render Products
function renderProducts(category = "all", query = "") {
  const filtered = products.filter((item) => {
    const matchesCat = category === "all" || item.category === category;
    const matchesQuery =
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.desc.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    productGrid.innerHTML = `<p>No products match your search criteria.</p>`;
    return;
  }

  productGrid.innerHTML = filtered
    .map(
      (p) => `
      <article class="product-card">
        <div class="product-img">${p.icon}</div>
        <div class="product-body">
          <span class="product-cat">${p.category}</span>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-desc">${p.desc}</p>
          <div class="product-footer">
            <span class="price">${formatNaira(p.price)}</span>
            <button class="btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

// Cart Logic
function addToCart(productId) {
  const existing = cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    const product = products.find((p) => p.id === productId);
    cart.push({ ...product, qty: 1 });
  }
  saveAndRenderCart();
  openDrawer();
}

function updateQty(productId, delta) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => i.id !== productId);
  }
  saveAndRenderCart();
}

function saveAndRenderCart() {
  localStorage.setItem("aurelia_cart", JSON.stringify(cart));
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = totalItems;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `<p style="color: var(--muted);">Your cart is currently empty.</p>`;
    cartSubtotalEl.textContent = formatNaira(0);
    cartTotalEl.textContent = formatNaira(0);
    modalTotalEl.textContent = formatNaira(0);
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>${formatNaira(item.price)} &times; ${item.qty}</p>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `
    )
    .join("");

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const total = subtotal + SHIPPING_FEE;

  cartSubtotalEl.textContent = formatNaira(subtotal);
  cartTotalEl.textContent = formatNaira(total);
  modalTotalEl.textContent = formatNaira(total);
}

// UI Controls
function openDrawer() {
  cartDrawer.classList.add("open");
  overlay.classList.add("active");
}

function closeAllModals() {
  cartDrawer.classList.remove("open");
  checkoutModal.classList.remove("open");
  trackingModal.classList.remove("open");
  overlay.classList.remove("active");
}

document.getElementById("cartToggleBtn").addEventListener("click", openDrawer);
document.getElementById("closeCartBtn").addEventListener("click", closeAllModals);
document.getElementById("closeCheckoutBtn").addEventListener("click", closeAllModals);
document.getElementById("closeTrackingBtn").addEventListener("click", closeAllModals);
overlay.addEventListener("click", closeAllModals);

// Category Filter & Search Events
categoryFilters.addEventListener("click", (e) => {
  if (!e.target.classList.contains("filter-btn")) return;
  document.querySelectorAll(".filter-btn").forEach((btn) => btn.classList.remove("active"));
  e.target.classList.add("active");
  renderProducts(e.target.dataset.category, searchInput.value);
});

searchInput.addEventListener("input", (e) => {
  const activeCat = document.querySelector(".filter-btn.active").dataset.category;
  renderProducts(activeCat, e.target.value);
});

// Checkout Flow
document.getElementById("proceedCheckoutBtn").addEventListener("click", () => {
  if (cart.length === 0) {
    alert("Add at least one item to your cart before checking out.");
    return;
  }
  cartDrawer.classList.remove("open");
  checkoutModal.classList.add("open");
});

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const orderId = "ORD-" + Math.floor(10000 + Math.random() * 90000);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const newOrder = {
    id: orderId,
    customer: document.getElementById("customerName").value,
    address: document.getElementById("customerAddress").value,
    payment: document.getElementById("paymentMethod").value,
    total: subtotal + SHIPPING_FEE,
    status: "Confirmed & Processing",
    date: new Date().toLocaleDateString()
  };

  orders.unshift(newOrder);
  localStorage.setItem("aurelia_orders", JSON.stringify(orders));

  cart = [];
  saveAndRenderCart();
  e.target.reset();
  closeAllModals();

  // Open tracking automatically with the new order ID
  showOrderDetails(newOrder);
  trackingModal.classList.add("open");
  overlay.classList.add("active");
});

// Order Tracking Flow
document.getElementById("trackOrderBtn").addEventListener("click", () => {
  const resultBox = document.getElementById("trackingResult");
  if (orders.length > 0) {
    showOrderDetails(orders[0]);
  } else {
    resultBox.innerHTML = `<p>No recent orders found on this device.</p>`;
  }
  trackingModal.classList.add("open");
  overlay.classList.add("active");
});

document.getElementById("searchOrderBtn").addEventListener("click", () => {
  const queryId = document.getElementById("orderIdInput").value.trim().toUpperCase();
  const found = orders.find((o) => o.id === queryId);
  const resultBox = document.getElementById("trackingResult");

  if (found) {
    showOrderDetails(found);
  } else {
    resultBox.innerHTML = `<p style="color: #dc2626;">Order ID <strong>${queryId || "entered"}</strong> not found.</p>`;
  }
});

function showOrderDetails(order) {
  document.getElementById("trackingResult").innerHTML = `
    <span class="status-badge">${order.status}</span>
    <p><strong>Order ID:</strong> ${order.id}</p>
    <p><strong>Customer:</strong> ${order.customer}</p>
    <p><strong>Total Paid:</strong> ${formatNaira(order.total)} (${order.payment})</p>
    <p><strong>Destination:</strong> ${order.address}</p>
  `;
}

// Initialize
renderProducts();
saveAndRenderCart();