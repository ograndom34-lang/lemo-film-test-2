// Family Dinner - 5s 80s Cel Anime (proper demo-style implementation)
import { W, H, canvas, path, cel, ribbon, flutter, hex, mix, rgba, rng, hash, airbrush, vgrad, LWK } from './cel.js';
import { makePost } from './post.js';
import { shotAt, bar, BEAT, T, DUR, SHOTS, VO } from './story.js';
import { head80, EXPR } from './head80.js';
import { PAL } from './pal.js';
import { rain, speedLines, flare, lamp } from './fx.js';
import { celLayer } from './shots.js';
import { diningWallPlate, diningTablePlate, bowlPlate, drawLoop } from './bg.js';
import { hud, subSpans } from './hud.js';

// Ensure W/H are globally available for render closure
window.W = W; window.H = H;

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

// ===== PRE-RENDERED BACKGROUND PLATES (color + emissive pairs) =====
const A = {};
{
  // Warm dining room walls (color + emissive)
  const wall = diningWallPlate(3200, 1080, 1, 'warm');
  A.wallWarm = wall.c; A.wallWarmE = wall.e;

  // Night dining room walls (for establish shot)
  const wallN = diningWallPlate(3200, 1080, 2, 'night');
  A.wallNight = wallN.c; A.wallNightE = wallN.e;

  // Table surface
  const table = diningTablePlate(2400, 600, 3);
  A.table = table.c; A.tableE = table.e;

  // Bowl for close-up
  const bowl = bowlPlate(400, 300);
  A.bowl = bowl.c; A.bowlE = bowl.e;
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

// Draw a character using head80 via celLayer (composites to both g and e)
function drawCharacter(S, char, x, y, scale, t, options = {}) {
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

  const expr = exprOverride || char.expr;
  const P = { ...char };

  celLayer(S, c => {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    head80(c, P, {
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
    c.restore();
  });
}

// ===== SHOT 1: ESTABLISH (0.0-1.5s) - Crane down into dining room =====
function drawEstablish({ t, lt, u, g, e, A }) {
  // Crane down: start showing wall top → pan down to table level
  const craneK = Math.min(1, u * 1.3); // reaches table by u ~0.77
  const panY = -300 + craneK * 900; // from -300 to +600

  // Wall background (parallax: wall moves slower)
  const wallOffset = -panY * 0.3;
  drawLoop(g, A.wallWarm, A.wallWarm.width, wallOffset, panY);
  drawLoop(e, A.wallWarmE, A.wallWarmE.width, wallOffset, panY);

  // Table in foreground (moves faster = closer)
  const tableY = 600 + panY * 1.2;
  if (tableY < H + 100 && tableY > -200) {
    drawLoop(g, A.table, A.table.width, -panY * 1.5, tableY);
    drawLoop(e, A.tableE, A.tableE.width, -panY * 1.5, tableY);
  }

  // Family at table (small, held drawings - only steam cycles)
  // Use celLayer so they occlude the emissive layer
  const familyScale = 0.5;
  const fy = 700 + panY;
  if (fy < H + 200 && fy > -200) {
    drawCharacter({ g, e }, CHARACTERS.boy, 540 - 220, fy, familyScale, t, { exprOverride: 'smile' });
    drawCharacter({ g, e }, CHARACTERS.mother, 540 + 50, fy - 20, familyScale, t, { exprOverride: 'smile' });
    drawCharacter({ g, e }, CHARACTERS.father, 540 + 320, fy, familyScale, t, { exprOverride: 'neutral' });
  }

  drawSteam(g, 540, fy + 100, t);
}

// ===== SHOT 2: CLOSEUP BOY EATING (1.5-4.0s, 2.5s) =====
function drawCloseupBoy({ t, lt, u, g, e, A }) {
  // Warm wall background (static for close-up)
  vgrad(g, 0, 0, W, H, [[0, '#3d2817'], [0.5, '#4a3018'], [1, '#2a1a0f']]);
  vgrad(e, 0, 0, W, H, [[0, 'rgba(255,170,0,0.15)'], [1, 'rgba(0,0,0,0)']]);

  // Lantern light sweep on emissive (light-band native move)
  const sweepX = 200 + u * 680;
  airbrush(e, sweepX, 300, 300, 150, '#ffaa00', 0.3, 0.5);
  airbrush(g, sweepX, 300, 300, 150, '#ffaa00', 0.1, 0.5);

  // Eating animation timing
  let exprOverride = 'smile';
  let mouthOpen = 0;
  let blink = false;

  if (lt < 0.5) {
    exprOverride = 'neutral'; mouthOpen = 0;
  } else if (lt < 1.3) {
    const chewPhase = Math.floor((lt - 0.5) * 8) % 3;
    exprOverride = 'smileopen';
    mouthOpen = chewPhase === 0 ? 0.6 : (chewPhase === 1 ? 0.9 : 0.3);
  } else if (lt < 2.0) {
    exprOverride = 'smileopen'; mouthOpen = 0;
    if (lt > 1.5 && lt < 1.625) blink = true;
  } else {
    exprOverride = 'smile'; mouthOpen = 0;
  }

  // Boy large in frame (close-up) - use celLayer for proper occlusion
  drawCharacter({ g, e }, CHARACTERS.boy, 540, 700, 2.5, t, { exprOverride, mouthOpen, blink, ph: (t * 6) % 1 });

  // Bowl in foreground (below face) - draw directly for precise control
  g.save(); e.save();
  g.translate(540, 1500); e.translate(540, 1500);

  // Bowl (color)
  const bowlPts = [[-80, 0], [-60, -120], [60, -120], [80, 0]];
  cel(g, bowlPts, { f: '#f5f5f5', s: '#ddd', so: [3, 4], h: '#fff', ho: [-3, -4], l: '#aaa', lw: 3 });
  // Bowl (emissive - subtle rim)
  cel(e, bowlPts, { f: 'rgba(255,255,255,0.08)', so: [0, 0] });

  // Rice in bowl
  g.fillStyle = '#fff';
  g.beginPath(); g.ellipse(0, -70, 55, 30, 0, 0, Math.PI * 2); g.fill();

  // CHOPSTICKS ANIMATION
  if (lt < 1.3) {
    const progress = Math.min(1, lt / 1.3);
    const easeOut = 1 - Math.pow(1 - progress, 3);

    const leftX = -120 + easeOut * 30;
    const leftY = -40 - easeOut * 50;
    const rightX = -80 + easeOut * 180;
    const rightY = -30 - easeOut * 60;

    // Rice grain between chopsticks
    if (lt > 0.3 && lt < 1.0) {
      const riceX = (leftX + rightX) / 2 + Math.sin(t * 20) * 2;
      const riceY = (leftY + rightY) / 2 - 15;
      g.fillStyle = '#fff';
      g.beginPath(); g.ellipse(riceX, riceY, 8, 5, 0, 0, Math.PI * 2); g.fill();
      // Emissive: hot rice glow
      e.fillStyle = 'rgba(255,255,200,0.6)';
      e.beginPath(); e.ellipse(riceX, riceY, 6, 4, 0, 0, Math.PI * 2); e.fill();
    }

    const stickOpts = { f: '#8b5a2b', s: '#5a3a1a', so: [2, 3], h: '#a8703a', ho: [-2, -3], l: '#4a2a1a', lw: 6 };
    // Left chopstick
    g.save(); e.save();
    g.translate(leftX, leftY); e.translate(leftX, leftY);
    g.rotate(-0.3); e.rotate(-0.3);
    cel(g, [[-4, 0], [-4, -150], [4, -150], [4, 0]], stickOpts);
    cel(e, [[-4, 0], [-4, -150], [4, -150], [4, 0]], { f: 'rgba(139,90,43,0.3)', so: [0,0] });
    g.restore(); e.restore();

    // Right chopstick
    g.save(); e.save();
    g.translate(rightX, rightY); e.translate(rightX, rightY);
    g.rotate(-0.25 + easeOut * 0.15); e.rotate(-0.25 + easeOut * 0.15);
    cel(g, [[-4, 0], [-4, -150], [4, -150], [4, 0]], stickOpts);
    cel(e, [[-4, 0], [-4, -150], [4, -150], [4, 0]], { f: 'rgba(139,90,43,0.3)', so: [0,0] });
    g.restore(); e.restore();
  } else {
    // Chopsticks resting
    const stickOpts = { f: '#8b5a2b', s: '#5a3a1a', so: [2, 3], h: '#a8703a', ho: [-2, -3], l: '#4a2a1a', lw: 6 };
    g.save(); e.save();
    g.translate(-130, -55); e.translate(-130, -55); g.rotate(-0.35); e.rotate(-0.35);
    cel(g, [[-4, 0], [-4, -150], [4, -150], [4, 0]], stickOpts);
    g.restore(); e.restore();
    g.save(); e.save();
    g.translate(-40, -40); e.translate(-40, -40); g.rotate(-0.2); e.rotate(-0.2);
    cel(g, [[-4, 0], [-4, -150], [4, -150], [4, 0]], stickOpts);
    g.restore(); e.restore();
  }

  g.restore(); e.restore();

  drawSteam(g, 540, 1450, t);
}

// ===== SHOT 3: FAMILY WIDE (4.0-5.0s) =====
function drawFamilyWide({ t, lt, u, g, e, A }) {
  // Wall background
  drawLoop(g, A.wallWarm, A.wallWarm.width, -t * 50, 0);
  drawLoop(e, A.wallWarmE, A.wallWarmE.width, -t * 50, 0);

  // Table
  drawLoop(g, A.table, A.table.width, -t * 100, 700);
  drawLoop(e, A.tableE, A.tableE.width, -t * 100, 700);

  // Lantern light sweep
  const sweepX = 200 + u * 680;
  airbrush(e, sweepX, 300, 300, 150, '#ffaa00', 0.3, 0.5);
  airbrush(g, sweepX, 300, 300, 150, '#ffaa00', 0.1, 0.5);

  // Lip flaps synced to voice
  const motherTalking = t >= 3.5 && t < 4.3;
  const motherChewPhase = motherTalking ? Math.floor((t - 3.5) * 8) % 3 : 0;
  const motherMouthOpen = motherTalking ? (motherChewPhase === 0 ? 0.5 : motherChewPhase === 1 ? 0.8 : 0.3) : 0;

  const boyTalking = t >= 2.0 && t < 2.8;
  const boyChewPhase = boyTalking ? Math.floor((t - 2.0) * 8) % 3 : 0;
  const boyMouthOpen = boyTalking ? (boyChewPhase === 0 ? 0.6 : boyChewPhase === 1 ? 0.9 : 0.3) : 0.2;

  drawCharacter({ g, e }, CHARACTERS.boy, 300, 1150, 1.0, t, {
    exprOverride: boyTalking ? 'smileopen' : 'smile',
    mouthOpen: boyMouthOpen,
    ph: (t * 6) % 1
  });
  drawCharacter({ g, e }, CHARACTERS.mother, 540, 1120, 1.0, t, {
    exprOverride: 'smile',
    mouthOpen: motherMouthOpen,
    ph: (t * 6) % 1
  });
  drawCharacter({ g, e }, CHARACTERS.father, 780, 1150, 1.0, t, {
    exprOverride: 'neutral',
    mouthOpen: 0,
    ph: (t * 6) % 1
  });
}

// ===== SHOT 4: ENDCARD (4.0-5.0s) =====
function drawEndcard({ t, lt, u, g, e, A }) {
  vgrad(g, 0, 0, W, H, [[0, '#1a1a2e'], [1, '#0f0f23']]);
  vgrad(e, 0, 0, W, H, [[0, '#000'], [1, '#000']]);

  g.fillStyle = '#ffd700';
  g.font = 'bold 64px "Barlow SC"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Family Dinner', W/2, H/2 - 60);

  g.fillStyle = '#fff';
  g.font = '32px "Barlow SC"';
  g.fillText('ご馳走様でした', W/2, H/2 + 30);

  g.save(); e.save();
  g.translate(W/2 - 100, H/2 + 120); e.translate(W/2 - 100, H/2 + 120);
  g.scale(0.5, 0.5); e.scale(0.5, 0.5);
  drawCharacter({ g, e }, CHARACTERS.boy, 0, 0, 1, t, { exprOverride: 'smile' });
  drawCharacter({ g, e }, CHARACTERS.mother, 120, -20, 1, t, { exprOverride: 'smile' });
  drawCharacter({ g, e }, CHARACTERS.father, 240, 0, 1, t, { exprOverride: 'neutral' });
  g.restore(); e.restore();
}

// ===== STEAM (on both layers) =====
function drawSteam(g, x, y, t) {
  for (let i = 0; i < 4; i++) {
    const phase = (t * 0.5 + i * 0.8) % 1;
    const steamY = y - phase * 80;
    const steamX = x - 30 + i * 20 + Math.sin(t * 2 + i) * 5;
    const alpha = (1 - phase) * 0.3;
    g.fillStyle = rgba('#fff', alpha);
    g.beginPath(); g.ellipse(steamX, steamY, 10 + phase * 15, 20, 0, 0, Math.PI * 2); g.fill();
    // Emissive steam
    e.fillStyle = rgba('#fff', alpha * 0.5);
    e.beginPath(); e.ellipse(steamX, steamY, 10 + phase * 15, 20, 0, 0, Math.PI * 2); e.fill();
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

  // CRT params matching demo's restrained setting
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