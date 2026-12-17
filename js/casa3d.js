/* SICIL GROND - Sezione 1: casa 3D che si smonta (tetto vecchio) e si ricostruisce (tetto nuovo) mentre si scorre.
   Il progresso arriva da main.js in window.S1P (0 = inizio, 1 = fine sezione).
   Tempi delle fasi: vedi TEMPI qui sotto (stessa scala di config.js). */
import * as THREE from "three";
import { RoomEnvironment } from "../vendor/three/jsm/environments/RoomEnvironment.js";

const TEMPI = {
  smonta: [0.14, 0.36],   // il tetto vecchio vola via
  guaina: [0.40, 0.50],   // guaina che si srotola
  listelli: [0.46, 0.55], // listelli in legno
  tegole: [0.52, 0.68],   // tegole nuove, fila per fila
  colmo: [0.66, 0.71],    // coppi di colmo
  lattoneria: [0.69, 0.79], // grondaie in rame, scossaline, pluviali
  lineavita: [0.79, 0.86], // paletti e fune
  muri: [0.60, 0.80],     // i muri tornano puliti
  vernice: [0.81, 0.86]   // la grondaia nuova diventa preverniciata antracite
};

const canvas = document.getElementById("casa3d");
const isMobile = matchMedia("(max-width: 900px)").matches || matchMedia("(pointer: coarse)").matches;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile || devicePixelRatio < 2, alpha: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !isMobile;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.75;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
const hemi = new THREE.HemisphereLight(0xfff4e6, 0x8a7a66, 0.9);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0dc, 2.4);
sun.position.set(9, 16, 11);
sun.castShadow = !isMobile;
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
scene.add(sun);

const house = new THREE.Group();
scene.add(house);

/* ---------------- Misure ---------------- */
const W = 8, D = 6, H = 5.2, R = 1.9, OV = 0.5;        // larghezza, profondità, altezza muri, salita del tetto, sporgenza
const ang = Math.atan(R / (D / 2));
const Ls = (D / 2 + OV) / Math.cos(ang);                // lunghezza falda
const XR = W / 2 + OV;                                  // mezza lunghezza tetto
const ridge = new THREE.Vector3(0, H + R, 0);
const slopes = [1, -1].map((sgn) => {
  const d = new THREE.Vector3(0, -Math.sin(ang), sgn * Math.cos(ang));
  const n = new THREE.Vector3(0, Math.cos(ang), sgn * Math.sin(ang));
  let X = new THREE.Vector3(1, 0, 0);
  if (new THREE.Vector3().crossVectors(X, d).dot(n) < 0) X = new THREE.Vector3(-1, 0, 0);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, d, n));
  return { sgn, d, n, q };
});
const onSlope = (sl, x, s, h) => ridge.clone().add(new THREE.Vector3(x, 0, 0)).addScaledVector(sl.d, s).addScaledVector(sl.n, h);

