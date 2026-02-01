/* ============================================
   VibeShield Cases – Main Script
   ============================================ */

(function () {
  'use strict';

  // ----- Navbar scroll effect -----
  const navbar = document.getElementById('navbar');
  if (navbar) {
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const scroll = window.scrollY;
      if (scroll > 80) navbar.classList.add('scrolled');
      else navbar.classList.remove('scrolled');
      lastScroll = scroll;
    });
  }

  // ----- Mobile menu -----
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('active');
      document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navLinks.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // ----- Scroll-triggered animations -----
  const animateOnScroll = () => {
    const elements = document.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    elements.forEach((el) => observer.observe(el));
  };
  animateOnScroll();

  // ----- Counter animation for stats -----
  const animateCounter = (el, target, duration = 2000) => {
    const start = 0;
    const startTime = performance.now();
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (target - start) * easeOut);
      el.textContent = current.toLocaleString('en-IN');
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('en-IN');
    };
    requestAnimationFrame(step);
  };

  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-target'), 10);
        animateCounter(el, target, 1800);
        statObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );
  statNumbers.forEach((el) => statObserver.observe(el));

  // ----- Gallery pause on hover -----
  const track = document.querySelector('.gallery-track');
  if (track) {
    track.addEventListener('mouseenter', () => {
      track.style.animationPlayState = 'paused';
    });
    track.addEventListener('mouseleave', () => {
      track.style.animationPlayState = 'running';
    });
  }

  // ----- Product card hover -----
  document.querySelectorAll('.product-card').forEach((card) => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-6px)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)';
    });
  });

  // ----- FAQ accordion -----
  document.querySelectorAll('.faq-question').forEach((q) => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      document.querySelectorAll('.faq-item').forEach((i) => {
        if (i !== item) i.classList.remove('active');
      });
      item.classList.toggle('active');
    });
  });

  // ----- Newsletter form -----
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      const btn = newsletterForm.querySelector('button[type="submit"]');
      const value = input && input.value.trim();
      if (!value) return;
      btn.textContent = 'Subscribing...';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = 'Subscribed!';
        if (input) input.value = '';
        setTimeout(() => {
          btn.textContent = 'Subscribe';
          btn.disabled = false;
        }, 2000);
      }, 800);
    });
  }

  // ----- Contact form -----
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.textContent;
      btn.textContent = 'Sending...';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = 'Message Sent!';
        contactForm.reset();
        setTimeout(() => {
          btn.textContent = originalText;
          btn.disabled = false;
        }, 2500);
      }, 1000);
    });
  }

  // ----- Smooth scroll for anchor links -----
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    const href = anchor.getAttribute('href');
    if (href === '#') return;
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ----- Cart (localStorage) -----
  const CART_KEY = 'vibeshield_cart';

  function getCart() {
    try {
      const data = localStorage.getItem(CART_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartUI();
  }

  function addToCart(item) {
    const cart = getCart();
    const existing = cart.find((i) => i.id === item.id);
    if (existing) {
      existing.quantity = (existing.quantity || 1) + 1;
    } else {
      cart.push({ ...item, quantity: 1 });
    }
    setCart(cart);
  }

  function removeFromCart(id) {
    const cart = getCart().filter((i) => i.id !== id);
    setCart(cart);
  }

  function updateCartUI() {
    const cart = getCart();
    const totalItems = cart.reduce((sum, i) => sum + (i.quantity || 1), 0);
    document.querySelectorAll('.cart-count').forEach((el) => {
      el.textContent = totalItems > 0 ? totalItems : '';
      el.classList.toggle('cart-count-visible', totalItems > 0);
    });
    const drawer = document.getElementById('cart-drawer');
    if (drawer) renderCartDrawerContent(drawer);
  }

  function renderCartDrawerContent(drawer) {
    const itemsEl = drawer.querySelector('.cart-drawer-items');
    const totalEl = drawer.querySelector('.cart-drawer-total');
    const emptyEl = drawer.querySelector('.cart-drawer-empty');
    const cart = getCart();
    if (!itemsEl) return;
    if (cart.length === 0) {
      if (emptyEl) emptyEl.style.display = 'block';
      itemsEl.innerHTML = '';
      if (totalEl) totalEl.closest('.cart-drawer-footer').style.display = 'none';
      return;
    }
    if (emptyEl) emptyEl.style.display = 'none';
    const footer = totalEl && totalEl.closest('.cart-drawer-footer');
    if (footer) footer.style.display = 'block';
    const total = cart.reduce((sum, i) => sum + i.price * (i.quantity || 1), 0);
    if (totalEl) totalEl.textContent = '₹' + total.toLocaleString('en-IN');
    itemsEl.innerHTML = cart
      .map(
        (i) => `
      <div class="cart-drawer-item" data-id="${i.id}">
        <img src="${i.image}" alt="">
        <div class="cart-drawer-item-info">
          <strong>${i.name}</strong>
          <span>₹${(i.price * (i.quantity || 1)).toLocaleString('en-IN')} ${i.quantity > 1 ? '× ' + i.quantity : ''}</span>
        </div>
        <button type="button" class="cart-drawer-remove" aria-label="Remove">×</button>
      </div>`
      )
      .join('');
    itemsEl.querySelectorAll('.cart-drawer-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        removeFromCart(btn.closest('.cart-drawer-item').dataset.id);
      });
    });
  }

  function createCartDrawer() {
    if (document.getElementById('cart-drawer')) return;
    const overlay = document.createElement('div');
    overlay.className = 'cart-drawer-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    const panel = document.createElement('div');
    panel.id = 'cart-drawer';
    panel.className = 'cart-drawer';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Shopping cart');
    panel.innerHTML = `
      <div class="cart-drawer-header">
        <h3>Your Cart</h3>
        <button type="button" class="cart-drawer-close" aria-label="Close cart">×</button>
      </div>
      <p class="cart-drawer-empty" style="display:none; padding: 24px; color: #666;">Your cart is empty.</p>
      <div class="cart-drawer-items"></div>
      <div class="cart-drawer-footer">
        <p><strong>Total: <span class="cart-drawer-total">₹0</span></strong></p>
        <a href="checkout.html" class="btn btn-primary btn-full">Proceed to Checkout</a>
      </div>`;
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) hideCartDrawer();
    });
    panel.querySelector('.cart-drawer-close').addEventListener('click', hideCartDrawer);
    updateCartUI();
  }

  function showCartDrawer() {
    createCartDrawer();
    const overlay = document.querySelector('.cart-drawer-overlay');
    overlay.classList.add('cart-drawer-open');
    overlay.setAttribute('aria-hidden', 'false');
  }

  function hideCartDrawer() {
    const overlay = document.querySelector('.cart-drawer-overlay');
    if (overlay) {
      overlay.classList.remove('cart-drawer-open');
      overlay.setAttribute('aria-hidden', 'true');
    }
  }

  document.querySelectorAll('.cart-trigger').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      showCartDrawer();
    });
  });

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart-btn');
    if (!btn) return;
    e.preventDefault();
    const card = btn.closest('.product-card');
    if (!card) return;
    const name = card.querySelector('h3') && card.querySelector('h3').textContent.trim();
    const priceEl = card.querySelector('.price');
    let price = 349;
    if (priceEl) {
      const match = priceEl.textContent.match(/₹(\d+)/g);
      if (match && match.length >= 1) price = parseInt(match[match.length - 1].replace('₹', ''), 10);
    }
    const img = card.querySelector('.image-wrap img') || card.querySelector('img');
    const image = img && img.src ? img.src : '';
    const id = (name || 'item') + '-' + price + '-' + Math.random().toString(36).slice(2, 8);
    addToCart({ id, name: name || 'Phone Case', price, image });
    showToast('Added to cart');
  });

  function showToast(message) {
    let toast = document.querySelector('.cart-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'cart-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('cart-toast-visible');
    clearTimeout(toast._tid);
    toast._tid = setTimeout(() => toast.classList.remove('cart-toast-visible'), 2500);
  }

  updateCartUI();

  // ----- Nav auth (Login / Sign up / User + Admin + Logout) -----
  // ----- Nav auth (Login / Sign up / User + Admin + Logout) -----
  if (window.VibeShieldAuth) {
    // Attempt to load credentials, but proceed to update UI regardless
    window.VibeShieldAuth.loadCredentialsFromFile().finally(() => {
      const user = window.VibeShieldAuth.getCurrentUser();
      // Update User Icon href
      const userIcon = document.querySelector('a[aria-label="Account"]');
      if (userIcon) {
        if (user) {
          // If admin, go to admin panel, else go to orders/profile
          userIcon.href = user.role === 'admin' ? 'admin.html' : 'orders.html';
          userIcon.setAttribute('title', `Logged in as ${user.username}`);
        } else {
          userIcon.href = 'login.html';
          userIcon.removeAttribute('title');
        }
      }

      // Handle Logout logic if we are on a page with logout link (like orders/admin)
      // or if we decide to add a dropdown later. For now, we trust the pages to have their own logout buttons.
      document.querySelectorAll('.nav-logout-link').forEach((el) => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          window.VibeShieldAuth.logout();
          window.location.href = 'index.html';
        });
      });
    });
  }

  // ----- Order Success Modal -----
  const params = new URLSearchParams(window.location.search);
  if (params.get('order') === 'success') {
    // Show success modal
    const modal = document.createElement('div');
    modal.className = 'order-success-modal';
    modal.innerHTML = `
      <div class="order-success-content">
        <div class="order-success-icon">🎉</div>
        <h2>Order Placed!</h2>
        <p>Thank you for shopping with VibeShield. Your order has been received.</p>
        <button class="btn btn-primary order-success-close">Continue</button>
      </div>
    `;
    document.body.appendChild(modal);

    // Clean URL
    const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    window.history.pushState({ path: newUrl }, '', newUrl);

    // Close logic
    modal.querySelector('.order-success-close').addEventListener('click', () => {
      modal.remove();
    });

    // Auto close after 5s
    setTimeout(() => {
      if (document.body.contains(modal)) modal.remove();
    }, 5000);
  }

  // ----- Shop sorting -----
  const shopSort = document.querySelector('.shop-sort');
  const shopGrid = document.querySelector('.shop-grid');
  if (shopSort && shopGrid) {
    shopSort.addEventListener('change', () => {
      const value = shopSort.value;
      const cards = Array.from(shopGrid.querySelectorAll('.product-card'));
      cards.sort((a, b) => {
        if (value === 'price-low') {
          return (parseInt(a.dataset.price, 10) || 0) - (parseInt(b.dataset.price, 10) || 0);
        }
        if (value === 'price-high') {
          return (parseInt(b.dataset.price, 10) || 0) - (parseInt(a.dataset.price, 10) || 0);
        }
        if (value === 'newest') {
          return (parseInt(b.dataset.order, 10) || 0) - (parseInt(a.dataset.order, 10) || 0);
        }
        return (parseInt(a.dataset.order, 10) || 0) - (parseInt(b.dataset.order, 10) || 0);
      });
      cards.forEach((c) => shopGrid.appendChild(c));
    });
  }
})();
