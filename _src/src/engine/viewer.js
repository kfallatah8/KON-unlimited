// «مرآة كُن»: one piece in the studio light, turned by the visitor's hand. The same models and materials as the mirror.
import * as THREE from 'three';
import { buildStudio } from './studio.js';
import { makeMaterials, envRot } from './mats.js';
import { loadPiece, useMaterials, makeChain, layChain } from './jewel.js';

export function mount(canvas, o = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.setClearColor(0x000000, 0); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.04;
  const st = buildStudio(r), M = makeMaterials(st.env, st.cube); useMaterials(M);
  const scene = new THREE.Scene(); scene.environment = st.env;
  const cam = new THREE.PerspectiveCamera(22, 1, .1, 200); cam.position.set(0, 0, 7.4);
  const pivot = new THREE.Group(); pivot.position.y = .13; scene.add(pivot);
  const m4 = new THREE.Matrix4();
  let node = null, yaw = .55, pitch = .1, vy = 0, drag = null, born = 0, run = 0, seen = true, last = 0, time = 0, used = false, still = !!o.still;

  function fit() {
    const w = canvas.clientWidth | 0, h = canvas.clientHeight | 0, d = Math.min(2, devicePixelRatio || 1); if (!w || !h) return false;
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    return true;
  }
  async function show(p) {
    const my = ++run, g = p.g || {}, n = await loadPiece(g.glb); if (my !== run) return;
    const box = new THREE.Box3().setFromObject(n), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()), rad = Math.max(s.x, s.y, s.z) / 2 || 1;
    const grp = new THREE.Group(); grp.add(n);
    let k = .88 / rad, lift = 0;
    if (p.type === 'necklace') {        // its chain rises out of the frame on both sides
      const gap = g.inline || 0, link = g.link || .16;
      for (const sg of [-1, 1]) {
        const ch = makeChain(200), pts = [];
        for (let i = 0; i <= 40; i++) { const f = i / 40; pts.push(new THREE.Vector3(sg * (gap + (g.inline ? 7.5 : 4.6) * f), (g.inline ? 5.2 : 9) * Math.pow(f, g.inline ? 2.1 : 1.45), -1.6 * f)); }
        layChain(ch, pts, link); grp.add(ch);
      }
      k = (g.inline ? .78 : .62) / rad; lift = g.inline ? -.1 : -.42; grp.position.set(0, -c.y, 0);
    } else grp.position.copy(c).multiplyScalar(-1);
    const holder = new THREE.Group(); holder.add(grp); holder.scale.setScalar(k); holder.position.y = lift; holder.userData.k = k;
    if (p.type === 'ring' || p.type === 'bracelet') holder.rotation.z = .18;
    if (node) pivot.remove(node); node = holder; pivot.add(node); born = performance.now();
    if (!used) { yaw = p.type === 'ring' ? 1.0 : p.type === 'bracelet' ? .9 : .5; pitch = p.type === 'ring' || p.type === 'bracelet' ? .32 : .08; }
    kickLoop();
  }
  function frame() {
    loopOn = false; if (!seen || document.hidden) return;
    const t = performance.now(), dt = Math.min(.05, (t - last) / 1000 || .016); last = t; time += dt;
    if (fit() && node) {
      if (!drag) { yaw += ((still ? 0 : .32) + vy) * dt; vy *= Math.exp(-2.6 * dt); }
      pivot.rotation.set(pitch, yaw, 0);
      const a = (t - born) / 1000, pop = a > 1.6 ? 1 : 1 - Math.exp(-a * 7) * Math.cos(a * 11);
      node.scale.setScalar(node.userData.k * pop);
      // the light of the studio drifts, and passes once over a piece as it arrives
      const sw = Math.max(0, 1 - a / .9), ang = Math.sin(time * .5) * .2 + Math.sin(time * .21 + 1) * .12 - sw * sw * 1.4;
      envRot.value.setFromMatrix4(m4.makeRotationY(-ang)); scene.environmentRotation.set(0, ang, 0);
      r.render(scene, cam);
    }
    if (!still || drag || Math.abs(vy) > .01 || (t - born) < 1700) kickLoop();
  }
  let loopOn = false; const kickLoop = () => { if (!loopOn) { loopOn = true; requestAnimationFrame(frame); } };

  canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; used = true; vy = 0; canvas.style.cursor = 'grabbing'; try { canvas.setPointerCapture(e.pointerId); } catch (er) {} kickLoop(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return; const t = performance.now(), dx = e.clientX - drag.x, dy = e.clientY - drag.y, dt = Math.max(1, t - drag.t) / 1000;
    yaw += dx * .011; pitch = Math.max(-.7, Math.min(.9, pitch + dy * .008)); vy = vy * .6 + (dx * .011 / dt) * .4;
    drag.x = e.clientX; drag.y = e.clientY; drag.t = t;
  });
  const up = () => { if (drag) { drag = null; vy = Math.max(-6, Math.min(6, vy)); canvas.style.cursor = 'grab'; } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { yaw -= .25; used = true; e.preventDefault(); kickLoop(); } if (e.key === 'ArrowRight') { yaw += .25; used = true; e.preventDefault(); kickLoop(); } });
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) { last = performance.now(); kickLoop(); } }, { threshold: .05 }).observe(canvas);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); kickLoop(); } });
  addEventListener('resize', kickLoop);
  return { show, get yaw() { return yaw; }, set yaw(v) { yaw = v; kickLoop(); } };
}
