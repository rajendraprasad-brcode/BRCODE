// BR Code.ai: the live 3D sofa behind the hero stage and the configurator window.
// One state, two viewers. Each viewer renders only while on screen and while something changes or turns.
import * as THREE from 'three';
import { OrbitControls } from './vendor/addons/OrbitControls.js';
import { RoomEnvironment } from './vendor/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/addons/RoundedBoxGeometry.js';

const FABRICS = {
  ember:    { color: '#a9471f', sheen: '#ffb08a', rough: 0.92, name: 'Ember bouclé',  code: 'EMB' },
  sand:     { color: '#c9b392', sheen: '#fff1dc', rough: 0.95, name: 'Sand linen',    code: 'SND' },
  moss:     { color: '#4b5a3f', sheen: '#b9cf9c', rough: 0.7,  name: 'Moss velvet',   code: 'MOS' },
  graphite: { color: '#3a3b3f', sheen: '#9aa0aa', rough: 0.9,  name: 'Graphite wool', code: 'GRA' },
};
const LEGS = {
  brass:  { color: '#c39a5b', metal: 1, rough: 0.28, code: 'BR' },
  walnut: { color: '#4a2d1b', metal: 0, rough: 0.55, code: 'WN' },
  black:  { color: '#1b1b1d', metal: 0.9, rough: 0.35, code: 'BK' },
};

const state = { fabric: 'ember', legs: 'brass', seats: 3 };
const viewers = new Set();
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// ---------- the model
function makeMaterials() {
  const f = FABRICS[state.fabric], l = LEGS[state.legs];
  return {
    fabric: new THREE.MeshPhysicalMaterial({ color: f.color, roughness: f.rough, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(f.sheen), envMapIntensity: 0.55 }),
    leg: new THREE.MeshStandardMaterial({ color: l.color, metalness: l.metal, roughness: l.rough, envMapIntensity: 1.1 }),
    plinth: new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.45, metalness: 0, envMapIntensity: 0.8 }),
    pillow: new THREE.MeshPhysicalMaterial({ color: '#ece4d6', roughness: 0.62, sheen: 0.6, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 0.6 }),
  };
}

function box(w, h, d, r, mat, x, y, z) {
  const g = new RoundedBoxGeometry(w, h, d, 5, Math.min(r, w / 2, h / 2, d / 2) * 0.999);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

function buildSofa(mats, seats) {
  const g = new THREE.Group();
  const seatW = 0.665, armW = 0.17, depth = 0.94;
  const inner = seats * seatW, width = inner + armW * 2;
  const half = width / 2;
  // legs
  const legGeo = new THREE.CylinderGeometry(0.016, 0.024, 0.13, 24);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const leg = new THREE.Mesh(legGeo, mats.leg);
    leg.position.set(sx * (half - 0.12), 0.065, sz * (depth / 2 - 0.09)); leg.castShadow = true;
    g.add(leg);
  }
  if (seats >= 4) for (const sz of [-1, 1]) { const leg = new THREE.Mesh(legGeo, mats.leg); leg.position.set(0, 0.065, sz * (depth / 2 - 0.09)); leg.castShadow = true; g.add(leg); }
  // plinth, base, back, arms
  g.add(box(width - 0.04, 0.03, depth - 0.04, 0.012, mats.plinth, 0, 0.142, 0));
  g.add(box(width, 0.15, depth, 0.045, mats.fabric, 0, 0.232, 0));
  g.add(box(width, 0.5, 0.17, 0.07, mats.fabric, 0, 0.48, -depth / 2 + 0.085));
  for (const sx of [-1, 1]) g.add(box(armW, 0.37, depth, 0.075, mats.fabric, sx * (half - armW / 2), 0.43, 0));
  // cushions
  for (let i = 0; i < seats; i++) {
    const x = -inner / 2 + seatW * (i + 0.5);
    g.add(box(seatW - 0.012, 0.14, 0.72, 0.06, mats.fabric, x, 0.375, 0.08));
    const back = box(seatW - 0.02, 0.42, 0.19, 0.085, mats.fabric, x, 0.62, -0.25);
    back.rotation.x = -0.16; g.add(back);
  }
  // two leather pillows
  const p1 = box(0.42, 0.38, 0.12, 0.07, mats.pillow, -inner / 2 + 0.3, 0.6, -0.1); p1.rotation.set(-0.25, 0.32, 0.1); g.add(p1);
  const p2 = box(0.36, 0.33, 0.11, 0.065, mats.pillow, inner / 2 - 0.28, 0.58, -0.1); p2.rotation.set(-0.25, -0.28, -0.1); g.add(p2);
  g.userData.width = width;
  return g;
}

