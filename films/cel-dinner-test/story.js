// Story / timing for 5s family dinner
export const DUR = 5;
export const BEAT = 60 / 120; // 120 BPM
export const bar = (b) => b * BEAT * 4; // 4 beats per bar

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

export const SHOTS = [
  [0.0, 1.5, 'establish'],
  [1.5, 2.5, 'closeup_boy'],
  [2.5, 4.0, 'family_wide'],
  [4.0, 5.0, 'endcard']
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