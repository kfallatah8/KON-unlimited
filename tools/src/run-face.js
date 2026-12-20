import { MindARThree } from 'mind-ar/dist/mindar-face-three.prod.js';
import { prepareLayers, attachRuntime, ensureCameraPlaying } from './run-common.js';
import { THREE } from './scene.js';

let prepared = null;
export async function prepare(X) { prepared = await prepareLayers(X); return prepared; }
export function unlock() { prepared?.unlock(); }

export async function run(X, { stage, ready, T, ui, onIntroDone }) {
  ready = ready || prepared || await prepareLayers(X);
  if (!ready.unlocked) ready.unlock();
  const mind = new MindARThree({ container: stage, uiLoading: 'no', uiScanning: 'no', uiError: 'no', filterMinCF: 0.0001, filterBeta: 0.8 });
  const { renderer, scene, camera } = mind;
  // occluder: hides the parts of a piece that sit "behind" the head
  const occ = mind.addFaceMesh();
  occ.material = new THREE.MeshBasicMaterial({ colorWrite: false });
  occ.renderOrder = -1;
  const W = 14.5; // MediaPipe metric face space is in cm; a face is ~14.5 wide
  if (X.face?.occlude !== false) scene.add(occ);
  const anchor = mind.addAnchor(X.face?.anchor ?? 168);
  const holder = new THREE.Group(); holder.scale.setScalar(W); anchor.group.add(holder);
  const rt = attachRuntime({ X, renderer, scene, camera, group: holder, ready, T, ui, container: stage, stick: false });
  let was = false;
  const watch = () => { const v = anchor.group.visible; if (v !== was) { was = v; v ? rt.onFound() : rt.onLost(); } requestAnimationFrame(watch); };
  anchor.group.visible = false;
  try { await mind.start(); } catch (e) { throw e || new Error('camera_start_failed'); }
  ensureCameraPlaying(mind.video, T);
  requestAnimationFrame(watch);
  T.mark('cam'); T.send();
  onIntroDone();
  return mind;
}
