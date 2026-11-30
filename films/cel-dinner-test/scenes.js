// Scene functions for family dinner shots
import { canvas, cel, path, ribbon, flutter, hex, mix, rgba, airbrush, vgrad, LWK, hash } from '../../styles/cel-anime-80s/demo/cel.js';
import { head80, drawHair, drawEyes, drawMouth, drawEyebrows } from '../../styles/cel-anime-80s/demo/head80.js';

// Simple character sprite (boy)
function drawBoy(g, x, y, scale, t, expression = 'neutral', mouthOpen = 0) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  // Head base
  const headPts = [
    [0, -60], [50, -50], [60, 0], [50, 50], [0, 80], [-50, 50], [-60, 0], [-50, -50]
  ];
  cel(g, headPts, {
    f: '#fdd9b5', s: '#e0b890', so: [2, 4],
    h: '#ffe8d0', ho: [-2, -3],
    l: '#8b5a2b', lw: 2.5
  });

  // Hair (simple bowl cut)
  const hairPts = [
    [-55, -55], [-45, -70], [-20, -80], [0, -85], [20, -80], [45, -70], [55, -55],
    [50, -45], [40, -30], [30, -20], [15, -15], [0, -12], [-15, -15], [-30, -20], [-40, -30], [-50, -45]
  ];
  cel(g, hairPts, { f: '#2d1b1b', l: '#1a0f0f', lw: 2 });

  // Eyes
  const eyeY = -15;
  // Left eye
  drawEye(g, -20, eyeY, expression, 'left');
  // Right eye
  drawEye(g, 15, eyeY, expression, 'right');

  // Eyebrows
  drawEyebrow(g, -20, eyeY - 18, expression, 'left');
  drawEyebrow(g, 15, eyeY - 18, expression, 'right');

  // Mouth
  drawSimpleMouth(g, 0, 20, mouthOpen, expression);

  // Blush
  g.fillStyle = rgba('#ff9999', 0.4);
  g.beginPath(); g.ellipse(-32, 5, 12, 6, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(32, 5, 12, 6, 0, 0, Math.PI * 2); g.fill();

  g.restore();
}

function drawEye(g, x, y, expression, side) {
  const isLeft = side === 'left';
  const eyeW = 22, eyeH = 28;
  const irisR = 10;

  // Eye white
  const eyePts = [
    [x - eyeW/2, y], [x, y - eyeH/2], [x + eyeW/2, y], [x, y + eyeH/2]
  ];
  cel(g, eyePts, { f: '#fff', l: '#8b5a2b', lw: 1.5 });

  // Iris
  let irisX = x, irisY = y;
  if (expression === 'happy') { irisY += 2; }
  if (expression === 'surprised') { irisY -= 2; irisX += isLeft ? -2 : 2; }

  g.fillStyle = '#4a90d9';
  g.beginPath(); g.arc(irisX, irisY, irisR, 0, Math.PI * 2); g.fill();

  // Pupil
  g.fillStyle = '#1a2b4a';
  g.beginPath(); g.arc(irisX, irisY, 5, 0, Math.PI * 2); g.fill();

  // Highlights
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(irisX - 3, irisY - 3, 3, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(irisX + 5, irisY + 4, 2, 0, Math.PI * 2); g.fill();

  // Upper lash line
  g.strokeStyle = '#2d1b1b';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x - eyeW/2, y);
  g.quadraticCurveTo(x, y - eyeH/2 - 2, x + eyeW/2, y);
  g.stroke();
}

function drawEyebrow(g, x, y, expression, side) {
  const isLeft = side === 'left';
  g.strokeStyle = '#2d1b1b';
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.beginPath();
  if (expression === 'happy') {
    g.moveTo(x - 18, y + 2);
    g.quadraticCurveTo(x, y - 5, x + 18, y + 2);
  } else if (expression === 'surprised') {
    g.moveTo(x - 18, y - 5);
    g.quadraticCurveTo(x, y + 2, x + 18, y - 5);
  } else {
    g.moveTo(x - 18, y);
    g.quadraticCurveTo(x, y - 2, x + 18, y);
  }
  g.stroke();
}

function drawSimpleMouth(g, x, y, open, expression) {
  g.strokeStyle = '#2d1b1b';
  g.lineWidth = 2;
  g.lineCap = 'round';
  g.fillStyle = '#8b3a3a';

  if (open > 0.5) {
    // Open mouth
    g.beginPath();
    g.moveTo(x - 12, y);
    g.quadraticCurveTo(x, y + 18 * open, x + 12, y);
    g.quadraticCurveTo(x, y + 8, x - 12, y);
    g.closePath();
    g.fill(); g.stroke();
  } else if (expression === 'happy') {
    // Smile
    g.beginPath();
    g.moveTo(x - 15, y);
    g.quadraticCurveTo(x, y - 8, x + 15, y);
    g.stroke();
  } else {
    // Neutral line
    g.beginPath();
    g.moveTo(x - 10, y);
    g.lineTo(x + 10, y);
    g.stroke();
  }
}

