// Family Dinner - 5s 80s Cel Anime (proper implementation per TREATMENT.md)
import { W, H, canvas, path, cel, ribbon, flutter, hex, mix, rgba, rng, hash, airbrush, vgrad, LWK } from './cel.js';
import { makePost } from './post.js';
import { shotAt, bar, BEAT, T, DUR, SHOTS, VO } from './story.js';
import { head80, EXPR } from './head80.js';
import { PAL } from './pal.js';
import { rain, speedLines, flare, lamp } from './fx.js';
import { hud, subSpans } from './hud.js';

// Ensure W/H are globally available for render closure
window.W = W; window.H = H;

// Local celLayer (from shots.js) - draws on offscreen canvas, pastes to picture & glow
const [LC, LG] = canvas(W, H), [MC, MG] = canvas(W, H);
function celLayer(S, fn, o = {}) {
  LG.setTransform(1, 0, 0, 1, 0, 0); LG.clearRect(0, 0, W, H); LG.globalAlpha = 1; LG.filter = 'none';
  fn(LG);
  S.g.save(); if (o.alpha != null) S.g.globalAlpha = o.alpha; S.g.drawImage(LC, 0, 0); S.g.restore();
  if (o.occlude !== false) {
    MG.setTransform(1, 0, 0, 1, 0, 0); MG.globalCompositeOperation = 'source-over'; MG.clearRect(0, 0, W, H); MG.drawImage(LC, 0, 0);
    MG.globalCompositeOperation = 'source-in'; MG.fillStyle = o.occCol || '#000'; MG.fillRect(0, 0, W, H); MG.globalCompositeOperation = 'source-over';
    S.e.save(); S.e.globalAlpha = o.occA ?? 1; S.e.drawImage(MC, 0, 0); S.e.restore();
  }
  return LC;
}

const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H);
const [gc, e] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const [ovc, ov] = canvas(W, H);

// Load all fonts used by this style (match demo's main.js) - with timeout
async function loadFont(font, text) {
  await Promise.race([
    document.fonts.load(font, text).catch(() => {}),
    new Promise(r => setTimeout(r, 5000))
  ]);
}
await loadFont('60px "Dela Gothic One"', '喫茶ホテルラーメンカラオケ薬局洋菓子ネオン書店中華ビデオシティ・ライツ');
await loadFont('italic 800 56px Kanit');
await loadFont('italic 900 56px Kanit');
await loadFont('500 40px "Barlow SC"');
await loadFont('600 40px "Barlow SC"');
await loadFont('700 40px "Barlow SC"');

// Pre-rendered background plates
const A = {};
{
  // Night dining room - dark blue gradient with window glow
  const [c1, g1] = canvas(3200, 1080);
  vgrad(g1, 0, 0, 3200, 1080, [[0, '#0a0a1a'], [0.5, '#0f0f2a'], [1, '#080818']]);
  const R1 = rng(123);
  for (let i = 0; i < 16; i++) {
    const x = 150 + i * 200 + R1() * 80;
    const y = 80 + (i % 3) * 120 + R1() * 40;
    const r = 40 + R1() * 60;
    airbrush(g1, x, y, r, r, ['#ff2a40', '#35e7ff', '#ffd23f', '#b36bff', '#ff5a3c'][i % 5], 0.25, 0.5);
  }
  A.roomNight = c1;

  // Warm dining room - amber/orange tones
  const [c2, g2] = canvas(3200, 1080);
  vgrad(g2, 0, 0, 3200, 1080, [[0, '#2a1010'], [0.5, '#3a1a10'], [1, '#1a0808']]);
  const R2 = rng(456);
  for (let i = 0; i < 16; i++) {
    const x = 150 + i * 200 + R2() * 80;
    const y = 80 + (i % 3) * 120 + R2() * 40;
    const r = 40 + R2() * 60;
    airbrush(g2, x, y, r, r, ['#ffaa00', '#ff6a3c', '#ff2a40', '#ffd23f', '#ff8ad8'][i % 5], 0.3, 0.5);
  }
  A.roomWarm = c2;

  // Table surface
  const [c3, g3] = canvas(2000, 600);
  vgrad(g3, 0, 0, 2000, 600, [[0, '#3d2817'], [1, '#2a1a0f']]);
  g3.strokeStyle = '#5d3a1f';
  g3.lineWidth = 4;
  g3.beginPath(); g3.moveTo(0, 0); g3.lineTo(2000, 0); g3.stroke();
  A.table = c3;
}

