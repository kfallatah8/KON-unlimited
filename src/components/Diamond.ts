// The stone: one small WebGL1 fragment shader that draws a round brilliant-cut diamond, exactly,
// as the intersection of 65 planes (table, 8 bezels, 8 stars, 8 upper girdles, 16 girdle sides,
// 8 pavilion mains, 8 lower girdles). Light is traced through it with up to 5 internal bounces,
// total internal reflection at the diamond's real critical angle, and a restrained touch of fire.
//
// Launch look: a colourless stone photographed in a dark royal-teal studio (white key, teal fill,
// strip lights, a near-black surround so the facets read as contrast).
// It starts as coal with teal seams of light; the visitor's hand burns the coal away.
//
// Edition 'b' adds the journey: the stone leaves the first screen and travels down the page
// (behind the text), breaks into nine pieces near the footer, and gathers again as the visitor
// scrolls, keeping fine cracks and surface scratches. «كل القطع كانت هنا من البداية».
//
// No three.js: a few KB of code.
import { gem, listSlots, onSlots, setRevealed, type GemSlot } from '../lib/gemBus'
import { posthog } from '../lib/posthog'

const IOR = 2.42

function planes(): Float32Array {
  const P: number[] = []
  const rad = (a: number) => (a * Math.PI) / 180
  const add = (x: number, y: number, z: number, d: number) => {
    const l = Math.hypot(x, y, z)
    P.push(x / l, y / l, z / l, d / l)
  }
  const gy = 0.025 // half girdle thickness
  const ty = 0.31 // table height
  add(0, 1, 0, ty)
  for (let k = 0; k < 8; k++) {
    const f = rad(k * 45)
    const h = rad(k * 45 + 22.5)
    let t = rad(34.5)
    add(Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f), Math.sin(t) + Math.cos(t) * gy)
    t = rad(40.75)
    add(Math.sin(t) * Math.cos(f), -Math.cos(t), Math.sin(t) * Math.sin(f), Math.sin(t) + Math.cos(t) * gy)
    t = rad(21)
    add(Math.sin(t) * Math.cos(h), Math.cos(t), Math.sin(t) * Math.sin(h), Math.sin(t) * 0.6 + Math.cos(t) * ty)
    t = rad(44)
    add(Math.sin(t) * Math.cos(h), Math.cos(t), Math.sin(t) * Math.sin(h), Math.sin(t) + Math.cos(t) * gy)
    t = rad(43)
    add(Math.sin(t) * Math.cos(h), -Math.cos(t), Math.sin(t) * Math.sin(h), Math.sin(t) + Math.cos(t) * gy)
  }
  for (let k = 0; k < 16; k++) {
    const f = rad(k * 22.5)
    add(Math.cos(f), 0, Math.sin(f), 1)
  }
  return new Float32Array(P)
}

// Nine seeds inside the stone: its Voronoi cells are the pieces it breaks into.
const SEEDS: [number, number, number][] = [
  [0, 0.12, 0],
  [0.62, 0.08, 0.12], [-0.28, 0.1, 0.6], [-0.5, 0.06, -0.38], [0.22, 0.1, -0.6],
  [0.36, -0.32, 0.3], [-0.38, -0.3, 0.06], [0.08, -0.34, -0.36], [0, -0.62, 0.02],
]
const NS = SEEDS.length
const NC = NS - 1

/** For piece i: the planes that cut it from its neighbours (inside: dot(n, p) <= d). */
function cuts(i: number): Float32Array {
  const out: number[] = []
  const a = SEEDS[i]
  for (let j = 0; j < NS; j++) {
    if (j === i) continue
    const b = SEEDS[j]
    let n = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const l = Math.hypot(n[0], n[1], n[2])
    n = n.map((x) => x / l)
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
    out.push(n[0], n[1], n[2], n[0] * m[0] + n[1] * m[1] + n[2] * m[2])
  }
  return new Float32Array(out)
}

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