const rnd = (a, b) => a + Math.random() * (b - a);
/* ---------------- Texture disegnate al volo (nessun file esterno) ---------------- */
function canvasTex(size, draw, rep = [1, 1], srgb = true) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function grain(x, s, n, a, cols, min = 1, max = 2) {
  for (let i = 0; i < n; i++) { x.globalAlpha = a * Math.random(); x.fillStyle = cols[i % cols.length]; const r = min + Math.random() * (max - min); x.fillRect(Math.random() * s, Math.random() * s, r, r); }
  x.globalAlpha = 1;
}
function blotches(x, s, n, col, a, rMin, rMax) {
  for (let i = 0; i < n; i++) {
    const px = Math.random() * s, py = Math.random() * s, r = rMin + Math.random() * (rMax - rMin);
    const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, "rgba(0,0,0,0)");
    x.globalAlpha = a * Math.random(); x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r);
  }
  x.globalAlpha = 1;
}
const TS = isMobile ? 256 : 512;
// intonaco caldo con grana
const plaster = canvasTex(TS, (x, s) => {
  x.fillStyle = "#f6efe4"; x.fillRect(0, 0, s, s);
  blotches(x, s, 30, "#e2d6c4", 0.6, s * 0.05, s * 0.2);
  grain(x, s, s * s * 0.12, 0.35, ["#d9ccb8", "#fffaf2", "#cfc1ac"]);
}, [3, 2]);
// pietra a blocchi (zoccolo e cantonali)
const stone = canvasTex(TS, (x, s) => {
  x.fillStyle = "#8f877a"; x.fillRect(0, 0, s, s);
  const rows = 4, rh = s / rows;
  for (let r = 0; r < rows; r++) {
    let cx = r % 2 ? -s * 0.15 : 0;
    while (cx < s) {
      const w = s * (0.22 + Math.random() * 0.18), v = 180 + Math.random() * 40 | 0;
      x.fillStyle = `rgb(${v},${v - 8},${v - 22})`; x.fillRect(cx + 3, r * rh + 3, w - 6, rh - 6);
      cx += w;
    }
  }
  grain(x, s, s * s * 0.15, 0.3, ["#6f665a", "#efe6d6"]);
}, [4, 1]);
const stoneLight = canvasTex(TS, (x, s) => {
  x.fillStyle = "#e6dccb"; x.fillRect(0, 0, s, s);
  blotches(x, s, 20, "#cdbfa8", 0.5, s * 0.05, s * 0.15);
  grain(x, s, s * s * 0.15, 0.35, ["#bfb19a", "#fff8ea"]);
});
// persiane a stecche
const slats = canvasTex(256, (x, s) => {
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, s, s);
  for (let i = 0; i < 22; i++) { const y = i * s / 22; const g = x.createLinearGradient(0, y, 0, y + s / 22); g.addColorStop(0, "#ffffff"); g.addColorStop(0.75, "#b9b9b9"); g.addColorStop(1, "#6a6a6a"); x.fillStyle = g; x.fillRect(0, y, s, s / 22); }
  x.fillStyle = "#8a8a8a"; x.fillRect(0, 0, s, 8); x.fillRect(0, s - 8, s, 8); x.fillRect(0, 0, 8, s); x.fillRect(s - 8, 0, 8, s);
});
// legno della porta a doghe
const planks = canvasTex(256, (x, s) => {
  x.fillStyle = "#6b4a33"; x.fillRect(0, 0, s, s);
  for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? "#5d3f2b" : "#734f36"; x.fillRect(i * s / 6 + 2, 0, s / 6 - 4, s); }
  for (let i = 0; i < 260; i++) { x.strokeStyle = `rgba(40,25,15,${Math.random() * 0.25})`; const px = Math.random() * s; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + Math.random() * 4 - 2, s); x.stroke(); }
});
// prato con bordo sfumato
const lawn = canvasTex(512, (x, s) => {
  x.fillStyle = "#7d9a55"; x.fillRect(0, 0, s, s);
  grain(x, s, 90000, 0.5, ["#5f7f3d", "#9bb46a", "#6e8c47"], 1, 3);
  blotches(x, s, 25, "#a9b977", 0.5, 30, 90);
});
const lawnAlpha = canvasTex(256, (x, s) => {
  const g = x.createRadialGradient(s / 2, s / 2, s * 0.28, s / 2, s / 2, s / 2); g.addColorStop(0, "#fff"); g.addColorStop(1, "#000");
  x.fillStyle = g; x.fillRect(0, 0, s, s);
}, [1, 1], false);

/* ---------------- Materiali ---------------- */
const M = {
  wall: new THREE.MeshStandardMaterial({ color: 0xd8cdbb, map: plaster, bumpMap: plaster, bumpScale: 1.2, roughness: 0.93 }),
  base: new THREE.MeshStandardMaterial({ color: 0xffffff, map: stone, bumpMap: stone, bumpScale: 2, roughness: 0.95 }),
  quoin: new THREE.MeshStandardMaterial({ color: 0xffffff, map: stoneLight, bumpMap: stoneLight, bumpScale: 1.5, roughness: 0.9 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x2a3a55, roughness: 0.05, metalness: 0.9, envMapIntensity: 1.4 }),
  frame: new THREE.MeshStandardMaterial({ color: 0xf7f3ec, roughness: 0.5 }),
  shutter: new THREE.MeshStandardMaterial({ color: 0x8c8a78, map: slats, roughness: 0.7 }),
  door: new THREE.MeshStandardMaterial({ color: 0xffffff, map: planks, roughness: 0.55 }),
  iron: new THREE.MeshStandardMaterial({ color: 0x23242a, roughness: 0.45, metalness: 0.8 }),
  wood: new THREE.MeshStandardMaterial({ color: 0xb98a58, roughness: 0.8 }),
  pot: new THREE.MeshStandardMaterial({ color: 0xb5643c, roughness: 0.85 }),
  leaf: new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: 0.8, flatShading: true }),
  leaf2: new THREE.MeshStandardMaterial({ color: 0x6b8f3e, roughness: 0.8, flatShading: true }),
  lemon: new THREE.MeshStandardMaterial({ color: 0xf2c94c, roughness: 0.5 }),
  lawn: new THREE.MeshStandardMaterial({ map: lawn, alphaMap: lawnAlpha, transparent: true, roughness: 1, depthWrite: false }),
  path: new THREE.MeshStandardMaterial({ color: 0xffffff, map: stoneLight, roughness: 0.9 }),
  lamp: new THREE.MeshStandardMaterial({ color: 0xffe2a8, emissive: 0xffc56b, emissiveIntensity: 0.6 }),
  oldTile: new THREE.MeshStandardMaterial({ color: 0x7c5a48, roughness: 1, side: THREE.DoubleSide }),
  newTile: new THREE.MeshStandardMaterial({ color: 0xc8603a, roughness: 0.62, side: THREE.DoubleSide }),
  rust: new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 0.95, metalness: 0.3, side: THREE.DoubleSide }),
  copper: new THREE.MeshStandardMaterial({ color: 0xd08850, roughness: 0.26, metalness: 1, side: THREE.DoubleSide }),
  flashing: new THREE.MeshStandardMaterial({ color: 0x26282d, roughness: 0.38, metalness: 0.45 }),
  guaina: new THREE.MeshStandardMaterial({ color: 0x3d4048, roughness: 0.75 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xd8dde3, roughness: 0.2, metalness: 1 }),
  cable: new THREE.MeshStandardMaterial({ color: 0xe4572c, roughness: 0.45, metalness: 0.2 }),
  debris: new THREE.MeshStandardMaterial({ color: 0x8b7766, roughness: 1 })
};
const wallOld = new THREE.Color(0xc9bba5), wallNew = new THREE.Color(0xffffff);
const shutOld = new THREE.Color(0x8c8a78), shutNew = new THREE.Color(0x3f6e52);
// colore finale della grondaia: preverniciato antracite scuro (contrasto col tetto)
const PAINT = { color: new THREE.Color(0x26282d), metal: 0.45, rough: 0.38 };
const COPPER = { color: new THREE.Color(0xd08850), metal: 1, rough: 0.26 };

