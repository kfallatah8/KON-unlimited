// The instrument: one object for the whole page, so every 3D moment belongs to the same family.
// Five antique-brass rings and a round brilliant diamond, drawn by one small WebGL1 fragment shader
// (signed-distance ray marching, no three.js, a few KB). Each chapter window asks for a pose: an
// armillary sphere in the hero, lenses receding behind a result, gates along a customer path, a
// lens choosing one option, a sealed gyroscope, five lenses on one stone, steps, a rising line, a
// balanced cage, and the armillary again at the close. The rings glide from one pose to the next,
// so the visitor watches one system re-arrange itself (version C's idea, in brass and ivory).
//
// One canvas. It moves into whichever window is on top, and leaves a still frame behind in the one
// it left, so stacked windows keep their picture without holding extra WebGL contexts.
import { inst, listSlots, onInst, type InstSlot, type PoseId } from '../lib/instBus'

// ---- the stone: a round brilliant (table, bezels, stars, pavilion mains, 16 girdle sides) ----
// Eight-fold symmetric, so the shader folds each point into one 22.5° wedge and only tests the
// eight planes that can bound it there. No uniform arrays: it fits phones' small uniform budgets.
function wedgePlanes(): string {
  const rad = (a: number) => (a * Math.PI) / 180
  const out: string[] = []
  const add = (x: number, y: number, z: number, d: number) => {
    const l = Math.hypot(x, y, z)
    out.push(`vec4(${(x / l).toFixed(5)},${(y / l).toFixed(5)},${(z / l).toFixed(5)},${(d / l).toFixed(5)})`)
  }
  const gy = 0.025, ty = 0.31
  add(0, 1, 0, ty)
  for (const f of [0, 45]) {
    let t = rad(34.5)
    add(Math.sin(t) * Math.cos(rad(f)), Math.cos(t), Math.sin(t) * Math.sin(rad(f)), Math.sin(t) + Math.cos(t) * gy)
    t = rad(40.75)
    add(Math.sin(t) * Math.cos(rad(f)), -Math.cos(t), Math.sin(t) * Math.sin(rad(f)), Math.sin(t) + Math.cos(t) * gy)
  }
  const t = rad(21)
  add(Math.sin(t) * Math.cos(rad(22.5)), Math.cos(t), Math.sin(t) * Math.sin(rad(22.5)), Math.sin(t) * 0.6 + Math.cos(t) * ty)
  for (const f of [0, 22.5]) add(Math.cos(rad(f)), 0, Math.sin(rad(f)), 1)
  return out.map((v, i) => `const vec4 G${i} = ${v};`).join('\n')
}

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

