// main.js — Sci-Fi Sitcom Toon: "Walk to School" (5s)
// Acting per shot, cameras, wipes, tags, subtitles, title, end card
import { W, H, canvas, path, cel, ribbon, flutter, hex, mix, rgba, rng, hash, airbrush, vgrad, LWK } from './cel.js';
import { makePost } from './post.js';
import { shotAt, q12, q8, T, DUR, SHOTS, VO, EV, subSpan, wipeProgress, worldAt, shake } from './story.js';
import { chars, setPalette, boilDrawingIdx, drawBoy, drawAI, drawPortal, drawSidewalk, drawSky } from './chars.js';
// drawPortal is imported from chars.js
import { drawWorldTag } from './worlds.js';
import { hud, subSpans } from './hud.js';

// Canvas setup
const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H);
const [gc, e] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const [ovc, ov] = canvas(W, H);   // subtitle layer

// Fonts
await document.fonts.load('600 50px "Baloo 2"');
await document.fonts.load('800 20px "VT323"');
await document.fonts.load('bold 48px "Bungee"');

// Camera
let camX = 0, camY = 0;
let camScale = 1;
let camShake = [0, 0];

// Portal wipe state
let portalOpen = 0;
let portalWipe = 0;
let portalTargetWorld = null;

// Subtitles
let DURS = {};
try { const r = await fetch('voice/dur.json'); if (r.ok) DURS = await r.json(); } catch (x) { }
const SPANS = subSpans(DURS);

// ===== SHOT FUNCTIONS =====

function drawWalk({ t, lt, u, g, e, A }) {
  // World: street
  setPalette('street');
  const P = chars.P();

  // Camera follows boy
  const walkSpeed = 200; // px/s
  camX = -300 + t * walkSpeed;
  camY = 0;

  // Apply camera transform
  g.save(); e.save();
  g.translate(-camX + W / 2, -camY + H / 2);
  e.translate(-camX + W / 2, -camY + H / 2);

  // Sky bands
  drawSky(g, W * 3, H);
  // Emissive: sky glow
  vgrad(e, 0, 0, W * 3, H * 0.4, [[0, 'rgba(167,195,177,0.3)'], [1, 'rgba(0,0,0,0)']]);

  // Sidewalk tiles (parallax)
  drawSidewalk(g, camX, camY, W * 3, H);

  // Draw boy walking
  const walkPhase = t * 4; // 4 cycles per second
  const legSwing = Math.sin(walkPhase * TAU) * 0.6;
  const armSwing = Math.sin(walkPhase * TAU + Math.PI) * 0.4;
  const bob = Math.sin(walkPhase * 2 * TAU) * 2;
  const squash = 1 + Math.abs(Math.sin(walkPhase * 2 * TAU)) * 0.02;

  chars.drawBoy(g, 100 + t * walkSpeed, H / 2 + 50 + bob, 1.0, t, {
    walkPhase, legSwing, armSwing, squash,
    expr: 'deadpan',
    mouthOpen: 0,
    blink: (Math.floor(t * 8) % 60) === 0, // blink every ~7.5s
    lookDir: 1
  });

  // Draw AI orb floating beside boy
  chars.drawAI(g, 100 + t * walkSpeed - 60, H / 2 - 20 + bob * 0.5 + Math.sin(t * 3) * 4, 1.0, t, {
    expr: 'nervous',
    blink: (Math.floor(t * 8 + 30) % 40) === 0,
    pulse: Math.sin(t * 4) * 0.1,
    orbit: t
  });

  // World tag
  drawWorldTag(g, 'street', t);

  g.restore(); e.restore();
}

function drawPortalShot({ t, lt, u, g, e, A }) {
  // Portal shot: rush zoom into portal → swirl wipe
  const P = chars.P();

  // Camera: rush zoom
  const zoomEase = Math.min(1, lt / 0.3);
  camScale = 1 + zoomEase * 3;

  g.save(); e.save();
  g.translate(W / 2, H / 2);
  g.scale(camScale, camScale);
  g.translate(-W / 2, -H / 2);
  e.translate(W / 2, H / 2);
  e.scale(camScale, camScale);
  e.translate(-W / 2, -H / 2);

  // World transition: street → portal green wash
  const portalProgress = Math.min(1, lt / 0.5);
  portalOpen = portalProgress;

  // Draw street background (fading)
  if (portalProgress < 0.8) {
    setPalette('street');
    g.globalAlpha = 1 - portalProgress;
    drawSky(g, W * 3, H);
    drawSidewalk(g, 0, 0, W * 3, H);
    g.globalAlpha = 1;
  }

  // Portal green wash (on emissive layer)
  if (portalProgress > 0) {
    const wash = P.portal.wash.replace('0.2', (0.2 * portalProgress).toFixed(2));
    e.fillStyle = wash;
    e.fillRect(0, 0, W, H);
  }

  // Draw portal device in boy's hand (zoom center)
  chars.drawPortal(g, W / 2, H / 2, 1, t, portalProgress);

  // Boy and AI reacting
  if (portalProgress < 0.5) {
    chars.drawBoy(g, W / 2 - 80, H / 2 + 60, 0.8, t, {
      expr: 'deadpan', mouthOpen: 0, blink: false, lookDir: 1
    });
    chars.drawAI(g, W / 2 + 40, H / 2 + 20, 0.8, t, {
      expr: 'nervous', blink: false, pulse: 0.2, orbit: t
    });
  }

  // Swirl wipe progress
  portalWipe = Math.min(1, (lt - 0.5) / 0.5);

  g.restore(); e.restore();
}

