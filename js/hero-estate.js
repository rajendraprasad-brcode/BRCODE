// BR Code.ai hero: a residential tower in 3D. The buyer picks a floor (the floors above lift away), picks a flat
// on the opened floor plate, then walks through the flat's interior. Sample data: a 12-floor tower, 4 flats a floor.
// The tower is the Blender model models/tower.glb (blender/tower.py, in metres, drawn here at 1:10): a typical
// floor cloned twelve times, the podium, the crown and two street trees, in an afternoon daylight. Until it has
// loaded, or if it fails, the boxes drawn below stand in for it. The glass and the lit rooms stay drawn here:
// they are what the buyer hovers and clicks.
import { THREE, Stage, reduce, easeOut, easeInOut, rbox, at, woodTexture, hasWebGL, duskSky, ui3d } from './stage.js';
import { GLTFLoader } from './vendor/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from './vendor/addons/loaders/DRACOLoader.js';

const FLOORS = 12, FH = 0.32, W = 2.4, D = 1.6, PODIUM = 0.45, LIFT = 1.15;
const FLATS = [
  { id: 'A', x: -0.6, z: -0.4, beds: 3, area: 112, view: 'North and west light' },
  { id: 'B', x: 0.6, z: -0.4, beds: 2, area: 86, view: 'North and east light' },
  { id: 'C', x: -0.6, z: 0.4, beds: 2, area: 84, view: 'South-west, with a balcony' },
  { id: 'D', x: 0.6, z: 0.4, beds: 1, area: 58, view: 'South-east, with a balcony' },
];
const STATUS = { available: { name: 'Available', color: '#ff6b1a' }, reserved: { name: 'Reserved', color: '#d8c3a0' }, sold: { name: 'Sold', color: '#55524d' } };
const statusOf = (f, id) => { const h = (f * 7 + id.charCodeAt(0) * 13 + (f % 3) * 5) % 10; return h < 5 ? 'available' : h < 7 ? 'reserved' : 'sold'; };
const pad = n => String(n).padStart(2, '0');
const floorY = i => PODIUM + i * FH;

// ---------- textures drawn once (1 unit = 10 m)
function canvasTex(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t;
}
const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// a lit room seen from outside: a bright ceiling, a warm wash falling off to the floor, curtains and furniture in silhouette
const roomTex = canvasTex(256, 128, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff1d8'); g.addColorStop(0.18, '#ffd29a'); g.addColorStop(0.7, '#a8693a'); g.addColorStop(1, '#3a2414');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = rng(5);
  for (let i = 0; i < 9; i++) { const px = r() * w; x.fillStyle = `rgba(255,248,230,${0.5 + r() * 0.4})`; x.beginPath(); x.ellipse(px, 6, 14, 4, 0, 0, Math.PI * 2); x.fill(); }
  x.fillStyle = 'rgba(40,24,14,.55)';
  for (let i = 0; i < 6; i++) { const px = r() * w, ww = 18 + r() * 40, hh = 18 + r() * 26; x.fillRect(px, h - hh - 8, ww, hh); }
  x.fillStyle = 'rgba(255,235,205,.35)'; for (let i = 0; i < 4; i++) x.fillRect(r() * w, 0, 10 + r() * 16, h);
});
// sandstone cladding for the podium
const stoneTex = canvasTex(512, 512, (x, w, h) => {
  x.fillStyle = '#a89a88'; x.fillRect(0, 0, w, h); const r = rng(9);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const o = (j % 2) * 64; x.fillStyle = `rgba(${90 + r() * 40},${80 + r() * 30},${70 + r() * 25},${0.12 + r() * 0.15})`; x.fillRect(i * 128 + o, j * 64, 126, 62); }
  x.fillStyle = 'rgba(40,32,26,.45)'; for (let j = 0; j <= 8; j++) x.fillRect(0, j * 64, w, 2); for (let j = 0; j < 8; j++) for (let i = 0; i <= 4; i++) x.fillRect(i * 128 + (j % 2) * 64, j * 64, 2, 64);
}, { repeat: [3, 1] });
// the site plan, 40 × 40 units: asphalt, kerbed roads with lane marks, a paved plaza, lawns and planting
const SITE = 40, PX = 2048, u2p = v => (v / SITE + 0.5) * PX;
const siteTex = canvasTex(PX, PX, (x) => {
  const r = rng(21);
  x.fillStyle = '#55534f'; x.fillRect(0, 0, PX, PX);
  for (let i = 0; i < 16000; i++) { x.fillStyle = r() > 0.5 ? `rgba(255,255,255,${r() * 0.05})` : `rgba(0,0,0,${r() * 0.07})`; x.fillRect(r() * PX, r() * PX, 2, 2); }
  const rect = (x0, z0, x1, z1, fill) => { x.fillStyle = fill; x.fillRect(u2p(x0), u2p(z0), u2p(x1) - u2p(x0), u2p(z1) - u2p(z0)); };
  // city blocks of pavement between the roads
  for (const [a, b] of [[-20, -4.4], [-3.0, 3.0], [4.4, 20]]) for (const [c, d] of [[-20, -3.6], [-2.2, 2.6], [4.0, 20]]) rect(a, c, b, d, '#9a9389');
  // lawns and planting round the tower plot
  rect(-2.9, -2.1, 2.9, 2.5, '#b3aa9c');
  for (const [a, c, b, d] of [[-2.8, 1.75, -1.35, 2.4], [1.35, 1.75, 2.8, 2.4], [-2.8, -2.0, -1.9, 1.6], [1.9, -2.0, 2.8, 1.6]]) rect(a, c, b, d, '#5b7536');
  // plaza paving joints
  x.strokeStyle = 'rgba(60,52,44,.3)'; x.lineWidth = 1.5;
  for (let v = -2.9; v <= 2.9; v += 0.25) { x.beginPath(); x.moveTo(u2p(v), u2p(-2.1)); x.lineTo(u2p(v), u2p(2.5)); x.stroke(); }
  for (let v = -2.1; v <= 2.5; v += 0.25) { x.beginPath(); x.moveTo(u2p(-2.9), u2p(v)); x.lineTo(u2p(2.9), u2p(v)); x.stroke(); }
  // lane marks and crossings
  x.fillStyle = 'rgba(235,228,210,.75)';
  for (let v = -20; v < 20; v += 0.6) { x.fillRect(u2p(v), u2p(3.3) - 2, 18, 4); x.fillRect(u2p(-3.7) - 2, u2p(v), 4, 18); }
  for (let k = 0; k < 7; k++) x.fillRect(u2p(-3.0) + k * 14, u2p(2.65), 7, u2p(4.0) - u2p(2.65));
  // kerbs
  x.fillStyle = '#c9c3b8';
  for (const z of [2.6, 4.0]) x.fillRect(0, u2p(z) - 3, PX, 6);
  for (const v of [-4.4, -3.0]) x.fillRect(u2p(v) - 3, 0, 6, PX);
});