const FRAG = (steps: number) => `
precision highp float;
${wedgePlanes()}
uniform vec2 uRes, uAnchor;
uniform float uZoom, uCam, uTime;
uniform mat3 uRot;            // world -> instrument
uniform mat3 uRR[5];          // instrument -> ring local
uniform vec4 uRC[5];          // ring centre xyz, major radius
uniform vec2 uRP[5];          // tube radius, brightness
uniform vec4 uG;              // stone centre xyz, scale
uniform mat3 uGR, uGRT;
uniform vec4 uB;              // bounding sphere (world)

// A hunter-green studio with two ivory soft boxes and a warm brass rim. Fixed in the world, so
// the rings and facets catch it as they turn.
vec3 env(vec3 d){
  vec3 c = mix(vec3(0.008,0.03,0.02), vec3(0.04,0.15,0.1), smoothstep(-0.7,0.9,d.y));
  c += vec3(1.0,0.86,0.62)*0.42*smoothstep(-0.1,1.0,d.y);
  c += vec3(1.0,0.93,0.80)*2.6*smoothstep(0.84,0.95, dot(d, normalize(vec3(-0.45,0.72,0.55))));
  c += vec3(1.0,0.80,0.50)*1.3*smoothstep(0.74,0.93, dot(d, normalize(vec3(0.85,0.18,0.35))));
  c += vec3(1.0,0.95,0.86)*0.8*smoothstep(0.035,0.0,abs(d.y-0.1))*smoothstep(-0.3,0.7,d.z);
  c += vec3(0.30,0.50,0.38)*0.2*smoothstep(-0.2,1.0,-d.y);
  return c;
}
// for the stone: a black room with white strip lights and many small points, the classic jeweller's
// lighting, so facets snap between dark and bright and the dispersion shows as fire
vec3 envGem(vec3 d){
  float key = smoothstep(0.78, 0.92, dot(d, normalize(vec3(-0.45,0.72,0.55))));
  float rim = smoothstep(0.80, 0.94, dot(d, normalize(vec3(0.85,0.18,0.35))));
  float strips = smoothstep(0.82, 0.97, abs(sin(atan(d.z, d.x)*5.0 + d.y*2.0))) * smoothstep(-0.3, 0.6, d.y);
  float pts = pow(abs(sin(d.x*11.0+1.3)*sin(d.y*9.0+d.z*7.0)*sin(d.z*13.0-d.x*3.0)), 7.0);
  return vec3(0.006,0.01,0.008) + vec3(1.0,0.97,0.92)*(3.0*key + 1.1*strips + 2.6*pts) + vec3(1.0,0.82,0.52)*1.2*rim;
}

float sdTorus(vec3 q, float R, float r){ return length(vec2(length(q.xz)-R, q.y)) - r; }

// fold a stone-space point into the 0..22.5° wedge
vec3 wedge(vec3 q){
  float az = atan(q.z, q.x);
  az = abs(mod(az + 0.3926991, 0.7853982) - 0.3926991);
  float r = length(q.xz);
  return vec3(r*cos(az), q.y, r*sin(az));
}
float facets(vec3 w){
  float d = dot(w,G0.xyz)-G0.w;
  d = max(d, dot(w,G1.xyz)-G1.w); d = max(d, dot(w,G2.xyz)-G2.w);
  d = max(d, dot(w,G3.xyz)-G3.w); d = max(d, dot(w,G4.xyz)-G4.w);
  d = max(d, dot(w,G5.xyz)-G5.w); d = max(d, dot(w,G6.xyz)-G6.w);
  return max(d, dot(w,G7.xyz)-G7.w);
}
float gemD(vec3 p){
  vec3 q = uGR*(p-uG.xyz)/uG.w;
  float b = length(q) - 1.08;
  if (b > 0.08) return b*uG.w;
  q.y -= 0.29;
  return facets(wedge(q))*uG.w;
}

vec2 map(vec3 p){
  p = uRot*p;
  vec2 m = vec2(gemD(p), 5.0);
  for (int i = 0; i < 5; i++) {
    float d = sdTorus(uRR[i]*(p-uRC[i].xyz), uRC[i].w, uRP[i].x);
    if (d < m.x) m = vec2(d, float(i));
  }
  return m;
}

vec3 nrm(vec3 p){
  const vec2 k = vec2(1.0,-1.0);
  float e = 0.0012;
  return normalize(k.xyy*map(p+k.xyy*e).x + k.yyx*map(p+k.yyx*e).x + k.yxy*map(p+k.yxy*e).x + k.xxx*map(p+k.xxx*e).x);
}

vec3 tone(vec3 c){ c = 1.0 - exp(-c*1.25); return pow(c, vec3(0.88)); }

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/uRes.y;
  uv -= uAnchor*vec2(0.5*uRes.x/uRes.y, 0.5);
  vec3 ro = vec3(0.0, 0.0, uCam);
  vec3 rd = normalize(vec3(uv, -1.635*uZoom));

  // Bounding sphere: most pixels miss the instrument and stop here.
  vec3 oc = ro - uB.xyz;
  float bb = dot(oc, rd), cc = dot(oc,oc) - uB.w*uB.w, h = bb*bb - cc;
  if (h < 0.0) { gl_FragColor = vec4(0.0); return; }
  h = sqrt(h);
  float t = max(0.0, -bb - h), tEnd = -bb + h;

  vec2 m = vec2(1.0, -1.0);
  float glow = 1e3;
  for (int i = 0; i < ${steps}; i++) {
    vec3 p = ro + rd*t;
    m = map(p);
    if (m.y > 4.5) glow = min(glow, m.x);
    if (m.x < 0.0012*t) break;
    t += m.x*0.92;
    if (t > tEnd) { m.y = -1.0; break; }
  }
  // the stone's quiet halo, so it reads even from afar
  float halo = exp(-max(glow,0.0)*30.0)*0.14;
  if (m.y < -0.5 || m.x > 0.01*t) {
    gl_FragColor = vec4(vec3(1.0,0.86,0.6)*halo, halo);
    return;
  }

  vec3 p = ro + rd*t;
  vec3 col;
  if (m.y > 4.5) {
    // Diamond: flat facets (the plane that bounds this point), a little dispersion inside.
    vec3 q = uGR*(uRot*p-uG.xyz)/uG.w; q.y -= 0.29;
    float az0 = atan(q.z, q.x);
    float k = floor((az0 + 0.3926991)/0.7853982);
    float sg = sign(az0 - k*0.7853982); if (sg == 0.0) sg = 1.0;
    vec3 w = wedge(q);
    float best = dot(w,G0.xyz)-G0.w; vec3 nl = G0.xyz; float d;
    d = dot(w,G1.xyz)-G1.w; if (d > best) { best = d; nl = G1.xyz; }
    d = dot(w,G2.xyz)-G2.w; if (d > best) { best = d; nl = G2.xyz; }
    d = dot(w,G3.xyz)-G3.w; if (d > best) { best = d; nl = G3.xyz; }
    d = dot(w,G4.xyz)-G4.w; if (d > best) { best = d; nl = G4.xyz; }
    d = dot(w,G5.xyz)-G5.w; if (d > best) { best = d; nl = G5.xyz; }
    d = dot(w,G6.xyz)-G6.w; if (d > best) { best = d; nl = G6.xyz; }
    d = dot(w,G7.xyz)-G7.w; if (d > best) { best = d; nl = G7.xyz; }
    nl.z *= sg;
    float ph = k*0.7853982;
    nl = vec3(cos(ph)*nl.x - sin(ph)*nl.z, nl.y, sin(ph)*nl.x + cos(ph)*nl.z);
    mat3 back = mat3(uRot[0][0],uRot[1][0],uRot[2][0], uRot[0][1],uRot[1][1],uRot[2][1], uRot[0][2],uRot[1][2],uRot[2][2]);
    vec3 n = normalize(back*(uGRT*nl));
    float fr = 0.17 + 0.83*pow(1.0-max(dot(n,-rd),0.0), 5.0);
    vec3 refl = envGem(reflect(rd,n));
    // Each facet sends the eye to a different part of the room (a cheap stand-in for the light
    // bouncing inside), so the stone reads as a mosaic of bright and dark facets, like a real one.
    vec3 fw = normalize(back*(uGRT*nl));
    vec3 kk = normalize(vec3(fw.y*1.7 - fw.z, fw.z*1.3 + fw.x, fw.x*1.9 - fw.y) + vec3(q.x - q.z, q.z*1.4, q.y - q.x)*1.25 + 0.0001);
    vec3 inside = vec3(
      envGem(reflect(refract(rd,n,1.0/2.40), kk)).r,
      envGem(reflect(refract(rd,n,1.0/2.43), kk)).g,
      envGem(reflect(refract(rd,n,1.0/2.46), kk)).b);
    col = refl*fr + inside*(1.0-fr)*1.25;
    col = col*1.1 + vec3(0.01,0.014,0.012);
  } else {
    // Antique brass: a mirror tinted gold, with engraved degree ticks on every ring.
    vec3 n = nrm(p);
    int id = int(m.y + 0.5);
    float dim = 1.0;
    vec3 lp = vec3(0.0); float R = 1.0; float tb = 0.02;
    for (int i = 0; i < 5; i++) if (i == id) { lp = uRR[i]*(uRot*p-uRC[i].xyz); R = uRC[i].w; dim = uRP[i].y; tb = uRP[i].x; }
    float ang = atan(lp.z, lp.x);
    float outer = smoothstep(R-0.002, R+0.01, length(lp.xz));
    // engraving only on a thin band along the outer edge of each ring
    float band = outer * smoothstep(0.55, 0.15, abs(lp.y)/tb);
    float tick = smoothstep(0.93, 1.0, abs(cos(ang*36.0))) * band * 0.4;
    float fine = smoothstep(0.985, 1.0, abs(cos(ang*180.0))) * band * 0.18;
    vec3 brass = vec3(0.86,0.66,0.37);
    float fr = pow(1.0-max(dot(n,-rd),0.0), 5.0);
    vec3 r = env(reflect(rd,n));
    col = brass*r*1.05 + r*fr*0.4 + brass*0.09*(0.55+0.45*n.y);
    col *= 1.0 - tick - fine;
    col *= mix(0.22, 1.0, dim);
  }
  gl_FragColor = vec4(tone(col), 1.0);
}`

