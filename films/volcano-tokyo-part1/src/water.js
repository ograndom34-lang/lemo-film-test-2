// Water and flooding effects
import * as THREE from '/node_modules/three/build/three.module.js';
import { CONFIG, RNG } from './config.js';

function createToonMaterial(color) {
  return new THREE.MeshToonMaterial({ color });
}

function createWaterSurface() {
  const group = new THREE.Group();

  // Main water plane
  const waterGeo = new THREE.PlaneGeometry(500, 500, 100, 100);
  const waterMat = new THREE.MeshToonMaterial({
    color: CONFIG.colors.ocean,
    
    transparent: true,
    opacity: 0.85,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0;
  group.add(water);
  group.waterMesh = water;

  // Foam band (moving along wave front)
  const foamGeo = new THREE.PlaneGeometry(500, 8, 1, 1);
  const foamMat = new THREE.MeshToonMaterial({
    color: CONFIG.colors.foam,
    
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const foam = new THREE.Mesh(foamGeo, foamMat);
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 0.05;
  group.add(foam);
  group.foamMesh = foam;

  // Speed streaks (particles for impact)
  const streakCount = 200;
  const streakGeo = new THREE.BufferGeometry();
  const streakPositions = new Float32Array(streakCount * 3);
  const streakSizes = new Float32Array(streakCount);
  const streakSpeeds = new Float32Array(streakCount);

  for (let i = 0; i < streakCount; i++) {
    streakPositions[i * 3] = (Math.random() - 0.5) * 500;
    streakPositions[i * 3 + 1] = 0.1;
    streakPositions[i * 3 + 2] = (Math.random() - 0.5) * 500;
    streakSizes[i] = Math.random() * 0.5 + 0.2;
    streakSpeeds[i] = Math.random() * 20 + 10;
  }

  streakGeo.setAttribute('position', new THREE.BufferAttribute(streakPositions, 3));
  streakGeo.setAttribute('size', new THREE.BufferAttribute(streakSizes, 1));
  streakGeo.setAttribute('speed', new THREE.BufferAttribute(streakSpeeds, 1));

  const streakMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 1,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
  });
  const streaks = new THREE.Points(streakGeo, streakMat);
  group.add(streaks);
  group.streaks = streaks;

  // Rising bubbles (underwater)
  const bubbleCount = 100;
  const bubbleGeo = new THREE.BufferGeometry();
  const bubblePositions = new Float32Array(bubbleCount * 3);
  const bubbleSizes = new Float32Array(bubbleCount);
  const bubbleSpeeds = new Float32Array(bubbleCount);

  for (let i = 0; i < bubbleCount; i++) {
    bubblePositions[i * 3] = (Math.random() - 0.5) * 50;
    bubblePositions[i * 3 + 1] = Math.random() * 10;
    bubblePositions[i * 3 + 2] = (Math.random() - 0.5) * 50;
    bubbleSizes[i] = Math.random() * 0.2 + 0.05;
    bubbleSpeeds[i] = Math.random() * 0.5 + 0.2;
  }

  bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePositions, 3));
  bubbleGeo.setAttribute('size', new THREE.BufferAttribute(bubbleSizes, 1));
  bubbleGeo.setAttribute('speed', new THREE.BufferAttribute(bubbleSpeeds, 1));

  const bubbleMat = new THREE.PointsMaterial({
    color: 0xd8f3ee,
    size: 0.1,
    transparent: true,
    opacity: 0.6,
    sizeAttenuation: true,
  });
  const bubbles = new THREE.Points(bubbleGeo, bubbleMat);
  bubbles.visible = false;
  group.add(bubbles);
  group.bubbles = bubbles;

  // Floating debris
  const debrisGeo = new THREE.BoxGeometry(2, 1, 3);
  const debrisMat = createToonMaterial(0x4a4a4a);
  const debris = [];
  for (let i = 0; i < 30; i++) {
    const d = new THREE.Mesh(debrisGeo, debrisMat);
    d.position.set(
      (Math.random() - 0.5) * 100,
      Math.random() * 2,
      (Math.random() - 0.5) * 100
    );
    d.rotation.set(Math.random(), Math.random(), Math.random());
    d.visible = false;
    group.add(d);
    debris.push(d);
  }
  group.debris = debris;

  return {
    group,
    waterMesh: group.waterMesh,
    foamMesh: group.foamMesh,
    streaks: group.streaks,
    bubbles: group.bubbles,
    debris: group.debris,
    update: (t) => {
      // Water surface wave animation
      const positions = water.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        const z = positions.getZ(i);
        const wave1 = Math.sin(x * 0.05 + t * 2) * 0.15;
        const wave2 = Math.sin(z * 0.04 + t * 1.5) * 0.1;
        const wave3 = Math.sin((x + z) * 0.03 + t) * 0.05;
        positions.setY(i, wave1 + wave2 + wave3);
      }
      positions.needsUpdate = true;
      water.geometry.computeVertexNormals();

      // Foam band moves with wave
      const foamPos = foam.position;
      foamPos.x = Math.sin(t * 0.5) * 5;

      // Speed streaks
      const streakPos = streaks.geometry.attributes.position;
      const streakSpeed = streaks.geometry.attributes.speed;
      for (let i = 0; i < streakCount; i++) {
        const idx = i * 3;
        const speed = streakSpeed[i];
        streakPos.setX(idx, streakPos.getX(idx) - speed * 0.016);
        if (streakPos.getX(idx) < -250) {
          streakPos.setX(idx, 250);
          streakPos.setZ(idx, (Math.random() - 0.5) * 500);
        }
      }
      streakPos.needsUpdate = true;

      // Bubbles (underwater)
      if (bubbles.visible) {
        const bubblePos = bubbles.geometry.attributes.position;
        const bubbleSpeed = bubbles.geometry.attributes.speed;
        for (let i = 0; i < bubbleCount; i++) {
          const idx = i * 3;
          bubblePos.setY(idx, bubblePos.getY(idx) + bubbleSpeed[i] * 0.016);
          if (bubblePos.getY(idx) > 10) {
            bubblePos.setY(idx, 0);
            bubblePos.setX(idx, (Math.random() - 0.5) * 50);
            bubblePos.setZ(idx, (Math.random() - 0.5) * 50);
          }
        }
        bubblePos.needsUpdate = true;
      }

      // Debris
      debris.forEach((d, i) => {
        if (d.visible) {
          d.position.y = Math.sin(t + i) * 0.1 + 0.5;
          d.rotation.x += 0.01;
          d.rotation.z += 0.008;
        }
      });

      // Show/hide based on timeline
      const isUnderwater = t >= 15 && t < 19;
      const isFlooded = t >= 19 && t < 34;

      water.visible = isUnderwater || isFlooded;
      foam.visible = isUnderwater || isFlooded;
      streaks.visible = t >= 12 && t < 22;
      bubbles.visible = isUnderwater;
      debris.forEach(d => { d.visible = isFlooded; });
    },
  };
}

export function createWater() {
  return createWaterSurface();
}