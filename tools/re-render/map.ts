// The interactive plots map (أطلس كُن) as a god's-eye maquette: the whole subdivision, plot by plot,
// coloured by status, one plot lifting with its pin.
import * as THREE from 'three'
import { aim, label, rng, span, studio } from '../../src/re/studio'

type F = { geometry: { coordinates: number[][][] }; properties: Record<string, any> }

export function plotsMap(renderer: THREE.WebGLRenderer, plan: any) {
  const lon0 = 39.199
  const lat0 = 21.9418
  const kx = Math.cos((lat0 * Math.PI) / 180) * 111320
  const kz = 110540
  const P = (c: number[]) => new THREE.Vector2((c[0] - lon0) * kx, -(c[1] - lat0) * kz)
  const { scene, sun } = studio(renderer, { size: 420, fog: [700, 1500] })
  sun.position.set(-260, 420, 200)
  sun.shadow.mapSize.set(4096, 4096)
  sun.shadow.normalBias = 0.6
  sun.shadow.bias = -0.0008

  const shape = (f: F) => {
    const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
    return new THREE.Shape(pts)
  }
  const extrude = (f: F, h: number, m: THREE.Material, inset = 0) => {
    let sh = shape(f)
    if (inset) {
      const pts = sh.getPoints()
      const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length)
      sh = new THREE.Shape(pts.map((p) => p.clone().sub(c).multiplyScalar(inset).add(c)))
    }
    const g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false })
    g.rotateX(Math.PI / 2)
    g.translate(0, h, 0)
    const mesh = new THREE.Mesh(g, m)
    mesh.castShadow = mesh.receiveShadow = true
    scene.add(mesh)
    return mesh
  }
  const M = {
    base: new THREE.MeshStandardMaterial({ color: 0xb59f7c, roughness: 1 }),
    street: new THREE.MeshStandardMaterial({ color: 0x1d2527, roughness: 0.9 }),
    available: new THREE.MeshStandardMaterial({ color: 0x2a8f86, roughness: 0.8 }),
    reserved: new THREE.MeshStandardMaterial({ color: 0xd6c08f, roughness: 0.6, metalness: 0.2 }),
    sold: new THREE.MeshStandardMaterial({ color: 0x6f7c7d, roughness: 0.9 }),
    villa: new THREE.MeshStandardMaterial({ color: 0xf0ebe2, roughness: 0.8 }),
    park: new THREE.MeshStandardMaterial({ color: 0x3e6b48, roughness: 1 }),
    mosque: new THREE.MeshStandardMaterial({ color: 0xf5f1ea, roughness: 0.6 }),
    school: new THREE.MeshStandardMaterial({ color: 0xd9d2c4, roughness: 0.8 }),
    hi: new THREE.MeshStandardMaterial({ color: 0xf6e3a8, emissive: 0xd6a94f, emissiveIntensity: 0.9, roughness: 0.4 }),
  }
  for (const f of plan.boundary.features) extrude(f, 0.6, M.base)
  for (const f of plan.streets.features) extrude(f, 0.75, M.street)
  const R = rng(11)
  let hiPlot: THREE.Mesh | null = null
  let hiCenter = new THREE.Vector3()
  for (const f of plan.fc.features as F[]) {
    const st = f.properties.status as 'available' | 'reserved' | 'sold'
    const m = extrude(f, 1.4, M[st] ?? M.available, 0.9)
    if (st === 'sold') {
      const h = 6 + R() * 4
      extrude(f, h, M.villa, 0.55)
    }
    if (!hiPlot && f.properties.id === '214') {
      hiPlot = m
      const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
      const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length)
      hiCenter = new THREE.Vector3(c.x, 0, c.y)
    }
  }
  for (const f of plan.services.features as F[]) {
    const ty = f.properties.type
    if (ty === 'park') {
      extrude(f, 1.0, M.park, 0.96)
      const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
      const xs = pts.map((p) => p.x), zs = pts.map((p) => p.y)
      for (let i = 0; i < 26; i++) {
        const x = Math.min(...xs) + 6 + R() * (Math.max(...xs) - Math.min(...xs) - 12)
        const z = Math.min(...zs) + 6 + R() * (Math.max(...zs) - Math.min(...zs) - 12)
        const tr = new THREE.Mesh(new THREE.IcosahedronGeometry(2.4 + R() * 1.6, 1), M.park)
        tr.position.set(x, 4 + R(), z)
        tr.castShadow = true
        scene.add(tr)
      }
    } else if (ty === 'mosque') {
      extrude(f, 1.2, M.mosque, 0.95)
      const m = extrude(f, 8, M.mosque, 0.55)
      const pts = f.geometry.coordinates[0].slice(0, -1).map(P)
      const c = pts.reduce((a, p) => a.add(p), new THREE.Vector2()).multiplyScalar(1 / pts.length)
      const dome = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.reserved)
      dome.position.set(c.x, 8, c.y)
      dome.castShadow = true
      scene.add(dome)
      const mn = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.4, 26, 16), M.mosque)
      mn.position.set(c.x + 16, 13, c.y - 10)
      mn.castShadow = true
      scene.add(mn)
      void m
    } else {
      extrude(f, 1.2, M.school, 0.95)
      extrude(f, 10, M.school, 0.6)
    }
  }
  // pin over the highlighted plot
  const pin = new THREE.Group()
  const head = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 20), M.hi)
  head.position.y = 46
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.1, 42, 12), M.hi)
  stem.position.y = 21
  pin.add(head, stem)
  pin.position.copy(hiCenter)
  scene.add(pin)
  const tag = label('قطعة 214 · متاحة', { size: 20 })
  tag.position.set(hiCenter.x, 72, hiCenter.z)
  scene.add(tag)

  const cam = new THREE.PerspectiveCamera(32, 16 / 9, 5, 4000)
  const LOOP = 16
  const target = new THREE.Vector3(0, 0, 0)
  function update(time: number) {
    const t = ((time % LOOP) + LOOP) % LOOP
    const az = -30 + (360 * t) / LOOP
    aim(cam, target, 660, 40, az)
    const pulse = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 4)
    if (hiPlot) hiPlot.position.y = 2.5 * pulse
    pin.position.y = 2.5 * pulse
    ;(tag.material as THREE.SpriteMaterial).opacity = 0.6 + 0.4 * pulse
    void span
  }
  return { scene, camera: cam, update, LOOP }
}
