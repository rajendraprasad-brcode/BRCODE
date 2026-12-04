// BR Code.ai configurator: a fitted wardrobe in 3D. The buyer sets the bays, the door style, the finish and the
// handles, opens the doors and chooses what goes inside each bay; every change rebuilds the model in place.
import { THREE, Stage, reduce, rbox, at, woodTexture, contactShadow, setPressed, hasWebGL, ui3d, onFirstUse } from './stage.js';

const BAY = 0.6, HGT = 2.3, DEP = 0.6, PLINTH = 0.08, T = 0.019;
const FINISH = {
  oak:      { name: 'Natural oak', code: 'OAK', wood: ['#c49a6c', '#946c44'] },
  walnut:   { name: 'Walnut',      code: 'WAL', wood: ['#5e3d28', '#2f1d12'] },
  sage:     { name: 'Sage matt',   code: 'SAG', color: '#8b9a7e' },
  ivory:    { name: 'Ivory matt',  code: 'IVO', color: '#e8e1d3' },
  charcoal: { name: 'Charcoal',    code: 'CHA', color: '#2f3032' },
};
const STYLE = { flat: { name: 'Flat', code: 'F' }, shaker: { name: 'Shaker', code: 'S' }, fluted: { name: 'Fluted', code: 'R' }, glass: { name: 'Glass', code: 'G' } };
const HANDLE = { bar: { name: 'Brass bar', code: 'B' }, knob: { name: 'Black knob', code: 'K' }, edge: { name: 'Edge grip', code: 'E' } };
const INSIDE = { hang: 'Hanging', shelves: 'Shelves', drawers: 'Drawers', mixed: 'Hang and drawers' };

const state = { bays: 3, style: 'shaker', finish: 'oak', handle: 'bar', inside: ['hang', 'mixed', 'shelves', 'drawers'], bay: 0, open: false, lights: true };

const texCache = {};
function finishMat(key) {
  const f = FINISH[key];
  if (f.wood) { texCache[key] ||= woodTexture({ base: f.wood[0], dark: f.wood[1], repeat: [1, 2] }); texCache[key].rotation = Math.PI / 2; return new THREE.MeshStandardMaterial({ map: texCache[key], roughness: 0.5 }); }
  return new THREE.MeshPhysicalMaterial({ color: f.color, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.35 }); // a satin lacquer
}
const M = {
  carcass: new THREE.MeshStandardMaterial({ color: '#efe8dc', roughness: 0.7 }),
  back: new THREE.MeshStandardMaterial({ color: '#e5ddd0', roughness: 0.85 }),
  brass: new THREE.MeshStandardMaterial({ color: '#c4975a', metalness: 1, roughness: 0.28 }),
  black: new THREE.MeshStandardMaterial({ color: '#161616', metalness: 0.6, roughness: 0.35 }),
  chrome: new THREE.MeshStandardMaterial({ color: '#d9d9d9', metalness: 1, roughness: 0.18 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#3a3430', metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.45, envMapIntensity: 1.5 }),
  alu: new THREE.MeshStandardMaterial({ color: '#2a2724', metalness: 0.8, roughness: 0.35 }),
  led: new THREE.MeshStandardMaterial({ color: '#fff4e0', emissive: '#ffd9a0', emissiveIntensity: 2.4 }),
  shirt: ['#d9cbb6', '#5f6b7a', '#efe9df', '#8c4a35', '#2d3a4a', '#b9a58c'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })),
  box: new THREE.MeshStandardMaterial({ color: '#cdbba0', roughness: 0.9 }),
  wall: new THREE.MeshStandardMaterial({ color: '#d8d0c4', roughness: 0.95 }),
  select: new THREE.MeshBasicMaterial({ color: '#ff6b1a', transparent: true, opacity: 0.16, depthWrite: false }),
};

