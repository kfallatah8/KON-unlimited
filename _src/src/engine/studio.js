// The light the pieces live in: a jeweller's dark-field studio built in code (no download).
// Soft boxes and strips around a dark room give metal its long clean highlights; a field of
// small hard lights gives cut stones something to flash. One PMREM for metals and pearl,
// one sharp cube for the stone shader.
import * as THREE from 'three';

function panel(scene, w, h, pos, k, col = [1, 1, 1]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col[0] * k, col[1] * k, col[2] * k), side: THREE.DoubleSide }));
  m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 0, 0); scene.add(m); return m;
}

export function buildStudio(renderer) {
  const scene = new THREE.Scene();
  // a light tent: bright and soft above, a warm skin-toned bounce below (a worn piece always sees skin),
  // with a darker band at the horizon so round metal keeps a drawn edge
  const g = new THREE.SphereGeometry(60, 64, 32); const col = new Float32Array(g.attributes.position.count * 3);
  for (let i = 0; i < g.attributes.position.count; i++) {
    const y = g.attributes.position.getY(i) / 60, x = g.attributes.position.getX(i) / 60, z = g.attributes.position.getZ(i) / 60;
    const up = Math.max(0, y), dn = Math.max(0, -y);
    const band = Math.exp(-Math.pow((y + 0.02) / 0.13, 2));          // the dark horizon
    const back = Math.max(0, -z);                                     // behind the piece: the head, the hair, darker
    let L = 0.30 + 1.05 * Math.pow(up, 0.75) + 0.10 * dn - 0.30 * band - 0.22 * back * (1 - up);
    L = Math.max(0.05, L);
    // neutral above, a quiet cream below: warm without any red cast
    col[i * 3] = L; col[i * 3 + 1] = L * (1 - dn * 0.07); col[i * 3 + 2] = L * (1 - dn * 0.20);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  scene.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  // key: a large soft box high on the left of the viewer; a cooler fill on the right
  panel(scene, 26, 18, [-24, 22, 26], 5.2, [1, .97, .92]);
  panel(scene, 12, 22, [32, 8, 18], 2.4, [.94, .97, 1]);
  panel(scene, 30, 12, [4, 44, 6], 3.4, [1, .99, .96]);
  // two tall strips behind: the rim that draws the edge of a band
  panel(scene, 3.0, 44, [-36, 8, -24], 9, [1, .98, .95]);
  panel(scene, 3.0, 44, [38, 10, -20], 7, [.95, .98, 1]);
  // black cards: the dark strokes that make polished metal read as metal
  panel(scene, 7, 40, [-44, 0, 6], 0.015);
  panel(scene, 5, 34, [20, 4, 40], 0.02);
  panel(scene, 40, 5, [0, 26, 40], 0.02);
  panel(scene, 6, 30, [46, -2, -4], 0.015);
  // hard little lights for the stones only
  const sparks = new THREE.Group(); let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 90; i++) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
    const p = [r * Math.cos(a) * 50, (u * .75 + .3) * 50, r * Math.sin(a) * 50];
    const warm = rnd();
    const m = new THREE.Mesh(new THREE.CircleGeometry(.5 + rnd() * 1.3, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .93 + .07 * warm, .82 + .18 * warm).multiplyScalar(26 + rnd() * 70), side: THREE.DoubleSide }));
    m.position.set(p[0], p[1], p[2]); m.lookAt(0, 0, 0); sparks.add(m);
  }
  scene.add(sparks);

  const pm = new THREE.PMREMGenerator(renderer);
  sparks.visible = false;
  const env = pm.fromScene(scene, 0.012).texture;
  sparks.visible = true;
  const cubeRT = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const cc = new THREE.CubeCamera(.1, 200, cubeRT); cc.update(renderer, scene);
  pm.dispose();
  return { env, cube: cubeRT.texture };
}
