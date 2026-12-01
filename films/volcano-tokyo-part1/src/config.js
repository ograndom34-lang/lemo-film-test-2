// Central configuration for Volcano Tokyo Part 1
export const CONFIG = {
  // Video settings
  width: 1080,
  height: 1920,
  fps: 30,
  duration: 42, // seconds
  totalFrames: 42 * 30,

  // Camera
  fov: 100,
  barrelStrength: 0.15,
  near: 0.1,
  far: 500,

  // Colors (toon palette)
  colors: {
    sky: 0x9cc9e8,
    skyHorizon: 0xf3e6c8,
    goldenHour: 0xf6b27a,
    sand: 0xe8d3a6,
    ocean: 0x2f7f86,
    foam: 0xd8f3ee,
    deepWater: 0x1f5a5e,
    wood: 0x8a6a4a,
    metal: 0x6d6f73,
    accentRed: 0xd8343a,
    safetyYellow: 0xf2c230,
    ash: 0x3d3d3d,
    lava: 0xff4400,
    skin: 0xd4a574,
    redShirt: 0xc83030,
    navyShorts: 0x1a2a4a,
    oliveVest: 0x5a6b3a,
    white: 0xffffff,
    black: 0x1a1a1a,
  },

  // World palettes
  worlds: {
    street: {
      sky: 0x9cc9e8,
      ground: 0x4a4a4a,
      accent: 0xf2c230,
    },
    rooftop: {
      sky: 0x2d2d2d,
      ground: 0x3a3a3a,
      accent: 0xd8343a,
    },
    underwater: {
      fog: 0x1f5a5e,
      fogDensity: 0.08,
    },
    flooded: {
      water: 0x1f5a5e,
      debris: 0x4a4a4a,
    },
    rescue: {
      sky: 0x1a1a2e,
      heli: 0xffffff,
      rotor: 0x6d6f73,
    },
  },

  // Timing (seconds)
  timeline: {
    hook: { start: 0, end: 2 },
    escalation: { start: 2, end: 12 },
    worst: { start: 12, end: 22 },
    survival: { start: 22, end: 34 },
    cliffhanger: { start: 34, end: 40 },
    choice: { start: 40, end: 45 },
  },

  // Dialogue cues
  dialogue: [
    { t: 0.5, speaker: 'jay', text: 'MOVE!', caps: true },
    { t: 2.0, speaker: 'jay', text: 'HATCH IS CLEAR!', caps: true },
    { t: 5.5, speaker: 'rina', text: 'PYROCLASTIC FLOW IN 90 SECONDS!', caps: true },
    { t: 8.0, speaker: 'jay', text: "IT'S JAMMED!", caps: true },
    { t: 12.0, speaker: 'pov', text: 'WHOA—!', caps: true },
    { t: 22.0, speaker: 'jay', text: 'WE GO DOWN — BUNKER!', caps: true },
    { t: 22.5, speaker: 'rina', text: 'ROOF — HELICOPTER!', caps: true },
    { t: 26.0, speaker: 'jay', text: 'ONE PASS — GRAB IT!', caps: true },
    { t: 30.0, speaker: 'rina', text: 'ANOTHER WAVE COMING!', caps: true },
    { t: 38.0, speaker: 'jay', text: 'HOLD ON!', caps: true },
  ],

  // Camera shake events
  shakeEvents: [
    { t: 12, duration: 3, intensity: 4 }, // surge hit
    { t: 37, duration: 3, intensity: 3 }, // ground shudder
  ],

  // FOV changes
  fovChanges: [
    { t: 0, fov: 100 },
    { t: 12, fov: 105 }, // wider for chaos
    { t: 26, fov: 95 },  // tighter for helo
  ],
};

// Seeded PRNG for deterministic rendering
export class SeededRandom {
  constructor(seed = 1337) {
    this.seed = seed >>> 0;
  }
  next() {
    this.seed = (this.seed + 0x6D2B79F5) >>> 0;
    let t = Math.imul(this.seed ^ (this.seed >>> 15), 1 | this.seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  nextInt(min, max) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  choice(arr) {
    return arr[this.nextInt(0, arr.length - 1)];
  }
}

export const RNG = new SeededRandom(1337);