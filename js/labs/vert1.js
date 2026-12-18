// =====================================================================
// الدرس 8-1: الحبليات: الأسماك والبرمائيات والزواحف — مختبر الأحياء المائية واليابسة
// المرجع: المذكرة ص 21–25
// =====================================================================
import * as THREE from 'three';
import { createExplorer } from '../core/explorer.js';
import { mat, glassMat, canvasTex } from '../core/stage.js';
import { lathe, tubeThrough, scatter, eye, cutZ } from '../core/fauna.js';
import { inquiry, classify } from '../core/activities.js';
import { h, icon, toast } from '../core/ui.js';
import { seg, slider, readout, canvas2d } from '../core/sim.js';
import { speciesSection } from './zoo/gallery.js';
import { MODELS as ZOO, INFO as ZOO_INFO } from './zoo/vert1z.js';
import { skinMat, spotsTex, skinTex, eyeHD, drawScales, canvasTex as ctex } from './zoo/kit.js';
const eyeOut = (r, z, o) => { const e = eyeHD(r, o); e.rotation.y = z > 0 ? -0.35 : Math.PI + 0.35; return e; };

const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

const INFO = {
  lc_noto: { name: 'الحبل الظهري', func: 'حبل رفيع مرن يمتد على طول الجسم أثناء نموه.' },
  lc_nerve: { name: 'الحبل العصبي', func: 'يمتد على الجهة الظهرية فوق الحبل الظهري، ويتطور في الفقاريات إلى دماغ وحبل شوكي.' },
  lc_pouch: { name: 'الجيوب البلعومية', func: 'فتحات تصل تجويف الجسم بالبيئة المحيطة.' },
  lc_body: { name: 'جسم السهيم', func: 'السهيم من الرأس حبليات: حيوان مرشح للغذاء طوله حوالي 7 سم.' },
  vb_vert: { name: 'الفقرات', func: 'تحيط بالحبل العصبي وتحميه.' },
  vb_cord: { name: 'الحبل العصبي (الشوكي)', func: 'يمر داخل الفقرات التي تحميه.' },
  vb_ribs: { name: 'عظام الهيكل الداخلي', func: 'تدعم الأعضاء الداخلية للجسم وتحميها، واتصال العضلات بها يجعل الحركة ممكنة.' },
  lp_mouth: { name: 'الفم الدائري العضلي', func: 'فم دائري بدون فكوك يحتوي على تراكيب تشبه الأسنان.' },
  lp_gill: { name: 'فتحات الخياشيم', func: 'للتنفس في الماء.' },
  lp_body: { name: 'الجسم الأنبوبي بلا قشور', func: 'اللافكيات (مثل الجلكي): هيكل غضروفي، وجسم أنبوبي طويل لا يوجد عليه قشور.' },
  sk_gill: { name: 'الشقوق الخيشومية', func: 'للتنفس؛ القرش من الأسماك الغضروفية التي تعيش في البحار فقط.' },
  sk_jaw: { name: 'الفكوك القوية', func: 'فكوك قوية متحركة.' },
  sk_skin: { name: 'الجلد بقشور خشنة', func: 'الأسماك الغضروفية لها قشور خشنة، وهيكلها الداخلي من الغضاريف.' },
  sk_fins: { name: 'زعانف القرش', func: 'ليس للقرش مثانة هوائية، لذلك يبقى في حالة مستمرة من الحركة.' },
  bf_dorsal: { name: 'الزعنفة الظهرية', func: 'تساعد على الاتزان.' },
  bf_pelvic: { name: 'الزعانف البطنية', func: 'تساعد على الاتزان.' },
  bf_pect: { name: 'الزعانف الجانبية', func: 'تساعد على تحريك السمكة.' },
  bf_tail: { name: 'الزعنفة الذيلية', func: 'تدفع الماء فتندفع السمكة إلى الأمام.' },
  bf_gill: { name: 'الخياشيم (تحت الغطاء الخيشومي)', func: 'للتنفس في الماء.' },
  bf_bladder: { name: 'المثانة الهوائية', func: 'تصعد السمكة عندما تمتلئ المثانة بالغاز وتهبط عندما تفرغ.' },
  bf_scales: { name: 'القشور والهيكل العظمي', func: 'الأسماك العظمية لها قشور وهيكل داخلي عظمي، مثل الهامور والبلطي والشعري.' },
};

