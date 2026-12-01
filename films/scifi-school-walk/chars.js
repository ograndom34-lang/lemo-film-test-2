// chars.js — Parametric characters for Sci-Fi Sitcom Toon
// Big white eyes, tiny pupils, heavy lids, elastic mouths, noodle limbs
import { toonShape, circle, ellipse, noodleLimb, rect, roundRect, apply, pushMat, popMat, translate, scale, rotate, getMat, LINE_COL, LINE_W, BOIL_AMP, boilPath, boilStroke, drawScreenSpace } from './toon.js';
import { rng, rgba, mix, hex } from './cel.js';

// ===== COLOUR PALETTES (per world) =====
export const PALETTES = {
  street: {
    sky: '#a7c3b1',      // sage green
    ground: '#7a8b5c',   // olive
    accent: '#ff8a3c',   // orange
    line: LINE_COL,
    boy: { skin: '#fdd9b5', hair: '#2d1b1b', shirt: '#4a90d9', shorts: '#3d2817', backpack: '#c47a5c', eyeAccent: '#4a90d9' },
    ai: { body: '#3fd93a', glow: '#b8ff5a', eye: '#1b1422' },
    portal: { rim: '#3fd93a', spiral1: '#b8ff5a', spiral2: '#21b33c', core: '#ffffff', spark: '#b8ff5a', wash: 'rgba(63,217,58,0.2)' }
  },
  school: {
    sky: '#f1e3c6',      // beige
    ground: '#c4a882',   // brown
    accent: '#8b7355',   // muted brown
    line: LINE_COL,
    boy: { skin: '#fdd9b5', hair: '#2d1b1b', shirt: '#4a90d9', shorts: '#3d2817', backpack: '#c47a5c', eyeAccent: '#4a90d9' },
    ai: { body: '#3fd93a', glow: '#b8ff5a', eye: '#1b1422' },
    portal: { rim: '#3fd93a', spiral1: '#b8ff5a', spiral2: '#21b33c', core: '#ffffff', spark: '#b8ff5a', wash: 'rgba(63,217,58,0.2)' }
  }
};

// Current palette (set by world)
let CURRENT = PALETTES.street;
export function setPalette(world) { CURRENT = PALETTES[world] || PALETTES.street; }
export function P() { return CURRENT; }

// ===== BOIL DRAWING CYCLE (3 drawings at 12fps) =====
export function boilDrawingIdx(t) {
  return Math.floor(t * 12) % 3;
}

