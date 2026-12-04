// BR Code.ai 3D customizer: a modern sofa and an office chair in studio light, modelled in Blender (blender/*.py).
// Each product is split into segments (the sofa's body, seat cushions, back cushions and bolsters; the chair's
// seat and back) and every segment takes its own fabric: pick a part in the panel or click it on the model, then
// a fabric. The legs or base take a finish. Fabric is a sheen material over a woven texture, so it reads as cloth.
import { THREE, Stage, reduce, rbox, at, woodTexture, contactShadow, setPressed, hasWebGL, ui3d, onFirstUse } from './stage.js';
import { GLTFLoader } from './vendor/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from './vendor/addons/loaders/DRACOLoader.js';

// the Blender models (Draco-compressed): each segment carries its own material name, mapped to a part below;
// until a model has loaded (or if it fails) the procedural stand-in further down is shown
const GLB = { sofa: 'models/sofa.glb', chair: 'models/chair.glb' };
const PARTS = {
  sofa: [['body', 'Body', 'M_Body'], ['seat', 'Seat cushions', 'M_Seat'], ['back', 'Back cushions', 'M_BackCushion'], ['bolster', 'Bolsters', 'M_Bolster']],
  chair: [['seat', 'Seat', 'M_Seat'], ['back', 'Back and headrest', 'M_Back', 'mesh']],
};
const FRAME_MATS = ['M_Legs', 'M_Frame'];
const draco = new DRACOLoader().setDecoderPath('js/vendor/addons/libs/draco/gltf/');
const gltf = new GLTFLoader().setDRACOLoader(draco), loading = {};
const loadModel = key => (loading[key] ??= gltf.loadAsync(GLB[key]).then(g => g.scene)
  .catch(err => { console.warn(`customizer: ${GLB[key]} did not load; the stand-in stays`, err); return null; }));
// a clone of the model with every mesh tagged by its part (or as frame), on the customizer's own materials
function dress(src, product, mats, frm) {
  const g = src.clone(true), byMat = Object.fromEntries(PARTS[product].map(([k, , m]) => [m, k]));
  g.traverse(o => {
    if (!o.isMesh) return;
    const n = (o.material?.name || '').replace(/\.\d+$/, '');
    if (FRAME_MATS.includes(n)) { o.material = frm; o.userData.frame = true; }
    else if (byMat[n] || n === 'M_Fabric') { o.userData.part = byMat[n] || PARTS[product][0][0]; o.material = mats[o.userData.part]; }
    o.castShadow = true; o.receiveShadow = true;
  });
  const s = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
  g.userData = { w: s.x, h: s.y, d: s.z, parts: true };
  return g;
}

const FABRIC = {
  suede:  { name: 'Sand suede',       code: 'S', color: '#a38a6c', sheen: '#e6d3ba', nap: true },
  linen:  { name: 'Stone grey linen', code: 'L', color: '#8f8b85', sheen: '#d8d2c8' },
  boucle: { name: 'Ember bouclé',     code: 'B', color: '#a9532f', sheen: '#f0b08a' },
  velvet: { name: 'Olive velvet',     code: 'V', color: '#566246', sheen: '#b9c79a' },
  wool:   { name: 'Ink blue wool',    code: 'W', color: '#2c3d50', sheen: '#8fa6c2' },
  ivory:  { name: 'Ivory bouclé',     code: 'I', color: '#e4dccd', sheen: '#ffffff' },
  graphite: { name: 'Graphite grey',  code: 'G', color: '#3f4248', sheen: '#8a9099' },
  navy:   { name: 'Navy weave',       code: 'N', color: '#1b2740', sheen: '#56698c' },
};
const FRAME = {
  black: { name: 'Black', code: 'BK' },
  brass: { name: 'Brass', code: 'BR' },
  oak:   { name: 'Oak',   code: 'OK' },
  teak:  { name: 'Teak',  code: 'TK' },
  grey:  { name: 'Grey nylon',  code: 'GY' },
  white: { name: 'White nylon', code: 'WH' },
};
const state = {
  product: 'chair', frame: { sofa: 'teak', chair: 'grey' },
  part: { sofa: 'seat', chair: 'seat' },
  fabric: { sofa: { body: 'suede', seat: 'suede', back: 'suede', bolster: 'suede' }, chair: { seat: 'navy', back: 'graphite' } },
};
const partOf = () => state.part[state.product];
const fabricOf = (part = partOf()) => state.fabric[state.product][part];
const frameOf = () => state.frame[state.product];