// what one bay holds inside
function interior(kind, w) {
  const g = new THREE.Group(), iw = w - T * 2, x0 = 0;
  const shelf = y => g.add(at(rbox(iw, T, DEP - 0.06, 0, M.carcass), x0, y, -0.01));
  const rail = y => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, iw - 0.02, 16), M.chrome); r.rotation.z = Math.PI / 2; r.position.set(x0, y, 0); g.add(r); };
  const clothes = (y, len) => { const n = Math.floor((iw - 0.06) / 0.07); for (let k = 0; k < n; k++) { const c = rbox(0.025, len, 0.44, 0.01, M.shirt[k % M.shirt.length]); c.position.set(-iw / 2 + 0.05 + k * 0.07, y - len / 2 - 0.02, 0); c.rotation.y = (k % 2 ? 0.05 : -0.05); g.add(c); } };
  const drawers = (n, y0) => { for (let k = 0; k < n; k++) { const y = y0 + k * 0.2; g.add(at(rbox(iw - 0.01, 0.18, DEP - 0.08, 0.004, M.carcass), x0, y + 0.09, 0.0)); g.add(at(rbox(0.16, 0.012, 0.012, 0, M.brass), x0, y + 0.14, DEP / 2 - 0.035)); } };
  const boxes = y => { g.add(at(rbox(iw * 0.42, 0.2, 0.38, 0.01, M.box), -iw * 0.22, y + 0.1, 0)); g.add(at(rbox(iw * 0.36, 0.16, 0.36, 0.01, M.box), iw * 0.24, y + 0.08, 0)); };
  const top = PLINTH + HGT - 0.4;
  if (kind === 'hang') { shelf(top); boxes(top + T / 2); rail(top - 0.06); clothes(top - 0.06, 1.1); }
  else if (kind === 'shelves') { for (let k = 1; k <= 5; k++) { const y = PLINTH + T + k * 0.36; shelf(y); if (k < 5) for (let s = 0; s < 3; s++) g.add(at(rbox(iw * 0.8, 0.035, 0.3, 0.01, M.shirt[(k + s) % 6]), x0, y + T / 2 + 0.02 + s * 0.037, 0.02)); } }
  else if (kind === 'drawers') { drawers(4, PLINTH + T); shelf(PLINTH + T + 0.84); for (let k = 1; k <= 3; k++) shelf(PLINTH + T + 0.84 + k * 0.36); boxes(PLINTH + T + 0.84 + 3 * 0.36 + T / 2); }
  else { drawers(2, PLINTH + T); shelf(PLINTH + T + 0.44); shelf(top); rail(top - 0.06); clothes(top - 0.06, 0.8); boxes(top + T / 2); }
  return g;
}

// one door, hinged on its outer edge, in the chosen style and finish with its handle
function door(w, hinge, mats) {
  const pivot = new THREE.Group(), g = new THREE.Group(); pivot.add(g);
  const h = HGT - 0.01, dw = w - 0.004;
  g.position.x = -hinge * dw / 2; // the door's centre sits half a door away from the hinge line
  if (state.style === 'glass') {
    const fw = 0.035;
    g.add(at(rbox(dw, fw, 0.022, 0, M.alu), 0, h / 2 - fw / 2, 0)); g.add(at(rbox(dw, fw, 0.022, 0, M.alu), 0, -h / 2 + fw / 2, 0));
    g.add(at(rbox(fw, h, 0.022, 0, M.alu), -dw / 2 + fw / 2, 0, 0)); g.add(at(rbox(fw, h, 0.022, 0, M.alu), dw / 2 - fw / 2, 0, 0));
    const p = new THREE.Mesh(new THREE.BoxGeometry(dw - fw * 2, h - fw * 2, 0.006), M.glass); g.add(p);
  } else {
    g.add(rbox(dw, h, 0.019, 0.003, mats.front));
    if (state.style === 'shaker') {
      const r = 0.075, z = 0.012;
      g.add(at(rbox(dw, r, 0.006, 0.002, mats.front), 0, h / 2 - r / 2, z)); g.add(at(rbox(dw, r, 0.006, 0.002, mats.front), 0, -h / 2 + r / 2, z));
      g.add(at(rbox(r, h, 0.006, 0.002, mats.front), -dw / 2 + r / 2, 0, z)); g.add(at(rbox(r, h, 0.006, 0.002, mats.front), dw / 2 - r / 2, 0, z));
      g.add(at(rbox(dw, r * 0.7, 0.006, 0.002, mats.front), 0, -h * 0.12, z));
    } else if (state.style === 'fluted') {
      const n = Math.floor(dw / 0.024), geo = new THREE.CylinderGeometry(0.011, 0.011, h - 0.04, 10, 1, false, 0, Math.PI);
      const inst = new THREE.InstancedMesh(geo, mats.front, n), o = new THREE.Object3D();
      for (let k = 0; k < n; k++) { o.position.set(-dw / 2 + 0.012 + k * (dw / n), 0, 0.0095); o.rotation.set(0, -Math.PI / 2, 0); o.updateMatrix(); inst.setMatrixAt(k, o.matrix); }
      inst.castShadow = true; g.add(inst);
    }
  }
  // the handle sits on the edge away from the hinge
  const hx = hinge * (dw / 2 - 0.06), hz = state.style === 'fluted' ? 0.04 : 0.03;
  if (state.handle === 'bar') { const b = rbox(0.014, 0.42, 0.014, 0.004, M.brass); b.position.set(hx, 0.05, hz); g.add(b); g.add(at(rbox(0.01, 0.01, 0.025, 0, M.brass), hx, 0.24, hz - 0.012)); g.add(at(rbox(0.01, 0.01, 0.025, 0, M.brass), hx, -0.14, hz - 0.012)); }
  else if (state.handle === 'knob') { const k = new THREE.Mesh(new THREE.SphereGeometry(0.018, 20, 14), M.black); k.position.set(hx, 0.05, hz); k.castShadow = true; g.add(k); }
  else g.add(at(rbox(0.012, h * 0.6, 0.02, 0, M.black), hinge * (dw / 2 - 0.006), 0, 0.004));
  return pivot;
}

