// =====================================================================
// الدرس 8-2: الطيور والثدييات — متحف الفقاريات الحي
// المرجع: المذكرة ص 26–30
// =====================================================================
import * as THREE from 'three';
import { createExplorer } from '../core/explorer.js';
import { mat, glassMat, canvasTex } from '../core/stage.js';
import { tubeThrough, eye, cutZ } from '../core/fauna.js';
import { inquiry, classify } from '../core/activities.js';
import { h, icon } from '../core/ui.js';
import { seg, slider, readout, canvas2d } from '../core/sim.js';
import { lamprey, shark, bonyFish } from './vert1.js';
import { birdHD } from './zoo/bird-hd.js';
import { speciesSection } from './zoo/gallery.js';
import { MODELS as ZOO, INFO as ZOO_INFO, oryxHD } from './zoo/vert2z.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

const INFO = {
  bd_body: { name: 'الجسم الانسيابي المغطى بالريش', func: 'أجسام الطيور مغطاة بالريش وشكلها انسيابي، وهي من الفقاريات ثابتة درجة الحرارة (من ذوات الدم الحار).' },
  bd_wing: { name: 'الجناحان (ريش خارجي طويل)', func: 'الريش الخارجي ريش طويل على الأجنحة والذيل، يساعد الطيور في الحركة في الهواء ويعطي الطائر شكله الانسيابي. والنسر يحلّق طويلاً لأن أجنحته الكبيرة تزوده بقوة رفع كافية.' },
  bd_tail: { name: 'الذيل', func: 'وظيفته توجيه الطيور خلال طيرانها، والريش الطويل عليه يحفظ توازن الطائر.' },
  bd_beak: { name: 'المنقار', func: 'للطيور جناحان ومنقار ورجلان. وتتغذى الطيور على الحشرات والأسماك واللحوم لتعطيها كمية كبيرة من الطاقة تساعدها في الطيران.' },
  bd_legs: { name: 'الرجلان', func: 'للطائر رجلان. ويستطيع النعام (الإيمو) الركض السريع بسبب أرجله القوية.' },
  bd_down: { name: 'الزغب', func: 'ريش خفيف ناعم صغير، يعمل كطبقة عازلة تحتفظ بالهواء الدافئ بالقرب من الجلد (العزل الحراري).' },
  bd_bone: { name: 'الهيكل العظمي الخفيف', func: 'هيكل الطيور العظمي خفيف ومجوف، وفقرات الذيل مندمجة لتوفر الصلابة والقوة والثبات والمرونة اللازمة للطيران.' },
  bd_sacs: { name: 'الرئتان والأكياس الهوائية', func: 'جهاز تنفسي فريد: تتصل الرئتان بأكياس هوائية توفر مصدراً ثابتاً من الأكسجين، لذلك تعتبر الطيور خفيفة الوزن.' },
  bd_heart: { name: 'القلب', func: 'للطيور قلب كبير فعّال.' },
  bn_wall: { name: 'جدار العظم', func: 'عظام الطيور مجوفة، فيكون الهيكل العظمي خفيفاً.' },
  bn_hollow: { name: 'التجويف الداخلي', func: 'العظم مجوف من الداخل، وهذا يقلل وزن الطائر.' },
  bn_struts: { name: 'البنية الشبكية الداخلية', func: 'عظام الطيور مجوفة ذات بنية شبكية داخلية تزيد من قوة العظام.' },

  m_jawless: { name: 'اللافكيات (الجلكي)', func: 'هيكل غضروفي، وفم دائري عضلي بلا فكوك، وجسم أنبوبي طويل بلا قشور. من ذوات الدم البارد.' },
  m_cart: { name: 'الأسماك الغضروفية (القرش)', func: 'هيكل داخلي من الغضاريف، وقشور خشنة، وفكوك قوية متحركة، وليس لها مثانة هوائية فتبقى في حركة مستمرة. تتنفس بالخياشيم.' },
  m_bony: { name: 'الأسماك العظمية (الهامور)', func: 'هيكل عظمي وقشور، ولها مثانة هوائية تساعدها على الصعود والهبوط. تتنفس بالخياشيم، وهي أكبر طوائف الفقاريات.' },
  m_amph: { name: 'البرمائيات (الضفدع)', func: 'تعيش جزءاً من حياتها في الماء وتتنفس بالخياشيم، وجزءاً على اليابسة وتتنفس بالرئات والجلد. تمر بالتحول وتحتاج إلى الماء للتكاثر. من ذوات الدم البارد.' },
  m_rept: { name: 'الزواحف (السحلية)', func: 'جلد جاف تغطيه حراشف، وتتنفس بالرئات، ولا تحتاج إلى الماء للتكاثر لأن بيضها مغطى بقشرة. من ذوات الدم البارد.' },
  m_bird: { name: 'الطيور', func: 'جسم مغطى بالريش، وجناحان ومنقار ورجلان، وهيكل عظمي خفيف ومجوف. من ذوات الدم الحار.' },
  m_mammal: { name: 'الثدييات (المها العربي)', func: 'يغطي جسمها شعر، ولها رئات متطورة، وإناثها لها غدد لبنية تفرز الحليب، ودماغها كبير، وإخصابها داخلي. من ذوات الدم الحار. والمها مهددة بسبب الصيد الجائر والزحف العمراني وفقدان الموطن.' },
};

// ------------------------------------------------------------------ models
const featherTex = (base, line) => canvasTex(512, 256, (c, w, hh) => {
  c.fillStyle = base; c.fillRect(0, 0, w, hh);
  c.strokeStyle = line; c.lineWidth = 2;
  for (let y = 0; y < hh + 14; y += 14) for (let x = (y / 14 % 2) * 10; x < w + 20; x += 20) { c.beginPath(); c.arc(x, y, 11, 0.15, Math.PI - 0.15); c.stroke(); }
});

