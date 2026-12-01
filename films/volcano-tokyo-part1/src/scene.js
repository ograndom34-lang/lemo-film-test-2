// Main scene setup and seek(t) function for Volcano Tokyo Part 1
import * as THREE from '/node_modules/three/build/three.module.js';
import { EffectComposer } from '/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from '/node_modules/three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from '/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '/node_modules/three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from '/node_modules/three/examples/jsm/postprocessing/ShaderPass.js';
import { CONFIG, RNG } from './config.js';
import { createCity } from './city.js';
import { createCharacters } from './characters.js';
import { createWater } from './water.js';
import { createVolcano } from './volcano.js';
import { createHelicopter } from './helicopter.js';
import { createArms } from './arms.js';
import { createHUD } from './hud.js';
import { createPostProcessing } from './post.js';

let renderer, scene, camera, composer;
let city, characters, water, volcano, helicopter, arms, hud, post;
let currentFOV = CONFIG.fov;
let shakeIntensity = 0;
let shakeTime = 0;

// Initialize the scene
export async function init() {
  // Renderer
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(CONFIG.width, CONFIG.height);
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  // Scene
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(CONFIG.colors.sky, 50, 300);

  // Camera - first person POV
  camera = new THREE.PerspectiveCamera(CONFIG.fov, CONFIG.width / CONFIG.height, CONFIG.near, CONFIG.far);
  camera.position.set(0, 1.6, 0); // Eye level

  // Create all scene elements
  city = createCity();
  scene.add(city.group);

  characters = createCharacters();
  scene.add(characters.group);

  water = createWater();
  scene.add(water.group);

  volcano = createVolcano();
  scene.add(volcano.group);

  helicopter = createHelicopter();
  scene.add(helicopter.group);

  arms = createArms();
  camera.add(arms.group); // Arms attached to camera (POV)

  hud = createHUD();
  scene.add(hud.group);

  // Post-processing (barrel distortion, color grading)
  post = createPostProcessing(renderer, scene, camera);
  composer = post.composer;

  // Initial render
  renderer.render(scene, camera);

  return { renderer, scene, camera, composer };
}

// Main seek function - sets entire scene state for time t (seconds)
export function seek(t) {
  const clampedT = THREE.MathUtils.clamp(t, 0, CONFIG.duration);

  // Update camera FOV
  for (const fc of CONFIG.fovChanges) {
    if (clampedT >= fc.t) currentFOV = fc.fov;
  }
  camera.fov = currentFOV;
  camera.updateProjectionMatrix();

  // Camera shake
  shakeIntensity = 0;
  for (const se of CONFIG.shakeEvents) {
    if (clampedT >= se.t && clampedT < se.t + se.duration) {
      const progress = (clampedT - se.t) / se.duration;
      const decay = 1 - progress;
      shakeIntensity = Math.max(shakeIntensity, se.intensity * decay * decay);
      shakeTime = clampedT;
    }
  }

  // Apply shake to camera
  if (shakeIntensity > 0) {
    const freq = 60;
    const roll = (RNG.noise2D(shakeTime * freq, 0) - 0.5) * shakeIntensity * THREE.MathUtils.DEG2RAD;
    const pitch = (RNG.noise2D(0, shakeTime * freq) - 0.5) * shakeIntensity * 0.5 * THREE.MathUtils.DEG2RAD;
    const yaw = (RNG.noise2D(shakeTime * freq, shakeTime * freq) - 0.5) * shakeIntensity * 0.3 * THREE.MathUtils.DEG2RAD;
    camera.rotation.z = roll;
    camera.rotation.x = pitch;
    camera.rotation.y = yaw;
  } else {
    camera.rotation.z = 0;
    camera.rotation.x = 0;
    camera.rotation.y = 0;
  }

  // Head bob (constant subtle motion)
  const bobFreq = 0.6;
  const bobAmp = 0.015; // 1.5 cm
  camera.position.y = 1.6 + Math.sin(clampedT * bobFreq * Math.PI * 2) * bobAmp;

  // Update all systems
  city.update(clampedT);
  characters.update(clampedT);
  water.update(clampedT);
  volcano.update(clampedT);
  helicopter.update(clampedT);
  arms.update(clampedT);
  hud.update(clampedT);

  // Render with post-processing
  if (composer) {
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

// Get current frame for rendering loop
export function getFrame(t) {
  seek(t);
  return renderer.domElement;
}

// Cleanup
export function dispose() {
  if (renderer) renderer.dispose();
  if (composer) composer.dispose();
  scene.traverse(obj => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        obj.material.forEach(m => m.dispose());
      } else {
        obj.material.dispose();
      }
    }
  });
}

// Export for testing
export { renderer, scene, camera, composer };