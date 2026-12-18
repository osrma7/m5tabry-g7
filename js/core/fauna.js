// =====================================================================
// أدوات مشتركة لبناء مجسمات الحيوانات إجرائياً (بدون ملفات نماذج خارجية — تعمل دون إنترنت)
// =====================================================================
import * as THREE from 'three';

/** LatheGeometry from [[radius, y], ...] */
export function lathe(profile, segs = 48) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y)), segs);
}

/** smooth tube through points */
export function tubeThrough(points, radius = 0.05, color = '#fff', o = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => (p.isVector3 ? p : new THREE.Vector3(...p))), !!o.closed);
  const geo = new THREE.TubeGeometry(curve, o.seg || 64, radius, o.radial || 10, !!o.closed);
  if (o.taper) {
    // taper the radius toward the end of the tube (for tentacles, legs, antennae)
    const pos = geo.attributes.position, n = (o.radial || 10) + 1, rings = (o.seg || 64) + 1, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1), k = 1 - t * o.taper;
      curve.getPointAt(Math.min(1, t), c);
      for (let j = 0; j < n; j++) { const idx = i * n + j; v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(k).add(c); pos.setXYZ(idx, v.x, v.y, v.z); }
    }
    geo.computeVertexNormals();
  }
  const m = new THREE.Mesh(geo, o.material || new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.3 }));
  m.castShadow = true;
  m.userData.curve = curve;
  return m;
}

/** InstancedMesh from a list of {p:[x,y,z], n?:Vector3 normal to align +y, s?:scale} */
export function scatter(geo, material, items) {
  const im = new THREE.InstancedMesh(geo, material, items.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3();
  items.forEach((it, i) => {
    const p = new THREE.Vector3(...it.p);
    if (it.n) q.setFromUnitVectors(up, it.n.clone().normalize()); else q.identity();
    s.setScalar(it.s ?? 1);
    m.compose(p, q, s); im.setMatrixAt(i, m);
  });
  im.instanceMatrix.needsUpdate = true; im.castShadow = true;
  return im;
}

/** simple glossy eye */
export function eye(r = 0.06, color = '#111827') {
  const g = new THREE.Group();
  const w = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.2, clearcoat: 1 }));
  const p = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 16, 12), new THREE.MeshPhysicalMaterial({ color, roughness: 0.1, clearcoat: 1 }));
  p.position.z = r * 0.5; g.add(w, p); return g;
}

/** a horizontal cutaway plane (keeps the back half: z < 0 visible when normal = (0,0,-1)) */
export const cutZ = () => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