/** a single feather (flattened leaf) whose base sits at the origin and points along +x */
function feather(len, width, material, flat = true) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.quadraticCurveTo(len * 0.35, width, len, width * 0.15); s.lineTo(len, -width * 0.05); s.quadraticCurveTo(len * 0.4, -width * 0.7, 0, 0);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 10), material); m.castShadow = true;
  if (flat) m.rotation.x = -Math.PI / 2; // lay flat in the xz-plane (tail fan); otherwise stays in the xy-plane (folded wing)
  const g = new THREE.Group(); g.add(m);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.015, len, 6), mat('#cbd5e1')); shaft.rotation.z = Math.PI / 2; shaft.position.set(len / 2, 0.01, 0); g.add(shaft);
  return g;
}

export function bird() {
  const g = new THREE.Group();
  const fm = mat('#94a3b8', { map: featherTex('#94a3b8', 'rgba(51,65,85,.35)'), roughness: 0.8, side: THREE.DoubleSide });
  const body = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), fm); torso.scale.set(1.45, 0.95, 0.85);
  const neck = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), fm); neck.position.set(-1.0, 0.35, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), mat('#64748b', { roughness: 0.7, side: THREE.DoubleSide })); head.position.set(-1.5, 0.75, 0);
  const throat = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), mat('#22c55e', { roughness: 0.4, clearcoat: 0.6, side: THREE.DoubleSide })); throat.position.set(-1.2, 0.3, 0); throat.scale.set(1, 0.9, 1.05);
  body.add(torso, neck, throat, head);
  for (const z of [-1, 1]) { const e = eye(0.09, '#7c2d12'); e.position.set(-1.78, 0.85, z * 0.33); e.rotation.y = z * Math.PI / 2.4; body.add(e); }

  const beak = new THREE.Group();
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.55, 20), mat('#f59e0b', { roughness: 0.4 })); bk.rotation.z = Math.PI / 2; bk.position.set(-2.12, 0.7, 0);
  beak.add(bk);

  // down: an inner fluffy layer just under the contour feathers (visible in the cutaway)
  const downTex = canvasTex(256, 256, (c, w) => { c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, w); for (let i = 0; i < 2500; i++) { c.strokeStyle = `rgba(148,163,184,${Math.random() * 0.35})`; const x = Math.random() * w, y = Math.random() * w, a = Math.random() * 6.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); c.stroke(); } });
  const down = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), mat('#f8fafc', { map: downTex, roughness: 1, side: THREE.DoubleSide })); down.scale.set(1.3, 0.83, 0.74);

  const wm = mat('#64748b', { roughness: 0.7, side: THREE.DoubleSide }), wm2 = mat('#334155', { roughness: 0.7, side: THREE.DoubleSide });
  const wings = new THREE.Group(); const wingL = [];
  for (const s of [-1, 1]) {
    // folded wing lying along the side of the body, feathers pointing backwards
    const w = new THREE.Group(); w.position.set(-0.75, 0.4, s * 0.72);
    for (let i = 0; i < 10; i++) {
      const L = 1.35 + (i / 9) * 0.75, f = feather(L, 0.26, i > 5 ? wm2 : wm, false);
      f.rotation.order = 'YZX'; f.rotation.y = -s * (0.02 + i * 0.012); f.rotation.z = -0.12 - i * 0.025; f.position.set(i * 0.03, -i * 0.035, s * i * 0.006); w.add(f);
    }
    for (let i = 0; i < 6; i++) { const f = feather(0.85, 0.24, fm, false); f.rotation.order = 'YZX'; f.rotation.y = -s * 0.05; f.rotation.z = -0.05 - i * 0.06; f.position.set(0.05, 0.02 - i * 0.02, s * 0.06); w.add(f); }
    wings.add(w); wingL.push({ w, s });
  }

  const tail = new THREE.Group(); tail.position.set(1.25, 0.2, 0);
  for (let i = 0; i < 8; i++) { const b = -0.32 + (i / 7) * 0.64; const f = feather(1.25, 0.2, i % 2 ? wm : wm2); f.rotation.y = -b; f.rotation.z = -0.12; f.position.y = (i % 2) * 0.01; tail.add(f); }

  const legs = new THREE.Group(); const lm = mat('#fb7185', { roughness: 0.5 });
  for (const z of [-1, 1]) {
    legs.add(tubeThrough([[0.1, -0.7, z * 0.28], [0.25, -1.1, z * 0.3], [0.12, -1.5, z * 0.32]], 0.06, '#fb7185', { seg: 16, material: lm }));
    for (const [dx, dz] of [[-0.42, -0.12], [-0.45, 0], [-0.42, 0.12], [0.3, 0]]) legs.add(tubeThrough([[0.12, -1.5, z * 0.32], [0.12 + dx, -1.55, z * 0.32 + dz]], 0.035, '#fb7185', { seg: 6, material: lm, taper: 0.5 }));
  }

  const bm = mat('#fef3c7', { roughness: 0.55 });
  const bones = new THREE.Group();
  bones.add(tubeThrough([[-1.2, 0.55, 0], [-0.4, 0.62, 0], [0.5, 0.55, 0], [1.15, 0.35, 0]], 0.06, '#fef3c7', { seg: 40, material: bm }));
  const keel = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.5, 0.05), bm); keel.position.set(-0.25, -0.45, 0); bones.add(keel);
  const pyg = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 12), bm); pyg.rotation.z = -Math.PI / 2; pyg.position.set(1.25, 0.32, 0); bones.add(pyg);
  for (const z of [-1, 1]) { const fem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 10), bm); fem.position.set(0.15, -0.4, z * 0.3); fem.rotation.z = 0.4; bones.add(fem); }

  const sacs = new THREE.Group(); const sm = glassMat('#bae6fd', 0.55, { depthWrite: true, emissive: '#38bdf8', emissiveIntensity: 0.15 });
  for (const z of [-1, 1]) {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 14), mat('#f472b6', { roughness: 0.6 })); lung.scale.set(1.5, 0.7, 0.8); lung.position.set(-0.35, 0.35, z * 0.25); sacs.add(lung);
    for (const [x, y, r] of [[0.3, 0.1, 0.27], [0.75, -0.15, 0.22], [-0.85, 0.15, 0.17]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), sm); s.position.set(x, y, z * 0.32); sacs.add(s); }
  }
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), mat('#dc2626', { roughness: 0.35, clearcoat: 0.6 })); heart.scale.set(1, 1.25, 0.9); heart.position.set(-0.6, -0.1, 0);

  g.add(body, beak, down, wings, tail, legs, bones, sacs, heart);
  g.userData.flap = t => { for (const { w, s } of wingL) w.rotation.x = s * (0.04 + Math.sin(t * 2.2) * 0.04); tail.rotation.z = Math.sin(t * 1.3) * 0.04; };
  return { g, body, beak, down, wings, tail, legs, bones, sacs, heart };
}

