import ffmpegPath from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const inputVideo = path.join(rootDir, 'assets', 'video', 'Angat_Tourism_Vid.mp4');
const outDir = path.join(rootDir, 'public', 'video');
const hlsDir = path.join(outDir, 'hls');
const rebuildAll = process.argv.includes('--all');

if (!fs.existsSync(inputVideo)) {
  console.error(`Master video not found at: ${inputVideo}`);
  process.exit(1);
}
if (!ffmpegPath) {
  console.error('ffmpeg-static binary not available.');
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.mkdirSync(hlsDir, { recursive: true });

const posterOut = path.join(outDir, 'angat-film-poster.jpg');
const hlsPlaylistOut = path.join(hlsDir, 'angat-film.m3u8');
const hlsSegmentPattern = path.join(hlsDir, 'seg_%03d.ts');

if (rebuildAll || !fs.existsSync(posterOut)) {
  console.log('1/2 Extracting crisp 1080p widescreen poster frame...');
  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-ss',
      '00:00:02.5',
      '-i',
      inputVideo,
      '-frames:v',
      '1',
      '-vf',
      'scale=1920:1080:flags=lanczos,unsharp=3:3:0.35:3:3:0.0',
      '-update',
      '1',
      '-q:v',
      '2',
      posterOut,
    ],
    { stdio: 'inherit' }
  );
}

const existingSegments = fs.existsSync(hlsDir)
  ? fs.readdirSync(hlsDir).filter((f) => f.endsWith('.ts'))
  : [];

if (rebuildAll || !fs.existsSync(hlsPlaylistOut) || existingSegments.length === 0) {
  console.log('2/2 Encoding full uncut 3:27 film into 1080p HLS chunks (4s segments, <2.5 MiB each)...');
  if (fs.existsSync(hlsDir)) {
    fs.rmSync(hlsDir, { recursive: true, force: true });
  }
  fs.mkdirSync(hlsDir, { recursive: true });

  execFileSync(
    ffmpegPath,
    [
      '-y',
      '-i',
      inputVideo,
      '-vf',
      'scale=1920:1080:flags=lanczos',
      '-c:v',
      'libx264',
      '-profile:v',
      'high',
      '-level',
      '4.1',
      '-preset',
      'medium',
      '-crf',
      '20',
      '-maxrate',
      '4200k',
      '-bufsize',
      '8400k',
      '-pix_fmt',
      'yuv420p',
      '-g',
      '120',
      '-keyint_min',
      '120',
      '-sc_threshold',
      '0',
      '-c:a',
      'aac',
      '-b:a',
      '160k',
      '-ac',
      '2',
      '-f',
      'hls',
      '-hls_time',
      '4',
      '-hls_playlist_type',
      'vod',
      '-hls_segment_filename',
      hlsSegmentPattern,
      hlsPlaylistOut,
    ],
    { stdio: 'inherit' }
  );
} else {
  console.log(`Keeping existing ${existingSegments.length} full 3:27 HLS segments (pass --all to re-encode).`);
}

let maxSegMiB = 0;
for (const file of [posterOut, hlsPlaylistOut, ...fs.readdirSync(hlsDir).map((f) => path.join(hlsDir, f))]) {
  const sizeMiB = fs.statSync(file).size / (1024 * 1024);
  if (file.endsWith('.ts') && sizeMiB > maxSegMiB) maxSegMiB = sizeMiB;
  if (sizeMiB >= 24.5) {
    throw new Error(`${path.basename(file)} (${sizeMiB.toFixed(2)} MiB) exceeds Cloudflare Pages 25 MiB limit!`);
  }
}
console.log(`Verified ${fs.readdirSync(hlsDir).filter((f) => f.endsWith('.ts')).length} HLS chunks (largest: ${maxSegMiB.toFixed(2)} MiB)`);
