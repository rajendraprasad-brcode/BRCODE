// BR Code.ai hero: a residential tower in 3D. The buyer picks a floor (the floors above lift away), picks a flat
// on the opened floor plate, then walks through the flat's interior. Sample data: a 12-floor tower, 4 flats a floor.
import { THREE, Stage, reduce, easeOut, easeInOut, rbox, at, woodTexture, hasWebGL } from './stage.js';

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

// ---------- materials
const M = {
  slab: new THREE.MeshStandardMaterial({ color: '#b9b1a5', roughness: 0.8 }),
  fin: new THREE.MeshStandardMaterial({ color: '#8a6440', metalness: 0.75, roughness: 0.38 }),
  podium: new THREE.MeshStandardMaterial({ color: '#2f2b28', roughness: 0.6 }),
  retail: new THREE.MeshStandardMaterial({ color: '#2a1c12', emissive: '#ffb36b', emissiveIntensity: 0.9, roughness: 0.3 }),
  rail: new THREE.MeshPhysicalMaterial({ color: '#c9d6de', metalness: 0.1, roughness: 0.05, transparent: true, opacity: 0.35 }),
  plate: new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: 0.85 }),
  wall: new THREE.MeshStandardMaterial({ color: '#faf7f2', roughness: 0.9 }),
  core: new THREE.MeshStandardMaterial({ color: '#3a3532', roughness: 0.7 }),
  furn: new THREE.MeshStandardMaterial({ color: '#cbbfae', roughness: 0.8 }),
  leaf: new THREE.MeshStandardMaterial({ color: '#2f3d2b', roughness: 0.9 }),
  trunk: new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 0.9 }),
  city: new THREE.MeshStandardMaterial({ color: '#141210', roughness: 0.95 }),
};
const glassMat = () => new THREE.MeshPhysicalMaterial({ color: '#26323b', metalness: 0.45, roughness: 0.05, transparent: true, opacity: 0.8, envMapIntensity: 1.1, emissive: '#ff6b1a', emissiveIntensity: 0 });

function groundDisc() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.6, '#777'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.CircleGeometry(7, 64), new THREE.MeshStandardMaterial({ color: '#1b1815', roughness: 0.95, transparent: true, alphaMap: new THREE.CanvasTexture(c) }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
function tree(s = 1) {
  const g = new THREE.Group();
  g.add(at(rbox(0.03 * s, 0.22 * s, 0.03 * s, 0, M.trunk), 0, 0.11 * s, 0));
  const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16 * s, 1), M.leaf); leaf.position.y = 0.32 * s; leaf.castShadow = true; g.add(leaf);
  return g;
}

// ---------- the tower
function buildFloor(i) {
  const g = new THREE.Group(); g.position.y = floorY(i);
  g.add(at(rbox(W + 0.1, 0.035, D + 0.1, 0, M.slab), 0, 0.0175, 0));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(W - 0.02, FH - 0.04, D - 0.02), glassMat());
  glass.position.y = 0.035 + (FH - 0.04) / 2; glass.userData.floor = i; g.add(glass);
  // the rooms behind the glass: a warm glow where someone is home
  const glows = FLATS.map(f => {
    const lit = (i * 3 + f.id.charCodeAt(0)) % 5 < 3;
    const mat = new THREE.MeshStandardMaterial({ color: '#15130f', emissive: '#ffb36b', emissiveIntensity: lit ? 0.35 + ((i + f.x) % 3) * 0.25 : 0.02, roughness: 1 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(W / 2 - 0.1, FH - 0.1, D / 2 - 0.1), mat);
    b.position.set(f.x, 0.035 + (FH - 0.04) / 2, f.z); g.add(b); return b;
  });
  // bronze fins round the facade
  const fins = [];
  for (let x = -W / 2 + 0.1; x <= W / 2 - 0.09; x += 0.2) fins.push([x, D / 2 + 0.02, 0], [x, -D / 2 - 0.02, 0]);
  for (let z = -D / 2 + 0.1; z <= D / 2 - 0.09; z += 0.2) fins.push([W / 2 + 0.02, z, 1], [-W / 2 - 0.02, z, 1]);
  const finMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, FH - 0.035, 0.05), M.fin, fins.length);
  const o = new THREE.Object3D();
  fins.forEach(([a, b, side], k) => { o.position.set(side ? a : a, 0.035 + (FH - 0.035) / 2, side ? b : b); if (side) o.position.set(a, o.position.y, b); else o.position.set(a, o.position.y, b); o.rotation.y = side ? Math.PI / 2 : 0; o.updateMatrix(); finMesh.setMatrixAt(k, o.matrix); });
  finMesh.castShadow = true; g.add(finMesh);
  // south balconies
  g.add(at(rbox(W * 0.86, 0.03, 0.24, 0, M.slab), 0, 0.015, D / 2 + 0.12));
  g.add(at(new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.1, 0.01), M.rail), 0, 0.08, D / 2 + 0.235));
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
  g.userData = { i, glass, glows, plate, zones, lift: 0 };
  return g;
}

