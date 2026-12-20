// Round 27: a real 3D brilliant-cut diamond, ray traced inside its own facets on the GPU.
// The cut is the same one the Blender still was rendered from (tools/hero-render/scene.py, brilliant()).
// The stone is convex, so a light ray inside it can be followed analytically: from each facet to the
// next, splitting into the part that escapes (refracted, with dispersion: a different index for red,
// green and blue) and the part reflected back in (total internal reflection is what makes a diamond
// bright). What the escaping rays see is the same studio as the still: a soft dome above, narrow strip
// lights the facets catch as crisp white, teal and gold lines, and black below.
// The camera, the stone's place and its resting pose match the Blender camera, so frame one of this
// canvas sits exactly on the 4K still.
import * as THREE from 'three'
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js'

function brilliantPoints(r = 0.95) {
  const pts: THREE.Vector3[] = []
  const ring = (n: number, rad: number, z: number, off = 0) => {
    for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i + off) / n; pts.push(new THREE.Vector3(rad * Math.cos(a), rad * Math.sin(a), z)) }
  }
  ring(8, 0.53 * r, 0.30 * r); ring(8, 0.78 * r, 0.215 * r, 0.5)
  ring(16, 1.0 * r, 0.035 * r); ring(16, 1.0 * r, -0.005 * r)
  ring(8, 0.62 * r, -0.30 * r); pts.push(new THREE.Vector3(0, 0, -0.86 * r))
  return pts
}

const VERT = /* glsl */ `
out vec3 vPos;
out vec3 vNrm;
void main() {
  vPos = position; vNrm = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`

const STUDIO = /* glsl */ `
#define PI 3.14159265
float box(vec3 w, vec3 c, float rx, float ry) {      // soft rectangular light seen in direction c
  vec3 up = abs(c.z) > 0.95 ? vec3(1, 0, 0) : vec3(0, 0, 1);
  vec3 x = normalize(cross(up, c)), y = cross(c, x);
  float d = dot(w, c); if (d <= 0.0) return 0.0;
  vec2 q = vec2(dot(w, x), dot(w, y)) / d;
  return smoothstep(rx, rx * 0.55, abs(q.x)) * smoothstep(ry, ry * 0.8, abs(q.y));
}
vec3 lights(vec3 w) {
  vec3 col = vec3(0.0);
  const vec3 WHITE = vec3(1.0, 0.98, 0.95), GOLD = vec3(1.0, 0.86, 0.66), TEAL = vec3(0.45, 1.0, 0.92);
  for (int i = 0; i < 12; i++) {
    float a = 2.0 * PI * float(i) / 12.0 + 0.2;
    float rr = 3.2 + 0.6 * float(i % 2);
    float z = 2.6 + 1.6 * float((i * 5) % 3) / 2.0;
    vec3 c = normalize(vec3(rr * cos(a), rr * sin(a), z - 1.45));
    vec3 tint = (i % 4 == 1) ? GOLD : ((i % 4 == 3) ? TEAL : WHITE);
    col += tint * box(w, c, 0.035, 0.30) * 7.0;
  }
  col += vec3(0.92, 0.95, 1.0) * box(w, normalize(vec3(-4.5, -3.5, 4.55)), 0.16, 0.16) * 3.2;
  col += TEAL * box(w, normalize(vec3(4.8, 4.5, 1.75)), 0.24, 0.24) * 2.4;
  col += TEAL * box(w, normalize(vec3(-4.2, 5.0, 0.95)), 0.17, 0.17) * 2.0;
  col += WHITE * box(w, vec3(0, 0, 1), 0.14, 0.14) * 4.0;
  col += WHITE * box(w, normalize(vec3(0.0, -1.2, 4.55)), 0.04, 0.4) * 5.0;
  return col;
}
`

