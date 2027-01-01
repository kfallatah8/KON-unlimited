// The picture: camera frame, real 3D pieces, what passes in front of them, their shadow on the skin,
// the glow of their highlights. Scene space = source pixels (x right, y up, z toward the viewer),
// drawn with an orthographic camera, so a point solved from the landmarks lands exactly where the
// picture shows it. The canvas is never mirrored here: the page flips it for the selfie view.
import * as THREE from 'three';
import { buildStudio } from './studio.js';
import { makeMaterials, envRot, envGain, envTint } from './mats.js';
import { useMaterials } from './jewel.js';
import { TRIS } from './canon.js';

const FS_V = /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const BG_F = /* glsl */`
precision highp float;
uniform sampler2D tVideo; uniform sampler2D tPerson;
uniform float uHasPerson, uAtmo, uAspect, uTime, uMotes;
uniform vec2 uFace, uPx; uniform float uFaceR;
varying vec2 vUv;
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
void main() {
  vec3 c = texture2D(tVideo, vUv).rgb;
  if (uAtmo > 0.001) {
    // the room steps back a little and a pool of light stays on her: tone only, and a wide soft edge, so no outline shows
    vec2 mu = vec2(vUv.x, 1.0 - vUv.y);
    vec2 d = (vUv - uFace) * vec2(uAspect, 1.0);
    float pool = smoothstep(uFaceR * 4.8, uFaceR * 1.2, length(d));
    float keep = smoothstep(uFaceR * 3.8, uFaceR * 1.7, length(d));
    if (uHasPerson > 0.5) {
      float s = 0.0;
      for (int i = 0; i < 10; i++) { float a = float(i) * 2.39996, r = sqrt((float(i) + 0.5) / 10.0) * 0.024; s += texture2D(tPerson, mu + vec2(cos(a), sin(a) * uAspect) * r).r; }
      keep = smoothstep(0.16, 0.74, s / 10.0);
    }
    float l = luma(c);
    vec3 room = mix(c, vec3(l), 0.28) * vec3(0.80, 0.87, 0.89) * mix(0.50, 0.90, pool);
    if (uMotes > 0.001) {
      // the air of the room: a few soft motes of warm light, far out of focus, rising slowly behind her
      float m = 0.0;
      for (int i = 0; i < 11; i++) {
        float f = float(i), a = h1(f + 1.0), b = h1(f + 7.3), e = h1(f + 3.9);
        vec2 p = vec2(a + sin(uTime * (0.07 + 0.05 * e) + f * 2.1) * 0.035, fract(b + uTime * (0.004 + 0.007 * e)));
        float r = mix(0.010, 0.034, h1(f + 9.1));
        float dd = length((vUv - p) * vec2(uAspect, 1.0));
        m += smoothstep(r, r * 0.45, dd) * (0.55 + 0.45 * sin(uTime * (0.35 + e) + f * 4.0)) * mix(0.05, 0.13, e);
      }
      room += vec3(1.0, 0.86, 0.62) * m * uMotes * (0.35 + 0.65 * (1.0 - l));
    }
    vec3 subj = c * mix(0.94, 1.03, pool);
    c = mix(c, mix(room, subj, keep), uAtmo);
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

// the finished camera picture onto the screen: with the shadows of the pieces, or as what passes in front of them
const COMP_F = /* glsl */`
precision highp float;
uniform sampler2D tBg; uniform sampler2D tPerson; uniform sampler2D tHair; uniform sampler2D tSh; uniform sampler2D tAO;
uniform float uHasPerson, uHasHair, uShK, uPass;
uniform vec2 uShOff;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tBg, vUv).rgb;
  vec2 mu = vec2(vUv.x, 1.0 - vUv.y);
  float person = uHasPerson > 0.5 ? smoothstep(0.30, 0.62, texture2D(tPerson, mu).r) : 1.0;
  float hair = uHasHair > 0.5 ? smoothstep(0.40, 0.68, texture2D(tHair, mu).r) : 0.0;
  float a = 1.0;
  if (uPass < 0.5) {
    float sh = texture2D(tSh, vUv - uShOff).a, ao = texture2D(tAO, vUv - uShOff * 0.42).a;
    // a fine chain still seats itself with a thin dark line; a solid piece does not go black
    float k = min(1.0 - exp(-(sh * 2.4 + ao * 2.0)), 0.84) * uShK * mix(0.3, 1.0, person);
    c *= mix(vec3(1.0), vec3(0.50, 0.42, 0.39), k);
  } else if (uPass < 1.5) a = hair;
  else a = max(hair, 1.0 - person);
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;

