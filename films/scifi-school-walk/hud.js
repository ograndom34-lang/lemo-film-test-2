// Subtitle layer for Sci-Fi Sitcom Toon
// White with thick black outline, speaker pill in character colour (boiling)
import { W, H, rgba } from './cel.js';
import { VO, T, subSpan } from './story.js';
// boilDrawingIdx imported from chars namespace
import { boilDrawingIdx } from './chars.js';

export function subSpans(durs) {
  const S = VO.map(v => {
    const d = durs[v.id] ?? v.text.length * 0.07;
    return { ...v, a: v.t - 0.1, b: v.t + Math.max(d + 0.6, 1.8) };
  });
  S.forEach((s, i) => { if (S[i + 1]) s.b = Math.min(s.b, S[i + 1].a); });
  return S;
}

export function hud(c, t, spans) {
  c.clearRect(0, 0, W, H);
  if (t >= T.end) return;
  const v = spans.find(s => t >= s.a && t < s.b); if (!v) return;

  const speakerColor = v.who === 'AI' ? '#3fd93a' : '#4a90d9';
  const y = H - 110;
  const padding = 24;
  const maxW = W * 0.85;

  c.save();
  c.font = 'ExtraBold 50px "Baloo 2"';
  c.textBaseline = 'bottom';

  const text = v.text;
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
  c.fillText(v.who === 'AI' ? 'AI' : 'BOY', pillX + pillW / 2, pillY + pillH / 2 + 1);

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
    c.fillStyle = i === 0 ? '#ffffff' : 'rgba(255,255,255,0.7)';
    c.fillText(lines[i], lx, ly);
  }

  c.restore();
}

