// Simple header loader: fetches components/header.html and injects it into #site-header
// Chargé sur toutes les pages : mémorise un éventuel lien influenceur ?ref=CODE
// …et compte les arrivées depuis Google, ChatGPT, etc.
// Imports dynamiques : si un bloqueur de publicité refuse l'un de ces fichiers, le menu
// et le compteur du panier continuent de marcher (avant le 14/12/2026, « affiliate.js »
// était bloqué par les bloqueurs de pub et cassait le panier).
import('/public/js/parrainage.js').then((m) => m.captureReferralFromUrl()).catch(() => {});
import('/public/js/provenance.js').then((m) => m.suivreSource()).catch(() => {});

async function loadHeader() {
  const placeholder = document.getElementById('site-header');
  if (!placeholder) {
    console.error('Header placeholder #site-header not found in DOM');
    return;
  }

  try {
    // Les pages contiennent déjà l'en-tête (scripts/inline-components.mjs) : le fetch
    // ne sert plus qu'aux pages qui n'auraient que le placeholder vide.
    if (!placeholder.firstElementChild) {
      const headerPath = '/components/header.html';
      const res = await fetch(headerPath);
      if (!res.ok) {
        console.error(`Failed to fetch header: ${res.status} ${res.statusText}. URL attempted: ${headerPath}`);
        return;
      }
      placeholder.innerHTML = await res.text();
    }

    // Attach mobile menu toggle if present
    const btn = placeholder.querySelector('#mobileMenuBtn');
    const menu = placeholder.querySelector('#mobileMenu');
    if (btn && menu) {
      const setOpen = (open) => {
        menu.classList.toggle('hidden', !open);
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      };
      btn.addEventListener('click', () => setOpen(menu.classList.contains('hidden')));
      // Refermer après un choix, avec Échap, ou en touchant ailleurs sur la page
      menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || menu.classList.contains('hidden')) return;
        const focusDansMenu = menu.contains(document.activeElement);
        setOpen(false);
        if (focusDansMenu) btn.focus();
      });
      document.addEventListener('click', (e) => {
        if (!menu.classList.contains('hidden') && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
      });
    }

    // Ensure cart badge exists in injected header (create if missing)
    let badge = document.getElementById('cart-count') || placeholder.querySelector('#cart-count');
    if (!badge) {
      const cartLink = placeholder.querySelector('a[href="panier.html"], a[href="./panier.html"]');
      if (cartLink) {
        // ensure parent is positioned for absolute badge
        cartLink.classList.add('relative');
        badge = document.createElement('span');
        badge.id = 'cart-count';
        badge.className = 'absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[11px] font-bold flex items-center justify-center hidden';
        badge.textContent = '0';
        cartLink.appendChild(badge);
        console.warn('[header-loader] cart badge was missing; created dynamically');
      } else {
        console.warn('[header-loader] cart link not found in injected header; cannot insert badge');
      }
    }

    // Initialize cart badge on page load
    updateCartBadge();

    // Listen for cart updates (from cart.js) and storage events (other tabs)
    window.addEventListener('rr-cart-updated', () => {
      updateCartBadge();
    });
    window.addEventListener('storage', (e) => {
      if (e.key === 'rr_cart') updateCartBadge();
    });
  } catch (err) {
    console.error('Failed to load header component:', err);
  }
}

function updateCartBadge() {
  try {
    const badge = document.getElementById('cart-count');
    if (!badge) return;

    const raw = localStorage.getItem('rr_cart');
    if (!raw) {
      badge.textContent = '0';
      badge.classList.add('hidden');
      return;
    }

    let cart;
    try { cart = JSON.parse(raw); } catch (e) {
      badge.textContent = '0';
      badge.classList.add('hidden');
      return;
    }

    if (!Array.isArray(cart)) {
      badge.textContent = '0';
      badge.classList.add('hidden');
      return;
    }

    const count = cart.reduce((sum, item) => sum + Number(item.qty || item.quantity || 1), 0);
    badge.textContent = count;
    badge.classList.toggle('hidden', count === 0);
  } catch (e) {
    console.error('Failed to update cart badge:', e);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadHeader);
} else {
  loadHeader();
}
