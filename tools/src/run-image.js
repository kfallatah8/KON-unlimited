import { MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js';
import { prepareLayers, attachRuntime, ensureCameraPlaying } from './run-common.js';

let prepared = null;
export async function prepare(X) {
  // fetch the compiled target early (it is usually 100-600 KB)
  fetch(X.target.mind).catch(() => {});
  prepared = await prepareLayers(X);
  return prepared;
}
export function unlock() { prepared?.unlock(); }

export async function run(X, { stage, ready, T, ui, onIntroDone }) {
  ready = ready || prepared || await prepareLayers(X);
  if (!ready.unlocked) ready.unlock();
  const mind = new MindARThree({
    container: stage, imageTargetSrc: X.target.mind, maxTrack: 1,
    uiLoading: 'no', uiScanning: 'no', uiError: 'no',
    filterMinCF: 0.0001, filterBeta: 0.004, warmupTolerance: 4, missTolerance: 8
  });
  const { renderer, scene, camera } = mind;
  const anchor = mind.addAnchor(0);
  const rt = attachRuntime({ X, renderer, scene, camera, group: anchor.group, ready, T, ui, container: stage, stick: X.settings?.stick !== false });
  anchor.onTargetFound = rt.onFound;
  anchor.onTargetLost = rt.onLost;
  try { await mind.start(); } catch (e) { throw e || new Error('camera_start_failed'); }
  ensureCameraPlaying(mind.video, T);
  T.mark('cam'); T.send();
  onIntroDone();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') ready.videos.forEach(l => l.video.pause());
  });
  return mind;
}