// ===== BOY CHARACTER =====
export function drawBoy(g, x, y, scale_, t, options = {}) {
  const {
    walkPhase = 0,
    expr = 'deadpan',
    mouthOpen = 0,
    blink = false,
    lookDir = 1,    // 1 = right, -1 = left
    armSwing = 0,
    legSwing = 0,
    squash = 1
  } = options;

  pushMat();
  translate(x, y);
  scale(scale_, scale_ * squash);

  const P = chars.P();
  const drawIdx = boilDrawingIdx(t);

  // ===== BACKPACK (behind body) =====
  pushMat(); translate(-18, -10);
  toonShape(g, rect(-20, -30, 36, 48), {
    fill: P.boy.backpack, shadow: mix(P.boy.backpack, '#000', 0.4),
    shadowOffset: [6, 8], closed: true
  }, drawIdx, t);
  // Strap
  toonShape(g, rect(-18, -28, 8, 40), { fill: '#2d1b1b', shadow: '#1a0f0f', closed: true }, drawIdx, t);
  popMat();

  // ===== BODY (torso) =====
  pushMat(); translate(0, 8);
  toonShape(g, rect(-24, -8, 48, 40), {
    fill: P.boy.shirt, shadow: mix(P.boy.shirt, '#000', 0.35),
    shadowOffset: [6, 8], closed: true
  }, drawIdx, t);
  popMat();

  // ===== LEGS (noodle limbs) =====
  const legL = noodleLimb(-12, 32, -12 + legSwing * 8, 80 + Math.abs(legSwing) * 6, 14, legSwing * 0.3);
  const legR = noodleLimb(12, 32, 12 - legSwing * 8, 80 + Math.abs(legSwing) * 6, 14, -legSwing * 0.3);
  toonShape(g, legL, { fill: P.boy.shorts, shadow: mix(P.boy.shorts, '#000', 0.35), shadowOffset: [6, 8] }, drawIdx, t);
  toonShape(g, legR, { fill: P.boy.shorts, shadow: mix(P.boy.shorts, '#000', 0.35), shadowOffset: [6, 8] }, drawIdx, t);
  // Shoes
  for (const [sx, sy] of [[-12, 80], [12, 80]]) {
    toonShape(g, rect(sx - 14, sy, 28, 12), { fill: '#1a1a1a', shadow: '#0a0a0a', closed: true }, drawIdx, t);
  }

  // ===== ARMS (noodle limbs) =====
  const armL = noodleLimb(-24, 8, -24 - armSwing * 12, 50 + Math.abs(armSwing) * 6, 10, armSwing * 0.4);
  const armR = noodleLimb(24, 8, 24 + armSwing * 12, 50 + Math.abs(armSwing) * 6, 10, -armSwing * 0.4);
  toonShape(g, armL, { fill: P.boy.skin, shadow: mix(P.boy.skin, '#000', 0.3), shadowOffset: [5, 6] }, drawIdx, t);
  toonShape(g, armR, { fill: P.boy.skin, shadow: mix(P.boy.skin, '#000', 0.3), shadowOffset: [5, 6] }, drawIdx, t);
  // Hands (simple mitts)
  for (const [sx, sy] of [[-24 - armSwing * 12, 50], [24 + armSwing * 12, 50]]) {
    toonShape(g, circle(sx, sy, 10), { fill: P.boy.skin, shadow: mix(P.boy.skin, '#000', 0.3), closed: true }, drawIdx, t);
  }

  // ===== HEAD =====
  pushMat(); translate(0, -32);
  // Head shape (rounded rect)
  toonShape(g, roundRect(-30, -40, 60, 60, 18), {
    fill: P.boy.skin, shadow: mix(P.boy.skin, '#000', 0.3),
    shadowOffset: [6, 8], closed: true
  }, drawIdx, t);

  // Hair (messy, boiling)
  const hairRng = rng(999 + drawIdx * 7);
  for (let i = 0; i < 12; i++) {
    const hx = -25 + i * 5 + (hairRng() - 0.5) * 6;
    const hy = -40 + (hairRng() - 0.5) * 8;
    toonShape(g, circle(hx, hy, 8 + hairRng() * 4), { fill: P.boy.hair, closed: true }, drawIdx, t);
  }

  // ===== EYES (big white, tiny pupils) =====
  // In 3/4 view, eyes touch
  const eyeY = -12;
  const eyeSep = 2;  // touching
  const eyeW = 22, eyeH = 28;

  // Left eye (larger in 3/4)
  drawEye(g, -eyeSep / 2 * lookDir, eyeY, eyeW, eyeH, true, {
    pupilSize: 4.5,
    lookDir: lookDir,
    blink: blink,
    heavyLid: expr === 'deadpan',
    accent: P.boy.eyeAccent
  }, drawIdx, t);

  // Right eye (smaller in 3/4)
  drawEye(g, eyeSep / 2 * lookDir, eyeY, eyeW * 0.85, eyeH * 0.9, false, {
    pupilSize: 4.5,
    lookDir: lookDir,
    blink: blink,
    heavyLid: expr === 'deadpan',
    accent: P.boy.eyeAccent
  }, drawIdx, t);

  // ===== EYEBROWS =====
  const browY = eyeY - 22;
  for (const [bx, dir] of [[-eyeSep / 2 * lookDir, 1], [eyeSep / 2 * lookDir, -1]]) {
    const browW = 20;
    g.save();
    g.translate(bx, browY);
    g.scale(dir, 1);
    // Heavy lid for deadpan
    const lidHeight = expr === 'deadpan' ? 6 : 2;
    toonShape(g, rect(-browW / 2, -lidHeight / 2, browW, lidHeight), {
      fill: P.boy.hair, shadow: '#0a0a0a', closed: true
    }, drawIdx, t);
    g.restore();
  }

  // ===== MOUTH (parametric) =====
  drawMouth(g, 0, 18, { open: mouthOpen, width: 0.8, curl: expr === 'deadpan' ? 0 : 0.3, skew: 0 }, drawIdx, t);

  // ===== EAR =====
  toonShape(g, ellipse(32 * lookDir, -2, 8, 14), { fill: P.boy.skin, shadow: mix(P.boy.skin, '#000', 0.3), closed: true }, drawIdx, t);

  popMat(); // head
  popMat(); // root

  return { x, y }; // return center for positioning
}