// a daytime facade for the neighbouring towers: glass bands with the sky in them, light spandrels, mullions
function facadeTex(cols, rows, seed) {
  const r = rng(seed);
  return canvasTex(cols * 16, rows * 16, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fb3c4'); g.addColorStop(1, '#5d6b77');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let j = 0; j < rows; j++) {
      x.fillStyle = '#cfcac1'; x.fillRect(0, j * 16 + 12, w, 4);
      for (let i = 0; i < cols; i++) { x.fillStyle = `rgba(20,26,32,${0.05 + r() * 0.25})`; x.fillRect(i * 16 + 1, j * 16, 14, 12); }
    }
    x.fillStyle = 'rgba(40,44,48,.55)'; for (let i = 0; i <= cols; i++) x.fillRect(i * 16, 0, 1, h);
  });
}

// ---------- materials
const M = {
  slab: new THREE.MeshStandardMaterial({ color: '#ddd5c8', roughness: 0.5 }),
  fin: new THREE.MeshStandardMaterial({ color: '#b0835a', metalness: 1, roughness: 0.3 }),
  podium: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.72 }),
  lobby: new THREE.MeshStandardMaterial({ color: '#120c08', emissive: '#ffffff', emissiveMap: roomTex, emissiveIntensity: 2.6, roughness: 0.2 }),
  canopy: new THREE.MeshStandardMaterial({ color: '#1d1a17', metalness: 0.6, roughness: 0.35 }),
  rail: new THREE.MeshPhysicalMaterial({ color: '#cfe0e8', metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.28, envMapIntensity: 1.5 }),
  plate: new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.85 }),
  wall: new THREE.MeshStandardMaterial({ color: '#faf7f2', roughness: 0.9 }),
  core: new THREE.MeshStandardMaterial({ color: '#3a3532', roughness: 0.7 }),
  furn: new THREE.MeshStandardMaterial({ color: '#cbbfae', roughness: 0.8 }),
  leaf: new THREE.MeshStandardMaterial({ color: '#40532f', roughness: 0.85, flatShading: true }),
  leaf2: new THREE.MeshStandardMaterial({ color: '#566b39', roughness: 0.85, flatShading: true }),
  trunk: new THREE.MeshStandardMaterial({ color: '#3b2b1f', roughness: 0.9 }),
  site: new THREE.MeshStandardMaterial({ map: siteTex, roughness: 0.82, metalness: 0.0 }),
  pole: new THREE.MeshStandardMaterial({ color: '#2a2725', metalness: 0.7, roughness: 0.4 }),
  lamp: new THREE.MeshStandardMaterial({ color: '#f2efe8', emissive: '#ffd39a', emissiveIntensity: 0.15, roughness: 0.3 }),
};
// low-iron curtain glass: it mirrors the daylight sky and the city, and lets the rooms show through faintly
const glassMat = () => new THREE.MeshPhysicalMaterial({ color: '#3d5566', metalness: 0.85, roughness: 0.04, transparent: true, opacity: 0.72, envMapIntensity: 1.2, emissive: '#ff6b1a', emissiveIntensity: 0 });

// a broadleaf tree: a trunk and three lumpy crowns
function tree(s = 1, seed = 1) {
  const g = new THREE.Group(), r = rng(seed * 97 + 3);
  g.add(at(rbox(0.025 * s, 0.24 * s, 0.025 * s, 0, M.trunk), 0, 0.12 * s, 0));
  for (let k = 0; k < 3; k++) {
    const geo = new THREE.IcosahedronGeometry((0.1 + r() * 0.06) * s, 1), p = geo.attributes.position;
    for (let v = 0; v < p.count; v++) p.setXYZ(v, p.getX(v) * (0.85 + r() * 0.3), p.getY(v) * (0.8 + r() * 0.3), p.getZ(v) * (0.85 + r() * 0.3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, k % 2 ? M.leaf2 : M.leaf); m.castShadow = true; m.receiveShadow = true;
    m.position.set((r() - 0.5) * 0.12 * s, (0.3 + r() * 0.1) * s, (r() - 0.5) * 0.12 * s); g.add(m);
  }
  return g;
}
// a street lamp, off in the daylight
function streetLamp() {
  const g = new THREE.Group();
  g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.42, 6), M.pole), 0, 0.21, 0));
  g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), M.lamp), 0, 0.43, 0));
  return g;
}
// a car: a lacquered body, a dark glass cabin, head and tail lights
function car(color) {
  const g = new THREE.Group();
  const body = new THREE.MeshPhysicalMaterial({ color, metalness: 0.6, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
  g.add(at(rbox(0.44, 0.07, 0.18, 0.02, body), 0, 0.055, 0));
  g.add(at(rbox(0.24, 0.06, 0.16, 0.025, new THREE.MeshStandardMaterial({ color: '#0d1114', metalness: 0.9, roughness: 0.1 })), -0.02, 0.11, 0));
  const head = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4e0').multiplyScalar(3) }), tail = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff2a1a').multiplyScalar(2.5) });
  for (const z of [-0.06, 0.06]) { g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.018, 0.03), head), 0.222, 0.065, z)); g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.016, 0.03), tail), -0.222, 0.065, z)); }
  return g;
}