// ------------------------------------------------------------------ models
function lancelet() {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 30; i++) { const t = i / 30; prof.push([0.45 * Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, t))), 0.7), -3 + t * 6]); }
  const body = new THREE.Mesh(lathe(prof, 40), glassMat('#fde68a', 0.35, { side: THREE.DoubleSide })); body.rotation.z = Math.PI / 2; body.scale.z = 0.45;
  const noto = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.4, 20), mat('#f59e0b', { roughness: 0.4 })); noto.rotation.z = Math.PI / 2; noto.position.y = 0.06;
  const nerve = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.0, 16), mat('#facc15', { emissive: '#ca8a04', emissiveIntensity: 0.3 })); nerve.rotation.z = Math.PI / 2; nerve.position.y = 0.24;
  const pouches = new THREE.Group();
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 16), mat('#e11d48')); s.position.set(-1.9 + i * 0.22, -0.15, 0.12); s.scale.y = 1.8; pouches.add(s); }
  const gut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.6, 12), mat('#86efac')); gut.rotation.z = Math.PI / 2; gut.position.set(0.6, -0.2, 0);
  g.add(body, noto, nerve, pouches, gut);
  return { g, body, noto, nerve, pouches };
}
function spine() {
  const g = new THREE.Group(); const bone = skinMat('#ffffff', skinTex('#efe6d2', { n: 3000, size: 2, dark: 'rgba(120,90,50,.1)' }), { roughness: 0.55, clearcoat: 0.3, bumpScale: 1.5 });
  const verts = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const v = new THREE.Group(); v.position.x = -2 + i * 0.5;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.38, 24), bone); c.rotation.z = Math.PI / 2;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.06, 10, 24, Math.PI), bone); arch.position.y = 0.3; arch.rotation.y = Math.PI / 2;
    const spn = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 10), bone); spn.position.y = 0.65;
    v.add(c, arch, spn); verts.add(v);
  }
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.6, 16), mat('#facc15', { emissive: '#ca8a04', emissiveIntensity: 0.4 })); cord.rotation.z = Math.PI / 2; cord.position.y = 0.33;
  const ribs = new THREE.Group();
  for (let i = 1; i < 8; i++) for (const z of [-1, 1]) ribs.add(tubeThrough([[-2 + i * 0.5, 0, z * 0.2], [-2 + i * 0.5, -0.5, z * 0.75], [-2 + i * 0.5, -1.3, z * 0.55]], 0.04, '#f5f5f4', { seg: 16 }));
  g.add(verts, cord, ribs); g.position.y = 0.4;
  return { g, verts, cord, ribs };
}
function fishBody(profile, color, o = {}) {
  const geo = lathe(profile, 48); const m = new THREE.Mesh(geo, o.material || mat(color, { roughness: 0.35, clearcoat: 0.8, side: THREE.DoubleSide }));
  m.rotation.z = Math.PI / 2; m.scale.z = o.flat ?? 0.55; m.castShadow = true; return m;
}
function fin(shape, color, opacity = 0.85) {
  const s = new THREE.Shape(); shape.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 12), glassMat(color, opacity, { depthWrite: true })); m.castShadow = true; return m;
}
export function lamprey() {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 12; i++) pts.push([-3 + i * 0.5, Math.sin(i * 0.7) * 0.15, Math.cos(i * 0.5) * 0.2]);
  const body = tubeThrough(pts, 0.32, '#78716c', { seg: 120, radial: 24, taper: 0.75, material: skinMat('#ffffff', spotsTex('#5b5048', ['#3f3731', '#7a6d60', '#2b2622'], 900, [2, 7], { speck: true }), { roughness: 0.22, clearcoat: 1, bumpScale: 1, repeat: [3, 1] }) });
  const mouth = new THREE.Group(); mouth.position.set(-3.05, 0, 0.0);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.34, 0.12, 32), mat('#a8a29e')); disc.rotation.z = Math.PI / 2;
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), mat('#450a0a')); hole.position.x = -0.065; hole.rotation.y = -Math.PI / 2;
  const teeth = scatter(new THREE.ConeGeometry(0.025, 0.07, 6), mat('#fef3c7'), Array.from({ length: 22 }, (_, i) => { const a = i / 22 * Math.PI * 2, r = 0.22 + (i % 2) * 0.08; return { p: [-0.07, Math.cos(a) * r, Math.sin(a) * r], n: new THREE.Vector3(-1, 0, 0) }; }));
  mouth.add(disc, hole, teeth);
  const gill = scatter(new THREE.SphereGeometry(0.05, 10, 8), mat('#1c1917'), Array.from({ length: 7 }, (_, i) => ({ p: [-2.35 + i * 0.16, 0.05, 0.31 - i * 0.003] })));
  const e = eyeOut(0.07, 1, { iris: '#a16207' }); e.position.set(-2.6, 0.18, 0.25);
  g.add(body, mouth, gill, e);
  return { g, body, mouth, gill };
}
export function shark() {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 30; i++) { const t = i / 30; prof.push([0.62 * Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, 0.06 + t * 0.94))), 0.6) * (1 - t * 0.35), -2.8 + t * 5.2]); }
  const denticles = ctex(512, 512, (c, w) => { c.fillStyle = '#5f6f84'; c.fillRect(0, 0, w, w); for (let i = 0; i < 16000; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '15,23,42' : '203,213,225'},${Math.random() * 0.18})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * w, 1.6, 2.6, 0.3, 0, 7); c.fill(); } });
  const body = fishBody(prof, '#64748b', { flat: 0.7, material: skinMat('#ffffff', denticles, { roughness: 0.62, clearcoat: 0.35, bumpScale: 2.5, repeat: [2, 2] }) }); body.rotation.z = -Math.PI / 2;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), mat('#e2e8f0', { roughness: 0.6 })); belly.scale.set(3.4, 0.5, 0.8); belly.position.set(-0.4, -0.25, 0);
  const fins = new THREE.Group();
  const df = fin([[0, 0], [0.5, 1.1], [0.9, 0]], '#475569', 1); df.position.set(-0.3, 0.5, 0); fins.add(df);
  const tail = fin([[0, 0], [0.9, 1.3], [0.6, 0.1], [0.8, -0.7], [0, -0.1]], '#475569', 1); tail.position.set(2.3, 0.05, 0); fins.add(tail);
  for (const z of [-1, 1]) { const p = fin([[0, 0], [0.9, -0.2], [0.5, 0.25]], '#475569', 1); p.rotation.x = z * 1.1; p.position.set(-0.9, -0.3, z * 0.3); p.rotation.y = z * -0.4; fins.add(p); }
  const gill = new THREE.Group();
  for (const z of [-1, 1]) for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.02), mat('#1e293b')); s.position.set(-1.7 + i * 0.14, 0.02, z * 0.4); s.rotation.z = 0.15; gill.add(s); }
  const jaw = new THREE.Group(); jaw.position.set(-2.35, -0.3, 0);
  const jm = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 8, 24, Math.PI), mat('#1e293b')); jm.rotation.x = Math.PI / 2; jm.rotation.z = Math.PI / 2;
  const tt = scatter(new THREE.ConeGeometry(0.03, 0.1, 6), mat('#f8fafc'), Array.from({ length: 12 }, (_, i) => { const a = -Math.PI / 2 + i / 11 * Math.PI; return { p: [-Math.cos(a) * 0.25 + 0.0, 0.05, Math.sin(a) * 0.25], n: new THREE.Vector3(0, 1, 0) }; }));
  jaw.add(jm, tt);
  for (const z of [-1, 1]) { const e = eyeOut(0.07, z, { iris: '#111827' }); e.position.set(-2.0, 0.22, z * 0.36); g.add(e); }
  g.add(body, belly, fins, gill, jaw);
  return { g, body, fins, gill, jaw };
}
export function bonyFish() {
  const g = new THREE.Group();
  const prof = []; for (let i = 0; i <= 30; i++) { const t = i / 30; prof.push([0.85 * Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, t))), 0.75) * (1 - 0.3 * t), -2 + t * 4]); }
  // الهامور: لون بني مصفر مع بقع بنية محمرة وقشور صغيرة متراكبة
  const scaleTex = ctex(1024, 512, (c, w, hh) => { c.fillStyle = '#9c5f27'; c.fillRect(0, 0, w, hh); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${110 + Math.random() * 40},${45 + Math.random() * 25},15,${0.35 + Math.random() * 0.35})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * hh, 5 + Math.random() * 11, 0, 7); c.fill(); } drawScales(c, w, hh, 96, 56, 'rgba(60,25,5,.4)', 'rgba(255,230,190,.06)'); });
  const body = fishBody(prof, '#f59e0b', { flat: 0.42, material: skinMat('#ffffff', scaleTex, { roughness: 0.28, clearcoat: 1, bumpScale: 1.5, side: THREE.DoubleSide }) }); body.rotation.z = -Math.PI / 2;
  const fc = '#b45309';
  const dorsal = fin([[0, 0], [0.2, 0.55], [0.9, 0.65], [1.6, 0.4], [1.8, 0]], fc); dorsal.position.set(-0.8, 0.62, 0);
  const tail = fin([[0, 0], [0.9, 0.95], [0.75, 0], [0.9, -0.95]], fc); tail.position.set(1.85, 0, 0);
  const pelvic = new THREE.Group(), pect = new THREE.Group();
  for (const z of [-1, 1]) {
    const p = fin([[0, 0], [0.55, -0.15], [0.35, 0.18]], fc); p.position.set(-0.85, -0.1, z * 0.37); p.rotation.y = z * 0.5; pect.add(p);
    const v = fin([[0, 0], [0.45, -0.38], [0.15, -0.05]], fc); v.position.set(-0.2, -0.6, z * 0.12); v.rotation.x = z * 0.4; pelvic.add(v);
  }
  const anal = fin([[0, 0], [0.4, -0.4], [0.8, 0]], fc); anal.position.set(0.6, -0.48, 0); pelvic.add(anal);
  const gill = new THREE.Group();
  for (const z of [-1, 1]) {
    const cover = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16, 0, Math.PI, 0, Math.PI), skinMat('#ffffff', spotsTex('#c27a35', ['#7c2d12', '#92400e'], 160, [3, 8]), { roughness: 0.3, clearcoat: 1, side: THREE.DoubleSide })); cover.scale.set(0.35, 1, 0.12); cover.rotation.y = z * Math.PI / 2 + (z > 0 ? 0 : Math.PI); cover.position.set(-1.15, 0, z * 0.33); gill.add(cover);
    for (let i = 0; i < 4; i++) { const arc = new THREE.Mesh(new THREE.TorusGeometry(0.35 - i * 0.04, 0.03, 6, 20, Math.PI), mat('#dc2626')); arc.rotation.z = Math.PI / 2; arc.rotation.x = 0; arc.position.set(-1.12 + i * 0.05, 0, z * 0.25); arc.rotation.y = Math.PI / 2; gill.add(arc); }
  }
  const bladder = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), glassMat('#e0f2fe', 0.8, { emissive: '#7dd3fc', emissiveIntensity: 0.15, depthWrite: true })); bladder.scale.set(2.6, 0.75, 0.8); bladder.position.set(0.05, 0.12, 0);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 10), mat('#f5f5f4')); spine.rotation.z = Math.PI / 2; spine.position.set(0.2, 0.38, 0);
  for (const z of [-1, 1]) { const e = eyeOut(0.12, z, { iris: '#f59e0b', ring: '#78350f' }); e.position.set(-1.62, 0.18, z * 0.25); g.add(e); }
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.035, 8, 20), mat('#c2410c')); lip.position.set(-1.98, -0.08, 0); lip.rotation.y = Math.PI / 2;
  g.add(body, dorsal, tail, pelvic, pect, gill, bladder, spine, lip);
  return { g, body, dorsal, tail, pelvic, pect, gill, bladder, spine };
}

