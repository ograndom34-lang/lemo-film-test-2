// Dining room backgrounds for cel-anime-80s
// Painted once at load time into color + emissive plate pairs
import { canvas, rng, rgba, mix, airbrush, vgrad, TAU, poly, path, cel, line } from './cel.js';

export const DINING_NEON = ['#ff6ad0', '#ffd23f', '#35e7ff', '#ff5a3c', '#b36bff', '#4dff9a'];

// Neon tube helper (color + emissive)
function neonText(g, e, txt, x, y, size, col, vertical = false, font = 'Dela Gothic One') {
  for (const [ctx, pass] of [[g, 0], [e, 1]]) {
    ctx.save(); ctx.font = `${size}px "${font}"`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const chars = vertical ? [...txt] : [txt];
    chars.forEach((ch, i) => {
      const yy = vertical ? y + (i - (chars.length - 1) / 2) * size * 1.05 : y;
      if (pass === 0) {
        ctx.strokeStyle = rgba(col, .9); ctx.lineWidth = size * .16; ctx.strokeText(ch, x, yy);
        ctx.strokeStyle = mix(col, '#ffffff', .75); ctx.lineWidth = size * .05; ctx.strokeText(ch, x, yy);
      } else {
        ctx.strokeStyle = col; ctx.lineWidth = size * .2; ctx.strokeText(ch, x, yy);
        ctx.strokeStyle = mix(col, '#ffffff', .5); ctx.lineWidth = size * .06; ctx.strokeText(ch, x, yy);
      }
    });
    ctx.restore();
  }
}
function neonRect(g, e, x, y, w, h, col, r = 10) {
  for (const [ctx, pass] of [[g, 0], [e, 1]]) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    ctx.strokeStyle = pass ? col : rgba(col, .85); ctx.lineWidth = pass ? 8 : 6; ctx.stroke();
    ctx.strokeStyle = mix(col, '#ffffff', pass ? .4 : .75); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
}

// Dining room wall plate (color + emissive)
export function diningWallPlate(LW, Hh, seed = 1, mode = 'warm') {
  const [c, g] = canvas(LW, Hh), [ec, e] = canvas(LW, Hh), R = rng(seed);
  e.fillStyle = '#000'; e.fillRect(0, 0, LW, Hh);
  const warm = mode === 'warm';

  // Wall gradient
  const baseHue = warm ? '#2a1010' : '#0a0a1a';
  const lightHue = warm ? '#3a1a10' : '#0f0f2a';
  const glowHue = warm ? '#ffaa00' : '#35e7ff';
  vgrad(g, 0, 0, LW, Hh, [[0, baseHue], [0.5, lightHue], [1, baseHue]]);

  // Window grid with neon signs
  const cols = Math.max(3, Math.floor(LW / 300));
  const cw = LW / cols;
  for (let i = 0; i < cols; i++) {
    const wx = i * cw + cw * .1, ww = cw * .8;
    for (let wy = 60; wy < Hh - 200; wy += 160) {
      const lit = R() < (warm ? .4 : .25);
      const winCol = lit ? (R() < .7 ? '#ffd98a' : '#ffcf7a') : mix(baseHue, '#000000', .4);
      g.fillStyle = winCol;
      g.fillRect(wx, wy, ww, 80);
      if (lit) {
        e.fillStyle = rgba(winCol, .45);
        e.fillRect(wx, wy, ww, 80);
        // Window frame shadow
        g.fillStyle = rgba('#000000', .3); g.fillRect(wx, wy + 60, ww, 8);
      }
      g.fillStyle = rgba('#000000', .35); g.fillRect(wx, wy + 80, ww, 6);
    }
  }

  // Lantern / pendant lights
  for (let i = 0; i < 4; i++) {
    const lx = 100 + i * (LW - 200) / 3;
    const ly = 100;
    const lcol = warm ? '#ffaa00' : '#ff6ad0';
    // Color layer: warm glow
    airbrush(g, lx, ly, 120, 80, lcol, .35, .5);
    // Emissive: bright core
    airbrush(e, lx, ly, 80, 50, lcol, .8, .3);
    // Lantern body
    g.fillStyle = warm ? '#3a2a1a' : '#2a1a3a';
    g.fillRect(lx - 20, ly + 40, 40, 60);
    e.fillStyle = rgba(lcol, .2); e.fillRect(lx - 20, ly + 40, 40, 60);
  }

  // Wall sconces
  for (let i = 0; i < 6; i++) {
    const sx = 50 + i * (LW - 100) / 5;
    const sy = Hh - 180;
    const scol = warm ? '#ff6a3c' : '#b36bff';
    airbrush(g, sx, sy, 60, 60, scol, .25, .5);
    airbrush(e, sx, sy, 40, 40, scol, .6, .3);
  }

  return { c, e: ec, w: LW, h: Hh };
}

// Table surface plate (color + emissive for reflections)
export function diningTablePlate(LW, Hh, seed = 2) {
  const [c, g] = canvas(LW, Hh), [ec, e] = canvas(LW, Hh), R = rng(seed);
  e.fillStyle = '#000'; e.fillRect(0, 0, LW, Hh);

  // Wood grain gradient
  vgrad(g, 0, 0, LW, Hh, [[0, '#4a3018'], [0.5, '#3d2817'], [1, '#2a1a0f']]);
  // Subtle reflection on emissive
  vgrad(e, 0, 0, LW, Hh, [[0, 'rgba(255,170,0,0.1)'], [1, 'rgba(0,0,0,0)']]);

  // Table edge highlight
  g.strokeStyle = '#5d3a1f';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(LW, 0); g.stroke();

  return { c, e: ec, w: LW, h: Hh };
}

// Bowl/rice plate (for close-up)
export function bowlPlate(LW, Hh) {
  const [c, g] = canvas(LW, Hh), [ec, e] = canvas(LW, Hh);
  e.fillStyle = '#000'; e.fillRect(0, 0, LW, Hh);

  // Bowl
  const bowlPts = [[-LW/2 + 40, 0], [-LW/2 + 20, -Hh + 40], [LW/2 - 20, -Hh + 40], [LW/2 - 40, 0]];
  cel(g, bowlPts, { f: '#f5f5f5', s: '#ddd', so: [2, 3], h: '#fff', ho: [-2, -3], l: '#aaa', lw: 2.5 });
  // Emissive: subtle rim light
  cel(e, bowlPts, { f: 'rgba(255,255,255,0.1)', so: [0, 0] });

  // Rice
  g.fillStyle = '#fff';
  g.beginPath(); g.ellipse(0, -Hh/2 + 20, LW/3, Hh/4, 0, 0, Math.PI * 2); g.fill();

  return { c, e: ec, w: LW, h: Hh };
}

// Draw looping background (from demo's drawLoop)
export function drawLoop(g, img, imgW, offset, y) {
  const x = ((offset % imgW) + imgW) % imgW - imgW;
  for (let xx = x; xx < g.canvas.width; xx += imgW) {
    g.drawImage(img, xx, y);
  }
}