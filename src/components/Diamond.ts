// The stone: one small WebGL1 fragment shader that draws a round brilliant-cut diamond, exactly,
// as the intersection of 65 planes (table, 8 bezels, 8 stars, 8 upper girdles, 16 girdle sides,
// 8 pavilion mains, 8 lower girdles). Light is traced through it with up to 5 internal bounces,
// total internal reflection at the diamond's real critical angle, and a little RGB dispersion.
//
// It starts as coal: dark, rough, with teal seams of light. The more the visitor moves over it
// (or scrolls), the more the coal burns away from the seams and the diamond underneath shows.
// «مو كل قيمة تبان من أول نظرة», as an object.
//
// One canvas for the whole page. It moves into whichever gem slot is on screen (the hero, the
// closing scene) and stops drawing when none is. No three.js: about 9 KB of code.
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
    // crown mains (bezels) 34.5°, through the girdle edge
    let t = rad(34.5)
    add(Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f), Math.sin(t) + Math.cos(t) * gy)
    // pavilion mains 40.75°, down to the culet
    t = rad(40.75)
    add(Math.sin(t) * Math.cos(f), -Math.cos(t), Math.sin(t) * Math.sin(f), Math.sin(t) + Math.cos(t) * gy)
    // star facets 21°, cutting the table's corners
    t = rad(21)
    add(Math.sin(t) * Math.cos(h), Math.cos(t), Math.sin(t) * Math.sin(h), Math.sin(t) * 0.6 + Math.cos(t) * ty)
    // upper girdle facets 44°
    t = rad(44)
    add(Math.sin(t) * Math.cos(h), Math.cos(t), Math.sin(t) * Math.sin(h), Math.sin(t) + Math.cos(t) * gy)
    // lower girdle facets 43°
    t = rad(43)
    add(Math.sin(t) * Math.cos(h), -Math.cos(t), Math.sin(t) * Math.sin(h), Math.sin(t) + Math.cos(t) * gy)
  }
  for (let k = 0; k < 16; k++) {
    const f = rad(k * 22.5)
    add(Math.cos(f), 0, Math.sin(f), 1)
  }
  return new Float32Array(P)
}

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`

const frag = (np: number, nb: number) => `
precision highp float;
#define NP ${np}
#define NB ${nb}
uniform vec2 uRes;
uniform float uTime, uReveal, uSpin;
uniform mat3 uRot, uRotT;
uniform vec4 uP[NP];
const float IOR = ${IOR.toFixed(2)};
const float F0 = 0.172;

float hash(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a*noise(p); p *= 2.03; a *= 0.5; } return s; }

// A dark studio with soft boxes in KON's teal and white. World space, so the light stays put
// while the stone turns and the facets flash as they pass it.
vec3 env(vec3 d){
  float y = d.y;
  vec3 c = mix(vec3(0.004,0.018,0.022), vec3(0.028,0.15,0.14), smoothstep(-0.6,0.9,y));
  c += vec3(1.0,0.98,0.95)*3.4*smoothstep(0.86,0.93, dot(d, normalize(vec3(-0.35,0.8,0.48))));
  c += vec3(0.55,1.0,0.92)*2.2*smoothstep(0.90,0.95, dot(d, normalize(vec3(0.75,0.35,0.55))));
  c += vec3(0.35,0.95,0.85)*1.0*smoothstep(0.05,0.0, abs(y-0.12))*smoothstep(-0.3,0.4,d.z);
  float a = atan(d.z, d.x);
  c += vec3(0.9,1.0,1.0)*1.7*smoothstep(0.93,1.0, cos(a*6.0 + uSpin*0.4))*smoothstep(-0.1,0.5,y)*smoothstep(0.95,0.4,y);
  c += vec3(1.0)*14.0*smoothstep(0.995,0.999, dot(d, normalize(vec3(0.2,0.9,-0.3))));
  c += vec3(0.7,1.0,0.95)*11.0*smoothstep(0.996,0.9993, dot(d, normalize(vec3(-0.6,0.3,0.7))));
  c += vec3(0.02,0.12,0.11)*smoothstep(-0.2,-0.9,y);
  // Low front fill and a side strip, so the pavilion never goes dead in profile.
  c += vec3(0.75,1.0,0.96)*1.5*smoothstep(0.86,0.94, dot(d, normalize(vec3(0.15,-0.55,0.82))));
  c += vec3(1.0)*1.3*smoothstep(0.06,0.0, abs(d.x+0.82))*smoothstep(-0.7,0.2,d.y)*smoothstep(0.9,0.2,d.y);
  return c;
}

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
  return tf;
}