function buildWardrobe() {
  const mats = { front: finishMat(state.finish) };
  const W = state.bays * BAY, g = new THREE.Group(), doors = [], bays = [];
  // carcass: plinth, base, top, sides, back, dividers
  g.add(at(rbox(W - 0.06, PLINTH, DEP - 0.06, 0, M.black), 0, PLINTH / 2, -0.02));
  g.add(at(rbox(W, T, DEP, 0, mats.front), 0, PLINTH + T / 2, 0));
  g.add(at(rbox(W, T, DEP, 0, mats.front), 0, PLINTH + HGT - T / 2, 0));
  g.add(at(rbox(T, HGT, DEP, 0, mats.front), -W / 2 + T / 2, PLINTH + HGT / 2, 0));
  g.add(at(rbox(T, HGT, DEP, 0, mats.front), W / 2 - T / 2, PLINTH + HGT / 2, 0));
  g.add(at(rbox(W - T * 2, HGT - T * 2, 0.008, 0, M.back), 0, PLINTH + HGT / 2, -DEP / 2 + 0.004));
  for (let b = 1; b < state.bays; b++) g.add(at(rbox(T, HGT - T * 2, DEP - 0.02, 0, M.carcass), -W / 2 + b * BAY, PLINTH + HGT / 2, -0.01));
  for (let b = 0; b < state.bays; b++) {
    const cx = -W / 2 + BAY * (b + 0.5);
    const inside = interior(state.inside[b], BAY); inside.position.x = cx; g.add(inside);
    if (state.lights) { const strip = at(rbox(BAY - 0.08, 0.008, 0.02, 0, M.led), cx, PLINTH + HGT - T - 0.01, DEP / 2 - 0.06); strip.castShadow = false; g.add(strip); }
    // a hit box for the bay, and the selection glow
    const hitBox = new THREE.Mesh(new THREE.BoxGeometry(BAY - 0.02, HGT - 0.04, DEP - 0.04), M.select);
    hitBox.position.set(cx, PLINTH + HGT / 2, 0); hitBox.visible = false; hitBox.userData.bay = b; hitBox.castShadow = false; g.add(hitBox); bays.push(hitBox);
    // doors: hinge on the bay's outer side, pairs open from the middle
    const hinge = b % 2 === 0 ? -1 : 1; const d = door(BAY, hinge, mats);
    d.position.set(cx + hinge * BAY / 2 - hinge * 0.002, PLINTH + HGT / 2, DEP / 2 + 0.011);
    d.userData = { hinge, bay: b }; g.add(d); doors.push(d);
  }
  g.userData = { width: W, doors, bays };
  return g;
}

