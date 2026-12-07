/* ── site config ─────────────────────────────────────────── */
const TOKEN_NAME = 'Bitcoiner';
const TICKER = '$BITCOINER';
const CHAIN = 'Ethereum';
const CONTRACT_ADDRESS = '0x5dfd81f13ed0c2d589ff90c842e4e34319615749'; // empty -> "Coming soon". When set: Buy -> Uniswap, Dexscreener chart button appears.
const BUY_URL = 'https://app.uniswap.org/#/swap?inputCurrency=eth&outputCurrency=0x5dfd81f13ed0c2d589ff90c842e4e34319615749';          // optional override; when empty and CA is set, the Uniswap link below is used
const X_URL = 'https://x.com/Bitcoiner_meme';            // empty -> X buttons are dimmed as "Coming soon"

const UNISWAP_FOR = (ca) => `https://app.uniswap.org/#/swap?inputCurrency=eth&outputCurrency=${ca}`;
const CHART_FOR = (ca) => `https://dexscreener.com/ethereum/${ca}`;

const GALLERY = [
  { src: 'assets/gallery/original.webp', w: 800, h: 800, cap: 'The original sticker' },
  { src: 'assets/gallery/eth-glow.webp', w: 1280, h: 720, cap: 'Floating over Ethereum' },
  { src: 'assets/gallery/rocket.webp', w: 1280, h: 720, cap: 'Premium seat, no ticket' },
  { src: 'assets/gallery/halo.webp', w: 1024, h: 1024, cap: 'Halo mode' },
];

const TAPE_A = [
  'Higher plane',
  TICKER,
  'Arrow up. Mind still.',
  'Ethereum edition',
  'Above the chart',
  'Floating, not chasing',
];
const TAPE_B = [
  '“Higher plane of bitcoin autism” — Adam Back, on X',
  TICKER + ' · ' + CHAIN,
  'Meme coin · not financial advice',
  'No promises. Just an arrow.',
];

/* ── helpers ─────────────────────────────────────────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);
if (params.has('static')) document.documentElement.classList.add('static');

/* ── config → DOM ────────────────────────────────────────── */
function applyConfig() {
  $$('[data-token]').forEach((e) => (e.textContent = TOKEN_NAME));
  $$('[data-ticker]').forEach((e) => (e.textContent = TICKER));
  $$('[data-chain]').forEach((e) => (e.textContent = CHAIN));

  const hasCA = !!CONTRACT_ADDRESS;
  const short = hasCA ? CONTRACT_ADDRESS.slice(0, 6) + '…' + CONTRACT_ADDRESS.slice(-4) : '';
  ['caValue', 'caValue2'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (hasCA) {
      el.textContent = id === 'caValue' && innerWidth < 560 ? short : CONTRACT_ADDRESS;
      el.title = CONTRACT_ADDRESS;
      el.classList.remove('is-soon');
    } else {
      el.textContent = 'Coming soon';
      el.classList.add('is-soon');
    }
  });
  const copy = $('#caCopy');
  if (copy) {
    copy.disabled = !hasCA;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(CONTRACT_ADDRESS); } catch (_) {
        const t = document.createElement('textarea'); t.value = CONTRACT_ADDRESS; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
      }
      copy.classList.add('done'); setTimeout(() => copy.classList.remove('done'), 1600);
    });
  }

  const buyHref = BUY_URL || (hasCA ? UNISWAP_FOR(CONTRACT_ADDRESS) : '');
  $$('[data-buy]').forEach((a) => {
    const inBar = !!a.closest('.buy-bar');
    const label = $('[data-buy-label]', a);
    if (buyHref) {
      a.href = buyHref; a.target = '_blank'; a.rel = 'noopener';
      if (label) label.textContent = 'Buy on Uniswap';
    } else if (inBar) {
      a.removeAttribute('href'); a.classList.add('is-off', 'is-wait');
      if (label) label.textContent = 'Buy · Coming soon';
    } else {
      a.href = '#buy'; a.removeAttribute('target');
      if (label) label.textContent = 'How to buy';
    }
  });

  const chart = $('[data-chart]');
  if (chart) {
    if (hasCA) { chart.href = CHART_FOR(CONTRACT_ADDRESS); chart.hidden = false; } else chart.hidden = true;
  }
  const warn = $('.warn');
  if (warn && hasCA) warn.hidden = true;

  $$('[data-x]').forEach((a) => {
    const label = $('[data-x-label]', a);
    if (X_URL) { a.href = X_URL; if (label) label.textContent = 'Follow on X'; }
    else {
      a.removeAttribute('href'); a.classList.add('is-off'); a.setAttribute('aria-disabled', 'true');
      if (label) label.textContent = 'X · Coming soon';
      if (!label && a.closest('.foot-links')) a.textContent = 'X · Coming soon';
    }
  });
}

