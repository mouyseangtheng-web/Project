// Core UI interactions for the FoodHub website.
const body = document.body;
const themeToggle = document.querySelector('.theme-toggle');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const cartToggle = document.querySelector('.cart-toggle');
const cartSidebar = document.querySelector('.cart-sidebar');
const closeCart = document.querySelector('.close-cart');
const backToTop = document.querySelector('.back-to-top');
const yearEl = document.getElementById('year');

const heroImages = [
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80'
];

function applyTheme(theme) {
  if (theme === 'dark') {
    body.classList.add('dark');
    if (themeToggle) themeToggle.textContent = '☀️';
  } else {
    body.classList.remove('dark');
    if (themeToggle) themeToggle.textContent = '🌙';
  }
  localStorage.setItem('foodhub-theme', theme);
}

function setupTheme() {
  const savedTheme = localStorage.getItem('foodhub-theme') || 'light';
  applyTheme(savedTheme);
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = body.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(nextTheme);
    });
  }
}

function setupMobileMenu() {
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
    document.querySelectorAll('.nav-links a').forEach((link) => {
      link.addEventListener('click', () => navLinks.classList.remove('open'));
    });
  }
}

function setupCartDrawer() {
  if (cartToggle && cartSidebar) {
    cartToggle.addEventListener('click', () => cartSidebar.classList.add('open'));
  }
  if (closeCart && cartSidebar) {
    closeCart.addEventListener('click', () => cartSidebar.classList.remove('open'));
  }
}

function setupRevealAnimations() {
  const revealElements = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach((item) => observer.observe(item));
}

function setupHeroSlider() {
  const heroImage = document.getElementById('heroImage');
  const dots = document.querySelectorAll('.dot');
  if (!heroImage || dots.length === 0) return;

  let index = 0;
  setInterval(() => {
    index = (index + 1) % heroImages.length;
    heroImage.src = heroImages[index];
    dots.forEach((dot) => dot.classList.toggle('active', Number(dot.dataset.index) === index));
  }, 4000);

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      index = Number(dot.dataset.index);
      heroImage.src = heroImages[index];
      dots.forEach((item) => item.classList.toggle('active', Number(item.dataset.index) === index));
    });
  });
}

function setupBackToTop() {
  if (!backToTop) return;
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 500);
  });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

