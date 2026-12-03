// BR Code.ai: the page's finishing motion.
// 1. Headings, cards and frames below the first screen rise into place (a lift, a fade, a soft focus pull)
//    as they come on screen, staggered among siblings. What is on screen at load never moves.
// 2. Each service in #services lights its stage in the pipeline diagram while it is hovered or focused.
// Under reduced motion nothing moves; the diagram link still works (it is a highlight, not a motion).
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const SEL = [
  'main > section:not(.hero) .section-head',
  'main > section:not(.hero) .card',
  'main > section:not(.hero) .app.ui',
  'main > section:not(.hero) .svc__panel',
  '.svc-item', '.t-card', '.faq__photo',
].join(', ');

if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; io.unobserve(el);
    el.classList.add('is-in');
    // hand the element back to the hover layer once it has landed
    const d = parseFloat(getComputedStyle(el).getPropertyValue('--lux-d')) || 0;
    setTimeout(() => el.classList.remove('lux', 'is-in'), 1100 + d);
  }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });

  const vh = innerHeight;
  document.querySelectorAll(SEL).forEach(el => {
    if (el.getBoundingClientRect().top < vh) return;
    const sibs = [...el.parentElement.children].filter(c => c.matches(SEL));
    el.style.setProperty('--lux-d', `${Math.min(Math.max(sibs.indexOf(el), 0), 5) * 90}ms`);
    el.classList.add('lux'); io.observe(el);
  });
}

// 3. The virtual try-on card: Apparel recolours the jacket, Eyewear re-tints the lenses. A swatch sets the
//    colour; left alone on screen, the card walks through the colours and switches mode on its own.
const vt = document.querySelector('[data-tryon]');
if (vt) {
  const LOOKS = {
    apparel: [['Signal red', 0, 1], ['Navy', 200, 0.7], ['Forest', 120, 0.55], ['Graphite', 0, 0.06]],
    eyewear: [['Green mirror', '#2fae6a'], ['Amber', '#d98a2b'], ['Rose', '#d8577a'], ['Smoke', '#1c1c1c']],
  };
  const sw = [...vt.querySelectorAll('[data-vt-sw]')], name = vt.querySelector('[data-vt-name]');
  const SW = { apparel: ['#c8261c', '#2f4a7a', '#3e5a3a', '#2a2624'], eyewear: ['#2fae6a', '#d98a2b', '#d8577a', '#1c1c1c'] };
  let mode = 'apparel', idx = 0, auto = !reduce, timer;
  const show = () => {
    vt.dataset.mode = mode;
    vt.querySelectorAll('[data-vt-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.vtMode === mode)));
    sw.forEach((b, k) => { b.style.setProperty('--sw', SW[mode][k]); b.setAttribute('aria-pressed', String(k === idx)); b.querySelector('.sr-only').textContent = LOOKS[mode][k][0]; });
    if (mode === 'apparel') { const [n, hue, sat] = LOOKS.apparel[idx]; vt.style.setProperty('--vt-hue', hue + 'deg'); vt.style.setProperty('--vt-sat', sat); vt.classList.toggle('is-recolour', idx > 0); name.textContent = 'Field jacket · ' + n; }
    else { const [n, c] = LOOKS.eyewear[idx]; vt.style.setProperty('--vt-lens', c); vt.classList.toggle('is-recolour', false); vt.classList.toggle('is-tint', idx > 0); name.textContent = 'Square frame · ' + n + ' lens'; }
    if (mode === 'apparel') vt.classList.remove('is-tint');
  };
  const step = () => { idx = (idx + 1) % 4; if (idx === 0) mode = mode === 'apparel' ? 'eyewear' : 'apparel'; show(); };
  vt.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    auto = false; clearInterval(timer);
    if (b.dataset.vtMode) { mode = b.dataset.vtMode; idx = 0; } else if (b.dataset.vtSw) idx = +b.dataset.vtSw;
    show();
  });
  // the jacket's matte, taken from the photograph itself: its strongly red pixels below the face
  // (so the lips and the skin of the hand stay as they are) become the mask the recolour shows through
  const jk = vt.querySelector('.vt__jacket');
  const matte = () => {
    try {
      const w = 240, h = Math.round(w * jk.naturalHeight / jk.naturalWidth), c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(jk, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const y = (i / 4 / w) | 0, r = p[i], g = p[i + 1], b = p[i + 2];
        const red = y > h * 0.55 && r > 70 && r > g * 1.7 && r > b * 1.5;
        p[i] = p[i + 1] = p[i + 2] = 255; p[i + 3] = red ? 255 : 0;
      }
      x.putImageData(d, 0, 0);
      const url = `url(${c.toDataURL()})`;
      jk.style.maskImage = jk.style.webkitMaskImage = url;
      vt.classList.add('has-matte');
    } catch (err) { /* no matte, no recolour: the photograph stays as shot */ }
  };
  if (jk.complete && jk.naturalWidth) matte(); else jk.addEventListener('load', matte, { once: true });
  show();
  if (auto && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting && auto) timer = setInterval(() => { if (!document.hidden) step(); }, 2600); }, { threshold: 0.3 }).observe(vt);
}