// a woven cloth: fine warp and weft with a soft fleck, tiled across every cushion
function weave() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#d4d4d4'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) { x.fillStyle = `rgba(0,0,0,${0.05 + (i % 6 === 0) * 0.05})`; x.fillRect(i, 0, 1, 256); x.fillStyle = `rgba(255,255,255,${0.05 + (i % 8 === 0) * 0.06})`; x.fillRect(0, i, 256, 1); }
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 2600; k++) { x.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.14)'; x.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const WEAVE = weave();
// a woven task-chair mesh: an open lattice the light passes through (white threads, clear holes)
function lattice() {
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#000';
  for (const [cx, cy] of [[8, 8], [24, 8], [16, 24], [0, 24], [32, 24]]) { x.beginPath(); x.ellipse(cx, cy, 5.5, 4.5, 0, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.anisotropy = 8;
  return t;
}
const LATTICE = lattice();
const meshMat = key => {
  const f = FABRIC[key];
  return new THREE.MeshPhysicalMaterial({ color: f.color, alphaMap: LATTICE, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, roughness: 0.75, sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color(f.sheen).multiplyScalar(0.5) });
};
// the material for one part of the current product: the chair's back is mesh, everything else cloth
const partMat = part => (PARTS[state.product].find(([k]) => k === part)?.[3] === 'mesh' ? meshMat : fabricMat)(fabricOf(part));
// suede: no weave, a short brushed nap that catches the light in soft drifts
function nap() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#cfcfcf'; x.fillRect(0, 0, 256, 256);
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 50; k++) {
    const cx = r() * 256, cy = r() * 256, rad = 18 + r() * 46, g = x.createRadialGradient(cx, cy, 0, cx, cy, rad);
    const l = r() > 0.5 ? '255,255,255' : '0,0,0'; g.addColorStop(0, `rgba(${l},.022)`); g.addColorStop(1, `rgba(${l},0)`);
    x.fillStyle = g; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }
  for (let k = 0; k < 9000; k++) { x.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; x.fillRect(r() * 256, r() * 256, 1, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const NAP = nap();
const fabricMat = key => {
  const f = FABRIC[key];
  if (f.nap) return new THREE.MeshPhysicalMaterial({ color: f.color, map: NAP, roughness: 0.95, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(f.sheen).multiplyScalar(0.6), bumpMap: NAP, bumpScale: 0.12 });
  return new THREE.MeshPhysicalMaterial({ color: f.color, map: WEAVE, roughness: 0.9, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new THREE.Color(f.sheen).multiplyScalar(0.55), bumpMap: WEAVE, bumpScale: 0.8 });
};
let oakTex, teakTex;
const frameMat = key => {
  if (key === 'grey') return new THREE.MeshStandardMaterial({ color: '#55585e', roughness: 0.5 });
  if (key === 'white') return new THREE.MeshStandardMaterial({ color: '#e6e6e3', roughness: 0.45 });
  if (key === 'teak') { teakTex ||= woodTexture({ base: '#7c4523', dark: '#43210e' }); return new THREE.MeshStandardMaterial({ map: teakTex, roughness: 0.38 }); }
  if (key === 'brass') return new THREE.MeshStandardMaterial({ color: '#c79a5c', metalness: 1, roughness: 0.25 });
  if (key === 'oak') { oakTex ||= woodTexture({ base: '#c49a6c', dark: '#8f6741' }); return new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.45 }); }
  return new THREE.MeshStandardMaterial({ color: '#1a1a1a', metalness: 0.5, roughness: 0.35 });
};
const CHROME = new THREE.MeshStandardMaterial({ color: '#e0e0e0', metalness: 1, roughness: 0.12 });
const RUBBER = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.6 });

// a cushion: a soft rounded block
function cushion(w, h, d, mat) { const m = rbox(w, h, d, Math.min(h, d, w) * 0.32, mat); m.castShadow = true; m.receiveShadow = true; return m; }

