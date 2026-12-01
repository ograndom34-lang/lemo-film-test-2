// Volcano and ash effects
import * as THREE from '/node_modules/three/build/three.module.js';
import { CONFIG, RNG } from './config.js';

function createToonMaterial(color) {
  return new THREE.MeshToonMaterial({ color });
}

function createVolcano() {
  const group = new THREE.Group();

  // Volcano cone (distant, Mount Fuji style)
  const volcanoGeo = new THREE.ConeGeometry(80, 150, 32);
  const volcanoMat = createToonMaterial(0x2d2d2d);
  const volcano = new THREE.Mesh(volcanoGeo, volcanoMat);
  volcano.position.set(0, 75, -300);
  volcano.castShadow = true;
  group.add(volcano);

  // Snow cap
  const snowGeo = new THREE.ConeGeometry(60, 30, 32);
  const snowMat = createToonMaterial(0xffffff);
  const snow = new THREE.Mesh(snowGeo, snowMat);
  snow.position.set(0, 135, -300);
  group.add(snow);

  // Ash plume (rising)
  const plumeGeo = new THREE.ConeGeometry(20, 200, 16);
  const plumeMat = new THREE.MeshToonMaterial({
    color: 0x3d3d3d,
    
    transparent: true,
    opacity: 0.6,
  });
  const plume = new THREE.Mesh(plumeGeo, plumeMat);
  plume.position.set(0, 180, -300);
  group.add(plume);
  group.plume = plume;

  // Ash particles
  const ashCount = 500;
  const ashGeo = new THREE.BufferGeometry();
  const ashPositions = new Float32Array(ashCount * 3);
  const ashSizes = new Float32Array(ashCount);
  const ashSpeeds = new Float32Array(ashCount);
  const ashDrifts = new Float32Array(ashCount);

  for (let i = 0; i < ashCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * 100;
    ashPositions[i * 3] = Math.cos(angle) * radius;
    ashPositions[i * 3 + 1] = Math.random() * 200 + 50;
    ashPositions[i * 3 + 2] = Math.sin(angle) * radius;
    ashSizes[i] = Math.random() * 0.3 + 0.1;
    ashSpeeds[i] = Math.random() * 0.5 + 0.2;
    ashDrifts[i] = (Math.random() - 0.5) * 0.5;
  }

  ashGeo.setAttribute('position', new THREE.BufferAttribute(ashPositions, 3));
  ashGeo.setAttribute('size', new THREE.BufferAttribute(ashSizes, 1));
  ashGeo.setAttribute('speed', new THREE.BufferAttribute(ashSpeeds, 1));
  ashGeo.setAttribute('drift', new THREE.BufferAttribute(ashDrifts, 1));

  const ashMat = new THREE.PointsMaterial({
    color: 0x3d3d3d,
    size: 0.3,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
  });
  const ash = new THREE.Points(ashGeo, ashMat);
  group.add(ash);
  group.ash = ash;

  // Pyroclastic flow (ground-hugging)
  const flowGeo = new THREE.CylinderGeometry(50, 100, 10, 32, 1, true);
  const flowMat = new THREE.MeshToonMaterial({
    color: 0x1a1a1a,
    
    transparent: true,
    opacity: 0.8,
  });
  const flow = new THREE.Mesh(flowGeo, flowMat);
  flow.position.set(0, 5, -200);
  flow.visible = false;
  group.add(flow);
  group.flow = flow;

  return {
    group,
    update: (t) => {
      // Plume rising animation
      if (plume) {
        plume.rotation.y += 0.002;
        plume.scale.y = 1 + Math.sin(t * 0.5) * 0.2;
        plume.material.opacity = 0.4 + Math.sin(t * 1.5) * 0.2;
      }

      // Ash falling
      const positions = ash.geometry.attributes.position;
      const speeds = ash.geometry.attributes.speed;
      const drifts = ash.geometry.attributes.drift;
      for (let i = 0; i < ashCount; i++) {
        const idx = i * 3;
        positions.setY(idx, positions.getY(idx) - speeds[i] * 0.016);
        positions.setX(idx, positions.getX(idx) + drifts[i] * 0.016);
        if (positions.getY(idx) < 0) {
          positions.setY(idx, 200 + Math.random() * 50);
          positions.setX(idx, (Math.random() - 0.5) * 150);
          positions.setZ(idx, (Math.random() - 0.5) * 150);
        }
      }
      positions.needsUpdate = true;

      // Pyroclastic flow (triggers at t=8)
      if (t >= 8 && t < 22) {
        flow.visible = true;
        flow.scale.x = flow.scale.z = Math.min(1, (t - 8) / 5);
        flow.material.opacity = 0.8 * (1 - (t - 8) / 14);
        flow.position.z = -200 + (t - 8) * 15;
      } else {
        flow.visible = false;
      }
    },
  };
}

export { createVolcano };