// ---------- the tower
function buildFloor(i) {
  const g = new THREE.Group(); g.position.y = floorY(i);
  // the stand-in for the Blender floor (slab, fins, balcony), until models/tower.glb has loaded
  const deco = new THREE.Group(); g.add(deco);
  deco.add(at(rbox(W + 0.1, 0.035, D + 0.1, 0.004, M.slab), 0, 0.0175, 0));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, FH - 0.04, D - 0.02), glassMat());
  glass.position.y = 0.035 + (FH - 0.04) / 2; glass.userData.floor = i; g.add(glass);
  // the rooms behind the glass: a warm glow where someone is home
  const glows = FLATS.map(f => {
    const lit = (i * 3 + f.id.charCodeAt(0)) % 5 < 3;
    const map = roomTex.clone(); map.offset.x = ((i * 0.37 + f.x) % 1 + 1) % 1; map.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({ color: '#2a2622', emissive: '#ffffff', emissiveMap: map, emissiveIntensity: lit ? DAY_LIT + ((i + f.x * 3) % 3) * 0.12 : 0.02, roughness: 1 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 0.1, FH - 0.1, D / 2 - 0.1), mat);
    b.position.set(f.x, 0.035 + (FH - 0.04) / 2, f.z); g.add(b); return b;
  });
  // bronze fins round the facade
  const fins = [];
  for (let x = -W / 2 + 0.1; x <= W / 2 - 0.09; x += 0.2) fins.push([x, D / 2 + 0.02, 0], [x, -D / 2 - 0.02, 0]);
  for (let z = -D / 2 + 0.1; z <= D / 2 - 0.09; z += 0.2) fins.push([W / 2 + 0.02, z, 1], [-W / 2 - 0.02, z, 1]);
  const finMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, FH - 0.035, 0.05), M.fin, fins.length);
  const o = new THREE.Object3D();
  fins.forEach(([a, b, side], k) => { o.position.set(a, 0.035 + (FH - 0.035) / 2, b); o.rotation.y = side ? Math.PI / 2 : 0; o.updateMatrix(); finMesh.setMatrixAt(k, o.matrix); });
  finMesh.castShadow = true; finMesh.receiveShadow = true; deco.add(finMesh);
  // south balconies with glass balustrades
  deco.add(at(rbox(W * 0.86, 0.03, 0.24, 0.004, M.slab), 0, 0.015, D / 2 + 0.12));
  deco.add(at(new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.1, 0.008), M.rail), 0, 0.08, D / 2 + 0.235));
  // the floor plate, shown when the floor opens
  const plate = new THREE.Group(); plate.visible = false; plate.position.y = 0.035;
  plate.add(at(rbox(W - 0.04, 0.012, D - 0.04, 0, M.plate), 0, 0.006, 0));
  const wall = (w, d, x, z) => plate.add(at(rbox(w, 0.11, d, 0, M.wall), x, 0.06, z));
  wall(W - 0.04, 0.025, 0, -D / 2 + 0.02); wall(W - 0.04, 0.025, 0, D / 2 - 0.02); wall(0.025, D - 0.04, -W / 2 + 0.02, 0); wall(0.025, D - 0.04, W / 2 - 0.02, 0);
  wall(0.025, D - 0.04, 0, 0); wall(W - 0.04, 0.025, 0, 0);
  plate.add(at(rbox(0.42, 0.16, 0.3, 0, M.core), 0, 0.08, 0));
  const zones = FLATS.map(f => {
    const st = statusOf(i, f.id);
    const mat = new THREE.MeshStandardMaterial({ color: STATUS[st].color, roughness: 0.6, transparent: true, opacity: 0.88, emissive: STATUS[st].color, emissiveIntensity: 0 });
    const z = at(rbox(W / 2 - 0.08, 0.014, D / 2 - 0.08, 0, mat), f.x, 0.016, f.z); z.userData = { flat: f, floor: i, status: st }; plate.add(z);
    // a few pieces of furniture to read the rooms by
    const sx = Math.sign(f.x), sz = Math.sign(f.z);
    plate.add(at(rbox(0.22, 0.05, 0.14, 0.01, M.furn), f.x + sx * 0.22, 0.045, f.z + sz * 0.12));
    plate.add(at(rbox(0.12, 0.04, 0.16, 0.01, M.furn), f.x - sx * 0.25, 0.04, f.z - sz * 0.1));
    plate.add(at(rbox(0.16, 0.035, 0.08, 0.01, M.furn), f.x + sx * 0.02, 0.035, f.z - sz * 0.18));
    return z;
  });
  g.add(plate);
  g.userData = { i, glass, glows, plate, zones, deco, lift: 0 };
  return g;
}

function buildTower() {
  const tower = new THREE.Group();
  // the podium: sandstone, a glazed lobby lit from inside, a dark metal canopy over the entrance
  const podium = new THREE.Group(); tower.add(podium);
  podium.add(at(rbox(W + 1.2, PODIUM, D + 1.2, 0.01, M.podium), 0, PODIUM / 2, 0));
  podium.add(at(rbox(W + 0.6, 0.26, 0.02, 0, M.lobby), 0, 0.15, (D + 1.2) / 2 + 0.006));
  podium.add(at(rbox(0.02, 0.26, D + 0.6, 0, M.lobby), (W + 1.2) / 2 + 0.006, 0.15, 0));
  podium.add(at(rbox(1.1, 0.025, 0.4, 0.004, M.canopy), 0, 0.3, (D + 1.2) / 2 + 0.2));
  const floors = [];
  for (let i = 0; i < FLOORS; i++) { const f = buildFloor(i); floors.push(f); tower.add(f); }
  // the crown: a roof slab, a parapet and a pergola of fins
  const crown = new THREE.Group(); crown.position.y = floorY(FLOORS);
  const crownDeco = new THREE.Group(); crown.add(crownDeco);
  crownDeco.add(at(rbox(W + 0.1, 0.05, D + 0.1, 0.004, M.slab), 0, 0.025, 0));
  for (let x = -W / 2 + 0.15; x < W / 2; x += 0.15) crownDeco.add(at(rbox(0.02, 0.22, D * 0.7, 0, M.fin), x, 0.16, 0));
  tower.add(crown);
  return { tower, floors, crown, podium, crownDeco };
}

// the street, the planting and the city round the plot
function buildContext(scene) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SITE, SITE), M.site);
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // the rest of the city floor, out to where the haze takes it
  const far = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: '#7c7770', roughness: 0.95 }));
  far.rotation.x = -Math.PI / 2; far.position.y = -0.003; scene.add(far);
  const pts = [[-2.4, 2.1], [2.4, 2.1], [-1.7, 2.15], [1.7, 2.15], [-2.4, -1.5], [2.4, -1.5], [-2.4, 0.2], [2.4, 0.3], [-2.4, -0.6], [2.4, -0.7]];
  const trees = pts.map(([x, z], k) => { const t = at(tree(0.85 + (k % 3) * 0.15, k + 1), x, 0, z); scene.add(t); return t; });
  for (let v = -9; v <= 9; v += 1.8) { scene.add(at(streetLamp(), v, 0, 2.7)); scene.add(at(streetLamp(), -2.9, 0, v + 0.6)); }
  const cars = [[-6.2, 3.05, '#8a1c1c'], [-1.4, 3.05, '#d9d6cf'], [3.6, 3.55, '#1e2a36'], [7.4, 3.55, '#5b5f63'], [-3.45, -5.2, '#24272a']];
  cars.forEach(([x, z, c], k) => { const m = car(c); m.position.set(x, 0, z); if (k === 4) m.rotation.y = Math.PI / 2; else if (z > 3.3) m.rotation.y = Math.PI; scene.add(m); });
  // the city: a ring of glass and stone towers in the daylight, fading into the haze
  const r = rng(77);
  for (let k = 0; k < 22; k++) {
    const a = (k / 22) * Math.PI * 2 + r() * 0.2, rad = 10 + r() * 8, w = 0.9 + r() * 1.3, h = 1.0 + r() * 3.2, d = 0.8 + r() * 1.1;
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const mat = new THREE.MeshStandardMaterial({ map: facadeTex(Math.max(4, Math.round(w * 6)), Math.max(4, Math.round(h * 3.2)), 13 + k * 7), metalness: 0.35, roughness: 0.3, envMapIntensity: 0.9 });
    const b = rbox(w, h, d, 0, mat); b.castShadow = false; b.position.set(x, h / 2, z); b.lookAt(0, h / 2, 0); scene.add(b);
  }
  return { trees };
}