// Mother character
function drawMother(g, x, y, scale, t) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  // Head
  const headPts = [[0, -55], [45, -45], [55, 5], [45, 50], [0, 75], [-45, 50], [-55, 5], [-45, -45]];
  cel(g, headPts, { f: '#fdd9b5', s: '#e0b890', so: [2, 4], h: '#ffe8d0', ho: [-2, -3], l: '#8b5a2b', lw: 2.5 });

  // Hair (longer, tied back)
  const hairPts = [[-50, -50], [-35, -65], [-15, -75], [0, -80], [15, -75], [35, -65], [50, -50], [45, -40], [30, -25], [20, -15], [0, -10], [-20, -15], [-30, -25], [-45, -40]];
  cel(g, hairPts, { f: '#3d2817', l: '#2a1a0f', lw: 2 });

  // Eyes (gentle)
  drawEye(g, -18, -12, 'happy', 'left');
  drawEye(g, 15, -12, 'happy', 'right');
  drawEyebrow(g, -18, -30, 'happy', 'left');
  drawEyebrow(g, 15, -30, 'happy', 'right');

  // Gentle smile
  drawSimpleMouth(g, 0, 18, 0, 'happy');

  // Blush
  g.fillStyle = rgba('#ff9999', 0.3);
  g.beginPath(); g.ellipse(-30, 8, 10, 5, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(30, 8, 10, 5, 0, 0, Math.PI * 2); g.fill();

  g.restore();
}

// Father character
function drawFather(g, x, y, scale, t) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  // Head (squarer jaw)
  const headPts = [[0, -55], [50, -40], [60, 10], [50, 55], [0, 80], [-50, 55], [-60, 10], [-50, -40]];
  cel(g, headPts, { f: '#fdd9b5', s: '#e0b890', so: [2, 4], h: '#ffe8d0', ho: [-2, -3], l: '#8b5a2b', lw: 2.5 });

  // Hair (short, neat)
  const hairPts = [[-55, -50], [-40, -65], [-15, -75], [0, -78], [15, -75], [40, -65], [55, -50], [50, -35], [35, -20], [20, -12], [0, -8], [-20, -12], [-35, -20], [-50, -35]];
  cel(g, hairPts, { f: '#1a1a1a', l: '#0a0a0a', lw: 2 });

  // Eyes
  drawEye(g, -20, -10, 'neutral', 'left');
  drawEye(g, 18, -10, 'neutral', 'right');
  drawEyebrow(g, -20, -28, 'neutral', 'left');
  drawEyebrow(g, 18, -28, 'neutral', 'right');

  // Neutral mouth
  drawSimpleMouth(g, 0, 20, 0, 'neutral');

  g.restore();
}

// Shot: Establishing - dining room wide
export function establish({ t, lt, u, g, e, A }) {
  // Pan slowly across the dining room
  const panX = -400 + u * 800; // Pan from left to right

  g.save();
  g.translate(-panX, -100);
  g.drawImage(A.roomWarm, 0, 0);
  g.restore();

  // Table in foreground
  g.save();
  g.translate(540, 1400);
  g.scale(1.2, 1.2);
  drawTable(g, t);
  g.restore();

  // Family at table (small silhouettes)
  drawBoy(g, 540 - 200, 1200, 0.6, t, 'happy', 0);
  drawMother(g, 540 + 50, 1180, 0.6, t);
  drawFather(g, 540 + 300, 1200, 0.6, t);

  // Steam from food
  drawSteam(g, 540, 1300, t);
}