/* ── tapes ───────────────────────────────────────────────── */
function fillTape(el, bits, icon) {
  const one = bits.map((b) => `<span>${b}<svg><use href="#${icon}"/></svg></span>`).join('');
  el.innerHTML = one.repeat(4);
  // two identical halves → seamless -50% loop
  el.innerHTML = one.repeat(2) + one.repeat(2);
}

/* ── gallery + lightbox ──────────────────────────────────── */
function renderGallery() {
  const g = $('#gal');
  g.innerHTML = GALLERY.map((it, i) => `
    <figure class="reveal" data-i="${i}" style="--r:${it.w}/${it.h}" tabindex="0" role="button" aria-label="Zoom: ${it.cap}">
      <img src="${it.src}" alt="${it.cap}" width="${it.w}" height="${it.h}" loading="lazy"/>
      <figcaption>${it.cap}</figcaption>
    </figure>`).join('');
}
function bindLightbox() {
  const lb = $('#lightbox'), img = $('#lbImg'), cap = $('#lbCap');
  const open = (i) => { const it = GALLERY[i]; img.src = it.src; img.alt = it.cap; cap.textContent = it.cap; lb.hidden = false; document.body.style.overflow = 'hidden'; };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
  $('#gal').addEventListener('click', (e) => { const f = e.target.closest('figure'); if (f) open(+f.dataset.i); });
  $('#gal').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { const f = e.target.closest('figure'); if (f) { e.preventDefault(); open(+f.dataset.i); } } });
  $('#lbClose').addEventListener('click', close);
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

/* ── nav ─────────────────────────────────────────────────── */
function bindNav() {
  const b = $('#burger'), l = $('#navLinks');
  b.addEventListener('click', () => { const o = l.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  $$('a', l).forEach((a) => a.addEventListener('click', () => { l.classList.remove('open'); b.setAttribute('aria-expanded', false); }));
}

/* ── reveal on scroll ────────────────────────────────────── */
function bindReveal() {
  const els = $$('.reveal');
  if (reduce || params.has('static') || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) { const d = (en.target.dataset.d || 0); en.target.style.transitionDelay = d + 'ms'; en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach((e, i) => { e.dataset.d = (i % 4) * 90; io.observe(e); });
}

/* ── monk parallax ───────────────────────────────────────── */
function bindParallax() {
  if (reduce) return;
  const art = $('#heroArt'), monk = $('#monk');
  addEventListener('pointermove', (e) => {
    if (innerWidth < 1020) return;
    const x = (e.clientX / innerWidth - 0.5) * 2, y = (e.clientY / innerHeight - 0.5) * 2;
    art.style.transform = `translate(${x * 10}px, ${y * 8}px)`;
  }, { passive: true });
}

/* ── rising arrows background ────────────────────────────── */
function risingArrows() {
  const c = $('#arrows'), ctx = c.getContext('2d');
  let w, h, dpr, items;
  const path = new Path2D('M12 2 4.5 11h4.2v11h6.6V11h4.2z');
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight;
    c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = reduce ? 10 : Math.min(26, Math.floor((w * h) / 52000));
    items = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, s: 0.5 + Math.random() * 1.3, v: 0.25 + Math.random() * 0.6, a: 0.12 + Math.random() * 0.28 }));
    if (reduce) draw(false);
  }
  function draw(move = true) {
    ctx.clearRect(0, 0, w, h);
    for (const it of items) {
      if (move) { it.y -= it.v; if (it.y < -40) { it.y = h + 40; it.x = Math.random() * w; } }
      ctx.save(); ctx.translate(it.x, it.y); ctx.scale(it.s, it.s);
      ctx.globalAlpha = it.a; ctx.fillStyle = '#FF9A1F'; ctx.fill(path); ctx.restore();
    }
    if (move) requestAnimationFrame(() => draw(true));
  }
  addEventListener('resize', resize); resize(); if (!reduce) draw(true);
}

/* ── go ──────────────────────────────────────────────────── */
applyConfig();
fillTape($('#trackA'), TAPE_A, 'i-up');
fillTape($('#trackB'), TAPE_B, 'i-eth');
renderGallery();
bindLightbox();
bindNav();
bindReveal();
bindParallax();
risingArrows();