function box(w, h, d, mat, x, y, z, parent = house) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

/* ---------------- Casa fissa ---------------- */
box(W, H, D, M.wall, 0, H / 2, 0);
const zoc = box(W + 0.14, 0.75, D + 0.14, M.base, 0, 0.375, 0);
box(W + 0.24, 0.1, D + 0.24, M.quoin, 0, 0.8, 0);                 // cimasa dello zoccolo
box(W + 0.12, 0.14, D + 0.12, M.quoin, 0, 2.72, 0);               // marcapiano
box(W + 0.3, 0.22, D + 0.3, M.frame, 0, H - 0.11, 0);             // cornicione
box(W + 0.38, 0.08, D + 0.38, M.quoin, 0, H - 0.26, 0);
// cantonali in pietra agli angoli
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
  for (let i = 0; i < 9; i++) {
    const y = 1.0 + i * 0.47, long = i % 2 === 0;
    const a = long ? 0.62 : 0.38, b = long ? 0.38 : 0.62;
    box(a, 0.42, 0.05, M.quoin, sx * (W / 2 - a / 2 + 0.02), y, sz * (D / 2 + 0.025));
    box(0.05, 0.42, b, M.quoin, sx * (W / 2 + 0.025), y, sz * (D / 2 - b / 2 + 0.02));
  }
});
// timpani triangolari con occhio di bue
const tri = new THREE.Shape([new THREE.Vector2(-D / 2, 0), new THREE.Vector2(D / 2, 0), new THREE.Vector2(0, R)]);
const triGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.3, bevelEnabled: false });
triGeo.attributes.uv.array.forEach((v, i, arr) => (arr[i] = v * 0.18));
[-1, 1].forEach((sx) => {
  const g = new THREE.Mesh(triGeo, M.wall);
  g.rotation.y = Math.PI / 2;
  g.position.set(sx * W / 2 - (sx > 0 ? 0.3 : 0), H, 0);
  g.castShadow = g.receiveShadow = true;
  house.add(g);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 24), M.quoin);
  ring.rotation.y = Math.PI / 2; ring.position.set(sx * (W / 2 + 0.03), H + 0.7, 0); house.add(ring);
  const eye = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), M.glass);
  eye.rotation.y = sx * Math.PI / 2; eye.position.set(sx * (W / 2 + 0.02), H + 0.7, 0); house.add(eye);
});
// finestre, portefinestre e porta
function opening(face, u, y, w, h, kind = "win") {
  const pos = (du, dy, depth) => {
    if (face === "front") return [u + du, y + dy, D / 2 + depth];
    if (face === "back") return [-u - du, y + dy, -D / 2 - depth];
    if (face === "right") return [W / 2 + depth, y + dy, -u - du];
    return [-W / 2 - depth, y + dy, u + du];
  };
  const along = face === "front" || face === "back";
  const mk = (ww, hh, dd, mat, du, dy, depth) => { const [x, yy, z] = pos(du, dy, depth); return box(along ? ww : dd, hh, along ? dd : ww, mat, x, yy, z); };
  // cornice in pietra
  mk(w + 0.36, 0.16, 0.1, M.quoin, 0, h / 2 + 0.1, 0.05);
  mk(0.16, h + 0.04, 0.08, M.quoin, -w / 2 - 0.1, 0, 0.04);
  mk(0.16, h + 0.04, 0.08, M.quoin, w / 2 + 0.1, 0, 0.04);
  if (kind === "door") {
    mk(w, h, 0.05, M.door, 0, 0, 0.02);
    mk(0.05, 0.05, 0.08, M.iron, w * 0.3, -0.05, 0.08);
    mk(w + 0.7, 0.14, 0.6, M.quoin, 0, -h / 2 - 0.02, 0.3);           // gradino
    mk(0.16, 0.24, 0.12, M.lamp, w / 2 + 0.45, h / 2 - 0.2, 0.08);     // lampada
    return;
  }
  mk(w, h, 0.04, M.glass, 0, 0, 0.01);
  mk(w + 0.02, 0.07, 0.07, M.frame, 0, h / 2 - 0.03, 0.03);
  mk(w + 0.02, 0.07, 0.07, M.frame, 0, -h / 2 + 0.03, 0.03);
  mk(0.07, h, 0.07, M.frame, -w / 2 + 0.03, 0, 0.03);
  mk(0.07, h, 0.07, M.frame, w / 2 - 0.03, 0, 0.03);
  mk(0.05, h, 0.06, M.frame, 0, 0, 0.03);
  mk(w, 0.04, 0.06, M.frame, 0, h * 0.18, 0.03);
  // persiane aperte
  mk(w * 0.5, h, 0.05, M.shutter, -w * 0.78 - 0.1, 0, 0.05);
  mk(w * 0.5, h, 0.05, M.shutter, w * 0.78 + 0.1, 0, 0.05);
  if (kind === "win") mk(w + 0.5, 0.09, 0.28, M.quoin, 0, -h / 2 - 0.1, 0.12);   // davanzale
}
opening("front", 0, 1.68, 1.25, 2.1, "door");
[-2.6, 2.6].forEach((u) => opening("front", u, 1.75, 1.0, 1.45));
[-2.6, 2.6].forEach((u) => opening("front", u, 3.95, 1.0, 1.45));
opening("front", 0, 3.82, 1.1, 2.0, "french");
[-2.6, 0, 2.6].forEach((u) => { opening("back", u, 1.75, 1.0, 1.45); opening("back", u, 3.95, 1.0, 1.45); });
["right", "left"].forEach((f) => { opening(f, 0, 1.75, 1.0, 1.45); opening(f, 0, 3.95, 1.0, 1.45); });
// balcone in pietra con mensole e ringhiera in ferro
box(2.6, 0.14, 1.0, M.quoin, 0, 2.78, D / 2 + 0.5);
[-1.05, 0, 1.05].forEach((x) => box(0.16, 0.3, 0.7, M.quoin, x, 2.56, D / 2 + 0.35));
for (let i = 0; i <= 20; i++) box(0.025, 0.86, 0.025, M.iron, -1.24 + i * 0.124, 3.28, D / 2 + 0.95);
[-1.27, 1.27].forEach((x) => { for (let i = 0; i <= 6; i++) box(0.025, 0.86, 0.025, M.iron, x, 3.28, D / 2 + 0.1 + i * 0.14); });
box(2.6, 0.05, 0.06, M.iron, 0, 3.72, D / 2 + 0.95);
box(2.6, 0.04, 0.04, M.iron, 0, 2.9, D / 2 + 0.95);
[-1.27, 1.27].forEach((x) => box(0.06, 0.05, 0.9, M.iron, x, 3.72, D / 2 + 0.5));
// piante: vasi in terracotta
function plant(x, y, z, s = 1, lemon = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); house.add(g);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.42, 14), M.pot); pot.position.y = 0.21; pot.castShadow = true; g.add(pot);
  const n = lemon ? 1 : 3;
  for (let i = 0; i < n; i++) {
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(lemon ? 0.55 : 0.28 + Math.random() * 0.1, 1), i % 2 ? M.leaf2 : M.leaf);
    f.position.set(lemon ? 0 : rnd(-0.12, 0.12), lemon ? 1.25 : 0.55 + i * 0.12, lemon ? 0 : rnd(-0.12, 0.12)); f.castShadow = true; g.add(f);
  }
  if (lemon) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.8, 6), M.wood); tr.position.y = 0.75; g.add(tr);
    for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M.lemon); const a = i * 0.9; l.position.set(Math.cos(a) * 0.45, 1.1 + Math.sin(i * 2.1) * 0.3, Math.sin(a) * 0.45); g.add(l); }
  }
}
plant(-0.95, 2.85, D / 2 + 0.7, 0.6);
plant(0.95, 2.85, D / 2 + 0.7, 0.6);
// vialetto e prato
for (let i = 0; i < 6; i++) {
  const st = new THREE.Mesh(new THREE.BoxGeometry(rnd(0.9, 1.1), 0.05, 0.55), M.path);
  st.position.set(rnd(-0.08, 0.08), 0.03, D / 2 + 1.05 + i * 0.75); st.rotation.y = rnd(-0.08, 0.08); st.receiveShadow = true; house.add(st);
}
const lawnMesh = new THREE.Mesh(new THREE.CircleGeometry(11, 48), M.lawn);
lawnMesh.rotation.x = -Math.PI / 2; lawnMesh.position.set(0, 0.005, 0.6); lawnMesh.receiveShadow = true;
house.add(lawnMesh);
// travi del tetto (restano sempre: sono "lo scheletro")
slopes.forEach((sl) => {
  for (let x = -XR + 0.2; x <= XR - 0.2 + 1e-6; x += (2 * XR - 0.4) / 9) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.14, Ls, 0.2), M.wood);
    m.quaternion.copy(sl.q);
    m.position.copy(onSlope(sl, x, Ls / 2, -0.1));
    m.castShadow = true;
    house.add(m);
  }
});
const ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(2 * XR, 0.24, 0.24), M.wood);
ridgeBeam.position.set(0, H + R - 0.1, 0);
house.add(ridgeBeam);

