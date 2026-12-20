// Shared layer builder for viewer + studio (three.js)
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();
texLoader.setCrossOrigin('anonymous');

export const FONT = '"Readex Pro","IBM Plex Sans Arabic",system-ui,sans-serif';

function chromaMaterial(tex, hex) {
  const c = new THREE.Color(hex);
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { map: { value: tex }, key: { value: new THREE.Vector3(c.r, c.g, c.b) }, sim: { value: 0.36 }, smooth: { value: 0.1 }, opacity: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 key; uniform float sim; uniform float smooth; uniform float opacity; varying vec2 vUv;
      vec2 rgb2uv(vec3 c){ return vec2(c.r*-0.169+c.g*-0.331+c.b*0.5+0.5, c.r*0.5+c.g*-0.419+c.b*-0.081+0.5); }
      void main(){ vec4 t=texture2D(map,vUv); float d=distance(rgb2uv(t.rgb),rgb2uv(key));
        float a=smoothstep(sim, sim+smooth, d); vec3 col=t.rgb;
        float spill = clamp(pow(clamp((d-sim)/max(smooth*3.0,0.001),0.0,1.0),1.5),0.0,1.0);
        float lum=dot(col,vec3(0.2126,0.7152,0.0722)); col=mix(vec3(lum),col,spill);
        gl_FragColor=vec4(col, a*opacity); #include <colorspace_fragment> }`
  });
}

export function textCanvas(text, { color = '#ffffff', bg = '' } = {}) {
  const pad = 56, lh = 96, maxW = 1400;
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `500 72px ${FONT}`; g.direction = 'rtl';
  const words = String(text || '').split(/\s+/); const lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  const wMax = Math.max(200, ...lines.map(l => g.measureText(l).width));
  c.width = Math.ceil(wMax + pad * 2); c.height = Math.ceil(lines.length * lh + pad * 1.6);
  g.font = `500 72px ${FONT}`; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (bg) { g.fillStyle = bg; const r = 40; g.beginPath(); g.roundRect(0, 0, c.width, c.height, r); g.fill(); }
  else { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 24; }
  g.fillStyle = color;
  lines.forEach((l, i) => g.fillText(l, c.width / 2, pad * 0.8 + lh * (i + 0.5)));
  return c;
}

function fadeable(obj) {
  const mats = [];
  obj.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.userData.o0 = m.opacity ?? 1; m.userData.t0 = m.transparent; mats.push(m); }); });
  return v => mats.forEach(m => {
    if (m.uniforms?.opacity) { m.uniforms.opacity.value = v; return; }
    m.transparent = v < 0.999 ? true : m.userData.t0; m.opacity = m.userData.o0 * v; m.needsUpdate = m.transparent !== m.userData._lt; m.userData._lt = m.transparent;
  });
}

/** build a layer. returns { root, inner, video?, mixer?, ready: Promise, setFade, update(dt,t) } */
export function buildLayer(L, opts = {}) {
  const root = new THREE.Group(); root.name = 'layer-' + L.id; root.userData.layerId = L.id;
  const inner = new THREE.Group(); root.add(inner);
  root.position.fromArray(L.p || [0, 0, 0]); root.rotation.set(...(L.r || [0, 0, 0]));
  root.scale.setScalar(L.s || 1);
  const out = { L, root, inner, video: null, mixer: null, setFade: () => {}, update: () => {} };

  const plane = (tex, aspect, mat) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, aspect), mat || new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, toneMapped: false }));
    if (L.flip) m.scale.x = -1;
    return m;
  };

  out.ready = (async () => {
    if (L.kind === 'image' && L.src) {
      const tex = await texLoader.loadAsync(L.src); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const a = tex.image.height / tex.image.width; L.aspect = a;
      const m = plane(tex, a); m.position.y = 0; inner.add(m);
    } else if (L.kind === 'text') {
      if (document.fonts?.load) await document.fonts.load(`500 72px ${FONT}`).catch(() => {});
      const c = textCanvas(L.text, L); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const a = c.height / c.width; L.aspect = a; inner.add(plane(tex, a));
    } else if (L.kind === 'video' && L.src) {
      const v = document.createElement('video');
      Object.assign(v, { crossOrigin: 'anonymous', playsInline: true, muted: true, loop: L.loop !== false, preload: 'auto' });
      v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.src = L.src;
      out.video = v;
      await new Promise(r => { if (v.readyState >= 1) r(); else { v.addEventListener('loadedmetadata', r, { once: true }); v.addEventListener('error', r, { once: true }); setTimeout(r, 8000); } });
      const a = (v.videoHeight && v.videoWidth) ? v.videoHeight / v.videoWidth : (L.aspect || 0.5625); L.aspect = a;
      const tex = new THREE.VideoTexture(v); tex.colorSpace = THREE.SRGBColorSpace;
      inner.add(plane(tex, a, L.chroma ? chromaMaterial(tex, L.chroma) : null));
    } else if (L.kind === 'model' && L.src) {
      const g = await loader.loadAsync(L.src);
      const obj = g.scene; const box = new THREE.Box3().setFromObject(obj); const size = box.getSize(new THREE.Vector3()); const c = box.getCenter(new THREE.Vector3());
      const k = 1 / Math.max(size.x, size.y, size.z, 1e-6);
      obj.position.set(-c.x * k, -box.min.y * k, -c.z * k); obj.scale.setScalar(k);
      obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
      inner.add(obj);
      if (g.animations?.length) { out.mixer = new THREE.AnimationMixer(obj); g.animations.forEach(a => out.mixer.clipAction(a).play()); }
    }
    out.setFade = fadeable(inner);
    return out;
  })();

  const anim = L.anim || 'none';
  out.update = (dt, t) => {
    out.mixer?.update(dt);
    if (anim === 'spin') inner.rotation.y += dt * 0.6;
    if (anim === 'float') inner.position.y = Math.sin(t * 1.6) * 0.03;
  };
  return out;
}

/** entrance animation; returns promise */
export function enter(layer, delay = 0) {
  const { inner, L } = layer; const kind = L.anim || 'rise';
  const t0 = performance.now() + delay * 1000; const dur = 700;
  return new Promise(res => {
    function step() {
      const k = Math.min(1, Math.max(0, (performance.now() - t0) / dur));
      const e = 1 - Math.pow(1 - k, 3);
      layer.setFade(e);
      if (kind === 'pop') { const s = k < 1 ? 0.4 + 0.6 * (1 + 2.2 * Math.pow(e - 1, 3) + 1.2 * Math.pow(e - 1, 2)) : 1; inner.scale.setScalar(Math.max(0.01, s)); }
      else if (kind === 'rise' || kind === 'spin' || kind === 'float') { inner.position.z = (1 - e) * -0.08; inner.scale.setScalar(0.85 + 0.15 * e); }
      if (k < 1) requestAnimationFrame(step); else { inner.position.z = 0; inner.scale.setScalar(1); res(); }
    }
    layer.setFade(0); requestAnimationFrame(step);
  });
}

export function envLights(renderer, scene) {
  const pm = new THREE.PMREMGenerator(renderer);
  return import('three/addons/environments/RoomEnvironment.js').then(({ RoomEnvironment }) => {
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const d = new THREE.DirectionalLight(0xffffff, 1.2); d.position.set(0.5, 1, 1.2); scene.add(d);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x223333, 0.6));
  });
}
export { THREE };
