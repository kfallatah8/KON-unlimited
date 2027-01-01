// Loading the pieces (real-size models, centimetres) and building chains link by link.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { tagStones } from './mats.js';

const loader = new GLTFLoader();
const cache = new Map();
let MATS = null;
export const useMaterials = (m) => { MATS = m; };

export function loadPiece(url) {
  if (!cache.has(url)) cache.set(url, new Promise((ok, no) => loader.load(url, (g) => {
    const root = new THREE.Group();
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      const name = (o.material && o.material.name || o.name).split('.')[0];
      const geo = o.geometry.clone(); o.updateWorldMatrix(true, false); geo.applyMatrix4(o.matrixWorld);
      if (name === 'diamond' || name === 'emerald') {
        tagStones(geo);
        // where the stones are, so that a glint can start on one
        const c = geo.attributes.aC, seen = new Set(), st = root.userData.stones || (root.userData.stones = []);
        for (let i = 0; i < c.count && st.length < 48; i += 3) { const k = c.getX(i).toFixed(2) + c.getY(i).toFixed(2) + c.getZ(i).toFixed(2); if (!seen.has(k)) { seen.add(k); st.push([c.getX(i), c.getY(i), c.getZ(i)]); } }
      }
      const m = new THREE.Mesh(geo, MATS[name] || MATS.metal_yellow); m.name = name; root.add(m);
    });
    ok(root);
  }, undefined, no)));
  return cache.get(url).then((r) => r.clone());
}

// ---- chain: one oval link repeated along a path, every other link turned a quarter ----
const linkGeo = (() => { const g = new THREE.TorusGeometry(0.32, 0.105, 7, 14); g.scale(1.45, 1, 1); return g; })();   // unit link: 1 long
export function makeChain(max = 260) {
  const m = new THREE.InstancedMesh(linkGeo, MATS.metal_yellow, max); m.frustumCulled = false; m.count = 0;
  m.userData.max = max; return m;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _x = new THREE.Vector3(1, 0, 0), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3();
// pts: array of THREE.Vector3 (scene units); link = length of one link in scene units; nrm(i) = surface normal the flat links lie against
export function layChain(mesh, pts, link, fadeLen = 0) {
  const pitch = link * 0.74; let acc = 0, next = pitch * 0.5, n = 0;
  const q90 = _q2.setFromAxisAngle(_x, Math.PI / 2);
  for (let i = 1; i < pts.length && n < mesh.userData.max; i++) {
    const a = pts[i - 1], b = pts[i]; const seg = a.distanceTo(b); if (seg < 1e-6) continue;
    _d.subVectors(b, a).divideScalar(seg);
    while (next <= acc + seg && n < mesh.userData.max) {
      const u = (next - acc) / seg; _p.lerpVectors(a, b, u);
      _q.setFromUnitVectors(_x, _d);
      if (n % 2) _q.multiply(q90);
      _s.setScalar(link);
      _m.compose(_p, _q, _s); mesh.setMatrixAt(n++, _m);
      next += pitch;
    }
    acc += seg;
  }
  mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
  return n;
}