/* ---------------- Pezzi animati (instanced) ---------------- */
const groups = [];
const ease = (t) => 1 - Math.pow(1 - t, 3);
const easeIn = (t) => t * t * t;
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpP = new THREE.Vector3(), tmpS = new THREE.Vector3(), ID = new THREE.Quaternion();

/** mode: "out" = parte montato e vola via; "in" = arriva da lontano e si monta; "unroll" = si srotola lungo X */
function makeGroup(geo, mat, mode, list) {
  const mesh = new THREE.InstancedMesh(geo, mat, list.length);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  house.add(mesh);
  const g = { mesh, mode, list };
  groups.push(g);
  return g;
}
function updateGroup(g, p) {
  const { mesh, mode, list } = g;
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    const t = Math.min(1, Math.max(0, (p - it.t0) / (it.t1 - it.t0)));
    let k, sc = 1;
    if (mode === "out") { k = easeIn(t) * 0.4 + ease(t) * 0.6; sc = t >= 1 ? 0 : 1 - Math.pow(t, 6); }
    else if (mode === "in") { k = 1 - ease(t); sc = t <= 0 ? 0 : 1; }
    else { k = 0; sc = t <= 0 ? 0 : 1; }
    tmpP.copy(it.pos).addScaledVector(it.off, k);
    tmpQ.copy(it.q);
    if (k > 0) tmpQ.multiply(new THREE.Quaternion().slerpQuaternions(ID, it.rq, k));
    if (mode === "unroll") {
      const e = ease(t);
      tmpS.set(Math.max(0.0001, e), 1, 1).multiplyScalar(sc ? 1 : 0.0001);
      tmpP.addScaledVector(it.axis, -(1 - e) * it.len / 2);
    } else {
      const s = Math.max(0.0001, sc * (it.s || 1));
      tmpS.set(s, s, s);
    }
    mesh.setMatrixAt(i, tmpM.compose(tmpP, tmpQ, tmpS));
  }
  mesh.instanceMatrix.needsUpdate = true;
}
const randQ = (amt = Math.PI) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(-amt, amt), rnd(-amt, amt), rnd(-amt, amt)));

