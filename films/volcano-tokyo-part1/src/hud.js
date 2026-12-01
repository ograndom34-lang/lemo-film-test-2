// HUD and subtitle system
import * as THREE from '/node_modules/three/build/three.module.js';
import { CONFIG } from './config.js';

function createHUD() {
  const group = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = CONFIG.width;
  canvas.height = CONFIG.height;
  const ctx = canvas.getContext('2d');

  // HUD texture
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;

  const hudGeo = new THREE.PlaneGeometry(CONFIG.width / 100, CONFIG.height / 100);
  const hudMat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const hudMesh = new THREE.Mesh(hudGeo, hudMat);
  hudMesh.position.set(0, 0, -1);
  group.add(hudMesh);

  // Dialogue lines from config
  const dialogue = CONFIG.dialogue.map(d => ({
    ...d,
    end: d.t + (d.text.length / 17 + 0.9),
  }));

  function drawHUD(t) {
    ctx.clearRect(0, 0, CONFIG.width, CONFIG.height);

    // HUD background (top-left)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(20, 20, 300, 100);

    // Location & time
    ctx.font = 'bold 28px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('ASAHI RIDGE  ·  14:17', 30, 60);

    // Part indicator
    ctx.font = '22px "Noto Sans JP", sans-serif';
    ctx.fillStyle = '#f2c230';
    ctx.fillText('TOKYO  ·  PART 1', 30, 90);

    // Previous choice badge (first 3 seconds)
    if (t < 3) {
      const badgeW = 220, badgeH = 70;
      const badgeX = (CONFIG.width - badgeW) / 2;
      const badgeY = 150;

      ctx.fillStyle = 'rgba(216, 52, 58, 0.9)';
      ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 16);
      ctx.fill();

      ctx.font = 'bold 18px "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('YOU CHOSE', badgeX + badgeW / 2, badgeY + 30);

      ctx.font = 'bold 28px "Noto Sans JP", sans-serif';
      ctx.fillText('FIRST RUN', badgeX + badgeW / 2, badgeY + 60);
      ctx.textAlign = 'left';
    }

    // Dialogue captions
    const activeLine = dialogue.find(d => t >= d.t && t < d.end);
    if (activeLine) {
      const captionY = CONFIG.height * 0.72;
      const maxWidth = CONFIG.width * 0.85;

      // Speaker color
      const speakerColors = {
        pov: '#ffffff',
        jay: '#f2c230',
        rina: '#b36bff',
      };
      const color = speakerColors[activeLine.speaker] || '#ffffff';

      // Text with outline
      ctx.font = 'bold 48px "Noto Sans JP", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const text = activeLine.caps ? activeLine.text.toUpperCase() : activeLine.text;

      // Outline
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.strokeText(text, CONFIG.width / 2, captionY);

      // Fill
      ctx.fillStyle = color;
      ctx.fillText(text, CONFIG.width / 2, captionY);
    }

    // End card
    if (t >= 40) {
      const alpha = Math.min(1, (t - 40) / 0.5);
      ctx.fillStyle = `rgba(26, 26, 46, ${alpha * 0.9})`;
      ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

      // Title
      ctx.font = 'bold 32px "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#f2c230';
      ctx.textAlign = 'center';
      ctx.fillText('PART 2  ·  YOU DECIDE', CONFIG.width / 2, CONFIG.height * 0.35);

      // Question
      ctx.font = 'bold 56px "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('WHAT WOULD', CONFIG.width / 2, CONFIG.height * 0.5);
      ctx.fillText('YOU DO?', CONFIG.width / 2, CONFIG.height * 0.58);

      // Buttons
      const btnW = 280, btnH = 80, gap = 40;
      const totalW = btnW * 2 + gap;
      const startX = (CONFIG.width - totalW) / 2;
      const btnY = CONFIG.height * 0.7;

      // Pulse
      const pulse = 1 + Math.sin(t * 3) * 0.03;

      // Bunker button (blue)
      ctx.fillStyle = 'rgba(47, 111, 224, 0.9)';
      ctx.roundRect(startX, btnY, btnW * pulse, btnH * pulse, 20);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px "Noto Sans JP", sans-serif';
      ctx.fillText('🛡️  BUNKER', startX + btnW / 2, btnY + btnH / 2 + 8);

      // OR
      ctx.font = '24px "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#8a86a8';
      ctx.fillText('OR', CONFIG.width / 2, btnY + btnH / 2 + 8);

      // Building button (red)
      ctx.fillStyle = 'rgba(216, 52, 58, 0.9)';
      ctx.roundRect(startX + btnW + gap, btnY, btnW * pulse, btnH * pulse, 20);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText('🏢  BUILDING', startX + btnW + gap + btnW / 2, btnY + btnH / 2 + 8);

      // Comment prompt
      ctx.font = '20px "Noto Sans JP", sans-serif';
      ctx.fillStyle = '#8a86a8';
      ctx.fillText('Comment below ↓', CONFIG.width / 2, CONFIG.height * 0.9);
    }

    texture.needsUpdate = true;
  }

  return {
    group,
    update: (t) => drawHUD(t),
  };
}

export { createHUD };
