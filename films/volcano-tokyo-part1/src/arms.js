// First-person arms (always visible from camera)
import * as THREE from '/node_modules/three/build/three.module.js';
import { CONFIG, RNG } from './config.js';

function createToonMaterial(color) {
  return new THREE.MeshToonMaterial({ color });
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

function createArm(side) {
  // side: 'left' or 'right'
  const group = new THREE.Group();
  const sign = side === 'left' ? -1 : 1;

  // Upper arm
  const upperGeo = new THREE.CapsuleGeometry(0.08, 0.3, 8, 8);
  const skinMat = createToonMaterial(CONFIG.colors.skin);
  const upper = new THREE.Mesh(upperGeo, skinMat);
  upper.position.set(sign * 0.2, -0.3, -0.3);
  group.add(upper);
  createOutlineMesh(upper, 0.015);

  // Sleeve (red)
  const sleeveGeo = new THREE.CapsuleGeometry(0.09, 0.2, 8, 8);
  const sleeveMat = createToonMaterial(CONFIG.colors.redShirt);
  const sleeve = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeve.position.set(sign * 0.2, -0.5, -0.3);
  group.add(sleeve);
  createOutlineMesh(sleeve, 0.015);

  // Forearm
  const foreGeo = new THREE.CapsuleGeometry(0.07, 0.25, 8, 8);
  const fore = new THREE.Mesh(foreGeo, skinMat);
  fore.position.set(sign * 0.2, -0.7, -0.3);
  group.add(fore);
  createOutlineMesh(fore, 0.015);

  // Hand (mitten)
  const handGeo = new THREE.SphereGeometry(0.1, 8, 8);
  handGeo.scale(1.2, 1, 0.7);
  const hand = new THREE.Mesh(handGeo, skinMat);
  hand.position.set(sign * 0.2, -0.9, -0.3);
  hand.scale.set(1, 1, 0.6);
  group.add(hand);
  createOutlineMesh(hand, 0.015);

  // Thumb
  const thumbGeo = new THREE.SphereGeometry(0.04, 6, 6);
  const thumb = new THREE.Mesh(thumbGeo, skinMat);
  thumb.position.set(sign * 0.3, -0.9, -0.4);
  group.add(thumb);
  createOutlineMesh(thumb, 0.01);

  group.userData = { upper, sleeve, fore, hand, thumb, side };

  return group;
}

function createArms() {
  const group = new THREE.Group();

  const leftArm = createArm('left');
  const rightArm = createArm('right');

  group.add(leftArm);
  group.add(rightArm);

  // Position arms at bottom corners of view
  group.position.set(0, -0.2, -0.5);

  return {
    group,
    update: (t) => {
      // Arm animation based on action
      const isRunning = t < 12;
      const isClimbing = t >= 12 && t < 19;
      const isSwimming = t >= 15 && t < 19;
      const isReaching = t >= 34 && t < 40;

      if (isRunning) {
        // Running arm swing
        leftArm.rotation.x = Math.sin(t * 8) * 0.8;
        rightArm.rotation.x = -Math.sin(t * 8) * 0.8;
        leftArm.rotation.z = 0.2;
        rightArm.rotation.z = -0.2;
      } else if (isClimbing) {
        // Climbing ladder
        leftArm.rotation.x = -0.5 + Math.sin(t * 4) * 0.3;
        rightArm.rotation.x = -0.5 - Math.sin(t * 4) * 0.3;
        leftArm.rotation.y = 0.3;
        rightArm.rotation.y = -0.3;
      } else if (isSwimming) {
        // Swimming strokes
        leftArm.rotation.x = Math.sin(t * 3) * 1.2;
        rightArm.rotation.x = -Math.sin(t * 3) * 1.2;
      } else if (isReaching) {
        // Reaching for rope
        leftArm.rotation.x = -0.8;
        rightArm.rotation.x = -1.2;
        leftArm.rotation.z = 0.3;
        rightArm.rotation.z = -0.3;
      } else {
        // Idle
        leftArm.rotation.x = -0.2;
        rightArm.rotation.x = -0.2;
      }

      // Subtle hand tremble when panicked
      if (t > 5.5 && t < 22) {
        leftArm.rotation.z += (Math.random() - 0.5) * 0.02;
        rightArm.rotation.z += (Math.random() - 0.5) * 0.02;
      }
    },
  };
}

export { createArms };