const MODELS_CH = [
  { id: 'lancelet', name: 'السهيم (رأس حبليات)', build() { const s = lancelet(); return { parts: [{ key: 'lc_body', obj: s.body, shell: true }, { key: 'lc_noto', obj: s.noto }, { key: 'lc_nerve', obj: s.nerve }, { key: 'lc_pouch', obj: s.pouches }], extra: [s.g], camera: [0, 1.4, 6], target: [0, 0, 0] }; } },
  { id: 'spine', name: 'العمود الفقري (الفقاريات)', build() { const s = spine(); return { parts: [{ key: 'vb_vert', obj: s.verts }, { key: 'vb_cord', obj: s.cord }, { key: 'vb_ribs', obj: s.ribs }], extra: [s.g], camera: [1.5, 2.2, 5.2], target: [0, 0, 0] }; } },
];
const MODELS_FISH = [
  { id: 'lamprey', name: 'الجلكي (لافكيات)', build() { const s = lamprey(); return { parts: [{ key: 'lp_body', obj: s.body }, { key: 'lp_mouth', obj: s.mouth }, { key: 'lp_gill', obj: s.gill }], extra: [s.g], camera: [-1.4, 1.2, 5.4], target: [-0.6, 0, 0] }; } },
  { id: 'shark', name: 'القرش (غضروفية)', build() { const s = shark(); return { parts: [{ key: 'sk_skin', obj: s.body }, { key: 'sk_fins', obj: s.fins }, { key: 'sk_gill', obj: s.gill }, { key: 'sk_jaw', obj: s.jaw }], extra: [s.g], camera: [-0.8, 1.2, 5.8], target: [0, 0, 0] }; } },
  { id: 'bony', name: 'الهامور (عظمية)', build() { const s = bonyFish(); return { parts: [{ key: 'bf_scales', obj: s.body, shell: true }, { key: 'bf_dorsal', obj: s.dorsal }, { key: 'bf_tail', obj: s.tail }, { key: 'bf_pelvic', obj: s.pelvic }, { key: 'bf_pect', obj: s.pect }, { key: 'bf_gill', obj: s.gill }, { key: 'bf_bladder', obj: s.bladder }], extra: [s.g], cut: { plane: cutZ(), keys: ['bf_scales'] }, camera: [0, 0.8, 5.6], target: [0, 0, 0] }; } },
];
const KEYS_CH = ['lc_noto', 'lc_nerve', 'lc_pouch', 'vb_vert', 'vb_cord', 'vb_ribs'];
const KEYS_FISH = ['lp_mouth', 'lp_gill', 'lp_body', 'sk_gill', 'sk_jaw', 'sk_skin', 'sk_fins', 'bf_dorsal', 'bf_pelvic', 'bf_pect', 'bf_tail', 'bf_gill', 'bf_bladder', 'bf_scales'];

