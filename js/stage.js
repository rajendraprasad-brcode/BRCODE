// BR Code.ai: one shared 3D stage for every live viewer on the page (the tower hero, the wardrobe, the kitchen).
// It owns the renderer, the light and environment, the orbit, the tweens and the render loop. The loop runs only
// while the viewer is on screen and something moves; a rejected shader drops the canvas so the still poster shows.
import * as THREE from 'three';
import { OrbitControls } from './vendor/addons/OrbitControls.js';
import { RoomEnvironment } from './vendor/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/addons/RoundedBoxGeometry.js';
import { EffectComposer } from './vendor/addons/postprocessing/EffectComposer.js';
import { RenderPass } from './vendor/addons/postprocessing/RenderPass.js';
import { GTAOPass } from './vendor/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from './vendor/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './vendor/addons/postprocessing/OutputPass.js';
import { Sky } from './vendor/addons/objects/Sky.js';

export { THREE };
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// a phone or a touch tablet skips the ambient-occlusion pass and renders at a lower pixel ratio
export const lite = matchMedia('(max-width: 639px), (pointer: coarse)').matches;

// a physical dusk sky: the backdrop the camera sees and the light the glass and metal reflect
export function duskSky(stage, { elevation = 3.5, azimuth = 210, turbidity = 7, rayleigh = 2.2, mie = 0.006, envScale = 1, size = 50 } = {}) {
  const sky = new Sky(); sky.scale.setScalar(size); // inside the camera's far plane
  const u = sky.material.uniforms;
  u.turbidity.value = turbidity; u.rayleigh.value = rayleigh; u.mieCoefficient.value = mie; u.mieDirectionalG.value = 0.86;
  const sun = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - elevation), THREE.MathUtils.degToRad(azimuth));
  u.sunPosition.value.copy(sun);
  const envScene = new THREE.Scene(); const envSky = sky.clone(); envScene.add(envSky);
  const env = stage.pmrem.fromScene(envScene, 0.02).texture;
  stage.scene.environment = env; stage.scene.environmentIntensity = envScale;
  return { sky, sun, env };
}

// lit and dark windows on a facade, drawn once: an emissive map for the city around the tower
export function windowsTexture({ cols = 8, rows = 16, lit = 0.45, seed = 11 } = {}) {
  const c = document.createElement('canvas'); c.width = cols * 16; c.height = rows * 16; const x = c.getContext('2d');
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (r() > lit) continue;
    const w = 0.7 + r() * 0.3; x.fillStyle = `rgb(${255 * w | 0},${(170 + r() * 50) * w | 0},${(90 + r() * 50) * w | 0})`;
    x.fillRect(i * 16 + 3, j * 16 + 3, 10, 10);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t;
}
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
  constructor(el, { fov = 30, far = 120, exposure = 1.05, post = null } = {}) {
    this.el = el;
    const renderer = this.renderer = new THREE.WebGLRenderer({ antialias: !post, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: location.search.includes('poster') });
    renderer.setPixelRatio(Math.min(devicePixelRatio, post ? (lite ? 1.25 : 1.5) : 2));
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
    // a phone starts drawing further ahead: its first frame (the shaders compiling) is ready before the view arrives
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.wake(); }, { rootMargin: lite ? '400px' : '120px' }).observe(el);
    if (post) this.setupPost(post);
    new ResizeObserver(() => this.resize()).observe(el);
    (el.closest('[data-live]') || el).addEventListener('refit', () => this.refit());
    el.classList.add('is-live');
  }
  // the finishing chain: a multisampled HDR render, ambient occlusion in the corners and contacts,
  // a soft bloom on what glows (windows, lamps), then tone mapping and colour space in the output pass
  setupPost({ ao = null, bloom = null } = {}) {
    const r = this.renderer;
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    const c = this.composer = new EffectComposer(r, target);
    c.addPass(this.renderPass = new RenderPass(this.scene, this.camera));
    if (ao && !lite) {
      const g = this.gtao = new GTAOPass(this.scene, this.camera, 1, 1);
      g.updateGtaoMaterial({ radius: ao.radius ?? 0.25, distanceExponent: 1, thickness: ao.thickness ?? 1, scale: ao.scale ?? 1, samples: 16 });
      g.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 16 });
      g.blendIntensity = ao.intensity ?? 1;
      c.addPass(g);
    }
    if (bloom) c.addPass(this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), bloom.strength ?? 0.4, bloom.radius ?? 0.5, bloom.threshold ?? 0.9));
    c.addPass(new OutputPass());
  }
  // direct: draw straight to the screen, skipping AO, bloom and tone mapping (a finished render, as a panorama, is shown as it is)
  draw() {
    if (!this.composer || this.direct) { this.renderer.render(this.scene, this.camera); return; }
    this.renderPass.scene = this.scene; this.renderPass.camera = this.camera;
    if (this.gtao) { this.gtao.scene = this.scene; this.gtao.camera = this.camera; }
    this.composer.render();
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
  // held: the scene is built but nothing is drawn (the GPU idles) while the page shows its pre-rendered stand-in
  hold() { this.held = true; this.el.classList.add('is-held'); }
  release() { if (!this.held) return; this.held = false; this.el.classList.remove('is-held'); this.wake(); }
  resize() {
    const r = this.el.getBoundingClientRect(); if (!r.width || !r.height) return;
    this.renderer.setSize(r.width, r.height, false);
    if (this.composer) { this.composer.setPixelRatio(this.renderer.getPixelRatio()); this.composer.setSize(r.width, r.height); }
    this.camera.aspect = r.width / r.height; this.camera.updateProjectionMatrix();
    this.size = { w: r.width, h: r.height }; this.lift = this.liftTarget(); this.applyLift();
    this.resizers.forEach(f => f(r)); this.wake();
  }
  // a phone floats the options over the lower part of the view (css/mobile.css sets --view-lift, a share of the
  // height): the picture is lifted by that much, so the model sits in the open part above the options
  liftTarget() { return parseFloat(getComputedStyle(this.el).getPropertyValue('--view-lift')) || 0; }
  applyLift() {
    const s = this.size; if (!s) return;
    if (this.lift) this.camera.setViewOffset(s.w, s.h, 0, s.h * this.lift, s.w, s.h); else this.camera.clearViewOffset();
    this.dirty = true;
  }
  // the options sheet opened or closed: glide the picture to its new place
  refit() {
    const t = this.liftTarget(), from = this.lift || 0; if (Math.abs(t - from) < 0.001) return;
    this.tween(420, k => { this.lift = from + (t - from) * k; this.applyLift(); });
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
    if (this.failed || this.raf || !this.visible || this.held) return;
    const tick = () => {
      this.raf = 0;
      if (!this.visible || this.failed || this.held) return;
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
        this.draw(); this.dirty = false;
        if (this.failed) return; this.el.classList.add('has-frame'); this.afterRender?.();
      }
      if (busy) this.raf = requestAnimationFrame(tick);
    };
    this.clock.getDelta();
    this.raf = requestAnimationFrame(tick);
  }
}