// coppo (mezzo cilindro lungo l'asse Y, aperto verso -Z = verso la falda)
const tileLen = 0.46, tileR = 0.135, tileStep = 0.34, colStep = 0.3;
const tileGeo = new THREE.CylinderGeometry(tileR, tileR * 0.82, tileLen, isMobile ? 6 : 8, 1, true, -Math.PI / 2, Math.PI);
const rows = Math.floor((Ls - 0.1) / tileStep), cols = Math.floor((2 * XR - 0.1) / colStep);
const oldTiles = [], newTiles = [];
const [s0, s1] = TEMPI.smonta, [n0, n1] = TEMPI.tegole;
slopes.forEach((sl) => {
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = -XR + colStep / 2 + 0.05 + c * colStep;
      const s = 0.12 + r * tileStep + tileLen / 2;
      const pos = onSlope(sl, x, s, 0.1);
      // tetto nuovo: le tegole arrivano dall'alto, dalla gronda verso il colmo
      const fromEave = (rows - 1 - r) / rows;
      const tn0 = n0 + fromEave * (n1 - n0 - 0.05) + (c / cols) * 0.02 + (sl.sgn < 0 ? 0.01 : 0);
      newTiles.push({ pos, q: sl.q.clone(), off: new THREE.Vector3(rnd(-0.6, 0.6), rnd(5, 8), 0).addScaledVector(sl.n, 1.5), rq: randQ(0.9), t0: tn0, t1: tn0 + 0.045 });
      // tetto vecchio: qualche tegola manca o è storta
      if (Math.random() < 0.06) continue;
      const qq = sl.q.clone().multiply(randQ(Math.random() < 0.12 ? 0.35 : 0.05));
      const out = new THREE.Vector3(x * 0.35 + rnd(-2, 2), rnd(4, 9), 0).addScaledVector(sl.n, rnd(3, 7));
      const to0 = s0 + 0.03 + (r / rows) * 0.07 + Math.random() * 0.08;
      oldTiles.push({ pos: pos.clone().addScaledVector(sl.n, rnd(-0.02, 0.03)), q: qq, off: out, rq: randQ(), t0: to0, t1: Math.min(s1, to0 + 0.13), s: rnd(0.92, 1.04) });
    }
  }
});
// colmo
const ridgeGeo = new THREE.CylinderGeometry(0.21, 0.19, 0.48, isMobile ? 6 : 10, 1, true, -Math.PI / 2, Math.PI).rotateZ(Math.PI / 2);
const ridgeQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0);
const fixUp = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
const oldRidge = [], newRidge = [];
for (let x = -XR + 0.25; x < XR - 0.2; x += 0.42) {
  const pos = new THREE.Vector3(x, H + R + 0.2, 0);
  const q = ridgeQ.clone().multiply(fixUp);
  const [c0, c1] = TEMPI.colmo;
  const tt = c0 + ((x + XR) / (2 * XR)) * (c1 - c0 - 0.025);
  newRidge.push({ pos, q, off: new THREE.Vector3(0, 6, rnd(-1, 1)), rq: randQ(0.6), t0: tt, t1: tt + 0.03 });
  oldRidge.push({ pos: pos.clone(), q: q.clone().multiply(randQ(0.06)), off: new THREE.Vector3(x * 0.3, rnd(6, 10), rnd(-3, 3)), rq: randQ(), t0: s0 + rnd(0, 0.04), t1: s0 + 0.12 + rnd(0, 0.04) });
}
// detriti del tetto vecchio (calcinacci)
const debris = [];
const debGeo = new THREE.BoxGeometry(0.12, 0.08, 0.1);
for (let i = 0; i < (isMobile ? 80 : 160); i++) {
  const sl = slopes[i % 2];
  const pos = onSlope(sl, rnd(-XR, XR), rnd(0.2, Ls - 0.2), 0.05);
  debris.push({ pos, q: randQ(), off: new THREE.Vector3(rnd(-6, 6), rnd(3, 10), 0).addScaledVector(sl.n, rnd(2, 6)), rq: randQ(), t0: s0 + rnd(0, 0.1), t1: s0 + rnd(0.12, 0.22), s: rnd(0.5, 1.6) });
}

