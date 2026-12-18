// «لبيب» — شخصية المختبر المرشدة في الفصل الدراسي الثاني (SVG للواجهة + مجسم ثلاثي الأبعاد للمشهد الرئيسي)
// التصميم نفسه المستخدم في منصة الفصل الأول حفاظاً على هوية المنصة.
import * as THREE from 'three';

export const GUIDE = { name: 'لبيب', role: 'مرشد المختبر' };

let uid = 0;
export function botSVG(cls = 'bot') {
  const id = 'b' + (++uid);
  const wrap = document.createElement('span');
  wrap.innerHTML = `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfe3f5"/></linearGradient>
    <linearGradient id="${id}v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b2240"/><stop offset="1" stop-color="#05101f"/></linearGradient>
    <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5eead4"/><stop offset="1" stop-color="#5eead4" stop-opacity="0"/></radialGradient>
  </defs>
  <line x1="32" y1="9" x2="32" y2="15" stroke="#9fb8d3" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="32" cy="7" r="6" fill="url(#${id}g)"/><circle cx="32" cy="7" r="3" fill="#5eead4"/>
  <rect x="9" y="14" width="46" height="38" rx="17" fill="url(#${id}h)"/>
  <rect x="14" y="21" width="36" height="22" rx="11" fill="url(#${id}v)"/>
  <rect x="21" y="27" width="6" height="9" rx="3" fill="#5eead4"><animate attributeName="height" values="9;9;1.5;9;9" keyTimes="0;.9;.94;.98;1" dur="4s" repeatCount="indefinite"/><animate attributeName="y" values="27;27;31;27;27" keyTimes="0;.9;.94;.98;1" dur="4s" repeatCount="indefinite"/></rect>
  <rect x="37" y="27" width="6" height="9" rx="3" fill="#5eead4"><animate attributeName="height" values="9;9;1.5;9;9" keyTimes="0;.9;.94;.98;1" dur="4s" repeatCount="indefinite"/><animate attributeName="y" values="27;27;31;27;27" keyTimes="0;.9;.94;.98;1" dur="4s" repeatCount="indefinite"/></rect>
  <path d="M27 39.5q5 3 10 0" stroke="#5eead4" stroke-width="2" fill="none" stroke-linecap="round"/>
  <rect x="5" y="28" width="5" height="10" rx="2.5" fill="#9fdcf0"/><rect x="54" y="28" width="5" height="10" rx="2.5" fill="#9fdcf0"/>
  <ellipse cx="32" cy="58" rx="12" ry="2.6" fill="#5eead4" opacity=".35"/>
</svg>`;
  return wrap.firstElementChild;
}

/** 3D version for the hero scene */
export function buildBot() {
  const g = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xf4f8fc, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
  const visor = new THREE.MeshPhysicalMaterial({ color: 0x06132a, roughness: 0.08, metalness: 0.3, clearcoat: 1 });
  const glow = new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x2dd4bf, emissiveIntensity: 2.2 });
  const accent = new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.3, clearcoat: 0.6 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), shell);
  head.scale.set(1.15, 0.95, 1);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.49, 48, 32, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.3, Math.PI * 0.38), visor);
  face.scale.set(1.16, 0.96, 1.02); face.rotation.y = -Math.PI / 2;
  const eyeG = new THREE.CapsuleGeometry(0.045, 0.09, 6, 12);
  const eyes = [-0.15, 0.15].map(x => { const e = new THREE.Mesh(eyeG, glow); e.position.set(x, 0.03, 0.47); return e; });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 8, 24, Math.PI), glow);
  smile.position.set(0, -0.1, 0.47); smile.rotation.z = Math.PI;
  const ear = new THREE.CylinderGeometry(0.09, 0.09, 0.08, 24);
  const ears = [-0.58, 0.58].map(x => { const e = new THREE.Mesh(ear, accent); e.rotation.z = Math.PI / 2; e.position.x = x; return e; });
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), accent); ant.position.y = 0.55;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), glow); orb.position.y = 0.67;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.22, 8, 24), shell); body.position.y = -0.68;
  const belly = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), glow); belly.position.set(0, -0.64, 0.282);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.018, 12, 64), glow); ring.rotation.x = Math.PI / 2; ring.position.y = -1.05;
  g.add(head, face, ...eyes, smile, ...ears, ant, orb, body, belly, ring);
  g.traverse(m => { if (m.isMesh) m.castShadow = true; });
  g.userData.animate = t => {
    g.position.y = Math.sin(t * 1.6) * 0.08;
    g.rotation.y = Math.sin(t * 0.5) * 0.35;
    const blink = (t % 4) > 3.85 ? 0.15 : 1; eyes.forEach(e => (e.scale.y = blink));
    ring.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
    orb.material.emissiveIntensity = 1.6 + Math.sin(t * 4) * 0.8;
  };
  return g;
}
