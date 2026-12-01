// City generation for Asahi Ridge, Tokyo
import * as THREE from '/node_modules/three/build/three.module.js';
import { CONFIG, RNG } from './config.js';

function createToonMaterial(color, gradientMap) {
  const material = new THREE.MeshToonMaterial({
    color,
    gradientMap,
    
  });
  return material;
}

function createOutlineMesh(mesh, thickness = 0.02, color = 0x1a1a1a) {
  const outline = mesh.clone();
  outline.material = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide,
    depthWrite: false,
  });
  outline.scale.multiplyScalar(1 + thickness);
  mesh.add(outline);
  return outline;
}

function createGradientMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 256, 0);
  gradient.addColorStop(0, '#1a1a1a');   // shadow
  gradient.addColorStop(0.4, '#4a4a4a'); // mid
  gradient.addColorStop(0.6, '#ffffff'); // highlight
  gradient.addColorStop(1, '#ffffff');   // rim
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 1);
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
}

const gradientMap = createGradientMap();

function createBuilding(x, z, width, depth, height, palette) {
  const group = new THREE.Group();

  // Building body
  const geo = new THREE.BoxGeometry(width, height, depth);
  const mat = createToonMaterial(palette.ground, gradientMap);
  const building = new THREE.Mesh(geo, mat);
  building.position.set(x + width / 2, height / 2, z + depth / 2);
  building.castShadow = true;
  building.receiveShadow = true;
  createOutlineMesh(building, 0.015);
  group.add(building);

  // Windows (grid)
  const windowGeo = new THREE.PlaneGeometry(1, 1.5);
  const windowMat = new THREE.MeshBasicMaterial({
    color: RNG.next() < 0.7 ? 0xffd98a : 0x9fe8ff,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });

  const cols = Math.max(2, Math.floor(width / 4));
  const rows = Math.max(3, Math.floor(height / 5));

  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      if (RNG.next() < 0.38) continue; // some windows dark
      const win = new THREE.Mesh(windowGeo, windowMat);
      const wx = x + (col + 0.5) * (width / cols);
      const wy = 3 + row * 5;
      const wz = z + (RNG.next() < 0.5 ? -0.01 : depth + 0.01);
      win.position.set(wx, wy, wz);
      win.rotation.y = RNG.next() < 0.5 ? 0 : Math.PI;
      group.add(win);

      // Emissive for lit windows
      if (RNG.next() < 0.7) {
        const glow = new THREE.Mesh(
          new THREE.PlaneGeometry(1.2, 1.7),
          new THREE.MeshBasicMaterial({
            color: RNG.next() < 0.7 ? 0xffd98a : 0x9fe8ff,
            transparent: true,
            opacity: 0.3,
            depthWrite: false,
          })
        );
        glow.position.set(wx, wy, wz + (RNG.next() < 0.5 ? 0.02 : -0.02));
        glow.rotation.y = win.rotation.y;
        group.add(glow);
      }
    }
  }

  // Shopfront (ground floor)
  if (RNG.next() < 0.5) {
    const signGeo = new THREE.PlaneGeometry(width * 0.8, 2);
    const signs = ['MAGMA GRILL', 'ASH & EMBER', 'LAVA LAMP CAFÉ', 'FUJI VIEW HOTEL'];
    const signText = RNG.choice(signs);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#120b1e';
    ctx.fillRect(0, 0, 512, 128);
    ctx.font = 'bold 64px "VT323", monospace';
    ctx.fillStyle = RNG.choice(['#ff3fa4', '#35e7ff', '#ffd23f', '#ff5a3c', '#b36bff']);
    ctx.textAlign = 'center';
    ctx.fillText(signText, 256, 90);
    const signTex = new THREE.CanvasTexture(canvas);
    signTex.magFilter = THREE.NearestFilter;
    const signMat = new THREE.MeshBasicMaterial({ map: signTex, transparent: true, side: THREE.DoubleSide });
    const sign = new THREE.Mesh(signGeo, signMat);
    sign.position.set(x + width / 2, height * 0.15 + 1, z + depth / 2 + 0.1);
    group.add(sign);
  }

  return group;
}