const SHOTS_FN = {
  establish: drawEstablish,
  closeup_boy: drawCloseupBoy,
  family_wide: drawFamilyWide,
  endcard: drawEndcard
};

let DURS = {};
try { const r = await fetch('voice/dur.json'); if (r.ok) DURS = await r.json(); } catch (x) { }
const SPANS = subSpans(DURS);

// ===== CHARACTERS using head80 with PAL.night base =====
const CHARACTERS = {
  boy: {
    ...PAL.night,
    hair: { ...PAL.night.hair, f: '#1a0f0f', s: '#0a0505', h: '#2a1a1a', l: '#0a0505' },
    skin: { ...PAL.night.skin, f: '#fdd9b5', s: '#e0b890', h: '#ffe8d0', l: '#8b5a2b' },
    eye: { ...PAL.night.eye, f: '#4a90d9', s: '#1a2b4a', l: '#2a4a6a', h: '#7ad0ff' },
    jacket: { ...PAL.night.jacket, f: '#3d2817', s: '#2a1a0f', h: '#4d3827', l: '#2a1a0f' },
    magenta: { ...PAL.night.magenta, f: '#ff2a40', s: '#8a1a2a', l: '#8a1a2a' },
    expr: 'smile',
    look: [0, 0],
    view: 'q'
  },
  mother: {
    ...PAL.night,
    hair: { ...PAL.night.hair, f: '#3d2817', s: '#2a1a0f', h: '#4d3827', l: '#2a1a0f' },
    skin: { ...PAL.night.skin },
    eye: { ...PAL.night.eye, f: '#8fbc8f', s: '#2a5a2a', l: '#3a6a3a', h: '#a8d0a8' },
    jacket: { ...PAL.night.jacket, f: '#4a3018', s: '#352010', h: '#5a4028', l: '#3a2a1a' },
    magenta: { ...PAL.night.magenta, f: '#ff6ad0', s: '#8a3a5a', l: '#8a3a5a' },
    expr: 'smile',
    look: [0, 0],
    view: 'q'
  },
  father: {
    ...PAL.night,
    hair: { ...PAL.night.hair, f: '#1a1a1a', s: '#0a0a0a', h: '#2a2a2a', l: '#0a0a0a' },
    skin: { ...PAL.night.skin },
    eye: { ...PAL.night.eye },
    jacket: { ...PAL.night.jacket, f: '#1a1a1a', s: '#0a0a0a', h: '#2a2a2a', l: '#0a0a0a' },
    magenta: { ...PAL.night.magenta },
    expr: 'neutral',
    look: [0, 0],
    view: 'q'
  }
};

// Draw a character using head80
function drawCharacter(g, char, x, y, scale, t, options = {}) {
  const {
    exprOverride,
    mouthOpen = 0,
    blink = false,
    ph = (t * 6) % 1,
    wind = 0.2,
    ponytail = false,
    headset = false,
    body = false,
    neck = false
  } = options;

  g.save();
  g.translate(x, y);
  g.scale(scale, scale);

  const expr = exprOverride || char.expr;
  const P = { ...char };

  head80(g, P, {
    view: char.view,
    expr: blink ? 'closed' : expr,
    look: char.look,
    open: mouthOpen > 0.5 ? 0.8 : (expr === 'smileopen' ? 0.74 : undefined),
    mouth: mouthOpen > 0.5 ? 'talk' : (expr === 'smile' || expr === 'smileopen' ? 'smile' : 'closed'),
    lid: expr === 'smileopen' ? -0.1 : undefined,
    ph: ph,
    wind: wind,
    ponytail: ponytail,
    headset: headset,
    body: body,
    neck: neck,
    detail: true
  });

  g.restore();
}

