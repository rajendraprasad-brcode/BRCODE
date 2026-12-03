// BR Code.ai, the luxe layer's motion (styles in css/luxe.css). Content never changes here.
// 1. A percentage preloader, once per visit (sessionStorage "lux-loaded").
// 2. The header tightens once the page scrolls; the hero's text drifts up as the stage settles (--hs).
// 3. On a fine pointer: a copper ring cursor that grows over anything clickable, magnetic nav links and
//    buttons, cards that tilt in 3D and light their edge where the cursor is (cards holding a live 3D
//    viewer only light, so dragging the model is never fought).
// 4. A back-to-top button that appears after the first screen, magnetic too.
// Under reduced motion: no preloader, no tilt, no magnet, no drift; the cursor and spotlight stay off.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const EASE = 'cubic-bezier(.16,1,.3,1)';

// ---------- 1. preloader
(function loader() {
  if (reduce || sessionStorage.getItem('lux-loaded')) return;
  sessionStorage.setItem('lux-loaded', '1');
  const el = document.createElement('div');
  el.className = 'lux-loader'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="lux-loader__in"><span class="lux-loader__n">0</span><span class="lux-loader__bar"><i></i></span><span class="lux-loader__l">BR Code.ai</span></div>';
  document.body.appendChild(el);
  const n = el.querySelector('.lux-loader__n'), bar = el.querySelector('i');
  let shown = 0, loaded = document.readyState === 'complete';
  addEventListener('load', () => { loaded = true; }, { once: true });
  const t0 = performance.now();
  (function tick(now) {
    // creeps towards 90 while the page loads, then runs to 100; never longer than 2.4 s
    const cap = loaded || now - t0 > 2400 ? 100 : 90;
    shown += (cap - shown) * (cap === 100 ? 0.16 : 0.035);
    const v = Math.min(100, Math.round(shown + (cap === 100 ? 0.6 : 0)));
    n.textContent = v; bar.style.setProperty('--p', v / 100);
    if (v >= 100) { setTimeout(() => { el.classList.add('is-done'); setTimeout(() => el.remove(), 1000); }, 180); return; }
    requestAnimationFrame(tick);
  })(t0);
})();

// ---------- 2. header and hero choreography
const nav = document.querySelector('.nav');
const hero = document.querySelector('main > .hero');
let ticking = false;
function onScroll() {
  ticking = false;
  const y = scrollY;
  nav?.classList.toggle('is-scrolled', y > 24);
  if (hero && !reduce) hero.style.setProperty('--hs', Math.min(1, Math.max(0, y / (hero.offsetHeight || innerHeight))).toFixed(3));
  top?.classList.toggle('is-on', y > innerHeight * 0.9);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

// ---------- 4. back to top
const top = document.createElement('button');
top.type = 'button'; top.className = 'lux-top'; top.setAttribute('aria-label', 'Back to top');
top.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));
document.body.appendChild(top);
onScroll();

// ---------- 3. cursor, magnets, tilt and spotlight
if (fine && !reduce) {
  const ring = document.createElement('div');
  ring.className = 'lux-cursor is-off'; ring.setAttribute('aria-hidden', 'true');
  document.body.appendChild(ring);
  let x = -100, y = -100, rx = x, ry = y, raf = 0;
  const follow = () => {
    rx += (x - rx) * 0.22; ry += (y - ry) * 0.22;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.3 ? requestAnimationFrame(follow) : 0;
  };
  const HOT = 'a, button, [role="button"], summary, label, input, select, textarea';
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY; ring.classList.remove('is-off');
    ring.classList.toggle('is-hot', !!e.target.closest?.(HOT));
    if (!raf) raf = requestAnimationFrame(follow);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => ring.classList.add('is-off'));
  // over a 3D canvas the ring would hide what is being dragged
  addEventListener('pointerover', e => { if (e.target.closest?.('canvas')) ring.classList.add('is-off'); });

  // magnetic: the element leans a little towards the cursor and springs back
  const magnet = (el, pull) => {
    el.style.transition = `transform .6s ${EASE}`;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width, dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.transform = `translate3d(${dx * pull}px, ${dy * pull * 0.8}px, 0)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  };
  document.querySelectorAll('.nav__link, .nav__links > a, .nav .btn').forEach(el => magnet(el, 10));
  document.querySelectorAll('main .btn, .footer .btn').forEach(el => magnet(el, 14));
  magnet(top, 16);

  // cards: a 3D lean (not on cards with a live viewer) and an edge lit where the cursor is
  document.querySelectorAll('main .card').forEach(card => {
    const spot = document.createElement('span'); spot.className = 'lux-spot'; spot.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
    card.appendChild(spot);
    const live = !!card.querySelector('[data-viewer], canvas, .viewer');
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${px * 100}%`); card.style.setProperty('--my', `${py * 100}%`);
      card.classList.add('is-lit');
      if (!live) card.style.transform = `perspective(1100px) rotateX(${(0.5 - py) * 5}deg) rotateY(${(px - 0.5) * 6}deg) translateY(-2px)`;
    });
    card.addEventListener('pointerleave', () => { card.classList.remove('is-lit'); card.style.transform = ''; });
  });
}