// ---------- the Blender tower: one shared set of physical materials, matched by the M_* names in the model
const DAY_LIT = 0.55;                    // a lit room's glow seen through the glass in daylight
const draco = new DRACOLoader().setDecoderPath('js/vendor/addons/libs/draco/gltf/');
const GLB = 'models/tower.glb';
function towerMaterials() {
  const noise = (base, amt, seed, size = 256, repeat = 4) => canvasTex(size, size, (x, w, h) => {
    x.fillStyle = base; x.fillRect(0, 0, w, h); const r = rng(seed);
    for (let i = 0; i < size * 30; i++) { const v = r(); x.fillStyle = `rgba(${v > 0.5 ? '255,250,240' : '40,32,24'},${r() * amt})`; x.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
  }, { repeat: [repeat, repeat] });
  return {
    M_Concrete: new THREE.MeshStandardMaterial({ map: noise('#d6cfc3', 0.06, 3), roughness: 0.78 }),
    M_Soffit: new THREE.MeshStandardMaterial({ color: '#e9e3d9', roughness: 0.85 }),
    M_Bronze: new THREE.MeshStandardMaterial({ color: '#8c6a4c', metalness: 1, roughness: 0.36, envMapIntensity: 1.1 }),
    M_Alu: new THREE.MeshStandardMaterial({ color: '#3b3c3f', metalness: 0.85, roughness: 0.38 }),
    M_Stone: new THREE.MeshStandardMaterial({ map: noise('#c2b39c', 0.1, 9, 512, 6), roughness: 0.72 }),
    M_LobbyGlass: new THREE.MeshPhysicalMaterial({ color: '#1a1d20', metalness: 0.6, roughness: 0.05, emissive: '#ffffff', emissiveMap: roomTex, emissiveIntensity: 0.9, envMapIntensity: 1.2 }),
    M_RailGlass: new THREE.MeshPhysicalMaterial({ color: '#d6e6ea', metalness: 0.1, roughness: 0.03, transparent: true, opacity: 0.3, envMapIntensity: 1.4, depthWrite: false }),
    M_Steel: new THREE.MeshStandardMaterial({ color: '#d4d6d8', metalness: 1, roughness: 0.22 }),
    M_Planter: new THREE.MeshStandardMaterial({ color: '#4a4744', roughness: 0.65 }),
    M_Leaf: new THREE.MeshStandardMaterial({ color: '#4d6a32', roughness: 0.8 }),
    M_Leaf2: new THREE.MeshStandardMaterial({ color: '#5f7a39', roughness: 0.8 }),
    M_Bark: new THREE.MeshStandardMaterial({ color: '#4a3a2c', roughness: 0.9 }),
    M_Roof: new THREE.MeshStandardMaterial({ color: '#8a857d', roughness: 0.9 }),
  };
}
// the model's modules, each a group in metres scaled to the page's 1:10, on the shared materials
function loadTowerModel() {
  return new GLTFLoader().setDRACOLoader(draco).loadAsync(GLB).then(g => {
    const mats = towerMaterials(), mods = { Floor: new THREE.Group(), Podium: new THREE.Group(), Crown: new THREE.Group(), Tree_A: null, Tree_B: null };
    g.scene.traverse(o => {
      if (!o.isMesh) return;
      const n = (o.material?.name || '').replace(/\.\d+$/, '');
      if (mats[n]) o.material = mats[n];
      o.castShadow = n !== 'M_RailGlass'; o.receiveShadow = true;
    });
    for (const o of [...g.scene.children]) {
      const key = o.name.split('_')[0];
      if (o.name === 'Tree_A' || o.name === 'Tree_B') { const t = new THREE.Group(); t.add(o); mods[o.name] = t; }
      else if (mods[key]) mods[key].add(o);
    }
    for (const m of Object.values(mods)) m?.scale.setScalar(0.1);
    return mods;
  });
}

// ---------- the flat's interior, for the walkthrough (metres)
function skyBackdrop() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#2a3550'); g.addColorStop(0.55, '#a8705a'); g.addColorStop(0.72, '#f0a96a'); g.addColorStop(1, '#3a2c24');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let b = 0; b < 26; b++) {
    const w = 30 + r() * 70, h = 60 + r() * 170, bx = r() * 1024; x.fillStyle = `rgb(${28 + r() * 16},${26 + r() * 12},${30 + r() * 12})`; x.fillRect(bx, 512 - 110 - h, w, h + 110);
    x.fillStyle = 'rgba(255,190,120,.85)';
    for (let wy = 512 - 100 - h + 8; wy < 400; wy += 12) for (let wx = bx + 5; wx < bx + w - 5; wx += 10) if (r() < 0.28) x.fillRect(wx, wy, 4, 6);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.5, 1.5, 1.5) }));
  m.position.set(0, 4, 14); m.rotation.y = Math.PI; return m;
}