// ===== SHOT 1: ESTABLISH (0.0-1.5s) =====
function drawEstablish({ t, lt, u, g, e, A }) {
  // Crane down: start high (night city) → pan down to dining room
  const craneProgress = Math.min(1, u * 1.2); // reaches bottom by u=0.83
  const panY = -400 + craneProgress * 800; // from -400 to +400

  g.save();
  g.translate(-200, panY - 100);
  g.drawImage(A.roomWarm, 0, 0);
  g.restore();

  // Table in foreground (perspective)
  g.save();
  g.translate(540, 1400);
  g.scale(1.2, 1.2);
  drawTable(g, t);
  g.restore();

  // Family at table (small, held drawings - only steam cycles)
  drawCharacter(g, CHARACTERS.boy, 540 - 200, 1200, 0.6, t, { exprOverride: 'smile' });
  drawCharacter(g, CHARACTERS.mother, 540 + 50, 1180, 0.6, t, { exprOverride: 'smile' });
  drawCharacter(g, CHARACTERS.father, 540 + 300, 1200, 0.6, t, { exprOverride: 'neutral' });

  drawSteam(g, 540, 1300, t);
}

// ===== SHOT 2: CLOSEUP BOY EATING (1.5-4.0s, 2.5s) =====
function drawCloseupBoy({ t, lt, u, g, e, A }) {
  // Warm dining room background
  vgrad(g, 0, 0, W, H, [[0, '#3d2817'], [1, '#2a1a0f']]);

  // Eating animation timing (12fps character = 8 frames per second)
  // lt = local time within shot (0 to 2.5s)
  // Phase 1 (0-0.5s): chopsticks pick rice
  // Phase 2 (0.5-1.3s): rice to mouth, chew
  // Phase 3 (1.3-2.0s): swallow, satisfied
  // Phase 4 (2.0-2.5s): hold peak

  let exprOverride = 'smile';
  let mouthOpen = 0;
  let blink = false;

  if (lt < 0.5) {
    // Chopsticks picking up rice
    exprOverride = 'neutral';
    mouthOpen = 0;
  } else if (lt < 1.3) {
    // Rice traveling to mouth, chewing
    const chewPhase = Math.floor((lt - 0.5) * 8) % 3; // 8fps lip flap, 3 shapes
    exprOverride = 'smileopen';
    mouthOpen = chewPhase === 0 ? 0.6 : (chewPhase === 1 ? 0.9 : 0.3);
  } else if (lt < 2.0) {
    // Swallow, satisfied
    exprOverride = 'smileopen';
    mouthOpen = 0;
    // Blink at ~1.5s (one 8fps frame = 0.125s)
    if (lt > 1.5 && lt < 1.625) blink = true;
  } else {
    // Hold peak - satisfied smile
    exprOverride = 'smile';
    mouthOpen = 0;
  }

  // Boy large in frame (close-up)
  drawCharacter(g, CHARACTERS.boy, 540, 800, 2.2, t, { exprOverride, mouthOpen, blink, ph: (t * 6) % 1 });

  // Bowl in foreground (below face)
  g.save();
  g.translate(540, 1500);
  const bowlPts = [[-70, 0], [-55, -100], [55, -100], [70, 0]];
  cel(g, bowlPts, { f: '#f5f5f5', s: '#ddd', so: [2, 3], h: '#fff', ho: [-2, -3], l: '#aaa', lw: 2.5 });
  // Rice in bowl
  g.fillStyle = '#fff';
  g.beginPath(); g.ellipse(0, -55, 45, 25, 0, 0, Math.PI * 2); g.fill();

  // CHOPSTICKS ANIMATION - the key visual
  const chopstickBaseX = -100;
  const chopstickBaseY = -30;
  const chopstickTipY = -85;

  if (lt < 1.3) {
    // Chopsticks animated: pick rice, move to mouth
    const progress = Math.min(1, lt / 1.3);
    const easeOut = 1 - Math.pow(1 - progress, 3);

    // Left chopstick (stationary-ish)
    const leftX = chopstickBaseX + easeOut * 20;
    const leftY = chopstickBaseY - easeOut * 40;

    // Right chopstick (moving)
    const rightX = chopstickBaseX + 20 + easeOut * 140;
    const rightY = chopstickBaseY - easeOut * 55;

    // Rice grain between chopsticks (when picking up)
    if (lt > 0.3 && lt < 1.0) {
      const riceX = (leftX + rightX) / 2 + Math.sin(t * 20) * 2;
      const riceY = (leftY + rightY) / 2 - 10;
      g.fillStyle = '#fff';
      g.beginPath(); g.ellipse(riceX, riceY, 6, 4, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#ddd'; g.lineWidth = 1; g.stroke();
    }

    // Draw chopsticks with cel shading
    const stickOpts = { f: '#8b5a2b', s: '#5a3a1a', so: [1, 2], h: '#a8703a', ho: [-1, -2], l: '#4a2a1a', lw: 5 };
    // Left chopstick
    g.save(); g.translate(leftX, leftY); g.rotate(-0.3);
    cel(g, [[-3, 0], [-3, -120], [3, -120], [3, 0]], stickOpts);
    g.restore();
    // Right chopstick
    g.save(); g.translate(rightX, rightY); g.rotate(-0.25 + easeOut * 0.15);
    cel(g, [[-3, 0], [-3, -120], [3, -120], [3, 0]], stickOpts);
    g.restore();
  } else {
    // Chopsticks resting on bowl rim
    const stickOpts = { f: '#8b5a2b', s: '#5a3a1a', so: [1, 2], h: '#a8703a', ho: [-1, -2], l: '#4a2a1a', lw: 5 };
    g.save(); g.translate(chopstickBaseX - 10, chopstickBaseY - 15); g.rotate(-0.35);
    cel(g, [[-3, 0], [-3, -120], [3, -120], [3, 0]], stickOpts);
    g.restore();
    g.save(); g.translate(chopstickBaseX + 40, chopstickBaseY - 10); g.rotate(-0.2);
    cel(g, [[-3, 0], [-3, -120], [3, -120], [3, 0]], stickOpts);
    g.restore();
  }

  g.restore();

  drawSteam(g, 540, 1450, t);
}

// ===== SHOT 3: FAMILY WIDE (4.0-5.0s) =====
function drawFamilyWide({ t, lt, u, g, e, A }) {
  g.save();
  g.translate(-200, -100);
  g.drawImage(A.roomWarm, 0, 0);
  g.restore();

  g.save();
  g.translate(540, 1400);
  g.scale(1.3, 1.3);
  drawTable(g, t);
  g.restore();

  // Lip flap for mother's line at ~3.5s (lt = -0.5s in this shot, but VO at t=3.5)
  // Mother speaks at t=3.5 (which is lt=-0.5 in this shot, but we check global t)
  const motherTalking = t >= 3.5 && t < 4.3;
  const motherChewPhase = motherTalking ? Math.floor((t - 3.5) * 8) % 3 : 0;
  const motherMouthOpen = motherTalking ? (motherChewPhase === 0 ? 0.5 : motherChewPhase === 1 ? 0.8 : 0.3) : 0;

  const boyTalking = t >= 2.0 && t < 2.8;
  const boyChewPhase = boyTalking ? Math.floor((t - 2.0) * 8) % 3 : 0;
  const boyMouthOpen = boyTalking ? (boyChewPhase === 0 ? 0.6 : boyChewPhase === 1 ? 0.9 : 0.3) : 0.2;

  drawCharacter(g, CHARACTERS.boy, 300, 1150, 1.0, t, {
    exprOverride: boyTalking ? 'smileopen' : 'smile',
    mouthOpen: boyMouthOpen,
    ph: (t * 6) % 1
  });
  drawCharacter(g, CHARACTERS.mother, 540, 1120, 1.0, t, {
    exprOverride: 'smile',
    mouthOpen: motherMouthOpen,
    ph: (t * 6) % 1
  });
  drawCharacter(g, CHARACTERS.father, 780, 1150, 1.0, t, {
    exprOverride: 'neutral',
    mouthOpen: 0,
    ph: (t * 6) % 1
  });

  // Lantern light sweep (light-band native move)
  g.save();
  g.globalCompositeOperation = 'lighter';
  const sweepX = 200 + u * 680; // sweep across frame
  airbrush(g, sweepX, 400, 300, 150, '#ffaa00', 0.2, 0.5);
  g.restore();
}

// ===== SHOT 4: ENDCARD (4.0-5.0s, overlaps with shot 3 end) =====
function drawEndcard({ t, lt, u, g, e, A }) {
  vgrad(g, 0, 0, W, H, [[0, '#1a1a2e'], [1, '#0f0f23']]);

  g.fillStyle = '#ffd700';
  g.font = 'bold 64px "Barlow SC"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Family Dinner', W/2, H/2 - 60);

  g.fillStyle = '#fff';
  g.font = '32px "Barlow SC"';
  g.fillText('ご馳走様でした', W/2, H/2 + 30);

  g.save();
  g.translate(W/2 - 100, H/2 + 120);
  g.scale(0.5, 0.5);
  drawCharacter(g, CHARACTERS.boy, 0, 0, 1, t, { exprOverride: 'smile' });
  drawCharacter(g, CHARACTERS.mother, 120, -20, 1, t, { exprOverride: 'smile' });
  drawCharacter(g, CHARACTERS.father, 240, 0, 1, t, { exprOverride: 'neutral' });
  g.restore();
}