function drawSchool({ t, lt, u, g, e, A }) {
  // World: school (suspiciously normal)
  setPalette('school');
  const P = chars.P();

  // Camera: static, slight shake on "late"
  const sh = shake(t);
  camX = sh[0];
  camY = sh[1];

  g.save(); e.save();
  g.translate(-camX + W / 2, -camY + H / 2);
  e.translate(-camX + W / 2, -camY + H / 2);

  // Sky bands (beige/brown)
  drawSky(g, W * 3, H);
  drawSidewalk(g, 0, 0, W * 3, H);

  // School building silhouette (flat)
  g.fillStyle = mix(P.ground, '#000', 0.2);
  g.fillRect(100, H * 0.3, W * 3 - 200, H * 0.7);

  // World tag (with anomaly warning)
  drawWorldTag(g, 'school', t);

  // Boy and AI at school entrance
  chars.drawBoy(g, W / 2 - 40, H / 2 + 40, 1.0, t, {
    expr: 'deadpan',
    mouthOpen: t >= 4.3 && t < 4.7 ? 0.3 : 0,
    blink: (Math.floor(t * 8) % 80) === 0,
    lookDir: 1
  });
  chars.drawAI(g, W / 2 + 60, H / 2 + 10, 1.0, t, {
    expr: 'nervous',
    blink: false,
    pulse: 0,
    orbit: 0
  });

  g.restore(); e.restore();
}

// Shot router
const SHOT_FNS = {
  walk: drawWalk,
  portal: drawPortalShot,
  school: drawSchool
};