class Wardrobe {
  constructor(root) {
    this.root = root;
    const el = root.querySelector('[data-viewer="wardrobe"]');
    const st = this.stage = new Stage(el, { fov: 32, far: 40, exposure: 1.0, post: { ao: { radius: 0.3, intensity: 1 }, bloom: { strength: 0.35, radius: 0.4, threshold: 2.2 } } });
    const s = st.scene;
    // a room corner: an oak floor and a soft wall behind
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#a98563', dark: '#6e5136', planks: 8, repeat: [4, 4] }), roughness: 0.6 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), M.wall); wall.position.set(0, 2.5, -DEP / 2 - 0.01); wall.receiveShadow = true; s.add(wall);
    s.background = new THREE.Color('#1c1916'); s.fog = new THREE.Fog('#1c1916', 7, 13);
    s.add(new THREE.HemisphereLight('#fff4e6', '#3b2f25', 0.55));
    const key = new THREE.DirectionalLight('#fff1de', 2.2); key.position.set(2.4, 4.2, 4.2);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004;
    Object.assign(key.shadow.camera, { left: -3, right: 3, top: 3.4, bottom: -0.5, near: 1, far: 14 });
    const fill = new THREE.DirectionalLight('#ffd2a8', 0.6); fill.position.set(-3, 2, 3);
    s.add(key, fill);
    this.inner = new THREE.PointLight('#ffd9a0', 0, 2.2, 2); s.add(this.inner);
    this.shadow = contactShadow(2.4, 1.0, 0.45); s.add(this.shadow);
    this.pivot = new THREE.Group(); s.add(this.pivot);
    const ctl = st.controls; ctl.minPolarAngle = Math.PI * 0.3; ctl.maxPolarAngle = Math.PI * 0.5; ctl.minAzimuthAngle = -0.85; ctl.maxAzimuthAngle = 0.85;
    ctl.target.set(0, 1.15, 0);
    st.resizers.add(() => this.fit());
    this.rebuild(); this.fit(true); this.wire(); this.pointer();
    // the options float in the scene, on a uikit panel at the left; the wardrobe moves over to the free space
    ui3d(st, root, {
      place: 'left', width: 292, tilt: 8, shift: 160, title: '[data-w-crumb]', onFit: () => this.fit(),
      groups: [
        { label: 'Width', select: '[data-w-bays]' },
        { label: 'Doors', select: '[data-w-style]' },
        { label: 'Finish', select: '[data-w-finish]' },
        { label: 'Handles', select: '[data-w-handle]' },
        { label: 'Inside the bay', select: '[data-w-bay]' },
        { select: '[data-w-inside]' },
        { label: 'View', select: '[data-w-open], [data-w-lights]' },
      ],
      readouts: [{ label: 'Size', select: '[data-w-size]' }, { label: 'Code', select: '[data-w-sku]' }],
    });
  }
  fit(snap) {
    // far enough back that the whole carcass, plus a margin, fits both the height and the width of the frame
    // (with the 3D panel up, only the share of the frame beside it counts: stage.freeFrac)
    const W = state.bays * BAY, cam = this.stage.camera, a = (cam.aspect || 1.5) * (this.stage.freeFrac ?? 1);
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), th = tv * a;
    const d = Math.max((HGT / 2 + 0.28) / tv, (W / 2 + 0.5) / th) + DEP / 2;
    const dir = new THREE.Vector3(0.38, 0.12, 1).normalize();
    const pos = dir.multiplyScalar(d).add(new THREE.Vector3(0, 1.15, 0));
    if (snap || reduce) { this.stage.camera.position.copy(pos); this.stage.controls.update(); this.stage.wake(); }
    else this.stage.fly(pos.toArray(), [0, 1.15, 0], 700);
  }
  rebuild() {
    this.pivot.clear();
    this.model = buildWardrobe(); this.pivot.add(this.model);
    this.shadow.scale.set(this.model.userData.width + 0.8, 1.0, 1);
    // an open door turns out towards the room: a left hinge turns negative, a right hinge positive
    this.model.userData.doors.forEach(d => (d.rotation.y = state.open ? d.userData.hinge * 1.75 : 0));
    this.select(state.bay, true);
    this.inner.intensity = state.lights && state.open ? 3 : 0;
    this.stage.wake(); this.spec();
  }
  setOpen(open) {
    state.open = open;
    const doors = this.model.userData.doors, from = doors.map(d => d.rotation.y);
    this.stage.tween(900, k => { doors.forEach((d, i) => (d.rotation.y = from[i] + ((open ? d.userData.hinge * 1.75 : 0) - from[i]) * k)); this.inner.intensity = (state.lights ? 3 : 0) * (open ? k : 1 - k); });
    setPressed(this.root, 'data-w-open', String(open));
    this.root.querySelector('[data-w-open]')?.setAttribute('aria-pressed', String(open));
  }
  select(b, quiet) {
    state.bay = Math.min(b, state.bays - 1);
    const bays = this.model.userData.bays, W = this.model.userData.width;
    bays.forEach(h => (h.visible = h.userData.bay === state.bay && state.open));
    this.inner.position.set(-W / 2 + BAY * (state.bay + 0.5), PLINTH + HGT - 0.2, 0.25);
    const r = this.root;
    r.querySelectorAll('[data-w-bay]').forEach(btn => { btn.hidden = +btn.dataset.wBay >= state.bays; btn.setAttribute('aria-pressed', String(+btn.dataset.wBay === state.bay)); });
    setPressed(r, 'data-w-inside', state.inside[state.bay]);
    if (!quiet) this.stage.wake();
  }
  spec() {
    const r = this.root, W = (state.bays * BAY).toFixed(2);
    const set = (k, v) => { const e = r.querySelector(`[data-w-${k}]`); if (e) e.textContent = v; };
    set('size', `${W} × ${(HGT + PLINTH).toFixed(2)} × ${DEP.toFixed(2)} m`);
    set('sku', `WRD-${state.bays}${STYLE[state.style].code}-${FINISH[state.finish].code}-${HANDLE[state.handle].code}`);
    set('parts', `${state.bays} bays · ${state.inside.slice(0, state.bays).map(k => INSIDE[k].toLowerCase()).join(', ')}`);
    set('crumb', `Bedroom · Wardrobes · ${STYLE[state.style].name} ${FINISH[state.finish].name.toLowerCase()}`);
    this.stage.el.setAttribute('aria-label', `A ${state.bays}-bay fitted wardrobe, ${STYLE[state.style].name.toLowerCase()} doors in ${FINISH[state.finish].name.toLowerCase()} with ${HANDLE[state.handle].name.toLowerCase()} handles${state.open ? ', doors open' : ''}; drag to turn it`);
  }
  wire() {
    const r = this.root;
    r.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !r.contains(b)) return;
      const d = b.dataset;
      if (d.wBays) { state.bays = +d.wBays; setPressed(r, 'data-w-bays', d.wBays); this.rebuild(); this.fit(); this.select(state.bay); }
      else if (d.wStyle) { state.style = d.wStyle; setPressed(r, 'data-w-style', d.wStyle); this.rebuild(); }
      else if (d.wFinish) { state.finish = d.wFinish; setPressed(r, 'data-w-finish', d.wFinish); this.rebuild(); }
      else if (d.wHandle) { state.handle = d.wHandle; setPressed(r, 'data-w-handle', d.wHandle); this.rebuild(); }
      else if (d.wBay) { if (!state.open) this.setOpen(true); this.select(+d.wBay); this.select(+d.wBay); }
      else if (d.wInside) { state.inside[state.bay] = d.wInside; if (!state.open) state.open = true; this.rebuild(); r.querySelector('[data-w-open]')?.setAttribute('aria-pressed', 'true'); }
      else if ('wOpen' in d) this.setOpen(!state.open);
      else if ('wLights' in d) { state.lights = !state.lights; b.setAttribute('aria-pressed', String(state.lights)); this.rebuild(); }
      else return;
      this.spec();
    });
  }
  // click a bay in 3D to choose what goes inside it
  pointer() {
    const cv = this.stage.renderer.domElement, ray = new THREE.Raycaster(), p = new THREE.Vector2(); let down;
    cv.addEventListener('pointerdown', e => (down = [e.clientX, e.clientY]));
    cv.addEventListener('pointerup', e => {
      if (this.stage.uiOver) return; // a click on the floating panel, not on the wardrobe behind it
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      const r = cv.getBoundingClientRect(); p.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(p, this.stage.camera);
      const bays = this.model.userData.bays; bays.forEach(h => (h.visible = true));
      const hit = ray.intersectObjects(bays, false)[0]; bays.forEach(h => (h.visible = false));
      if (hit) { if (!state.open) this.setOpen(true); this.select(hit.object.userData.bay); this.select(hit.object.userData.bay); }
      else this.select(state.bay);
    });
  }
}

function init() {
  const root = document.querySelector('[data-wardrobe]'); if (!root) return;
  if (!hasWebGL()) { root.classList.add('is-fallback'); return; }
  onFirstUse(root, () => { try { new Wardrobe(root); } catch (err) { console.error('wardrobe', err); root.classList.add('is-fallback'); } });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
