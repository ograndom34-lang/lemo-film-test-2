// worlds.js — World definitions, palettes, and portal for Sci-Fi Sitcom Toon
import { PALETTES } from './chars.js';

export const WORLDS = {
  street: {
    name: 'street',
    palette: 'street',
    sky: '#a7c3b1',
    ground: '#7a8b5c',
    accent: '#ff8a3c',
    musicCue: 'surf',
    creature: null
  },
  school: {
    name: 'school',
    palette: 'school',
    sky: '#f1e3c6',
    ground: '#c4a882',
    accent: '#8b7355',
    musicCue: 'bossa',
    creature: null
  }
};

// Portal device (shared)
export const PORTAL = {
  // Physical device (handheld)
  drawDevice: (g, x, y, scale, t, drawIdx) => {
    // Lumpy oval remote
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const lump = Math.sin(i * 1.3 + t * 2) * 3;
      pts.push([Math.cos(a) * (20 + lump), Math.sin(a) * (28 + lump)]);
    }
    // Draw with toonShape from chars context
    // This is called from main with proper context
  },
  // Full-screen portal (for jumps)
  openProgress: 0,
  targetWorld: null,
  swirlAngle: 0
};

// World tag (VT323 terminal readout)
export function drawWorldTag(g, worldName, t) {
  const tags = {
    street: 'WORLD: RESIDENTIAL_ZONE_7',
    school: 'WORLD: EDU_FACILITY_PRIME // TEMPORAL_ANOMALY_DETECTED'
  };
  const text = tags[worldName] || worldName.toUpperCase();
  const typedLen = Math.min(text.length, Math.floor(t * 30));
  g.font = '20px "VT323", monospace';
  g.fillStyle = '#00ff88';
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(text.slice(0, typedLen), 20, 20);
}

// Music cues per world
export const MUSIC_CUES = {
  surf: { genre: 'surf', tempo: 120, key: 'Dm', instruments: ['theremin', 'bass', 'square_arp', 'drums'] },
  bossa: { genre: 'bossa', tempo: 120, key: 'Dm', instruments: ['nylon_guitar', 'rhodes', 'theremin_aah', 'drums'] },
  silence: { genre: 'silence' }
};

// Foley types
export const FOLEY = {
  portal_open: { type: 'portal_open', volume: 0.8 },
  portal_hum: { type: 'portal_hum', volume: 0.3, loop: true },
  portal_close: { type: 'portal_close', volume: 0.6 },
  swirl_wipe: { type: 'swirl_wipe', volume: 0.7 },
  pop_boing: { type: 'pop_boing', volume: 0.5 },
  blink: { type: 'blink', volume: 0.3 },
  step: { type: 'step', volume: 0.2 }
};

export default { WORLDS, PORTAL, drawWorldTag, MUSIC_CUES, FOLEY };