const FRAG = /* glsl */ `
precision highp float;
in vec3 vPos;
in vec3 vNrm;
out vec4 outColor;
uniform vec4 planes[64];
uniform int count;
uniform vec3 camObj;     // camera position in the stone's own space
uniform mat3 toWorld;    // stone space -> world (the studio stays put while the stone turns)
uniform float exposure;
uniform float glow;      // 0..1, a soft breath of light used by the tap
#ifdef BAKED
uniform samplerCube studio;  // round 35: the strip lights baked once into a cube, one fetch instead of 17 lights
#endif
STUDIO_CODE
vec3 env(vec3 w, bool inner) {
  // dome: only rays that travelled through the stone see it (like the Cycles still)
  vec3 col = inner ? mix(vec3(0.004, 0.008, 0.009), vec3(0.62, 0.70, 0.70), smoothstep(-0.12, 0.62, w.z)) : vec3(0.0);
#ifdef BAKED
  return col + texture(studio, w).rgb;
#else
  return col + lights(w);
#endif
}
const float IOR = 2.417;
const float DISP = 0.03;

float fres(float c) { float f0 = 0.172; return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }

void main() {
  vec3 V = normalize(vPos - camObj);
  vec3 N = normalize(vNrm);
  float c0 = dot(-V, N);
  float F = fres(c0);
  vec3 col = F * env(toWorld * reflect(V, N), false) * 1.4;
  vec3 d = refract(V, N, 1.0 / IOR);
  vec3 p = vPos;
  float thr = 1.0 - F;
  for (int k = 0; k < BOUNCES; k++) {
    float tmin = 1e6; vec3 nn = vec3(0.0, 0.0, 1.0);
    for (int i = 0; i < 64; i++) {
      if (i >= count) break;
      vec4 pl = planes[i];
      float dn = dot(d, pl.xyz);
      if (dn > 1e-5) { float t = (pl.w - dot(p, pl.xyz)) / dn; if (t < tmin) { tmin = t; nn = pl.xyz; } }
    }
    p += d * tmin;
    vec3 rg = refract(d, -nn, IOR);
    if (dot(rg, rg) < 1e-6) { d = reflect(d, nn); continue; }
    vec3 rr = refract(d, -nn, IOR - DISP); if (dot(rr, rr) < 1e-6) rr = rg;
    vec3 rb = refract(d, -nn, IOR + DISP); if (dot(rb, rb) < 1e-6) rb = rg;
    float Fi = fres(dot(rg, nn));
    vec3 e = vec3(env(toWorld * rr, true).r, env(toWorld * rg, true).g, env(toWorld * rb, true).b);
    col += thr * (1.0 - Fi) * e;
    thr *= Fi;
    d = reflect(d, nn);
  }
  col += thr * env(toWorld * d, true) * 0.6;
  col *= exposure * (1.0 + glow * 0.6);
  // filmic shoulder, then sRGB
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
  col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(col, 1.0);
}`

// a soft black pool behind the stone, so the diamond in the photograph never peeks out as it turns
const POOL_FRAG = /* glsl */ `
precision highp float;
in vec2 vUv;
out vec4 outColor;
void main() { float r = length((vUv - 0.5) * vec2(2.0, 2.0)); outColor = vec4(0.0, 0.0, 0.0, 1.0 - smoothstep(0.62, 1.0, r)); }`
const POOL_VERT = /* glsl */ `out vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`

export type GemView = {
  setRotation: (q: THREE.Quaternion) => void
  setGlow: (g: number) => void
  render: () => void
  resize: (w: number, h: number) => void
  dispose: () => void
  base: THREE.Quaternion
  baked: boolean
}

