// toon.js — Vector engine for Sci-Fi Sitcom Toon
// Matrix stack, screen-space boil, constant line width, flat shading
import { rng, mix, hex } from './cel.js';
// Define TAU as a global constant (available to all modules)
globalThis.TAU = Math.PI * 2;
export const TAU = globalThis.TAU;

export const LINE_COL = '#1b1422';
export const LINE_W = 7;   // constant screen-space px
export const BOIL_AMP = 1.7;
export const BOIL_DRAWINGS = 3;
export const BOIL_FPS = 12;

const matStack = [[1, 0, 0, 1, 0, 0]];

export function pushMat() { matStack.push([...matStack[matStack.length - 1]]); }
export function popMat() { matStack.pop(); }
export function translate(x, y) { const m = matStack[matStack.length - 1]; m[4] += x; m[5] += y; }
export function scale(sx, sy) { const m = matStack[matStack.length - 1]; m[0] *= sx; m[1] *= sx; m[2] *= sy; m[3] *= sy; }
export function rotate(a) {
  const m = matStack[matStack.length - 1];
  const c = Math.cos(a), s = Math.sin(a);
  const a0 = m[0], b0 = m[1], c0 = m[2], d0 = m[3];
  m[0] = a0 * c + c0 * s; m[1] = b0 * c + d0 * s;
  m[2] = -a0 * s + c0 * c; m[3] = -b0 * s + d0 * c;
}
export function getMat() { return matStack[matStack.length - 1]; }

// Apply current matrix to a point
export function apply(x, y) {
  const m = getMat();
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

// Boil displacement: low-frequency noise along normal
const boilRng = rng(1337);
const boilCache = new Map(); // key: drawingIndex -> { points: [[x,y,nx,ny]...] }

export function getBoilOffset(drawingIdx, t, step = 7) {
  // Returns a function that takes screen-space (x,y) and returns displaced (x+dx, y+dy)
  const key = drawingIdx;
  if (!boilCache.has(key)) {
    // Pre-generate noise field for this boil drawing
    const field = new Map();
    // We'll generate on-the-fly using deterministic noise
    boilCache.set(key, field);
  }
  // Use a deterministic noise based on position and drawing
  return (sx, sy) => {
    const n1 = Math.sin(sx * 0.03 + sy * 0.05 + drawingIdx * 2.1 + t * 0.1) * BOIL_AMP;
    const n2 = Math.sin(sx * 0.07 - sy * 0.04 + drawingIdx * 1.7 - t * 0.13) * BOIL_AMP * 0.6;
    return [n1, n2];
  };
}

// Screen-space path with boil: resample to ~step px, displace along normal
export function boilPath(g, pts, closed, drawingIdx, t, step = 7) {
  if (pts.length < 2) return;
  const boil = getBoilOffset(drawingIdx, t, step);

  // Resample to even spacing
  const resampled = [];
  for (let i = 0; i < (closed ? pts.length : pts.length - 1); i++) {
    const p0 = pts[i];
    const p1 = closed ? pts[(i + 1) % pts.length] : pts[i + 1];
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy);
    if (len < step) { resampled.push(p0); continue; }
    const n = Math.ceil(len / step);
    for (let k = 0; k < n; k++) {
      const u = k / n;
      resampled.push([p0[0] + dx * u, p0[1] + dy * u]);
    }
  }
  if (closed) resampled.push(resampled[0]);

  // Compute normals and displace
  const displaced = [];
  for (let i = 0; i < resampled.length - 1; i++) {
    const [x, y] = resampled[i];
    const [nx, ny] = resampled[i + 1];
    const dx = nx - x, dy = ny - y;
    const len = Math.hypot(dx, dy) || 1;
    const normalX = -dy / len, normalY = dx / len;
    const [bx, by] = boil(x, y);
    displaced.push([x + normalX * bx, y + normalY * by]);
  }
  if (closed) displaced.push(displaced[0]);

  // Draw
  g.beginPath();
  g.moveTo(displaced[0][0], displaced[0][1]);
  for (let i = 1; i < displaced.length; i++) g.lineTo(displaced[i][0], displaced[i][1]);
  if (closed) g.closePath();
}

