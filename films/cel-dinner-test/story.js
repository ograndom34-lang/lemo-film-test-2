// Story / timing for 5s family dinner
export const DUR = 5;
export const BPM = 120;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const bar = (b) => b * BAR;
export const beat = (b) => b * BEAT;

// Limited animation: characters at 12fps (on twos), blinks/lip flaps at 8fps (on threes)
export const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
export const q8 = t => Math.floor(t * 8 + 1e-6) / 8;

export const T = {
  play: 0,
  rev: [bar(0), bar(1)],
  title: bar(0.5),
  throttle: bar(2),
  jump: bar(3),
  land: bar(3.5),
  handoff: bar(4),
  playBtn: bar(4.2),
  lift: bar(4.5),
  end: DUR
};

// Shot timing per TREATMENT.md:
// 0.0-1.5s: Establish (crane down)
// 1.5-4.0s: Close-up boy eating (2.5s - KEY SHOT)
// 4.0-5.0s: Family wide + endcard (1.0s)
export const SHOTS = [
  [0.0, 1.5, 'establish'],
  [1.5, 4.0, 'closeup_boy'],
  [4.0, 5.0, 'family_wide'],
  [4.0, 5.0, 'endcard']  // overlaps with family_wide
];

export function shotAt(t) {
  for (const [t0, t1, name] of SHOTS) if (t >= t0 && t < t1) return [t0, t1, name];
  return SHOTS[SHOTS.length - 1];
}

export const VO = [
  { id: 'n1', who: 'N', t: 0.5, text: 'Dinner is ready.' },
  { id: 'b1', who: 'B', t: 2.0, text: 'It looks delicious!' },
  { id: 'm1', who: 'M', t: 3.5, text: 'Eat up, everyone.' }
];