// ---- poses ----
type V3 = [number, number, number]
interface Ring { c: V3; R: number; t: number; e: V3; p: number; dim: number }
interface Pose { rings: Ring[]; g: V3; gs: number; gspin: number; cam: number; yaw: number; yawSpeed: number; pitch: number }

const ring = (c: V3, R: number, e: V3, p = 0, dim = 1, t = 0.024): Ring => ({ c, R, t, e, p, dim })

function pose(id: PoseId, focus: number): Pose {
  const base = { cam: 4.4, yaw: 0, yawSpeed: 0.05, pitch: 0.3, gspin: 0.35 }
  switch (id) {
    case 'result':
      return {
        ...base, cam: 4.6, yaw: 0.62, yawSpeed: 0, pitch: 0.14,
        rings: [0, 1, 2, 3, 4].map((i) => ring([0.5 - i * 0.25, 0.04 * i - 0.08, 0.9 - i * 0.45], 0.62, [90, 0, 0], 0, [1, 0.8, 0.62, 0.48, 0.38][i], 0.026)),
        g: [0.5, -0.08, 0.9], gs: 0.3,
      }
    case 'journey': {
      const k = Math.max(0, Math.min(4, focus))
      const x = (i: number) => 1.6 - i * 0.8
      return {
        ...base, cam: 5.1, yaw: 0, yawSpeed: 0, pitch: 0.08,
        rings: [0, 1, 2, 3, 4].map((i) => ring([x(i), Math.sin(i * 1.3) * 0.1, 0], 0.32, [90, 28, 0], 0, i <= k ? 1 : 0.3, 0.02)),
        g: [x(k), Math.sin(k * 1.3) * 0.1, 0], gs: 0.15,
      }
    }
    case 'lens':
      return {
        ...base, cam: 4.7, yaw: 0, yawSpeed: 0.04, pitch: 0.18,
        rings: [
          ring([0, 0, 0], 0.92, [90, 22, 0], 0, 1, 0.03),
          ring([1.35, 0.62, -0.5], 0.16, [40, 0, 20], 0.6, 0.4, 0.016),
          ring([-1.3, 0.7, -0.7], 0.16, [70, 0, -30], -0.5, 0.4, 0.016),
          ring([1.2, -0.72, -0.3], 0.16, [10, 0, 60], 0.45, 0.4, 0.016),
          ring([-1.25, -0.62, -0.2], 0.16, [80, 0, 10], -0.55, 0.4, 0.016),
        ],
        g: [0, 0, 0], gs: 0.26,
      }
    case 'sealed':
      return {
        ...base, cam: 3.7, yawSpeed: 0.03, pitch: 0.28,
        rings: [
          ring([0, 0, 0], 0.66, [90, 0, 0], 0.12, 1, 0.022),
          ring([0, 0, 0], 0.6, [0, 0, 0], -0.16, 1, 0.022),
          ring([0, 0, 0], 0.54, [45, 0, 45], 0.2, 1, 0.02),
          ring([0, 0, 0], 0.48, [-45, 0, 45], -0.24, 1, 0.02),
          ring([0, 0, 0], 0.42, [70, 0, -60], 0.28, 1, 0.018),
        ],
        g: [0, 0, 0], gs: 0.2,
      }
    case 'lenses': {
      const r = 1.05
      return {
        ...base, cam: 4.6, yaw: 0, yawSpeed: 0.06, pitch: 0.16,
        rings: [0, 1, 2, 3, 4].map((i) => {
          const a = Math.PI / 2 + (i * Math.PI * 2) / 5
          return ring([Math.cos(a) * r, Math.sin(a) * r, 0], 0.3, [0, 0, (a * 180) / Math.PI - 90], 0, 1, 0.022)
        }),
        g: [0, 0, 0], gs: 0.3,
      }
    }
    case 'steps':
      return {
        ...base, cam: 4.9, yaw: 0.25, yawSpeed: 0, pitch: 0.42,
        rings: [0, 1, 2, 3, 4].map((i) => ring([0.75 - i * 0.34, -0.95 + i * 0.4, 0], 0.56 - i * 0.07, [0, 0, 0], 0, 0.55 + i * 0.11, 0.024)),
        g: [-0.85, 1.12, 0], gs: 0.2,
      }
    case 'rise': {
      const ys = [-0.62, -0.6, -0.42, -0.08, 0.38]
      return {
        ...base, cam: 4.8, yaw: -0.2, yawSpeed: 0, pitch: 0.1,
        rings: [0, 1, 2, 3, 4].map((i) => ring([1.35 - i * 0.66, ys[i], 0], 0.17 + i * 0.045, [90, 0, 0], 0, i < 2 ? 0.4 : 1, 0.02)),
        g: [-1.35, 0.98, 0], gs: 0.2,
      }
    }
    case 'balance':
      return {
        ...base, cam: 4.5, yawSpeed: 0.1, pitch: 0.36,
        rings: [
          ring([0, 0, 0], 0.86, [90, 0, 0]),
          ring([0, 0, 0], 0.86, [0, 0, 0]),
          ring([0, 0, 0], 0.86, [0, 0, 90]),
          ring([0, 0, 0], 0.86, [90, 60, 0], 0, 0.7, 0.018),
          ring([0, 0, 0], 0.86, [90, -60, 0], 0, 0.7, 0.018),
        ],
        g: [0, 0, 0], gs: 0.28,
      }
    case 'close':
    case 'armillary':
    default:
      return {
        ...base, yawSpeed: 0.05, pitch: 0.3,
        rings: [
          ring([0, 0, 0], 1.0, [90, 0, 0], 0.1, 1, 0.026),
          ring([0, 0, 0], 0.9, [-12, 0, 23], -0.07),
          ring([0, 0, 0], 0.8, [64, 0, -30], 0.16),
          ring([0, 0, 0], 0.7, [30, 0, 60], -0.22),
          ring([0, 0, 0], 0.6, [80, 0, 40], 0.3, 1, 0.018),
        ],
        g: [0, 0, 0], gs: id === 'close' ? 0.4 : 0.34,
      }
  }
}

