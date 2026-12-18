// مشهد البوابة ثلاثي الأبعاد في الصفحة الرئيسية: منصة مختبر + لبيب + مجسمات من المختبرات تدور حولها
import { createStage, mat } from './stage.js';
import { buildBot } from './mascot.js';
import * as THREE from 'three';

export function mountHeroScene(host) {
  const stage = createStage(host, { camera: [0, 1.1, 7.2], target: [0, 0.35, 0], minDist: 5, maxDist: 10, groundY: -1.45, groundColor: '#5aa9d6', groundSize: 4.2, autoRotate: false, maxPolar: Math.PI * 0.55, labels: false, accent: '#5eead4' });
  stage.controls.enableZoom = false;
  // pedestal
  const ped = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.28, 96), mat('#f4f8ff', { roughness: 0.3, metalness: 0.05, clearcoat: 1 }));
  base.position.y = -1.3; base.receiveShadow = true; base.castShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.85, 0.06, 96), mat('#bfe6ff', { roughness: 0.15, metalness: 0.05, clearcoat: 1 }));
  top.position.y = -1.13; top.receiveShadow = true;
  const ringM = new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x2dd4bf, emissiveIntensity: 2.5 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.018, 12, 160), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = -1.14;
  ped.add(base, top, ring);
  stage.add(ped);
  const bot = buildBot(); bot.position.set(0, 0.1, 0.3); bot.scale.setScalar(0.95); stage.add(bot);

  const orbit = new THREE.Group(); orbit.position.y = 0.2; stage.add(orbit);
  const ids = ['charges', 'circuits', 'invert1', 'vert1', 'plates', 'energy'];
  let alive = true;
  Promise.all(ids.map(id => import(`../labs/${id}.js`).then(m => m.hero?.(THREE)).catch(() => null))).then(objs => {
    if (!alive) return;
    objs.forEach((o, i) => {
      if (!o) return;
      const box = new THREE.Box3().setFromObject(o), s = box.getBoundingSphere(new THREE.Sphere());
      const holder = new THREE.Group(); o.position.sub(s.center); holder.add(o);
      holder.scale.setScalar(0.55 / s.radius);
      const a = (i / objs.length) * Math.PI * 2;
      holder.position.set(Math.cos(a) * 2.6, Math.sin(a * 2) * 0.35 + 0.2, Math.sin(a) * 2.6);
      holder.userData.spin = 0.3 + (i % 3) * 0.15;
      holder.traverse(m => { if (m.isMesh) m.castShadow = true; });
      orbit.add(holder);
    });
  });
  stage.onFrame((dt, t) => {
    bot.userData.animate(t);
    orbit.rotation.y += dt * 0.18;
    orbit.children.forEach((c, i) => { c.rotation.y += dt * c.userData.spin; c.position.y += Math.sin(t * 1.2 + i) * 0.0015; });
    ringM.emissiveIntensity = 2 + Math.sin(t * 2) * 0.6;
  });
  return () => { alive = false; stage.dispose(); };
}