function buildInterior(envTex) {
  const scene = new THREE.Scene(); scene.environment = envTex; scene.background = new THREE.Color('#1a1714');
  const oak = woodTexture({ base: '#b58a5e', dark: '#7a5534', planks: 8, repeat: [3, 3] });
  const walnut = woodTexture({ base: '#5c3c27', dark: '#2e1d12', repeat: [1, 1] });
  const m = {
    floor: new THREE.MeshPhysicalMaterial({ map: oak, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.25 }),
    sheer: new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 1, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
    wall: new THREE.MeshStandardMaterial({ color: '#ebe5dc', roughness: 0.92 }),
    ceil: new THREE.MeshStandardMaterial({ color: '#f5f1ea', roughness: 0.95 }),
    walnut: new THREE.MeshStandardMaterial({ map: walnut, roughness: 0.5 }),
    front: new THREE.MeshStandardMaterial({ color: '#6f7d68', roughness: 0.55 }),
    top: new THREE.MeshStandardMaterial({ color: '#efebe5', roughness: 0.25 }),
    fabric: new THREE.MeshPhysicalMaterial({ color: '#8a8175', roughness: 0.9, sheen: 1, sheenColor: new THREE.Color('#e9dfcf'), sheenRoughness: 0.6 }),
    rug: new THREE.MeshStandardMaterial({ color: '#cdbfa8', roughness: 1 }),
    black: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.35, metalness: 0.2 }),
    brass: new THREE.MeshStandardMaterial({ color: '#c4975a', metalness: 1, roughness: 0.3 }),
    frame: new THREE.MeshStandardMaterial({ color: '#2b2622', metalness: 0.6, roughness: 0.4 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0.02, transparent: true, opacity: 0.08 }),
    lamp: new THREE.MeshStandardMaterial({ color: '#fff3df', emissive: '#ffd9a3', emissiveIntensity: 2.2 }),
    leaf: new THREE.MeshStandardMaterial({ color: '#3f5a37', roughness: 0.8 }),
    pot: new THREE.MeshStandardMaterial({ color: '#d8cfc2', roughness: 0.8 }),
    art: new THREE.MeshStandardMaterial({ color: '#c46a3c', roughness: 0.9 }),
  };
  const add = (mesh, x, y, z) => { scene.add(at(mesh, x, y, z)); return mesh; };
  const B = (w, h, d, mat, x, y, z, r = 0) => add(rbox(w, h, d, r, mat), x, y, z);
  const H = 2.8;
  // shell: floor, ceiling, walls (the window wall at +z is glass)
  B(9, 0.04, 6, m.floor, 0, -0.02, 0);
  B(9, 0.04, 6, m.ceil, 0, H + 0.02, 0).castShadow = false;
  B(9, H, 0.12, m.wall, 0, H / 2, -3.06);
  B(0.12, H, 6, m.wall, 4.56, H / 2, 0);
  B(0.12, H, 6, m.wall, -4.56, H / 2, 0);
  // bedroom door opening in the back wall, a bed beyond it
  B(1.1, H - 2.2, 0.14, m.wall, -3.1, 2.2 + (H - 2.2) / 2, -3.06);
  B(0.06, 2.2, 0.16, m.walnut, -3.68, 1.1, -3.06); B(0.06, 2.2, 0.16, m.walnut, -2.52, 1.1, -3.06);
  B(3.2, H, 0.12, m.wall, -3.1, H / 2, -6.2); B(3.2, 0.04, 3.2, m.floor, -3.1, -0.02, -4.6);
  B(1.8, 0.4, 2.1, m.fabric, -3.1, 0.2, -5.0, 0.06); B(1.9, 0.9, 0.08, m.walnut, -3.1, 0.75, -6.08);
  // the window wall: frames, mullions, glass and the city at dusk
  for (const x of [-4.5, -3, -1.5, 0, 1.5, 3, 4.5]) B(0.06, H, 0.1, m.frame, x, H / 2, 3);
  B(9, 0.08, 0.1, m.frame, 0, 0.04, 3); B(9, 0.08, 0.1, m.frame, 0, H - 0.04, 3);
  add(new THREE.Mesh(new THREE.PlaneGeometry(9, H), m.glass), 0, H / 2, 3.01);
  scene.add(skyBackdrop());
  // sheer curtains gathered at both ends of the glazing
  for (const [x0, n] of [[-4.4, 7], [3.6, 7]]) for (let k = 0; k < n; k++) { const c = add(new THREE.Mesh(new THREE.PlaneGeometry(0.16, H - 0.12), m.sheer), x0 + k * 0.12, (H - 0.12) / 2, 2.86 - (k % 2) * 0.05); c.rotation.y = (k % 2 ? 0.5 : -0.5); }
  // living: fluted walnut media wall, TV, an L sofa, a round table and a rug
  for (let z = -1.0; z <= 2.6; z += 0.06) B(0.035, 2.5, 0.045, m.walnut, -4.47, 1.25, z);
  B(0.05, 0.9, 1.6, m.black, -4.42, 1.35, 0.8);
  B(0.4, 0.35, 2.2, m.walnut, -4.25, 0.18, 0.8);
  B(2.4, 0.02, 2.0, m.rug, -2.6, 0.01, 0.9);
  B(0.95, 0.42, 2.6, m.fabric, -1.55, 0.21, 0.7, 0.08); B(0.25, 0.42, 2.6, m.fabric, -1.15, 0.55, 0.7, 0.08);
  B(1.8, 0.42, 0.95, m.fabric, -2.3, 0.21, 1.95, 0.08); B(1.8, 0.42, 0.25, m.fabric, -2.3, 0.55, 2.38, 0.08);
  const ct = add(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 48), m.walnut), -2.9, 0.38, 0.7); ct.castShadow = true;
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 16), m.brass), -2.9, 0.18, 0.7);
  // dining: table, six chairs, a brass pendant
  B(2.0, 0.05, 0.95, m.walnut, 1.2, 0.75, 1.5, 0.01);
  for (const x of [0.45, 1.95]) B(0.08, 0.72, 0.8, m.black, x, 0.36, 1.5);
  for (const x of [0.6, 1.2, 1.8]) for (const s of [-1, 1]) { B(0.44, 0.05, 0.44, m.fabric, x, 0.46, 1.5 + s * 0.7, 0.02); B(0.44, 0.45, 0.05, m.fabric, x, 0.7, 1.5 + s * 0.92, 0.02); }
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.0, 6), m.black), 1.2, H - 0.5, 1.5);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.04, 48), m.brass), 1.2, H - 1.02, 1.5);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.01, 48), m.lamp), 1.2, H - 1.05, 1.5);
  // kitchen: a run on the back wall, wall units, an island with stools
  B(4.6, 0.86, 0.62, m.front, 1.9, 0.43, -2.69, 0.01); B(4.62, 0.04, 0.66, m.top, 1.9, 0.88, -2.69);
  B(4.6, 0.7, 0.36, m.front, 1.9, 1.95, -2.82, 0.01);
  for (let x = -0.2; x < 4.2; x += 0.6) B(0.3, 0.015, 0.02, m.brass, x, 0.72, -2.37);
  B(0.9, 2.3, 0.64, m.walnut, -0.85, 1.15, -2.7);
  B(2.2, 0.9, 0.95, m.walnut, 1.8, 0.45, -1.1, 0.01); B(2.3, 0.05, 1.05, m.top, 1.8, 0.92, -1.1);
  for (const x of [1.1, 1.8, 2.5]) { add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 24), m.fabric), x, 0.68, -0.45); add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.66, 8), m.brass), x, 0.33, -0.45); }
  for (const x of [1.2, 2.4]) { add(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.9, 6), m.black), x, H - 0.45, -1.1); add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), m.lamp), x, H - 0.95, -1.1); }
  // the right wall: a large painting and a plant
  B(1.4, 1.0, 0.03, m.art, 4.48, 1.6, 0.3); B(1.46, 1.06, 0.02, m.frame, 4.5, 1.6, 0.3);
  add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.5, 24), m.pot), 3.9, 0.25, 2.4);
  for (let k = 0; k < 7; k++) { const l = add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), m.leaf), 3.9 + Math.sin(k * 2.3) * 0.18, 0.75 + k * 0.12, 2.4 + Math.cos(k * 1.7) * 0.18); l.castShadow = true; }
  // recessed lights
  for (const [x, z] of [[-3, -1.6], [-1, -1.6], [-3, 0.6], [-1, 0.6], [3.4, 0.8], [-3, -4.6]]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.01, 20), m.lamp), x, H - 0.005, z);
  // light: low warm sun through the glass, a soft sky, warm lamps
  scene.add(new THREE.HemisphereLight('#fff3e2', '#3a2c22', 0.75));
  const sun = new THREE.DirectionalLight('#ffc48a', 2.6); sun.position.set(3, 4.5, 10); sun.target.position.set(-1, 0, -1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.radius = 4;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  scene.add(sun, sun.target);
  for (const [x, z] of [[1.2, 1.5], [1.8, -1.1], [-2.6, 0.8], [-3.1, -4.6]]) { const p = new THREE.PointLight('#ffd3a0', 4.5, 7, 2); p.position.set(x, H - 0.3, z); scene.add(p); }
  return scene;
}

// the walk: a closed path through the flat, what the eye looks at along it, and the room each stretch shows
const PATH = [[-0.6, 1.55, -2.2], [-1.0, 1.55, -0.3], [-0.4, 1.55, 1.9], [1.9, 1.55, 2.3], [3.3, 1.55, 0.3], [2.6, 1.55, -1.8], [0.3, 1.55, -1.9]];
const LOOK = [[-3.4, 1.1, 1.2], [-4.4, 1.3, 1.0], [1.4, 1.0, 1.5], [2.0, 1.1, -2.7], [-1.6, 1.2, 2.6], [-0.9, 1.3, -2.6], [-3.1, 1.2, -4.4]];
const ROOMS = [[0, 'Living room · 5.4 × 4.2 m'], [0.28, 'Dining · seats six'], [0.42, 'Kitchen · island and pantry'], [0.6, 'Living room · city view'], [0.74, 'Kitchen · 4.6 m run'], [0.86, 'Main bedroom · 3.2 × 3.4 m']];