// a low modern three-seater on slim legs: a deep seat, loose back cushions, rounded arms
function sofa(fab, frm) {
  const g = new THREE.Group(), W = 2.2, D = 0.92, SEAT = 0.2;
  g.add(at(cushion(W, 0.2, D, fab), 0, SEAT + 0.1, 0));                                               // the base
  for (const s of [-1, 1]) g.add(at(cushion(0.2, 0.36, D, fab), s * (W / 2 - 0.1), SEAT + 0.38, 0)); // arms
  g.add(at(cushion(W - 0.4, 0.4, 0.2, fab), 0, SEAT + 0.42, -D / 2 + 0.1));                          // the back frame
  for (let k = 0; k < 3; k++) {
    const x = -0.6 + k * 0.6;
    g.add(at(cushion(0.58, 0.14, D - 0.24, fab), x, SEAT + 0.27, 0.07));
    const back = at(cushion(0.58, 0.42, 0.18, fab), x, SEAT + 0.55, -D / 2 + 0.25); back.rotation.x = -0.14; g.add(back);
  }
  const pillow = at(cushion(0.42, 0.36, 0.12, fab), -0.78, SEAT + 0.55, -0.12); pillow.rotation.set(-0.25, 0.35, 0.12); g.add(pillow);
  for (const [x, z] of [[-W / 2 + 0.12, D / 2 - 0.1], [W / 2 - 0.12, D / 2 - 0.1], [-W / 2 + 0.12, -D / 2 + 0.1], [W / 2 - 0.12, -D / 2 + 0.1]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, SEAT, 20), frm); leg.position.set(x, SEAT / 2, z); leg.castShadow = true; g.add(leg);
  }
  g.userData = { w: W, h: 1.0, d: D };
  return g;
}

// an ergonomic office chair: five-star base on casters, gas lift, a sculpted seat, a tall back with a lumbar curve
function chair(fab, frm) {
  const g = new THREE.Group();
  for (let k = 0; k < 5; k++) {
    const arm = new THREE.Group(); arm.rotation.y = (k / 5) * Math.PI * 2;
    const spoke = at(rbox(0.34, 0.035, 0.05, 0.012, frm), 0.17, 0.08, 0); spoke.rotation.z = 0.08; arm.add(spoke);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.026, 20), RUBBER); wheel.rotation.x = Math.PI / 2; wheel.position.set(0.33, 0.03, 0); arm.add(wheel);
    arm.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8), CHROME), 0.33, 0.06, 0));
    g.add(arm);
  }
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.06, 24), frm), 0, 0.09, 0));
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.26, 20), CHROME), 0, 0.24, 0)); // gas lift
  g.add(at(rbox(0.3, 0.04, 0.3, 0.01, frm), 0, 0.38, 0));                                           // the mechanism
  g.add(at(cushion(0.52, 0.09, 0.5, fab), 0, 0.44, 0.02));                                          // the seat
  // the back: a framed upholstered panel leaning back, a lumbar pad, a spine down to the seat, a headrest
  const back = new THREE.Group(); back.position.set(0, 0.5, -0.24); back.rotation.x = -0.14;
  back.add(at(rbox(0.5, 0.64, 0.035, 0.03, frm), 0, 0.38, -0.025));                                // the frame
  back.add(at(cushion(0.46, 0.6, 0.06, fab), 0, 0.38, 0.015));                                      // the panel
  back.add(at(cushion(0.4, 0.13, 0.06, fab), 0, 0.2, 0.06));                                        // lumbar pad
  back.add(at(rbox(0.06, 0.16, 0.035, 0.012, frm), 0, 0.02, -0.03));                                // the spine
  back.add(at(rbox(0.03, 0.12, 0.03, 0.01, frm), 0, 0.74, -0.02));                                  // headrest post
  back.add(at(cushion(0.32, 0.12, 0.07, fab), 0, 0.83, 0.0));                                       // headrest
  g.add(back);
  for (const s of [-1, 1]) {
    g.add(at(rbox(0.035, 0.2, 0.04, 0.01, frm), s * 0.27, 0.52, -0.02));
    g.add(at(rbox(0.07, 0.03, 0.26, 0.012, RUBBER), s * 0.27, 0.63, 0.0));
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData = { w: 0.8, h: 1.55, d: 0.75 };
  return g;
}