// a soft round contact shadow under the sofa, drawn once
function contactShadow() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const grd = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, 'rgba(0,0,0,0.55)'); grd.addColorStop(0.55, 'rgba(0,0,0,0.22)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = grd; x.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.001; m.scale.set(3.4, 1.7, 1);
  return m;
}

// ---------- one viewer
class Viewer {
  constructor(el) {
    this.el = el; this.kind = el.dataset.viewer;
    const renderer = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // a GPU that rejects a shader draws nothing: drop the canvas so the still poster under it shows
    renderer.debug.onShaderError = (gl, program, vs, fs) => {
      console.error('viewer: shader rejected', gl.getProgramInfoLog(program));
      this.failed = true; el.classList.remove('has-frame', 'is-live'); el.classList.add('is-fallback');
      renderer.domElement.remove(); cancelAnimationFrame(this.raf);
    };
    renderer.domElement.className = 'viewer__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    const scene = this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const cam = this.camera = new THREE.PerspectiveCamera(this.kind === 'hero' ? 26 : 32, 2, 0.1, 50);
    if (this.kind === 'hero') cam.position.set(1.1, 1.05, 5.2); else cam.position.set(2.6, 1.6, 3.6);

    const key = new THREE.DirectionalLight('#fff4e6', 2.2); key.position.set(2.5, 4.2, 3);
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.0004;
    Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2, bottom: -2, near: 0.5, far: 12 });
    const rim = new THREE.DirectionalLight('#ffb27a', this.kind === 'hero' ? 1.3 : 0.7); rim.position.set(-3, 2, -2.5);
    scene.add(key, rim, new THREE.HemisphereLight('#fff6ec', '#2a2420', 0.35));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.32 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    scene.add(floor, this.shadow = contactShadow());

    this.pivot = new THREE.Group(); scene.add(this.pivot);
    this.rebuild();

    const ctl = this.controls = new OrbitControls(cam, renderer.domElement);
    ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.enableZoom = false; ctl.enablePan = false;
    ctl.minPolarAngle = Math.PI * 0.2; ctl.maxPolarAngle = Math.PI * 0.47;
    ctl.target.set(0, 0.36, 0);
    ctl.autoRotate = !reduce; ctl.autoRotateSpeed = this.kind === 'hero' ? 0.55 : 0.35;
    ctl.addEventListener('start', () => { this.el.classList.add('is-dragged'); });
    ctl.update();

    this.visible = false; this.paused = false; this.dirty = true;
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.loop(); }, { rootMargin: '120px' }).observe(el);
    new ResizeObserver(() => this.resize()).observe(el);
    this.resize();

    if (this.kind === 'hero' && !reduce) this.addPause();
    el.classList.add('is-live');
  }
  addPause() {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'loop-pause'; b.setAttribute('aria-label', 'Pause the turning sofa');
    const icon = p => (b.innerHTML = p ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>');
    icon(false);
    b.addEventListener('click', () => {
      this.paused = !this.paused; this.controls.autoRotate = !this.paused; icon(this.paused);
      b.setAttribute('aria-label', this.paused ? 'Play the turning sofa' : 'Pause the turning sofa');
      if (!this.paused) this.loop();
    });
    this.el.appendChild(b);
  }
  rebuild() {
    this.pivot.clear();
    this.mats = makeMaterials();
    const sofa = buildSofa(this.mats, state.seats);
    this.pivot.add(sofa);
    this.shadow.scale.set(sofa.userData.width + 1.1, 1.75, 1);
    this.fit(sofa.userData.width);
    this.dirty = true; this.loop();
  }
  fit(width) {
    // keep the sofa's long side at the same share of the frame whatever its seat count
    const base = this.kind === 'hero' ? 5.2 : 4.4;
    const k = Math.max(1, width / 2.34);
    const dir = this.camera.position.clone().sub(new THREE.Vector3(0, 0.36, 0)).normalize();
    this.camera.position.copy(dir.multiplyScalar(base * (0.82 + 0.18 * k) * (this.aspectScale || 1))).add(new THREE.Vector3(0, 0.36, 0));
  }
  recolour() {
    const f = FABRICS[state.fabric], l = LEGS[state.legs];
    this.tween = { t: 0, from: this.mats.fabric.color.clone(), to: new THREE.Color(f.color), sf: this.mats.fabric.sheenColor.clone(), st: new THREE.Color(f.sheen), rf: this.mats.fabric.roughness, rt: f.rough };
    this.mats.leg.color.set(l.color); this.mats.leg.metalness = l.metal; this.mats.leg.roughness = l.rough;
    this.loop();
  }
  resize() {
    const r = this.el.getBoundingClientRect(); if (!r.width || !r.height) return;
    this.renderer.setSize(r.width, r.height, false);
    this.camera.aspect = r.width / r.height;
    // a narrow frame (a phone) pulls the camera back so the whole sofa stays in it
    this.aspectScale = Math.max(1, (this.kind === 'hero' ? 2.1 : 1.6) / this.camera.aspect);
    this.camera.updateProjectionMatrix();
    this.fit(this.pivot.children[0]?.userData.width || 2.34);
    this.dirty = true; this.loop();
  }
  loop() {
    if (this.failed || this.raf || !this.visible) return;
    const tick = () => {
      this.raf = 0;
      if (!this.visible) return;
      let moving = this.controls.autoRotate && !this.paused;
      if (this.tween) {
        const tw = this.tween; tw.t = Math.min(1, tw.t + 0.06); const e = 1 - Math.pow(1 - tw.t, 3);
        this.mats.fabric.color.copy(tw.from).lerp(tw.to, e); this.mats.fabric.sheenColor.copy(tw.sf).lerp(tw.st, e);
        this.mats.fabric.roughness = tw.rf + (tw.rt - tw.rf) * e;
        if (tw.t >= 1) this.tween = null; moving = true;
      }
      const damped = this.controls.update();
      if (this.failed) return;
      if (moving || damped || this.dirty) { this.renderer.render(this.scene, this.camera); this.dirty = false; if (this.failed) return; this.el.classList.add('has-frame'); }
      if (moving || damped) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}

// ---------- wiring
function setPressed(group, attr, value) {
  group.querySelectorAll(`[${attr}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(value))));
}
function updateSpec() {
  const width = (state.seats * 0.665 + 0.34).toFixed(2);
  const w = document.querySelector('[data-cfg-width]'); if (w) w.textContent = `${width} m`;
  const s = document.querySelector('[data-cfg-sku]'); if (s) s.textContent = `ARL-${state.seats}-${FABRICS[state.fabric].code}-${LEGS[state.legs].code}`;
  const dimsLabel = document.querySelector('[data-dims-label]'); if (dimsLabel) dimsLabel.textContent = `${width} × 0.94 × 0.80 m`;
  const hero = document.querySelector('[data-viewer="hero"]');
  if (hero) hero.setAttribute('aria-label', `A ${['', '', 'two', 'three', 'four'][state.seats]}-seat lounge sofa in ${FABRICS[state.fabric].name.toLowerCase()} on ${state.legs === 'black' ? 'black steel' : state.legs} legs, turning slowly; drag to turn it`);
}

function init() {
  const els = [...document.querySelectorAll('[data-viewer]')];
  if (!els.length) return;
  if (!hasWebGL()) { els.forEach(el => el.classList.add('is-fallback')); return; }
  for (const el of els) { try { viewers.add(new Viewer(el)); } catch (err) { console.error('viewer', err); el.classList.add('is-fallback'); } }

  const cfg = document.querySelector('[data-config]');
  if (!cfg) return;
  cfg.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.fabric) { state.fabric = b.dataset.fabric; setPressed(cfg, 'data-fabric', state.fabric); viewers.forEach(v => v.recolour()); }
    else if (b.dataset.legs) { state.legs = b.dataset.legs; setPressed(cfg, 'data-legs', state.legs); viewers.forEach(v => v.recolour()); }
    else if (b.dataset.seats) { state.seats = +b.dataset.seats; setPressed(cfg, 'data-seats', state.seats); viewers.forEach(v => v.rebuild()); }
    else if (b.hasAttribute('data-room')) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); cfg.classList.toggle('is-room', on); }
    else if (b.hasAttribute('data-dims')) { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); cfg.classList.toggle('is-dims', on); }
    else return;
    updateSpec();
  });
  const app = cfg.querySelector('[data-viewer="app"]');
  if (app && !app.querySelector('.dims')) {
    const d = document.createElement('div'); d.className = 'dims'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<span class="dims__line"></span><span class="dims__label" data-dims-label>2.30 × 0.94 × 0.80 m</span>';
    app.appendChild(d);
  }
  updateSpec();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