// grondaie: mezzo cilindro lungo X, aperto verso l'alto
const segLen = (2 * XR) / 3;
const gutterGeo = new THREE.CylinderGeometry(0.14, 0.14, segLen - 0.02, isMobile ? 8 : 14, 1, true, Math.PI, Math.PI).rotateZ(Math.PI / 2);
const eaveY = H + R - Math.tan(ang) * (D / 2 + OV);
const oldGut = [], newGut = [];
const [l0, l1] = TEMPI.lattoneria;
slopes.forEach((sl) => {
  for (let i = 0; i < 3; i++) {
    const x = -XR + segLen / 2 + i * segLen;
    const pos = new THREE.Vector3(x, eaveY - 0.08, sl.sgn * (D / 2 + OV + 0.08));
    const tt = l0 + i * 0.018 + (sl.sgn < 0 ? 0.01 : 0);
    newGut.push({ pos, q: new THREE.Quaternion(), off: new THREE.Vector3((i - 1) * 4 + (i === 1 ? 6 : 0) * (sl.sgn), 0.5, sl.sgn * 5), rq: randQ(0.3), t0: tt, t1: tt + 0.05 });
    const sag = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(-0.25, 0.1), 0, i === 2 && sl.sgn > 0 ? -0.22 : rnd(-0.06, 0.06)));
    oldGut.push({ pos: pos.clone().add(new THREE.Vector3(0, i === 2 && sl.sgn > 0 ? -0.35 : rnd(-0.12, 0), 0)), q: sag, off: new THREE.Vector3(x * 0.6, rnd(3, 6), sl.sgn * rnd(5, 8)), rq: randQ(), t0: s0 + rnd(0, 0.04), t1: s0 + 0.1 + rnd(0, 0.05) });
  }
});
// pluviali
const pipeLen = eaveY - 0.5;
const pipeGeo = new THREE.CylinderGeometry(0.075, 0.075, pipeLen, isMobile ? 8 : 12);
const oldPipe = [], newPipe = [];
[[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => {
  const pos = new THREE.Vector3(sx * (W / 2 + 0.2), 0.5 + pipeLen / 2, sz * (D / 2 + OV - 0.12) );
  const tt = l0 + 0.05 + i * 0.01;
  newPipe.push({ pos, q: new THREE.Quaternion(), off: new THREE.Vector3(0, -pipeLen - 2, sz * 2), rq: randQ(0.1), t0: tt, t1: tt + 0.05 });
  if (i < 3) {
    const tilt = i === 1 ? new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 0, -0.18)) : new THREE.Quaternion();
    oldPipe.push({ pos: pos.clone().add(new THREE.Vector3(i === 1 ? 0.35 : 0, i === 1 ? -0.2 : 0, 0)), q: tilt, off: new THREE.Vector3(sx * rnd(4, 7), rnd(2, 5), sz * rnd(3, 6)), rq: randQ(), t0: s0 + rnd(0.01, 0.05), t1: s0 + 0.13 });
  }
});
// scossaline in preverniciato sui bordi dei timpani
const flashGeo = new THREE.BoxGeometry(0.16, Ls + 0.05, 0.24);
const flashes = [];
slopes.forEach((sl) => [-1, 1].forEach((sx) => {
  const pos = onSlope(sl, sx * (XR + 0.04), Ls / 2, 0.12);
  const tt = l0 + 0.02;
  flashes.push({ pos, q: sl.q.clone(), off: new THREE.Vector3(sx * 6, 3, 0), rq: randQ(0.4), t0: tt, t1: tt + 0.05 });
}));
// guaina (strisce che si srotolano) e listelli
const guaine = [], listelli = [];
const strips = 4, stripW = Ls / strips;
const [g0, g1] = TEMPI.guaina, [b0, b1] = TEMPI.listelli;
slopes.forEach((sl) => {
  for (let i = 0; i < strips; i++) {
    const pos = onSlope(sl, 0, stripW * (strips - 1 - i) + stripW / 2, 0.012);
    const tt = g0 + i * ((g1 - g0 - 0.04) / strips) + (sl.sgn < 0 ? 0.01 : 0);
    guaine.push({ pos, q: sl.q.clone(), off: new THREE.Vector3(), rq: ID, t0: tt, t1: tt + 0.04, axis: new THREE.Vector3(1, 0, 0), len: 2 * XR });
  }
  for (let s = 0.2; s < Ls; s += tileStep) {
    const pos = onSlope(sl, 0, s, 0.05);
    const tt = b0 + (1 - s / Ls) * (b1 - b0 - 0.03);
    listelli.push({ pos, q: sl.q.clone(), off: new THREE.Vector3(rnd(-2, 2), 6, 0).addScaledVector(sl.n, 1), rq: randQ(0.3), t0: tt, t1: tt + 0.03 });
  }
});
// linea vita: paletti e fune sul colmo
const [v0, v1] = TEMPI.lineavita;
const postGeo = new THREE.CylinderGeometry(0.05, 0.07, 0.75, 10).translate(0, 0.375, 0);
const posts = [-XR + 0.6, 0, XR - 0.6].map((x, i) => ({ pos: new THREE.Vector3(x, H + R + 0.28, 0), q: new THREE.Quaternion(), off: new THREE.Vector3(0, 4, 0), rq: randQ(0.2), t0: v0 + i * 0.012, t1: v0 + i * 0.012 + 0.03 }));