// Flatten a pose to numbers so two poses can be blended in one pass.
const flat = (P: Pose): number[] => {
  const o: number[] = [P.g[0], P.g[1], P.g[2], P.gs, P.gspin, P.cam, P.yaw, P.yawSpeed, P.pitch]
  for (const r of P.rings) o.push(r.c[0], r.c[1], r.c[2], r.R, r.t, r.e[0], r.e[1], r.e[2], r.p, r.dim)
  return o
}

// ---- small matrix helpers (column-major mat3 for WebGL) ----
type M3 = number[]
const rx = (a: number): M3 => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)]
const ry = (a: number): M3 => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)]
const rz = (a: number): M3 => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1]
function mul(a: M3, b: M3): M3 {
  const o = new Array(9).fill(0)
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o[c * 3 + r] += a[k * 3 + r] * b[c * 3 + k]
  return o
}
const tr = (m: M3): M3 => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]
const ap = (m: M3, v: V3): V3 => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]
const D = Math.PI / 180
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)

export interface InstOpts {
  reduced: boolean
  touch: boolean
  high: boolean
}

export function startInstrument({ reduced, touch, high }: InstOpts): () => void {
  const canvas = document.createElement('canvas')
  canvas.className = 'inst-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
  if (!ctx) return () => {}
  const gl: WebGLRenderingContext = ctx
  // Software GL (no GPU, or lab tools like Lighthouse) would draw this on the CPU and stall the
  // page. There the still pictures stay. ?gl=force overrides it for QA and for making the stills.
  const qa = new URLSearchParams(location.search)
  const dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer) && qa.get('gl') !== 'force') {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return () => {}
  }
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('[inst]', gl.getShaderInfoLog(s)); return null }
    return s
  }
  const vs = sh(gl.VERTEX_SHADER, VERT)
  const fs = sh(gl.FRAGMENT_SHADER, FRAG(touch ? 72 : 96))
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
  const u = {
    res: U('uRes'), anchor: U('uAnchor'), zoom: U('uZoom'), cam: U('uCam'), time: U('uTime'), rot: U('uRot'),
    rr: U('uRR'), rc: U('uRC'), rp: U('uRP'), g: U('uG'), gr: U('uGR'), grt: U('uGRT'), b: U('uB'),
  }
  gl.clearColor(0, 0, 0, 0)

  let active: InstSlot | null = null
  let raf = 0
  let alive = true
  let quality = 1
  let drawn = false
  let lazy = false
  // pose blending
  let cur = flat(pose('armillary', inst.focus))
  let from = cur.slice()
  let to = cur.slice()
  let blendT = 1
  let curId: PoseId | null = null
  let curFocus = inst.focus
  // accumulated phases (so speed changes never jump)
  const phase = [0, 0, 0, 0, 0]
  let yawPhase = 0, gemPhase = 0
  let px = 0, py = 0, tx = 0, ty = 0
  const t0 = performance.now()
  let lastFrame = 0, frames = 0, slow = 0
  let paused = false

  const frameOf = (s: InstSlot): [number, number, number] => (s.frame ? s.frame() : [0, 0, 0.8])

  const size = () => {
    if (!active) return
    const r = active.el.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, high ? 1.5 : 1.2) * quality
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
  }
  const ro = new ResizeObserver(() => { size(); kick() })

  const setPose = (id: PoseId, now: boolean) => {
    const next = flat(pose(id, inst.focus))
    curId = id
    curFocus = inst.focus
    if (now || reduced) { cur = next; from = next.slice(); to = next.slice(); blendT = 1; return }
    from = cur.slice()
    to = next
    blendT = 0
  }

  // Which slot is on top: the last one (page order) that fills the middle of the screen.
  // Stacked windows overlap, so a later window always covers an earlier one.
  const pick = () => {
    const vh = window.innerHeight
    let best: InstSlot | null = null
    const all = listSlots().sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    for (const s of all) {
      const r = s.el.getBoundingClientRect()
      if (r.height && r.bottom > vh * 0.32 && r.top < vh * 0.62) best = s
    }
    if (best && best !== active) {
      if (active && drawn) still(active)
      move(best)
    }
    paused = !best
    kick()
  }

  const move = (s: InstSlot) => {
    active?.el.classList.remove('inst-on')
    const first = !curId
    active = s
    s.el.appendChild(canvas)
    s.el.querySelector('.inst-still')?.remove()
    ro.disconnect()
    ro.observe(s.el)
    size()
    setPose(s.pose, first)
    s.el.classList.add('inst-on')
  }

  // Leave a still picture of the last frame in the slot we are leaving.
  const still = (s: InstSlot) => {
    try {
      const c = document.createElement('canvas')
      c.className = 'inst-still'
      c.width = canvas.width
      c.height = canvas.height
      c.getContext('2d')?.drawImage(canvas, 0, 0)
      s.el.appendChild(c)
    } catch { /* tainted or lost: the CSS backdrop stays */ }
  }

  let ticking = false
  const onScroll = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => { ticking = false; pick() })
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  const offBus = onInst(() => {
    if (active && curId && (inst.focus !== curFocus)) setPose(curId, false)
    pick()
  })

  const onMove = (e: PointerEvent) => {
    if (touch || !active) return
    const r = active.el.getBoundingClientRect()
    if (e.clientY < r.top || e.clientY > r.bottom) return
    tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)))
    ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)))
    kick()
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  const onVis = () => kick()
  document.addEventListener('visibilitychange', onVis)

  function kick() {
    if (alive && active && !raf && !paused) raf = requestAnimationFrame(frame)
  }

  function frame(now: number) {
    raf = 0
    if (!alive || !active || document.hidden || paused) { lastFrame = 0; return }
    if (touch && now - lastFrame < 30) { raf = requestAnimationFrame(frame); return }
    const gap = lastFrame ? now - lastFrame : 16
    const dt = Math.min(0.1, gap / 1000)
    lastFrame = now
    if (blendT < 1) {
      blendT = Math.min(1, blendT + dt / 1.9)
      const k = ease(blendT)
      for (let i = 0; i < cur.length; i++) cur[i] = from[i] + (to[i] - from[i]) * k
    }
    const motion = reduced ? 0 : 1
    px += (tx - px) * Math.min(1, dt * 2.5)
    py += (ty - py) * Math.min(1, dt * 2.5)
    const [gx, gy, gz, gs, gspin, cam, yaw0, yawSpeed, pitch0] = cur
    yawPhase += yawSpeed * dt * motion
    gemPhase += gspin * dt * motion
    const yaw = yaw0 + yawPhase + px * 0.32
    const pitch = pitch0 + py * 0.12
    // world -> instrument: undo pitch then yaw
    const toWorld = mul(rx(pitch), ry(yaw))
    const toLocal = tr(toWorld)
    const RR: number[] = [], RC: number[] = [], RP: number[] = []
    let bound = 0
    const bc: V3 = [0, 0, 0]
    for (let i = 0; i < 5; i++) {
      const o = 9 + i * 10
      phase[i] += cur[o + 8] * dt * motion
      const M = mul(ry(phase[i] + cur[o + 6] * D), mul(rx(cur[o + 5] * D), rz(cur[o + 7] * D)))
      RR.push(...tr(M))
      RC.push(cur[o], cur[o + 1], cur[o + 2], cur[o + 3])
      RP.push(cur[o + 4], cur[o + 9])
      bound = Math.max(bound, Math.hypot(cur[o], cur[o + 1], cur[o + 2]) + cur[o + 3] + cur[o + 4] + 0.05)
    }
    bound = Math.max(bound, Math.hypot(gx, gy, gz) + gs * 1.12 + 0.2)
    const bw = ap(toWorld, bc)
    const GR = mul(rx(0.18), ry(gemPhase))
    const [ax, ay, fit] = frameOf(active)
    // Fit the whole pose (its bounding sphere) to the requested share of the slot's height,
    // but never wider than the room between its centre and the nearer side edge.
    const W = canvas.width, H = canvas.height
    const cx = ((ax + 1) / 2) * W
    const diam = Math.min(fit * H, 1.84 * Math.min(cx, W - cx), 0.96 * W)
    const zoom = ((diam / H) * cam) / (1.635 * 2 * bound)
    gl.uniform2f(u.res, canvas.width, canvas.height)
    gl.uniform2f(u.anchor, ax, ay)
    gl.uniform1f(u.zoom, zoom)
    gl.uniform1f(u.cam, cam)
    gl.uniform1f(u.time, (now - t0) / 1000)
    gl.uniformMatrix3fv(u.rot, false, new Float32Array(toLocal))
    gl.uniformMatrix3fv(u.rr, false, new Float32Array(RR))
    gl.uniform4fv(u.rc, new Float32Array(RC))
    gl.uniform2fv(u.rp, new Float32Array(RP))
    gl.uniform4f(u.g, gx, gy, gz, gs)
    gl.uniformMatrix3fv(u.gr, false, new Float32Array(tr(GR)))
    gl.uniformMatrix3fv(u.grt, false, new Float32Array(GR))
    gl.uniform4f(u.b, bw[0], bw[1], bw[2], bound)
    const a = performance.now()
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!drawn) {
      drawn = true
      canvas.classList.add('is-live')
    }
    frames++
    if (performance.now() - a > (touch ? 26 : 16) || gap > (touch ? 70 : 42)) slow++
    if (frames >= 40) {
      if (slow > 12) {
        if (quality > 0.55) { quality *= 0.82; size() }
        else lazy = true
      }
      frames = 0
      slow = 0
    }
    const settling = blendT < 1 || Math.abs(tx - px) > 0.002 || Math.abs(ty - py) > 0.002
    if ((!reduced && !lazy) || settling) raf = requestAnimationFrame(frame)
  }

  const onLost = (e: Event) => { e.preventDefault(); stop() }
  canvas.addEventListener('webglcontextlost', onLost)

  function stop() {
    alive = false
    cancelAnimationFrame(raf)
    ro.disconnect()
    offBus()
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onScroll)
    window.removeEventListener('pointermove', onMove)
    document.removeEventListener('visibilitychange', onVis)
    active?.el.classList.remove('inst-on')
    canvas.remove()
  }
  pick()
  return () => {
    stop()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
