// story.js — Single source of truth: VO, shots, wipes, tags, beats, cues
export const DUR = 5;
export const FPS = 24;
export const TOTAL_FRAMES = DUR * FPS;

// Limited animation: characters on twos (12fps), blinks/lip-sync at 8fps
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;
export const beat = (b) => b * (60 / 120); // 120 BPM

// Key beat times
export const T = {
  // Dialogue
  ai_line1: 0.5,      // "Recalculating..."
  boy_line1: 2.0,     // "Just walk."
  portal_engage: 3.0, // Portal opens
  ai_line2: 3.2,      // "Portal engaged..."
  portal_close: 3.8,  // Portal closes
  boy_line2: 4.3,     // "We're late."
  ai_line3: 4.7,      // "Technically early..."
  // Cuts
  cut_portal: 3.0,
  cut_school: 4.0,
  end: DUR
};

// Shot definitions: [start, end, name]
export const SHOTS = [
  [0.0, 3.0, 'walk'],
  [3.0, 4.0, 'portal'],
  [4.0, 5.0, 'school']
];

export function shotAt(t) {
  for (const [t0, t1, name] of SHOTS) if (t >= t0 && t < t1) return [t0, t1, name];
  return SHOTS[SHOTS.length - 1];
}

// Voice lines (for TTS and subtitles)
// Boy = Kokoro am_onyx (deadpan, low, slow)
// AI = Kokoro am_eric (nervous, fast)
export const VO = [
  { id: 'ai1', who: 'AI', t: 0.5, text: 'Recalculating. Optimal route: four point two light-years.', voice: 'am_eric', pitch: 1.15 },
  { id: 'boy1', who: 'BOY', t: 2.0, text: 'Just walk.', voice: 'am_onyx', pitch: 0.85 },
  { id: 'ai2', who: 'AI', t: 3.2, text: 'Portal engaged. Timeline shift: ninety-nine point seven percent.', voice: 'am_eric', pitch: 1.15 },
  { id: 'boy2', who: 'BOY', t: 4.3, text: "We're late.", voice: 'am_onyx', pitch: 0.85 },
  { id: 'ai3', who: 'AI', t: 4.7, text: 'Technically early in this timeline.', voice: 'am_eric', pitch: 1.15 }
];

// World tags (VT323 readout)
export const WORLD_TAGS = {
  street: 'WORLD: RESIDENTIAL_ZONE_7',
  school: 'WORLD: EDU_FACILITY_PRIME // TEMPORAL_ANOMALY_DETECTED'
};

// Music cues (first beat = cut)
export const CUES = [
  { world: 'street', start: 0.0, cue: 'surf' },
  { world: 'street', start: 3.0, cue: 'silence' }, // hard cut on portal reveal
  { world: 'school', start: 4.0, cue: 'bossa' }
];

// Foley events (for mix.py)
export function events() {
  const ev = [], add = (type, t, o = {}) => ev.push({ type, t: +t.toFixed(3), ...o });
  add('step', 0.0); add('step', 0.25); add('step', 0.5); add('step', 0.75);
  add('step', 1.0); add('step', 1.25); add('step', 1.5); add('step', 1.75);
  add('step', 2.0); add('step', 2.25); add('step', 2.5); add('step', 2.75);
  add('portal_open', 3.0, { v: 0.8 });
  add('swirl_wipe', 3.0, { v: 0.7 });
  add('pop_boing', 3.5, { v: 0.5 });
  add('portal_close', 3.8, { v: 0.6 });
  add('blink', 4.5, { v: 0.3 });
  return ev.sort((a, b) => a.t - b.t);
}

export const EV = events();

// Subtitle timing helper
export function subSpan(line, defaultDur = 1.8) {
  const chars = line.text.length;
  const dur = Math.max(defaultDur, line.text.length / 17 + 0.9);
  return { ...line, a: line.t - 0.1, b: line.t + dur };
}

// Portal wipe progress (for main.js)
export function wipeProgress(t) {
  if (t < 3.0) return 0;
  if (t < 3.5) return (t - 3.0) / 0.5; // 0.5s wipe
  if (t < 3.8) return 1;
  if (t < 4.0) return 1 - (t - 3.8) / 0.2;
  return 0;
}

// World at time t
export function worldAt(t) {
  if (t < 4.0) return 'street';
  return 'school';
}

// Camera shake for panic
export function shake(t, intensity = 1) {
  if (t < 3.0 || t > 3.5) return [0, 0];
  return [Math.sin(t * 80) * 4 * intensity, Math.sin(t * 73) * 3 * intensity];
}