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
  // 2D noise for terrain/water
  noise2D(x, y) {
    const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return n - Math.floor(n);
  }
  // 3D noise for volumetric effects
  noise3D(x, y, z) {
    const n = Math.sin(x * 12.9898 + y * 78.233 + z * 43.758) * 43758.5453;
    return n - Math.floor(n);
  }
}

export const RNG = new SeededRandom(1337);