// Background plates for family dinner
import { canvas, vgrad, airbrush, cel, path, hex, mix, rgba, hash } from '../../styles/cel-anime-80s/demo/cel.js';

export function diningRoomNight(w = 3200, h = 1080) {
  const [c, g] = canvas(w, h);
  vgrad(g, 0, 0, w, h, [[0, '#1a1a2e'], [0.5, '#16213e'], [1, '#0f0f23']]);
  // Window glow
  for (let i = 0; i < 10; i++) {
    const x = 150 + i * 300 + hash(i) * 50;
    const y = 80 + (i % 2) * 120;
    airbrush(g, x, y, 50, 50, '#ffd700', 0.25, 0.5);
  }
  return c;
}

export function diningRoomWarm(w = 3200, h = 1080) {
  const [c, g] = canvas(w, h);
  vgrad(g, 0, 0, w, h, [[0, '#2d1b1b'], [0.5, '#3d2b2b'], [1, '#1a1010']]);
  for (let i = 0; i < 10; i++) {
    const x = 150 + i * 300 + hash(i + 100) * 50;
    const y = 80 + (i % 2) * 120;
    airbrush(g, x, y, 50, 50, '#ffaa00', 0.35, 0.5);
  }
  return c;
}

export function tablePlate(w = 2000, h = 600) {
  const [c, g] = canvas(w, h);
  // Table surface
  vgrad(g, 0, 0, w, h, [[0, '#3d2817'], [1, '#2a1a0f']]);
  // Table edge highlight
  g.strokeStyle = '#5d3a1f';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(w, 0);
  g.stroke();
  return c;
}