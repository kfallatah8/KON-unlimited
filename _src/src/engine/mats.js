// Materials of the mirror. Metals and pearl are physically based and lit by the studio; cut stones
// use a small ray model: light enters through the crown, bounces twice on the pavilion facets of
// that stone and leaves split by colour, so every stone flashes on its own as it moves.
import * as THREE from 'three';

export const envRot = { value: new THREE.Matrix3() };     // rotation of the studio (shared by every stone)
export const envGain = { value: 1 };
export const envTint = { value: new THREE.Color(1, 1, 1) };

const GEM_V = /* glsl */`
attribute vec3 aC; attribute vec3 aAx; attribute float aR; attribute float aSeed;
varying vec3 vN; varying vec3 vW; varying vec3 vPl; varying vec3 vU; varying vec3 vV; varying vec3 vA; varying float vSeed;
void main() {
  mat3 m = mat3(modelMatrix);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 ax = normalize(m * aAx);
  vec3 h = abs(ax.y) < 0.9 ? vec3(0., 1., 0.) : vec3(1., 0., 0.);
  vec3 u = normalize(cross(h, ax)); vec3 v = cross(ax, u);
  vec3 rel = m * (position - aC);
  float sc = length(m * aAx) * aR;
  vPl = vec3(dot(rel, u), dot(rel, v), dot(rel, ax)) / max(sc, 1e-5);
  vN = normalize(m * normal);
  vW = wp.xyz; vU = u; vV = v; vA = ax; vSeed = aSeed;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const GEM_F = /* glsl */`
