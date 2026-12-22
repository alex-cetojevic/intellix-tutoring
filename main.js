// Mobile menu: a full-screen panel opened by the header button.
// While it is open the rest of the page is inert, so focus stays inside the panel.
(function () {
  const menu = document.getElementById('mobileMenu');
  const openBtn = document.getElementById('hamburger');
  const closeBtn = document.getElementById('menuClose');
  if (!menu || !openBtn || !closeBtn) return;
  function setOpen(open) {
    menu.hidden = !open;
    openBtn.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('menu-open', open);
    for (const el of document.body.children) {
      if (el !== menu && el.tagName !== 'SCRIPT') el.inert = open;
    }
    (open ? closeBtn : openBtn).focus();
  }
  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  // The booking button points at the letter on the same page: close the panel, then let it scroll there
  menu.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) setOpen(false);
  });
  // Leaving the phone layout with the menu open (rotation, resize) closes it
  window.matchMedia('(min-width: 761px)').addEventListener('change', (e) => {
    if (e.matches && !menu.hidden) setOpen(false);
  });
})();

// Contact card: the main button opens the visitor's own email app. "Copy" puts the address on the
// clipboard for visitors with no email app set up. If the clipboard is blocked, the address is on screen.
(function () {
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.textContent;
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); } catch { return; }
      btn.textContent = btn.dataset.done || label;
      setTimeout(() => { btn.textContent = label; }, 2000);
    });
  });
})();

// GA4 conversion events, sent only once the visitor has accepted analytics (see the consent
// banner below). Everything is delegated, so no per-page markup is needed:
//   contact_whatsapp / contact_email / contact_phone: click on a wa.me / mailto: / tel: link
//   cta_click: click on a primary button (Book a call etc.), with its text and target
// Every event also carries page_language (en or it), so English and Italian pages can be compared.
(function () {
  function track(name, params) {
    if (window.analytics && window.analytics.loaded) {
      window.gtag('event', name, Object.assign({ page_language: document.documentElement.lang }, params));
    }
  }
  const page = () => location.pathname;

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('https://wa.me/')) track('contact_whatsapp', { page_path: page() });
    else if (href.startsWith('mailto:')) track('contact_email', { page_path: page() });
    else if (href.startsWith('tel:')) track('contact_phone', { page_path: page() });
    if (a.classList.contains('btn-primary')) {
      track('cta_click', { cta_text: a.textContent.trim(), cta_target: href, page_path: page() });
    }
  }, { passive: true });
})();

// Analytics consent. The banner shows until the visitor accepts or declines, and "Cookie
// settings" in the footer brings it back. Accept loads Google Analytics (head.html).
// Decline, or a later change of mind, switches it off and removes its cookies.
// On phones the banner covers the contact bar. A visitor who scrolls past one screen without choosing
// gets the bar instead. That is not a choice: nothing is stored, analytics stays off, and the banner
// is back on the next page.
(function () {
  const banner = document.getElementById('consent');
  if (!banner || !window.analytics) return;
  const KEY = 'analyticsConsent';
  // If storage is blocked there is nowhere to keep a choice, so treat it as declined.
  const stored = () => { try { return localStorage.getItem(KEY); } catch { return 'no'; } };
  const show = (on) => {
    banner.hidden = !on;
    document.documentElement.classList.toggle('consent-open', on);
  };
  function switchOff() {
    window['ga-disable-G-7RMPQWV1JF'] = true;
    const hosts = ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')];
    for (const part of document.cookie.split('; ')) {
      const name = part.split('=')[0];
      if (!name.startsWith('_ga')) continue;
      for (const host of hosts) document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + host;
    }
  }

  const phone = window.matchMedia('(max-width: 760px)');
  function makeRoom() {
    if (!phone.matches || window.scrollY < window.innerHeight || banner.contains(document.activeElement)) return;
    window.removeEventListener('scroll', makeRoom);
    show(false);
  }
  if (!stored()) {
    show(true);
    if (document.getElementById('ctaBar')) window.addEventListener('scroll', makeRoom, { passive: true });
  }
  banner.addEventListener('click', (e) => {
    const choice = e.target.closest('[data-consent]');
    if (!choice) return;
    window.removeEventListener('scroll', makeRoom);
    try { localStorage.setItem(KEY, choice.dataset.consent); } catch { /* storage blocked */ }
    show(false);
    if (choice.dataset.consent === 'yes') {
      window['ga-disable-G-7RMPQWV1JF'] = false;
      window.analytics.load();
    } else switchOff();
  });
  const reopen = document.getElementById('consentOpen');
  if (reopen) reopen.addEventListener('click', () => {
    window.removeEventListener('scroll', makeRoom);
    show(true);
    banner.querySelector('button').focus();
  });
})();