function createPalmTree(x, z) {
  const group = new THREE.Group();
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, 0, z),
    new THREE.Vector3(x + 0.3, 3, z + 0.2),
    new THREE.Vector3(x - 0.2, 6, z - 0.1),
    new THREE.Vector3(x, 8, z),
  ]);
  const trunkGeo = new THREE.TubeGeometry(trunkCurve, 20, 0.15, 4, false);
  const trunkMat = createToonMaterial(0x8b6a4a, gradientMap);
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  group.add(trunk);
  createOutlineMesh(trunk, 0.01);

  // Fronds
  const frondGeo = new THREE.PlaneGeometry(2.5, 1);
  const frondMat = createToonMaterial(0x2d5a2d, gradientMap);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const frond = new THREE.Mesh(frondGeo, frondMat);
    frond.position.set(x + Math.cos(angle) * 1.5, 7.5, z + Math.sin(angle) * 1.5);
    frond.rotation.y = angle;
    frond.rotation.x = -0.3;
    group.add(frond);
    createOutlineMesh(frond, 0.01);
  }

  return group;
}

function createStreetLamp(x, z) {
  const group = new THREE.Group();
  const poleGeo = new THREE.CylinderGeometry(0.08, 0.08, 6, 8);
  const poleMat = createToonMaterial(0x6d6f73, gradientMap);
  const pole = new THREE.Mesh(poleGeo, poleMat);
  pole.position.set(x, 3, z);
  group.add(pole);
  createOutlineMesh(pole, 0.01);

  // Light
  const lightGeo = new THREE.SphereGeometry(0.3, 8, 8);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffd98a });
  const light = new THREE.Mesh(lightGeo, lightMat);
  light.position.set(x, 6, z);
  group.add(light);

  return group;
}

export function createCity() {
  const group = new THREE.Group();
  const palette = { ground: 0x4a4a4a };

  // Ground plane
  const groundGeo = new THREE.PlaneGeometry(500, 500);
  const groundMat = createToonMaterial(0x4a4a4a, gradientMap);
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Sidewalk
  const walkGeo = new THREE.PlaneGeometry(500, 8);
  const walkMat = createToonMaterial(0x3a3a3a, gradientMap);
  const walk = new THREE.Mesh(walkGeo, walkMat);
  walk.rotation.x = -Math.PI / 2;
  walk.position.y = 0.01;
  group.add(walk);

  // Buildings along streets (grid)
  const blockSize = 40;
  for (let gx = -4; gx <= 4; gx++) {
    for (let gz = -4; gz <= 4; gz++) {
      if (gx === 0 && gz === 0) continue; // player start area
      const bx = gx * blockSize + RNG.nextInt(-5, 5);
      const bz = gz * blockSize + RNG.nextInt(-5, 5);
      const w = RNG.nextInt(12, 20);
      const d = RNG.nextInt(12, 20);
      const h = RNG.nextInt(15, 50);
      const building = createBuilding(bx, bz, w, d, h, palette);
      group.add(building);
    }
  }

  // Palm trees scattered
  for (let i = 0; i < 30; i++) {
    const px = RNG.nextInt(-200, 200);
    const pz = RNG.nextInt(-200, 200);
    if (Math.abs(px) < 20 && Math.abs(pz) < 20) continue;
    group.add(createPalmTree(px, pz));
  }

  // Street lamps
  for (let i = 0; i < 40; i++) {
    const lx = RNG.nextInt(-200, 200);
    const lz = RNG.nextInt(-200, 200);
    group.add(createStreetLamp(lx, lz));
  }

  // Rina's Lab (prefab hut)
  const labGeo = new THREE.BoxGeometry(8, 4, 6);
  const labMat = createToonMaterial(0x5a6b3a, gradientMap);
  const lab = new THREE.Mesh(labGeo, labMat);
  lab.position.set(-50, 2, -50);
  lab.rotation.y = 0.3;
  group.add(lab);
  createOutlineMesh(lab, 0.02);

  // Lab sign
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 256;
  signCanvas.height = 64;
  const sctx = signCanvas.getContext('2d');
  sctx.fillStyle = '#1a1a1a';
  sctx.fillRect(0, 0, 256, 64);
  sctx.font = 'bold 32px "VT323", monospace';
  sctx.fillStyle = '#f2c230';
  sctx.textAlign = 'center';
  sctx.fillText('VOLCANO MONITORING', 128, 42);
  const labSignTex = new THREE.CanvasTexture(signCanvas);
  labSignTex.magFilter = THREE.NearestFilter;
  const labSignGeo = new THREE.PlaneGeometry(6, 1.5);
  const labSignMat = new THREE.MeshBasicMaterial({ map: labSignTex, transparent: true, side: THREE.DoubleSide });
  const labSign = new THREE.Mesh(labSignGeo, labSignMat);
  labSign.position.set(-50, 5, -47);
  labSign.rotation.y = 0.3;
  group.add(labSign);

  return { group, update: (t) => {} };
}