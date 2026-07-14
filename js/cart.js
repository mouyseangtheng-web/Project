// Shopping cart logic with LocalStorage support.
const STORAGE_KEY = 'foodhub-cart';
const cartItemsEl = document.querySelector('.cart-items');
const cartCountEl = document.querySelector('.cart-count');
const cartTotalEl = document.querySelector('.cart-total span');
const clearCartBtn = document.querySelector('.clear-cart');
let cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

function updateCartBadge() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (cartCountEl) cartCountEl.textContent = count;
}

function renderCart() {
  if (!cartItemsEl) return;
  cartItemsEl.innerHTML = '';

  if (cart.length === 0) {
    cartItemsEl.innerHTML = '<p class="empty-cart">Your cart is empty.</p>';
    if (cartTotalEl) cartTotalEl.textContent = '$0.00';
    updateCartBadge();
    return;
  }

  cart.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div>
        <strong>${item.name}</strong>
        <p>$${(item.price * item.quantity).toFixed(2)}</p>
        <div class="cart-item-actions">
          <button data-action="decrease" data-name="${item.name}">−</button>
          <span>${item.quantity}</span>
          <button data-action="increase" data-name="${item.name}">+</button>
        </div>
      </div>
      <button class="close-cart" data-action="remove" data-name="${item.name}">✕</button>
    `;
    cartItemsEl.appendChild(row);
  });

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if (cartTotalEl) cartTotalEl.textContent = `$${total.toFixed(2)}`;
  updateCartBadge();
}

function addToCart(item) {
  const existing = cart.find((entry) => entry.name === item.name);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...item, quantity: 1 });
  }
  saveCart();
  renderCart();
  document.querySelector('.cart-sidebar')?.classList.add('open');
}

function changeQuantity(name, action) {
  cart = cart
    .map((item) => {
      if (item.name !== name) return item;
      if (action === 'increase') item.quantity += 1;
      if (action === 'decrease') item.quantity = Math.max(1, item.quantity - 1);
      return item;
    })
    .filter((item) => item.quantity > 0);
  saveCart();
  renderCart();
}

function removeItem(name) {
  cart = cart.filter((item) => item.name !== name);
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

document.addEventListener('click', (event) => {
  const addButton = event.target.closest('.add-cart-btn');
  if (addButton) {
    const card = addButton.closest('.food-card');
    if (!card) return;
    addToCart({
      name: card.dataset.name,
      price: Number(card.dataset.price),
      category: card.dataset.category,
      image: card.querySelector('img')?.src || ''
    });
  }

  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const { action, name } = actionButton.dataset;
  if (action === 'increase' || action === 'decrease') changeQuantity(name, action);
  if (action === 'remove') removeItem(name);
});

if (clearCartBtn) clearCartBtn.addEventListener('click', clearCart);

renderCart();