const G = {
  oldTiles: makeGroup(tileGeo, M.oldTile, "out", oldTiles),
  oldRidge: makeGroup(ridgeGeo, M.oldTile, "out", oldRidge),
  debris: makeGroup(debGeo, M.debris, "out", debris),
  oldGut: makeGroup(gutterGeo, M.rust, "out", oldGut),
  oldPipe: makeGroup(pipeGeo, M.rust, "out", oldPipe),
  guaine: makeGroup(new THREE.BoxGeometry(2 * XR, stripW + 0.04, 0.025), M.guaina, "unroll", guaine),
  listelli: makeGroup(new THREE.BoxGeometry(2 * XR, 0.05, 0.05), M.wood, "in", listelli),
  newTiles: makeGroup(tileGeo, M.newTile, "in", newTiles),
  newRidge: makeGroup(ridgeGeo, M.newTile, "in", newRidge),
  flashes: makeGroup(flashGeo, M.flashing, "in", flashes),
  newGut: makeGroup(gutterGeo, M.copper, "in", newGut),
  newPipe: makeGroup(pipeGeo, M.copper, "in", newPipe),
  posts: makeGroup(postGeo, M.steel, "in", posts)
};
// fune della linea vita (si tende da sinistra a destra)
const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2 * XR - 1.2, 8).rotateZ(Math.PI / 2).translate((2 * XR - 1.2) / 2, 0, 0), M.cable);
cable.position.set(-XR + 0.6, H + R + 0.92, 0);
house.add(cable);