class Customizer {
  constructor(root) {
    this.root = root;
    const el = root.querySelector('[data-viewer="customizer"]');
    const st = this.stage = new Stage(el, { fov: 30, far: 30, exposure: 1.05, post: { ao: { radius: 0.18, intensity: 1 }, bloom: { strength: 0.2, radius: 0.4, threshold: 2.5 } } });
    const s = st.scene;
    // a studio: a shadow-catching floor on the card's warm sweep, a key light high left, a cool rim behind
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.28 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
    s.add(new THREE.HemisphereLight('#fff6ea', '#5a4a3c', 0.7));
    const key = new THREE.DirectionalLight('#fff0dc', 2.6); key.position.set(-2.5, 4.5, 3);
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.0004;
    Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 12 });
    const rim = new THREE.DirectionalLight('#cfe0ff', 1.1); rim.position.set(2.5, 2.5, -3);
    s.add(key, rim);
    this.shadow = contactShadow(2.6, 1.3, 0.5); s.add(this.shadow);
    this.pivot = new THREE.Group(); s.add(this.pivot);
    const ctl = st.controls; ctl.minPolarAngle = Math.PI * 0.28; ctl.maxPolarAngle = Math.PI * 0.48; ctl.autoRotateSpeed = 0.8;
    st.autoTurn = !reduce;
    st.resizers.add(() => this.fit(true));
    st.addPause('the turning product');
    this.glb = {};
    this.rebuild(); this.fit(true); this.wire();
    for (const key of Object.keys(GLB)) loadModel(key).then(scene => {
      if (!scene) return;
      this.glb[key] = scene;
      if (state.product === key) { this.rebuild(); this.fit(true); }
    });
    // product, fabric and legs float in the scene on a uikit panel at the left, as on the wardrobe
    ui3d(st, root, {
      place: 'left', width: 292, tilt: 8, shift: 160, title: '[data-c-crumb]', onFit: () => this.fit(true),
      groups: [
        { label: 'Product', select: '[data-c-product]' },
        { label: 'Part', select: '[data-c-part]' },
        { labelFrom: '[data-c-fablabel]', select: '[data-c-fabric]' },
        { select: '[data-c-all]' },
        { labelFrom: '[data-c-framelabel]', select: '[data-c-frame]' },
      ],
      readouts: [{ label: 'Spec', select: '[data-c-name]' }, { label: 'Code', select: '[data-c-code]' }],
    });
  }
  rebuild() {
    this.pivot.clear();
    const frm = frameMat(frameOf()), glb = this.glb?.[state.product];
    if (glb) {
      this.mats = Object.fromEntries(PARTS[state.product].map(([k]) => [k, partMat(k)]));
      this.model = dress(glb, state.product, this.mats, frm);
    } else {
      const fab = fabricMat(fabricOf(PARTS[state.product][0][0]));
      this.model = state.product === 'sofa' ? sofa(fab, frm) : chair(fab, frm);
    }
    this.pivot.add(this.model);
    const u = this.model.userData; this.shadow.scale.set(u.w + 0.5, u.d + 0.4, 1);
    this.spec(); this.stage.wake();
  }
  // one part's fabric changes in place: no rebuild, the camera stays where the buyer left it
  restyle(part) {
    if (!this.model.userData.parts) { this.rebuild(); return; }
    const m = this.mats[part] = partMat(part);
    this.model.traverse(o => { if (o.isMesh && o.userData.part === part) o.material = m; });
    this.spec(); this.glow(part);
  }
  refinish() {
    if (!this.model.userData.parts) { this.rebuild(); return; }
    const m = frameMat(frameOf());
    this.model.traverse(o => { if (o.isMesh && o.userData.frame) o.material = m; });
    this.spec(); this.stage.wake();
  }
  // the chosen part lights up in the brand orange for a moment, so the buyer sees what they are dressing
  glow(part) {
    const m = this.mats?.[part]; if (!m || reduce) { this.stage.wake(); return; }
    m.emissive.set('#ff6b1a'); const t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / 900); m.emissiveIntensity = 0.45 * (1 - k) * (1 - k);
      this.stage.wake(); if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  fit(snap) {
    const u = this.model.userData, cam = this.stage.camera, a = (cam.aspect || 1) * (this.stage.freeFrac ?? 1);
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), th = tv * a;
    const ty = u.h * 0.42, d = Math.max((u.h / 2 + 0.2) / tv, (u.w / 2 + 0.25) / th) + u.d / 2;
    const pos = new THREE.Vector3(0.55, 0.38, 1).normalize().multiplyScalar(d).add(new THREE.Vector3(0, ty, 0));
    if (snap || reduce) { cam.position.copy(pos); this.stage.controls.target.set(0, ty, 0); this.stage.controls.update(); this.stage.wake(); }
    else this.stage.fly(pos.toArray(), [0, ty, 0], 800);
  }
  spec() {
    const r = this.root, sofaOn = state.product === 'sofa', parts = PARTS[state.product], fr = FRAME[frameOf()];
    const label = parts.find(([k]) => k === partOf())[1], f = FABRIC[fabricOf()];
    const set = (k, v) => { const e = r.querySelector(`[data-c-${k}]`); if (e) e.textContent = v; };
    // the part buttons match the product; the fabric row says which part it dresses
    r.querySelectorAll('[data-c-part]').forEach(b => {
      b.hidden = !parts.some(([k]) => k === b.dataset.cPart);
      b.setAttribute('aria-pressed', String(b.dataset.cPart === partOf()));
    });
    setPressed(r, 'data-c-fabric', fabricOf());
    // each product offers its own finishes: timber and metal for the sofa, nylon for the chair
    r.querySelectorAll('[data-c-frame]').forEach(b => { b.hidden = !b.dataset.cFor.split(' ').includes(state.product); });
    setPressed(r, 'data-c-frame', frameOf());
    set('fablabel', `${label} ${parts.find(([k]) => k === partOf())[3] === 'mesh' ? 'mesh' : 'fabric'}`);
    set('framelabel', sofaOn ? 'Legs' : 'Base and frame');
    set('name', `${label}: ${f.name} · ${fr.name} ${sofaOn ? 'legs' : 'base'}`);
    set('code', `${sofaOn ? 'SOF-2S' : 'CHR-ERG'}-${parts.map(([k]) => FABRIC[fabricOf(k)].code).join('')}-${fr.code}`);
    set('crumb', sofaOn ? 'Living · Sofas · Two-seater' : 'Office · Chairs · Ergonomic');
    const all = parts.map(([k, l]) => `${l.toLowerCase()} in ${FABRIC[fabricOf(k)].name.toLowerCase()}`).join(', ');
    this.stage.el.setAttribute('aria-label', `${sofaOn ? 'A two-seat sofa with rolled arms' : 'An ergonomic office chair'}: ${all}, with a ${fr.name.toLowerCase()} ${sofaOn ? 'legs' : 'base'}; drag to turn it, click a part to choose it`);
  }
  wire() {
    const r = this.root;
    r.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !r.contains(b)) return;
      const d = b.dataset, fab = state.fabric[state.product];
      if (d.cProduct) { state.product = d.cProduct; setPressed(r, 'data-c-product', d.cProduct); this.rebuild(); this.fit(); }
      else if (d.cPart) { state.part[state.product] = d.cPart; this.spec(); this.glow(d.cPart); }
      else if (d.cFabric) { fab[partOf()] = d.cFabric; this.restyle(partOf()); }
      else if (d.cAll != null) { const v = fabricOf(); Object.keys(fab).forEach(k => { fab[k] = v; this.restyle(k); }); }
      else if (d.cFrame) { state.frame[state.product] = d.cFrame; this.refinish(); }
    });
    // a click (not a drag) on the model picks the part under the pointer
    const cv = this.stage.renderer.domElement, ray = new THREE.Raycaster(), p = new THREE.Vector2(); let down;
    cv.addEventListener('pointerdown', e => (down = [e.clientX, e.clientY]));
    cv.addEventListener('pointerup', e => {
      if (this.stage.uiOver || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      const rc = cv.getBoundingClientRect(); p.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(p, this.stage.camera);
      const hit = ray.intersectObject(this.model, true).find(h => h.object.userData.part);
      if (hit) r.querySelector(`[data-c-part="${hit.object.userData.part}"]`)?.click();
    });
  }
}

function init() {
  const root = document.querySelector('[data-customizer]'); if (!root) return;
  if (!hasWebGL()) { root.classList.add('is-fallback'); return; }
  onFirstUse(root, () => { try { new Customizer(root); } catch (err) { console.error('customizer', err); root.classList.add('is-fallback'); } });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
