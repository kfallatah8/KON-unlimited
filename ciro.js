// Parametric model of an open tubular cuff (the "C" cuff family).
// One family template + a few numbers = an exact, light, real-scale 3D piece.
// Units are metres. The ring axis is Z; the opening is centred on -Y.
import * as THREE from 'three';

export const CIRO = {
  a: 0.0318,      // centre-line semi-axis across the wrist (X)
  b: 0.0262,      // centre-line semi-axis through the wrist (Y)
  r: 0.0064,      // tube radius (about 12.8 mm thick)
  gapDeg: 62,     // opening, centred on the palm side
  sizes: { 'S/M': 0.97, 'M/L': 1.04 },
};

class EllipseArc extends THREE.Curve {
  constructor(a, b, start, span) { super(); this.a = a; this.b = b; this.s = start; this.d = span; }
  getPoint(t, out = new THREE.Vector3()) {
    const ang = this.s + t * this.d;
    return out.set(this.a * Math.cos(ang), this.b * Math.sin(ang), 0);
  }
}

// End cap profile: a fine groove, a short collar and a softened flat face (as on the product).
function capGeometry(r, seg = 56) {
  const p = [];
  const g = r * 0.93, c = r * 0.965, f = r * 0.9;
  p.push(new THREE.Vector2(r, 0));
  p.push(new THREE.Vector2(g, r * 0.05));
  p.push(new THREE.Vector2(g, r * 0.11));
  p.push(new THREE.Vector2(c, r * 0.15));
  p.push(new THREE.Vector2(c, r * 0.3));
  for (let i = 0; i <= 6; i++) {           // rounded outer edge
    const t = i / 6, ang = t * Math.PI / 2;
    p.push(new THREE.Vector2(f + (c - f) * Math.cos(ang), r * 0.3 + r * 0.07 * Math.sin(ang)));
  }
  p.push(new THREE.Vector2(0, r * 0.37));
  return new THREE.LatheGeometry(p, seg);
}

export function buildCiro(material, opts = {}) {
  const k = opts.scale ?? 1;
  const a = CIRO.a * k, b = CIRO.b * k, r = CIRO.r;
  const gap = THREE.MathUtils.degToRad(CIRO.gapDeg);
  const start = -Math.PI / 2 + gap / 2;
  const span = Math.PI * 2 - gap;
  const curve = new EllipseArc(a, b, start, span);
  const group = new THREE.Group();
  group.name = 'TheCiro';

  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, opts.tubular ?? 220, r, opts.radial ?? 56, false), material);
  tube.name = 'tube';
  group.add(tube);

  const cap = capGeometry(r, opts.radial ?? 56);
  for (const end of [0, 1]) {
    const pos = curve.getPoint(end);
    const tan = curve.getTangent(end).normalize();
    if (end === 0) tan.negate();
    const m = new THREE.Mesh(cap, material);
    m.position.copy(pos);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
    m.name = 'cap' + end;
    group.add(m);
  }
  group.userData = { a, b, r };
  return group;
}

export function goldMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(1.0, 0.71, 0.32),
    metalness: 1,
    roughness: 0.07,
    clearcoat: 0.35,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.0,
  });
}
