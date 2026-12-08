// BR Code.ai product designer: a modular kitchen in 3D. The buyer picks a layout, adds base, drawer, sink, hob,
// oven and fridge modules to the back run, clicks a module to move or remove it, and sets fronts, worktop and handles.
import { THREE, Stage, reduce, rbox, at, woodTexture, setPressed, hasWebGL, ui3d, onFirstUse } from './stage.js';

const DEPTH = 0.6, BASE_H = 0.72, KICK = 0.1, TOP = 0.04, TALL_H = 2.2, WALL_Y = 1.45, WALL_H = 0.72, MAX_RUN = 5.4, BACK_Z = -1.5;
const MODS = {
  base:   { w: 0.6, name: 'Base 60' },
  drawer: { w: 0.6, name: 'Drawers 60' },
  sink:   { w: 0.8, name: 'Sink 80' },
  hob:    { w: 0.9, name: 'Hob 90' },
  oven:   { w: 0.6, name: 'Oven tower 60', tall: true },
  fridge: { w: 0.6, name: 'Fridge 60', tall: true },
};
const FRONT = { sage: { name: 'Sage', color: '#7d8c74' }, navy: { name: 'Ink blue', color: '#27354a' }, oak: { name: 'Oak', wood: ['#c39a6b', '#8f673f'] }, ivory: { name: 'Ivory', color: '#ebe4d6' }, clay: { name: 'Terracotta', color: '#a2563a' } };
const WORKTOP = { quartz: { name: 'White quartz', color: '#efebe6', rough: 0.22 }, granite: { name: 'Black granite', color: '#1d1c1b', rough: 0.18 }, oak: { name: 'Oak block', wood: ['#b88a5c', '#7d5634'], rough: 0.5 } };
const HANDLES = { brass: 'Brass bar', black: 'Black bar', none: 'Handleless' };

const state = { layout: 'l', run: ['fridge', 'oven', 'drawer', 'sink', 'base', 'hob', 'drawer'], front: 'sage', top: 'quartz', handle: 'brass', sel: 3 };

