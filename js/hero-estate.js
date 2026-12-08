// BR Code.ai hero: a residential tower in 3D. The buyer picks a floor (the floors above lift away), picks a flat
// on the opened floor plate, then walks through the flat's interior. Sample data: a 12-floor tower, 4 flats a floor.
// The tower is the Blender model models/tower.glb (blender/tower.py, in metres, drawn here at 1:10): a typical
// floor cloned twelve times, the podium, the crown and two street trees, in an afternoon daylight. Until it has
// loaded, or if it fails, the boxes drawn below stand in for it. The glass and the lit rooms stay drawn here:
// they are what the buyer hovers and clicks.
import { THREE, Stage, reduce, easeOut, easeInOut, rbox, at, hasWebGL, duskSky, ui3d, onFirstUse, liveAll } from './stage.js';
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

// ---------- the walkthrough: 360-degree panoramas of the flat, rendered in Blender Cycles in afternoon daylight
// (blender/flat.py writes assets/img/flat/<room>.jpg and spots.json, each viewpoint's position in the Blender scene)
const PANO = 'assets/img/flat/';
// each room's hotspots: the room they lead to and, where a wall is in the way, the door to walk to (Blender metres,
// x east, y north); without one the hotspot sits on the floor under the next viewpoint
const DOOR_LIVING = [1.75, 2.95], DOOR_BED = [2.35, 2.95];
const LINKS = {
  living: [['dining'], ['kitchen'], ['balcony']],
  dining: [['living'], ['kitchen'], ['balcony'], ['bedroom', DOOR_LIVING]],
  kitchen: [['living'], ['dining'], ['bedroom', DOOR_LIVING]],
  bedroom: [['kitchen', DOOR_BED], ['balcony']],
  balcony: [['living'], ['dining'], ['bedroom']],
};
const SHORT = { living: 'Living room', dining: 'Dining', kitchen: 'Kitchen', bedroom: 'Bedroom', balcony: 'Balcony' };
// Blender (x, y, z up) into the panorama sphere's frame: the image centre, Blender +y, faces three's -x
const fromBlender = (x, y, z) => new THREE.Vector3(-y, z, -x);
const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
function buildPano() {
  const scene = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 96, 64); geo.scale(-1, 1, 1);
  const layer = (opacity, order) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, opacity, depthWrite: false, depthTest: false, toneMapped: false }));
    m.renderOrder = order; m.visible = opacity > 0; scene.add(m); return m;
  };
  return { scene, base: layer(1, 0), top: layer(0, 1) };
}
let spotsReq = null;
const loadSpots = () => (spotsReq ??= fetch(PANO + 'spots.json').then(r => { if (!r.ok) throw new Error(`spots.json ${r.status}`); return r.json(); }).catch(err => { spotsReq = null; throw err; }));
const panoTex = new Map(), texLoader = new THREE.TextureLoader();
const loadPano = id => {
  if (!panoTex.has(id)) panoTex.set(id, texLoader.loadAsync(`${PANO}${id}.jpg`).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }).catch(err => { panoTex.delete(id); throw err; }));
  return panoTex.get(id);
};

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
    // until the visitor starts using the tower, the page plays the turn rendered offline in Blender
    // (assets/video/tower-turn.mp4): the scene is built but held, so the visitor's GPU draws nothing
    this.video = el.querySelector('.viewer__video');
    if (this.video && !liveAll) st.hold();
    onFirstUse(root, () => this.goLive(), { dwell: 600 });
    st.afterRender = () => this.placePins();
    st.updaters.add((dt, now) => this.life(dt, now));
    st.updaters.add((dt) => this.walkStep(dt));
    st.onPause = p => { if (this.walk) this.walk.paused = p; if (this.video) p ? this.video.pause() : this.video.play().catch(() => {}); };
    st.addPause('the tower tour');
    st.resize();
    this.intro();
  }
  goLive() {
    const st = this.stage, root = this.root;
    if (this.live) return; this.live = true;
    st.release();
    if (this.video) setTimeout(() => this.video.pause(), 600);
    // the tower's controls float beside it on the same uikit panel as the wardrobe and kitchen planners:
    // the floors, then whatever the card offers now (open a floor, step up or down, walk a flat, go back)
    ui3d(st, root, {
      place: 'left', width: 292, tilt: 8, shift: 160, title: '[data-est-card] .est__crumb',
      onFit: () => { if (this.mode === 'tower' && !st.tweens.size) this.setTowerPose(true); },
      groups: [
        { label: 'Floor', select: '[data-est-floors] button', when: () => root.dataset.mode !== 'walk' },
        // on an open floor its four flats are options too, the chosen one lit like any other pick
        { label: 'Flat', select: '[data-est-pins] button', when: () => root.dataset.mode === 'floor',
          text: b => `${b.querySelector('b')?.textContent || b.dataset.flat} · ${b.dataset.status}` },
        { labelFrom: '[data-est-card] .est__title', select: '[data-est-card] button',
          text: b => b.getAttribute('aria-label') || b.textContent },
      ],
    });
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
    if (reduce || this.stage.held) return;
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
    this.floor = i; this.pick = i; this.flat = null; this.mode = 'floor';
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
    // (a phone lifts the whole picture above its floating card instead: Stage.lift, js/mobile.js)
    const dy = a < 1 && !this.stage.lift ? -0.75 : 0;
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
    // a tall phone frame is narrow: stand further back so the flat and its neighbours stay in view
    const s = Math.max(1, 0.95 / (this.stage.camera.aspect || 2));
    this.stage.fly([f.x + (f.x * 1.2 + 1.2) * s, fy + 1.9 * s, f.z + (f.z * 1.2 + 2.0) * s], [f.x, fy + 0.05, f.z], 1000);
    this.render();
  }
  async enterWalk() {
    if (!this.flat || this.mode === 'walk') return;
    const st = this.stage, fade = this.root.querySelector('.est__fade');
    // dive into the flat while the first panorama loads, then cut through a fade to the inside
    const fy = floorY(this.floor), f = this.flat;
    const ready = Promise.all([loadSpots(), loadPano('living')]);
    fade.classList.add('is-on');
    await st.fly([f.x * 0.6, fy + 0.5, f.z + 0.9], [f.x, fy + 0.08, f.z], 700);
    let data;
    try { [data] = await ready; } catch (err) { console.warn('estate: the walkthrough panoramas did not load', err); fade.classList.remove('is-on'); return; }
    this.spots = data.spots; this.eye = data.eye;
    if (!this.pano) this.pano = buildPano();
    this.mode = 'walk'; st.scene = this.pano.scene; st.controls.enabled = false;
    st.direct = true; st.renderer.toneMapping = THREE.NoToneMapping;
    st.camera.position.set(0, 0, 0); st.camera.fov = 72; st.camera.updateProjectionMatrix();
    this.root.classList.add('is-walk');
    this.walk = { id: null, yaw: 0, pitch: -0.1, spin: 0, idle: 0, drag: false, busy: false, paused: st.paused };
    await this.goSpot('living', true);
    fade.classList.remove('is-on');
  }
  // step to another viewpoint: face it, lean in while its panorama fades up, settle
  async goSpot(id, cut = false) {
    const w = this.walk, s = this.spots?.find(x => x.id === id);
    if (!w || !s || w.busy || w.id === id) return;
    w.busy = true;
    let tex;
    try { tex = await loadPano(id); } catch (err) { console.warn(`estate: ${id}.jpg did not load`, err); w.busy = false; return; }
    if (this.walk !== w) return;
    const { base, top } = this.pano, cam = this.stage.camera;
    const from = this.spots.find(x => x.id === w.id);
    if (cut || !from) { base.material.map = tex; base.material.needsUpdate = true; w.yaw = s.yaw; }
    else {
      const y0 = w.yaw, dy = wrapAngle(Math.atan2(s.pos[0] - from.pos[0], s.pos[1] - from.pos[1]) - y0), p0 = w.pitch;
      await this.stage.tween(reduce ? 0 : 520, k => { w.yaw = y0 + dy * k; w.pitch = p0 + (-0.12 - p0) * k; });
      top.material.map = tex; top.material.needsUpdate = true; top.material.opacity = 0; top.visible = true;
      await this.stage.tween(reduce ? 0 : 850, k => { top.material.opacity = k; cam.fov = 72 - 16 * Math.sin(Math.PI * k); cam.updateProjectionMatrix(); });
      base.material.map = tex; base.material.needsUpdate = true; top.visible = false; top.material.opacity = 0;
      cam.fov = 72; cam.updateProjectionMatrix();
    }
    w.id = id; w.idle = 0; w.busy = false;
    this.render();
    // the rooms it links to load in the background, so the next step is instant
    for (const [next] of LINKS[id] || []) loadPano(next).catch(() => {});
  }
  walkStep(dt) {
    const w = this.walk; if (!w || this.mode !== 'walk') return false;
    let moving = w.drag || Math.abs(w.spin) > 0.0002;
    if (!w.drag) { w.yaw += w.spin; w.spin *= 0.92; }
    // left alone for a moment, the view turns slowly around the room
    if (!w.drag && !w.busy && !w.paused && !reduce) { w.idle += dt; if (w.idle > 3) { w.yaw += dt * 0.045; moving = true; } }
    const cp = Math.cos(w.pitch);
    this.stage.camera.lookAt(-Math.cos(w.yaw) * cp, Math.sin(w.pitch), -Math.sin(w.yaw) * cp);
    return moving;
  }
  async leaveWalk() {
    const st = this.stage, fade = this.root.querySelector('.est__fade');
    fade.classList.add('is-on'); await new Promise(r => setTimeout(r, reduce ? 0 : 380));
    this.walk = null; this.mode = 'floor';
    st.scene = this.towerScene; st.controls.enabled = true;
    st.direct = false; st.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    st.camera.fov = 30; st.camera.updateProjectionMatrix();
    this.root.classList.remove('is-walk');
    const pose = this.floorPose(this.floor); st.camera.position.set(...pose.pos); st.controls.target.set(...pose.target); st.controls.update();
    fade.classList.remove('is-on');
    this.render(); st.wake();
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
      this.goLive();
      if (b.dataset.floor) this.openFloor(+b.dataset.floor);
      else if (b.dataset.flat) this.pickFlat(b.dataset.flat);
      else if (b.hasAttribute('data-est-walk')) this.enterWalk();
      else if (b.dataset.spot) this.goSpot(b.dataset.spot);
      else if (b.hasAttribute('data-est-back')) { if (this.mode === 'walk') this.leaveWalk(); else if (this.flat) { this.flat = null; this.openFloor(this.floor); } else this.closeFloor(); }
      else if (b.hasAttribute('data-est-step')) { const n = Math.max(0, Math.min(FLOORS - 1, (this.floor ?? 7) + +b.dataset.estStep)); this.openFloor(n); }
    });
    this.pins = r.querySelector('[data-est-pins]');
    this.render();
  }
  // the floor the tower panel has selected: the last one opened (floor 08 at first), lit on the tower and in the panel
  get picked() { return this.floor ?? this.pick ?? 7; }
  hoverFloor(i) {
    if (this.mode !== 'tower') return;
    const lit = i ?? this.picked;
    this.glasses.forEach((g, j) => (g.material.emissiveIntensity = j === lit ? (i == null ? 0.22 : 0.35) : 0));
    this.stage.wake();
  }
  render() {
    const r = this.root, card = r.querySelector('[data-est-card]');
    r.dataset.mode = this.mode;
    r.querySelectorAll('[data-est-floors] [data-floor]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.floor === this.picked)));
    const free = (i) => FLATS.filter(f => statusOf(i, f.id) === 'available').length;
    const total = Array.from({ length: FLOORS }, (_, i) => free(i)).reduce((a, b) => a + b, 0);
    let crumb, title, body, actions;
    if (this.mode === 'tower') {
      crumb = 'Live space designer · Sample tower · 12 floors';
      title = 'Pick a floor';
      body = `<p>${total} flats free. Drag to turn the tower, then open a floor.</p>`;
      actions = `<button type="button" class="btn btn--primary btn--sm" data-floor="${this.picked}">Open floor ${pad(this.picked + 1)}</button>`;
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
      const here = this.spots?.find(x => x.id === this.walk?.id);
      title = `<span data-est-room>${here?.label || 'Living room'}</span>`;
      body = `<p>Drag to look around. Tap a ring on the floor, or a room below, to walk there.</p>`;
      actions = `<div class="est__rooms">${(this.spots || []).map(x => `<button type="button" class="est__room" data-spot="${x.id}" aria-pressed="${x.id === here?.id}">${SHORT[x.id] || x.id}</button>`).join('')}</div><button type="button" class="btn btn--secondary btn--sm" data-est-back>Back to floor ${pad(n)}</button>`;
    }
    if (this.mode === 'tower') this.hoverFloor(null);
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
    // the hotspots on the floor of the room the walk stands in
    if (this.mode === 'walk' && this.walk?.id) for (const [to] of LINKS[this.walk.id] || []) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'est__hot'; b.dataset.spot = to;
      b.innerHTML = `<span>${SHORT[to] || to}</span><i aria-hidden="true"></i>`;
      b.setAttribute('aria-label', `Walk to the ${(SHORT[to] || to).toLowerCase()}`);
      this.pins.appendChild(b);
    }
    const label = this.mode === 'walk' ? `A 360-degree walkthrough of flat ${this.floor + 1}${this.flat.id}, in daylight` : this.mode === 'floor' ? `Floor ${this.floor + 1} of the tower opened, with its four flats` : 'A twelve-floor residential tower turning slowly in the afternoon sun';
    this.stage.el.setAttribute('aria-label', label);
    this.placePins(); this.stage.wake();
  }
  placePins() {
    if (!this.pins) return;
    const rect = this.stage.el.getBoundingClientRect(), v = new THREE.Vector3();
    if (this.mode === 'walk') {
      const here = this.spots?.find(x => x.id === this.walk?.id); if (!here) return;
      const links = LINKS[here.id] || [], fwd = new THREE.Vector3(); this.stage.camera.getWorldDirection(fwd);
      this.pins.querySelectorAll('[data-spot]').forEach(b => {
        const link = links.find(l => l[0] === b.dataset.spot), to = this.spots.find(x => x.id === b.dataset.spot);
        const [tx, ty] = link?.[1] || to.pos;
        v.copy(fromBlender(tx - here.pos[0], ty - here.pos[1], 0.04 - here.pos[2])).normalize();
        const front = v.dot(fwd) > 0.1; v.multiplyScalar(10).project(this.stage.camera);
        const on = front && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
        b.hidden = !on;
        if (on) b.style.transform = `translate(${((v.x + 1) / 2) * rect.width}px, ${((1 - v.y) / 2) * rect.height}px) translate(-50%, -100%)`;
      });
      return;
    }
    if (this.mode !== 'floor') return;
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
    cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; if (this.walk) { Object.assign(this.walk, { drag: true, spin: 0, idle: 0 }); cv.setPointerCapture(e.pointerId); this.stage.wake(); } });
    cv.addEventListener('pointermove', e => {
      // grab the room and turn it: the drag rate follows the field of view, so the picture moves with the pointer
      if (this.walk && this.walk.drag && down) {
        const k = THREE.MathUtils.degToRad(this.stage.camera.fov) / (cv.clientHeight || 600), w = this.walk;
        w.spin = -e.movementX * k; w.yaw += w.spin; w.pitch = Math.max(-1.1, Math.min(1.1, w.pitch + e.movementY * k)); w.idle = 0;
        this.stage.wake(); return;
      }
      if (this.stage.uiOver) return; // over the floating floor rail: its own chips light the floor
      if (this.mode === 'tower') { const h = hit(e, this.glasses); this.hoverFloor(h ? h.object.userData.floor : null); cv.style.cursor = h ? 'pointer' : ''; }
      else if (this.mode === 'floor') { const h = hit(e, this.floors[this.floor].userData.zones); cv.style.cursor = h ? 'pointer' : ''; }
    });
    cv.addEventListener('pointerup', e => {
      if (this.walk) { this.walk.drag = false; down = null; this.stage.wake(); return; }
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
  const video = root.querySelector('.viewer__video');
  if (video && reduce) { video.removeAttribute('autoplay'); video.pause(); }
  // the scene is built once the page has settled (or at once when the visitor reaches for it), never in the load
  let built = false;
  const build = (used) => { if (built) return; built = true; try { const e = new Estate(root); if (used === true) e.goLive(); } catch (err) { console.error('estate', err); root.classList.add('is-fallback'); } };
  if (liveAll) build();
  else { onFirstUse(root, () => build(true), { dwell: 0 }); (window.requestIdleCallback || (f => setTimeout(f, 1500)))(build, { timeout: 4000 }); }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