// ombra a terra
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.16 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const blobTex = (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d"), gr = x.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(40,30,20,.35)"); gr.addColorStop(1, "rgba(40,30,20,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();
const blob = new THREE.Mesh(new THREE.PlaneGeometry(16, 13), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.position.y = 0.01;
scene.add(blob);
house.position.y = 0;

/* ---------------- Camera e ridimensionamento ---------------- */
let vw = 0, vh = 0;
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (w === vw && h === vh) return;
  vw = w; vh = h;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // sposto la casa a destra (desktop) o in basso (telefono), lasciando spazio ai testi
  if (w / h > 1.05) camera.setViewOffset(w * 1.42, h, 0, 0, w, h);
  else camera.setViewOffset(w, h * 1.4, 0, 0, w, h);
  camera.updateProjectionMatrix();
}
const target = new THREE.Vector3(0, 3.6, 0);
let mx = 0, my = 0, smx = 0, smy = 0;
if (!isMobile) addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

let sp = -1;
const lerp = (a, b, t) => a + (b - a) * t;
function place(p, time) {
  const wide = vw / vh > 1.05;
  const az = lerp(0.62, -0.5, p) + Math.sin(time * 0.25) * 0.03 + smx * 0.25;
  const el = lerp(0.3, 0.22, p) + smy * -0.08 + (p > 0.12 && p < 0.4 ? Math.sin((p - 0.12) / 0.28 * Math.PI) * 0.12 : 0);
  const fov = camera.fov * Math.PI / 180;
  let dist = wide ? 9.2 / Math.tan(fov / 2) * 0.8 : 9.2 / Math.tan(fov / 2) / (vw / vh * 1.5) * 1.3;
  // durante lo smontaggio la camera si allontana un po' per vedere i pezzi
  dist *= 1 + (p > 0.12 && p < 0.42 ? Math.sin((p - 0.12) / 0.3 * Math.PI) * 0.22 : 0) - Math.max(0, (p - 0.86) / 0.14) * 0.18;
  camera.position.set(Math.sin(az) * Math.cos(el) * dist, target.y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(target);
}
function update(p) {
  for (const k in G) updateGroup(G[k], p);
  const tw = Math.min(1, Math.max(0, (p - TEMPI.muri[0]) / (TEMPI.muri[1] - TEMPI.muri[0])));
  M.wall.color.copy(wallOld).lerp(wallNew, tw);
  M.shutter.color.copy(shutOld).lerp(shutNew, tw);
  // alla fine la grondaia passa dal rame al preverniciato
  const pt = Math.min(1, Math.max(0, (p - TEMPI.vernice[0]) / (TEMPI.vernice[1] - TEMPI.vernice[0])));
  M.copper.color.copy(COPPER.color).lerp(PAINT.color, pt);
  M.copper.metalness = COPPER.metal + (PAINT.metal - COPPER.metal) * pt;
  M.copper.roughness = COPPER.rough + (PAINT.rough - COPPER.rough) * pt;
  const ct = Math.min(1, Math.max(0, (p - v0 - 0.025) / (v1 - v0 - 0.025)));
  cable.scale.set(Math.max(0.0001, ease(ct)), 1, 1);
  cable.visible = ct > 0;
}

/* ---------------- Ciclo di disegno (solo quando la sezione si vede) ---------------- */
const s1El = document.getElementById("s1");
let visible = true;
new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) loop(); }, { rootMargin: "100px" }).observe(s1El);
const clock = new THREE.Clock();
let running = false;
function loop() {
  if (running) return;
  running = true;
  const step = () => {
    if (!visible) { running = false; return; }
    resize();
    const tgt = window.S1P || 0;
    const fast = new URLSearchParams(location.search).has("p");
    sp = sp < 0 || fast ? tgt : sp + (tgt - sp) * 0.1;
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    update(sp);
    place(sp, clock.getElapsedTime());
    renderer.render(scene, camera);
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
addEventListener("resize", () => { vw = 0; });
loop();