export function hero() {
  const s = bonyFish(); s.g.scale.setScalar(0.75);
  s.g.userData.animate = t => { s.g.rotation.y = Math.sin(t * 0.6) * 0.6 + 0.4; s.tail.rotation.y = Math.sin(t * 6) * 0.35; s.g.position.y = Math.sin(t * 1.3) * 0.1; };
  return s.g;
}

// ------------------------------------------------------------------ 2D helpers
function txt(g, s, x, y, color = '#0f172a', size = 13, align = 'center') { g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = align; g.direction = 'rtl'; g.fillText(s, x, y); }
function water(g, W, H) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7dd3fc'); gr.addColorStop(1, '#0c4a6e'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function fish2d(g, x, y, s, kind, bladder = 0, tailPh = 0) {
  g.save(); g.translate(x, y);
  const col = kind === 'shark' ? '#64748b' : '#f59e0b';
  g.fillStyle = col; g.strokeStyle = '#1f2937'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(-s * 0.4, -s * 0.5, s * 0.6, -s * 0.12); g.lineTo(s * 0.6, s * 0.12); g.quadraticCurveTo(-s * 0.4, s * 0.5, -s, 0); g.fill(); g.stroke();
  g.save(); g.translate(s * 0.6, 0); g.rotate(Math.sin(tailPh) * 0.3); g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.4, -s * 0.35); g.lineTo(s * 0.3, 0); g.lineTo(s * 0.4, s * 0.35); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.beginPath(); g.moveTo(-s * 0.2, -s * 0.38); g.lineTo(kind === 'shark' ? 0 : s * 0.2, -s * (kind === 'shark' ? 0.75 : 0.55)); g.lineTo(s * 0.25, -s * 0.22); g.fill(); g.stroke();
  g.fillStyle = '#0f172a'; g.beginPath(); g.arc(-s * 0.7, -s * 0.06, s * 0.06, 0, 7); g.fill();
  if (kind === 'bony') { g.fillStyle = `rgba(224,242,254,${0.5 + bladder * 0.5})`; g.strokeStyle = '#0369a1'; g.beginPath(); g.ellipse(-s * 0.05, -s * 0.08, s * 0.12 + bladder * s * 0.28, s * 0.05 + bladder * s * 0.1, 0, 0, 7); g.fill(); g.stroke(); }
  g.restore();
}
function frog2d(g, stage, x, y, s, t) {
  g.save(); g.translate(x, y); g.strokeStyle = '#14532d'; g.lineWidth = 2;
  const green = '#22c55e';
  if (stage === 0) { for (let i = 0; i < 14; i++) { const a = i * 2.4, r = Math.sqrt(i) * s * 0.12; g.fillStyle = 'rgba(219,234,254,.8)'; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, s * 0.09, 0, 7); g.fill(); g.fillStyle = '#111827'; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, s * 0.035, 0, 7); g.fill(); } }
  else {
    const k = [0, 0.55, 0.7, 0.8, 0.9, 1][stage];
    const tail = [0, 1, 1, 0.9, 0.4, 0][stage];
    const body = stage >= 4 ? green : '#3f3f46';
    if (tail > 0) { g.fillStyle = body; g.beginPath(); g.moveTo(s * 0.2 * k, -s * 0.12 * k); g.quadraticCurveTo(s * (0.2 + 0.9 * tail) * k, Math.sin(t * 8) * s * 0.15, s * 0.2 * k, s * 0.12 * k); g.fill(); g.stroke(); }
    g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, s * 0.35 * k, s * 0.25 * k, 0, 0, 7); g.fill(); g.stroke();
    if (stage >= 2) for (const sg of [-1, 1]) { g.strokeStyle = '#14532d'; g.lineWidth = 3; g.beginPath(); g.moveTo(s * 0.15 * k, sg * s * 0.18 * k); g.lineTo(s * 0.35 * k, sg * s * 0.4 * k); g.lineTo(s * 0.12 * k, sg * s * 0.48 * k); g.stroke(); }
    if (stage >= 3) for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(-s * 0.15 * k, sg * s * 0.2 * k); g.lineTo(-s * 0.3 * k, sg * s * 0.38 * k); g.stroke(); }
    if (stage === 1) { g.strokeStyle = '#be123c'; g.lineWidth = 2; for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-s * 0.15 * k, sg * s * 0.2 * k); g.lineTo(-s * (0.15 + 0.05 * i) * k, sg * s * (0.34 + 0.05 * i) * k); g.stroke(); } }
    g.fillStyle = '#facc15'; for (const sg of [-1, 1]) { g.beginPath(); g.arc(-s * 0.22 * k, sg * s * 0.14 * k, s * 0.06 * k, 0, 7); g.fill(); }
  }
  g.restore();
}

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'chordate', title: 'الحبليات والفقرات', icon: 'dna', activity: 'v1-chordate',
    intro: 'السهيم حبلي صغير تظهر فيه الخصائص الثلاث للحبليات. ثم شاهد كيف تحمي الفقرات الحبل العصبي في الفقاريات.',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, { accent: ctx.lab.color, info: INFO, discoverKeys: KEYS_CH, models: MODELS_CH, onDiscover: (k, set) => { if (KEYS_CH.every(x => set.has(x))) ctx.complete('v1-chordate', 1); } });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem' } }, h('b', {}, 'تذكّر: '), 'تصنف الحبليات إلى: الذيل حبليات، والرأس حبليات (مثل السهيم)، والفقاريات (أكبر مجموعات الحبليات). والفقاريات سبع مجموعات: اللافكيات، الأسماك الغضروفية، الأسماك العظمية، البرمائيات، الزواحف، الطيور، الثدييات.'));
      return () => ex.dispose();
    },
  },
  {
    id: 'fish', title: 'الأسماك الثلاث', icon: 'fish', activity: 'v1-fish',
    intro: 'قارن بين الجلكي (لافكيات) والقرش (غضروفية) والهامور (عظمية). في الهامور استخدم «مقطع» لترى المثانة الهوائية.',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, { accent: ctx.lab.color, info: INFO, discoverKeys: KEYS_FISH, models: MODELS_FISH, initial: 'bony', onDiscover: (k, set) => { if (KEYS_FISH.every(x => set.has(x))) ctx.complete('v1-fish', 1); } });
      const tb = h('table', { class: 'tbl-mini' },
        h('thead', {}, h('tr', {}, ['', 'اللافكيات', 'الغضروفية', 'العظمية'].map(x => h('th', {}, x)))),
        h('tbody', {}, [
          ['الهيكل الداخلي', 'غضروفي', 'غضاريف', 'عظمي'], ['القشور', 'لا توجد', 'خشنة', 'توجد'], ['الفكوك', 'فم دائري بلا فكوك', 'قوية متحركة', 'متطاولة'],
          ['المثانة الهوائية', '—', 'غائبة (حركة مستمرة)', 'موجودة'], ['البيئة', 'مائية', 'البحار فقط', 'مياه عذبة ومالحة'], ['أمثلة', 'الجلكي', 'القرش، كلب البحر، الشفنين', 'الهامور، البلطي، الشعري'],
        ].map(r => h('tr', {}, r.map((c, i) => h(i ? 'td' : 'th', {}, c))))));
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem' } }, h('h3', {}, icon('list', 20), 'مقارنة سريعة (من المذكرة)'), h('div', { class: 't-table-wrap' }, tb)));
      return () => ex.dispose();
    },
  },
  speciesSection({
    icon: 'fish',
    intro: 'أنواع أخرى من الدرس بمجسمات مفصّلة: الشفنين (سمكة غضروفية)، والضفدع والسلمندر المرقط (برمائيات)، والسحلية والأفعى والسلحفاة والتمساح (زواحف). اختر الكائن ثم اضغط على أجزائه، واستخدم «مقطع» لرؤية القلب والرئتين.',
    models: ZOO, info: ZOO_INFO,
  }),
  {
    id: 'bladder', title: 'المثانة الهوائية', icon: 'drop', activity: 'v1-bladder',
    intro: 'تحكم في كمية الغاز داخل المثانة الهوائية لسمكة عظمية، ثم قارنها بالقرش الذي ليس له مثانة.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'كيف تصعد السمكة وتهبط؟',
        mission: 'السمكة العظمية تستطيع البقاء في عمق معين دون أن تسبح بقوة. اكتشف دور المثانة الهوائية، ولماذا لا يتوقف القرش عن الحركة.',
        predict: { q: 'ماذا يحدث للسمكة العظمية عندما تمتلئ مثانتها الهوائية بالغاز؟', o: ['تصعد', 'تهبط', 'تبقى في مكانها دائماً'], a: 0 },
        instructions: 'في «السمكة العظمية» املأ المثانة ثم أفرغها وراقب العمق. ثم اختر «القرش» واجعله يتوقف عن السباحة.',
        explain: { q: 'لماذا هبط القرش عندما توقف عن السباحة؟', o: ['لأن المثانة الهوائية غائبة في الأسماك الغضروفية', 'لأن مثانته ممتلئة', 'لأنه من ذوات الدم الحار', 'لأنه يتنفس بالرئات'], a: 0, ex: 'الأسماك الغضروفية في حالة مستمرة من الحركة لأن المثانة الهوائية غائبة.' },
        conclude: { q: 'تهبط السمكة العظمية في الماء عندما:', o: ['تمتلئ المثانة الهوائية بالغاز', 'تفرغ المثانة الهوائية', 'تحرك زعنفتها الظهرية', 'تفتح فمها'], a: 1, ex: 'تصعد الأسماك عندما تمتلئ المثانة بالغاز، وتهبط عندما تفرغ المثانة.' },
        mountSim(simEl, api) {
          let kind = 'bony', fill = 0.5, swim = true, y = 0.5, v = 0, t = 0; const seen = { up: false, down: false, shark: false };
          const rD = readout('الحركة'), rB = readout('المثانة الهوائية');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rD, rB));
          const sK = seg([['bony', 'سمكة عظمية (الهامور)'], ['shark', 'سمكة غضروفية (القرش)']], kind, x => { kind = x; y = 0.5; v = 0; ui(); });
          const sF = slider({ label: 'كمية الغاز في المثانة', min: 0, max: 100, step: 5, value: 50, unit: '%', onInput: x => (fill = x / 100) });
          const sS = seg([['on', 'يسبح'], ['off', 'يتوقف عن السباحة']], 'on', x => { swim = x === 'on'; });
          const ui = () => { sF.style.display = kind === 'bony' ? '' : 'none'; sS.parentElement.style.display = kind === 'shark' ? '' : 'none'; };
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'السمكة'), sK), sF, h('div', { class: 'ctl' }, h('label', {}, 'القرش'), sS)));
          ui();
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; water(g, W, H);
            g.fillStyle = '#a16207'; g.fillRect(0, H - 18, W, 18);
            let acc;
            if (kind === 'bony') { acc = (0.5 - fill) * 0.9; rB.set(Math.round(fill * 100) + '%'); }
            else { acc = swim ? (0.5 - y) * 0.8 : 0.35; rB.set('غائبة'); }
            v += acc * dt; v *= Math.pow(0.35, dt); y = Math.max(0.12, Math.min(0.88, y + v * dt));
            if ((y <= 0.121 && v < 0) || (y >= 0.879 && v > 0)) v = 0;
            const st = Math.abs(v) < 0.01 ? (y < 0.13 ? 'عند السطح' : y > 0.87 ? 'عند القاع' : 'ثابتة في العمق') : v < 0 ? 'تصعد ↑' : 'تهبط ↓';
            rD.set(st);
            if (kind === 'bony' && fill > 0.6 && y < 0.25) seen.up = true;
            if (kind === 'bony' && fill < 0.4 && y > 0.75) seen.down = true;
            if (kind === 'shark' && !swim && y > 0.75) seen.shark = true;
            if (!api.locked && seen.up && seen.down && seen.shark) { seen.shark = 'done'; api.observed('عندما امتلأت المثانة الهوائية بالغاز صعدت السمكة العظمية، وعندما أُفرغت هبطت، وعند كمية متوسطة بقيت ثابتة في العمق. أما القرش فليس له مثانة هوائية؛ فعندما توقف عن السباحة هبط نحو القاع.'); }
            fish2d(g, W / 2 + Math.sin(t * 0.5) * W * 0.12, H * y, Math.min(W, H) * 0.16, kind, fill, t * (kind === 'shark' && !swim ? 0 : 8));
            for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc((i * 97) % W, H - ((t * 40 + i * 70) % H), 3, 0, 7); g.fill(); }
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('v1-bladder', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'frog', title: 'رحلة الضفدع', icon: 'leaf', activity: 'v1-frog',
    intro: 'تابع التحول في الضفدع من البيضة حتى الضفدع البالغ، وغيّر حرارة الماء ووفرة الغذاء لترى أثرهما في مدة التحول.',
    mount(el, ctx) {
      const STAGES = [
        { n: 'كتلة البيض في الماء', br: '—', home: 'الماء' },
        { n: 'أبو ذنيبة (يشبه اليرقات)', br: 'الخياشيم', home: 'الماء' },
        { n: 'ظهور الأرجل الخلفية', br: 'الخياشيم', home: 'الماء' },
        { n: 'ظهور الأرجل الأمامية', br: 'تبدأ الرئات بالتكوّن', home: 'الماء' },
        { n: 'ضفدع صغير يختفي ذيله', br: 'الرئات والجلد', home: 'الماء واليابسة' },
        { n: 'ضفدع بالغ', br: 'الرئات على اليابسة، والجلد', home: 'اليابسة والماء' },
      ];
      const inq = inquiry(el, {
        title: 'التحول في الضفدع',
        mission: 'البرمائيات تقضي جزءاً من حياتها في الماء وجزءاً على اليابسة. تابع سلسلة التغيرات التي يمر بها الضفدع، وكيف تتغير طريقة تنفسه، وما العوامل المؤثرة في مدة التحول.',
        predict: { q: 'إذا انخفضت درجة حرارة الماء وقلّ الغذاء، فإن مدة التحول:', o: ['تقصر', 'تطول', 'لا تتغير'], a: 1 },
        instructions: 'انتقل بين المراحل الست بالمنزلق. ثم غيّر «حرارة الماء» و«وفرة الغذاء» وراقب مدة التحول.',
        explain: { q: 'كيف تتنفس البرمائيات المكتملة النمو؟', o: ['بالخياشيم فقط', 'بالرئات على اليابسة وبالجلد أيضاً', 'بالثغور التنفسية', 'لا تتنفس'], a: 1, ex: 'تتنفس البرمائيات المكتملة النمو بالرئات على اليابسة أو بالجلد، وبالخياشيم في بداية حياتها.' },
        conclude: { q: 'لماذا تحتاج الضفادع إلى الماء للتكاثر؟', o: ['لأن الإخصاب في الضفادع يحدث خارج الجسم', 'لأن بيضها له قشرة صلبة', 'لأنها من ذوات الدم الحار', 'لأنها لا تملك رئات'], a: 0, ex: 'تضع الإناث البيض في الماء ويحدث الإخصاب خارج الجسم، لذلك تحتاج الضفادع إلى الماء للتكاثر.' },
        mountSim(simEl, api) {
          let stage = 0, temp = 'warm', food = 'plenty', t = 0; const seen = new Set(); const combos = new Set();
          const rS = readout('المرحلة'), rB = readout('التنفس'), rH = readout('مكان المعيشة'), rT = readout('مدة التحول');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rS, rB, rH, rT));
          const sSt = slider({ label: 'مرحلة النمو', min: 0, max: 5, value: 0, format: v => `${v + 1} من 6`, onInput: v => { stage = v; seen.add(v); chk(); } });
          const sTm = seg([['warm', 'ماء دافئ'], ['cold', 'ماء بارد']], temp, v => { temp = v; combos.add(temp + food); chk(); });
          const sFd = seg([['plenty', 'غذاء وفير'], ['scarce', 'غذاء قليل']], food, v => { food = v; combos.add(temp + food); chk(); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, sSt, h('div', { class: 'ctl' }, h('label', {}, 'حرارة الماء'), sTm), h('div', { class: 'ctl' }, h('label', {}, 'الغذاء'), sFd)));
          seen.add(0); combos.add('warmplenty');
          function chk() { if (!api.locked && seen.size === 6 && combos.has('coldscarce')) api.observed('مرّ الضفدع بست مراحل: كتلة بيض في الماء ← أبو ذنيبة يتنفس بالخياشيم ← ظهور الأرجل الخلفية ← ظهور الأرجل الأمامية وتكوّن الرئات ← اختفاء الذيل ← ضفدع بالغ يتنفس بالرئات والجلد. وعندما برد الماء وقلّ الغذاء طالت مدة التحول.'); }
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt;
            const land = stage >= 4;
            const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bae6fd'); gr.addColorStop(1, '#0369a1'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
            g.fillStyle = '#65a30d'; g.beginPath(); g.moveTo(W * 0.55, H * 0.35); g.quadraticCurveTo(W * 0.75, H * 0.25, W, H * 0.28); g.lineTo(W, 0); g.lineTo(W * 0.55, 0); g.fill();
            g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, H * 0.33, W, 2);
            const x = land && stage === 5 ? W * 0.8 : W * 0.4 + Math.sin(t) * 20, y = land && stage === 5 ? H * 0.22 : H * 0.6;
            frog2d(g, stage, x, y, Math.min(W, H) * 0.38, t);
            const s = STAGES[stage]; rS.set(s.n); rB.set(s.br); rH.set(s.home);
            const slow = (temp === 'cold' ? 1 : 0) + (food === 'scarce' ? 1 : 0);
            rT.set(['أقصر', 'أطول', 'أطول بكثير'][slow]); rT.classList.toggle('bad', slow > 0);
            txt(g, temp === 'cold' ? 'الماء بارد ❄' : 'الماء دافئ', 70, H - 14, '#e0f2fe', 13);
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('v1-frog', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'temp', title: 'الدم الحار والبارد', icon: 'sun', activity: 'v1-temp',
    intro: 'غيّر درجة حرارة البيئة، وقارن بين حرارة جسم الإنسان (من ذوات الدم الحار) وحرارة جسم السحلية (من ذوات الدم البارد).',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'ذوات الدم الحار وذوات الدم البارد',
        mission: 'لماذا تستلقي السحلية في الشمس صباحاً بينما لا يحتاج الإنسان إلى ذلك؟ غيّر حرارة البيئة وراقب حرارة الجسمين.',
        predict: { q: 'إذا انخفضت حرارة البيئة كثيراً، ماذا يحدث لحرارة جسم السحلية؟', o: ['تبقى ثابتة', 'تنخفض مع البيئة', 'ترتفع'], a: 1 },
        instructions: 'حرّك منزلق حرارة البيئة إلى قيمة منخفضة ثم إلى قيمة مرتفعة، وقارن مقياسي الحرارة ونشاط السحلية.',
        explain: { q: 'لماذا بقيت حرارة جسم الإنسان ثابتة عند 37 س تقريباً؟', o: ['لأنه من ذوات الدم الحار؛ حرارة جسمه ثابتة لا تتأثر بحرارة البيئة', 'لأنه من ذوات الدم البارد', 'لأن البيئة لم تتغير', 'لأنه يتنفس بالخياشيم'], a: 0, ex: 'ذوات الدم الحار (الإنسان والثدييات والطيور) تبقى درجة حرارة أجسامها ثابتة، وارتفاعها في الإنسان عن 37 س علامة على المرض.' },
        conclude: { q: 'أي المجموعات التالية كلها من ذوات الدم البارد؟', o: ['الأسماك والبرمائيات والزواحف', 'الطيور والثدييات', 'الإنسان والطيور', 'الثدييات والزواحف'], a: 0, ex: 'ذوات الدم البارد تتغير حرارة أجسامها الداخلية بتغير البيئة المحيطة، مثل البرمائيات والزواحف والأسماك.' },
        mountSim(simEl, api) {
          let env = 25, t = 0, lo = false, hi = false;
          const rE = readout('حرارة البيئة'), rH = readout('جسم الإنسان'), rL = readout('جسم السحلية');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rE, rH, rL));
          const sE = slider({ label: 'حرارة البيئة', min: 5, max: 42, value: env, unit: 'س', onInput: v => { env = v; if (v <= 12) lo = true; if (v >= 35) hi = true; if (!api.locked && lo && hi) api.observed('عندما انخفضت حرارة البيئة انخفضت حرارة جسم السحلية وقلّ نشاطها كثيراً، وعندما ارتفعت ارتفعت حرارة جسمها معها. أما حرارة جسم الإنسان فبقيت ثابتة عند 37 س تقريباً في جميع الحالات.'); } });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, sE));
          let lizT = env;
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; lizT += (env - lizT) * Math.min(1, dt * 1.5);
            const c = env / 42; g.fillStyle = `rgb(${Math.round(120 + 135 * c)},${Math.round(190 + 30 * (1 - c))},${Math.round(255 - 140 * c)})`; g.fillRect(0, 0, W, H);
            g.fillStyle = '#d6d3d1'; g.fillRect(0, H * 0.78, W, H * 0.22);
            const therm = (x, v, label) => {
              const top = H * 0.12, bot = H * 0.7; g.fillStyle = '#fff'; g.strokeStyle = '#334155'; g.lineWidth = 2; g.beginPath(); g.roundRect(x - 9, top, 18, bot - top, 9); g.fill(); g.stroke();
              g.beginPath(); g.arc(x, bot + 8, 15, 0, 7); g.fillStyle = '#ef4444'; g.fill(); g.stroke();
              const f = Math.max(0, Math.min(1, (v - 0) / 45)); g.fillStyle = '#ef4444'; g.fillRect(x - 5, bot - (bot - top - 6) * f, 10, (bot - top - 6) * f);
              txt(g, label, x, H * 0.08, '#0f172a', 13);
            };
            therm(W * 0.08, env, 'البيئة'); therm(W * 0.36, 37, 'الإنسان'); therm(W * 0.66, lizT, 'السحلية');
            // human
            const hx = W * 0.47, hy = H * 0.75; g.fillStyle = '#fcd34d'; g.strokeStyle = '#78350f'; g.beginPath(); g.arc(hx, hy - 110, 16, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#38bdf8'; g.beginPath(); g.roundRect(hx - 18, hy - 92, 36, 56, 8); g.fill(); g.stroke(); g.fillStyle = '#1e3a8a'; g.fillRect(hx - 16, hy - 36, 13, 36); g.fillRect(hx + 3, hy - 36, 13, 36);
            // lizard: activity depends on body temperature
            const act = Math.max(0.05, Math.min(1, (lizT - 10) / 22));
            const lx = W * 0.82 + Math.sin(t * 3 * act) * 18 * act, ly = H * 0.74;
            g.fillStyle = '#65a30d'; g.strokeStyle = '#365314'; g.lineWidth = 2;
            g.beginPath(); g.ellipse(lx, ly, 34, 11, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(lx - 40, ly - 2, 12, 8, 0, 0, 7); g.fill(); g.stroke();
            g.beginPath(); g.moveTo(lx + 30, ly); g.quadraticCurveTo(lx + 60, ly + 8 * Math.sin(t * 4 * act), lx + 80, ly - 4); g.stroke();
            for (const k of [-1, 1]) for (const dx of [-18, 18]) { g.beginPath(); g.moveTo(lx + dx, ly); g.lineTo(lx + dx + k * 6 * Math.sin(t * 6 * act), ly + 14); g.stroke(); }
            rE.set(env + ' س'); rH.set('37 س (ثابتة)'); rL.set(Math.abs(lizT - env) < 1 ? 'تتبع حرارة البيئة' : 'تتغير...');
            txt(g, act < 0.25 ? 'السحلية خاملة تقريباً' : act > 0.7 ? 'السحلية نشطة' : 'نشاط متوسط', W * 0.82, H * 0.93, '#1f2937', 13);
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('v1-temp', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'compare', title: 'سمكة أم برمائي أم زاحف؟', icon: 'layers', activity: 'v1-compare',
    mount(el, ctx) {
      classify(el, {
        title: 'صنّف الصفة أو المثال',
        cats: [{ id: 'f', name: 'الأسماك', color: '#0ea5e9' }, { id: 'a', name: 'البرمائيات', color: '#22c55e' }, { id: 'r', name: 'الزواحف', color: '#a16207' }],
        items: [
          { id: 1, text: 'تتنفس بالخياشيم طوال حياتها ولها زعانف', cat: 'f' }, { id: 2, text: 'الهامور والبلطي', cat: 'f' }, { id: 3, text: 'أكبر طوائف الفقاريات', cat: 'f' },
          { id: 4, text: 'قلب من ثلاث حجرات وتتنفس بالجلد أيضاً', cat: 'a' }, { id: 5, text: 'تمر بالتحول من أبي ذنيبة', cat: 'a' }, { id: 6, text: 'العلجوم والسلمندر المرقط', cat: 'a' }, { id: 7, text: 'البيات الشتوي والبيات الصيفي', cat: 'a' },
          { id: 8, text: 'جلد جاف تغطيه حراشف', cat: 'r' }, { id: 9, text: 'لا تحتاج إلى الماء للتكاثر، وبيضها مغطى بقشرة', cat: 'r' }, { id: 10, text: 'السحالي والسلاحف والتماسيح', cat: 'r' }, { id: 11, text: 'لها عنق وفكوك مرنة', cat: 'r' },
        ],
        onDone: s => ctx.complete('v1-compare', s),
      });
    },
  },
];