const HAIRCUT_F = /* glsl */`
precision highp float; uniform sampler2D tHair; varying vec2 vUv;
void main() { float hair = smoothstep(0.40, 0.68, texture2D(tHair, vec2(vUv.x, 1.0 - vUv.y)).r); gl_FragColor = vec4(vec3(1.0 - hair), 1.0); }`;

const BLUR_F = /* glsl */`
precision highp float; uniform sampler2D tMap; uniform vec2 uDir; uniform float uThr; varying vec2 vUv;
void main() {
  vec4 s = vec4(0.0); float w[5]; w[0] = 0.227027; w[1] = 0.1945946; w[2] = 0.1216216; w[3] = 0.054054; w[4] = 0.016216;
  for (int i = -4; i <= 4; i++) {
    vec4 t = texture2D(tMap, vUv + uDir * float(i));
    if (uThr > 0.0) { float l = dot(t.rgb, vec3(0.2126, 0.7152, 0.0722)); t.rgb = mix(t.rgb, vec3(l), 0.65) * max(l - uThr, 0.0) / max(l, 1e-3); }
    s += t * w[i < 0 ? -i : i];
  }
  gl_FragColor = s;
}`;

const STREAK_F = /* glsl */`
precision highp float; uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;
void main() {
  vec3 s = vec3(0.0); float tw = 0.0;
  for (int i = -10; i <= 10; i++) { float f = float(i); float w = exp(-abs(f) * 0.34); s += texture2D(tMap, vUv + uDir * f).rgb * w; tw += w; }
  gl_FragColor = vec4(s / tw, 1.0);
}`;

