// BR Code.ai on a phone: every configurator and the tower open as one full-screen 3D view, with their options in a
// frosted sheet floating over its lower part (css/mobile.css). This keeps the 3D model in the open part above
// the sheet: it measures the sheet and sets --view-lift on the tool (the share of the height the picture rises; the
// Stage reads it, js/stage.js), then asks the Stage to glide there ('refit'). The sheet folds down to its title bar
// for a clear view of the model and opens again from the same button.
const mq = matchMedia('(max-width: 639px)');
const GAP = 10; // the sheet floats this far in from the frame's edges

const CHEVRON = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 7.5 6 4l3.5 3.5"/></svg>';

function fit(root, sheet) {
  if (!mq.matches) { root.style.removeProperty('--view-lift'); root.dispatchEvent(new Event('refit')); return; }
  const H = root.clientHeight, S = sheet.offsetHeight; if (!H) return;
  // the model's centre goes to the middle of what the sheet leaves open
  const lift = Math.max(0, Math.min(0.32, (S + GAP) / (2 * H)));
  const was = parseFloat(root.style.getPropertyValue('--view-lift')) || 0;
  if (Math.abs(lift - was) < 0.004) return;
  root.style.setProperty('--view-lift', lift.toFixed(3));
  root.dispatchEvent(new Event('refit'));
}

function sheetToggle(root, bar) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'sheet-toggle';
  const set = min => {
    root.classList.toggle('is-sheet-min', min);
    b.setAttribute('aria-expanded', String(!min));
    b.innerHTML = `<span>${min ? 'Options' : 'Hide'}</span>${CHEVRON}`;
    b.setAttribute('aria-label', min ? 'Show the options' : 'Hide the options to see the model');
  };
  set(false);
  b.addEventListener('click', () => set(!root.classList.contains('is-sheet-min')));
  bar.appendChild(b);
}

function init() {
  const tools = [];
  document.querySelectorAll('.app.ui').forEach(app => {
    const sheet = app.querySelector(':scope > .app__pane--list'); if (!sheet) return;
    const bar = sheet.querySelector('.cfg__bar'); if (bar) sheetToggle(app, bar);
    tools.push([app, sheet]);
  });
  const est = document.querySelector('[data-estate]');
  const card = est?.querySelector('[data-est-card]');
  if (est && card) tools.push([est, card]);
  // the tower's floor strip scrolls sideways on a phone: keep the chosen floor in its middle
  const floors = est?.querySelector('[data-est-floors]');
  if (floors) new MutationObserver(() => {
    const b = floors.querySelector('[aria-pressed="true"]'); if (!b || !mq.matches) return;
    const r = b.getBoundingClientRect(), q = floors.getBoundingClientRect();
    floors.scrollBy({ left: r.left - q.left - (q.width - r.width) / 2, behavior: 'smooth' });
  }).observe(floors, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });

  const ro = new ResizeObserver(es => es.forEach(e => { const t = tools.find(([r, s]) => r === e.target || s === e.target); if (t) fit(...t); }));
  tools.forEach(([r, s]) => { ro.observe(r); ro.observe(s); fit(r, s); });
  mq.addEventListener('change', () => tools.forEach(t => fit(...t)));
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