vec3 diamond(vec3 p, vec3 rd, vec3 n){
  float c = clamp(-dot(rd,n), 0.0, 1.0);
  float F = F0 + (1.0-F0)*pow(1.0-c, 5.0);
  vec3 col = env(uRotT*reflect(rd,n))*F;
  vec3 d = refract(rd, n, 1.0/IOR);
  vec3 thr = vec3(1.0-F);
  vec3 q = p;
  for (int b = 0; b < NB; b++) {
    vec3 m;
    float t = exitT(q, d, m);
    q += d*t;
    vec3 tr = refract(d, -m, IOR);
    if (dot(tr,tr) < 1e-5) { d = reflect(d, m); thr *= vec3(0.985,1.0,0.995); continue; }
    float ci = clamp(dot(d,m), 0.0, 1.0);
    float Fi = F0 + (1.0-F0)*pow(1.0-ci, 5.0);
    vec3 tR = refract(d, -m, IOR-0.05);
    vec3 tB = refract(d, -m, IOR+0.06);
    vec3 e;
    e.g = env(uRotT*tr).g;
    e.r = dot(tR,tR) > 1e-5 ? env(uRotT*tR).r : 0.0;
    e.b = dot(tB,tB) > 1e-5 ? env(uRotT*tB).b : 0.0;
    col += thr*(1.0-Fi)*e;
    thr *= Fi;
    d = reflect(d, m);
  }
  col += thr*env(uRotT*d)*0.6;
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
  col += vec3(0.7,0.85,0.85)*(pow(max(dot(nb,h),0.0),40.0)*0.18 + pow(max(dot(n,h),0.0),260.0)*0.9);
  float fr = pow(1.0-max(dot(-rd,n),0.0), 3.0);
  col += vec3(0.06,0.3,0.27)*fr*0.55;
  col += vec3(0.22,1.0,0.86)*seam*(0.75 + 0.3*sin(uTime*1.6 + p.y*6.0));
  return col;
}

vec3 shade(vec3 p, vec3 rd, vec3 n, out float a){
  float s = abs(fbm(p*2.6 + vec3(0.0, uTime*0.025, 0.0)) - 0.5);
  float seam = smoothstep(0.02, 0.0, s);
  // The coal burns away from its seams first: light was always inside.
  float q = 0.62*fbm(p*1.7 + 7.0) + 0.38*clamp(s*5.0, 0.0, 1.0);
  float T = mix(-0.06, 1.02, uReveal);
  float m = smoothstep(T+0.035, T-0.035, q);
  vec3 col = vec3(0.0);
  if (m < 0.999) col += coal(p, rd, n, seam)*(1.0-m);
  if (m > 0.001) col += diamond(p, rd, n)*m*1.35;
  float edge = smoothstep(0.045, 0.0, abs(q-T))*step(0.001, uReveal)*(1.0-step(0.999, uReveal));
  col += vec3(0.5,1.0,0.92)*edge*1.1;
  a = 1.0;
  return col;
}