const frag = (np: number, nb: number) => `
precision highp float;
#define NP ${np}
#define NB ${nb}
#define NC ${NC}
#define NS ${NS}
uniform vec2 uRes;
uniform float uTime, uReveal, uSpin, uK, uShard, uFlaw, uPour;
uniform mat3 uRot, uEnv, uSRT;
uniform vec3 uSO;
uniform vec4 uP[NP];
uniform vec4 uC[NC];
uniform vec3 uS[NS];
const float IOR = ${IOR.toFixed(2)};
const float F0 = 0.172;

float hash(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a*noise(p); p *= 2.03; a *= 0.5; } return s; }

// A dark studio in KON's royal teal: white key soft box, teal fill and horizon, a ring of strip lights and two
// small hard sources for the sparkle. Black everywhere else, so the facets read as contrast.
vec3 env(vec3 d){
  float y = d.y;
  vec3 c = mix(vec3(0.002,0.011,0.013), vec3(0.018,0.09,0.085), smoothstep(-0.5,0.95,y));
  c += vec3(1.0,0.965,0.9)*3.6*smoothstep(0.86,0.93, dot(d, normalize(vec3(-0.35,0.8,0.48))));
  c += vec3(0.62,1.0,0.93)*2.1*smoothstep(0.90,0.95, dot(d, normalize(vec3(0.75,0.35,0.55))));
  c += vec3(0.35,0.95,0.85)*0.8*smoothstep(0.045,0.0, abs(y-0.12))*smoothstep(-0.3,0.4,d.z);
  float a = atan(d.z, d.x);
  c += vec3(1.0,0.985,0.96)*1.8*smoothstep(0.93,1.0, cos(a*6.0 + uSpin*0.4))*smoothstep(-0.1,0.5,y)*smoothstep(0.95,0.4,y);
  c += vec3(1.0)*15.0*smoothstep(0.995,0.999, dot(d, normalize(vec3(0.2,0.9,-0.3))));
  // A slow soft box that circles the stone: the facets catch it one after another, even at rest.
  vec3 sw = normalize(vec3(cos(uTime*0.32), 0.42, sin(uTime*0.32)));
  c += vec3(0.9,1.0,0.98)*2.4*smoothstep(0.955,0.992, dot(d, sw));
  c += vec3(0.75,1.0,0.95)*10.0*smoothstep(0.996,0.9993, dot(d, normalize(vec3(-0.6,0.3,0.7))));
  c += vec3(0.012,0.08,0.075)*smoothstep(-0.2,-0.9,y);
  c += vec3(0.95,0.95,0.97)*1.4*smoothstep(0.86,0.94, dot(d, normalize(vec3(0.15,-0.55,0.82))));
  c += vec3(1.0)*1.2*smoothstep(0.06,0.0, abs(d.x+0.82))*smoothstep(-0.7,0.2,d.y)*smoothstep(0.9,0.2,d.y);
  return c;
}

bool inShard(){ return uShard > 0.5; }

bool hitOuter(vec3 ro, vec3 rd, out float t, out vec3 n){
  float tn = -1e5; float tf = 1e5; n = vec3(0.0,1.0,0.0); t = 0.0;
  for (int i = 0; i < NP; i++) {
    vec4 p = uP[i];
    float dn = dot(rd, p.xyz);
    float dist = p.w - dot(ro, p.xyz);
    if (abs(dn) < 1e-6) { if (dist < 0.0) return false; continue; }
    float ti = dist/dn;
    if (dn < 0.0) { if (ti > tn) { tn = ti; n = p.xyz; } }
    else { tf = min(tf, ti); }
  }
  if (inShard()) {
    for (int i = 0; i < NC; i++) {
      vec4 p = uC[i];
      float dn = dot(rd, p.xyz);
      float dist = p.w - dot(ro, p.xyz);
      if (abs(dn) < 1e-6) { if (dist < 0.0) return false; continue; }
      float ti = dist/dn;
      if (dn < 0.0) { if (ti > tn) { tn = ti; n = p.xyz; } }
      else { tf = min(tf, ti); }
    }
  }
  t = tn;
  return tn < tf && tf > 0.0;
}

float exitT(vec3 ro, vec3 rd, out vec3 n){
  float tf = 1e5; n = vec3(0.0,1.0,0.0);
  for (int i = 0; i < NP; i++) {
    vec4 p = uP[i];
    float dn = dot(rd, p.xyz);
    if (dn > 1e-5) { float ti = (p.w - dot(ro, p.xyz))/dn; if (ti < tf) { tf = ti; n = p.xyz; } }
  }
  if (inShard()) {
    for (int i = 0; i < NC; i++) {
      vec4 p = uC[i];
      float dn = dot(rd, p.xyz);
      if (dn > 1e-5) { float ti = (p.w - dot(ro, p.xyz))/dn; if (ti < tf) { tf = ti; n = p.xyz; } }
    }
  }
  return tf;
}

// Which piece a point belongs to, and how far it is from the wall to the next piece.
float wall(vec3 p, out vec3 wn, out float cell){
  float d1 = 1e5, d2 = 1e5; vec3 s1 = vec3(0.0), s2 = vec3(0.0); cell = 0.0;
  for (int i = 0; i < NS; i++) {
    vec3 s = uS[i];
    float d = dot(p-s, p-s);
    if (d < d1) { d2 = d1; s2 = s1; d1 = d; s1 = s; cell = float(i); }
    else if (d < d2) { d2 = d; s2 = s; }
  }
  vec3 e = s2 - s1;
  float l = length(e);
  wn = e/l;
  return (d2 - d1)/(2.0*l);
}

// Fine scratches on the polished surface: short straight lines in three directions, patchy.
float scratches(vec3 p){
  float s = 0.0;
  vec3 dirs[3];
  dirs[0] = normalize(vec3(0.8,0.1,0.6)); dirs[1] = normalize(vec3(-0.3,0.2,0.93)); dirs[2] = normalize(vec3(0.6,-0.4,-0.7));
  for (int k = 0; k < 3; k++) {
    float fk = float(k);
    float u = dot(p, dirs[k])*46.0 + noise(p*2.2 + fk*5.0)*3.0;
    float line = smoothstep(0.035, 0.0, abs(fract(u) - 0.5) - 0.46);
    float patch = smoothstep(0.62, 0.78, noise(p*3.1 + fk*11.0));
    float len = smoothstep(0.35, 0.65, noise(vec3(floor(u), fk, 0.0) + p*0.0));
    s += line*patch*len;
  }
  return clamp(s, 0.0, 1.0);
}

vec3 diamond(vec3 p, vec3 rd, vec3 n){
  float c = clamp(-dot(rd,n), 0.0, 1.0);
  float F = F0 + (1.0-F0)*pow(1.0-c, 5.0);
  vec3 col = env(uEnv*reflect(rd,n))*F;
  vec3 d = refract(rd, n, 1.0/IOR);
  vec3 thr = vec3(1.0-F);
  vec3 q = p;
  vec3 wn; float cellA, cellB;
  if (uFlaw > 0.0) wall(q, wn, cellA);
  for (int b = 0; b < NB; b++) {
    vec3 m;
    float t = exitT(q, d, m);
    vec3 q0 = q;
    q += d*t;
    // Healed fractures inside: where the light crosses from one piece into the next, the wall
    // throws back a faint sheet of light, like a feather in a natural stone.
    if (uFlaw > 0.0) {
      wall(q, wn, cellB);
      if (cellB != cellA) {
        col += thr*env(uEnv*reflect(d, wn))*0.075*uFlaw;
        thr *= 1.0 - 0.12*uFlaw;
      }
      cellA = cellB;
    }
    vec3 tr = refract(d, -m, IOR);
    if (dot(tr,tr) < 1e-5) { d = reflect(d, m); thr *= vec3(0.992,0.99,0.986); continue; }
    float ci = clamp(dot(d,m), 0.0, 1.0);
    float Fi = F0 + (1.0-F0)*pow(1.0-ci, 5.0);
    // Restrained fire: a little dispersion, enough to warm the edges, never a rainbow.
    vec3 tR = refract(d, -m, IOR-0.028);
    vec3 tB = refract(d, -m, IOR+0.036);
    vec3 e;
    e.g = env(uEnv*tr).g;
    e.r = dot(tR,tR) > 1e-5 ? env(uEnv*tR).r : e.g*0.6;
    e.b = dot(tB,tB) > 1e-5 ? env(uEnv*tB).b : e.g*0.6;
    col += thr*(1.0-Fi)*e;
    thr *= Fi;
    d = reflect(d, m);
  }
  col += thr*env(uEnv*d)*0.55;
  return col;
}

vec3 coal(vec3 p, vec3 rd, vec3 n, float seam){
  vec3 e = vec3(0.05,0.0,0.0);
  vec3 sp = p*5.0;
  vec3 g = vec3(fbm(sp+e.xyy*5.0)-fbm(sp-e.xyy*5.0), fbm(sp+e.yxy*5.0)-fbm(sp-e.yxy*5.0), fbm(sp+e.yyx*5.0)-fbm(sp-e.yyx*5.0));
  vec3 nb = normalize(n + g*1.6);
  vec3 L = normalize(uRot*vec3(-0.35,0.8,0.48));
  vec3 L2 = normalize(uRot*vec3(0.75,0.35,0.55));
  float dif = max(dot(nb,L), 0.0);
  vec3 col = vec3(0.03,0.036,0.038)*(0.3+0.9*dif) + vec3(0.01,0.05,0.045)*max(dot(nb,L2),0.0);
  vec3 h = normalize(L - rd);
  col += vec3(0.7,0.85,0.85)*(pow(max(dot(nb,h),0.0),40.0)*0.16 + pow(max(dot(n,h),0.0),260.0)*0.9);
  float fr = pow(1.0-max(dot(-rd,n),0.0), 3.0);
  col += vec3(0.06,0.3,0.27)*fr*0.55;
  col += vec3(0.22,1.0,0.86)*seam*(0.7 + 0.3*sin(uTime*1.6 + p.y*6.0));
  return col;
}

vec3 shade(vec3 p, vec3 rd, vec3 n){
  if (inShard() || uReveal >= 0.999) return diamond(p, rd, n)*1.3;
  float s = abs(fbm(p*2.6 + vec3(0.0, uTime*0.025, 0.0)) - 0.5);
  float seam = smoothstep(0.02, 0.0, s);
  float q = 0.62*fbm(p*1.7 + 7.0) + 0.38*clamp(s*5.0, 0.0, 1.0);
  float T = mix(-0.06, 1.02, uReveal);
  float m = smoothstep(T+0.035, T-0.035, q);
  vec3 col = vec3(0.0);
  if (m < 0.999) col += coal(p, rd, n, seam)*(1.0-m);
  if (m > 0.001) col += diamond(p, rd, n)*m*1.3;
  float edge = smoothstep(0.07, 0.0, abs(q-T))*step(0.001, uReveal)*(1.0-step(0.999, uReveal));
  col += vec3(0.5,1.0,0.92)*edge*edge*0.9;
  return col;
}

void main(){
  float s = 0.5*min(uRes.x, uRes.y);
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/s;
  vec3 ro = vec3(0.0, 0.0, 3.6);
  vec2 o[4];
  o[0] = vec2(-0.25,-0.25); o[1] = vec2(0.25,-0.25); o[2] = vec2(-0.25,0.25); o[3] = vec2(0.25,0.25);
  float cov = 0.0; float tBest = 0.0; vec3 nBest = vec3(0.0); vec3 rdBest = vec3(0.0); bool hit = false;
  vec3 roO = uSRT*(uRot*ro - uSO);
  for (int i = 0; i < 4; i++) {
    vec2 u = uv + o[i]/s;
    vec3 rd = uSRT*(uRot*normalize(vec3(u*uK, -1.0)));
    float t; vec3 n;
    if (hitOuter(roO, rd, t, n)) { cov += 0.25; if (!hit) { hit = true; tBest = t; nBest = n; rdBest = rd; } }
  }
  if (!hit) { gl_FragColor = vec4(0.0); return; }
  // The entrance: the stone fills from the bottom like poured water, with a soft lit surface.
  float lip = 0.0;
  if (uPour < 0.999) {
    float lvl = mix(-1.25, 1.25, uPour) + (sin(uv.x*6.0 + uTime*3.1)*0.035 + sin(uv.x*13.0 - uTime*4.3)*0.015)*(1.0-uPour);
    float d = lvl - uv.y;
    float soft = 3.0/s;
    cov *= smoothstep(-soft, soft, d);
    if (cov <= 0.0) { gl_FragColor = vec4(0.0); return; }
    lip = exp(-max(d, 0.0)*26.0)*(1.0-uPour);
  }
  vec3 p = roO + rdBest*tBest;
  vec3 col = shade(p, rdBest, nBest);
  col += vec3(0.45,1.0,0.9)*lip*1.4;
  if (uFlaw > 0.0 && !inShard()) {
    // Where the pieces met: a hairline crack on the surface, dark at its heart, lit at its lip.
    vec3 wn; float cell;
    float w = wall(p, wn, cell);
    float px = 3.6*uK/s;
    float crack = smoothstep(px*2.4, px*0.3, w);
    float lip = smoothstep(px*4.0, px*1.4, w) - crack;
    col = mix(col, col*0.28, crack*0.85*uFlaw) + vec3(1.0,0.97,0.92)*lip*0.34*uFlaw;
    float sc = scratches(p);
    col += env(uEnv*reflect(rdBest, nBest))*sc*0.05*uFlaw + vec3(0.9)*sc*0.035*uFlaw;
  }
  col = vec3(1.0) - exp(-col*1.12);
  // A breath of grain, like a photograph, so the gradients never band.
  col += (hash(vec3(gl_FragCoord.xy, uTime)) - 0.5)/255.0;
  gl_FragColor = vec4(col*cov, cov);
}
`

