/* Gemeinsam für alle Seiten: Logo, Navigation, Menü, Scroll-Fortschritt, Reveal, Magnet-Buttons, Spotlight, Toast. */
(function () {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = RR.logo(); });

  const nav = document.getElementById('nav');
  const bar = document.getElementById('progress');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      if (nav) nav.classList.toggle('scrolled', y > 12 || nav.hasAttribute('data-solid'));
      if (bar) bar.style.transform = `scaleX(${h > 0 ? Math.min(1, y / h) : 0})`;
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = document.getElementById('burger'), menu = document.getElementById('menu');
  if (burger && menu) {
    const set = (open, refocus) => {
      if (!open && burger.getAttribute('aria-expanded') !== 'true') return;
      burger.setAttribute('aria-expanded', String(open));
      document.querySelectorAll('main, footer').forEach((el) => { el.inert = open; });
      if (open) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); }
      else { menu.classList.remove('open'); setTimeout(() => { if (burger.getAttribute('aria-expanded') === 'false') menu.hidden = true; }, 350); }
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => { const a = menu.querySelector('a'); if (a) a.focus(); }, 60);
      else if (refocus) burger.focus();
    };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false, true); });
    matchMedia('(min-width: 921px)').addEventListener('change', (e) => { if (e.matches) set(false); });
  }

  /* Elemente einblenden, sobald sie ins Bild kommen */
  window.RRreveal = (root) => {
    const els = (root || document).querySelectorAll('.rv:not(.in)');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((e) => io.observe(e));
  };
  RRreveal();

  /* Magnetische Buttons und Spotlight auf Karten, nur mit Maus */
  if (fine && !reduce) {
    document.addEventListener('pointermove', (e) => {
      const m = e.target.closest('.mag');
      document.querySelectorAll('.mag').forEach((b) => { if (b !== m) { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); } });
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.setProperty('--bx', ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px');
        m.style.setProperty('--by', ((e.clientY - r.top - r.height / 2) * 0.32).toFixed(1) + 'px');
      }
      const s = e.target.closest('.spot');
      if (s) { const r = s.getBoundingClientRect(); s.style.setProperty('--mx', (e.clientX - r.left) + 'px'); s.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
    }, { passive: true });
  }

  const toast = document.getElementById('toast');
  let tt;
  window.RRtoast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(tt);
    tt = setTimeout(() => toast.classList.remove('show'), 1800);
  };
  /* Animierte Siegel nur laufen lassen, wenn sie sichtbar sind */
  const liveIO = 'IntersectionObserver' in window ? new IntersectionObserver((list) => list.forEach((en) => {
    const svg = en.target;
    if (typeof svg.pauseAnimations !== 'function') return;
    if (en.isIntersecting && !reduce) svg.unpauseAnimations(); else svg.pauseAnimations();
  }), { threshold: 0 }) : null;
  window.RRlive = (root) => {
    (root || document).querySelectorAll('svg.sticker').forEach((svg) => {
      if (!svg.querySelector('animate, animateTransform')) return;
      if (reduce && svg.pauseAnimations) svg.pauseAnimations();
      if (liveIO) liveIO.observe(svg);
    });
  };
  window.RRmotion = { reduce, fine };
})();