// 4. The glass railing designer: glass and handrail buttons restyle the 3D railing, the name and the price
const rl = document.querySelector('[data-railing]');
if (rl) {
  const panel = rl, st = { glass: 'clear', rail: 'steel' };
  const GLASS = { clear: ['Clear glass', 0], bronze: ['Bronze glass', 260], frosted: ['Frosted glass', 180] };
  const RAIL = { steel: ['steel rail', 0], black: ['black rail', 90], brass: ['brass rail', 320] };
  const spec = () => {
    panel.dataset.glass = st.glass; panel.dataset.rail = st.rail;
    rl.querySelector('[data-pd-name]').textContent = `${GLASS[st.glass][0]} · ${RAIL[st.rail][0]} · 4 panels`;
    rl.querySelector('[data-pd-price]').textContent = '€' + (1940 + GLASS[st.glass][1] + RAIL[st.rail][1]).toLocaleString('en-GB');
    rl.querySelectorAll('[data-pd-glass]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pdGlass === st.glass)));
    rl.querySelectorAll('[data-pd-rail]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pdRail === st.rail)));
  };
  rl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.pdGlass) st.glass = b.dataset.pdGlass; else if (b.dataset.pdRail) st.rail = b.dataset.pdRail; else return; spec(); });
  spec();
}

// 5. AR try-on: the size and the fabric relabel the placed sofa's dimension tag and footprint
const ar = document.querySelector('[data-ar]');
if (ar) {
  const st = { size: '230', fabric: 'boucle' };
  const SIZE = { 190: ['1.90 m', '1.90 × 0.90 m'], 230: ['2.30 m', '2.30 × 0.94 m'] };
  const show = () => {
    const fab = ar.querySelector(`[data-ar-fabric="${st.fabric}"]`)?.title ?? '';
    ar.querySelector('[data-ar-label]').textContent = `${SIZE[st.size][0]} · ${fab}`;
    ar.querySelector('[data-ar-dim]').textContent = SIZE[st.size][1];
    ar.dataset.size = st.size;
    ar.querySelectorAll('[data-ar-size]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.arSize === st.size)));
    ar.querySelectorAll('[data-ar-fabric]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.arFabric === st.fabric)));
  };
  ar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.arSize) st.size = b.dataset.arSize; else if (b.dataset.arFabric) st.fabric = b.dataset.arFabric; else return; show(); });
  show();
}

const svc = document.getElementById('services');
if (svc) {
  const light = (item, on) => {
    const names = item.dataset.node.split(',');
    svc.querySelectorAll('.dg-node').forEach(n => {
      const label = n.textContent.trim();
      if (names.some(x => label.startsWith(x))) n.classList.toggle('is-lit', on);
    });
    svc.classList.toggle('is-tracing', on);
  };
  svc.querySelectorAll('.svc-item[data-node]').forEach(it => {
    it.addEventListener('pointerenter', () => light(it, true));
    it.addEventListener('pointerleave', () => light(it, false));
    it.addEventListener('focus', () => light(it, true));
    it.addEventListener('blur', () => light(it, false));
  });
}