function hollowBone() {
  const g = new THREE.Group(); const bm = mat('#fef3c7', { roughness: 0.55, side: THREE.DoubleSide });
  const wall = new THREE.Group();
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 4, 48, 1, true), bm);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 4, 48, 1, true), mat('#fde68a', { roughness: 0.7, side: THREE.DoubleSide }));
  for (const y of [-2, 2]) { const r = new THREE.Mesh(new THREE.RingGeometry(0.54, 0.62, 48), bm); r.position.y = y; r.rotation.x = Math.PI / 2; wall.add(r); }
  wall.add(outer, inner);
  const hollow = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 3.98, 32), glassMat('#e0f2fe', 0.12));
  const struts = new THREE.Group(); const smat = mat('#fbbf24', { roughness: 0.5 });
  const R = 0.53; let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 16; i++) {
    const y = -1.8 + (i / 15) * 3.6, a1 = rnd() * Math.PI * 2, a2 = a1 + Math.PI * (0.6 + rnd() * 0.6);
    const p1 = new THREE.Vector3(Math.cos(a1) * R, y, Math.sin(a1) * R), p2 = new THREE.Vector3(Math.cos(a2) * R, y + (rnd() - 0.5) * 0.6, Math.sin(a2) * R);
    const len = p1.distanceTo(p2); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, len, 8), smat);
    c.position.copy(p1).add(p2).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p2.clone().sub(p1).normalize()); struts.add(c);
  }
  g.add(wall, hollow, struts); g.rotation.z = Math.PI / 2;
  return { g, wall, hollow, struts };
}

function frog() {
  const g = new THREE.Group(); const sk = mat('#4d7c0f', { roughness: 0.35, clearcoat: 0.9 }); const belly = mat('#ecfccb', { roughness: 0.5 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), sk); body.scale.set(1.25, 0.7, 1); body.position.y = 0.45;
  const bl = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 16), belly); bl.scale.set(1.2, 0.55, 0.95); bl.position.y = 0.38;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 28, 20), sk); head.scale.set(1.1, 0.65, 1.1); head.position.set(-0.55, 0.5, 0);
  g.add(body, bl, head);
  for (const z of [-1, 1]) {
    const bump = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), sk); bump.position.set(-0.62, 0.72, z * 0.2); g.add(bump);
    const e = eye(0.09, '#422006'); e.position.set(-0.66, 0.76, z * 0.24); e.rotation.y = z * 1.2; g.add(e);
    g.add(tubeThrough([[0.3, 0.4, z * 0.35], [0.55, 0.25, z * 0.7], [0.2, 0.1, z * 0.75], [-0.1, 0.06, z * 0.65]], 0.1, '#4d7c0f', { seg: 24, material: sk, taper: 0.5 }));
    g.add(tubeThrough([[-0.4, 0.35, z * 0.3], [-0.55, 0.15, z * 0.42], [-0.7, 0.05, z * 0.48]], 0.06, '#4d7c0f', { seg: 16, material: sk, taper: 0.4 }));
  }
  return g;
}

function lizard() {
  const g = new THREE.Group();
  const tex = canvasTex(512, 128, (c, w, hh) => { c.fillStyle = '#a16207'; c.fillRect(0, 0, w, hh); for (let y = 0; y < hh; y += 8) for (let x = (y / 8 % 2) * 4; x < w; x += 8) { c.fillStyle = `rgba(${60 + Math.random() * 40},${40 + Math.random() * 30},10,.5)`; c.fillRect(x, y, 6, 6); } });
  const sk = mat('#a16207', { map: tex, roughness: 0.85 });
  const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([-1.1 + t * 2.8, 0.25 - t * 0.12, Math.sin(t * 5) * 0.12 * t]); }
  g.add(tubeThrough(pts, 0.2, '#a16207', { seg: 80, radial: 18, taper: 0.92, material: sk }));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), sk); head.scale.set(1.6, 0.8, 1); head.position.set(-1.3, 0.27, 0); g.add(head);
  for (const z of [-1, 1]) {
    const e = eye(0.05, '#111'); e.position.set(-1.38, 0.35, z * 0.17); e.rotation.y = z * 1.3; g.add(e);
    for (const x of [-0.75, 0.25]) g.add(tubeThrough([[x, 0.2, z * 0.15], [x - 0.05, 0.12, z * 0.42], [x - 0.15, 0.0, z * 0.5]], 0.05, '#a16207', { seg: 12, material: sk, taper: 0.4 }));
  }
  return g;
}

