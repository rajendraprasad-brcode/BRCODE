// BR Code.ai: the option panels that float inside each 3D viewer, drawn with pmndrs uikit (flexbox UI in WebGL).
//
// A panel never owns any state. It mirrors the tool's own HTML buttons: each 3D chip shows one button's label,
// colour swatch, pressed, disabled and hidden state, and a click on the chip clicks that button. The tool's code
// (js/wardrobe.js and the rest) therefore runs unchanged, and the HTML buttons stay in the page for keyboards and
// screen readers (the CSS for .ui3d-on brings them back on focus). Built by Vite into js/ui3d.js; 'three' comes
// from the page's import map, so the panel draws with the scene's own renderer, after the scene, untouched by
// its ambient occlusion, bloom or tone mapping.
import { PerspectiveCamera, Scene, NoToneMapping } from 'three';
import { Fullscreen, Container, Text, reversePainterSortStable } from '@pmndrs/uikit';
import { forwardHtmlEvents } from '@pmndrs/pointer-events';

const INK = '#f6f2ec', MUTED = '#a8a29a', ACCENT = '#d4af37', ACCENT_INK = '#14110e';
const CHIP = 'rgba(255,255,255,0.075)', CHIP_HOVER = 'rgba(255,255,255,0.16)';
const PANEL = 'rgba(18,16,14,0.84)', EDGE = 'rgba(255,255,255,0.11)';

// uikit's bundled Inter atlas holds printable ASCII only: the page's typography (·, ×, arrows, bouclé) is
// mapped to plain equivalents, accents are dropped, anything else is left out rather than drawn as a box
const MAP = { '·': '/', '×': 'x', '•': '-', '–': '-', '—': '-', '←': '<', '→': '>', '‘': "'", '’': "'", '“': '"', '”': '"', '…': '...', '€': 'EUR ' };
const ascii = s => s.replace(/[·×•–—←→‘’“”…€]/g, c => MAP[c]).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();

const swatchOf = b => (b.classList.contains('chip-sw') ? b.style.getPropertyValue('--sw').trim() || null : null);
function labelOf(b) {
  const parts = [...b.children].filter(c => !c.classList.contains('sr-only')).map(c => c.textContent.trim()).filter(Boolean);
  return ascii(parts.length > 1 ? parts.join(' / ') : b.textContent.trim() || b.getAttribute('aria-label') || '');
}
const textOf = (root, sel) => ascii(sel ? root.querySelector(sel)?.textContent ?? '' : '');

/**
 * Mount a uikit option panel in a Stage (js/stage.js).
 * @param {object} stage   the tool's Stage: renderer, camera, controls, updaters, resizers, draw, wake
 * @param {Element} root   the tool's root element; its buttons are the source of truth
 * @param {object} o
 *   place   'left' | 'right' | 'bottom'   where the panel floats in the viewer
 *   width   panel width in px ('auto' for a bottom bar)
 *   tilt    degrees the panel turns toward the model (a floating card, not a flat overlay)
 *   shift   px the 3D view moves sideways so the model stays centred in the free space
 *   title   selector of an element whose text titles the panel, or a fixed string
 *   groups  [{ label, labelFrom, select, when, column, text }]  one row of chips per group
 *   readouts [{ label, select }]   live figures under the groups (size, code, run length)
 */