void main(){
  float s = 0.5*min(uRes.x, uRes.y);
  vec2 uv = (gl_FragCoord.xy - 0.5*uRes)/s;
  vec3 ro = vec3(0.0, 0.0, 3.6);
  float k = 0.325;
  // 4 sub-samples for a soft silhouette; shade once.
  vec2 o[4];
  o[0] = vec2(-0.25,-0.25); o[1] = vec2(0.25,-0.25); o[2] = vec2(-0.25,0.25); o[3] = vec2(0.25,0.25);
  float cov = 0.0; float tBest = 0.0; vec3 nBest = vec3(0.0); vec3 rdBest = vec3(0.0); bool hit = false;
  vec3 roO = uRot*ro;
  for (int i = 0; i < 4; i++) {
    vec2 u = uv + o[i]/s;
    vec3 rd = uRot*normalize(vec3(u*k, -1.0));
    float t; vec3 n;
    if (hitOuter(roO, rd, t, n)) { cov += 0.25; if (!hit) { hit = true; tBest = t; nBest = n; rdBest = rd; } }
  }
  if (!hit) { gl_FragColor = vec4(0.0); return; }
  float a;
  vec3 col = shade(roO + rdBest*tBest, rdBest, nBest, a);
  col = vec3(1.0) - exp(-col*1.15);
  gl_FragColor = vec4(col*cov, cov);
}
`

const rotY = (a: number) => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)]
const rotX = (a: number) => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)]
// column-major 3x3 multiply
function mul(a: number[], b: number[]) {
  const r = new Array(9).fill(0)
  for (let c = 0; c < 3; c++) for (let rr = 0; rr < 3; rr++) for (let k = 0; k < 3; k++) r[c * 3 + rr] += a[k * 3 + rr] * b[c * 3 + k]
  return r
}
const transpose = (m: number[]) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]

export interface DiamondOpts {
  reduced: boolean
  touch: boolean
  high: boolean
}

export function startDiamond({ reduced, touch, high }: DiamondOpts): () => void {
  const canvas = document.createElement('canvas')
  canvas.className = 'gem-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  const ctx = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: 'high-performance' })
  if (!ctx) return () => {}
  const gl: WebGLRenderingContext = ctx
  // Software GL (SwiftShader, llvmpipe: no GPU, or lab tools like Lighthouse) would draw this on the
  // CPU and freeze the page. There the drawn poster stays. ?gl=force overrides it for QA.
  const dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const renderer = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer) && new URLSearchParams(location.search).get('gl') !== 'force') {
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return () => {}
  }
  const P = planes()
  const np = P.length / 4
  if (gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS) < np + 16) return () => {}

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
  const uRes = U('uRes'), uTime = U('uTime'), uReveal = U('uReveal'), uSpin = U('uSpin'), uRot = U('uRot'), uRotT = U('uRotT')
  gl.uniform4fv(U('uP'), P)
  gl.clearColor(0, 0, 0, 0)

  let active: GemSlot | null = null
  let raf = 0
  let alive = true
  let quality = 1
  let drawn = false
  let shown = 0 // displayed reveal (eased)
  let px = 0, py = 0, tx = 0, ty = 0
  const t0 = performance.now()
  let lastMove = 0
  let lastFrame = 0
  let slow = 0, frames = 0, lazy = false
  const visible = new Map<HTMLElement, number>()
  // QA: ?gp=pitch&gy=yaw&gr=reveal pin the stone for screenshots.
  const qa = new URLSearchParams(location.search)
  const pin = (k: string) => (qa.has(k) ? Number(qa.get(k)) : NaN)
  const pinP = pin('gp'), pinY = pin('gy'), pinR = pin('gr')

  const size = () => {
    if (!active) return
    const r = active.el.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, high ? 1.5 : 1.25) * quality
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr))
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
    gl.viewport(0, 0, w, h)
  }

  const pick = () => {
    let best: GemSlot | null = null, ratio = 0
    for (const s of listSlots()) {
      const v = visible.get(s.el) ?? 0
      if (v > ratio) { ratio = v; best = s }
    }
    // Nothing on screen: keep the canvas where it is and just stop drawing (frame() checks).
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
  const watch = () => { io.disconnect(); for (const s of listSlots()) io.observe(s.el) }
  const offSlots = onSlots(watch)
  watch()

  const ro = new ResizeObserver(() => size())
  const onResize = () => size()
  window.addEventListener('resize', onResize)

  // The visitor's hand: pointer anywhere over the hero on desktop, a finger on the stone on phones.
  let lx = -1, ly = -1
  const onMove = (e: PointerEvent) => {
    const slot = active
    if (!slot || slot.mode !== 'interactive') return
    const host = slot.el.closest('section') ?? slot.el
    const r = host.getBoundingClientRect()
    if (e.clientY < r.top || e.clientY > r.bottom) { lx = -1; return }
    const sr = slot.el.getBoundingClientRect()
    tx = Math.max(-1, Math.min(1, ((e.clientX - (sr.left + sr.width / 2)) / (sr.width / 2)) * 0.8))
    ty = Math.max(-1, Math.min(1, ((e.clientY - (sr.top + sr.height / 2)) / (sr.height / 2)) * 0.8))
    if (lx >= 0) {
      const d = Math.hypot(e.clientX - lx, e.clientY - ly)
      // Near the stone counts more than far from it.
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
  const onScroll = () => { if ((reduced || lazy) && active && !raf) raf = requestAnimationFrame(frame) }
  window.addEventListener('scroll', onScroll, { passive: true })

  const onVis = () => { if (!document.hidden && active && !raf) raf = requestAnimationFrame(frame) }
  document.addEventListener('visibilitychange', onVis)

  const target = (now: number) => {
    const el = (now - t0) / 1000
    const byHand = gem.nudge / (touch ? 1100 : 2600)
    const byScroll = Math.min(1, window.scrollY / (window.innerHeight * 0.75)) * 0.7
    // A slow tease if nobody touches it: the seams open a little, so the idea reads anyway.
    const auto = reduced ? 0.42 : Math.min(0.34, Math.max(0, (el - 1.6) / 9))
    const t = Math.min(1, Math.max(byHand, byScroll, auto))
    if (t > gem.reveal) {
      if (byScroll >= t && !gem.how) gem.how = 'scroll'
      gem.reveal = t
    }
    return gem.reveal
  }

  function frame(now: number) {
    raf = 0
    if (!alive || !active || document.hidden || !visible.get(active.el)) { lastFrame = 0; return }
    // Phones: 30 fps is plenty for a slowly turning stone, and half the battery.
    if (touch && now - lastFrame < 30) { raf = requestAnimationFrame(frame); return }
    const gap = lastFrame ? now - lastFrame : 16
    const dt = Math.min(0.1, gap / 1000)
    lastFrame = now
    const full = active.mode === 'full'
    const goal = full ? 1 : target(now)
    shown += (goal - shown) * (reduced ? 1 : Math.min(1, dt * 2.2))
    // Once the closing stone has shone, the one in the hero stays a diamond too.
    if (full && shown > 0.98 && gem.reveal < 1) { gem.reveal = 1; if (!gem.how) gem.how = 'finale' }
    if (shown > 0.985 && !gem.revealed && (!full || gem.reveal >= 1)) {
      setRevealed()
      posthog.capture('home_gem_revealed', { how: gem.how || 'auto', seconds: Math.round((now - t0) / 1000) })
    }
    px += (tx - px) * Math.min(1, dt * 3)
    py += (ty - py) * Math.min(1, dt * 3)
    const time = reduced ? 0 : (now - t0) / 1000
    const yaw = Number.isNaN(pinY) ? 0.35 + time * 0.2 + px * 0.55 : pinY
    const pitch = Number.isNaN(pinP) ? 0.2 - py * 0.16 : pinP
    if (!Number.isNaN(pinR)) shown = pinR
    const toWorld = mul(rotX(pitch), rotY(yaw))
    gl.uniformMatrix3fv(uRotT, false, new Float32Array(toWorld))
    gl.uniformMatrix3fv(uRot, false, new Float32Array(transpose(toWorld)))
    gl.uniform2f(uRes, canvas.width, canvas.height)
    gl.uniform1f(uTime, time)
    gl.uniform1f(uSpin, time + px * 2)
    gl.uniform1f(uReveal, full ? 1 : shown)
    const a = performance.now()
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    active.el.style.setProperty('--rv', shown.toFixed(3))
    if (!drawn) {
      drawn = true
      canvas.classList.add('is-live')
      active.el.classList.add('gl-on')
    }
    // Adaptive resolution: if the GPU struggles, draw fewer pixels rather than drop frames.
    frames++
    if (performance.now() - a > (touch ? 28 : 18) || gap > (touch ? 70 : 45)) slow++
    if (frames >= 40) {
      if (slow > 12) {
        if (quality > 0.55) { quality *= 0.82; size() }
        // Still too heavy at the lowest resolution: stop the idle turning and draw only when the
        // visitor moves, so the page itself never stutters.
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
    io.disconnect()
    ro.disconnect()
    offSlots()
    window.removeEventListener('resize', onResize)
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('visibilitychange', onVis)
    active?.el.classList.remove('gl-on')
    canvas.remove()
  }
  return () => {
    stop()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