function oryx() {
  const g = new THREE.Group();
  const hairTex = canvasTex(256, 256, (c, w) => { c.fillStyle = '#e7d8c3'; c.fillRect(0, 0, w, w); for (let i = 0; i < 3000; i++) { c.strokeStyle = `rgba(168,162,158,${Math.random() * 0.3})`; const x = Math.random() * w, y = Math.random() * w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1, y + 5); c.stroke(); } });
  const fur = mat('#e7d8c3', { map: hairTex, roughness: 0.95 }), dark = mat('#292524', { roughness: 0.9 }), horn = mat('#1c1917', { roughness: 0.4 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), fur); body.scale.set(2.1, 1.05, 0.95); body.position.y = 1.25;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.8, 20), fur); neck.position.set(-0.95, 1.6, 0); neck.rotation.z = 0.6;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), fur); head.scale.set(1.7, 0.95, 0.9); head.position.set(-1.35, 1.95, 0); head.rotation.z = -0.4;
  const mask = new THREE.Mesh(new THREE.SphereGeometry(0.245, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2.2), dark); mask.scale.set(1.2, 0.5, 0.95); mask.position.set(-1.42, 1.9, 0); mask.rotation.z = Math.PI - 0.4;
  g.add(body, neck, head, mask);
  for (const z of [-1, 1]) {
    const hn = new THREE.Mesh(new THREE.ConeGeometry(0.035, 1.4, 10), horn); hn.position.set(-1.0, 2.55, z * 0.08); hn.rotation.z = 0.55; hn.rotation.x = z * 0.05; g.add(hn);
    const e = eye(0.04); e.position.set(-1.45, 2.02, z * 0.18); e.rotation.y = z * 1.4; g.add(e);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 10), fur); ear.position.set(-1.22, 2.15, z * 0.17); ear.rotation.x = z * 0.8; g.add(ear);
    for (const x of [-0.7, 0.7]) {
      const up = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.6, 12), fur); up.position.set(x, 0.75, z * 0.22); g.add(up);
      const lo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.5, 12), dark); lo.position.set(x, 0.25, z * 0.22); g.add(lo);
    }
  }
  const band = new THREE.Mesh(new THREE.SphereGeometry(0.51, 32, 12, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.12), dark); band.scale.copy(body.scale); band.position.copy(body.position); g.add(band);
  g.add(tubeThrough([[1.0, 1.4, 0], [1.2, 1.1, 0], [1.25, 0.8, 0]], 0.05, '#292524', { seg: 12, material: dark, taper: 0.3 }));
  return g;
}

function pedestal(color) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 0.4, 40), mat('#e2e8f0', { roughness: 0.4, clearcoat: 0.6 })); p.position.y = 0.2; p.receiveShadow = true;
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.83, 0.04, 8, 48), mat(color, { emissive: color, emissiveIntensity: 0.6 })); r.rotation.x = Math.PI / 2; r.position.y = 0.38;
  g.add(p, r); return g;
}

const MUSEUM = [
  { key: 'm_jawless', color: '#78716c', build: () => { const s = lamprey(); s.g.scale.setScalar(0.3); s.g.position.y = 1.1; return s.g; }, water: true },
  { key: 'm_cart', color: '#475569', build: () => { const s = shark(); s.g.scale.setScalar(0.34); s.g.position.y = 1.15; return s.g; }, water: true },
  { key: 'm_bony', color: '#f59e0b', build: () => { const s = bonyFish(); s.g.scale.setScalar(0.45); s.g.position.y = 1.15; return s.g; }, water: true },
  { key: 'm_amph', color: '#4d7c0f', build: () => { const f = frog(); f.scale.setScalar(1.1); f.position.y = 0.4; return f; } },
  { key: 'm_rept', color: '#a16207', build: () => { const l = lizard(); l.scale.setScalar(0.7); l.position.y = 0.42; return l; } },
  { key: 'm_bird', color: '#64748b', build: () => { const b = birdHD(); for (const o of [b.down, b.bones, b.sacs, b.heart]) o.visible = false; b.g.scale.setScalar(0.4); b.g.position.set(-0.15, 1.08, 0); return b.g; } },
  { key: 'm_mammal', color: '#d6d3d1', build: () => { const o = oryxHD().g; o.scale.setScalar(0.55); o.position.y = 0.4 + 1.58 * 0.55; return o; } },
];

function museumModel() {
  const parts = [], bobs = [];
  const R = 3.5;
  MUSEUM.forEach((m, i) => {
    const a = Math.PI + (i / MUSEUM.length) * Math.PI * 2 + 0.45;
    const grp = new THREE.Group(); grp.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); grp.rotation.y = a + Math.PI / 2;
    grp.add(pedestal(m.color));
    const animal = m.build(); grp.add(animal);
    if (m.water) {
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 1.5, 40, 1, true), glassMat('#7dd3fc', 0.12)); tank.position.y = 1.15; grp.add(tank);
      bobs.push({ o: animal, y: animal.position.y, ph: i });
    }
    parts.push({ key: m.key, obj: grp, anchor: V(0, -0.15, 0) });
  });
  return { parts, bobs };
}

const MODELS_BIRD = [
  {
    id: 'bird', name: 'الطائر (مقطع)', build() {
      const s = birdHD(); // البلبل أبيض الخد — نموذج عالي الجودة
      return {
        parts: [
          { key: 'bd_body', obj: s.body, anchor: V(-0.3, 1.05, 0) }, { key: 'bd_wing', obj: s.wings, anchor: V(0.7, 0.05, 0.85) }, { key: 'bd_tail', obj: s.tail, anchor: V(2.1, 0.45, 0) }, { key: 'bd_beak', obj: s.beak }, { key: 'bd_legs', obj: s.legs, anchor: V(0.18, -1.15, 0.35) },
          { key: 'bd_down', obj: s.down, anchor: V(1.0, -0.45, 0.4) }, { key: 'bd_bone', obj: s.bones, anchor: V(-0.3, -0.72, 0) }, { key: 'bd_sacs', obj: s.sacs, anchor: V(0.4, 0.05, 0.35) }, { key: 'bd_heart', obj: s.heart, anchor: V(-0.7, -0.15, 0.2) },
        ],
        extra: [s.g], cut: { plane: cutZ(), keys: ['bd_body', 'bd_down'], onToggle: on => s.g.userData.setCut(on) },
        frame: (dt, t) => s.g.userData.flap(t), camera: [3.0, 1.4, 6.6], target: [0.2, -0.2, 0],
      };
    },
  },
  {
    id: 'bone', name: 'عظمة الطائر', build() {
      const s = hollowBone();
      return { parts: [{ key: 'bn_wall', obj: s.wall, shell: true }, { key: 'bn_hollow', obj: s.hollow, shell: true }, { key: 'bn_struts', obj: s.struts }], extra: [s.g], cut: { plane: cutZ(), keys: ['bn_wall'], default: true }, camera: [0, 1.2, 4.6], target: [0, 0, 0] };
    },
  },
];
const KEYS_BIRD = ['bd_body', 'bd_wing', 'bd_tail', 'bd_beak', 'bd_legs', 'bd_down', 'bd_bone', 'bd_sacs', 'bd_heart', 'bn_wall', 'bn_hollow', 'bn_struts'];
const KEYS_MUSEUM = MUSEUM.map(m => m.key);
const MODELS_MUSEUM = [{ id: 'museum', name: 'المتحف', build() { const m = museumModel(); return { parts: m.parts, frame: (dt, t) => m.bobs.forEach(b => (b.o.position.y = b.y + Math.sin(t * 1.5 + b.ph) * 0.06)), camera: [0, 9.5, 11.5], target: [0, 0.3, 0.6] }; } }];