export function createGem(canvas: HTMLCanvasElement, opts: { bounces: number; w: number; h: number; cube?: number }): GemView {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: false, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(1)
  renderer.setSize(opts.w, opts.h, false)

  const scene = new THREE.Scene()
  // Blender camera: 64 mm on a 36 mm sensor, at (0, -13.5, 2.3) looking at (0, 0, 1.25), Z up, shift_y -0.02
  const aspect = opts.w / opts.h
  const hfov = 2 * Math.atan(18 / 64)
  const vfov = 2 * Math.atan(Math.tan(hfov / 2) / aspect)
  const cam = new THREE.PerspectiveCamera(THREE.MathUtils.radToDeg(vfov), aspect, 0.1, 100)
  cam.up.set(0, 0, 1); cam.position.set(0, -13.5, 2.3); cam.lookAt(0, 0, 1.25)
  const applyShift = () => { cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] += -0.02 * 2 * cam.aspect; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert() }
  applyShift()

  const geo = new ConvexGeometry(brilliantPoints(0.95))
  // unique facet planes (the hull splits facets into triangles)
  const pos = geo.getAttribute('position'), nrm = geo.getAttribute('normal')
  const planes: THREE.Vector4[] = []
  for (let i = 0; i < pos.count; i += 3) {
    const n = new THREE.Vector3(nrm.getX(i), nrm.getY(i), nrm.getZ(i)).normalize()
    const p = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i))
    const d = n.dot(p)
    if (!planes.some(q => Math.abs(q.x - n.x) + Math.abs(q.y - n.y) + Math.abs(q.z - n.z) < 1e-3 && Math.abs(q.w - d) < 1e-3)) planes.push(new THREE.Vector4(n.x, n.y, n.z, d))
  }
  while (planes.length < 64) planes.push(new THREE.Vector4(0, 0, 1, 1e3))

  // Round 35: bake the studio's strip lights once into a cube map (HDR, half float). The stone then
  // reads its light with one texture fetch per ray instead of adding up 17 lights, which is most of
  // the shader's cost. If the GPU can't render to half float, the analytic studio stays.
  let studio: THREE.WebGLCubeRenderTarget | null = null
  try {
    const gl = renderer.getContext() as WebGL2RenderingContext
    const canHalf = renderer.capabilities.isWebGL2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'))
    if (canHalf && gl && opts.cube !== 0) {
      studio = new THREE.WebGLCubeRenderTarget(opts.cube ?? 512, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: THREE.NoColorSpace, depthBuffer: false })
      const bakeScene = new THREE.Scene()
      const bakeMat = new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3, side: THREE.BackSide, depthTest: false, depthWrite: false,
        vertexShader: 'out vec3 vDir; void main() { vDir = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
        fragmentShader: 'precision highp float;\nin vec3 vDir;\nout vec4 outColor;\n' + STUDIO + '\nvoid main() { outColor = vec4(lights(normalize(vDir)), 1.0); }',
      })
      const bakeBox = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), bakeMat)
      bakeScene.add(bakeBox)
      const cc = new THREE.CubeCamera(0.1, 50, studio)
      cc.update(renderer, bakeScene)
      bakeBox.geometry.dispose(); bakeMat.dispose()
      if (gl.getError() !== gl.NO_ERROR) { studio.dispose(); studio = null }
    }
  } catch { studio?.dispose(); studio = null }

  const mat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, defines: studio ? { BAKED: '' } : {},
    fragmentShader: FRAG.replace('BOUNCES', String(opts.bounces)).replace('STUDIO_CODE', STUDIO),
    uniforms: { planes: { value: planes }, count: { value: Math.min(64, planes.filter(p => p.w < 100).length) }, camObj: { value: new THREE.Vector3() },
      toWorld: { value: new THREE.Matrix3() }, exposure: { value: 0.92 }, glow: { value: 0 }, studio: { value: studio?.texture ?? null } },
  })
  const gem = new THREE.Mesh(geo, mat)
  gem.position.set(0, 0.02, 1.45)
  // Blender Euler XYZ (X first) is three's order 'ZYX'
  const base = new THREE.Quaternion().setFromEuler(new THREE.Euler(THREE.MathUtils.degToRad(14), THREE.MathUtils.degToRad(-6), THREE.MathUtils.degToRad(11), 'ZYX'))
  gem.quaternion.copy(base)
  scene.add(gem)

  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: POOL_VERT, fragmentShader: POOL_FRAG, transparent: true, depthWrite: false }))
  pool.position.set(0, 1.6, 1.42); pool.rotation.x = Math.PI / 2; pool.renderOrder = -1
  scene.add(pool)

  const inv = new THREE.Matrix4()
  const render = () => {
    gem.updateMatrixWorld()
    inv.copy(gem.matrixWorld).invert()
    mat.uniforms.camObj.value.copy(cam.position).applyMatrix4(inv)
    mat.uniforms.toWorld.value.setFromMatrix4(gem.matrixWorld)
    renderer.render(scene, cam)
  }
  return {
    base,
    setRotation: (q) => { gem.quaternion.copy(q) },
    setGlow: (g) => { mat.uniforms.glow.value = g },
    render,
    resize: (w, h) => { renderer.setSize(w, h, false); cam.aspect = w / h; applyShift() },
    dispose: () => { geo.dispose(); mat.dispose(); studio?.dispose(); renderer.dispose() },
    baked: !!studio,
  }
}
