// BR Code.ai: the configurators show what they can do. When one is on screen and the visitor has not touched the
// page yet, it starts its 3D (only that one: the others stay pre-rendered stills) and presses a few of its own
// options in turn (a finish, a door style, a layout), with a "Demo" chip on the frame. The first real click, tap or
// key anywhere stops every demo for good, and the visitor carries on from what is on screen.
// On a phone or touch screen a tap stops it, or a sideways drag on a 3D view; scrolling the page past it does not.
// Off under reduced motion and with ?live.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;
const STEP = 2600, SETTLE = 1600;

// each tour: the configurator, then the options it presses, in order (it loops while on screen)
const TOURS = [
  // the live space designer: open a floor, pick flats, walk through one room by room, back out to the tower,
  // then another floor and flat. [selector, ms] holds a step longer (the walk loads its panoramas, each room settles)
  ['[data-estate]', ['[data-est-floors] [data-floor="9"]', '[data-est-pins] [data-flat="C"]', '[data-est-pins] [data-flat="A"]',
    ['[data-est-card] [data-est-walk]', 4200], ['[data-est-card] [data-spot="dining"]', 3400], ['[data-est-card] [data-spot="kitchen"]', 3400],
    ['[data-est-card] [data-spot="bedroom"]', 3400], ['[data-est-card] [data-spot="balcony"]', 3400], ['[data-est-card] [data-spot="living"]', 3400],
    '[data-est-card] [data-est-back]', '[data-est-card] [data-est-back]', '[data-est-card] [data-est-back]',
    '[data-est-floors] [data-floor="4"]', '[data-est-pins] [data-flat="D"]', '[data-est-card] [data-est-back]', '[data-est-card] [data-est-back]']],
  ['[data-wardrobe]', ['[data-w-finish="walnut"]', '[data-w-style="fluted"]', '[data-w-open]', '[data-w-inside="drawers"]', '[data-w-open]',
    '[data-w-finish="sage"]', '[data-w-handle="knob"]', '[data-w-style="shaker"]', '[data-w-handle="bar"]', '[data-w-finish="oak"]']],
  ['[data-kitchen]', ['[data-k-front="navy"]', '[data-k-top="oak"]', '[data-k-layout="island"]', '[data-k-handle="black"]',
    '[data-k-front="clay"]', '[data-k-layout="l"]', '[data-k-handle="brass"]', '[data-k-top="quartz"]', '[data-k-front="sage"]']],
  ['[data-customizer]', ['[data-c-fabric="boucle"]', '[data-c-part="back"]', '[data-c-fabric="ivory"]', '[data-c-frame="white"]',
    '[data-c-product="sofa"]', '[data-c-fabric="velvet"]', '[data-c-frame="brass"]', '[data-c-product="chair"]', '[data-c-part="seat"]', '[data-c-fabric="navy"]', '[data-c-frame="grey"]']],
  ['[data-railing]', ['[data-pd-glass="bronze"]', '[data-pd-rail="black"]', '[data-pd-glass="frosted"]', '[data-pd-rail="brass"]',
    '[data-pd-glass="clear"]', '[data-pd-rail="steel"]']],
];

// a phone's option sheet scrolls: bring the option the demo presses into its view (the sheet only, never the page)
function reveal(b) {
  for (let el = b.parentElement; el && el !== document.body; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if (/(auto|scroll)/.test(cs.overflowX) && el.scrollWidth > el.clientWidth) {
      const r = b.getBoundingClientRect(), q = el.getBoundingClientRect();
      if (r.left < q.left || r.right > q.right) el.scrollBy({ left: r.left - q.left - (q.width - r.width) / 2, behavior: 'smooth' });
    }
    if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight) {
      const r = b.getBoundingClientRect(), q = el.getBoundingClientRect();
      if (r.top < q.top + 56 || r.bottom > q.bottom) el.scrollBy({ top: r.top - q.top - 64, behavior: 'smooth' });
      break;
    }
  }
}

function init() {
  if (reduce || new URLSearchParams(location.search).has('live') || !('IntersectionObserver' in window)) return;
  const tours = [];
  let stopped = false;
  const stopAll = () => { stopped = true; tours.forEach(t => t.stop()); };
  // a real action anywhere ends the demos (scrolling does not: the visitor is still looking)
  const SCROLL_KEYS = new Set(['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', ' ', 'Shift', 'Tab']);
  // a finger on the page may only be scrolling: a tap (a click) or a sideways drag on a 3D view is the real action
  let t0 = null;
  addEventListener('pointerdown', e => {
    if (!e.isTrusted) return;
    if (e.pointerType === 'touch') { t0 = e.target.closest?.('.viewer') ? { x: e.clientX, y: e.clientY } : null; return; }
    stopAll();
  }, { capture: true, passive: true });
  addEventListener('pointermove', e => {
    if (!t0 || !e.isTrusted) return;
    const dx = Math.abs(e.clientX - t0.x), dy = Math.abs(e.clientY - t0.y);
    if (dx > 12 && dx > dy) { t0 = null; stopAll(); } else if (dy > 12) t0 = null;
  }, { capture: true, passive: true });
  // folding the phone's option sheet or opening the view full screen only makes room to watch
  addEventListener('click', e => { if (e.isTrusted && !e.target.closest?.('.sheet-toggle, .full-toggle')) stopAll(); }, { capture: true });
  addEventListener('keydown', e => { if (e.isTrusted && !SCROLL_KEYS.has(e.key)) stopAll(); }, { capture: true });

  for (const [sel, steps] of TOURS) {
    const app = document.querySelector(sel); if (!app) continue;
    const frame = app.querySelector('.app__pane--open') || app;
    const chip = document.createElement('p');
    chip.className = 'demo-chip'; chip.setAttribute('aria-hidden', 'true');
    chip.innerHTML = touch ? '<i></i>Demo · tap to take over' : '<i></i>Demo · click anything to take over';
    frame.appendChild(chip);
    let k = 0, timer = 0, seen = 0, booted = false, onScreen = false;
    const press = () => {
      timer = 0; if (stopped || !onScreen) return;
      let b = null, wait = STEP;
      for (let n = 0; n < steps.length && !b; n++) {
        const [sel, ms] = Array.isArray(steps[k]) ? steps[k] : [steps[k], STEP];
        const c = app.querySelector(sel); k = (k + 1) % steps.length; if (c && !c.hidden) { b = c; wait = ms; }
      }
      if (b) {
        reveal(b);
        b.classList.add('is-demo-press'); setTimeout(() => b.classList.remove('is-demo-press'), 700);
        b.click();
      }
      timer = setTimeout(press, wait);
    };
    const t = {
      stop() { clearTimeout(timer); timer = 0; clearTimeout(seen); app.classList.remove('is-demo'); },
    };
    tours.push(t);
    new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (stopped) return;
      if (!onScreen) { t.stop(); return; }
      // on screen for a moment: start this configurator's 3D (its own first-use boot) and begin the tour
      seen = setTimeout(() => {
        if (stopped || !onScreen) return;
        if (!booted) { booted = true; app.dispatchEvent(new FocusEvent('focusin', { bubbles: true })); }
        app.classList.add('is-demo');
        if (!timer) timer = setTimeout(press, SETTLE);
      }, 700);
    }, { threshold: 0.55 }).observe(app);
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
