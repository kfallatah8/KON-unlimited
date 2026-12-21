import * as esbuild from 'esbuild';
import fs from 'node:fs';
const nm = 'node_modules';
fs.mkdirSync('public/vendor/mediapipe', { recursive: true });
fs.copyFileSync(`${nm}/@google/model-viewer/dist/model-viewer.min.js`, 'public/vendor/model-viewer.min.js');
for (const f of fs.readdirSync(`${nm}/@mediapipe/tasks-vision/wasm`)) fs.copyFileSync(`${nm}/@mediapipe/tasks-vision/wasm/${f}`, `public/vendor/mediapipe/${f}`);
fs.copyFileSync('assets/face_landmarker.task', 'public/vendor/face_landmarker.task');

const selfHost = {
  name: 'self-host',
  setup(b) {
    b.onLoad({ filter: /mind-ar[\\/]dist[\\/].*\.js$/ }, async a => {
      let s = await fs.promises.readFile(a.path, 'utf8');
      s = s.replace(/https:\/\/cdn\.jsdelivr\.net\/npm\/@mediapipe\/tasks-vision@[^/"'`]+\/wasm/g, '/vendor/mediapipe')
           .replace(/https:\/\/storage\.googleapis\.com\/mediapipe-models\/face_landmarker\/face_landmarker\/float16\/1\/face_landmarker\.task/g, '/vendor/face_landmarker.task');
      // iPhone: reuse the camera <video> that was unlocked inside the user's tap, force muted + explicit play()
      s = s.replace('this.video = document.createElement("video")', 'this.video = (window.__ayanCam || document.createElement("video"))');
      s = s.replace(/this\.video\.srcObject = ([a-z]);/g, 'this.video.muted = true, this.video.srcObject = $1, this.video.play().catch(() => {});');
      s = s.replace(/delegate: ?"GPU"/g, 'delegate: (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "CPU" : "GPU")');
      return { contents: s, loader: 'js' };
    });
  }
};
const common = { bundle: true, format: 'esm', splitting: true, minify: true, sourcemap: false, target: ['safari15', 'chrome100'], legalComments: 'none', external: ['/vendor/*', 'fs', 'path', 'util', 'buffer', 'crypto', 'os'], plugins: [selfHost], logLevel: 'warning', chunkNames: 'c/[name]-[hash]' };
await esbuild.build({ ...common, entryPoints: { app: 'src/viewer.js' }, outdir: 'public/x' });
if (fs.existsSync('src/studio.js')) await esbuild.build({ ...common, entryPoints: { app: 'src/studio.js' }, outdir: 'public/studio' });
if (fs.existsSync('src/home.js')) await esbuild.build({ ...common, entryPoints: { home: 'src/home.js' }, outdir: 'public' });
if (fs.existsSync('src/solution.js')) await esbuild.build({ ...common, entryPoints: { s: 'src/solution.js' }, outdir: 'public/solution' });
console.log('built');