const GLOW_F = /* glsl */`
precision highp float; uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tS1; uniform sampler2D tS2; uniform float uK, uStar; varying vec2 vUv;
const vec3 LW = vec3(0.2126, 0.7152, 0.0722);
void main() {
  // only what is truly hot blooms, and it blooms toward white: a tight halo on a highlight, never a coloured haze over the metal
  vec3 a = texture2D(tA, vUv).rgb, b = texture2D(tB, vUv).rgb; float la = dot(a, LW), lb = dot(b, LW);
  vec3 g = mix(a, vec3(la), 0.55) * smoothstep(1.2, 3.2, la) * 0.45 + mix(b, vec3(lb), 0.55) * smoothstep(0.8, 2.4, lb) * 0.12;
  vec3 st = (texture2D(tS1, vUv).rgb + texture2D(tS2, vUv).rgb) * uStar;
  vec3 c = (g * uK + st);
  c = c / (1.0 + c * 0.6);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

const PT_V = /* glsl */`
attribute float aSize; attribute float aLife; attribute float aTw; uniform float uScale; varying float vLife; varying float vTw;
void main() { vLife = aLife; vTw = aTw; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); gl_PointSize = max(2.0, aSize * uScale * (aTw >= 0.5 ? 3.4 : 1.0)); }`;
const PT_F = /* glsl */`
precision highp float; uniform float uTime; varying float vLife; varying float vTw;
void main() {
  vec2 p = gl_PointCoord - 0.5; float r = length(p);
  float tw = 0.6 + 0.4 * sin(uTime * 8.0 + vTw * 40.0);
  float a;
  if (vTw >= 0.5) {      // a glint: a hard small core and four thin rays
    float ray = exp(-abs(p.x) * 70.0) * exp(-abs(p.y) * 7.5) + exp(-abs(p.y) * 70.0) * exp(-abs(p.x) * 7.5);
    a = exp(-r * r * 260.0) + ray * 0.75;
  } else a = exp(-r * r * 90.0) * 0.9 + exp(-r * r * 16.0) * 0.16;   // a mote of gold dust: a bright grain and a breath around it
  a *= vLife * tw * smoothstep(0.5, 0.36, r);
  gl_FragColor = vec4(mix(vec3(1.0, 0.86, 0.58), vec3(1.0, 0.97, 0.9), step(0.5, vTw)) * a, a);
  #include <colorspace_fragment>
}`;

const tri = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); return g; };

export class Stage {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.setPixelRatio(1); r.autoClear = false; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.0;
    const st = buildStudio(r); this.M = makeMaterials(st.env, st.cube); useMaterials(this.M);
    this.W = 2; this.H = 2; this.k = 0; this.cm = 30;
    this.cam = new THREE.OrthographicCamera(0, 2, 0, -2, 1, 40000); this.cam.position.z = 20000;
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.world = new THREE.Scene(); this.world.environment = st.env;
    // draw order: chains (clipped by hair and by her outline) → pieces under hair → pieces in front → hand
    this.layers = { neck: new THREE.Group(), under: new THREE.Group(), over: new THREE.Group(), hand: new THREE.Group() };
    this.occ = { face: new THREE.Group(), hand: new THREE.Group() };
    for (const g of [...Object.values(this.layers), ...Object.values(this.occ)]) this.world.add(g);
    this.occMat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    // the face itself, as a depth-only surface
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(468 * 3), 3)); fg.setIndex(new THREE.BufferAttribute(TRIS, 1));
    this.faceMesh = new THREE.Mesh(fg, this.occMat); this.faceMesh.frustumCulled = false; this.faceMesh.visible = false; this.faceMesh.renderOrder = -10; this.occ.face.add(this.faceMesh);

    const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true; this.blank = blank;
    this.video = blank; this.hairTex = null; this.personTex = null;
    this.bgU = { tVideo: { value: blank }, tPerson: { value: blank }, uHasPerson: { value: 0 }, uAtmo: { value: 0 }, uTime: { value: 0 }, uMotes: { value: 0 }, uAspect: { value: 1 }, uFace: { value: new THREE.Vector2(.5, .5) }, uPx: { value: new THREE.Vector2() }, uFaceR: { value: .2 } };
    this.bgMat = new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: BG_F, uniforms: this.bgU, depthTest: false, depthWrite: false, toneMapped: false });
    this.cU = { tBg: { value: blank }, tPerson: { value: blank }, tHair: { value: blank }, tSh: { value: blank }, tAO: { value: blank }, uHasPerson: { value: 0 }, uHasHair: { value: 0 }, uShK: { value: 1 }, uPass: { value: 0 }, uShOff: { value: new THREE.Vector2() } };
    this.cMat = new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: COMP_F, uniforms: this.cU, depthTest: false, depthWrite: false, transparent: true, toneMapped: false });
    this.quad = new THREE.Mesh(tri(), this.bgMat); this.quad.frustumCulled = false;
    this.fs = new THREE.Scene(); this.fs.add(this.quad);
    this.hairCut = new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: HAIRCUT_F, uniforms: { tHair: { value: blank } }, depthTest: false, depthWrite: false, toneMapped: false, transparent: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    this.blurMat = new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: BLUR_F, uniforms: { tMap: { value: blank }, uDir: { value: new THREE.Vector2() }, uThr: { value: 0 } }, depthTest: false, depthWrite: false, toneMapped: false });
    this.streakMat = new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: STREAK_F, uniforms: { tMap: { value: blank }, uDir: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false, toneMapped: false });
    this.glowMat = new THREE.ShaderMaterial({ vertexShader: FS_V, fragmentShader: GLOW_F, uniforms: { tA: { value: blank }, tB: { value: blank }, tS1: { value: blank }, tS2: { value: blank }, uK: { value: .5 }, uStar: { value: .6 } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, toneMapped: false });
    // dust and glints
    const N = this.PN = 360; const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); pg.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(N), 1));
    pg.setAttribute('aLife', new THREE.BufferAttribute(new Float32Array(N), 1)); pg.setAttribute('aTw', new THREE.BufferAttribute(new Float32Array(N), 1));
    this.ptU = { uScale: { value: 1 }, uTime: { value: 0 } };
    this.points = new THREE.Points(pg, new THREE.ShaderMaterial({ vertexShader: PT_V, fragmentShader: PT_F, uniforms: this.ptU, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, toneMapped: false }));
    this.points.frustumCulled = false; this.fx = new THREE.Scene(); this.fx.add(this.points);
    this.parts = []; for (let i = 0; i < N; i++) this.parts.push({ life: 0 });
    this.live = 0;
    this.rt = null; this.shK = 1; this.atmo = 0; this.glow = .34; this.star = .3; this.time = 0; this.lightDx = 0; this.clipNeck = false; this.drift = 0; this.sweep = 0; this.dtLast = .016; this.motes = 0;
  }

  mkRT(w, h, o = {}) { return new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o }); }

  // w,h: source pixels; k: render scale. Returns the size really given by the browser.
  size(w, h, k) {
    if (w === this.W && h === this.H && k === this.k && this.rt) return;
    this.W = w; this.H = h; this.k = k;
    const pw = Math.max(2, Math.round(w * k)), ph = Math.max(2, Math.round(h * k));
    this.r.setSize(pw, ph, false);
    this.cam.left = 0; this.cam.right = w; this.cam.top = 0; this.cam.bottom = -h; this.cam.updateProjectionMatrix();
    if (this.rt) for (const t of Object.values(this.rt)) t.dispose();
    const a = Math.round(pw / 2), b = Math.round(ph / 2);
    const bg = this.mkRT(pw, ph, { type: THREE.UnsignedByteType }); bg.texture.colorSpace = THREE.SRGBColorSpace;
    this.rt = { bg, j: this.mkRT(a, b, { depthBuffer: true, samples: 4 }), b1: this.mkRT(a >> 1, b >> 1), b2: this.mkRT(a >> 1, b >> 1), c1: this.mkRT(a >> 2, b >> 2), c2: this.mkRT(a >> 2, b >> 2), s0: this.mkRT(a >> 1, b >> 1), s1: this.mkRT(a >> 1, b >> 1), s2: this.mkRT(a >> 1, b >> 1) };
    this.bgU.uAspect.value = w / h; this.bgU.uPx.value.set(1 / w, 1 / h);
  }

  setSource(el, isVideo) {
    if (this.video !== this.blank) this.video.dispose();
    const t = isVideo ? new THREE.VideoTexture(el) : new THREE.Texture(el);
    t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
    this.video = t; this.bgU.tVideo.value = t;
  }

  mask(which, data, w, h) {
    const key = which === 'hair' ? 'hairTex' : 'personTex';
    let t = this[key];
    if (!t || t.image.width !== w || t.image.height !== h) { if (t) t.dispose(); t = this[key] = new THREE.DataTexture(new Uint8Array(w * h), w, h, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; }
    const d = t.image.data; for (let i = 0; i < d.length; i++) { const v = data[i]; d[i] = v <= 0 ? 0 : v >= 1 ? 255 : v * 255; }
    t.needsUpdate = true;
    if (which === 'hair') { this.cU.tHair.value = t; this.cU.uHasHair.value = 1; } else { this.cU.tPerson.value = t; this.cU.uHasPerson.value = 1; this.bgU.tPerson.value = t; this.bgU.uHasPerson.value = 1; }
  }
  clearMasks() { this.cU.uHasHair.value = 0; this.cU.uHasPerson.value = 0; this.bgU.uHasPerson.value = 0; }

  setFace(pos) { const a = this.faceMesh.geometry.attributes.position; a.array.set(pos); a.needsUpdate = true; this.faceMesh.visible = true; }

  // the light of the room drives the studio the pieces reflect
  light(L, tint, dx) {
    envGain.value = Math.min(1.2, Math.max(0.6, 0.55 + 0.8 * L)); this.glowL = Math.min(1, Math.max(0.35, 1.3 - L));
    envTint.value.setRGB(1 + (tint[0] - 1) * .5, 1 + (tint[1] - 1) * .5, 1 + (tint[2] - 1) * .5);
    this.lightDx = dx;
  }
  aim() {
    // a slow drift of the light keeps the metal and the stones alive, even on a still photo
    this.sweep = Math.max(0, (this.sweep || 0) - this.dtLast * 1.15);
    const sw = this.sweep * this.sweep * (3 - 2 * this.sweep);
    const ang = -this.lightDx * 0.5 + Math.sin(this.time * 0.55) * 0.16 + Math.sin(this.time * 0.23 + 1.0) * 0.10 + this.drift - sw * 1.5;
    envRot.value.setFromMatrix4(_m4.makeRotationY(-ang));
    this.world.environmentRotation.set(0, ang, 0); this.world.environmentIntensity = envGain.value;
  }

  pass(mat, target) { this.quad.material = mat; this.r.setRenderTarget(target); this.r.render(this.fs, this.fsCam); }

  // spread: the particles are born over a disc of that radius (the size of the piece), not at one point
  spawn(x, y, n, speed, size, life, star = 0.25, grav = 1, spread = 0) {
    let made = 0;
    for (const p of this.parts) {
      if (made >= n) break; if (p.life > 0) continue;
      const a = Math.random() * Math.PI * 2, s = speed * (0.2 + Math.random()), b = Math.random() * Math.PI * 2, rr = spread * Math.sqrt(Math.random());
      p.x = x + Math.cos(b) * rr; p.y = y + Math.sin(b) * rr; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s * 0.8 + speed * 0.3; p.g = grav;
      p.life = p.max = life * (0.5 + Math.random()); p.size = size * (0.4 + Math.random() * 1.1); p.tw = Math.random() < star ? 0.5 + Math.random() * 0.5 : Math.random() * 0.49; made++;
    }
  }
  stepParts(dt) {
    const g = this.points.geometry, P = g.attributes.position.array, S = g.attributes.aSize.array, L = g.attributes.aLife.array, T = g.attributes.aTw.array;
    this.dtLast = dt;
    let i = 0, live = 0; const drag = Math.exp(-2.4 * dt), cm = this.cm;
    for (const p of this.parts) {
      if (p.life > 0) {
        p.life -= dt; p.vx *= drag; p.vy = p.vy * drag - 2.6 * cm * dt * p.g; p.x += p.vx * dt; p.y += p.vy * dt;
        const u = Math.max(0, p.life / p.max);
        P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = 15000; S[i] = p.size; L[i] = Math.min(1, u * 2.4) * Math.min(1, (1 - u) * 10); T[i] = p.tw; live++;
      } else { S[i] = 0; L[i] = 0; }
      i++;
    }
    this.live = live;
    g.attributes.position.needsUpdate = g.attributes.aSize.needsUpdate = g.attributes.aLife.needsUpdate = g.attributes.aTw.needsUpdate = true;
  }

  // one frame. bare: only the camera picture (the compare view)
  render(o = {}) {
    const r = this.r, L = this.layers, C = this.cU, rt = this.rt;
    const show = (names) => { for (const k in L) L[k].visible = names.includes(k); };
    const has = (k) => L[k].children.some((c) => c.visible);
    const vis = { neck: has('neck'), under: has('under'), over: has('over'), hand: has('hand') };
    const any = !o.bare && (vis.neck || vis.under || vis.over || vis.hand);
    this.bgU.uAtmo.value = this.atmo; this.bgU.uTime.value = this.time; this.bgU.uMotes.value = this.motes * this.bgU.uHasPerson.value; this.ptU.uTime.value = this.time; this.ptU.uScale.value = this.k;
    this.aim();
    // 1. the camera picture, with the room stepped back
    this.pass(this.bgMat, rt.bg); C.tBg.value = rt.bg.texture;
    if (any) {
      // 2. all pieces behind their occluders into a half-size buffer: the source of shadow and glow
      this.occ.face.visible = vis.neck || vis.under || vis.over; this.occ.hand.visible = vis.hand;
      r.setRenderTarget(rt.j); r.setClearColor(0x000000, 0); r.clear(true, true, false);
      if (C.uHasHair.value > .5 && (vis.neck || vis.under)) {
        // what lies under the hair keeps its shadow but gives no glow through it
        show(['neck', 'under']); r.render(this.world, this.cam);
        this.hairCut.uniforms.tHair.value = C.tHair.value; this.pass(this.hairCut, rt.j);
        show(['over', 'hand']); r.setRenderTarget(rt.j); r.render(this.world, this.cam);
        show(['neck', 'under', 'over', 'hand']);
      } else r.render(this.world, this.cam);
      // blurs are sized in centimetres of the picture, whatever the resolution
      const bu = this.blurMat.uniforms, j = rt.j, cmU = this.cm / this.W, asp = this.W / this.H;
      const st = (sig, tex) => clamp(.5 * sig * cmU * tex.width, .8, 2.2) / tex.width;
      let d = st(.10, j); bu.uThr.value = 0; bu.tMap.value = j.texture; bu.uDir.value.set(d, 0); this.pass(this.blurMat, rt.b1);
      bu.tMap.value = rt.b1.texture; bu.uDir.value.set(0, d * asp); this.pass(this.blurMat, rt.b2);
      d = st(.34, rt.b2); bu.tMap.value = rt.b2.texture; bu.uDir.value.set(d, 0); this.pass(this.blurMat, rt.c1);
      bu.tMap.value = rt.c1.texture; bu.uDir.value.set(0, d * asp); this.pass(this.blurMat, rt.c2);
      // the hottest points only, then thin short blurs: the small star a jeweller's photograph gives a stone
      bu.uThr.value = 2.6; bu.tMap.value = j.texture; bu.uDir.value.set(1 / j.width, 0); this.pass(this.blurMat, rt.s0); bu.uThr.value = 0;
      const su = this.streakMat.uniforms; su.tMap.value = rt.s0.texture; d = .03 * cmU;
      su.uDir.value.set(d, 0); this.pass(this.streakMat, rt.s1);
      su.uDir.value.set(0, d * asp); this.pass(this.streakMat, rt.s2);
      C.tSh.value = rt.c2.texture; C.tAO.value = rt.b2.texture; C.uShK.value = this.shK;
      C.uShOff.value.set((-this.lightDx * .5 + .25) * .34 * cmU, -.34 * cmU * asp);
    } else C.uShK.value = 0;
    // 3. onto the screen
    r.setRenderTarget(null); r.setClearColor(0x021214, 1); r.clear(true, true, false);
    C.uPass.value = 0; this.cMat.blending = THREE.NoBlending; this.pass(this.cMat, null);
    if (any) {
      this.cMat.blending = THREE.NormalBlending;
      const overlay = (p) => { if (C.uHasHair.value < .5 && (p === 1 || C.uHasPerson.value < .5)) return; C.uPass.value = p; this.pass(this.cMat, null); };
      this.occ.hand.visible = false; this.occ.face.visible = true;
      if (vis.neck) { show(['neck']); r.clearDepth(); r.render(this.world, this.cam); overlay(this.clipNeck ? 2 : 1); }
      if (vis.under) { show(['under']); r.clearDepth(); r.render(this.world, this.cam); overlay(1); }
      if (vis.over) { show(['over']); r.clearDepth(); r.render(this.world, this.cam); }
      if (vis.hand) { show(['hand']); this.occ.face.visible = false; this.occ.hand.visible = true; r.clearDepth(); r.render(this.world, this.cam); }
      const gu = this.glowMat.uniforms; gu.tA.value = rt.b2.texture; gu.tB.value = rt.c2.texture; gu.tS1.value = rt.s1.texture; gu.tS2.value = rt.s2.texture; gu.uK.value = this.glow * (this.glowL ?? 1); gu.uStar.value = this.star * (this.glowL ?? 1);
      this.pass(this.glowMat, null);
      show(['neck', 'under', 'over', 'hand']); this.occ.face.visible = this.occ.hand.visible = true;
    }
    if (!o.bare && this.live) { r.setRenderTarget(null); r.render(this.fx, this.cam); }
  }
}
const _m4 = new THREE.Matrix4();
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