export function mountUI3D(stage, root, o) {
  const { renderer } = stage, canvas = renderer.domElement;
  renderer.localClippingEnabled = true;
  const scene = new Scene(), cam = new PerspectiveCamera(32, 1, 0.1, 20);
  scene.add(cam);

  const place = o.place ?? 'left', inset = o.inset ?? 18;
  const fs = new Fullscreen(renderer, {
    distanceToCamera: 4, padding: inset, flexDirection: 'row',
    justifyContent: place === 'right' ? 'flex-end' : place === 'bottom' ? 'center' : 'flex-start',
    alignItems: place === 'bottom' ? 'flex-end' : 'center',
  });
  cam.add(fs);

  // the pointer: over the panel, the orbit lets go so a click is a click and not a turn of the model
  let over = false;
  const setOver = v => { over = v; stage.uiOver = v; stage.controls.enabled = !v; canvas.style.cursor = v ? 'default' : ''; };
  const bottom = place === 'bottom';
  const panel = new Container({
    flexDirection: bottom ? 'row' : 'column', flexWrap: bottom ? 'wrap' : 'no-wrap',
    alignItems: bottom ? 'center' : 'stretch', justifyContent: 'center',
    gap: bottom ? 14 : 12, padding: bottom ? 12 : 16, borderRadius: bottom ? 20 : 18,
    backgroundColor: PANEL, borderWidth: 1, borderColor: EDGE,
    width: o.width === 'auto' || o.width == null ? undefined : o.width, maxWidth: '100%', maxHeight: '100%',
    transformRotateY: o.tilt ?? 0, transformRotateX: o.tiltX ?? 0,
    color: INK, fontSize: 13,
    onPointerEnter: () => setOver(true), onPointerLeave: () => setOver(false),
  });
  fs.add(panel);

  let titleText = null;
  if (o.title) {
    titleText = new Text({ text: o.title.startsWith?.('[') ? textOf(root, o.title) : ascii(o.title), fontSize: 12, color: MUTED, fontWeight: 'medium', marginBottom: 2 });
    panel.add(titleText);
  }

  // ---------- chips: one per HTML button
  const chipBase = sw => (sw
    ? { width: 26, height: 26, borderRadius: 13, backgroundColor: sw, borderWidth: 2, cursor: 'pointer' }
    : { height: 30, paddingX: 13, borderRadius: 15, alignItems: 'center', justifyContent: 'center', cursor: 'pointer' });
  function makeChip(b, g) {
    const sw = swatchOf(b);
    const ch = { b, sw, g, key: '' };
    ch.events = {
      onClick: () => { if (!b.disabled) b.click(); poke(900); },
      onPointerEnter: () => b.dispatchEvent(new MouseEvent('mouseenter')),
      onPointerLeave: () => b.dispatchEvent(new MouseEvent('mouseleave')),
    };
    ch.c = new Container({ ...chipBase(sw), ...ch.events });
    if (!sw) { ch.t = new Text({ text: g.text ? ascii(g.text(b)) : labelOf(b), fontSize: 12.5, fontWeight: 'medium', color: INK }); ch.c.add(ch.t); }
    syncChip(ch);
    return ch;
  }
  function syncChip(ch) {
    const { b, sw } = ch;
    const pressed = b.getAttribute('aria-pressed') === 'true';
    const hidden = b.hidden || !!b.closest('[hidden]');
    const off = b.disabled;
    const label = ch.t ? (ch.g.text ? ascii(ch.g.text(b)) : labelOf(b)) : '';
    const key = `${pressed}|${hidden}|${off}|${label}`;
    if (key === ch.key) return; ch.key = key;
    const state = sw
      ? { borderColor: pressed ? ACCENT : 'rgba(255,255,255,0.22)', hover: pressed ? {} : { borderColor: 'rgba(255,255,255,0.6)' } }
      : { backgroundColor: pressed ? ACCENT : CHIP, hover: pressed || off ? {} : { backgroundColor: CHIP_HOVER } };
    ch.c.resetProperties({ ...chipBase(sw), ...ch.events, ...state, display: hidden ? 'none' : 'flex', opacity: off ? 0.35 : 1, cursor: off ? 'default' : 'pointer' });
    if (ch.t) ch.t.setProperties({ text: label, color: pressed ? ACCENT_INK : INK });
  }

  // ---------- groups: a small caption and a row (or a column) of chips
  const groups = (o.groups ?? []).map(g => {
    const box = new Container({ flexDirection: 'column', gap: 6 });
    const cap = g.label || g.labelFrom ? new Text({ text: (g.label ? ascii(g.label) : textOf(root, g.labelFrom)).toUpperCase(), fontSize: 10, letterSpacing: 0.9, color: MUTED, fontWeight: 'medium' }) : null;
    if (cap) box.add(cap);
    const row = new Container({ flexDirection: g.column ? 'column' : 'row', flexWrap: g.column ? 'no-wrap' : 'wrap', gap: g.column ? 4 : 6, alignItems: g.column ? 'stretch' : 'center' });
    box.add(row); panel.add(box);
    return { ...g, box, cap, row, chips: [] };
  });
  function syncGroup(g) {
    const btns = [...root.querySelectorAll(g.select)];
    if (btns.length !== g.chips.length || btns.some((b, i) => g.chips[i].b !== b)) {
      g.chips.forEach(ch => { g.row.remove(ch.c); ch.c.dispose(); });
      g.chips = btns.map(b => makeChip(b, g));
      g.chips.forEach(ch => g.row.add(ch.c));
    } else g.chips.forEach(syncChip);
    if (g.labelFrom && g.cap) g.cap.setProperties({ text: textOf(root, g.labelFrom).toUpperCase() });
    const shown = (g.when ? g.when() : true) && g.chips.some(ch => !(ch.b.hidden || ch.b.closest('[hidden]')));
    g.box.setProperties({ display: shown ? 'flex' : 'none' });
  }

  // ---------- readouts: label on the left, the live figure on the right
  let reads = [];
  if (o.readouts?.length) {
    const box = new Container({ flexDirection: 'column', gap: 4, paddingTop: 10, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.09)' });
    reads = o.readouts.map(r => {
      const line = new Container({ flexDirection: 'row', justifyContent: 'space-between', gap: 12 });
      const v = new Text({ text: textOf(root, r.select), fontSize: 12, color: INK, fontWeight: 'medium' });
      line.add(new Text({ text: r.label, fontSize: 12, color: MUTED })); line.add(v); box.add(line);
      return { ...r, v, last: '' };
    });
    panel.add(box);
  }

  function sync() {
    groups.forEach(syncGroup);
    reads.forEach(r => { const t = textOf(root, r.select); if (t !== r.last) { r.last = t; r.v.setProperties({ text: t }); } });
    if (titleText && o.title.startsWith?.('[')) titleText.setProperties({ text: textOf(root, o.title) });
  }

  // ---------- the loop: events in, layout, then the panel drawn over the finished frame
  const fwd = forwardHtmlEvents(canvas, () => cam, scene);
  let until = performance.now() + 8000; // the first seconds: the font arrives and the layout settles
  const poke = (ms = 700) => { until = Math.max(until, performance.now() + ms); stage.wake(); };
  stage.updaters.add((dt, now) => { fwd.update(); fs.update(dt * 1000); return now < until; });
  ['pointermove', 'pointerdown', 'pointerup', 'pointerleave'].forEach(t => canvas.addEventListener(t, () => poke(), { passive: true }));
  canvas.addEventListener('pointerleave', () => over && setOver(false));

  const draw0 = stage.draw.bind(stage);
  stage.draw = () => {
    draw0();
    const r = renderer, ac = r.autoClear, tm = r.toneMapping;
    r.setRenderTarget(null); r.autoClear = false; r.toneMapping = NoToneMapping;
    r.setTransparentSort(reversePainterSortStable);
    r.clearDepth(); r.render(scene, cam);
    r.setTransparentSort(null); r.toneMapping = tm; r.autoClear = ac;
  };

  // the 3D view slides over by half the panel, so the model sits in the middle of the free space
  const fit = rect => {
    if (!rect.width || !rect.height) return;
    cam.aspect = rect.width / rect.height; cam.updateProjectionMatrix();
    if (o.shift || o.shiftY) {
      // shift: px to the side (a panel at the left or right); shiftY: px up (a bar along the foot)
      stage.camera.setViewOffset(rect.width, rect.height, -(o.shift ?? 0), o.shiftY ?? 0, rect.width, rect.height);
      // the share of the frame's width left beside the panel: the tool frames its model to fit that
      if (o.shift) stage.freeFrac = Math.max(0.4, (rect.width - 2 * Math.abs(o.shift)) / rect.width);
    }
    o.onFit?.();
    poke();
  };
  stage.resizers.add(fit); fit(stage.el.getBoundingClientRect());

  // the HTML is the source of truth: any change to its buttons or figures re-syncs the panel
  let queued = false;
  new MutationObserver(() => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => { queued = false; sync(); poke(); });
  }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['aria-pressed', 'disabled', 'hidden', 'data-mode'] });

  sync();
  root.classList.add('ui3d-on');
  return { sync, poke, panel };
}