const rotY = (a: number) => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)]
const rotX = (a: number) => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)]
/** Column-major rotation about a unit axis. */
function rotAxis(x: number, y: number, z: number, a: number) {
  const c = Math.cos(a), s = Math.sin(a), t = 1 - c
  return [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c]
}
// column-major 3x3 multiply
function mul(a: number[], b: number[]) {
  const r = new Array(9).fill(0)
  for (let c = 0; c < 3; c++) for (let rr = 0; rr < 3; rr++) for (let k = 0; k < 3; k++) r[c * 3 + rr] += a[k * 3 + rr] * b[c * 3 + k]
  return r
}
const mv = (m: number[], v: number[]) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]
const transpose = (m: number[]) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1]
const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10)
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// Each piece's flight: where it drifts and how it turns while the stone is apart.
const FLIGHT = SEEDS.map((s, i) => {
  const r = (k: number) => { const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x) }
  const l = Math.hypot(s[0], s[1], s[2]) || 1
  const dir = i === 0 ? [r(1) - 0.5, 0.6, r(2) - 0.5] : [s[0] / l + (r(1) - 0.5) * 0.5, s[1] / l * 0.8 + (r(2) - 0.4) * 0.6, s[2] / l + (r(3) - 0.5) * 0.5]
  const dl = Math.hypot(dir[0], dir[1], dir[2])
  let ax = [r(4) - 0.5, r(5) - 0.5, r(6) - 0.5]
  const al = Math.hypot(ax[0], ax[1], ax[2]) || 1
  ax = ax.map((x) => x / al)
  return { dir: dir.map((x) => x / dl), dist: 1.1 + r(7) * 0.9, ax, turn: (r(8) - 0.5) * 3.4, bob: r(9) * 6.28 }
})