export function hero() {
  const s = birdHD(); for (const o of [s.down, s.bones, s.sacs, s.heart]) o.visible = false;
  const g = new THREE.Group(); s.g.scale.setScalar(0.6); s.g.position.set(-0.3, 0.35, 0); g.add(s.g);
  g.userData.animate = t => { s.g.userData.flap(t); g.rotation.y = Math.sin(t * 0.5) * 0.45 + 0.35; };
  return g;
}

// ------------------------------------------------------------------ 2D helpers
function txt(g, s, x, y, color = '#0f172a', size = 13, align = 'center') { g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = align; g.direction = 'rtl'; g.fillText(s, x, y); }
function arrowWave(g, x0, y0, ang, len, ph, color) {
  g.save(); g.translate(x0, y0); g.rotate(ang); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 3; g.beginPath();
  for (let i = 0; i <= 20; i++) { const x = (i / 20) * len, y = Math.sin(i * 0.9 + ph) * 4; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.beginPath(); g.moveTo(len + 8, 0); g.lineTo(len - 2, -6); g.lineTo(len - 2, 6); g.fill(); g.restore();
}

const COVERS = {
  none: { n: 'بلا غطاء', loss: 1, layer: 0, color: null },
  contour: { n: 'ريش خارجي فقط', loss: 0.62, layer: 10, color: '#94a3b8' },
  down: { n: 'ريش خارجي + زغب', loss: 0.25, layer: 26, color: '#f8fafc' },
  hair: { n: 'شعر كثيف', loss: 0.3, layer: 24, color: '#a8a29e' },
  fat: { n: 'طبقة دهن (الدلفين)', loss: 0.3, layer: 24, color: '#fde68a' },
};

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'bird', title: 'افحص الطائر', icon: 'bird', activity: 'v2-bird',
    intro: 'مجسم طائر يمكنك قطعه لترى الزغب والعظام والأكياس الهوائية، ومجسم لعظمة مجوفة. اضغط على كل جزء لتعرف وظيفته.',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, { accent: ctx.lab.color, info: INFO, discoverKeys: KEYS_BIRD, models: MODELS_BIRD, onDiscover: (k, set) => { if (KEYS_BIRD.every(x => set.has(x))) ctx.complete('v2-bird', 1); } });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem' } },
        h('h3', {}, icon('bulb', 20), 'لماذا تختلف أشكال الريش وألوانه؟'),
        h('p', {}, 'للطيور أشكال وألوان مختلفة من الريش لتساعدنا على التمييز بين أنواع الطيور المختلفة، وتعمل على جذب الأزواج في أثناء موسم الإخصاب، والتمويه بهدف حماية الطيور من المفترسات.')));
      return () => ex.dispose();
    },
  },
  {
    id: 'insulate', title: 'مختبر العزل الحراري', icon: 'sun', activity: 'v2-insulate',
    intro: 'قارن بين أغطية الجسم المختلفة في بيئة باردة: بلا غطاء، ريش خارجي فقط، ريش خارجي مع زغب، شعر كثيف، وطبقة دهن تحت الجلد.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'كيف يحافظ الزغب على دفء الطائر؟',
        mission: 'الطيور والثدييات من ذوات الدم الحار، وتبقى حرارة أجسامها ثابتة حتى في الجو البارد. اكتشف دور الطبقات التي تغطي أجسامها.',
        predict: { q: 'أي الطائرين يفقد حرارة جسمه بسرعة أقل في الجو البارد؟', o: ['الطائر الذي له زغب تحت الريش الخارجي', 'الطائر الذي ليس له زغب', 'لا فرق بينهما'], a: 0 },
        instructions: 'جرّب «بلا غطاء» ثم «ريش خارجي + زغب»، ثم جرّب «شعر كثيف» أو «طبقة دهن». راقب أسهم الحرارة الخارجة والهواء قرب الجلد.',
        explain: { q: 'لماذا قلّ فقد الحرارة عند وجود الزغب؟', o: ['لأن الزغب طبقة عازلة تحتفظ بالهواء الدافئ قرب الجلد', 'لأن الزغب يُنتج الحرارة', 'لأن الزغب يساعد على الطيران', 'لأن الزغب يجذب أشعة الشمس'], a: 0, ex: 'الزغب ريش خفيف ناعم صغير يعمل كطبقة عازلة تحتفظ بالهواء الدافئ بالقرب من الجلد (العزل الحراري).' },
        conclude: { q: 'لا تمتلك الدلافين الكثير من الشعر لأن:', o: ['تحت جلدها طبقة من الدهن تعمل طبقة عازلة تحميها من البرد', 'لأنها من ذوات الدم البارد', 'لأنها تتنفس بالخياشيم', 'لأن جسمها مغطى بالريش'], a: 0, ex: 'يغطي الشعر جلد الثدييات ليحميها من الحرارة والبرودة والرياح والماء، أما الدلفين فتحميه من البرد طبقة الدهن تحت جلده.' },
        mountSim(simEl, api) {
          let cover = 'none', t = 0; const tried = new Set(['none']);
          const rL = readout('سرعة فقد الحرارة'), rA = readout('الهواء قرب الجلد'), rB = readout('حرارة الجسم');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rL, rA, rB));
          const sC = seg(Object.entries(COVERS).map(([k, v]) => [k, v.n]), cover, v => { cover = v; tried.add(v); chk(); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'غطاء الجسم'), sC)),
            h('p', { class: 'muted', style: { fontSize: '.85rem', margin: '.4rem 0 0' } }, 'نموذج توضيحي مبسّط: الأسهم تمثل مقارنة نسبية لفقد الحرارة، وليست قياسات حقيقية.'));
          function chk() { if (!api.locked && tried.has('none') && tried.has('down') && (tried.has('hair') || tried.has('fat'))) api.observed('بلا غطاء خرجت الحرارة من الجسم بسرعة كبيرة وبرد الهواء قرب الجلد. ومع الريش الخارجي والزغب قلّ فقد الحرارة كثيراً لأن الزغب احتفظ بطبقة من الهواء الدافئ قرب الجلد. وكذلك قلّ فقد الحرارة مع الشعر الكثيف ومع طبقة الدهن. وفي كل الحالات بقيت حرارة الجسم ثابتة لأنه من ذوات الدم الحار.'); }
          let shown = 1;
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; const c = COVERS[cover]; shown += (c.loss - shown) * Math.min(1, dt * 3);
            const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#dbeafe'); bg.addColorStop(1, '#93c5fd'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
            for (let i = 0; i < 26; i++) { const x = (i * 83 + t * 12) % W, y = (i * 47 + t * 30) % H; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
            txt(g, 'بيئة باردة ❄', W - 60, 22, '#1e3a8a', 14);
            const cx = W / 2, cy = H / 2 + 8, r = Math.min(W, H) * 0.22;
            const n = Math.round(4 + shown * 10);
            for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.2; const len = 20 + shown * 55; arrowWave(g, cx + Math.cos(a) * (r + c.layer + 4), cy + Math.sin(a) * (r + c.layer + 4), a, len, t * 6 + i, `rgba(239,68,68,${0.35 + shown * 0.6})`); }
            if (c.layer) {
              g.fillStyle = c.color; g.strokeStyle = '#475569'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r + c.layer, 0, 7); g.fill(); g.stroke();
              if (cover === 'down' || cover === 'hair') for (let i = 0; i < 60; i++) { const a = i * 2.39996, rr = r + 4 + ((i * 37) % 100) / 100 * (c.layer - 8); g.fillStyle = 'rgba(251,146,60,.75)'; g.beginPath(); g.arc(cx + Math.cos(a + t * 0.2) * rr, cy + Math.sin(a + t * 0.2) * rr, 3, 0, 7); g.fill(); }
              if (cover === 'contour' || cover === 'down') { g.strokeStyle = '#475569'; g.lineWidth = 3; for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * (r + c.layer), cy + Math.sin(a) * (r + c.layer), 8, a - 1.2, a + 1.2); g.stroke(); } }
            }
            const skin = g.createRadialGradient(cx, cy, 4, cx, cy, r); skin.addColorStop(0, '#fecaca'); skin.addColorStop(1, '#f87171'); g.fillStyle = skin; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
            g.strokeStyle = '#b91c1c'; g.lineWidth = 2; g.stroke();
            txt(g, 'الجسم', cx, cy - 4, '#7f1d1d', 15); txt(g, c.n, cx, cy + 18, '#7f1d1d', 12);
            rL.set(shown > 0.8 ? 'كبيرة جداً' : shown > 0.5 ? 'كبيرة' : 'قليلة'); rL.classList.toggle('bad', shown > 0.5);
            rA.set(cover === 'none' ? 'بارد' : cover === 'contour' ? 'فاتر' : cover === 'fat' ? 'تحميه طبقة الدهن' : 'دافئ (محتجز)');
            rB.set('ثابتة (دم حار)');
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('v2-insulate', s),
      });
      return () => inq.dispose();
    },
  },
  speciesSection({
    icon: 'bird',
    intro: 'استكشف بمجسمات ثلاثية الأبعاد طيوراً وثدييات من المذكرة: النسر والنعامة، ومنقار البط (أولي) والكنغر (كيسي) والجمل والدولفين والمها العربي (مشيمية). اضغط على كل جزء لتعرف وظيفته.',
    models: ZOO, info: ZOO_INFO,
  }),
  {
    id: 'mammals', title: 'كيف ينمو الجنين؟', icon: 'users', activity: 'v2-mammals',
    intro: 'تصنف الثدييات حسب نمو الجنين إلى ثلاثة أنواع: الأولية والكيسية والمشيمية. تابع مراحل كل نوع حتى نهايتها.',
    mount(el, ctx) {
      const TYPES = {
        mono: { n: 'الثدييات الأولية', where: 'داخل بيضة خارج جسم الأم', ex: 'منقار البط، آكل النمل الشوكي', st: ['تضع الأنثى بيضاً مغطى بالقشور', 'تحضن الأنثى البيض مدة 10 أيام تقريباً', 'يفقس البيض', 'ليس للأنثى حلمات: يسيل الحليب على بطنها ويلعقه الصغار'] },
        mars: { n: 'الثدييات الكيسية', where: 'داخل الكيس أسفل بطن الأم', ex: 'الكنغر، الكوالا، وحش تسمانيا، الأوبوسم', st: ['تلد الأم صغيراً غير كامل النمو ودون شعر', 'يزحف الصغير إلى الكيس أسفل بطن الأم', 'يمسك بحلمة الغدة اللبنية ويتغذى على الحليب', 'يكتمل نمو الصغير داخل الكيس'] },
        plac: { n: 'الثدييات المشيمية', where: 'داخل رحم الأم', ex: 'الفيل، الجمل، الماعز، الخيل، الأرنب', st: ['يبدأ الجنين بالنمو داخل رحم الأم', 'يتصل الجنين بجدار الرحم بالحبل السري المرتبط بالمشيمة', 'يكتمل نمو الجنين داخل الرحم', 'تلد الأم صغيراً كامل النمو يرضع الحليب'] },
      };
      const inq = inquiry(el, {
        title: 'ثلاث طرق لنمو الجنين',
        mission: 'جميع الثدييات ترضع صغارها الحليب، لكنها تختلف في طريقة نمو الجنين. تابع المراحل في كل نوع وقارن بينها.',
        predict: { q: 'أي مجموعة من الثدييات تتكاثر بالبيض؟', o: ['الثدييات الأولية', 'الثدييات الكيسية', 'الثدييات المشيمية'], a: 0 },
        instructions: 'اختر نوع الثدييات، ثم حرّك منزلق المراحل حتى المرحلة الرابعة. كرر ذلك للأنواع الثلاثة.',
        explain: { q: 'كيف يحصل صغير الكنغر على غذائه حتى يكتمل نموه؟', o: ['يمسك بحلمة الغدة اللبنية داخل الكيس ويتغذى على الحليب', 'من المشيمة عبر الحبل السري', 'يلعق الحليب عن بطن أمه لأنه لا حلمات لها', 'يأكل النباتات مباشرة بعد ولادته'], a: 0, ex: 'الثدييات الكيسية تلد صغاراً غير كاملة النمو تزحف إلى الكيس، وتمسك بحلمات الغدد اللبنية وتتغذى على الحليب حتى يكتمل نموها.' },
        conclude: { q: 'معظم الثدييات تنتمي إلى:', o: ['الثدييات المشيمية', 'الثدييات الكيسية', 'الثدييات الأولية'], a: 0, ex: 'الثدييات المشيمية تلد صغاراً كاملة النمو، ومعظم الثدييات تنتمي إليها.' },
        mountSim(simEl, api) {
          let type = 'mono', stage = 0, t = 0; const done = new Set();
          const rS = readout('المرحلة'), rW = readout('أين يكتمل النمو؟'), rE = readout('أمثلة');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rS, rW, rE));
          const sT = seg(Object.entries(TYPES).map(([k, v]) => [k, v.n]), type, v => { type = v; stage = 0; sS.querySelector('input').value = 0; sS.querySelector('input').dispatchEvent(new Event('input', { bubbles: true })); });
          const sS = slider({ label: 'المرحلة', min: 0, max: 3, value: 0, format: v => `${v + 1} من 4`, onInput: v => { stage = v; if (v === 3) { done.add(type); chk(); } } });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'نوع الثدييات'), sT), sS));
          function chk() { if (!api.locked && done.size === 3) api.observed('الثدييات الأولية تضع بيضاً مغطى بالقشور تحضنه الأنثى حتى يفقس، ويلعق الصغار الحليب عن بطن الأم لأنه لا حلمات لها. والثدييات الكيسية تلد صغاراً غير كاملة النمو تكمل نموها في الكيس وهي تتغذى على الحليب. والثدييات المشيمية يكتمل نمو الجنين داخل الرحم متصلاً بالمشيمة بالحبل السري، فتلد صغاراً كاملة النمو.'); }
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; const T = TYPES[type];
            const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fef9c3'); bg.addColorStop(1, '#d9f99d'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
            g.fillStyle = '#a3e635'; g.fillRect(0, H * 0.82, W, H * 0.18);
            const cx = W * 0.5, cy = H * 0.5, s = Math.min(W, H) * 0.3;
            g.lineWidth = 2; g.strokeStyle = '#57534e';
            // mother body
            g.fillStyle = type === 'mono' ? '#92400e' : type === 'mars' ? '#d6a46a' : '#d4d4d8';
            g.beginPath(); g.ellipse(cx, cy, s * 1.25, s * 0.7, 0, 0, 7); g.fill(); g.stroke();
            g.beginPath(); g.ellipse(cx - s * 1.35, cy - s * 0.45, s * 0.38, s * 0.3, -0.3, 0, 7); g.fill(); g.stroke();
            if (type === 'mono') { g.fillStyle = '#292524'; g.beginPath(); g.ellipse(cx - s * 1.75, cy - s * 0.4, s * 0.25, s * 0.09, -0.2, 0, 7); g.fill(); }
            g.fillStyle = '#111'; g.beginPath(); g.arc(cx - s * 1.42, cy - s * 0.55, 3, 0, 7); g.fill();
            for (const dx of [-0.7, 0.7]) { g.fillStyle = '#78716c'; g.fillRect(cx + dx * s - 6, cy + s * 0.55, 12, s * 0.55); }
            if (type === 'mono') {
              if (stage <= 1) { for (const dx of [-0.25, 0.25]) { g.fillStyle = '#fefce8'; g.beginPath(); g.ellipse(cx + dx * s, cy + s * 0.95, s * 0.16, s * 0.2, 0, 0, 7); g.fill(); g.stroke(); } }
              if (stage === 1) txt(g, '≈ 10 أيام', cx, cy - s * 0.85, '#7c2d12', 14);
              if (stage >= 2) for (const dx of [-0.3, 0.3]) { g.fillStyle = '#b45309'; g.beginPath(); g.ellipse(cx + dx * s, cy + s * 0.98, s * 0.17, s * 0.1, 0, 0, 7); g.fill(); g.stroke(); }
              if (stage === 2) for (const dx of [-0.55, 0.55]) { g.fillStyle = '#fefce8'; g.beginPath(); g.moveTo(cx + dx * s, cy + s * 1.05); g.lineTo(cx + dx * s + 10, cy + s * 0.95); g.lineTo(cx + dx * s + 20, cy + s * 1.05); g.fill(); g.stroke(); }
              if (stage === 3) { for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(cx - s * 0.2 + i * s * 0.1, cy + s * 0.68 + ((t * 30 + i * 9) % 16), 3, 0, 7); g.fill(); } txt(g, 'حليب يسيل على البطن', cx, cy - s * 0.85, '#7c2d12', 13); }
            } else if (type === 'mars') {
              g.fillStyle = '#c08a52'; g.beginPath(); g.ellipse(cx + s * 0.1, cy + s * 0.35, s * 0.45, s * 0.3, 0, 0, Math.PI); g.fill(); g.stroke(); txt(g, 'الكيس', cx + s * 0.1, cy + s * 0.32, '#451a03', 12);
              const jx = stage === 0 ? cx + s * 0.9 : stage === 1 ? cx + s * 0.6 - Math.min(1, (t % 3) / 3) * s * 0.4 : cx + s * 0.1, jy = stage === 0 ? cy + s * 0.9 : stage === 1 ? cy + s * 0.55 : cy + s * 0.35;
              const js = stage === 3 ? s * 0.28 : s * 0.09;
              g.fillStyle = stage === 3 ? '#d6a46a' : '#fda4af'; g.beginPath(); g.ellipse(jx, jy - (stage === 3 ? s * 0.2 : 0), js, js * 0.7, 0, 0, 7); g.fill(); g.stroke();
              if (stage === 2) txt(g, 'يتغذى على الحليب', cx, cy - s * 0.85, '#451a03', 13);
              if (stage === 0) txt(g, 'صغير غير كامل النمو ودون شعر', cx, cy - s * 0.85, '#451a03', 13);
            } else {
              g.fillStyle = 'rgba(254,205,211,.9)'; g.beginPath(); g.ellipse(cx + s * 0.15, cy + s * 0.05, s * 0.55, s * 0.42, 0, 0, 7); g.fill(); g.stroke(); txt(g, 'الرحم', cx + s * 0.15, cy - s * 0.42, '#9f1239', 12);
              if (stage < 3) {
                const es = s * (0.08 + stage * 0.1);
                g.fillStyle = '#7f1d1d'; g.beginPath(); g.ellipse(cx + s * 0.55, cy - s * 0.1, s * 0.1, s * 0.2, 0, 0, 7); g.fill();
                if (stage >= 1) { g.strokeStyle = '#be123c'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + s * 0.48, cy - s * 0.05); g.quadraticCurveTo(cx + s * 0.3, cy + s * 0.25, cx + s * 0.05, cy + s * 0.08); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#57534e'; txt(g, 'المشيمة والحبل السري', cx, cy - s * 0.85, '#9f1239', 13); }
                g.fillStyle = '#fda4af'; g.beginPath(); g.arc(cx - s * 0.05 + Math.sin(t) * 2, cy + s * 0.08, es, 0, 7); g.fill(); g.stroke();
              } else { g.fillStyle = '#d4d4d8'; g.beginPath(); g.ellipse(cx + s * 1.7, cy + s * 0.55, s * 0.4, s * 0.25, 0, 0, 7); g.fill(); g.stroke(); txt(g, 'صغير كامل النمو', cx + s * 1.5, cy + s * 0.15, '#3f3f46', 13); }
            }
            rS.set(T.st[stage]); rW.set(T.where); rE.set(T.ex);
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('v2-mammals', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'museum', title: 'متحف الفقاريات السبع', icon: 'trophy', activity: ['v2-museum', 'v2-challenge'],
    intro: 'سبع منصات تمثل مجموعات الفقاريات السبع. اضغط على كل منصة لتقرأ خصائص المجموعة، ثم خض «تحدي عالم الحيوان».',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, { accent: ctx.lab.color, info: INFO, discoverKeys: KEYS_MUSEUM, models: MODELS_MUSEUM, onDiscover: (k, set) => { if (KEYS_MUSEUM.every(x => set.has(x))) ctx.complete('v2-museum', 1); } });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' } },
        icon('target', 26), h('div', { style: { flex: 1, minWidth: '220px' } }, h('b', {}, 'تحدي عالم الحيوان'), h('p', { class: 'muted', style: { margin: 0 } }, 'سبع بطاقات أوصاف دون تسميات: استنتج المجموعة واضغط على منصتها.')),
        h('button', { class: 'btn primary', onclick: () => ex.startChallenge([
          { prompt: 'يتنفس بالخياشيم، وله مثانة هوائية تساعده على الصعود والهبوط', key: 'm_bony', hint: 'سمكة لها قشور وهيكل عظمي' },
          { prompt: 'يقضي جزءاً من حياته في الماء وجزءاً على اليابسة، ويتنفس بجلده أيضاً', key: 'm_amph', hint: 'يمر بالتحول من أبي ذنيبة' },
          { prompt: 'يبيض، ويمتلك أجنحة ورئتين، ومن ذوات الدم الحار', key: 'm_bird', hint: 'جسمه مغطى بالريش' },
          { prompt: 'فمه دائري عضلي بلا فكوك، وجسمه أنبوبي بلا قشور', key: 'm_jawless', hint: 'الجلكي' },
          { prompt: 'جلده جاف تغطيه حراشف، وبيضه مغطى بقشرة فلا يحتاج إلى الماء للتكاثر', key: 'm_rept', hint: 'من ذوات الدم البارد ويعيش على اليابسة' },
          { prompt: 'تفرز إناثه الحليب لإرضاع صغارها، ويغطي جسمه الشعر', key: 'm_mammal', hint: 'من ذوات الدم الحار وله غدد لبنية' },
          { prompt: 'هيكله من الغضاريف، وليس له مثانة هوائية فيبقى في حركة مستمرة', key: 'm_cart', hint: 'قشوره خشنة وفكوكه قوية' },
        ], { onDone: s => ctx.complete('v2-challenge', s) }) }, icon('play', 18), 'ابدأ التحدي')));
      return () => ex.dispose();
    },
  },
  {
    id: 'sort', title: 'صنّف الثدييات', icon: 'layers', activity: 'v2-sort',
    intro: 'ضع كل حيوان أو صفة في نوع الثدييات المناسب حسب نمو الجنين.',
    mount(el, ctx) {
      classify(el, {
        title: 'أولية أم كيسية أم مشيمية؟',
        cats: [{ id: 'mo', name: 'الثدييات الأولية', color: '#a16207' }, { id: 'ma', name: 'الثدييات الكيسية', color: '#f59e0b' }, { id: 'pl', name: 'الثدييات المشيمية', color: '#16a34a' }],
        items: [
          { id: 1, text: 'منقار البط', cat: 'mo' }, { id: 2, text: 'آكل النمل الشوكي', cat: 'mo' }, { id: 3, text: 'تتكاثر بالبيض المغطى بالقشور', cat: 'mo' }, { id: 4, text: 'ليس للأنثى حلمات، ويلعق الصغار الحليب', cat: 'mo' },
          { id: 5, text: 'الكنغر', cat: 'ma' }, { id: 6, text: 'الكوالا', cat: 'ma' }, { id: 7, text: 'وحش تسمانيا', cat: 'ma' }, { id: 8, text: 'يكمل الصغير نموه في كيس أسفل بطن الأم', cat: 'ma' },
          { id: 9, text: 'الجمل', cat: 'pl' }, { id: 10, text: 'الفيل', cat: 'pl' }, { id: 11, text: 'الأرنب', cat: 'pl' }, { id: 12, text: 'الحبل السري والمشيمة', cat: 'pl' },
        ],
        onDone: s => ctx.complete('v2-sort', s),
      });
    },
  },
];
