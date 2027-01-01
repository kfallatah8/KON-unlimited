// Head pose from the face landmarks: a weighted similarity fit (Horn) of MediaPipe's canonical face
// model onto the tracked points, in the picture's own space. Scene space = source pixels with
// x right, y up, z toward the viewer, so a fitted canonical point lands where the picture shows it.
import { CANON, BASIS } from './canon.js';

const q0 = [1, 0, 0, 0];
let warm = q0.slice();

export function resetFit() { warm = q0.slice(); }

// pts: function (i) -> [x, y, z] in scene space. Returns { R: 9 numbers row-major, s, t: [x,y,z], q }
export function fitHead(pt) {
  let W = 0, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0;
  const B = [];
  for (const [i, w] of BASIS) {
    const p = pt(i); B.push(p); W += w;
    ax += w * CANON[i * 3]; ay += w * CANON[i * 3 + 1]; az += w * CANON[i * 3 + 2];
    bx += w * p[0]; by += w * p[1]; bz += w * p[2];
  }
  ax /= W; ay /= W; az /= W; bx /= W; by /= W; bz /= W;
  let Sxx = 0, Sxy = 0, Sxz = 0, Syx = 0, Syy = 0, Syz = 0, Szx = 0, Szy = 0, Szz = 0, va = 0;
  BASIS.forEach(([i, w], k) => {
    const x = CANON[i * 3] - ax, y = CANON[i * 3 + 1] - ay, z = CANON[i * 3 + 2] - az;
    const p = B[k], u = p[0] - bx, v = p[1] - by, t = p[2] - bz;
    Sxx += w * x * u; Sxy += w * x * v; Sxz += w * x * t;
    Syx += w * y * u; Syy += w * y * v; Syz += w * y * t;
    Szx += w * z * u; Szy += w * z * v; Szz += w * z * t;
    va += w * (x * x + y * y + z * z);
  });
  // Horn's symmetric 4x4; its largest eigenvector is the rotation quaternion (w, x, y, z)
  const N = [
    [Sxx + Syy + Szz, Syz - Szy, Szx - Sxz, Sxy - Syx],
    [Syz - Szy, Sxx - Syy - Szz, Sxy + Syx, Szx + Sxz],
    [Szx - Sxz, Sxy + Syx, -Sxx + Syy - Szz, Syz + Szy],
    [Sxy - Syx, Szx + Sxz, Syz + Szy, -Sxx - Syy + Szz],
  ];
  const shift = Math.abs(Sxx) + Math.abs(Syy) + Math.abs(Szz) + Math.abs(Sxy) + Math.abs(Sxz) + Math.abs(Syx) + Math.abs(Syz) + Math.abs(Szx) + Math.abs(Szy);
  let q = warm.slice();
  for (let it = 0; it < 40; it++) {
    const n = [0, 0, 0, 0];
    for (let r = 0; r < 4; r++) n[r] = N[r][0] * q[0] + N[r][1] * q[1] + N[r][2] * q[2] + N[r][3] * q[3] + shift * q[r];
    const l = Math.hypot(n[0], n[1], n[2], n[3]) || 1;
    q = [n[0] / l, n[1] / l, n[2] / l, n[3] / l];
  }
  warm = q.slice();
  const [w, x, y, z] = q;
  const R = [
    1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y),
    2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x),
    2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y),
  ];
  // scale: how many pixels one canonical centimetre covers
  const s = (R[0] * Sxx + R[1] * Syx + R[2] * Szx + R[3] * Sxy + R[4] * Syy + R[5] * Szy + R[6] * Sxz + R[7] * Syz + R[8] * Szz) / va;
  const t = [
    bx - s * (R[0] * ax + R[1] * ay + R[2] * az),
    by - s * (R[3] * ax + R[4] * ay + R[5] * az),
    bz - s * (R[6] * ax + R[7] * ay + R[8] * az),
  ];
  return { R, s, t, q };
}

// canonical centimetres -> scene
export const place = (h, c) => [
  h.t[0] + h.s * (h.R[0] * c[0] + h.R[1] * c[1] + h.R[2] * c[2]),
  h.t[1] + h.s * (h.R[3] * c[0] + h.R[4] * c[1] + h.R[5] * c[2]),
  h.t[2] + h.s * (h.R[6] * c[0] + h.R[7] * c[1] + h.R[8] * c[2]),
];
export const turn = (h, c) => [
  h.R[0] * c[0] + h.R[1] * c[1] + h.R[2] * c[2],
  h.R[3] * c[0] + h.R[4] * c[1] + h.R[5] * c[2],
  h.R[6] * c[0] + h.R[7] * c[1] + h.R[8] * c[2],
];
