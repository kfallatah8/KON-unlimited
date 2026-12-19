/* أطلس كُن · المجسم التفاعلي بجودة التصيير: الضوء والظلال محسوبة مسبقاً (Cycles) ومخبوزة في خامات المجسم،
   فيدور الزائر حول المجمع بحرية وبنفس جودة الصور. الملفات في plaza-3d/<day|eve>/ تنتجها tools/plaza-render/bake.py */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/three/loaders/GLTFLoader.js';

const TL = new THREE.TextureLoader(), cache = {};
const tex = (url, o = {}) => new Promise((ok, no) => TL.load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = o.flipY !== undefined ? o.flipY : false; t.anisotropy = o.aniso || 8; ok(t); }, undefined, no));
const M4 = (x, y, z, ry, s = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, s, s));
function inst(geo, mat, mats) { const m = new THREE.InstancedMesh(geo, mat, mats.length); mats.forEach((x, i) => m.setMatrixAt(i, x)); m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; return m; }

export function load(mode, ver, mob, onStep) {
  const key = mode + (mob ? 's' : ''); if (cache[key]) return cache[key];
  const base = new URL('./plaza-3d/' + mode + '/', import.meta.url).href, q = '?v=' + ver, sfx = mob ? '-s' : '';
  let done = 0; const tot = 7, step = p => p.then(v => { onStep && onStep(++done / tot); return v; });
  return (cache[key] = (async () => {
    const info = await fetch(base + 'info.json' + q).then(r => r.ok ? r.json() : Promise.reject(new Error('no baked model')));
    const names = ['site', 'outer', 'build', 'shop', 'sand'].filter(n => info.atlas.includes(n));
    const [gltf, sky, ...maps] = await Promise.all([step(new GLTFLoader().loadAsync(base + 'plaza.glb' + q)), step(tex(base + 'sky.jpg' + q, { flipY: true })), ...names.map(n => step(tex(base + n + sfx + '.webp' + q)))]);
    const bbKeys = Object.keys(info.bill), bb = await Promise.all(bbKeys.flatMap(k => [0, 1].map(i => tex(base + `bb-${k}-${i}.webp` + q, { flipY: true, aniso: 4 }))));
    const G = new THREE.Group(), R = gltf.scene, tpl = {}, dyn = { glass: [], signs: [], lit: [] };
    R.updateMatrixWorld(true);
    R.traverse(o => {
      if (!o.isMesh) return; const top = (function f(x) { return x.parent && x.parent !== R ? f(x.parent) : x; })(o), nm = top.name;
      if (nm.startsWith('tpl_')) { (tpl[nm] = tpl[nm] || []).push(o); return; }
      if (nm.startsWith('bake_')) { const i = names.indexOf(nm.slice(5)); o.material = new THREE.MeshBasicMaterial({ map: maps[i], toneMapped: false }); return; }
      if (nm === 'glass' || nm === 'rail') { o.material = new THREE.MeshPhysicalMaterial({ color: nm === 'rail' ? 0xbfe3e6 : 0x9fc4c9, roughness: 0.03, metalness: 0, transparent: true, opacity: mode === 'eve' ? 0.12 : nm === 'rail' ? 0.22 : 0.2, envMapIntensity: mode === 'eve' ? 1.2 : 2.2, depthWrite: false, side: THREE.DoubleSide }); o.renderOrder = 2; dyn.glass.push(o.material); return; }
      const src = o.material; o.material = new THREE.MeshBasicMaterial({ map: src.map || null, color: src.map ? (mode === 'eve' ? 0xffffff : 0xdcdcdc) : src.color, toneMapped: false }); dyn.signs.push(o.material);   // signs
    });
    Object.values(tpl).flat().forEach(o => { o.visible = false; }); G.add(R);
    // ground beyond the baked site (only when the sand itself was not baked)
    if (!names.includes('sand')) { const s = new THREE.Mesh(new THREE.CircleGeometry(800, 48), new THREE.MeshBasicMaterial({ color: mode === 'eve' ? 0x8d7a63 : 0xc9b592, toneMapped: false })); s.rotation.x = -Math.PI / 2; s.position.y = -0.08; G.add(s); }
    // cars
    const paint = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.55, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.1 }), cglass = new THREE.MeshPhysicalMaterial({ color: 0x06090a, metalness: 0, roughness: 0.04, envMapIntensity: 1.6 });
    const tyre = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.85 }), alloy = new THREE.MeshStandardMaterial({ color: 0x8d9093, roughness: 0.3, metalness: 0.9 });
    const head = new THREE.MeshBasicMaterial({ color: mode === 'eve' ? 0xfff3d6 : 0xdfe3e8 }), tail = new THREE.MeshBasicMaterial({ color: mode === 'eve' ? 0xff2a1e : 0x7a0a0a });
    const byMat = (list, name) => list.find(m => m.material.name.startsWith(name)) || list[0];
    const cm = [[], []], wheels = [], hl = [], tl = [];
    info.cars.forEach(c => { const m = M4(c[0], 0, c[1], c[2]); cm[c[4]].push([m, c[3]]);
      for (const wx of [-0.82, 0.82]) for (const wy of [-1.42, 1.45]) wheels.push(m.clone().multiply(new THREE.Matrix4().makeTranslation(wx, 0.36, -wy)));
      for (const lx of [-0.55, 0.55]) { const k = c[4] ? 1.08 : 1; hl.push(m.clone().multiply(new THREE.Matrix4().makeTranslation(lx, 0.68 * k, 2.17))); tl.push(m.clone().multiply(new THREE.Matrix4().makeTranslation(lx, 0.78 * k, -2.24))); } });
    [0, 1].forEach(i => { const parts = tpl['tpl_car' + i]; if (!parts || !cm[i].length) return; const body = byMat(parts, 'paint'), gl = byMat(parts, 'carglass');
      const b = inst(body.geometry, paint, cm[i].map(x => x[0])); cm[i].forEach((x, k) => b.setColorAt(k, new THREE.Color(...info.paints[x[1]]).convertLinearToSRGB().convertSRGBToLinear())); b.instanceColor.needsUpdate = true; G.add(b);
      if (gl !== body) G.add(inst(gl.geometry, cglass, cm[i].map(x => x[0]))); });
    if (tpl.tpl_wheel) { const p = tpl.tpl_wheel; G.add(inst(byMat(p, 'tyre').geometry, tyre, wheels)); G.add(inst(new THREE.CylinderGeometry(0.47, 0.47, 0.2, 20).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x050506 }), wheels.map(m => m.clone().multiply(new THREE.Matrix4().makeTranslation(m.elements[0] * 0 , 0.02, 0))))); if (p.length > 1) G.add(inst(byMat(p, 'alloy').geometry, alloy, wheels)); }
    // soft contact shadow under every car (the cars are not part of the baked light)
    { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d');
      x.filter = 'blur(7px)'; x.fillStyle = '#000'; x.beginPath(); x.roundRect(13, 14, 38, 100, 12); x.fill();
      const st = new THREE.CanvasTexture(cv), sg = new THREE.PlaneGeometry(2.75, 5.9).rotateX(-Math.PI / 2).translate(0, 0.035, 0);
      const sm = inst(sg, new THREE.MeshBasicMaterial({ map: st, transparent: true, opacity: mode === 'eve' ? 0.5 : 0.72, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }), info.cars.map(c => M4(c[0], 0, c[1], c[2]))); sm.renderOrder = 1; G.add(sm); }
    const lg = new THREE.BoxGeometry(0.34, 0.09, 0.08); G.add(inst(lg, head, hl), inst(lg, tail, tl));
    // tables (real meshes) and plants (two crossed rendered cards each)
    const puts = {}; info.puts.forEach(p => (puts[p[0]] = puts[p[0]] || []).push(p));
    if (tpl.tpl_table && puts.table) tpl.tpl_table.forEach(part => { part.material.envMapIntensity = 0.9; G.add(inst(part.geometry, part.material, puts.table.map(p => M4(p[1], p[2], p[3], p[4], p[5])))); });
    bbKeys.forEach((k, i) => { const B = info.bill[k], list = puts[k]; if (!list) return;
      [0, 1].forEach(j => { const g = new THREE.PlaneGeometry(B.size, B.size); g.translate(0, B.size / 2, 0); if (j) g.rotateY(Math.PI / 2);
        G.add(inst(g, new THREE.MeshBasicMaterial({ map: bb[i * 2 + j], alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false }), list.map(p => M4(p[1], p[2], p[3], p[4], p[5] / B.s)))); }); });
    if (info.bill.tree && info.bill.tree.top && puts.tree) { const B = info.bill.tree, g = new THREE.PlaneGeometry(B.size, B.size); g.rotateX(-Math.PI / 2); g.translate(0, B.h * 0.62, 0); const t = await tex(base + 'bb-tree-2.webp' + q, { flipY: true, aniso: 4 }); G.add(inst(g, new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false }), puts.tree.map(p => M4(p[1], p[2], p[3], p[4], p[5] / B.s)))); }
    sky.mapping = THREE.EquirectangularReflectionMapping;
    return { G, sky, info, dyn };
  })().catch(e => { delete cache[key]; throw e; }));
}
export function reset() { for (const k in cache) delete cache[k]; }
