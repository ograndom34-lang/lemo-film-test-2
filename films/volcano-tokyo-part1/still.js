// Single frame render for testing
// Usage: node still.js [time_in_seconds]
import { init, seek, dispose } from './src/scene.js';
import fs from 'fs';
import path from 'path';

const t = parseFloat(process.argv[2]) || 0;

async function main() {
  console.log(`Rendering frame at t=${t}s...`);
  await init();
  seek(t);

  // Need to access renderer and camera from scene module
  // For now, just test that init works
  console.log('Scene initialized successfully at t =', t);
  dispose();
  process.exit(0);
}

main().catch(err => {
  console.error('Error:', err);
  dispose();
  process.exit(1);
});