const tex = {};
const woodMat = (key, [b, d], rough = 0.5) => new THREE.MeshStandardMaterial({ map: (tex[key] ||= woodTexture({ base: b, dark: d, repeat: [1, 1] })), roughness: rough });
function mats() {
  const f = FRONT[state.front], t = WORKTOP[state.top];
  return {
    front: f.wood ? woodMat('f' + state.front, f.wood) : new THREE.MeshPhysicalMaterial({ color: f.color, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.3 }),
    top: t.wood ? woodMat('t' + state.top, t.wood, t.rough) : new THREE.MeshPhysicalMaterial({ color: t.color, roughness: t.rough, clearcoat: 0.4, clearcoatRoughness: 0.3 }),
    carcass: new THREE.MeshStandardMaterial({ color: '#e9e3d8', roughness: 0.8 }),
    kick: new THREE.MeshStandardMaterial({ color: '#1e1d1c', roughness: 0.6 }),
    handle: state.handle === 'brass' ? new THREE.MeshStandardMaterial({ color: '#c4975a', metalness: 1, roughness: 0.28 }) : new THREE.MeshStandardMaterial({ color: '#151515', metalness: 0.6, roughness: 0.35 }),
    steel: new THREE.MeshStandardMaterial({ color: '#c9c9c6', metalness: 1, roughness: 0.25 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#0d0d0e', metalness: 0.2, roughness: 0.05, clearcoat: 1 }),
    sel: new THREE.MeshBasicMaterial({ color: '#ff6b1a', transparent: true, opacity: 0.22, depthWrite: false }),
  };
}

// a front panel with its handle (or a grip groove when handleless)
function front(g, m, w, h, x, y, z, along = 'h') {
  g.add(at(rbox(w - 0.004, h - 0.004, 0.019, 0.002, m.front), x, y, z));
  if (state.handle === 'none') g.add(at(rbox(w - 0.01, 0.012, 0.004, 0, m.kick), x, y + h / 2 - 0.004, z + 0.008));
  else if (along === 'h') g.add(at(rbox(Math.min(0.32, w * 0.6), 0.012, 0.014, 0.004, m.handle), x, y + h / 2 - 0.05, z + 0.018));
  else g.add(at(rbox(0.012, 0.32, 0.014, 0.004, m.handle), x + w / 2 - 0.05, y, z + 0.018));
}

// one module, its footprint centred on the origin, its front facing +z
function module(id, m) {
  const d = MODS[id], w = d.w, g = new THREE.Group(), fz = DEPTH / 2 + 0.0095;
  g.add(at(rbox(w - 0.004, KICK, DEPTH - 0.08, 0, m.kick), 0, KICK / 2, -0.04));
  if (d.tall) {
    g.add(at(rbox(w - 0.004, TALL_H - KICK, DEPTH, 0, m.carcass), 0, KICK + (TALL_H - KICK) / 2, 0));
    if (id === 'fridge') { front(g, m, w, 1.2, 0, KICK + 0.6, fz, 'v'); front(g, m, w, TALL_H - KICK - 1.2, 0, KICK + 1.2 + (TALL_H - KICK - 1.2) / 2, fz, 'v'); }
    else {
      front(g, m, w, 0.58, 0, KICK + 0.29, fz);
      g.add(at(rbox(w - 0.03, 0.58, 0.02, 0.004, m.glass), 0, KICK + 0.6 + 0.29, fz)); g.add(at(rbox(w * 0.6, 0.012, 0.014, 0.004, m.steel), 0, KICK + 1.13, fz + 0.018));
      g.add(at(rbox(w - 0.03, 0.38, 0.02, 0.004, m.glass), 0, KICK + 1.2 + 0.19, fz));
      front(g, m, w, TALL_H - KICK - 1.6, 0, KICK + 1.6 + (TALL_H - KICK - 1.6) / 2, fz);
    }
    return g;
  }
  g.add(at(rbox(w - 0.004, BASE_H, DEPTH, 0, m.carcass), 0, KICK + BASE_H / 2, 0));
  const y0 = KICK;
  if (id === 'drawer' || id === 'hob') { const hs = [0.18, 0.27, 0.27]; let y = y0; hs.forEach(h => { front(g, m, w, h, 0, y + h / 2, fz); y += h; }); }
  else if (id === 'sink') { front(g, m, w / 2, BASE_H, -w / 4, y0 + BASE_H / 2, fz); front(g, m, w / 2, BASE_H, w / 4, y0 + BASE_H / 2, fz); }
  else front(g, m, w, BASE_H, 0, y0 + BASE_H / 2, fz);
  // what sits on and above the worktop
  const ty = KICK + BASE_H + TOP;
  if (id === 'sink') {
    g.add(at(rbox(0.5, 0.012, 0.4, 0.02, m.steel), 0, ty + 0.002, 0.02));
    const tap = new THREE.Group(); tap.position.set(0, ty, -0.2);
    tap.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 16), m.steel), 0, 0.17, 0));
    const spout = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 10, 24, Math.PI), m.steel); spout.position.set(0, 0.34, 0.1); spout.rotation.y = Math.PI / 2; tap.add(spout);
    tap.traverse(o => (o.castShadow = true)); g.add(tap);
  }
  if (id === 'hob') {
    g.add(at(rbox(0.78, 0.008, 0.5, 0.01, m.glass), 0, ty + 0.004, 0));
    for (const [x, z, r] of [[-0.2, -0.1, 0.09], [0.2, -0.1, 0.07], [-0.2, 0.12, 0.07], [0.2, 0.12, 0.09]]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.004, 6, 32), new THREE.MeshBasicMaterial({ color: '#4a4744' })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, ty + 0.01, z); g.add(ring); }
    const hood = new THREE.Group(); hood.position.set(0, WALL_Y + 0.1, -0.08);
    hood.add(at(rbox(0.9, 0.06, 0.5, 0.01, m.steel), 0, 0, 0)); hood.add(at(rbox(0.3, 0.8, 0.26, 0.01, m.steel), 0, 0.43, -0.1)); g.add(hood);
  } else {
    // wall unit above every base module but the hob's
    g.add(at(rbox(w - 0.004, WALL_H, 0.34, 0, m.carcass), 0, WALL_Y + WALL_H / 2, -0.13));
    front(g, m, w, WALL_H, 0, WALL_Y + WALL_H / 2, -0.13 + 0.17 + 0.0095);
  }
  return g;
}

function floorTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#cfc6b8'; x.fillRect(0, 0, 512, 512);
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `rgba(${120 + r() * 30},${110 + r() * 20},${95 + r() * 20},${0.08 + r() * 0.08})`; x.fillRect(i * 128, j * 128, 128, 128); }
  x.strokeStyle = 'rgba(80,70,60,.35)'; x.lineWidth = 2; for (let k = 0; k <= 512; k += 128) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 512); x.moveTo(0, k); x.lineTo(512, k); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 4); return t;
}
function splashTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 32; i++) for (let j = 0; j < 8; j++) { const l = 228 + r() * 20; x.fillStyle = `rgb(${l},${l - 6},${l - 14})`; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); return t;
}

