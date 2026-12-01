// Character creation for Jay, Rina, and POV arms
import * as THREE from '/node_modules/three/build/three.module.js';
import { CONFIG, RNG } from './config.js';

function createToonMaterial(color) {
  return new THREE.MeshToonMaterial({
    color,
    
  });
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

function createChibiCharacter(options = {}) {
  const {
    skinColor = CONFIG.colors.skin,
    hairColor = 0x4a3020,
    shirtColor = CONFIG.colors.redShirt,
    shortsColor = CONFIG.colors.navyShorts,
    height = 1.5,
    name = 'character',
  } = options;

  const group = new THREE.Group();
  const scale = height / 1.5;

  // Head (35% of height) - chibi proportions
  const headScale = height * 0.35;
  const headGeo = new THREE.SphereGeometry(headScale, 16, 16);
  headGeo.scale(1, 1.1, 1); // slightly tall
  const headMat = createToonMaterial(skinColor);
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = height - headScale * 0.5;
  head.castShadow = true;
  createOutlineMesh(head, 0.02);
  group.add(head);

  // Hair
  const hairGeo = new THREE.SphereGeometry(headScale * 1.05, 16, 16);
  hairGeo.scale(1, 1.15, 1.1);
  const hairMat = createToonMaterial(hairColor);
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.position.y = height - headScale * 0.3;
  hair.scale.set(1, 1.1, 1);
  group.add(hair);
  createOutlineMesh(hair, 0.02);

  // Eyes (large, white with small pupils)
  const eyeGeo = new THREE.SphereGeometry(headScale * 0.18, 8, 8);
  const eyeWhiteMat = createToonMaterial(0xffffff);
  const pupilMat = createToonMaterial(0x1a1a1a);
  const highlightMat = createToonMaterial(0xffffff);

  const eyeOffsetX = headScale * 0.22;
  const eyeY = height - headScale * 0.25;
  const eyeZ = headScale * 0.85;

  // Left eye
  const leftEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  leftEye.position.set(-eyeOffsetX, eyeY, eyeZ);
  leftEye.scale.set(1, 1.2, 1);
  group.add(leftEye);
  createOutlineMesh(leftEye, 0.015);

  const leftPupil = new THREE.Mesh(
    new THREE.SphereGeometry(headScale * 0.07, 8, 8),
    pupilMat
  );
  leftPupil.position.set(-eyeOffsetX * 1.1, eyeY, eyeZ + headScale * 0.2);
  group.add(leftPupil);

  const leftHighlight = new THREE.Mesh(
    new THREE.SphereGeometry(headScale * 0.03, 6, 6),
    highlightMat
  );
  leftHighlight.position.set(-eyeOffsetX * 0.9, eyeY + headScale * 0.05, eyeZ + headScale * 0.25);
  group.add(leftHighlight);

  // Right eye
  const rightEye = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  rightEye.position.set(eyeOffsetX, eyeY, eyeZ);
  rightEye.scale.set(1, 1.2, 1);
  group.add(rightEye);
  createOutlineMesh(rightEye, 0.015);

  const rightPupil = new THREE.Mesh(
    new THREE.SphereGeometry(headScale * 0.07, 8, 8),
    pupilMat
  );
  rightPupil.position.set(eyeOffsetX * 1.1, eyeY, eyeZ + headScale * 0.2);
  group.add(rightPupil);

  const rightHighlight = new THREE.Mesh(
    new THREE.SphereGeometry(headScale * 0.03, 6, 6),
    highlightMat
  );
  rightHighlight.position.set(eyeOffsetX * 0.9, eyeY + headScale * 0.05, eyeZ + headScale * 0.25);
  group.add(rightHighlight);

  // Eyebrows (thick, expressive)
  const browGeo = new THREE.BoxGeometry(headScale * 0.35, headScale * 0.05, headScale * 0.05);
  const browMat = createToonMaterial(0x2d1a10);
  const leftBrow = new THREE.Mesh(browGeo, browMat);
  leftBrow.position.set(-eyeOffsetX, height - headScale * 0.05, eyeZ + headScale * 0.1);
  leftBrow.rotation.z = -0.2;
  group.add(leftBrow);
  createOutlineMesh(leftBrow, 0.01);

  const rightBrow = new THREE.Mesh(browGeo, browMat);
  rightBrow.position.set(eyeOffsetX, height - headScale * 0.05, eyeZ + headScale * 0.1);
  rightBrow.rotation.z = 0.2;
  group.add(rightBrow);
  createOutlineMesh(rightBrow, 0.01);

  // Mouth (simple shape, will be animated)
  const mouthGeo = new THREE.BoxGeometry(headScale * 0.25, headScale * 0.08, headScale * 0.05);
  const mouthMat = createToonMaterial(0x2d1a10);
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  mouth.position.set(0, height - headScale * 0.55, eyeZ + headScale * 0.1);
  group.add(mouth);
  createOutlineMesh(mouth, 0.01);

  // Body (torso)
  const torsoHeight = height * 0.35;
  const torsoGeo = new THREE.CylinderGeometry(headScale * 0.5, headScale * 0.45, torsoHeight, 12);
  const torsoMat = createToonMaterial(shirtColor);
  const torso = new THREE.Mesh(torsoGeo, torsoMat);
  torso.position.y = height * 0.65;
  torso.castShadow = true;
  group.add(torso);
  createOutlineMesh(torso, 0.02);

  // Shorts
  const shortsHeight = height * 0.18;
  const shortsGeo = new THREE.CylinderGeometry(headScale * 0.48, headScale * 0.45, shortsHeight, 12);
  const shortsMat = createToonMaterial(shortsColor);
  const shorts = new THREE.Mesh(shortsGeo, shortsMat);
  shorts.position.y = height * 0.38;
  group.add(shorts);
  createOutlineMesh(shorts, 0.02);

  // Arms (noodle limbs)
  const armLength = height * 0.4;
  const armGeo = new THREE.CylinderGeometry(headScale * 0.12, headScale * 0.1, armLength, 8);
  const armMat = createToonMaterial(skinColor);

  const leftArm = new THREE.Mesh(armGeo, armMat);
  leftArm.position.set(-headScale * 0.6, height * 0.7, 0);
  leftArm.rotation.z = 0.3;
  group.add(leftArm);
  createOutlineMesh(leftArm, 0.015);

  const rightArm = new THREE.Mesh(armGeo, armMat);
  rightArm.position.set(headScale * 0.6, height * 0.7, 0);
  rightArm.rotation.z = -0.3;
  group.add(rightArm);
  createOutlineMesh(rightArm, 0.015);

  // Hands (mitten style)
  const handGeo = new THREE.SphereGeometry(headScale * 0.15, 8, 8);
  handGeo.scale(1.2, 1, 0.8);
  const handMat = createToonMaterial(skinColor);

  const leftHand = new THREE.Mesh(handGeo, handMat);
  leftHand.position.set(-headScale * 0.6, height * 0.4, 0);
  leftHand.scale.set(1, 1, 0.6);
  group.add(leftHand);
  createOutlineMesh(leftHand, 0.015);

  const rightHand = new THREE.Mesh(handGeo, handMat);
  rightHand.position.set(headScale * 0.6, height * 0.4, 0);
  rightHand.scale.set(1, 1, 0.6);
  group.add(rightHand);
  createOutlineMesh(rightHand, 0.015);

  // Legs
  const legLength = height * 0.3;
  const legGeo = new THREE.CylinderGeometry(headScale * 0.14, headScale * 0.12, legLength, 8);
  const legMat = createToonMaterial(skinColor);

  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-headScale * 0.2, height * 0.15, 0);
  group.add(leftLeg);
  createOutlineMesh(leftLeg, 0.015);

  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(headScale * 0.2, height * 0.15, 0);
  group.add(rightLeg);
  createOutlineMesh(rightLeg, 0.015);

  // Feet
  const footGeo = new THREE.BoxGeometry(headScale * 0.25, headScale * 0.08, headScale * 0.4);
  const footMat = createToonMaterial(0x2a2a2a);
  const leftFoot = new THREE.Mesh(footGeo, footMat);
  leftFoot.position.set(-headScale * 0.2, 0.04, 0);
  group.add(leftFoot);
  createOutlineMesh(leftFoot, 0.01);

  const rightFoot = new THREE.Mesh(footGeo, footMat);
  rightFoot.position.set(headScale * 0.2, 0.04, 0);
  group.add(rightFoot);
  createOutlineMesh(rightFoot, 0.01);

  // Store references for animation
  group.userData = {
    head, leftArm, rightArm, leftHand, rightHand,
    leftLeg, rightLeg, leftFoot, rightFoot,
    leftEye, rightEye, leftPupil, rightPupil,
    leftBrow, rightBrow, mouth,
    leftHand, rightHand,
    baseHeight: height,
    name,
  };

  return group;
}