export interface DiamondOpts {
  reduced: boolean
  touch: boolean
  high: boolean
  edition: 'a' | 'b'
}

export function startDiamond({ reduced, touch, high, edition }: DiamondOpts): () => void {
  const fly = edition === 'b'
  const canvas = document.createElement('canvas')
  canvas.className = fly ? 'gem-fly' : 'gem-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance' })
  if (!ctx) return () => {}
  const gl: WebGLRenderingContext = ctx
  // Software GL (SwiftShader, llvmpipe: no GPU, or lab tools like Lighthouse) would draw this on the
  // CPU and freeze the page. There the drawn poster stays. ?gl=force overrides it for QA.
  const dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
  const qa = new URLSearchParams(location.search)
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer) && qa.get('gl') !== 'force') {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return () => {}
  }
  const P = planes()
  const np = P.length / 4
  if (gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) < np + NC + NS + 24) return () => {}

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[gem]', gl.getShaderInfoLog(s)); return null }
    return s
  }
  const vs = sh(gl.VERTEX_SHADER, VERT)
  const fs = sh(gl.FRAGMENT_SHADER, frag(np, touch || !high ? 4 : 5))
  if (!vs || !fs) return () => {}
  const prog = gl.createProgram()!
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return () => {}
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = (n: string) => gl.getUniformLocation(prog, n)
  const uRes = U('uRes'), uTime = U('uTime'), uReveal = U('uReveal'), uSpin = U('uSpin'), uRot = U('uRot'), uEnv = U('uEnv')
  const uPour = U('uPour'), uK = U('uK'), uShard = U('uShard'), uFlaw = U('uFlaw'), uSRT = U('uSRT'), uSO = U('uSO'), uC = U('uC')
  gl.uniform4fv(U('uP'), P)
  gl.uniform3fv(U('uS'), new Float32Array(SEEDS.flat()))
  gl.uniform4fv(uC, cuts(0))
  const CUTS = SEEDS.map((_, i) => cuts(i))
  gl.clearColor(0, 0, 0, 0)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  let active: GemSlot | null = null
  let raf = 0
  let alive = true
  let quality = 1
  let drawn = false
  let shown = 0 // displayed reveal (eased)
  let px = 0, py = 0, tx = 0, ty = 0
  const t0 = performance.now()
  let lastMove = 0
  // A stage clock that only moves while frames are drawn, so a slow first frame never skips the pour.
  let clock = 0
  let lastFrame = 0
  let slow = 0, frames = 0, lazy = false
  const visible = new Map<HTMLElement, number>()
  // QA: ?gp=pitch&gy=yaw&gr=reveal pin the stone; ?gs=scatter pins the pieces (edition b).
  const pin = (k: string) => (qa.has(k) ? Number(qa.get(k)) : NaN)
  const pinP = pin('gp'), pinY = pin('gy'), pinR = pin('gr'), pinS = pin('gs')
  const maxDpr = high ? 2 : 1.5

  // ---------- edition a: the canvas lives inside the slot on screen ----------
  const size = () => {
    if (fly || !active) return
    const r = active.el.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * quality
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
  }

  const pick = () => {
    if (fly) { if (!raf && alive) raf = requestAnimationFrame(frame); return }
    let best: GemSlot | null = null, ratio = 0
    for (const s of listSlots()) {
      const v = visible.get(s.el) ?? 0
      if (v > ratio) { ratio = v; best = s }
    }
    if (best && best !== active) {
      active?.el.classList.remove('gl-on')
      active = best
      if (active) {
        active.el.appendChild(canvas)
        ro.disconnect()
        ro.observe(active.el)
        drawn = false
        canvas.classList.remove('is-live')
        size()
      }
    }
    if (active && !raf && alive) raf = requestAnimationFrame(frame)
  }

  const io = new IntersectionObserver((es) => {
    for (const e of es) visible.set(e.target as HTMLElement, e.isIntersecting ? e.intersectionRatio + 0.001 : 0)
    pick()
  }, { threshold: [0, 0.1, 0.3, 0.6, 1] })
  const watch = () => { io.disconnect(); for (const s of listSlots()) io.observe(s.el); anchors = null }
  const offSlots = onSlots(watch)

  const ro = new ResizeObserver(() => size())
  const onResize = () => { size(); anchors = null }
  window.addEventListener('resize', onResize)

  // ---------- edition b: one fixed canvas that travels between anchors ----------
  let anchors: HTMLElement[] | null = null
  let bucket = ''
  let finaleEl: HTMLElement | null = null
  if (fly) {
    canvas.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:0;transform-origin:0 0;opacity:0;transition:opacity 0.25s'
    const host = document.querySelector('.stage') ?? document.body
    host.appendChild(canvas)
  }
  const getAnchors = () => {
    if (!anchors) {
      anchors = [...document.querySelectorAll<HTMLElement>('.gem-slot.gem-interactive, .gem-way, .gem-slot.gem-full')]
        .filter((el) => el.offsetParent !== null || getComputedStyle(el).position === 'fixed')
      finaleEl = document.querySelector<HTMLElement>('.gem-slot.gem-full')?.closest('section') ?? null
    }
    return anchors
  }
  const refresh = window.setInterval(() => { anchors = null }, 1500)

  interface Pose { x: number; y: number; w: number; h: number; k: number; scatter: number; leg: number; f: number; whole: boolean }
  const pose = (): Pose | null => {
    const A = getAnchors()
    if (!A.length) return null
    const vh = window.innerHeight
    const R = A.map((el) => el.getBoundingClientRect())
    const C = R.map((r) => r.top + r.height / 2 - vh / 2)
    // The first screen counts as 'centred' at the top of the page, whatever its layout.
    if (A[0].classList.contains('gem-interactive')) C[0] = -window.scrollY
    const last = A.length - 1
    const kOf = (i: number) => (A[i].classList.contains('gem-full') ? 0.56 : 0.325)
    let k = -1
    for (let i = 0; i <= last; i++) if (C[i] < 0) k = i
    const finale = A[last].classList.contains('gem-full')
    if (k < 0) return { ...rect(R[0]), k: kOf(0), scatter: 0, leg: -1, f: 0, whole: false }
    if (k === last) return { ...rect(R[last]), k: kOf(last), scatter: 0, leg: last, f: 1, whole: finale }
    const f = Math.min(1, Math.max(0, -C[k] / (C[k + 1] - C[k])))
    const e = ease(f)
    const a = R[k], b = R[k + 1]
    const intoFinale = finale && k + 1 === last
    // Near the footer the stone breaks apart early in the last leg, drifts, and gathers again as
    // the closing scene settles in the middle of the screen.
    const scatter = intoFinale ? sstep(0.02, 0.22, f) * (1 - sstep(0.55, 0.97, f)) : 0
    const m = intoFinale ? sstep(0.0, 0.35, f) : e
    return {
      x: lerp(a.left, b.left, m), y: lerp(a.top, b.top, intoFinale ? sstep(0, 0.3, f) : e),
      w: lerp(a.width, b.width, m), h: lerp(a.height, b.height, m),
      k: lerp(kOf(k), kOf(k + 1), m), scatter, leg: k, f, whole: intoFinale && f > 0.97,
    }
  }
  const rect = (r: DOMRect) => ({ x: r.left, y: r.top, w: r.width, h: r.height })

  // The visitor's hand: pointer anywhere over the hero on desktop, a finger on the stone on phones.
  let lx = -1, ly = -1
  const heroSlot = () => (fly ? listSlots().find((s) => s.mode === 'interactive') ?? null : active)
  const onMove = (e: PointerEvent) => {
    const slot = heroSlot()
    if (!slot || slot.mode !== 'interactive') return
    const host = slot.el.closest('section') ?? slot.el
    const r = host.getBoundingClientRect()
    if (e.clientY < r.top || e.clientY > r.bottom) { lx = -1; return }
    const sr = slot.el.getBoundingClientRect()
    tx = Math.max(-1, Math.min(1, ((e.clientX - (sr.left + sr.width / 2)) / (sr.width / 2)) * 0.8))
    ty = Math.max(-1, Math.min(1, ((e.clientY - (sr.top + sr.height / 2)) / (sr.height / 2)) * 0.8))
    if (lx >= 0) {
      const d = Math.hypot(e.clientX - lx, e.clientY - ly)
      const near = Math.hypot(e.clientX - (sr.left + sr.width / 2), e.clientY - (sr.top + sr.height / 2)) < sr.width * 0.75 ? 1.6 : 0.7
      gem.nudge += Math.min(d, 80) * near
      if (!gem.how) gem.how = e.pointerType === 'touch' ? 'touch' : 'pointer'
      lastMove = performance.now()
      if ((reduced || lazy) && !raf) raf = requestAnimationFrame(frame)
    }
    lx = e.clientX
    ly = e.clientY
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  const onScroll = () => { if ((reduced || lazy || fly) && !raf && alive) raf = requestAnimationFrame(frame) }
  window.addEventListener('scroll', onScroll, { passive: true })
  const onVis = () => { if (!document.hidden && !raf && alive) raf = requestAnimationFrame(frame) }
  document.addEventListener('visibilitychange', onVis)
  watch()
  if (fly) raf = requestAnimationFrame(frame)

  const target = (now: number) => {
    void now
    const el = clock
    const byHand = gem.nudge / (touch ? 1100 : 2600)
    const byScroll = Math.min(1, window.scrollY / (window.innerHeight * 0.75)) * 0.7
    // After the pour, the coal turns to diamond on its own, slowly and evenly; the visitor's hand
    // or the scroll only hurries it.
    const auto = reduced ? 1 : ease(Math.min(1, Math.max(0, (el - 1.4) / 4.2)))
    const t = Math.min(1, Math.max(byHand, byScroll, auto))
    if (t > gem.reveal) {
      if (byScroll >= t && byScroll > auto && !gem.how) gem.how = 'scroll'
      gem.reveal = t
    }
    return gem.reveal
  }

  const setCommon = (time: number, toWorld: number[], k: number, w: number, h: number) => {
    gl.uniform2f(uRes, w, h)
    gl.uniform1f(uTime, time)
    gl.uniform1f(uSpin, time + px * 2)
    gl.uniform1f(uK, k)
    gl.uniformMatrix3fv(uRot, false, new Float32Array(transpose(toWorld)))
  }
  const drawWhole = (toWorld: number[], flaw: number) => {
    gl.disable(gl.SCISSOR_TEST)
    gl.disable(gl.BLEND)
    gl.uniform1f(uShard, 0)
    gl.uniform1f(uFlaw, flaw)
    gl.uniformMatrix3fv(uSRT, false, new Float32Array(I3))
    gl.uniform3f(uSO, 0, 0, 0)
    gl.uniformMatrix3fv(uEnv, false, new Float32Array(toWorld))
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const drawPieces = (toWorld: number[], scatter: number, time: number, k: number, w: number, h: number) => {
    gl.disable(gl.SCISSOR_TEST)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.enable(gl.SCISSOR_TEST)
    gl.uniform1f(uShard, 1)
    gl.uniform1f(uFlaw, 0)
    gl.uniform1f(uReveal, 1)
    const aspect = w / h
    const sx = aspect > 1 ? Math.min(aspect, 2.2) : 1
    const sy = aspect < 1 ? Math.min(1 / aspect, 1.8) : 1
    const toObj = transpose(toWorld)
    const s = 0.5 * Math.min(w, h)
    const list = FLIGHT.map((fl, i) => {
      const drift = scatter * fl.dist * 1.55
      // Offsets are chosen in screen space (so pieces spread across a wide screen) and moved
      // into the stone's frame.
      const bob = Math.sin(time * 0.6 + fl.bob) * 0.05 * scatter
      const wo = [fl.dir[0] * drift * sx * 1.25, fl.dir[1] * drift * sy + bob, fl.dir[2] * drift * 0.6]
      const so = mv(toObj, wo)
      const R = rotAxis(fl.ax[0], fl.ax[1], fl.ax[2], fl.turn * scatter + scatter * time * 0.15 * Math.sign(fl.turn))
      const c = SEEDS[i]
      // keep the piece turning about its own centre, not the stone's
      const rc = mv(R, c)
      const off = [so[0] + c[0] - rc[0], so[1] + c[1] - rc[1], so[2] + c[2] - rc[2]]
      const cw = mv(toWorld, [off[0] + rc[0], off[1] + rc[1], off[2] + rc[2]])
      return { i, R, off, cw }
    }).sort((a, b) => a.cw[2] - b.cw[2])
    for (const p of list) {
      const z = 3.6 - p.cw[2]
      const cx = (p.cw[0] / (z * k)) * s + w / 2
      const cy = (p.cw[1] / (z * k)) * s + h / 2
      const rr = (0.95 / (z * k)) * s + 4
      const x0 = Math.max(0, Math.floor(cx - rr)), y0 = Math.max(0, Math.floor(cy - rr))
      const x1 = Math.min(w, Math.ceil(cx + rr)), y1 = Math.min(h, Math.ceil(cy + rr))
      if (x1 <= x0 || y1 <= y0) continue
      gl.scissor(x0, y0, x1 - x0, y1 - y0)
      gl.uniform4fv(uC, CUTS[p.i])
      gl.uniformMatrix3fv(uSRT, false, new Float32Array(transpose(p.R)))
      gl.uniform3f(uSO, p.off[0], p.off[1], p.off[2])
      gl.uniformMatrix3fv(uEnv, false, new Float32Array(mul(toWorld, p.R)))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    gl.disable(gl.SCISSOR_TEST)
    gl.disable(gl.BLEND)
  }

  function frame(now: number) {
    raf = 0
    if (!alive || document.hidden) { lastFrame = 0; return }
    let P: Pose | null = null
    if (fly) {
      P = pose()
      if (!P) { raf = requestAnimationFrame(frame); return }
      const vis = P.y < window.innerHeight && P.y + P.h > 0 && P.w > 2
      if (!vis) { canvas.style.opacity = '0'; lastFrame = 0; return }
    } else if (!active || !visible.get(active.el)) { lastFrame = 0; return }
    if (touch && now - lastFrame < 30) { raf = requestAnimationFrame(frame); return }
    const gap = lastFrame ? now - lastFrame : 16
    const dt = Math.min(0.1, gap / 1000)
    lastFrame = now
    clock += Math.min(dt, 0.034)
    const full = !fly && active!.mode === 'full'
    let goal = full ? 1 : target(now)
    if (P && (P.leg >= 1 || (P.leg === 0 && P.f > 0.25))) goal = 1 // once it leaves the first screen it travels as a diamond
    shown += (goal - shown) * (reduced ? 1 : Math.min(1, dt * 2.2))
    if (full && shown > 0.98 && gem.reveal < 1) { gem.reveal = 1; if (!gem.how) gem.how = 'finale' }
    if (shown > 0.985 && !gem.revealed) {
      setRevealed()
      posthog.capture('home_gem_revealed', { how: gem.how || (P && P.leg >= 0 ? 'scroll' : 'auto'), seconds: Math.round((now - t0) / 1000) })
    }
    px += (tx - px) * Math.min(1, dt * 3)
    py += (ty - py) * Math.min(1, dt * 3)
    const time = reduced ? 0 : (now - t0) / 1000
    const yaw = Number.isNaN(pinY) ? 0.35 + time * 0.2 + px * 0.55 : pinY
    const pitch = Number.isNaN(pinP) ? 0.2 - py * 0.16 : pinP
    if (!Number.isNaN(pinR)) shown = pinR
    const toWorld = mul(rotX(pitch), rotY(yaw))
    const a = performance.now()

    let W = canvas.width, H = canvas.height, k = 0.325
    if (P) {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * quality
      // Re-size the drawing buffer only in steps; between steps CSS scales it.
      const step = 48
      const bw = Math.max(step, Math.ceil(P.w / step) * step), bh = Math.max(step, Math.ceil(P.h / step) * step)
      const key = `${bw}x${bh}x${dpr.toFixed(2)}`
      if (key !== bucket) {
        bucket = key
        canvas.width = Math.round(bw * dpr)
        canvas.height = Math.round(bh * dpr)
        canvas.style.width = bw + 'px'
        canvas.style.height = bh + 'px'
      }
      W = canvas.width; H = canvas.height
      canvas.style.transform = `translate3d(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px,0) scale(${(P.w / bw).toFixed(4)},${(P.h / bh).toFixed(4)})`
      gl.viewport(0, 0, W, H)
      k = P.k
    }
    setCommon(time, toWorld, k, W, H)
    const pour = reduced ? 1 : ease(Math.min(1, clock / 1.6))
    gl.uniform1f(uPour, P && P.leg >= 1 ? 1 : pour)
    gl.uniform1f(uReveal, full ? 1 : shown)
    const scatter = P ? (Number.isNaN(pinS) ? P.scatter : pinS) : 0
    if (P && scatter > 0.004) drawPieces(toWorld, scatter, time, k, W, H)
    else {
      // Near the footer, once it has come back together, it keeps its cracks and scratches.
      const last = getAnchors().length - 1
      const marked = fly && P !== null && ((P.leg === last && P.whole) || (P.leg === last - 1 && P.f > 0.5) || !Number.isNaN(pinS))
      drawWhole(toWorld, marked ? 1 : 0)
    }
    if (P) {
      // On narrow screens the text runs edge to edge: the stone dims while it travels between
      // two stops, so it never fights a heading, and is whole again when it arrives.
      const narrow = window.innerWidth < 900
      const between = P.leg >= 0 && P.leg < getAnchors().length - 2 ? Math.sin(Math.PI * Math.min(1, Math.max(0, P.f))) : 0
      canvas.style.opacity = narrow ? (1 - 0.7 * between).toFixed(3) : '1'
      finaleEl?.classList.toggle('is-whole', P.leg === getAnchors().length - 1 || P.f > 0.9 && P.leg === getAnchors().length - 2)
      const hero = listSlots().find((s) => s.mode === 'interactive')
      hero?.el.style.setProperty('--rv', shown.toFixed(3))
      if (!drawn) {
        drawn = true
        for (const s of listSlots()) s.el.classList.add('gl-on')
      }
    } else {
      active!.el.style.setProperty('--rv', shown.toFixed(3))
      if (!drawn) {
        drawn = true
        canvas.classList.add('is-live')
        active!.el.classList.add('gl-on')
      }
    }
    // Adaptive resolution: if the GPU struggles, draw fewer pixels rather than drop frames.
    frames++
    if (performance.now() - a > (touch ? 28 : 18) || gap > (touch ? 70 : 45)) slow++
    if (frames >= 40) {
      if (slow > 12) {
        if (quality > 0.55) { quality *= 0.82; size(); bucket = '' }
        else lazy = true
      }
      frames = 0
      slow = 0
    }
    const settling = Math.abs(goal - shown) > 0.002 || Math.abs(tx - px) > 0.002 || Math.abs(ty - py) > 0.002 || now - lastMove < 600
    if ((!reduced && !lazy) || settling) raf = requestAnimationFrame(frame)
  }

  const onLost = (e: Event) => { e.preventDefault(); stop() }
  canvas.addEventListener('webglcontextlost', onLost)

  function stop() {
    alive = false
    cancelAnimationFrame(raf)
    window.clearInterval(refresh)
    io.disconnect()
    ro.disconnect()
    offSlots()
    window.removeEventListener('resize', onResize)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('visibilitychange', onVis)
    for (const s of listSlots()) s.el.classList.remove('gl-on')
    canvas.remove()
  }
  return () => {
    stop()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
