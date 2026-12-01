// Family Dinner - 5s 80s Cel Anime test
import { W, H, canvas, path, cel, ribbon, flutter, hex, mix, rgba, rng, hash, airbrush, vgrad, LWK } from './cel.js';
import { makePost } from './post.js';
import { shotAt, bar, BEAT, T, DUR, SHOTS, VO } from './story.js';
import * as BG from './bg.js';
import * as SC from './scenes.js';
import { hud, subSpans } from './hud.js';

// Ensure W/H are globally available for render closure (CI workaround)
window.W = W; window.H = H;

const qs = new URLSearchParams(location.search);
const [sc, g] = canvas(W, H);
const [gc, e] = canvas(W, H);
const post = makePost(document.getElementById('gl'));
const [ovc, ov] = canvas(W, H);

// Load all fonts used by this style (match demo's main.js) - with timeout to prevent hanging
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

const A = {};
{
  // Simple dining room background plates
  const [c1, g1] = canvas(3200, 1080);
  vgrad(g1, 0, 0, 3200, 1080, [[0, '#1a1a2e'], [0.5, '#16213e'], [1, '#0f0f23']]);
  // Window with night city glow
  for (let i = 0; i < 12; i++) {
    const x = 200 + i * 250;
    const y = 100 + (i % 2) * 150;
    airbrush(g1, x, y, 60, 60, '#ffd700', 0.3, 0.5);
  }
  A.roomNight = c1;

  const [c2, g2] = canvas(3200, 1080);
  vgrad(g2, 0, 0, 3200, 1080, [[0, '#2d1b1b'], [0.5, '#3d2b2b'], [1, '#1a1010']]);
  for (let i = 0; i < 12; i++) {
    const x = 200 + i * 250;
    const y = 100 + (i % 2) * 150;
    airbrush(g2, x, y, 60, 60, '#ffaa00', 0.4, 0.5);
  }
  A.roomWarm = c2;
}

const SHOTS_FN = {
  establish: SC.establish,
  closeup_boy: SC.closeupBoy,
  family_wide: SC.familyWide,
  endcard: SC.endcard
};

let DURS = {};
try { const r = await fetch('voice/dur.json'); if (r.ok) DURS = await r.json(); } catch (x) { }
const SPANS = subSpans(DURS);

function render(t) {
  for (const x of [g, e]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.filter = 'none'; }
  g.fillStyle = '#000'; g.fillRect(0, 0, window.W, window.H); e.fillStyle = '#000'; e.fillRect(0, 0, window.W, window.H);

  const fr = Math.round(t * 24);
  let over = {};

  const st = shotAt(t);
  const [t0, t1, name] = st;
  const fn = SHOTS_FN[qs.get('shot') || name];
  if (fn) over = fn({ t, lt: t - t0, u: (t - t0) / (t1 - t0), g, e, A, name }) || {};

  if (qs.get('nosub')) ov.clearRect(0, 0, window.W, window.H); else hud(ov, t, SPANS);

  const crt = { power: Math.min(1, t / .6), track: 0 };
  post.render(sc, gc, fr, ovc, qs.get('raw') ? { bloom: 0, halo: 0, soft: 0, flick: 0, lift: 0, contrast: 0, fade: 0, sat: 1, tint: [1, 1, 1], scan: 0, grille: 0, bleed: 1, rshift: 0, glow: 0, corner: 0, noiseA: 0, power: 1, track: 0, expo: 1 } : { ...crt, ...over });
}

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