// Draw parametric eye
function drawEye(g, x, y, w, h, isLeft, opts, drawIdx, t) {
  const { pupilSize = 5, lookDir = 1, blink = false, heavyLid = false, accent = '#4a90d9' } = opts;

  if (blink) {
    // Blink: single line at 8fps
    const lidY = y;
    g.strokeStyle = LINE_COL;
    g.lineWidth = LINE_W;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - w / 2, lidY);
    g.lineTo(x + w / 2, lidY);
    g.stroke();
    return;
  }

  const eyePts = ellipse(x, y, w / 2, h / 2, 20);
  // White
  toonShape(g, eyePts, { fill: '#ffffff', shadow: 'rgba(0,0,0,0.15)', shadowOffset: [2, 3], closed: true }, drawIdx, t);
  // Iris (accent color)
  const irisX = x + lookDir * w * 0.1;
  const irisY = y + 2;
  toonShape(g, circle(irisX, irisY, w * 0.35), { fill: accent, shadow: mix(accent, '#000', 0.4), closed: true }, drawIdx, t);
  // Pupil (tiny, black)
  toonShape(g, circle(irisX, irisY, pupilSize), { fill: '#1b1422', closed: true }, drawIdx, t);
  // Highlight
  toonShape(g, circle(irisX - 3, irisY - 3, pupilSize * 0.6), { fill: '#ffffff', closed: true }, drawIdx, t);
  toonShape(g, circle(irisX + 4, irisY + 3, pupilSize * 0.4), { fill: '#ffffff', closed: true }, drawIdx, t);

  // Heavy upper lid (deadpan)
  if (heavyLid) {
    const lidPts = ellipse(x, y - h * 0.25, w / 2, h * 0.18);
    toonShape(g, lidPts, { fill: '#1b1422', closed: true }, drawIdx, t);
  }
}

// Draw parametric mouth
function drawMouth(g, x, y, opts, drawIdx, t) {
  const { open = 0, width = 1, curl = 0, skew = 0 } = opts;

  if (open < 0.1) {
    // Closed line with curl
    g.strokeStyle = LINE_COL;
    g.lineWidth = LINE_W;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x - 12 * width, y);
    if (curl !== 0) {
      g.quadraticCurveTo(x, y - curl * 8, x + 12 * width, y + skew * 4);
    } else {
      g.lineTo(x + 12 * width, y + skew * 4);
    }
    g.stroke();
    return;
  }

  // Open mouth: ellipse with teeth/tongue
  const mw = 20 * width, mh = 10 + open * 18;
  const mouthPts = ellipse(x, y, mw / 2, mh / 2);
  toonShape(g, mouthPts, { fill: '#1a0a1a', shadow: '#0a000a', closed: true }, drawIdx, t);

  // Teeth (top)
  if (open > 0.3) {
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      const tx = x - mw / 2 + 6 + i * 8;
      g.fillRect(tx, y - mh / 2 + 2, 6, mh * 0.4);
    }
  }
  // Tongue
  if (open > 0.5) {
    g.fillStyle = '#cc4444';
    g.beginPath();
    g.ellipse(x, y + mh * 0.2, mw * 0.5, mh * 0.5, 0, 0, TAU);
    g.fill();
  }
}