export function createCharacters() {
  const group = new THREE.Group();

  // Jay (companion - red shirt, navy shorts)
  const jay = createChibiCharacter({
    name: 'jay',
    shirtColor: CONFIG.colors.redShirt,
    shortsColor: CONFIG.colors.navyShorts,
    height: 1.55,
  });
  jay.position.set(-1, 0, 2);
  group.add(jay);

  // Rina (side character - olive vest, field gear)
  const rina = createChibiCharacter({
    name: 'rina',
    shirtColor: CONFIG.colors.oliveVest,
    shortsColor: 0x3d3d3d,
    hairColor: 0x3a2a1a,
    height: 1.5,
  });
  // Add tablet
  const tabletGeo = new THREE.BoxGeometry(0.3, 0.02, 0.4);
  const tabletMat = createToonMaterial(0x2a2a2a);
  const tablet = new THREE.Mesh(tabletGeo, tabletMat);
  tablet.position.set(0.25, 1.1, 0.3);
  rina.add(tablet);
  createOutlineMesh(tablet, 0.01);
  rina.position.set(1.5, 0, 3);
  group.add(rina);

  // Store references
  const characters = { jay, rina };

  // Animation state
  let walkPhase = 0;
  let currentExpression = 'neutral';

  function update(t) {
    // Jay animation (running/climbing)
    const jayRunSpeed = 8;
    walkPhase += 0.1;

    // Jay arm swing
    jay.userData.leftArm.rotation.x = Math.sin(t * 8) * 0.8;
    jay.userData.rightArm.rotation.x = -Math.sin(t * 8) * 0.8;

    // Jay leg swing
    jay.userData.leftLeg.rotation.x = -Math.sin(t * 8) * 0.6;
    jay.userData.rightLeg.rotation.x = Math.sin(t * 8) * 0.6;

    // Jay head bob
    jay.userData.head.position.y = 1.55 - 0.35 * 0.5 + Math.sin(t * 12) * 0.02;

    // Rina (standing, holding tablet, looking concerned)
    rina.userData.leftArm.rotation.x = -0.5;
    rina.userData.rightArm.rotation.x = -0.3;
    rina.userData.rightArm.rotation.y = 0.3;

    // Expression changes based on timeline
    if (t > 5.5 && t < 22) {
      // Panic expressions
      setExpression(jay, 'panic');
      setExpression(rina, 'panic');
    } else if (t > 22 && t < 34) {
      // Determined
      setExpression(jay, 'determined');
      setExpression(rina, 'urgent');
    } else if (t > 34) {
      // Desperate
      setExpression(jay, 'desperate');
      setExpression(rina, 'shock');
    } else {
      setExpression(jay, 'neutral');
      setExpression(rina, 'neutral');
    }

    // Jay position (running toward roof hatch)
    if (t < 12) {
      jay.position.x = -1 + t * 0.15;
      jay.position.z = 2 - t * 0.1;
    } else if (t < 22) {
      // Tumbling
      jay.position.x += Math.sin(t * 10) * 0.1;
      jay.position.z += Math.cos(t * 8) * 0.1;
      jay.rotation.z = Math.sin(t * 5) * 0.3;
    } else {
      // On roof / in water
      jay.position.z = Math.max(0.5, jay.position.z - (t - 22) * 0.05);
    }

    // Rina position (on radio, then running)
    if (t > 22) {
      rina.position.x = 1.5 + (t - 22) * 0.2;
      rina.position.z = 3 - (t - 22) * 0.15;
    }
  }

  function setExpression(char, expr) {
    const { leftBrow, rightBrow, mouth, leftPupil, rightPupil, leftEye, rightEye } = char.userData;

    switch (expr) {
      case 'panic':
        leftBrow.rotation.z = -0.5;
        rightBrow.rotation.z = 0.5;
        mouth.scale.y = 1.5;
        mouth.position.y -= 0.02;
        leftPupil.scale.setScalar(0.6);
        rightPupil.scale.setScalar(0.6);
        break;
      case 'determined':
        leftBrow.rotation.z = -0.3;
        rightBrow.rotation.z = -0.3;
        mouth.scale.y = 0.8;
        break;
      case 'urgent':
        leftBrow.rotation.z = -0.4;
        rightBrow.rotation.z = -0.4;
        mouth.scale.y = 1.2;
        break;
      case 'desperate':
        leftBrow.rotation.z = -0.6;
        rightBrow.rotation.z = 0.6;
        mouth.scale.y = 1.8;
        mouth.position.y -= 0.03;
        break;
      case 'shock':
        leftBrow.rotation.z = 0.4;
        rightBrow.rotation.z = 0.4;
        mouth.scale.y = 2;
        mouth.position.y += 0.02;
        break;
      default:
        leftBrow.rotation.z = -0.2;
        rightBrow.rotation.z = 0.2;
        mouth.scale.y = 1;
        mouth.position.y = char.userData.baseHeight * 0.65 - char.userData.baseHeight * 0.55;
        break;
    }
  }

  return { group, characters, update };
}