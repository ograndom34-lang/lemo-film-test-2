// Rescue helicopter
import * as THREE from '/node_modules/three/build/three.module.js';
import { CONFIG, RNG } from './config.js';

function createToonMaterial(color) {
  return new THREE.MeshToonMaterial({ color });
}

function createRotorBlur() {
  const group = new THREE.Group();
  const discGeo = new THREE.CircleGeometry(8, 32);
  const discMat = new THREE.MeshBasicMaterial({
    color: 0x6d6f73,
    transparent: true,
    opacity: 0.3,
    side: THREE.DoubleSide,
  });
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.rotation.x = -Math.PI / 2;
  group.add(disc);

  // Rotor blades (visible as blur)
  const bladeGeo = new THREE.PlaneGeometry(12, 0.5);
  const bladeMat = new THREE.MeshBasicMaterial({
    color: 0x6d6f73,
    transparent: true,
    opacity: 0.4,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(bladeGeo, bladeMat);
    blade.rotation.x = -Math.PI / 2;
    blade.rotation.z = (i / 4) * Math.PI / 2;
    group.add(blade);
  }
  return group;
}

function createHelicopter() {
  const group = new THREE.Group();

  // Body
  const bodyGeo = new THREE.CapsuleGeometry(1.5, 6, 8, 16);
  const bodyMat = createToonMaterial(0xffffff);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.rotation.z = Math.PI / 2;
  body.position.y = 2;
  group.add(body);
  createOutlineMesh(body, 0.02);

  // Tail
  const tailGeo = new THREE.CapsuleGeometry(0.5, 4, 8, 8);
  const tailMat = createToonMaterial(0xffffff);
  const tail = new THREE.Mesh(tailGeo, tailMat);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-5, 2, 0);
  group.add(tail);
  createOutlineMesh(tail, 0.015);

  // Tail rotor
  const tailRotor = createRotorBlur();
  tailRotor.scale.set(0.3, 0.3, 0.3);
  tailRotor.position.set(-7, 2, 0);
  tailRotor.rotation.z = Math.PI / 2;
  group.add(tailRotor);
  group.tailRotor = tailRotor;

  // Main rotor
  const mainRotor = createRotorBlur();
  mainRotor.position.set(0, 6, 0);
  group.add(mainRotor);
  group.mainRotor = mainRotor;

  // Skids
  const skidGeo = new THREE.CylinderGeometry(0.1, 0.1, 8, 8);
  const skidMat = createToonMaterial(0x6d6f73);
  for (let i = 0; i < 2; i++) {
    const skid = new THREE.Mesh(skidGeo, skidMat);
    skid.rotation.x = Math.PI / 2;
    skid.position.set(0, 0.5, i === 0 ? -2 : 2);
    group.add(skid);
    createOutlineMesh(skid, 0.01);
  }

  // Rope ladder
  const ladderGroup = new THREE.Group();
  const ropeGeo = new THREE.CylinderGeometry(0.05, 0.05, 50, 8);
  const ropeMat = createToonMaterial(0x3d2a1a);
  const rope = new THREE.Mesh(ropeGeo, ropeMat);
  rope.rotation.x = Math.PI / 2;
  rope.position.y = 25;
  ladderGroup.add(rope);

  const rungGeo = new THREE.CylinderGeometry(0.08, 0.08, 1, 8);
  const rungMat = createToonMaterial(0x3d2a1a);
  for (let i = 0; i < 25; i++) {
    const rung = new THREE.Mesh(rungGeo, rungMat);
    rung.rotation.x = Math.PI / 2;
    rung.position.y = -i * 2;
    ladderGroup.add(rung);
    createOutlineMesh(rung, 0.01);
  }
  ladderGroup.position.y = 25;
  group.add(ladderGroup);
  group.ladder = ladderGroup;

  // Downwash particles
  const downwashGeo = new THREE.BufferGeometry();
  const downwashCount = 200;
  const downwashPositions = new Float32Array(downwashCount * 3);
  const downwashSpeeds = new Float32Array(downwashCount);

  for (let i = 0; i < downwashCount; i++) {
    downwashPositions[i * 3] = (Math.random() - 0.5) * 20;
    downwashPositions[i * 3 + 1] = Math.random() * 50;
    downwashPositions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    downwashSpeeds[i] = Math.random() * 10 + 5;
  }

  downwashGeo.setAttribute('position', new THREE.BufferAttribute(downwashPositions, 3));
  downwashGeo.setAttribute('speed', new THREE.BufferAttribute(downwashSpeeds, 1));

  const downwashMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.5,
    transparent: true,
    opacity: 0.3,
    sizeAttenuation: true,
  });
  const downwash = new THREE.Points(downwashGeo, downwashMat);
  ladderGroup.add(downwash);
  group.downwash = downwash;

  // Spotlight
  const spotLight = new THREE.SpotLight(0xffffff, 50000);
  spotLight.position.set(0, 5, 0);
  spotLight.target.position.set(0, 0, 0);
  spotLight.angle = Math.PI / 6;
  spotLight.penumbra = 0.3;
  spotLight.decay = 2;
  spotLight.castShadow = true;
  spotLight.shadow.mapSize.set(1024, 1024);
  group.add(spotLight);
  group.add(spotLight.target);
  group.spotLight = spotLight;

  // Navigation lights
  const redLight = new THREE.PointLight(0xff3333, 100, 100);
  redLight.position.set(-3, 1, 0);
  group.add(redLight);

  const greenLight = new THREE.PointLight(0x33ff33, 100, 100);
  greenLight.position.set(3, 1, 0);
  group.add(greenLight);

  const whiteLight = new THREE.PointLight(0xffffff, 100, 100);
  whiteLight.position.set(0, 5, 0);
  group.add(whiteLight);

  group.visible = false;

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

  return {
    group,
    update: (t) => {
      if (!group.visible) return;

      // Rotor spin
      if (group.mainRotor) {
        group.mainRotor.rotation.y += 0.5;
      }
      if (group.tailRotor) {
        group.tailRotor.rotation.y += 0.8;
      }

      // Ladder sway
      if (group.ladder) {
        group.ladder.rotation.x = Math.sin(t * 2) * 0.05;
        group.ladder.rotation.z = Math.cos(t * 1.5) * 0.05;
      }

      // Downwash
      if (group.downwash) {
        const positions = group.downwash.geometry.attributes.position;
        const speeds = group.downwash.geometry.attributes.speed;
        for (let i = 0; i < downwashCount; i++) {
          const idx = i * 3;
          positions.setY(idx, positions.getY(idx) - speeds[i] * 0.016);
          if (positions.getY(idx) < 0) {
            positions.setY(idx, 50);
            positions.setX(idx, (Math.random() - 0.5) * 20);
            positions.setZ(idx, (Math.random() - 0.5) * 20);
          }
        }
        positions.needsUpdate = true;
      }

      // Spotlight follows player
      if (group.spotLight) {
        group.spotLight.target.position.set(0, 0, 0);
      }

      // Lights blink
      if (Math.floor(t * 2) % 2 === 0) {
        // blink
      }
    },
  };
}

export { createHelicopter };