// ===== AI ORB CHARACTER =====
export function drawAI(g, x, y, scale_, t, options = {}) {
  const {
    expr = 'nervous',
    blink = false,
    pulse = 0,
    orbit = 0
  } = options;

  pushMat();
  translate(x, y);
  scale(scale_, scale_);

  const P = chars.P();
  const drawIdx = boilDrawingIdx(t);

  // Orb body (glowing sphere)
  const orbR = 36 + Math.sin(t * 4 + pulse) * 3;
  const orbPts = circle(0, 0, orbR);

  // Outer glow rings
  for (let i = 0; i < 3; i++) {
    toonShape(g, circle(0, 0, orbR + 8 + i * 6), {
      fill: P.ai.glow, closed: true
    }, drawIdx, t);
  }

  // Main body
  toonShape(g, orbPts, {
    fill: P.ai.body, shadow: mix(P.ai.body, '#000', 0.3),
    shadowOffset: [6, 8], glow: P.ai.glow, glowRadius: 12, closed: true
  }, drawIdx, t);

  // Inner core pulse
  toonShape(g, circle(0, 0, orbR * 0.4), {
    fill: P.ai.glow, shadow: P.ai.body, closed: true
  }, drawIdx, t);

  // ===== EYES (on orb surface) =====
  const eyeY = -6;
  const eyeSep = 18;

  for (const [ex, dir] of [[-eyeSep, 1], [eyeSep, -1]]) {
    drawEye(g, ex, eyeY, 18, 22, true, {
      pupilSize: 4,
      lookDir: dir,
      blink: blink,
      heavyLid: expr === 'deadpan',
      accent: '#1b1422'
    }, drawIdx, t);
  }

  // Eyebrows (nervous = raised inner corners)
  const browY = eyeY - 18;
  for (const [bx, dir] of [[-eyeSep, 1], [eyeSep, -1]]) {
    g.save();
    g.translate(bx, browY + (expr === 'nervous' ? -4 * dir : 0));
    g.scale(dir, 1);
    toonShape(g, rect(-14, -2, 28, 4), { fill: '#1b1422', closed: true }, drawIdx, t);
    g.restore();
  }

  // ===== MOUTH (simple, expressive) =====
  const mouthY = 14;
  if (expr === 'nervous') {
    // Small worried line
    g.strokeStyle = '#1b1422';
    g.lineWidth = LINE_W;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-8, mouthY);
    g.quadraticCurveTo(0, mouthY - 4, 8, mouthY);
    g.stroke();
  } else {
    // Neutral
    g.strokeStyle = '#1b1422';
    g.lineWidth = LINE_W;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-8, mouthY);
    g.lineTo(8, mouthY);
    g.stroke();
  }

  // Orbiting sparks
  for (let i = 0; i < 4; i++) {
    const ang = t * 2 + i * TAU / 4 + orbit;
    const sx = Math.cos(ang) * (orbR + 16);
    const sy = Math.sin(ang) * (orbR + 16);
    toonShape(g, circle(sx, sy, 3), { fill: P.ai.spark, closed: true }, drawIdx, t);
  }

  // Drips off bottom (when portal opens)
  if (options.dripping) {
    for (let i = 0; i < 3; i++) {
      const d = (t * 3 + i * 0.7) % 1;
      const dx = -10 + i * 10;
      const dy = orbR + d * 30;
      toonShape(g, ellipse(dx, dy, 4, 8 * d), { fill: P.ai.body, closed: true }, drawIdx, t);
    }
  }

  popMat();
}