// ===== TITLE CARD =====
function drawTitle(g, t) {
  // Title: "Walk to School" - chunky block letters (Bungee), cream with magenta offset shadow
  // Pop in on 12fps steps on music downbeat (t=3.0)
  if (t < 3.0) return;

  const progress = Math.min(1, (t - 3.0) / 0.5);
  const steps = Math.floor(progress * 12) / 12; // 12fps steps

  g.save();
  g.translate(W / 2, H / 2 - 40);

  const text = 'WALK TO SCHOOL';
  g.font = 'bold 64px "Bungee"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';

  // Magenta offset shadow
  g.fillStyle = '#ff2a40';
  for (let i = 0; i < text.length; i++) {
    const x = (i - text.length / 2) * 42;
    if (i < text.length * steps) g.fillText(text[i], x + 4, 4);
  }

  // Cream fill
  g.fillStyle = '#fff8e8';
  for (let i = 0; i < text.length; i++) {
    const x = (i - text.length / 2) * 42;
    if (i < text.length * steps) g.fillText(text[i], x, 0);
  }

  // Thick ink outline
  g.strokeStyle = '#1b1422';
  g.lineWidth = 5;
  g.lineJoin = 'round';
  for (let i = 0; i < text.length; i++) {
    const x = (i - text.length / 2) * 42;
    if (i < text.length * steps) g.strokeText(text[i], x, 0);
  }

  // Cyan orbit ring with backpack
  const ringProgress = Math.min(1, (t - 3.0) / 1.0);
  if (ringProgress > 0) {
    g.save();
    g.rotate(ringProgress * TAU * 0.5 - 0.3);
    g.strokeStyle = '#35e7ff';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(0, 0, 120, 60, 0, 0, Math.PI * 2);
    g.stroke();
    // Backpack on ring
    const bpAngle = ringProgress * TAU * 2;
    const bx = Math.cos(bpAngle) * 120, by = Math.sin(bpAngle) * 60;
    g.fillStyle = '#c47a5c';
    g.beginPath(); g.ellipse(bx, by, 16, 20, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  g.restore();
}

// ===== END CARD =====
function drawEndcard(g, t) {
  if (t < 4.8) return;

  g.fillStyle = '#2a1030';
  g.fillRect(0, 0, W, H);

  // Slow dimmed portal
  const prog = (t - 4.8) / 0.5;
  g.save();
  g.translate(W / 2, H / 2);
  g.globalAlpha = 1 - prog * 0.5;
  chars.drawPortal(g, 0, 0, 0.5, t, 0.3 * (1 - prog));
  g.restore();

  // Title
  g.fillStyle = '#fff8e8';
  g.font = 'bold 48px "Bungee"';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('Walk to School', W / 2, H / 2 - 40);

  // Style name
  g.font = '20px "VT323"';
  g.fillStyle = '#8a86a8';
  g.fillText('Sci-Fi Sitcom Toon', W / 2, H / 2 + 20);

  // Credits
  g.font = '16px "VT323"';
  g.fillStyle = '#6a6688';
  g.fillText('Boy: am_onyx  AI: am_eric  Music: synthesized  Engine: toon.js', W / 2, H / 2 + 60);
}

// ===== SUBTITLES (HUD) =====
function drawSubtitles(c, t, spans) {
  c.clearRect(0, 0, W, H);
  if (t >= T.end) return;

  const active = spans.find(s => t >= s.a && t < s.b);
  if (!active) return;

  const speakerColor = active.who === 'AI' ? '#3fd93a' : '#4a90d9';
  const y = H - 110;
  const padding = 24;
  const maxW = W * 0.85;

  c.save();
  c.font = 'ExtraBold 50px "Baloo 2"';
  c.textBaseline = 'bottom';

  // Measure text
  const text = active.text;
  const tw = c.measureText(text).width;
  const wrapped = tw > maxW;
  const lines = wrapped ? [text.slice(0, Math.ceil(text.length / 2)), text.slice(Math.ceil(text.length / 2))] : [text];
  const lineH = 58;

  const blockH = lines.length * lineH + padding * 2;
  const blockY = y - blockH;
  const blockX = (W - Math.min(maxW, tw)) / 2;

  // Speaker pill (boiling outline)
  const pillW = 80, pillH = 32;
  const pillX = blockX - pillW - 12;
  const pillY = blockY + (blockH - pillH) / 2;

  // Boiling pill
  const drawIdx = boilDrawingIdx(t);
  const boil = (x, y) => {
    const n1 = Math.sin(x * 0.03 + y * 0.05 + drawIdx * 2.1 + t * 0.1) * 1.7;
    const n2 = Math.sin(x * 0.07 - y * 0.04 + drawIdx * 1.7 - t * 0.13) * 1.7 * 0.6;
    return [n1, n2];
  };

  // Pill background
  c.fillStyle = 'rgba(7,18,26,0.78)';
  c.beginPath();
  const bx = pillX + boil(pillX, pillY)[0];
  const by = pillY + boil(pillX, pillY)[1];
  c.roundRect(bx, by, pillW, pillH, 8);
  c.fill();

  // Pill outline (boiling)
  c.strokeStyle = speakerColor;
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(bx + boil(bx, by)[0], by + boil(bx, by)[1], pillW, pillH, 8);
  c.stroke();

  // Pill text
  c.fillStyle = speakerColor;
  c.font = '700 22px "Baloo 2"';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(active.who === 'AI' ? 'AI' : 'BOY', pillX + pillW / 2, pillY + pillH / 2 + 1);

  // Subtitle text (white with thick black outline)
  c.textAlign = 'left';
  c.textBaseline = 'bottom';
  c.font = 'ExtraBold 50px "Baloo 2"';

  for (let i = 0; i < lines.length; i++) {
    const lx = blockX;
    const ly = blockY + padding + (i + 1) * lineH;

    // Black outline (boiling)
    c.strokeStyle = '#1b1422';
    c.lineWidth = 11;
    c.lineJoin = 'round';
    c.strokeText(lines[i], lx + boil(lx, ly)[0], ly + boil(lx, ly)[1]);

    // White fill
    c.fillStyle = i === 0 ? '#ffffff' : 'rgba(255,255,255,0.7)'; // older line dims
    c.fillText(lines[i], lx, ly);
  }

  c.restore();
}

// ===== MAIN RENDER LOOP =====
function render(t) {
  // Reset
  for (const x of [g, e]) {
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    x.filter = 'none';
  }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  e.fillStyle = '#000'; e.fillRect(0, 0, W, H);

  const fr = Math.round(t * 24);
  let over = {};

  // Current shot
  const st = shotAt(t);
  const [t0, t1, name] = st;
  const fn = SHOT_FNS[name];
  if (fn) over = fn({ t, lt: t - t0, u: (t - t0) / (t1 - t0), g, e, A: {} }) || {};

  // Title / End card
  drawTitle(g, t);
  drawEndcard(g, t);

  // Subtitles
  drawSubtitles(ov, t, SPANS);

  // CRT post (restrained)
  const crt = { power: Math.min(1, t / .6), track: 0 };
  post.render(sc, gc, fr, ovc, qs.get('raw') ? { bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1, tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1 } : { ...crt, ...over });
}

// ===== EVENTS =====
window.EV = EV;
window.render = render;
window.DUR = DUR;
window.POST = post;
render(parseFloat(qs.get('t') ?? '0'));
window.READY = true;