// Flat fill with hard-edged shadow (clipped to shape)
export function flatFill(g, pts, fillCol, shadowCol, shadowOffset = [8, 8]) {
  // Main fill
  g.fillStyle = fillCol;
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
  g.fill();

  // Hard shadow (offset copy, even-odd clip)
  g.save();
  g.clip(); // clips to the filled shape
  g.fillStyle = shadowCol;
  g.beginPath();
  for (const [x, y] of pts) g.lineTo(x + shadowOffset[0], y + shadowOffset[1]);
  g.closePath();
  g.fill();
  g.restore();
}

// Glow ring (flat translucent ring behind shape)
export function glowRing(g, pts, glowCol, radius = 6) {
  g.save();
  g.globalAlpha = 0.35;
  g.fillStyle = glowCol;
  g.beginPath();
  for (const [x, y] of pts) {
    g.ellipse(x, y, radius, radius, 0, 0, TAU);
  }
  g.fill();
  g.restore();
}

// Constant line width stroke with boil
export function boilStroke(g, pts, closed, drawingIdx, t, lineCol = LINE_COL, lineW = LINE_W) {
  g.strokeStyle = lineCol;
  g.lineWidth = lineW;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  boilPath(g, pts, closed, drawingIdx, t);
  g.stroke();
}

// Combined: fill + shadow + stroke (all boiling)
export function toonShape(g, pts, o, drawingIdx, t) {
  // o = { fill, shadow, shadowOffset, glow, glowRadius, closed }
  const closed = o.closed !== false;
  const fill = o.fill || '#ffffff';
  const shadow = o.shadow || mix(fill, '#000000', 0.4);
  const sOff = o.shadowOffset || [8, 8];
  const glow = o.glow;
  const gRad = o.glowRadius || 8;

  if (glow) glowRing(g, pts, glow, gRad);
  flatFill(g, pts, fill, shadow, sOff);
  boilStroke(g, pts, closed, drawingIdx, t);
}

// Screen-space transform: convert world points to screen, then draw with identity transform
// This ensures constant line weight regardless of scale
export function drawScreenSpace(g, worldPts, drawingIdx, t, drawFn) {
  const screenPts = worldPts.map(p => apply(p[0], p[1]));
  drawFn(g, screenPts, drawingIdx, t);
}

// Rectangular shape helper
export function rect(x, y, w, h) {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}

// Rounded rect (approximate with points)
export function roundRect(x, y, w, h, r = 12, segments = 8) {
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const cx = x + (i > 1 ? w : 0) - r;
    const cy = y + (i > 0 ? h : 0) - r;
    const aStart = -TAU / 4 * (i + 1);
    for (let s = 0; s <= segments; s++) {
      const a = aStart + (s / segments) * TAU / 4;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  }
  return pts;
}

// Circle
export function circle(x, y, r, segments = 24) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * TAU;
    pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
  }
  return pts;
}

// Ellipse
export function ellipse(x, y, rx, ry, segments = 24) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * TAU;
    pts.push([x + rx * Math.cos(a), y + ry * Math.sin(a)]);
  }
  return pts;
}

// Noodle limb: two parallel curves with rounded ends
export function noodleLimb(x0, y0, x1, y1, width, curve = 0.3) {
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const cx = x0 + dx * 0.5 + nx * len * curve;
  const cy = y0 + dy * 0.5 + ny * len * curve;

  const pts = [];
  // Outer curve
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    const tx = (i < 12) ? ((1 - t) * dx + t * dx) : dx;
    const ty = (i < 12) ? ((1 - t) * dy + t * dy) : dy;
    const nl = Math.hypot(tx, ty) || 1;
    const nX = -ty / nl, nY = tx / nl;
    pts.push([x + nX * width / 2, y + nY * width / 2]);
  }
  // Inner curve (reverse)
  for (let i = 12; i >= 0; i--) {
    const t = i / 12;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1;
    const tx = (i < 12) ? ((1 - t) * dx + t * dx) : dx;
    const ty = (i < 12) ? ((1 - t) * dy + t * dy) : dy;
    const nl = Math.hypot(tx, ty) || 1;
    const nX = -ty / nl, nY = tx / nl;
    pts.push([x - nX * width / 2, y - nY * width / 2]);
  }
  return pts;
}