// ===== PORTAL DEVICE =====
export function drawPortal(g, x, y, scale_, t, openProgress = 0) {
  // openProgress: 0 = closed, 1 = fully open
  if (openProgress <= 0) return;

  pushMat();
  translate(x, y);
  scale(scale_, scale_);

  const P = chars.P();
  const drawIdx = boilDrawingIdx(t);

  // Portal oval (x-scale 0.74)
  const w = 80, h = 110;
  const ease = openProgress < 0.5 ? 2 * openProgress * openProgress : 1 - Math.pow(-2 * openProgress + 2, 2) / 2;
  const overshoot = 1 + Math.max(0, 0.12 - (openProgress - 0.88) * 2) * 0.32; // ~12% overshoot, back-ease 0.32s
  const curW = w * ease * overshoot;
  const curH = h * ease * overshoot;

  // Green wash over scene (drawn separately in main)
  // Portal rim (lumpy goo)
  const rimPts = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    const lump = Math.sin(i * 1.7 + t * 3) * 4;
    rimPts.push([Math.cos(a) * (curW / 2 + lump), Math.sin(a) * (curH / 2 + lump)]);
  }
  toonShape(g, rimPts, { fill: P.portal.rim, shadow: mix(P.portal.rim, '#000', 0.4), closed: true }, drawIdx, t);

  // Spiral arms (rotating on ones)
  for (let arm = 0; arm < 5; arm++) {
    const baseAng = (arm / 5) * TAU + t * 4; // fast rotation on ones
    const pts = [];
    for (let s = 0; s <= 10; s++) {
      const u = s / 10;
      const a = baseAng + u * TAU * 1.5;
      const r = u * (Math.max(curW, curH) / 2);
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    g.strokeStyle = arm % 2 === 0 ? P.portal.spiral1 : P.portal.spiral2;
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  }

  // Core
  toonShape(g, circle(0, 0, 12 * ease), { fill: P.portal.core, closed: true }, drawIdx, t);

  // Orbiting sparks
  for (let i = 0; i < 6; i++) {
    const ang = t * 6 + i * TAU / 6;
    const sx = Math.cos(ang) * (curW / 2 + 10);
    const sy = Math.sin(ang) * (curH / 2 + 10);
    toonShape(g, circle(sx, sy, 3), { fill: P.portal.spark, closed: true }, drawIdx, t);
  }

  // Drips off bottom
  for (let i = 0; i < 3; i++) {
    const d = (t * 3 + i * 0.7) % 1;
    const dx = -15 + i * 15;
    const dy = curH / 2 + d * 25;
    toonShape(g, ellipse(dx, dy, 3, 6 * d), { fill: P.portal.rim, closed: true }, drawIdx, t);
  }

  popMat();
}

// ===== BACKGROUND TILES =====
export function drawSidewalk(g, cameraX, cameraY, worldW, worldH) {
  const P = chars.P();
  const tileW = 60, tileH = 30;
  const startX = Math.floor((cameraX - worldW / 2) / tileW) * tileW;
  const startY = cameraY + worldH / 2 - 100;

  for (let tx = startX - tileW; tx < cameraX + worldW / 2 + tileW; tx += tileW) {
    for (let ty = startY; ty < startY + 200; ty += tileH) {
      const pts = rect(tx, ty, tileW - 2, tileH - 2);
      // Alternate slightly
      const alt = ((tx / tileW + ty / tileH) % 2) ? 0.95 : 1.0;
      toonShape(g, pts, {
        fill: mix(P.ground || '#7a8b5c', '#000', 0.1 * (1 - alt)),
        shadow: mix(P.ground || '#7a8b5c', '#000', 0.3),
        closed: true
      }, 0, 0);
    }
  }
}

// ===== SKY BANDS =====
export function drawSky(g, worldW, worldH) {
  const P = chars.P();
  const bands = [
    { y: 0, h: worldH * 0.4, col: P.sky || '#a7c3b1' },
    { y: worldH * 0.4, h: worldH * 0.35, col: mix(P.sky || '#a7c3b1', '#ffffff', 0.15) },
    { y: worldH * 0.75, h: worldH * 0.25, col: mix(P.sky || '#a7c3b1', '#000', 0.08) }
  ];
  for (const b of bands) {
    g.fillStyle = b.col;
    g.fillRect(0, b.y, worldW, b.h);
  }
}

// Export namespace
export const chars = { P, setPalette, boilDrawingIdx, drawBoy, drawAI, drawPortal, drawSidewalk, drawSky };