function setupPaymentModal() {
  const checkoutButtons = document.querySelectorAll('.checkout-btn');
  const paymentModal = document.querySelector('.payment-modal');
  const paymentClose = document.querySelector('.payment-close');
  const paymentTotal = document.querySelector('.payment-total strong');
  const paymentForm = document.querySelector('.payment-form');
  const paymentMessage = document.querySelector('.payment-message');

  if (!paymentModal || !paymentForm) return;

  const deliveryAddressInput = paymentForm.querySelector('.delivery-address');

  const cardInputs = Array.from(paymentForm.querySelectorAll('.payment-input'));
  const submitButton = paymentForm.querySelector('button[type="submit"]');

  const paymentMethods = document.createElement('div');
  paymentMethods.className = 'payment-methods';
  paymentMethods.innerHTML = `
    <label class="payment-option">
      <input type="radio" name="paymentMethod" value="card" checked />
      <span>Card</span>
    </label>
    <label class="payment-option">
      <input type="radio" name="paymentMethod" value="qr" />
      <span>QR Code</span>
    </label>
    <label class="payment-option">
      <input type="radio" name="paymentMethod" value="delivery" />
      <span>Delivery</span>
    </label>
  `;

  const cardFieldsContainer = document.createElement('div');
  cardFieldsContainer.className = 'payment-card-fields';
  cardInputs.forEach((input) => cardFieldsContainer.appendChild(input));

  paymentForm.insertBefore(paymentMethods, paymentForm.firstChild);
  paymentForm.insertBefore(cardFieldsContainer, submitButton);

  const qrSection = document.createElement('div');
  qrSection.className = 'qr-section hidden';
  qrSection.innerHTML = `
    <div class="qr-code">
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=FoodHub%20Order%20Payment" alt="QR Code for payment" />
    </div>
    <p>Scan this QR code to pay instantly with your banking app.</p>
  `;

  const deliverySection = document.createElement('div');
  deliverySection.className = 'delivery-section hidden';
  deliverySection.innerHTML = `
    <p class="delivery-note">Delivery selected. Pay with cash on delivery or confirm your order after checkout.</p>
  `;

  paymentForm.insertBefore(qrSection, submitButton);
  paymentForm.insertBefore(deliverySection, submitButton);

  const paymentMethodInputs = paymentMethods.querySelectorAll('input[name="paymentMethod"]');
  const paymentOptionLabels = paymentMethods.querySelectorAll('.payment-option');

  const updatePaymentMethod = () => {
    const selectedMethod = paymentForm.querySelector('input[name="paymentMethod"]:checked')?.value || 'card';
    cardFieldsContainer.classList.toggle('hidden', selectedMethod !== 'card');
    cardInputs.forEach((input) => {
      input.disabled = selectedMethod !== 'card';
      input.required = selectedMethod === 'card';
    });

    if (deliveryAddressInput) {
      deliveryAddressInput.classList.toggle('hidden', selectedMethod !== 'delivery');
      deliveryAddressInput.disabled = selectedMethod !== 'delivery';
      deliveryAddressInput.required = selectedMethod === 'delivery';
    }

    qrSection.classList.toggle('hidden', selectedMethod !== 'qr');
    deliverySection.classList.toggle('hidden', selectedMethod !== 'delivery');

    if (submitButton) {
      submitButton.textContent =
        selectedMethod === 'card'
          ? 'Pay Now'
          : selectedMethod === 'qr'
          ? 'Confirm QR'
          : 'Confirm Delivery';
    }

    paymentOptionLabels.forEach((label) => {
      const input = label.querySelector('input[name="paymentMethod"]');
      label.classList.toggle('selected', input?.checked);
    });
  };

  paymentMethodInputs.forEach((input) => input.addEventListener('change', updatePaymentMethod));

  const updateTotal = () => {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    if (paymentTotal) paymentTotal.textContent = `$${total.toFixed(2)}`;
  };

  checkoutButtons.forEach((button) => {
    button.addEventListener('click', () => {
      updateTotal();
      if (paymentMessage) {
        paymentMessage.textContent = '';
        paymentMessage.classList.remove('error', 'success');
      }
      updatePaymentMethod();
      paymentModal.classList.remove('hidden');
      paymentModal.setAttribute('aria-hidden', 'false');
    });
  });

  paymentClose.addEventListener('click', () => {
    paymentModal.classList.add('hidden');
    paymentModal.setAttribute('aria-hidden', 'true');
  });

  paymentForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const selectedMethod = paymentForm.querySelector('input[name="paymentMethod"]:checked')?.value || 'card';

    if (selectedMethod === 'card') {
      const inputs = cardInputs.filter((input) => !input.disabled);
      if (inputs.some((input) => !input.value.trim())) {
        if (paymentMessage) {
          paymentMessage.textContent = 'Please complete all payment fields.';
          paymentMessage.classList.add('error');
        }
        return;
      }
    }

    if (selectedMethod === 'delivery') {
      if (deliveryAddressInput && !deliveryAddressInput.value.trim()) {
        if (paymentMessage) {
          paymentMessage.textContent = 'Please enter a delivery address.';
          paymentMessage.classList.add('error');
        }
        return;
      }
    }

    if (paymentMessage) {
      paymentMessage.textContent =
        selectedMethod === 'qr'
          ? 'QR payment confirmed! Your order is being processed.'
          : selectedMethod === 'delivery'
          ? 'Delivery selected! Your order will arrive soon.'
          : 'Payment successful! Thank you for your order.';
      paymentMessage.classList.remove('error');
      paymentMessage.classList.add('success');
    }

    setTimeout(() => {
      paymentModal.classList.add('hidden');
      paymentModal.setAttribute('aria-hidden', 'true');
      cart = [];
      saveCart();
      renderCart();
      if (paymentMessage) {
        paymentMessage.textContent = '';
        paymentMessage.classList.remove('success');
      }
    }, 1400);
  });
}

function setYear() {
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

setupTheme();
setupMobileMenu();
setupCartDrawer();
setupRevealAnimations();
setupHeroSlider();
setupBackToTop();
setupPaymentModal();
setYear();