precision highp float;
uniform samplerCube uEnv; uniform mat3 uRot; uniform float uGain; uniform vec3 uTintEnv;
uniform float uIor; uniform float uDisp; uniform float uFacets; uniform vec3 uBody; uniform float uAbsorb; uniform float uBoost; uniform float uSoft; uniform float uAlpha;
varying vec3 vN; varying vec3 vW; varying vec3 vPl; varying vec3 vU; varying vec3 vV; varying vec3 vA; varying float vSeed;
vec3 env(vec3 d, float lod) { return textureCube(uEnv, uRot * d, lod).rgb * uGain * uTintEnv; }
const float TAU = 6.2831853;
vec3 pav(float phi, float h) { return normalize(vec3(-h * cos(phi), -h * sin(phi), 1.0)); }
float qz(float a, float n) { float st = TAU / n; return (floor(a / st) + 0.5) * st; }
void main() {
  vec3 V = isOrthographic ? normalize(vec3(-viewMatrix[0][2], -viewMatrix[1][2], -viewMatrix[2][2])) : normalize(vW - cameraPosition);
  vec3 N = normalize(vN); if (dot(N, V) > 0.) N = -N;
  float c0 = max(dot(-V, N), 0.);
  float F0 = pow((uIor - 1.) / (uIor + 1.), 2.);
  float F = F0 + (1. - F0) * pow(1. - c0, 5.);
  vec3 refl = env(reflect(V, N), uSoft);
  vec3 Nl = vec3(dot(N, vU), dot(N, vV), dot(N, vA));
  vec3 acc = vec3(0.);
  for (int c = 0; c < 3; c++) {
    float ior = uIor + (float(c) - 1.) * uDisp;
    vec3 d = refract(V, N, 1. / ior);
    vec3 dl = vec3(dot(d, vU), dot(d, vV), dot(d, vA));
    // where this ray meets the pavilion, and which facet it finds there: mains low, lower girdle facets near the rim
    float t = (vPl.z + 0.45) / max(-dl.z, 0.25);
    vec2 hit = vPl.xy + dl.xy * t;
    float rim = step(0.55, length(hit));
    float n1 = mix(uFacets, uFacets * 2., rim);
    float a1 = qz(atan(hit.y, hit.x) + vSeed, n1);
    vec3 d1 = reflect(dl, pav(a1 - vSeed, mix(0.86, 0.96, rim)));
    float a2 = qz(atan(d1.y, d1.x) + vSeed + 0.19, uFacets);
    vec3 d2 = reflect(d1, pav(a2 - vSeed - 0.19, 0.86));
    float leak = smoothstep(-0.05, 0.35, d2.z);             // rays that never turn back up are lost: the dark facets
    vec3 o = refract(d2, -Nl, ior); if (dot(o, o) < 1e-4) o = reflect(d2, -Nl);
    vec3 ow = normalize(vU * o.x + vV * o.y + vA * o.z);
    vec3 s = mix(env(ow, 3.0), env(ow, uSoft), 0.72) * mix(0.10, 1.0, leak);
    if (c == 0) acc.r = s.r; else if (c == 1) acc.g = s.g; else acc.b = s.b;
  }
  vec3 body = mix(vec3(1.), uBody, uAbsorb);
  vec3 inner = acc * body * uBoost + uBody * uAbsorb * 0.10 * uGain;
  vec3 col = mix(inner, refl, F);
  gl_FragColor = vec4(col, uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function gemMaterial(kind, cube) {
  const P = {
    diamond: { uIor: 2.42, uDisp: 0.018, uFacets: 8, uBody: new THREE.Color(1, 1, 1), uAbsorb: 0, uBoost: 1.25, uSoft: 0 },
    emerald: { uIor: 1.58, uDisp: 0.010, uFacets: 4, uBody: new THREE.Color(0.0, 0.40, 0.19), uAbsorb: 0.97, uBoost: 1.55, uSoft: 1.2 },
  }[kind];
  const u = { uEnv: { value: cube }, uRot: envRot, uGain: envGain, uTintEnv: envTint, uAlpha: { value: 1 } };
  for (const k in P) u[k] = { value: P[k] };
  return new THREE.ShaderMaterial({ vertexShader: GEM_V, fragmentShader: GEM_F, uniforms: u, side: THREE.DoubleSide });
}

export function makeMaterials(env, cube) {
  const std = (o) => new THREE.MeshStandardMaterial({ envMap: env, metalness: 1, ...o });
  const M = {
    metal_yellow: std({ color: new THREE.Color(1.0, 0.76, 0.40), roughness: 0.14 }),
    metal_white: std({ color: new THREE.Color(0.92, 0.91, 0.88), roughness: 0.13 }),
    metal_silver: std({ color: new THREE.Color(0.95, 0.95, 0.94), roughness: 0.2 }),
    brushed: std({ color: new THREE.Color(1.0, 0.75, 0.38), roughness: 0.36 }),
    pearl: new THREE.MeshPhysicalMaterial({ envMap: env, color: new THREE.Color(0.95, 0.91, 0.82), roughness: 0.30, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.09, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(1, 0.96, 0.86), iridescence: 0.28, iridescenceIOR: 1.55, iridescenceThicknessRange: [240, 420] }),
    onyx: new THREE.MeshPhysicalMaterial({ envMap: env, color: new THREE.Color(0.012, 0.012, 0.014), roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 }),
    diamond: gemMaterial('diamond', cube),
    emerald: gemMaterial('emerald', cube),
  };
  for (const k in M) M[k].name = k;
  return M;
}

// Each cut stone in a joined mesh gets its own centre, axis, radius and seed, so the shader can
// treat it as one stone. Stones are the connected islands of the mesh.
export function tagStones(geo) {
  const pos = geo.attributes.position, n = pos.count;
  const key = (i) => Math.round(pos.getX(i) * 2000) + ',' + Math.round(pos.getY(i) * 2000) + ',' + Math.round(pos.getZ(i) * 2000);
  const uniq = new Map(), id = new Int32Array(n);
  for (let i = 0; i < n; i++) { const k = key(i); let u = uniq.get(k); if (u === undefined) { u = uniq.size; uniq.set(k, u); } id[i] = u; }
  const par = new Int32Array(uniq.size).map((_, i) => i);
  const find = (a) => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
  const idx = geo.index;
  const tri = idx ? idx.count / 3 : n / 3;
  const vi = (t, k) => (idx ? idx.getX(t * 3 + k) : t * 3 + k);
  for (let t = 0; t < tri; t++) { const a = find(id[vi(t, 0)]), b = find(id[vi(t, 1)]), c = find(id[vi(t, 2)]); par[b] = a; par[find(c)] = a; }
  const groups = new Map();
  for (let i = 0; i < n; i++) { const r = find(id[i]); let g = groups.get(r); if (!g) { g = []; groups.set(r, g); } g.push(i); }
  const aC = new Float32Array(n * 3), aAx = new Float32Array(n * 3), aR = new Float32Array(n), aSeed = new Float32Array(n);
  const nor = geo.attributes.normal;
  let gi = 0;
  for (const g of groups.values()) {
    let cx = 0, cy = 0, cz = 0; for (const i of g) { cx += pos.getX(i); cy += pos.getY(i); cz += pos.getZ(i); } cx /= g.length; cy /= g.length; cz /= g.length;
    // the culet is the point farthest from the centroid; the axis runs from it through the centroid to the table
    let far = 0, fi = g[0], R = 0;
    for (const i of g) { const d = Math.hypot(pos.getX(i) - cx, pos.getY(i) - cy, pos.getZ(i) - cz); if (d > far) { far = d; fi = i; } }
    let ax = [cx - pos.getX(fi), cy - pos.getY(fi), cz - pos.getZ(fi)];
    // a step cut has no single culet: fall back to the mean normal of the largest flat (the table)
    const byN = new Map();
    for (const i of g) { const k = Math.round(nor.getX(i) * 50) + ',' + Math.round(nor.getY(i) * 50) + ',' + Math.round(nor.getZ(i) * 50); byN.set(k, (byN.get(k) || 0) + 1); }
    let best = null, bc = 0; for (const [k, c] of byN) if (c > bc) { bc = c; best = k; }
    const tn = best.split(',').map((x) => +x / 50);
    const al = Math.hypot(ax[0], ax[1], ax[2]) || 1; ax = ax.map((x) => x / al);
    const agree = ax[0] * tn[0] + ax[1] * tn[1] + ax[2] * tn[2];
    if (agree < 0.8) ax = tn;
    const l2 = Math.hypot(ax[0], ax[1], ax[2]) || 1; ax = ax.map((x) => x / l2);
    // girdle centre and radius: the widest ring across the axis
    let zmin = 1e9, zmax = -1e9; for (const i of g) { const z = (pos.getX(i) - cx) * ax[0] + (pos.getY(i) - cy) * ax[1] + (pos.getZ(i) - cz) * ax[2]; zmin = Math.min(zmin, z); zmax = Math.max(zmax, z); }
    let zg = 0, rg = 0;
    for (const i of g) { const dx = pos.getX(i) - cx, dy = pos.getY(i) - cy, dz = pos.getZ(i) - cz; const z = dx * ax[0] + dy * ax[1] + dz * ax[2]; const r = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - z * z)); if (r > rg) { rg = r; zg = z; } }
    R = rg || far;
    const c = [cx + ax[0] * zg, cy + ax[1] * zg, cz + ax[2] * zg];
    const seed = ((Math.sin(gi * 12.9898 + c[0] * 78.233 + c[1] * 37.719) * 43758.5453) % 1 + 1) % 1 * 6.2831853;
    for (const i of g) { aC.set(c, i * 3); aAx.set(ax, i * 3); aR[i] = R; aSeed[i] = seed; }
    gi++;
  }
  geo.setAttribute('aC', new THREE.BufferAttribute(aC, 3)); geo.setAttribute('aAx', new THREE.BufferAttribute(aAx, 3));
  geo.setAttribute('aR', new THREE.BufferAttribute(aR, 1)); geo.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
  return gi;
}