// ===== HELPERS =====
function drawTable(g, t) {
  vgrad(g, -400, -100, 800, 300, [[0, '#4a3018'], [1, '#352010']]);

  // Three bowls
  for (let i = 0; i < 3; i++) {
    const x = -200 + i * 200;
    const y = 0;
    const bowlPts = [[x - 35, y], [x - 30, y - 50], [x + 30, y - 50], [x + 35, y]];
    cel(g, bowlPts, { f: '#f5f5f5', s: '#ddd', so: [1, 2], h: '#fff', ho: [-1, -2], l: '#aaa', lw: 1.5 });
    g.fillStyle = '#fff';
    g.beginPath(); g.ellipse(x, y - 30, 25, 15, 0, 0, Math.PI * 2); g.fill();
  }

  // Side dishes
  const dishPts1 = [[-450, 20], [-440, -30], [-380, -30], [-390, 20]];
  cel(g, dishPts1, { f: '#8fbc8f', s: '#6b8e6b', so: [1, 2], h: '#a8d0a8', ho: [-1, -2], l: '#4a6a4a', lw: 1.5 });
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

// ===== RENDER LOOP =====
function render(t) {
  for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); e.fillStyle = '#000'; e.fillRect(0, 0, W, H);

  const fr = Math.round(t * 24);
  let over = {};

  const st = shotAt(t);
  const [t0, t1, name] = st;
  const fn = SHOTS_FN[qs.get('shot') || name];
  if (fn) over = fn({ t, lt: t - t0, u: (t - t0) / (t1 - t0), g, e, A, name }) || {};

  if (qs.get('nosub')) ov.clearRect(0, 0, W, H); else hud(ov, t, SPANS);

  const crt = { power: Math.min(1, t / .6), track: 0 };
  post.render(sc, gc, fr, ovc, qs.get('raw') ? { bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1, tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1 } : { ...crt, ...over });
}

// ===== EVENTS (for mix.py) =====
function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  add('crton', 0.02);
  add('clink', 1.2); add('clink', 1.8); add('clink', 2.4);
  add('slurp', 2.8, { v: 0.8 });
  add('chopstick', 3.2); add('chopstick', 3.6);
  return ev.sort((a, b) => a.t - b.t);
}
window.EV = events();
window.render = render;
window.DUR = DUR;
window.POST = post;
render(parseFloat(qs.get('t') ?? '1'));
window.READY = true;