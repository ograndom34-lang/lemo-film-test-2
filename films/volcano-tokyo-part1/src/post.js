// Post-processing effects: barrel distortion, color grading, vignette
import * as THREE from '/node_modules/three/build/three.module.js';
import { EffectComposer } from '/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from '/node_modules/three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from '/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '/node_modules/three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from '/node_modules/three/examples/jsm/postprocessing/ShaderPass.js';
import { CONFIG } from './config.js';

function createPostProcessing(renderer, scene, camera) {
  // Render target
  const renderTarget = new THREE.WebGLRenderTarget(CONFIG.width, CONFIG.height, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
  });

  // Barrel distortion + color grading shader
  const postVertex = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const postFragment = `
    uniform sampler2D tDiffuse;
    uniform float barrelStrength;
    uniform float time;
    uniform vec3 colorGrade;
    varying vec2 vUv;

    // Barrel distortion
    vec2 barrelDistort(vec2 uv, float strength) {
      vec2 center = vec2(0.5);
      vec2 dir = uv - center;
      float dist = length(dir);
      float factor = 1.0 + strength * dist * dist;
      return center + dir * factor;
    }

    // Color grading (toon look)
    vec3 gradeColor(vec3 color, vec3 grade) {
      // Slight warm tint for golden hour
      color *= grade;
      // Slight contrast boost
      color = smoothstep(0.1, 0.9, color);
      // Slight vignette
      float vignette = 1.0 - length(vUv - 0.5) * 0.8;
      color *= vignette;
      return color;
    }

    void main() {
      vec2 distortedUv = barrelDistort(vUv, barrelStrength);
      vec4 color = texture2D(tDiffuse, distortedUv);

      // Color grading
      vec3 graded = gradeColor(color.rgb, vec3(1.05, 1.02, 0.98));

      // Ash tint when underwater
      // (would be passed as uniform in real implementation)

      gl_FragColor = vec4(graded, color.a);
    }
  `;

  const postMaterial = new THREE.ShaderMaterial({
    vertexShader: postVertex,
    fragmentShader: postFragment,
    uniforms: {
      tDiffuse: { value: renderTarget.texture },
      barrelStrength: { value: CONFIG.barrelStrength },
      time: { value: 0 },
      colorGrade: { value: new THREE.Vector3(1.05, 1.02, 0.98) },
    },
  });

  const quadGeo = new THREE.PlaneGeometry(2, 2);
  const quadMesh = new THREE.Mesh(quadGeo, postMaterial);

  const postScene = new THREE.Scene();
  postScene.add(quadMesh);
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const composer = {
    render: () => {
      // Render scene to render target
      renderer.setRenderTarget(renderTarget);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);

      // Update uniforms
      postMaterial.uniforms.time.value = performance.now() * 0.001;

      // Render post to screen
      renderer.render(postScene, postCamera);
    },
    dispose: () => {
      renderTarget.dispose();
      postMaterial.dispose();
      quadGeo.dispose();
    },
  };

  return { composer, renderTarget, postMaterial };
}

export { createPostProcessing };