function drawTable(g, t) {
  // Table surface
  vgrad(g, -400, -100, 800, 300, [[0, '#4a3018'], [1, '#352010']]);

  // Bowls
  for (let i = 0; i < 3; i++) {
    const x = -200 + i * 200;
    const y = 0;
    // Bowl
    const bowlPts = [[x - 35, y], [x - 30, y - 50], [x + 30, y - 50], [x + 35, y]];
    cel(g, bowlPts, { f: '#f5f5f5', s: '#ddd', so: [1, 2], h: '#fff', ho: [-1, -2], l: '#aaa', lw: 1.5 });
    // Rice
    g.fillStyle = '#fff';
    g.beginPath(); g.ellipse(x, y - 30, 25, 15, 0, 0, Math.PI * 2); g.fill();
  }

  // Side dishes
  // Veg dish
  const dishPts1 = [[-450, 20], [-440, -30], [-380, -30], [-390, 20]];
  cel(g, dishPts1, { f: '#8fbc8f', s: '#6b8e6b', so: [1, 2], h: '#a8d0a8', ho: [-1, -2], l: '#4a6a4a', lw: 1.5 });
  // Meat dish
  const dishPts2 = [[400, 20], [410, -30], [470, -30], [460, 20]];
  cel(g, dishPts2, { f: '#c47a5c', s: '#9a5a42', so: [1, 2], h: '#d48a6c', ho: [-1, -2], l: '#7a4a32', lw: 1.5 });
}

function drawSteam(g, x, y, t) {
  for (let i = 0; i < 4; i++) {
    const phase = (t * 0.5 + i * 0.8) % 1;
    const steamY = y - phase * 80;
    const steamX = x - 30 + i * 20 + Math.sin(t * 2 + i) * 5;
    const alpha = (1 - phase) * 0.3;
    g.fillStyle = rgba('#fff', alpha);
    g.beginPath();
    g.ellipse(steamX, steamY, 10 + phase * 15, 20, 0, 0, Math.PI * 2);
    g.fill();
  }
}

// Shot: Closeup boy eating
export function closeupBoy({ t, lt, u, g, e, A }) {
  // Warm background
  vgrad(g, 0, 0, W, H, [[0, '#3d2817'], [1, '#2a1a0f']]);

  // Boy large in frame
  const mouthCycle = Math.sin(t * 8) * 0.5 + 0.5;
  const eating = lt < 0.7;
  drawBoy(g, 540, 1000, 1.8, t, eating ? 'happy' : 'neutral', eating ? mouthCycle : 0);

  // Bowl in front
  g.save();
  g.translate(540, 1400);
  const bowlPts = [[-50, 0], [-40, -70], [40, -70], [50, 0]];
  cel(g, bowlPts, { f: '#f5f5f5', s: '#ddd', so: [1, 2], h: '#fff', ho: [-1, -2], l: '#aaa', lw: 2 });
  // Rice
  g.fillStyle = '#fff';
  g.beginPath(); g.ellipse(0, -40, 35, 20, 0, 0, Math.PI * 2); g.fill();
  // Chopsticks
  g.strokeStyle = '#8b5a2b';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath(); g.moveTo(-80, -20); g.lineTo(20, -100); g.stroke();
  g.beginPath(); g.moveTo(-70, -10); g.lineTo(30, -90); g.stroke();
  g.restore();

  // Steam
  drawSteam(g, 540, 1330, t);
}

// Shot: Family wide - all three
export function familyWide({ t, lt, u, g, e, A }) {
  // Room background
  g.save();
  g.translate(-200, -100);
  g.drawImage(A.roomWarm, 0, 0);
  g.restore();

  // Table
  g.save();
  g.translate(540, 1400);
  g.scale(1.3, 1.3);
  drawTable(g, t);
  g.restore();

  // Three family members
  // Boy (left)
  const mouthCycle = Math.sin(t * 6) * 0.5 + 0.5;
  drawBoy(g, 300, 1150, 1.0, t, 'happy', mouthCycle * 0.5);

  // Mother (center)
  drawMother(g, 540, 1120, 1.0, t);

  // Father (right)
  drawFather(g, 780, 1150, 1.0, t);

  // Lantern light glow
  g.save();
  g.globalCompositeOperation = 'lighter';
  airbrush(g, 540, 400, 300, 150, '#ffaa00', 0.15, 0.5);
  g.restore();
}

// Shot: End card
export function endcard({ t, lt, u, g, e, A }) {
  vgrad(g, 0, 0, W, H, [[0, '#1a1a2e'], [1, '#0f0f23']]);

  // Title text
  g.fillStyle = '#ffd700';
  g.font = 'bold 64px "Barlow SC"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Family Dinner', W/2, H/2 - 60);

  g.fillStyle = '#fff';
  g.font = '32px "Barlow SC"';
  g.fillText('ご馳走様でした', W/2, H/2 + 30);

  // Small family silhouette
  g.save();
  g.translate(W/2 - 100, H/2 + 120);
  g.scale(0.5, 0.5);
  drawBoy(g, 0, 0, 1, t, 'happy', 0);
  drawMother(g, 120, -20, 1, t);
  drawFather(g, 240, 0, 1, t);
  g.restore();
}