function buildTower() {
  const tower = new THREE.Group();
  tower.add(at(rbox(W + 1.2, PODIUM, D + 1.2, 0.02, M.podium), 0, PODIUM / 2, 0));
  tower.add(at(rbox(W + 1.24, 0.12, 0.02, 0, M.retail), 0, 0.16, (D + 1.2) / 2 + 0.005));
  tower.add(at(rbox(0.02, 0.12, D + 1.24, 0, M.retail), (W + 1.2) / 2 + 0.005, 0.16, 0));
  const floors = [];
  for (let i = 0; i < FLOORS; i++) { const f = buildFloor(i); floors.push(f); tower.add(f); }
  // the crown: a roof slab, a parapet and a pergola of fins
  const crown = new THREE.Group(); crown.position.y = floorY(FLOORS);
  crown.add(at(rbox(W + 0.1, 0.05, D + 0.1, 0, M.slab), 0, 0.025, 0));
  for (let x = -W / 2 + 0.15; x < W / 2; x += 0.15) crown.add(at(rbox(0.02, 0.22, D * 0.7, 0, M.fin), x, 0.16, 0));
  tower.add(crown);
  return { tower, floors, crown };
}

function buildContext(scene) {
  scene.add(groundDisc());
  const pts = [[-2.2, 1.6], [2.3, 1.7], [-2.4, -1.4], [2.2, -1.6], [-1.2, 2.2], [1.2, 2.2], [0, 2.4], [-2.9, 0.2], [2.9, 0.1]];
  pts.forEach(([x, z], k) => scene.add(at(tree(0.9 + (k % 3) * 0.15), x, 0, z)));
  const blocks = [[-7.5, -6, 1.4, 2.4], [8, -5.5, 1.6, 1.9], [-9, 0.5, 1.2, 1.2], [9.2, 1.5, 1.3, 1.5], [0.5, -9.5, 2.4, 2.8], [-4.4, -8.6, 1.2, 1.4], [4.8, -8.8, 1.4, 2.2]];
  blocks.forEach(([x, z, w, h]) => scene.add(at(rbox(w, h, w * 0.8, 0, M.city), x, h / 2, z)));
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
  const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  m.position.set(0, 4, 14); m.rotation.y = Math.PI; return m;
}

function buildInterior(envTex) {
  const scene = new THREE.Scene(); scene.environment = envTex; scene.background = new THREE.Color('#1a1714');
  const oak = woodTexture({ base: '#b58a5e', dark: '#7a5534', planks: 8, repeat: [3, 3] });
  const walnut = woodTexture({ base: '#5c3c27', dark: '#2e1d12', repeat: [1, 1] });
  const m = {
    floor: new THREE.MeshStandardMaterial({ map: oak, roughness: 0.55 }),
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
    const st = this.stage = new Stage(el, { fov: 30, far: 80, exposure: 1.0 });
    this.towerScene = st.scene;
    const s = st.scene;
    s.environmentIntensity = 0.45; s.fog = new THREE.Fog('#0d0c0b', 14, 30);
    s.add(new THREE.HemisphereLight('#ffe6cc', '#1a1512', 0.45));
    const sun = new THREE.DirectionalLight('#ffcf9e', 2.4); sun.position.set(5, 8, 6);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 6, bottom: -2, near: 1, far: 30 });
    const rim = new THREE.DirectionalLight('#9fb7ff', 0.8); rim.position.set(-6, 4, -5);
    s.add(sun, rim);
    buildContext(s);
    const { tower, floors } = buildTower(); s.add(tower);
    this.tower = tower; this.floors = floors; this.glasses = floors.map(f => f.userData.glass);
    this.mode = 'tower'; this.floor = null; this.flat = null;
    this.mid = (PODIUM + FLOORS * FH) / 2 + 0.1;

    const ctl = st.controls;
    ctl.minPolarAngle = Math.PI * 0.22; ctl.maxPolarAngle = Math.PI * 0.49; ctl.autoRotateSpeed = 0.45;
    st.autoTurn = !reduce;
    this.setTowerPose(true);
    st.resizers.add(() => { if (this.mode === 'tower' && !st.tweens.size) this.setTowerPose(true); });

    this.ui();
    this.pointer();
    st.afterRender = () => this.placePins();
    st.updaters.add((dt, now) => this.life(dt, now));
    st.updaters.add((dt) => this.walkStep(dt));
    st.onPause = p => { if (this.walk) this.walk.paused = p; };
    st.addPause('the tower tour');
    st.resize();
    this.intro();
  }
  // the camera distance that keeps the whole tower in the frame at this aspect
  towerDistance() { const a = this.stage.camera.aspect || 2; return 9.4 * Math.max(1, 1.25 / a); }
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
      const from = g.material.emissiveIntensity, to = from > 0.2 ? 0.02 : 0.5 + Math.random() * 0.6;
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
    const fy = floorY(i), a = this.stage.camera.aspect || 2, d = 3.6 * Math.max(1, 1.4 / a);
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
      crumb = 'Sample tower · 12 floors · 48 flats';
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
    const label = this.mode === 'walk' ? `A walkthrough of flat ${this.floor + 1}${this.flat.id}` : this.mode === 'floor' ? `Floor ${this.floor + 1} of the tower opened, with its four flats` : 'A twelve-floor residential tower turning slowly at dusk';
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
      if (this.mode === 'tower') { const h = hit(e, this.glasses); this.hoverFloor(h ? h.object.userData.floor : null); cv.style.cursor = h ? 'pointer' : ''; }
      else if (this.mode === 'floor') { const h = hit(e, this.floors[this.floor].userData.zones); cv.style.cursor = h ? 'pointer' : ''; }
    });
    cv.addEventListener('pointerup', e => {
      if (this.walk) { this.walk.drag = false; down = null; return; }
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
