// BR Code.ai: one shared 3D stage for every live viewer on the page (the tower hero, the wardrobe, the kitchen).
// It owns the renderer, the light and environment, the orbit, the tweens and the render loop. The loop runs only
// while the viewer is on screen and something moves; a rejected shader drops the canvas so the still poster shows.
import * as THREE from 'three';
import { OrbitControls } from './vendor/addons/OrbitControls.js';
import { RoomEnvironment } from './vendor/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/addons/RoundedBoxGeometry.js';

export { THREE };
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = t => 1 - Math.pow(1 - t, 3);

export function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

// ---------- small builders shared by the models
export function rbox(w, h, d, r, mat) {
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.999) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
}
export function at(mesh, x, y, z) { mesh.position.set(x, y, z); return mesh; }

// a wood grain drawn once on a canvas: planks for floors, a long grain for fronts
export function woodTexture({ base = '#b88a5c', dark = '#8a6038', planks = 0, size = 512, repeat = [1, 1] } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, size, size);
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const y = rnd() * size; x.strokeStyle = dark; x.globalAlpha = 0.05 + rnd() * 0.12; x.lineWidth = 0.6 + rnd() * 2.2;
    x.beginPath(); x.moveTo(0, y);
    for (let s = 0; s <= size; s += 32) x.lineTo(s, y + Math.sin(s / (40 + rnd() * 60) + i) * (2 + rnd() * 4));
    x.stroke();
  }
  x.globalAlpha = 1;
  if (planks) {
    const ph = size / planks;
    for (let p = 0; p < planks; p++) {
      x.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.07})`; x.fillRect(0, p * ph, size, ph);
      x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, p * ph, size, 1.5);
      const cut = rnd() * size; x.fillRect(cut, p * ph, 1.5, ph);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]); t.anisotropy = 4; return t;
}

// a soft round shadow under an object, drawn once
export function contactShadow(w = 3, d = 1.6, a = 0.5) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 8, 128, 128, 128);
  g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.55, `rgba(0,0,0,${a * 0.4})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002; m.scale.set(w, d, 1); return m;
}

// ---------- the stage
export class Stage {
  constructor(el, { fov = 30, far = 120, exposure = 1.05 } = {}) {
    this.el = el;
    const renderer = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: location.search.includes('poster') });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // a GPU that rejects a shader draws nothing: drop the canvas so the still poster under it shows
    renderer.debug.onShaderError = (gl, program) => {
      console.error('viewer: shader rejected', gl.getProgramInfoLog(program));
      this.failed = true; el.classList.remove('has-frame', 'is-live'); el.classList.add('is-fallback');
      el.closest('[data-live]')?.classList.add('is-fallback');
      renderer.domElement.remove(); cancelAnimationFrame(this.raf);
    };
    renderer.domElement.className = 'viewer__canvas';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);

    this.scene = new THREE.Scene();
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envTex = this.pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTex;

    this.camera = new THREE.PerspectiveCamera(fov, 2, 0.05, far);
    const ctl = this.controls = new OrbitControls(this.camera, renderer.domElement);
    ctl.enableDamping = true; ctl.dampingFactor = 0.08; ctl.enableZoom = false; ctl.enablePan = false;
    ctl.addEventListener('start', () => el.classList.add('is-dragged'));

    this.tweens = new Set(); this.updaters = new Set(); this.resizers = new Set();
    this.visible = false; this.paused = false; this.dirty = true; this.clock = new THREE.Clock();
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.wake(); }, { rootMargin: '120px' }).observe(el);
    new ResizeObserver(() => this.resize()).observe(el);
    el.classList.add('is-live');
  }
  // tween a 0..1 progress through fn over ms; resolves when done (instant under reduced motion)
  tween(ms, fn, ease = easeInOut) {
    return new Promise(res => {
      if (reduce || ms <= 0) { fn(1); this.wake(); res(); return; }
      this.tweens.add({ t0: performance.now(), ms, fn, ease, res }); this.wake();
    });
  }
  // fly the camera and the orbit target to a new pose
  fly(pos, target, ms = 1400) {
    const p0 = this.camera.position.clone(), t0 = this.controls.target.clone();
    const p1 = new THREE.Vector3(...pos), t1 = new THREE.Vector3(...target);
    return this.tween(ms, k => { this.camera.position.lerpVectors(p0, p1, k); this.controls.target.lerpVectors(t0, t1, k); });
  }
  wake() { this.dirty = true; this.loop(); }
  resize() {
    const r = this.el.getBoundingClientRect(); if (!r.width || !r.height) return;
    this.renderer.setSize(r.width, r.height, false);
    this.camera.aspect = r.width / r.height; this.camera.updateProjectionMatrix();
    this.resizers.forEach(f => f(r)); this.wake();
  }
  addPause(what) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'loop-pause';
    const set = () => {
      b.innerHTML = this.paused ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>';
      b.setAttribute('aria-label', `${this.paused ? 'Play' : 'Pause'} ${what}`); b.setAttribute('aria-pressed', String(this.paused));
    };
    set();
    b.addEventListener('click', () => { this.paused = !this.paused; set(); this.onPause?.(this.paused); this.wake(); });
    (this.el.closest('[data-live]') || this.el).appendChild(b);
    return b;
  }
  loop() {
    if (this.failed || this.raf || !this.visible) return;
    const tick = () => {
      this.raf = 0;
      if (!this.visible || this.failed) return;
      const now = performance.now(), dt = Math.min(this.clock.getDelta(), 0.2);
      let busy = false;
      for (const tw of this.tweens) {
        const p = Math.min(1, (now - tw.t0) / tw.ms); tw.fn(tw.ease(p)); busy = true;
        if (p >= 1) { this.tweens.delete(tw); tw.res(); }
      }
      for (const u of this.updaters) if (u(dt, now)) busy = true;
      const turning = this.controls.enabled && this.autoTurn && !this.paused;
      if (this.controls.enabled) { this.controls.autoRotate = turning; if (this.controls.update()) busy = true; }
      if (turning) busy = true;
      if (busy || this.dirty) {
        this.renderer.render(this.scene, this.camera); this.dirty = false;
        if (this.failed) return; this.el.classList.add('has-frame'); this.afterRender?.();
      }
      if (busy) this.raf = requestAnimationFrame(tick);
    };
    this.clock.getDelta();
    this.raf = requestAnimationFrame(tick);
  }
}

export function setPressed(root, attr, value) {
  root.querySelectorAll(`[${attr}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(value))));
}