// ---------- the experience
class Estate {
  constructor(root) {
    this.root = root;
    const el = root.querySelector('[data-viewer="estate"]');
    const st = this.stage = new Stage(el, { fov: 30, far: 90, exposure: 0.5, post: { ao: { radius: 0.12, intensity: 0.9 }, bloom: { strength: 0.12, radius: 0.4, threshold: 1.6 } } });
    this.towerScene = st.scene;
    const s = st.scene;
    // natural daylight, as in the Blender render: a clear afternoon sky, the sun 34° up in the south-west so the
    // balconies take the light and the east face falls into soft shade, a light haze over the city
    const { sky, sun: sunDir } = duskSky(st, { elevation: 34, azimuth: 325, turbidity: 2.4, rayleigh: 0.9, mie: 0.004, envScale: 0.85 });
    s.add(sky); this.sky = sky;
    s.fog = new THREE.Fog('#c5ced6', 16, 60);
    s.add(new THREE.HemisphereLight('#c4d7ee', '#6e6253', 0.75));
    const sun = new THREE.DirectionalLight('#fff0db', 3.4); sun.position.copy(sunDir).multiplyScalar(16);
    sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.008; sun.shadow.radius = 3;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 45 });
    s.add(sun);
    const ctx = buildContext(s);
    const { tower, floors, crown, podium, crownDeco } = buildTower(); s.add(tower);
    this.tower = tower; this.floors = floors; this.glasses = floors.map(f => f.userData.glass);
    // the Blender model takes the stand-ins' place as soon as it has loaded
    loadTowerModel().then(mods => {
      if (mods.Podium.children.length) { podium.visible = false; tower.add(mods.Podium); }
      if (mods.Crown.children.length) { crownDeco.visible = false; crown.add(mods.Crown); }
      if (mods.Floor.children.length) floors.forEach(f => { f.userData.deco.visible = false; f.add(mods.Floor.clone()); });
      const kinds = [mods.Tree_A, mods.Tree_B].filter(Boolean);
      if (kinds.length) ctx.trees.forEach((t, k) => {
        const m = kinds[k % kinds.length].clone(); m.position.copy(t.position); m.rotation.y = k * 1.3; m.scale.multiplyScalar(0.8 + (k % 3) * 0.1);
        t.parent.add(m); t.removeFromParent();
      });
      root.classList.add('has-model'); st.wake();
    }).catch(err => console.warn(`estate: ${GLB} did not load; the drawn tower stays`, err));
    this.mode = 'tower'; this.floor = null; this.flat = null;
    this.mid = (PODIUM + FLOORS * FH) / 2 + 0.1;

    const ctl = st.controls;
    ctl.minPolarAngle = Math.PI * 0.22; ctl.maxPolarAngle = Math.PI * 0.49; ctl.autoRotateSpeed = 0.45;
    st.autoTurn = !reduce;
    this.setTowerPose(true);
    st.resizers.add(() => { if (this.mode === 'tower' && !st.tweens.size) this.setTowerPose(true); });

    this.ui();
    this.pointer();
    // the tower's controls float beside it on the same uikit panel as the wardrobe and kitchen planners:
    // the floors, then whatever the card offers now (open a floor, step up or down, walk a flat, go back)
    ui3d(st, root, {
      place: 'left', width: 292, tilt: 8, shift: 160, title: '[data-est-card] .est__crumb',
      onFit: () => { if (this.mode === 'tower' && !st.tweens.size) this.setTowerPose(true); },
      groups: [
        { label: 'Floor', select: '[data-est-floors] button', when: () => root.dataset.mode !== 'walk' },
        { labelFrom: '[data-est-card] .est__title', select: '[data-est-card] button',
          text: b => b.getAttribute('aria-label') || b.textContent },
      ],
    });
    st.afterRender = () => this.placePins();
    st.updaters.add((dt, now) => this.life(dt, now));
    st.updaters.add((dt) => this.walkStep(dt));
    st.onPause = p => { if (this.walk) this.walk.paused = p; };
    st.addPause('the tower tour');
    st.resize();
    this.intro();
  }
  // the camera distance that keeps the whole tower in the frame at this aspect
  towerDistance() { const a = (this.stage.camera.aspect || 2) * (this.stage.freeFrac ?? 1); return 9.4 * Math.max(1, 1.25 / a); }
  setTowerPose(snap) {
    const d = this.towerDistance(), dir = new THREE.Vector3(0.55, 0.26, 0.8).normalize();
    const pos = dir.multiplyScalar(d).add(new THREE.Vector3(0, this.mid, 0));
    if (snap) { this.stage.camera.position.copy(pos); this.stage.controls.target.set(0, this.mid, 0); this.stage.controls.update(); return; }
    return this.stage.fly(pos.toArray(), [0, this.mid, 0], 1500);
  }
  // the entrance: the floors rise one after another while the camera settles
  intro() {
    if (reduce) return;
    const n = FLOORS, each = 0.34;
    this.floors.forEach(f => { f.scale.y = 0.001; f.visible = false; });
    const cam = this.stage.camera, end = cam.position.clone(), start = end.clone().multiplyScalar(1.25).add(new THREE.Vector3(0, -1.2, 0));
    this.stage.tween(2600, k => {
      cam.position.lerpVectors(start, end, easeOut(k));
      this.floors.forEach((f, i) => {
        const p = Math.max(0, Math.min(1, (k - i * (1 - each) / n) / each)); const e = easeOut(p);
        f.visible = p > 0; f.scale.y = Math.max(0.001, e); f.position.y = floorY(i) - (1 - e) * 0.35;
      });
    }, t => t);
  }
  // a living tower: now and then a window warms or dims
  life(dt, now) {
    if (this.mode !== 'tower' || this.stage.paused || reduce) return false;
    if (!this.nextFlick || now > this.nextFlick) {
      this.nextFlick = now + 700 + Math.random() * 900;
      const f = this.floors[(Math.random() * FLOORS) | 0], g = f.userData.glows[(Math.random() * 4) | 0];
      const from = g.material.emissiveIntensity, to = from > 0.2 ? 0.02 : DAY_LIT + Math.random() * 0.3;
      this.stage.tween(900, k => { g.material.emissiveIntensity = from + (to - from) * k; });
    }
    return false;
  }
  // ---------- states
  async openFloor(i) {
    if (this.mode === 'walk') await this.leaveWalk();
    this.floor = i; this.flat = null; this.mode = 'floor';
    this.stage.autoTurn = false;
    const fy = floorY(i);
    const from = this.floors.map(f => f.userData.lift), to = this.floors.map((f, j) => (j > i ? LIFT : 0));
    const op = this.glasses.map(g => g.material.opacity), opTo = this.floors.map((f, j) => (j === i ? 0.0 : j > i ? 0.4 : 0.8));
    this.floors.forEach((f, j) => { f.userData.plate.visible = j === i; f.userData.glows.forEach(b => (b.visible = j !== i)); f.userData.zones.forEach(z => (z.scale.y = 1)); });
    const pose = this.floorPose(i);
    this.stage.tween(1300, k => {
      this.floors.forEach((f, j) => { f.userData.lift = from[j] + (to[j] - from[j]) * k; f.position.y = floorY(j) + f.userData.lift; f.userData.glass.material.opacity = op[j] + (opTo[j] - op[j]) * k; f.userData.glass.visible = f.userData.glass.material.opacity > 0.01; });
    });
    this.stage.fly(pose.pos, pose.target, 1400);
    this.stage.controls.minPolarAngle = Math.PI * 0.12; this.stage.controls.maxPolarAngle = Math.PI * 0.4;
    this.render();
  }
  floorPose(i) {
    const fy = floorY(i), a = (this.stage.camera.aspect || 2) * (this.stage.freeFrac ?? 1), d = 3.6 * Math.max(1, 1.4 / a);
    // on a portrait frame the card covers the lower part: aim lower so the plan sits above it
    const dy = a < 1 ? -0.75 : 0;
    return { pos: [d * 0.48, fy + d * 0.78 + dy, d * 0.72], target: [0, fy + 0.05 + dy, 0.05] };
  }
  async closeFloor() {
    this.mode = 'tower'; this.floor = null; this.flat = null;
    const from = this.floors.map(f => f.userData.lift), op = this.glasses.map(g => g.material.opacity);
    this.stage.tween(1200, k => {
      this.floors.forEach((f, j) => { f.userData.lift = from[j] * (1 - k); f.position.y = floorY(j) + f.userData.lift; f.userData.glass.visible = true; f.userData.glass.material.opacity = op[j] + (0.8 - op[j]) * k; });
    }).then(() => this.floors.forEach(f => { f.userData.plate.visible = false; f.userData.glows.forEach(b => (b.visible = true)); }));
    this.stage.controls.minPolarAngle = Math.PI * 0.22; this.stage.controls.maxPolarAngle = Math.PI * 0.49;
    await this.setTowerPose(false);
    this.stage.autoTurn = !reduce;
    this.render();
  }
  pickFlat(id) {
    if (this.floor == null) return;
    this.flat = FLATS.find(f => f.id === id);
    const zones = this.floors[this.floor].userData.zones;
    zones.forEach(z => { const on = z.userData.flat.id === id; z.material.emissiveIntensity = on ? 0.55 : 0; this.stage.tween(400, k => (z.scale.y = on ? 1 + k * 5 : 1)); });
    const fy = floorY(this.floor), f = this.flat;
    this.stage.fly([f.x * 2.2 + 1.2, fy + 1.9, f.z * 2.2 + 2.0], [f.x, fy + 0.05, f.z], 1000);
    this.render();
  }
  async enterWalk() {
    if (!this.flat) return;
    const fade = this.root.querySelector('.est__fade');
    // dive into the flat, then cut through a warm fade to the interior
    const fy = floorY(this.floor), f = this.flat;
    fade.classList.add('is-on');
    await this.stage.fly([f.x * 0.6, fy + 0.5, f.z + 0.9], [f.x, fy + 0.08, f.z], 700);
    if (!this.interior) this.interior = buildInterior(this.stage.envTex);
    this.mode = 'walk'; this.stage.scene = this.interior; this.stage.controls.enabled = false;
    this.stage.camera.fov = 64; this.stage.camera.updateProjectionMatrix();
    // the interior is modelled in metres, the tower at 1:10: AO reach and exposure follow the scene
    this.stage.renderer.toneMappingExposure = 0.8; this.stage.gtao?.updateGtaoMaterial({ radius: 0.6 }); if (this.stage.bloom) this.stage.bloom.threshold = 2.4;
    this.root.classList.add('is-walk');
    const curve = new THREE.CatmullRomCurve3(PATH.map(p => new THREE.Vector3(...p)), true, 'centripetal');
    const look = new THREE.CatmullRomCurve3(LOOK.map(p => new THREE.Vector3(...p)), true, 'centripetal');
    this.walk = { curve, look, t: 0, paused: this.stage.paused, yaw: 0, pitch: 0, room: '' };
    this.walkStep(0, true);
    fade.classList.remove('is-on');
    this.render();
  }
  walkStep(dt, force) {
    const w = this.walk; if (!w || this.mode !== 'walk') return false;
    if (!w.paused && !reduce) w.t = (w.t + dt / 34) % 1;
    if (!w.drag) { w.yaw *= 0.95; w.pitch *= 0.95; }
    const cam = this.stage.camera, p = w.curve.getPointAt(w.t), l = w.look.getPointAt((w.t + 0.015) % 1);
    cam.position.copy(p);
    const dir = l.clone().sub(p); const len = dir.length();
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), w.yaw); dir.y += w.pitch * len;
    cam.lookAt(p.clone().add(dir));
    let room = ROOMS[0][1]; for (const [t, name] of ROOMS) if (w.t >= t) room = name;
    if (room !== w.room) { w.room = room; const r = this.root.querySelector('[data-est-room]'); if (r) r.textContent = room; }
    const bar = this.root.querySelector('.est__progress i'); if (bar) bar.style.transform = `scaleX(${w.t})`;
    return !w.paused || Math.abs(w.yaw) > 0.001 || force;
  }
  async leaveWalk() {
    const fade = this.root.querySelector('.est__fade');
    fade.classList.add('is-on'); await new Promise(r => setTimeout(r, reduce ? 0 : 380));
    this.walk = null; this.mode = 'floor';
    this.stage.scene = this.towerScene; this.stage.controls.enabled = true;
    this.stage.camera.fov = 30; this.stage.camera.updateProjectionMatrix();
    this.stage.renderer.toneMappingExposure = 0.55; this.stage.gtao?.updateGtaoMaterial({ radius: 0.12 }); if (this.stage.bloom) this.stage.bloom.threshold = 0.92;
    this.root.classList.remove('is-walk');
    const pose = this.floorPose(this.floor); this.stage.camera.position.set(...pose.pos); this.stage.controls.target.set(...pose.target); this.stage.controls.update();
    fade.classList.remove('is-on');
    this.render(); this.stage.wake();
  }
  // ---------- the interface around the canvas
  ui() {
    const r = this.root;
    const rail = r.querySelector('[data-est-floors]');
    for (let i = FLOORS - 1; i >= 0; i--) {
      const free = FLATS.filter(f => statusOf(i, f.id) === 'available').length;
      const b = document.createElement('button'); b.type = 'button'; b.dataset.floor = i; b.setAttribute('aria-pressed', 'false');
      b.innerHTML = `<b>${pad(i + 1)}</b><span>${free ? `${free} free` : 'Sold out'}</span>`;
      b.setAttribute('aria-label', `Floor ${i + 1}, ${free} of 4 flats free`);
      b.addEventListener('mouseenter', () => this.hoverFloor(i)); b.addEventListener('mouseleave', () => this.hoverFloor(null));
      rail.appendChild(b);
    }
    r.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !r.contains(b)) return;
      if (b.dataset.floor) this.openFloor(+b.dataset.floor);
      else if (b.dataset.flat) this.pickFlat(b.dataset.flat);
      else if (b.hasAttribute('data-est-walk')) this.enterWalk();
      else if (b.hasAttribute('data-est-back')) { if (this.mode === 'walk') this.leaveWalk(); else if (this.flat) { this.flat = null; this.openFloor(this.floor); } else this.closeFloor(); }
      else if (b.hasAttribute('data-est-step')) { const n = Math.max(0, Math.min(FLOORS - 1, (this.floor ?? 7) + +b.dataset.estStep)); this.openFloor(n); }
    });
    this.pins = r.querySelector('[data-est-pins]');
    this.render();
  }
  hoverFloor(i) {
    if (this.mode !== 'tower') return;
    this.glasses.forEach((g, j) => (g.material.emissiveIntensity = j === i ? 0.35 : 0));
    this.stage.wake();
  }
  render() {
    const r = this.root, card = r.querySelector('[data-est-card]');
    r.dataset.mode = this.mode;
    r.querySelectorAll('[data-floor]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.floor === this.floor)));
    const free = (i) => FLATS.filter(f => statusOf(i, f.id) === 'available').length;
    const total = Array.from({ length: FLOORS }, (_, i) => free(i)).reduce((a, b) => a + b, 0);
    let crumb, title, body, actions;
    if (this.mode === 'tower') {
      crumb = 'Live space designer · Sample tower · 12 floors';
      title = 'Pick a floor';
      body = `<p>${total} flats free. Drag to turn the tower, then open a floor.</p>`;
      actions = `<button type="button" class="btn btn--primary btn--sm" data-floor="7">Open floor 08</button>`;
    } else if (this.mode === 'floor' && !this.flat) {
      const n = this.floor + 1;
      crumb = `Tower · Floor ${pad(n)}`;
      title = `Floor ${pad(n)} · ${free(this.floor)} of 4 free`;
      body = `<ul class="est__legend"><li style="--c:${STATUS.available.color}">Available</li><li style="--c:${STATUS.reserved.color}">Reserved</li><li style="--c:${STATUS.sold.color}">Sold</li></ul><p>Pick a flat on the plan.</p>`;
      actions = `<div class="est__step"><button type="button" class="est__icon" data-est-step="1" aria-label="One floor up">↑</button><button type="button" class="est__icon" data-est-step="-1" aria-label="One floor down">↓</button></div><button type="button" class="btn btn--secondary btn--sm" data-est-back>Back to the tower</button>`;
    } else if (this.mode === 'floor') {
      const f = this.flat, n = this.floor + 1, s = statusOf(this.floor, f.id);
      crumb = `Tower · Floor ${pad(n)} · Flat ${n}${f.id}`;
      title = `Flat ${n}${f.id} · ${f.beds} bed · ${f.area} m²`;
      body = `<dl class="est__facts"><div><dt>Light</dt><dd>${f.view}</dd></div><div><dt>Status</dt><dd><i style="--c:${STATUS[s].color}"></i>${STATUS[s].name}</dd></div></dl>`;
      actions = `<button type="button" class="btn btn--primary btn--sm" data-est-walk>Walk through flat ${n}${f.id}</button><button type="button" class="btn btn--secondary btn--sm" data-est-back>Back to floor ${pad(n)}</button>`;
    } else {
      const f = this.flat, n = this.floor + 1;
      crumb = `Flat ${n}${f.id} · Walkthrough`;
      title = `<span data-est-room>${this.walk?.room || ROOMS[0][1]}</span>`;
      body = `<div class="est__progress" aria-hidden="true"><i></i></div><p>Drag to look around.</p>`;
      actions = `<button type="button" class="btn btn--secondary btn--sm" data-est-back>Back to floor ${pad(n)}</button>`;
    }
    card.innerHTML = `<p class="est__crumb">${crumb}</p><p class="est__title">${title}</p>${body}<div class="est__actions">${actions}</div>`;
    // the flat pins on the open floor
    this.pins.innerHTML = '';
    if (this.mode === 'floor') for (const f of FLATS) {
      const s = statusOf(this.floor, f.id), b = document.createElement('button');
      b.type = 'button'; b.className = 'est__pin'; b.dataset.flat = f.id; b.dataset.status = s;
      b.setAttribute('aria-pressed', String(this.flat?.id === f.id));
      b.innerHTML = `<b>${this.floor + 1}${f.id}</b><span>${f.beds} bed · ${f.area} m²</span>`;
      this.pins.appendChild(b);
    }
    const label = this.mode === 'walk' ? `A walkthrough of flat ${this.floor + 1}${this.flat.id}` : this.mode === 'floor' ? `Floor ${this.floor + 1} of the tower opened, with its four flats` : 'A twelve-floor residential tower turning slowly in the afternoon sun';
    this.stage.el.setAttribute('aria-label', label);
    this.placePins(); this.stage.wake();
  }
  placePins() {
    if (this.mode !== 'floor' || !this.pins) return;
    const rect = this.stage.el.getBoundingClientRect(), v = new THREE.Vector3();
    this.pins.querySelectorAll('[data-flat]').forEach(b => {
      const f = FLATS.find(x => x.id === b.dataset.flat);
      v.set(f.x, floorY(this.floor) + 0.12, f.z).project(this.stage.camera);
      b.style.transform = `translate(${((v.x + 1) / 2) * rect.width}px, ${((1 - v.y) / 2) * rect.height}px) translate(-50%, -100%)`;
    });
  }
  // ---------- pointer: hover and click floors and flats in 3D; drag to look in the walk
  pointer() {
    const cv = this.stage.renderer.domElement, ray = new THREE.Raycaster(), p = new THREE.Vector2();
    let down = null;
    const hit = (e, list) => {
      const r = cv.getBoundingClientRect(); p.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(p, this.stage.camera); return ray.intersectObjects(list, false)[0];
    };
    cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; if (this.walk) { this.walk.drag = true; cv.setPointerCapture(e.pointerId); } });
    cv.addEventListener('pointermove', e => {
      if (this.walk && this.walk.drag && down) { this.walk.yaw -= e.movementX * 0.004; this.walk.pitch = Math.max(-0.4, Math.min(0.4, this.walk.pitch - e.movementY * 0.003)); this.stage.wake(); return; }
      if (this.stage.uiOver) return; // over the floating floor rail: its own chips light the floor
      if (this.mode === 'tower') { const h = hit(e, this.glasses); this.hoverFloor(h ? h.object.userData.floor : null); cv.style.cursor = h ? 'pointer' : ''; }
      else if (this.mode === 'floor') { const h = hit(e, this.floors[this.floor].userData.zones); cv.style.cursor = h ? 'pointer' : ''; }
    });
    cv.addEventListener('pointerup', e => {
      if (this.walk) { this.walk.drag = false; down = null; return; }
      if (this.stage.uiOver) { down = null; return; } // a click on the floating rail, not on the tower behind it
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down = null; return; }
      down = null;
      if (this.mode === 'tower') { const h = hit(e, this.glasses); if (h) { this.hoverFloor(null); this.openFloor(h.object.userData.floor); } }
      else if (this.mode === 'floor') { const h = hit(e, this.floors[this.floor].userData.zones); if (h) this.pickFlat(h.object.userData.flat.id); }
    });
    cv.addEventListener('pointerleave', () => { if (this.mode === 'tower') this.hoverFloor(null); });
  }
}

function init() {
  const root = document.querySelector('[data-estate]'); if (!root) return;
  if (!hasWebGL()) { root.classList.add('is-fallback'); return; }
  try { new Estate(root); } catch (err) { console.error('estate', err); root.classList.add('is-fallback'); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
