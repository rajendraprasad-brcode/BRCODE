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