// the floating 3D option panel (js/ui3d.js, built from src/ui3d.js on pmndrs uikit): loaded on a desktop only.
// A phone or a touch tablet keeps the HTML controls, which fit a finger and a small screen better.
// Pre-rendered first: every viewer starts as a still or a video rendered offline in Blender, and its WebGL scene
// runs only once the visitor starts using it: a press or a tap, keyboard focus inside it, or the pointer resting on
// it for a moment. ?live starts every viewer at once (posters, checks).
// On a desktop a viewer also starts as it comes near the screen, so its floating 3D option panel is already up when
// the visitor arrives: one look from the first frame, never the HTML panel swapping for the 3D one. A started viewer
// still draws nothing while it is off screen (Stage.visible). Phones and touch screens keep the HTML options (a sheet
// floating over the view, css/mobile.css) and start the same way, a little nearer the screen.
export const liveAll = new URLSearchParams(location.search).has('live');
export function onFirstUse(root, start, { dwell = 450 } = {}) {
  let done = false, timer = 0;
  const go = () => { if (done) return; done = true; clearTimeout(timer); off(); start(); };
  const rest = e => { if ((e.movementX || e.movementY) && !timer) timer = setTimeout(go, dwell); };
  const leave = () => { clearTimeout(timer); timer = 0; };
  const now = ['pointerdown', 'focusin', 'keydown', 'touchstart'];
  let near = null;
  const off = () => {
    near?.disconnect();
    now.forEach(t => root.removeEventListener(t, go, true));
    root.removeEventListener('pointermove', rest); root.removeEventListener('pointerleave', leave);
  };
  if (liveAll) { go(); return; }
  now.forEach(t => root.addEventListener(t, go, { capture: true, passive: true }));
  root.addEventListener('pointermove', rest, { passive: true }); root.addEventListener('pointerleave', leave);
  // a phone starts it nearer the screen (one 3D view at a time is built ahead), so its full-frame 3D is live on
  // arrival, never the wide still in the tall frame first
  if ('IntersectionObserver' in window) {
    near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) go(); }, { rootMargin: lite ? '500px 0px' : '700px 0px' });
    near.observe(root);
  }
}

export function ui3d(stage, root, opts) {
  // ?poster: the stills are shot under the page's own HTML options, so the 3D panel stays out of them
  if (lite || stage.failed || location.search.includes('poster')) return;
  import('./ui3d.js').then(m => { if (!stage.failed) stage.ui3d = m.mountUI3D(stage, root, opts); })
    .catch(err => console.warn('ui3d: the 3D panel did not load; the HTML controls stay', err));
}

export function setPressed(root, attr, value) {
  root.querySelectorAll(`[${attr}]`).forEach(b => b.setAttribute('aria-pressed', String(b.getAttribute(attr) === String(value))));
}