class Kitchen {
  constructor(root) {
    this.root = root;
    const el = root.querySelector('[data-viewer="kitchen"]');
    const st = this.stage = new Stage(el, { fov: 34, far: 40, exposure: 1.0, post: { ao: { radius: 0.3, intensity: 1 }, bloom: { strength: 0.35, radius: 0.4, threshold: 2.2 } } });
    const s = st.scene;
    s.background = new THREE.Color('#1c1916'); s.fog = new THREE.Fog('#1c1916', 8, 15);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshPhysicalMaterial({ map: floorTexture(), roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.12 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
    const wallMat = new THREE.MeshStandardMaterial({ color: '#ddd5c9', roughness: 0.95 });
    const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.2), wallMat); back.position.set(0, 1.6, BACK_Z - DEPTH / 2); back.receiveShadow = true; s.add(back);
    this.left = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), wallMat); this.left.rotation.y = Math.PI / 2; this.left.receiveShadow = true; s.add(this.left);
    this.splash = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.55), new THREE.MeshStandardMaterial({ map: splashTexture(), roughness: 0.25 })); s.add(this.splash);
    s.add(new THREE.HemisphereLight('#fff4e6', '#3a2e25', 0.6));
    const key = new THREE.DirectionalLight('#fff0dc', 2.1); key.position.set(3, 5, 4.5);
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 3.5, bottom: -2.5, near: 1, far: 16 });
    const fill = new THREE.DirectionalLight('#ffd8b0', 0.5); fill.position.set(-4, 2.5, 3); s.add(key, fill);
    this.pivot = new THREE.Group(); s.add(this.pivot);
    const ctl = st.controls; ctl.minPolarAngle = Math.PI * 0.26; ctl.maxPolarAngle = Math.PI * 0.47; ctl.minAzimuthAngle = -0.9; ctl.maxAzimuthAngle = 0.9;
    st.resizers.add(() => this.fit(true));
    this.rebuild(); this.fit(true); this.wire(); this.pointer();
    // the modules and finishes float in the scene, on a uikit panel at the right (the frame is mirrored)
    ui3d(st, root, {
      place: 'right', width: 300, tilt: -8, shift: -164, title: 'Kitchens · Planner · Project K-0214', onFit: () => this.fit(true),
      groups: [
        { label: 'Layout', select: '[data-k-layout]' },
        { label: 'Add a module', select: '[data-k-add]' },
        { labelFrom: '[data-k-sel]', select: '[data-k-left], [data-k-right], [data-k-remove]',
          text: b => (b.matches('[data-k-left]') ? 'Move left' : b.matches('[data-k-right]') ? 'Move right' : b.textContent.trim()) },
        { label: 'Fronts', select: '[data-k-front]' },
        { label: 'Handles', select: '[data-k-handle]' },
        { label: 'Worktop', select: '[data-k-top]' },
      ],
      readouts: [{ label: 'Back run', select: '[data-k-run]' }, { label: 'Parts', select: '[data-k-count]' }, { label: 'Wall left', select: '[data-k-room]' }],
    });
  }
  runLength() { return state.run.reduce((a, id) => a + MODS[id].w, 0); }
  fit(snap) {
    // far enough back that the run, its tall units and a margin fit both the height and the width of the frame
    // (with the 3D panel up, only the share of the frame beside it counts: stage.freeFrac)
    const L = Math.max(3, this.runLength()), cam = this.stage.camera, a = (cam.aspect || 1.5) * (this.stage.freeFrac ?? 1);
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), th = tv * a;
    const side = state.layout === 'l' ? 0.7 : 0; // the L's side run stands off the left end
    const d = Math.max(1.6 / tv, (L / 2 + side + 0.6) / th) + 0.6;
    const target = new THREE.Vector3(-side * 0.6, 1.0, state.layout === 'island' ? -0.5 : -0.9);
    const pos = new THREE.Vector3(0.42, 0.5, 1).normalize().multiplyScalar(d).add(target);
    // the haze starts just past the kitchen, wherever the camera stands (a tall phone frame stands it far back)
    const fog = this.stage.scene.fog; if (fog) { fog.near = Math.max(8, d - 2); fog.far = Math.max(15, d + 5); }
    if (snap || reduce) { this.stage.camera.position.copy(pos); this.stage.controls.target.copy(target); this.stage.controls.update(); this.stage.wake(); }
    else this.stage.fly(pos.toArray(), target.toArray(), 800);
  }
  rebuild() {
    this.pivot.clear(); this.hits = [];
    const m = this.m = mats(), L = this.runLength(), x0 = -L / 2;
    let x = x0;
    // the back run, one worktop over each stretch of base modules
    let seg = null; const tops = [];
    state.run.forEach((id, i) => {
      const w = MODS[id].w, g = module(id, m); g.position.set(x + w / 2, 0, BACK_Z); g.userData = { index: i };
      g.traverse(o => { if (o.isMesh) o.userData.mod = i; }); this.pivot.add(g); this.hits.push(g);
      if (!MODS[id].tall) { if (!seg) { seg = { a: x, b: x + w }; tops.push(seg); } else seg.b = x + w; } else seg = null;
      x += w;
    });
    tops.forEach(t => this.pivot.add(at(rbox(t.b - t.a + 0.02, TOP, DEPTH + 0.03, 0.004, m.top), (t.a + t.b) / 2, KICK + BASE_H + TOP / 2, BACK_Z + 0.015)));
    // the splashback over the worktop, the walls placed round the run
    const sp = tops.reduce((a, t) => ({ a: Math.min(a.a, t.a), b: Math.max(a.b, t.b) }), { a: 0, b: 0 });
    this.splash.scale.set(Math.max(0.01, sp.b - sp.a), 1, 1); this.splash.position.set((sp.a + sp.b) / 2, KICK + BASE_H + TOP + 0.275, BACK_Z - DEPTH / 2 + 0.003);
    this.left.position.set(x0 - 0.002, 1.6, BACK_Z + 2.7); this.left.visible = state.layout === 'l';
    // an L adds a short run on the left wall; an island adds a block with seats
    if (state.layout === 'l') {
      const side = ['drawer', 'base', 'base']; let z = BACK_Z + DEPTH / 2;
      side.forEach(id => { const w = MODS[id].w, g = module(id, m); g.rotation.y = Math.PI / 2; g.position.set(x0 + DEPTH / 2, 0, z + w / 2); this.pivot.add(g); z += w; });
      this.pivot.add(at(rbox(DEPTH + 0.03, TOP, z - (BACK_Z + DEPTH / 2) + 0.02, 0.004, m.top), x0 + DEPTH / 2 + 0.015, KICK + BASE_H + TOP / 2, (BACK_Z + DEPTH / 2 + z) / 2));
    }
    if (state.layout === 'island') {
      const iz = 0.35, iw = Math.min(2.4, L * 0.55);
      this.pivot.add(at(rbox(iw, KICK, 0.8, 0, m.kick), 0, KICK / 2, iz));
      this.pivot.add(at(rbox(iw, BASE_H, 0.9, 0.004, m.front), 0, KICK + BASE_H / 2, iz));
      this.pivot.add(at(rbox(iw + 0.1, TOP, 1.15, 0.004, m.top), 0, KICK + BASE_H + TOP / 2, iz + 0.1));
      const stool = new THREE.MeshStandardMaterial({ color: '#3a2c22', roughness: 0.6 });
      for (let k = 0; k < 3; k++) { const sx = -iw / 2 + iw * (k + 0.5) / 3; this.pivot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 24), stool), sx, 0.66, iz + 0.75)); this.pivot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.64, 8), m.handle), sx, 0.32, iz + 0.75)); }
      const lamp = new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffd9a3', emissiveIntensity: 2 });
      for (const sx of [-iw / 4, iw / 4]) { this.pivot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.9, 6), m.kick), sx, 2.35, iz)); const shade = at(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 32, 1, true), m.handle), sx, 1.85, iz); shade.material.side = THREE.DoubleSide; this.pivot.add(shade); this.pivot.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), lamp), sx, 1.78, iz)); }
    }
    this.pivot.traverse(o => { if (o.isMesh && o.castShadow !== false) { o.castShadow = true; o.receiveShadow = true; } });
    this.mark(); this.spec(); this.stage.wake();
  }
  // the selected module wears a soft orange box
  mark() {
    this.pivot.remove(this.selBox); state.sel = Math.min(state.sel, state.run.length - 1);
    const g = this.hits[state.sel]; if (!g) return;
    const d = MODS[state.run[state.sel]], h = d.tall ? TALL_H : WALL_Y + WALL_H;
    this.selBox = at(new THREE.Mesh(new THREE.BoxGeometry(d.w + 0.02, h + 0.02, DEPTH + 0.04), this.m.sel), g.position.x, h / 2, BACK_Z + 0.02);
    this.selBox.castShadow = false; this.selBox.receiveShadow = false; this.pivot.add(this.selBox);
  }
  spec() {
    const r = this.root, L = this.runLength(), set = (k, v) => { const e = r.querySelector(`[data-k-${k}]`); if (e) e.textContent = v; };
    const extra = state.layout === 'l' ? ' + 1.80 m' : state.layout === 'island' ? ' + island' : '';
    set('run', `${L.toFixed(2)} m${extra}`);
    set('count', `${state.run.length + (state.layout === 'l' ? 3 : state.layout === 'island' ? 1 : 0)} modules`);
    const sel = state.run[state.sel]; set('sel', sel ? `${MODS[sel].name} · ${state.sel + 1} of ${state.run.length}` : 'None');
    set('room', `${Math.max(0, MAX_RUN - L).toFixed(2)} m of wall left`);
    r.querySelectorAll('[data-k-add]').forEach(b => (b.disabled = L + MODS[b.dataset.kAdd].w > MAX_RUN + 0.001));
    r.querySelector('[data-k-left]')?.toggleAttribute('disabled', state.sel <= 0);
    r.querySelector('[data-k-right]')?.toggleAttribute('disabled', state.sel >= state.run.length - 1);
    r.querySelector('[data-k-remove]')?.toggleAttribute('disabled', state.run.length <= 2);
    this.stage.el.setAttribute('aria-label', `A ${state.layout === 'l' ? 'L-shaped' : state.layout === 'island' ? 'kitchen with an island' : 'straight'} kitchen of ${state.run.length} modules on the back wall, ${FRONT[state.front].name.toLowerCase()} fronts and a ${WORKTOP[state.top].name.toLowerCase()} worktop; drag to turn it`);
  }
  wire() {
    const r = this.root;
    r.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !r.contains(b) || b.disabled) return;
      const d = b.dataset;
      if (d.kLayout) { state.layout = d.kLayout; setPressed(r, 'data-k-layout', d.kLayout); this.rebuild(); this.fit(); }
      else if (d.kFront) { state.front = d.kFront; setPressed(r, 'data-k-front', d.kFront); this.rebuild(); }
      else if (d.kTop) { state.top = d.kTop; setPressed(r, 'data-k-top', d.kTop); this.rebuild(); }
      else if (d.kHandle) { state.handle = d.kHandle; setPressed(r, 'data-k-handle', d.kHandle); this.rebuild(); }
      else if (d.kAdd) { state.run.splice(state.sel + 1, 0, d.kAdd); state.sel += 1; this.rebuild(); this.fit(); this.pop(); }
      else if ('kLeft' in d) { const i = state.sel; [state.run[i - 1], state.run[i]] = [state.run[i], state.run[i - 1]]; state.sel--; this.rebuild(); }
      else if ('kRight' in d) { const i = state.sel; [state.run[i + 1], state.run[i]] = [state.run[i], state.run[i + 1]]; state.sel++; this.rebuild(); }
      else if ('kRemove' in d) { state.run.splice(state.sel, 1); state.sel = Math.max(0, state.sel - 1); this.rebuild(); this.fit(); }
    });
  }
  // a new module drops into place
  pop() {
    const g = this.hits[state.sel]; if (!g || reduce) return;
    g.position.y = 0.5; g.scale.setScalar(0.9);
    this.stage.tween(520, k => { g.position.y = 0.5 * (1 - k); g.scale.setScalar(0.9 + 0.1 * k); }, t => 1 - Math.pow(1 - t, 3) * Math.cos(t * 4) * (1 - t));
  }
  pointer() {
    const cv = this.stage.renderer.domElement, ray = new THREE.Raycaster(), p = new THREE.Vector2(); let down;
    cv.addEventListener('pointerdown', e => (down = [e.clientX, e.clientY]));
    cv.addEventListener('pointerup', e => {
      if (this.stage.uiOver) return; // a click on the floating panel, not on the kitchen behind it
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      const r = cv.getBoundingClientRect(); p.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(p, this.stage.camera);
      const hit = ray.intersectObjects(this.hits, true).find(h => h.object.userData.mod != null);
      if (hit) { state.sel = hit.object.userData.mod; this.mark(); this.spec(); this.stage.wake(); }
    });
  }
}

function init() {
  const root = document.querySelector('[data-kitchen]'); if (!root) return;
  if (!hasWebGL()) { root.classList.add('is-fallback'); return; }
  onFirstUse(root, () => { try { new Kitchen(root); } catch (err) { console.error('kitchen', err); root.classList.add('is-fallback'); } });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
