// BR Code.ai product designer: a frameless glass balustrade in 3D, rendered with real glass (transmission,
// refraction and the sky behind it), a metal shoe channel and a handrail on an oak deck. The glass and handrail
// choices are made in js/lux.js (it sets data-glass and data-rail on the [data-railing] frame, the name and the price);
// this module only draws them, and floats those same buttons in the scene on a uikit panel (js/ui3d.js).
import { THREE, Stage, reduce, rbox, at, woodTexture, contactShadow, hasWebGL, duskSky, ui3d, onFirstUse } from './stage.js';

const RUN = 4.2, H = 1.0, PANES = 4, GAP = 0.03, T = 0.015;
const GLASS = {
  clear: { color: '#ffffff', attenuationColor: '#cfe9e3', attenuationDistance: 0.6, roughness: 0.02, transmission: 1 },
  bronze: { color: '#d9a679', attenuationColor: '#8a5530', attenuationDistance: 0.25, roughness: 0.03, transmission: 0.96 },
  frosted: { color: '#ffffff', attenuationColor: '#eef4f4', attenuationDistance: 1.2, roughness: 0.42, transmission: 0.9 },
};
const RAIL = {
  steel: { color: '#cfd3d8', metalness: 1, roughness: 0.22 },
  black: { color: '#1b1c1e', metalness: 0.55, roughness: 0.5 },
  brass: { color: '#c99a58', metalness: 1, roughness: 0.28 },
};

class Railing {
  constructor(panel) {
    this.panel = panel;
    const el = panel.querySelector('[data-viewer="railing"]');
    const st = this.stage = new Stage(el, { fov: 30, far: 80, exposure: 0.55, post: { ao: { radius: 0.15, intensity: 0.8 }, bloom: { strength: 0.18, radius: 0.4, threshold: 2.4 } } });
    const s = st.scene;
    // a terrace at golden hour: the physical sky is what the glass shows and reflects
    const { sky } = duskSky(st, { elevation: 5, azimuth: 235, turbidity: 6, rayleigh: 2, envScale: 1.4, size: 60 });
    s.add(sky);
    const sun = new THREE.DirectionalLight('#ffd0a0', 3.6); sun.position.set(-4, 5, 3);
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; sun.shadow.bias = -0.0004;
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 2, bottom: -2, near: 1, far: 14 });
    s.add(sun, new THREE.HemisphereLight('#ffe9d2', '#4a3b2e', 0.35));

    // the deck: oak boards running along the edge, the slab under them
    const deck = rbox(RUN + 1.2, 0.05, 2.4, 0.01, new THREE.MeshStandardMaterial({ map: woodTexture({ base: '#b88a5c', dark: '#7d5634', planks: 10, repeat: [2, 2] }), roughness: 0.55 }));
    s.add(at(deck, 0, -0.025, -0.7));
    s.add(at(rbox(RUN + 1.2, 0.22, 2.4, 0.02, new THREE.MeshStandardMaterial({ color: '#d6d0c6', roughness: 0.9 })), 0, -0.16, -0.7));
    const shadow = contactShadow(RUN + 0.6, 0.7, 0.35); shadow.position.set(0, 0.003, 0.05); s.add(shadow);

    this.glassMat = new THREE.MeshPhysicalMaterial({ metalness: 0, ior: 1.52, thickness: T * 6, specularIntensity: 1, envMapIntensity: 1.2, side: THREE.DoubleSide });
    this.railMat = new THREE.MeshPhysicalMaterial({ clearcoat: 0.3, clearcoatRoughness: 0.2 });
    const g = this.group = new THREE.Group(); s.add(g);
    // the shoe: a low channel the panes stand in, with a slot along its top
    g.add(at(rbox(RUN, 0.11, 0.1, 0.008, this.railMat), 0, 0.055, 0));
    // the panes, with a thin edge of polished glass catching the light
    const w = (RUN - GAP * (PANES + 1)) / PANES;
    for (let i = 0; i < PANES; i++) {
      const x = -RUN / 2 + GAP + w / 2 + i * (w + GAP);
      const pane = rbox(w, H - 0.06, T, 0.004, this.glassMat); pane.castShadow = false; g.add(at(pane, x, 0.08 + (H - 0.06) / 2, 0));
    }
    // the handrail: a slotted cap along the top edge, rounded, with end caps
    const rail = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, RUN - 0.05, 6, 20), this.railMat);
    rail.rotation.z = Math.PI / 2; rail.position.set(0, H + 0.035, 0); rail.castShadow = true; g.add(rail);

    const ctl = st.controls; ctl.minPolarAngle = Math.PI * 0.3; ctl.maxPolarAngle = Math.PI * 0.49; ctl.minAzimuthAngle = -1.25; ctl.maxAzimuthAngle = 1.25;
    ctl.autoRotateSpeed = 0.5; st.autoTurn = !reduce;
    
    st.resizers.add(() => this.fit());
    st.addPause('the turning railing');
    this.apply(); this.fit();
    new MutationObserver(() => this.apply()).observe(panel, { attributes: true, attributeFilter: ['data-glass', 'data-rail'] });

    // the glass and the handrail float in the scene on a uikit panel at the right (the frame is mirrored)
    ui3d(st, panel, {
      place: 'right', width: 292, tilt: -8, shift: -160, title: '[data-pd-crumb]', onFit: () => this.fit(),
      groups: [{ label: 'Glass', select: '[data-pd-glass]' }, { label: 'Handrail', select: '[data-pd-rail]' }],
      readouts: [{ label: 'Spec', select: '[data-pd-name]' }, { label: 'Price', select: '[data-pd-price]' }],
    });
  }
  apply() {
    const gl = GLASS[this.panel.dataset.glass] ?? GLASS.clear, rl = RAIL[this.panel.dataset.rail] ?? RAIL.steel;
    const m = this.glassMat;
    m.color.set(gl.color); m.attenuationColor.set(gl.attenuationColor); m.attenuationDistance = gl.attenuationDistance;
    m.roughness = gl.roughness; m.transmission = gl.transmission; m.needsUpdate = true;
    this.railMat.color.set(rl.color); this.railMat.metalness = rl.metalness; this.railMat.roughness = rl.roughness;
    this.stage.wake();
  }
  fit() {
    // three-quarters along the run, far enough back that the whole balustrade and a strip of deck fit
    // the share of the frame beside the 3D panel (stage.freeFrac)
    const cam = this.stage.camera, a = (cam.aspect || 0.7) * (this.stage.freeFrac ?? 1);
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), th = tv * a;
    const d = Math.max((H / 2 + 0.5) / tv, (RUN * 0.62) / th);
    cam.position.copy(new THREE.Vector3(0.75, 0.42, 1).normalize().multiplyScalar(d).add(new THREE.Vector3(0, 0.5, 0)));
    this.stage.controls.target.set(0, 0.5, 0);
    this.stage.controls.update(); this.stage.wake();
  }
}

function init() {
  const panel = document.querySelector('[data-railing]'); if (!panel || !panel.querySelector('[data-viewer="railing"]')) return;
  if (!hasWebGL()) return; // the HTML options stay
  onFirstUse(panel, () => { try { new Railing(panel); } catch (err) { console.error('railing', err); } });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
