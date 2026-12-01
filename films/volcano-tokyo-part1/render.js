// Frame capture script for Volcano Tokyo Part 1
// Usage: node render.js
import { init, seek, getFrame, dispose } from './src/scene.js';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

const CONFIG = {
  width: 1080,
  height: 1920,
  fps: 30,
  duration: 42,
  totalFrames: 42 * 30,
  outputDir: './frames',
  outputVideo: './part1.mp4',
};

async function main() {
  console.log('Initializing scene...');
  await init();
  console.log('Scene initialized.');

  // Create output directory
  if (!fs.existsSync(CONFIG.outputDir)) {
    fs.mkdirSync(CONFIG.outputDir, { recursive: true });
  }

  console.log(`Rendering ${CONFIG.totalFrames} frames...`);

  for (let frame = 0; frame < CONFIG.totalFrames; frame++) {
    const t = frame / CONFIG.fps;
    const canvas = getFrame(t);

    // Save frame as PNG
    const buffer = canvas.toBuffer('image/png');
    const filename = path.join(CONFIG.outputDir, `frame_${frame.toString().padStart(5, '0')}.png`);
    fs.writeFileSync(filename, buffer);

    if (frame % 30 === 0) {
      const progress = ((frame / CONFIG.totalFrames) * 100).toFixed(1);
      console.log(`Frame ${frame}/${CONFIG.totalFrames} (${progress}%)`);
    }
  }

  console.log('All frames rendered. Encoding video...');

  // Encode with ffmpeg
  await encodeVideo();

  console.log('Cleaning up frames...');
  fs.rmSync(CONFIG.outputDir, { recursive: true, force: true });

  console.log('Done!');
  dispose();
  process.exit(0);
}

function encodeVideo() {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', [
      '-y',
      '-framerate', String(CONFIG.fps),
      '-i', path.join(CONFIG.outputDir, 'frame_%05d.png'),
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '18',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      CONFIG.outputVideo,
    ]);

    ffmpeg.stdout.on('data', data => {
      const str = data.toString();
      if (str.includes('frame=')) {
        console.log(str.trim());
      }
    });

    ffmpeg.stderr.on('data', data => {
      const str = data.toString();
      if (str.includes('frame=') || str.includes('fps=')) {
        console.log(str.trim());
      }
    });

    ffmpeg.on('close', code => {
      if (code === 0) {
        console.log('Video encoded successfully!');
        resolve();
      } else {
        reject(new Error(`ffmpeg exited with code ${code}`));
      }
    });

    ffmpeg.on('error', err => {
      reject(err);
    });
  });
}

main().catch(err => {
  console.error('Render failed:', err);
  dispose();
  process.exit(1);
});