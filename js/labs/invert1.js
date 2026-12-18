// =====================================================================
// الدرس 7-1: الإسفنجيات واللاسعات والديدان المفلطحة والأسطوانية — حديقة الشعاب الاستكشافية
// المرجع: المذكرة ص 13–14 (المملكة الحيوانية، التماثل، الإسفنجيات، اللاسعات، الديدان المفلطحة والأسطوانية)
// =====================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../../vendor/three/addons/RoundedBoxGeometry.js';
import { createExplorer } from '../core/explorer.js';
import { mat, glassMat, organic, rng, canvasTex } from '../core/stage.js';
import { lathe, tubeThrough, scatter, cutZ } from '../core/fauna.js';
import { inquiry, classify, order } from '../core/activities.js';
import { h, icon, chime, celebrate, toast } from '../core/ui.js';
import { seg, readout, canvas2d } from '../core/sim.js';
import { speciesSection } from './zoo/gallery.js';
import { MODELS as ZOO, INFO as ZOO_INFO } from './zoo/inv1.js';
import { skinMat, spotsTex, skinTex, ringsTex, seabed, shadowAll } from './zoo/kit.js';

const INFO = {
  sp_wall: { name: 'جدار جسم الإسفنج', func: 'يتكون من طبقتين من الخلايا، وتتخلله فتحات كثيرة؛ لذلك سميت الإسفنجيات بالمساميات.', tags: ['عديم التماثل'] },
  sp_pores: { name: 'الثقوب (المسام)', func: 'فتحات كثيرة في جدار الجسم يدخل منها الماء الغني بالمخلوقات المجهرية.' },
  sp_osc: { name: 'الفتحة العلوية', func: 'يخرج منها الماء بعد أن يمر بالتجويف المركزي ويُصفّى منه الغذاء.' },
  sp_collar: { name: 'الخلايا المطوقة', func: 'تبطن التجويف المركزي، وتصفّي الطعام من الماء الغني بالمخلوقات المجهرية.' },
  sp_bud: { name: 'برعم', func: 'تكاثر لاجنسي بالتبرعم: ينمو البرعم على جانب الإسفنج ثم ينفصل ويكوّن فرداً جديداً.' },
  hy_tent: { name: 'اللوامس', func: 'تحيط بالفم وتحمل الخلايا اللاسعة التي تمسك الفريسة.' },
  hy_sting: { name: 'الخلايا اللاسعة', func: 'تستخدمها اللاسعات لتخدير حركة فريستها؛ ولذلك سميت باللاسعات.' },
  hy_mouth: { name: 'الفم', func: 'فتحة يدخل منها الغذاء إلى التجويف الهضمي.' },
  hy_cavity: { name: 'التجويف الهضمي', func: 'جسم اللاسعات أجوف؛ يُهضم الغذاء داخل هذا التجويف.' },
  hy_wall: { name: 'جدار الجسم (طبقتان من الخلايا)', func: 'يتكون جسم اللاسعات الأجوف من طبقتين من الخلايا، وفيه شبكة عصبية بسيطة.' },
  hy_bud: { name: 'برعم الهيدرا', func: 'تتكاثر الهيدرا لاجنسياً بالتبرعم؛ ينفصل البرعم لاحقاً مكوّناً هيدرا جديدة.' },
  hy_base: { name: 'القرص القاعدي', func: 'يثبت الهيدرا على سطح تحت الماء.' },
  tw_suckers: { name: 'الممصات', func: 'تثبت بها الدودة الشريطية نفسها داخل أمعاء العائل (الإنسان)؛ لذلك هي من الطفيليات المعوية.' },
  tw_hooks: { name: 'الخطاطيف', func: 'تساعد الممصات على تعليق الدودة وتثبيتها بجدار أمعاء العائل.' },
  tw_neck: { name: 'منطقة النمو خلف الرأس', func: 'تنمو الدودة بتكوين قطع جديدة في هذه المنطقة خلف الرأس.' },
  tw_seg: { name: 'القطع', func: 'تحتوي كل قطعة على أعضاء تناسلية ذكرية وأنثوية. الدودة الشريطية لا تمتلك جهازاً هضمياً.' },
  tw_ripe: { name: 'قطعة ممتلئة بالبويضات المخصبة', func: 'عندما تمتلئ القطعة بالبويضات المخصبة تنفصل وتخرج مع غائط الإنسان.' },
  rw_wall: { name: 'جدار الجسم (الأنبوب الخارجي)', func: 'جسم الديدان الأسطوانية أنبوب داخل أنبوب؛ الأنبوب الخارجي هو جدار الجسم.' },
  rw_fluid: { name: 'التجويف المملوء بسائل', func: 'يقع بين الأنبوب الداخلي والأنبوب الخارجي.' },
  rw_gut: { name: 'القناة الهضمية (الأنبوب الداخلي)', func: 'قناة هضمية لها فتحتان؛ ولذلك تعد الديدان الأسطوانية أكثر تعقيداً من المفلطحة.' },
  rw_mouth: { name: 'الفم', func: 'الفتحة الأولى للقناة الهضمية، يدخل منها الغذاء.' },
  rw_anus: { name: 'فتحة الشرج', func: 'الفتحة الثانية للقناة الهضمية، تخرج منها الفضلات.' },
};

// ------------------------------------------------------------------ models
function sponge() {
  const R = rng(7);
  const prof = []; for (let i = 0; i <= 24; i++) { const y = i / 24 * 3; prof.push([0.62 + 0.28 * Math.sin(y * 1.1) + (i === 24 ? -0.05 : 0), y]); }
  const tex = canvasTex(512, 512, (g, w) => { g.fillStyle = '#f59e0b'; g.fillRect(0, 0, w, w); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(180,83,9,${0.1 + Math.random() * 0.25})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * w, 2 + Math.random() * 5, 0, 7); g.fill(); } });
  const wallM = skinMat('#ffffff', spotsTex('#d97706', ['#92400e', '#f59e0b', '#78350f'], 1400, [1.5, 6], { speck: true }), { roughness: 0.92, clearcoat: 0, bumpScale: 4, side: THREE.DoubleSide, repeat: [2, 2] });
  const outer = new THREE.Mesh(organic(lathe(prof, 56), 0.04, 3, 2), wallM);
  const inner = new THREE.Mesh(lathe(prof.map(([r, y]) => [r - 0.16, y]), 56), skinMat('#fcd34d', skinTex('#fcd34d', { n: 2600, size: 3 }), { roughness: 0.9, clearcoat: 0, side: THREE.DoubleSide }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(prof[24][0] - 0.08, 0.09, 12, 48), mat('#d97706', { roughness: 0.8 })); rim.rotation.x = Math.PI / 2; rim.position.y = 3;
  const wall = new THREE.Group(); wall.add(outer, inner);
  const items = [];
  for (let i = 0; i < 160; i++) { const y = 0.25 + R() * 2.6, a = R() * Math.PI * 2, r = 0.62 + 0.28 * Math.sin(y * 1.1) + 0.012; const n = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)); items.push({ p: [Math.cos(a) * r, y, Math.sin(a) * r], n, s: 0.7 + R() * 0.6 }); }
  const pores = scatter(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12), mat('#451a03', { roughness: 1 }), items);
  const cells = [];
  for (let i = 0; i < 260; i++) { const y = 0.2 + R() * 2.7, a = R() * Math.PI * 2, r = 0.62 + 0.28 * Math.sin(y * 1.1) - 0.18; const n = new THREE.Vector3(-Math.cos(a), 0, -Math.sin(a)); cells.push({ p: [Math.cos(a) * r, y, Math.sin(a) * r], n, s: 1 }); }
  const collar = scatter(new THREE.ConeGeometry(0.035, 0.09, 8), mat('#16a34a', { roughness: 0.6 }), cells);
  const bud = new THREE.Group();
  const bb = new THREE.Mesh(organic(lathe([[0.001, 0], [0.18, 0.05], [0.22, 0.25], [0.16, 0.45], [0.12, 0.5]], 24), 0.02, 4, 5), mat('#fbbf24', { roughness: 0.85 }));
  bud.add(bb); bud.position.set(0.82, 0.5, 0.2); bud.rotation.z = -1.1;
  const rock = new THREE.Mesh(organic(new THREE.DodecahedronGeometry(1.3, 3), 0.18, 1.5, 3), skinMat('#ffffff', spotsTex('#6b7280', ['#4b5563', '#9ca3af', '#a16207'], 1500, [1, 5], { speck: true }), { roughness: 1, clearcoat: 0, bumpScale: 3 })); rock.scale.set(1.3, 0.4, 1.1); rock.position.y = -0.3; rock.receiveShadow = true;
  const g = new THREE.Group(); g.position.y = -1.4;
  [wall, rim, pores, collar, bud, rock].forEach(o => g.add(o)); shadowAll(g);
  const sand = seabed(3.2, '#d9c9a3'); sand.position.y = -1.575 + 1.4; g.add(sand);
  return { g, wall, rim, pores, collar, bud, rock };
}
function hydra(withBud = true) {
  const g = new THREE.Group(); g.position.y = -1.4;
  const prof = [[0.34, 0], [0.3, 0.1], [0.2, 0.25], [0.24, 0.9], [0.27, 1.6], [0.25, 2.1], [0.16, 2.3], [0.06, 2.42], [0.001, 2.45]];
  const wallM = skinMat('#ffffff', skinTex('#7cc414', { n: 3000, size: 4, dark: 'rgba(20,83,45,.12)', light: 'rgba(236,252,203,.12)' }), { roughness: 0.35, clearcoat: 0.8, bumpScale: 1.5, sheen: 0.5, sheenColor: '#ecfccb', side: THREE.DoubleSide, extra: { transparent: true, opacity: 0.96 } });
  const wall = new THREE.Mesh(lathe(prof, 40), wallM);
  const inner = new THREE.Mesh(lathe(prof.map(([r, y]) => [Math.max(0.001, r - 0.08), y]), 40), mat('#facc15', { roughness: 0.6, side: THREE.DoubleSide }));
  const wallG = new THREE.Group(); wallG.add(wall, inner);
  const cavity = new THREE.Mesh(lathe([[0.001, 0.3], [0.12, 0.4], [0.15, 1.2], [0.15, 1.9], [0.08, 2.2], [0.001, 2.3]], 32), mat('#f97316', { roughness: 0.4, transparent: true, opacity: 0.85 }));
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 10, 24), mat('#7c2d12')); mouth.rotation.x = Math.PI / 2; mouth.position.y = 2.43;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.06, 32), mat('#4d7c0f')); base.position.y = 0.02;
  const tents = new THREE.Group(), stings = [], tentM = skinMat('#ffffff', ringsTex('#a3e635', 'rgba(63,98,18,.35)', 60), { roughness: 0.4, clearcoat: 0.6 });
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2, dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const pts = [0, 0.3, 0.6, 0.9, 1.2].map((t, k) => new THREE.Vector3(dir.x * (0.14 + t * 0.9), 2.35 + Math.sin(t * 2.4) * 0.5 - t * t * 0.25, dir.z * (0.14 + t * 0.9)));
    const tm = tubeThrough(pts, 0.045, '#a3e635', { taper: 0.6, seg: 40, material: tentM }); tents.add(tm);
    for (let k = 0; k < 14; k++) { const p = tm.userData.curve.getPointAt(0.1 + k / 15); stings.push({ p: [p.x, p.y + 0.03, p.z], s: 1 }); }
  }
  const sting = scatter(new THREE.SphereGeometry(0.03, 8, 6), mat('#f43f5e', { emissive: '#be123c', emissiveIntensity: 0.4 }), stings);
  g.add(wallG, cavity, mouth, base, tents, sting);
  const stone = new THREE.Mesh(organic(new THREE.DodecahedronGeometry(0.9, 3), 0.1, 2, 4), skinMat('#ffffff', spotsTex('#57534e', ['#44403c', '#78716c', '#365314'], 1400, [1, 5], { speck: true }), { roughness: 1, clearcoat: 0, bumpScale: 3 })); stone.scale.set(1.3, 0.25, 1.1); stone.position.y = -0.2; stone.receiveShadow = true; g.add(stone); shadowAll(g);
  let bud = null;
  if (withBud) {
    bud = new THREE.Group();
    const bw = new THREE.Mesh(lathe([[0.12, 0], [0.12, 0.4], [0.08, 0.55], [0.001, 0.6]], 24), mat('#a3e635', { roughness: 0.5 }));
    bud.add(bw);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; bud.add(tubeThrough([[0, 0.55, 0], [Math.cos(a) * 0.15, 0.72, Math.sin(a) * 0.15], [Math.cos(a) * 0.28, 0.75, Math.sin(a) * 0.28]], 0.02, '#a3e635', { taper: 0.5, seg: 12 })); }
    bud.position.set(0.22, 0.9, 0); bud.rotation.z = -1.0; g.add(bud);
  }
  return { g, wallG, cavity, mouth, base, tents, sting, bud };
}
function tapeworm() {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([[-3.2, 0.4, 0], [-2, 0.1, 0.5], [-0.6, -0.2, -0.2], [0.8, 0.1, 0.4], [2.2, -0.2, -0.3], [3.4, 0.2, 0.2]].map(p => new THREE.Vector3(...p)));
  const segM = skinMat('#fef3c7', skinTex('#fef3c7', { n: 2200, size: 3, wrinkle: true }), { roughness: 0.45, clearcoat: 0.7, bumpScale: 1.5, sheen: 0.4, sheenColor: '#fffbeb' }), ripeM = skinMat('#fde68a', skinTex('#fde68a', { n: 2200, size: 3, wrinkle: true }), { roughness: 0.45, clearcoat: 0.6, bumpScale: 1.5 });
  const segs = new THREE.Group(), ripe = new THREE.Group();
  const N = 30;
  for (let i = 0; i < N; i++) {
    const t = 0.1 + i / N * 0.9, p = curve.getPointAt(Math.min(1, t)), tg = curve.getTangentAt(Math.min(1, t));
    const w = 0.08 + Math.pow(i / N, 0.7) * 0.42, l = 0.08 + Math.pow(i / N, 0.8) * 0.26;
    const m = new THREE.Mesh(new RoundedBoxGeometry(l, 0.07, w, 2, 0.025), i > N - 4 ? ripeM : segM);
    m.position.copy(p); m.rotation.y = -Math.atan2(tg.z, tg.x); m.castShadow = true;
    if (i > N - 4) {
      ripe.add(m);
      const eg = scatter(new THREE.SphereGeometry(0.018, 6, 4), mat('#a16207'), Array.from({ length: 24 }, (_, k) => ({ p: [(Math.random() - 0.5) * l * 0.8, 0.04, (Math.random() - 0.5) * w * 0.8] })));
      m.add(eg);
    } else segs.add(m);
  }
  const head = curve.getPointAt(0), ht = curve.getTangentAt(0);
  const scolex = new THREE.Group(); scolex.position.copy(head); scolex.rotation.y = -Math.atan2(ht.z, ht.x);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), mat('#fef9c3', { roughness: 0.5 })); scolex.add(knob);
  const suckers = new THREE.Group();
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4; const s = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 8, 20), mat('#d97706')); s.position.set(-0.03, Math.cos(a) * 0.13, Math.sin(a) * 0.13); s.lookAt(new THREE.Vector3(-0.03, Math.cos(a) * 2, Math.sin(a) * 2)); suckers.add(s); }
  const hooks = new THREE.Group();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const c = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.08, 6), mat('#78350f')); c.position.set(-0.17, Math.cos(a) * 0.06, Math.sin(a) * 0.06); c.rotation.z = Math.PI / 2; c.rotation.x = a; hooks.add(c); }
  scolex.add(suckers, hooks);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.6, 16), mat('#fef3c7')); neck.position.copy(curve.getPointAt(0.05)); neck.rotation.z = Math.PI / 2; neck.rotation.y = -Math.atan2(ht.z, ht.x);
  g.add(scolex, neck, segs, ripe);
  return { g, suckers, hooks, neck, segs, ripe, knob };
}
function roundworm() {
  const g = new THREE.Group(); g.rotation.z = Math.PI / 2;
  const L = 6.2;
  const prof = []; for (let i = 0; i <= 30; i++) { const y = -L / 2 + i / 30 * L; const t = i / 30; prof.push([0.42 * Math.pow(Math.sin(Math.PI * Math.min(0.96, Math.max(0.04, t))), 0.45), y]); }
  const wall = new THREE.Mesh(lathe(prof, 48), skinMat('#ffffff', ringsTex('#fbb1bd', 'rgba(159,18,57,.22)', 90), { roughness: 0.3, clearcoat: 0.9, bumpScale: 1.2, sheen: 0.3, sheenColor: '#ffe4e6', side: THREE.DoubleSide }));
  const fluid = new THREE.Mesh(lathe(prof.map(([r, y]) => [Math.max(0.001, r - 0.06), y]), 48), glassMat('#7dd3fc', 0.45, { side: THREE.DoubleSide }));
  const gut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, L * 0.9, 24, 1, true), mat('#c2410c', { roughness: 0.5, side: THREE.DoubleSide }));
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.03, 10, 24), mat('#9f1239')); mouth.rotation.x = Math.PI / 2; mouth.position.y = L / 2 - 0.12;
  const anus = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.022, 10, 20), mat('#7f1d1d')); anus.position.set(0.18, -L / 2 + 0.45, 0); anus.rotation.y = Math.PI / 2;
  g.add(wall, fluid, gut, mouth, anus);
  return { g, wall, fluid, gut, mouth, anus };
}

const MODELS = [
  { id: 'sponge', name: 'الإسفنج', build() { const s = sponge(); return { parts: [{ key: 'sp_wall', obj: s.wall, shell: true }, { key: 'sp_pores', obj: s.pores }, { key: 'sp_osc', obj: s.rim }, { key: 'sp_collar', obj: s.collar }, { key: 'sp_bud', obj: s.bud }], extra: [s.g], cut: { plane: cutZ(), keys: ['sp_wall', 'sp_pores', 'sp_collar', 'sp_osc'] }, camera: [0, 1.4, 6.2], target: [0, 0.1, 0] }; } },
  { id: 'hydra', name: 'الهيدرا (لاسعات)', build() { const s = hydra(); return { parts: [{ key: 'hy_wall', obj: s.wallG, shell: true }, { key: 'hy_cavity', obj: s.cavity }, { key: 'hy_mouth', obj: s.mouth }, { key: 'hy_tent', obj: s.tents }, { key: 'hy_sting', obj: s.sting }, { key: 'hy_base', obj: s.base }, { key: 'hy_bud', obj: s.bud }], extra: [s.g], cut: { plane: cutZ(), keys: ['hy_wall'] }, camera: [0, 1.3, 6], target: [0, 0, 0] }; } },
  { id: 'tapeworm', name: 'الدودة الشريطية (مفلطحة)', build() { const s = tapeworm(); return { parts: [{ key: 'tw_suckers', obj: s.suckers }, { key: 'tw_hooks', obj: s.hooks }, { key: 'tw_neck', obj: s.neck }, { key: 'tw_seg', obj: s.segs }, { key: 'tw_ripe', obj: s.ripe }], extra: [s.g], camera: [-1.5, 3.2, 5.6], target: [-0.6, 0, 0] }; } },
  { id: 'roundworm', name: 'الإسكارس (أسطوانية)', build() { const s = roundworm(); return { parts: [{ key: 'rw_wall', obj: s.wall, shell: true }, { key: 'rw_fluid', obj: s.fluid }, { key: 'rw_gut', obj: s.gut }, { key: 'rw_mouth', obj: s.mouth }, { key: 'rw_anus', obj: s.anus }], extra: [s.g], cut: { plane: cutZ(), keys: ['rw_wall', 'rw_fluid', 'rw_gut'], default: true }, camera: [0, 1.6, 6.4], target: [0, 0, 0] }; } },
];
const KEYS = Object.keys(INFO);

export function hero() {
  const s = hydra(true); s.g.position.y = -1.2; s.g.scale.setScalar(0.8);
  s.g.userData.animate = t => { s.tents.children.forEach((m, i) => (m.rotation.y = Math.sin(t * 1.2 + i) * 0.05)); s.g.rotation.y = t * 0.2; };
  return s.g;
}

// ------------------------------------------------------------------ 2D organisms (top views) for the symmetry lab
const ORG = [
  { id: 'jelly', name: 'قنديل البحر', sym: 'radial', axes: 4 },
  { id: 'anemone', name: 'شقائق النعمان', sym: 'radial', axes: 6 },
  { id: 'urchin', name: 'قنفذ البحر', sym: 'radial', axes: 5 },
  { id: 'lobster', name: 'جراد البحر', sym: 'bilateral' },
  { id: 'hopper', name: 'الجندب', sym: 'bilateral' },
  { id: 'human', name: 'الإنسان', sym: 'bilateral' },
  { id: 'sponge', name: 'الإسفنج', sym: 'none' },
];
function drawOrg(g, id, cx, cy, s) {
  g.save(); g.translate(cx, cy); g.lineJoin = 'round';
  const fillC = (c, st = '#0f172a') => { g.fillStyle = c; g.strokeStyle = st; g.lineWidth = 2.5; g.fill(); g.stroke(); };
  if (id === 'jelly') {
    g.beginPath(); g.arc(0, 0, s, 0, 7); fillC('rgba(244,114,182,.35)', '#be185d');
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2); g.beginPath(); g.ellipse(0, -s * 0.38, s * 0.16, s * 0.24, 0, 0, 7); fillC('#f472b6', '#9d174d'); g.restore(); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.strokeStyle = '#db2777'; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * s, Math.sin(a) * s); g.lineTo(Math.cos(a) * s * 1.18, Math.sin(a) * s * 1.18); g.stroke(); }
  } else if (id === 'anemone') {
    for (let i = 0; i < 18; i++) { g.save(); g.rotate(i / 18 * Math.PI * 2); g.beginPath(); g.ellipse(0, -s * 0.78, s * 0.08, s * 0.32, 0, 0, 7); fillC('#fb923c', '#c2410c'); g.restore(); }
    g.beginPath(); g.arc(0, 0, s * 0.5, 0, 7); fillC('#fdba74', '#c2410c'); g.beginPath(); g.ellipse(0, 0, s * 0.12, s * 0.12, 0, 0, 7); fillC('#7c2d12');
  } else if (id === 'urchin') {
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; g.strokeStyle = '#6d28d9'; g.lineWidth = 3; g.beginPath(); g.moveTo(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6); g.lineTo(Math.cos(a) * s * 1.1, Math.sin(a) * s * 1.1); g.stroke(); }
    g.beginPath(); g.arc(0, 0, s * 0.65, 0, 7); fillC('#8b5cf6', '#4c1d95');
    for (let i = 0; i < 5; i++) { g.save(); g.rotate(i / 5 * Math.PI * 2); g.beginPath(); g.ellipse(0, -s * 0.35, s * 0.07, s * 0.28, 0, 0, 7); fillC('#c4b5fd', '#4c1d95'); g.restore(); }
  } else if (id === 'lobster') {
    g.beginPath(); g.ellipse(0, -s * 0.2, s * 0.22, s * 0.45, 0, 0, 7); fillC('#ef4444', '#7f1d1d');
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(0, s * 0.3 + i * s * 0.14, s * 0.2 - i * 0.015 * s, s * 0.08, 0, 0, 7); fillC('#f87171', '#7f1d1d'); }
    g.beginPath(); g.moveTo(0, s * 0.95); g.lineTo(-s * 0.22, s * 1.15); g.lineTo(s * 0.22, s * 1.15); g.closePath(); fillC('#f87171', '#7f1d1d');
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * s * 0.15, -s * 0.55); g.lineTo(k * s * 0.45, -s * 0.85); g.stroke(); g.beginPath(); g.ellipse(k * s * 0.55, -s * 1.02, s * 0.14, s * 0.25, k * 0.4, 0, 7); fillC('#dc2626', '#7f1d1d');
      for (let j = 0; j < 4; j++) { g.strokeStyle = '#7f1d1d'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(k * s * 0.2, -s * 0.25 + j * s * 0.12); g.lineTo(k * s * 0.55, -s * 0.2 + j * s * 0.16); g.stroke(); }
      g.beginPath(); g.moveTo(k * s * 0.06, -s * 0.62); g.quadraticCurveTo(k * s * 0.3, -s * 1.2, k * s * 0.9, -s * 1.35); g.stroke(); }
  } else if (id === 'hopper') {
    g.beginPath(); g.ellipse(0, -s * 0.65, s * 0.16, s * 0.18, 0, 0, 7); fillC('#65a30d', '#365314');
    g.beginPath(); g.ellipse(0, -s * 0.3, s * 0.18, s * 0.2, 0, 0, 7); fillC('#84cc16', '#365314');
    g.beginPath(); g.ellipse(0, s * 0.35, s * 0.15, s * 0.5, 0, 0, 7); fillC('#a3e635', '#365314');
    for (const k of [-1, 1]) {
      g.strokeStyle = '#365314'; g.lineWidth = 3;
      [[-0.38, -0.5], [-0.25, -0.15]].forEach(([y0, y1]) => { g.beginPath(); g.moveTo(k * s * 0.15, s * y0); g.lineTo(k * s * 0.45, s * y1); g.stroke(); });
      g.beginPath(); g.moveTo(k * s * 0.15, -s * 0.18); g.lineTo(k * s * 0.55, s * 0.2); g.lineTo(k * s * 0.3, s * 0.85); g.stroke();
      g.beginPath(); g.moveTo(k * s * 0.07, -s * 0.8); g.quadraticCurveTo(k * s * 0.3, -s * 1.1, k * s * 0.4, -s * 1.3); g.stroke();
    }
  } else if (id === 'human') {
    g.beginPath(); g.arc(0, -s * 0.85, s * 0.2, 0, 7); fillC('#fcd34d', '#78350f');
    g.beginPath(); g.roundRect(-s * 0.28, -s * 0.62, s * 0.56, s * 0.8, s * 0.1); fillC('#38bdf8', '#075985');
    for (const k of [-1, 1]) { g.beginPath(); g.roundRect(k > 0 ? s * 0.3 : -s * 0.44, -s * 0.6, s * 0.14, s * 0.72, s * 0.06); fillC('#fcd34d', '#78350f'); g.beginPath(); g.roundRect(k > 0 ? s * 0.03 : -s * 0.25, s * 0.2, s * 0.22, s * 0.85, s * 0.07); fillC('#1e3a8a', '#0f172a'); }
  } else {
    g.beginPath(); const R = rng(3); const pts = 9;
    for (let i = 0; i <= pts; i++) { const a = i / pts * Math.PI * 2, r = s * (0.55 + R() * 0.55); i ? g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.1) : g.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); fillC('#fbbf24', '#92400e');
    g.beginPath(); g.ellipse(-s * 0.4, -s * 0.5, s * 0.25, s * 0.35, 0.4, 0, 7); fillC('#fcd34d', '#92400e');
    const R2 = rng(9); for (let i = 0; i < 22; i++) { g.fillStyle = '#92400e'; g.beginPath(); g.arc((R2() - 0.5) * s * 1.2, (R2() - 0.5) * s * 1.4, 3, 0, 7); g.fill(); }
  }
  g.restore();
}

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'explore', title: 'استكشف الكائنات', icon: 'jelly', activity: ['iv1-explore', 'iv1-find'],
    intro: 'أربعة مجسمات: الإسفنج، الهيدرا، الدودة الشريطية، دودة الإسكارس. اضغط على الأجزاء، واستخدم «مقطع» لرؤية الداخل. اكتشف جميع الأجزاء ثم خض التحدي.',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, {
        accent: ctx.lab.color, info: INFO, discoverKeys: KEYS, models: MODELS,
        onDiscover: (k, set) => { if (KEYS.every(x => set.has(x))) ctx.complete('iv1-explore', 1, { discovered: set.size }); },
      });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' } },
        icon('target', 26), h('div', { style: { flex: 1, minWidth: '220px' } }, h('b', {}, 'تحدي: أين الجزء؟'), h('p', { class: 'muted', style: { margin: 0 } }, 'تظهر وظيفة، فاضغط على الجزء المسؤول عنها في المجسم دون تسميات.')),
        h('button', { class: 'btn primary', onclick: () => ex.startChallenge([
          { prompt: 'اضغط على الفتحات التي يدخل منها الماء إلى الإسفنج', key: 'sp_pores', hint: 'نقاط بنية صغيرة تغطي الجسم', model: 'sponge', cut: false },
          { prompt: 'اضغط على الخلايا التي تصفّي الطعام من الماء داخل الإسفنج', key: 'sp_collar', hint: 'خلايا خضراء تبطن التجويف — استخدم المقطع', model: 'sponge', cut: true },
          { prompt: 'اضغط على الخلايا التي تخدّر بها الهيدرا فريستها', key: 'hy_sting', hint: 'نقاط حمراء صغيرة على اللوامس', model: 'hydra' },
          { prompt: 'اضغط على الجزء الذي تتكاثر به الهيدرا لاجنسياً', key: 'hy_bud', hint: 'هيدرا صغيرة تنمو على جانب الجسم', model: 'hydra' },
          { prompt: 'اضغط على الجزء الذي تثبت به الدودة الشريطية نفسها في أمعاء العائل', key: ['tw_suckers', 'tw_hooks'], hint: 'في الرأس الصغير', model: 'tapeworm' },
          { prompt: 'اضغط على القطعة التي تنفصل وتخرج مع غائط الإنسان', key: 'tw_ripe', hint: 'آخر القطع الكبيرة الممتلئة بالبويضات', model: 'tapeworm' },
          { prompt: 'اضغط على القناة الهضمية في الدودة الأسطوانية', key: 'rw_gut', hint: 'الأنبوب الداخلي البرتقالي', model: 'roundworm', cut: true },
        ], { onDone: s => ctx.complete('iv1-find', s) }) }, icon('play', 18), 'ابدأ التحدي')));
      return () => ex.dispose();
    },
  },
  speciesSection({
    icon: 'jelly',
    intro: 'باقي الأنواع المذكورة في الدرس بمجسمات مفصّلة: قنديل البحر وشقائق النعمان والمرجان (لاسعات)، والبلاناريا (دودة مفلطحة حرة المعيشة). اختر الكائن، ثم اضغط على أجزائه لتعرف اسم كل جزء ووظيفته.',
    models: ZOO, info: ZOO_INFO,
  }),
  {
    id: 'symmetry', title: 'مختبر التماثل', icon: 'focus', activity: 'iv1-symmetry',
    intro: 'التماثل: تنظيم أجزاء الجسم بحيث يمكن تقسيمه إلى أنصاف طولية أو شعاعية متشابهة. اختر نوع التماثل لكل كائن، ثم شاهد خطوط التماثل.',
    mount(el, ctx) {
      let i = 0, right = 0, answered = false, shown = null; const res = [];
      const box = h('div', { class: 'act glass' });
      const head = h('div', { class: 'act-head' }, h('h3', {}, 'ما نوع التماثل؟'), h('p', {}, 'انظر إلى الكائن من الأعلى، وفكّر: هل يمكن قسمته إلى نصفين متشابهين بخط واحد فقط؟ أم بعدة خطوط تمر بالمركز؟ أم لا يمكن؟'));
      const stageHost = h('div', { class: 'sim-stage' });
      const name = readout('الكائن'), prog = readout('التقدم');
      stageHost.append(h('div', { class: 'readouts row' }, name, prog));
      const opts = h('div', { class: 'mcq-opts' });
      const fb = h('div');
      box.append(head, h('div', { class: 'sim' }, stageHost), opts, fb); el.append(box);
      const T = { radial: 'تماثل شعاعي', bilateral: 'تماثل جانبي', none: 'عديم التماثل' };
      let rot = 0;
      const cv = canvas2d(stageHost, (g, W, H, dt) => {
        rot += dt * 0.5;
        const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#e0f2fe'); gr.addColorStop(1, '#bae6fd'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        const o = ORG[Math.min(i, ORG.length - 1)], s = Math.min(W, H) * 0.26, cx = W / 2, cy = H / 2 + 10;
        drawOrg(g, o.id, cx, cy, s);
        if (shown) {
          g.setLineDash([8, 6]); g.strokeStyle = '#dc2626'; g.lineWidth = 3;
          if (o.sym === 'bilateral') { g.beginPath(); g.moveTo(cx, cy - s * 1.45); g.lineTo(cx, cy + s * 1.3); g.stroke(); }
          else if (o.sym === 'radial') for (let k = 0; k < o.axes; k++) { const a = k * Math.PI / o.axes + rot * 0; g.beginPath(); g.moveTo(cx + Math.cos(a) * s * 1.3, cy + Math.sin(a) * s * 1.3); g.lineTo(cx - Math.cos(a) * s * 1.3, cy - Math.sin(a) * s * 1.3); g.stroke(); }
          else { g.strokeStyle = '#64748b'; g.beginPath(); g.moveTo(cx - s, cy - s); g.lineTo(cx + s, cy + s); g.stroke(); g.setLineDash([]); g.fillStyle = '#b91c1c'; g.font = '900 22px Cairo'; g.textAlign = 'center'; g.fillText('✗ النصفان غير متشابهين', cx, cy - s * 1.25); }
          g.setLineDash([]);
        }
      });
      function show() {
        const o = ORG[i]; answered = false; shown = null; fb.replaceChildren();
        name.set(o.name); prog.set(`${i + 1} من ${ORG.length}`);
        opts.replaceChildren(...Object.entries(T).map(([k, t]) => h('button', { class: 'mcq-opt', onclick: e => {
          if (answered) return; answered = true; shown = true;
          const ok = k === o.sym; if (ok) right++; res.push(ok);
          e.currentTarget.classList.add(ok ? 'right' : 'wrong');
          if (!ok) [...opts.children].find(b => b.textContent === T[o.sym])?.classList.add('right');
          chime(ok ? 'ok' : 'bad');
          const why = o.sym === 'radial' ? 'يمكن قسمته بعدة خطوط تمر بالمركز إلى أجزاء متشابهة.' : o.sym === 'bilateral' ? 'خط واحد فقط يقسمه إلى نصفين أيمن وأيسر متشابهين.' : 'لا يوجد خط يقسمه إلى نصفين متشابهين، مثل الإسفنجيات.';
          fb.replaceChildren(h('div', { class: 'mcq-ex ' + (ok ? 'ok' : 'bad') }, icon(ok ? 'check' : 'bulb', 18), h('span', {}, `${o.name}: ${T[o.sym]} — ${why}`)),
            h('button', { class: 'btn primary', onclick: () => { i++; if (i < ORG.length) show(); else finish(); } }, i < ORG.length - 1 ? 'الكائن التالي' : 'النتيجة', icon('next', 18)));
        } }, t)));
      }
      function finish() {
        const score = right / ORG.length; opts.replaceChildren(); fb.replaceChildren();
        box.append(h('div', { class: 'act-result ' + (score >= 0.6 ? 'ok' : 'try') }, icon(score >= 0.6 ? 'star' : 'bulb', 22), h('div', {}, h('b', {}, score >= 0.6 ? 'أحسنت!' : 'محاولة جيدة'), h('span', {}, ` أصبت ${right} من ${ORG.length}.`)),
          h('button', { class: 'btn sm ghost', onclick: () => { box.querySelector('.act-result')?.remove(); i = 0; right = 0; show(); } }, icon('reset', 16), 'أعد المحاولة')));
        if (score === 1) celebrate();
        ctx.complete('iv1-symmetry', score);
      }
      show();
      return () => cv.dispose();
    },
  },
  {
    id: 'life', title: 'التغذية والتكاثر', icon: 'drop', activity: 'iv1-life',
    intro: 'شاهد كيف يتغذى الإسفنج والهيدرا، وكيف يتكاثران بالتبرعم.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'كيف تتغذى الإسفنجيات واللاسعات وتتكاثر؟',
        mission: 'الإسفنج يقضي حياته ملتصقاً بالصخور، والهيدرا لا تطارد فريستها. كيف يحصل كل منهما على غذائه؟ وكيف يتكاثران لاجنسياً؟',
        predict: { q: 'الإسفنج لا يتحرك. كيف تتوقع أن يحصل على غذائه؟', o: ['يصنع غذاءه بنفسه مثل النبات', 'يصفّي الغذاء من الماء الذي يمر عبر ثقوبه', 'يصطاد الأسماك بأشواكه'], a: 1 },
        instructions: 'شاهد المشاهد الثلاثة: تغذية الإسفنج، ثم تغذية الهيدرا، ثم التبرعم. اضغط «شغّل» في كل مشهد حتى نهايته.',
        explain: { q: 'ما وظيفة الخلايا اللاسعة في الهيدرا؟', o: ['التنفس', 'تخدير حركة الفريسة', 'التبرعم', 'تصفية الماء'], a: 1, ex: 'سميت اللاسعات بهذا الاسم لاحتوائها على خلايا لاسعة تستخدمها لتخدير حركة فريستها.' },
        conclude: { q: 'ما وجه الشبه بين الإسفنج والهيدرا في التكاثر اللاجنسي؟', o: ['كلاهما يتكاثر بالتبرعم', 'كلاهما يتكاثر بالأبواغ', 'كلاهما لا يتكاثر لاجنسياً', 'كلاهما يتكاثر بالانشطار'], a: 0, ex: 'يتكاثر الإسفنج والهيدرا لاجنسياً بالتبرعم: ينمو برعم على جانب الحيوان ثم ينفصل ليكوّن فرداً جديداً.' },
        mountSim(simEl, api) {
          let mode = 'sponge', k = 0, playing = false; const done = {};
          const rS = readout('المشهد'), rN = readout('ما يحدث', '—');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rS, rN));
          const sM = seg([['sponge', 'تغذية الإسفنج'], ['hydra', 'تغذية الهيدرا'], ['bud', 'التبرعم']], mode, v => { mode = v; k = 0; playing = false; });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 auto' } }, h('label', {}, 'المشهد'), sM), h('button', { class: 'btn primary', onclick: () => { k = 0; playing = true; } }, icon('play', 18), 'شغّل')));
          const R = rng(5); const parts = Array.from({ length: 50 }, () => ({ a: R() * Math.PI * 2, y: R(), d: R(), food: R() < 0.4 }));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            if (playing) { k = Math.min(1, k + dt / 6); if (k >= 1) { playing = false; done[mode] = true; toast('انتهى المشهد.', 'ok', 1500);
              if (!api.locked && done.sponge && done.hydra && done.bud) api.observed('الإسفنج: يدخل الماء من الثقوب الكثيرة ويمر بالتجويف المركزي، فتلتقط الخلايا المطوقة المخلوقات المجهرية (تصفية)، ثم يخرج الماء من الفتحة العلوية. الهيدرا: تلامس الفريسة اللوامس فتطلق الخلايا اللاسعة ما يخدّرها، ثم تدفعها اللوامس إلى الفم. التبرعم: نما برعم صغير على جانب الحيوان، ثم كبر وانفصل وأصبح فرداً جديداً.'); } }
            const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e7490'); gr.addColorStop(1, '#164e63'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
            g.fillStyle = '#334155'; g.fillRect(0, H - 26, W, 26);
            const cx = W / 2, by = H - 26, t = k;
            rS.set({ sponge: 'تغذية الإسفنج', hydra: 'تغذية الهيدرا', bud: 'التكاثر بالتبرعم' }[mode]);
            if (mode === 'sponge') {
              const hh = H * 0.62, w0 = W * 0.13;
              g.fillStyle = '#f59e0b'; g.strokeStyle = '#92400e'; g.lineWidth = 3;
              g.beginPath(); g.moveTo(cx - w0, by); g.bezierCurveTo(cx - w0 * 1.6, by - hh * 0.5, cx - w0 * 0.9, by - hh, cx - w0 * 0.6, by - hh); g.lineTo(cx + w0 * 0.6, by - hh); g.bezierCurveTo(cx + w0 * 0.9, by - hh, cx + w0 * 1.6, by - hh * 0.5, cx + w0, by); g.closePath(); g.fill(); g.stroke();
              g.fillStyle = '#fde68a'; g.beginPath(); g.moveTo(cx - w0 * 0.55, by - 12); g.bezierCurveTo(cx - w0 * 1.1, by - hh * 0.5, cx - w0 * 0.5, by - hh, cx - w0 * 0.35, by - hh); g.lineTo(cx + w0 * 0.35, by - hh); g.bezierCurveTo(cx + w0 * 0.5, by - hh, cx + w0 * 1.1, by - hh * 0.5, cx + w0 * 0.55, by - 12); g.closePath(); g.fill();
              for (let y = by - 30; y > by - hh + 20; y -= 26) for (const sgn of [-1, 1]) { g.fillStyle = '#16a34a'; g.beginPath(); g.arc(cx + sgn * w0 * 0.62, y, 5, 0, 7); g.fill(); g.fillStyle = '#78350f'; g.beginPath(); g.arc(cx + sgn * w0 * 1.05, y, 4, 0, 7); g.fill(); }
              let caught = 0;
              parts.forEach((p, i) => {
                const ph = (t * 3 + p.d) % 1, side = i % 2 ? 1 : -1, y0 = by - 30 - p.y * (hh - 60);
                let x, y;
                if (ph < 0.4) { x = cx + side * lerp(W * 0.45, w0 * 1.05, ph / 0.4); y = y0; }
                else if (ph < 0.7) { x = cx + side * lerp(w0 * 1.05, 0, (ph - 0.4) / 0.3); y = lerp(y0, by - hh * 0.8, (ph - 0.4) / 0.3); }
                else { x = cx + side * 8 * Math.sin(ph * 20); y = lerp(by - hh * 0.8, by - hh - 70, (ph - 0.7) / 0.3); }
                if (p.food && ph > 0.55 && playing) { caught++; return; }
                g.fillStyle = p.food ? '#a3e635' : 'rgba(186,230,253,.8)'; g.beginPath(); g.arc(x, y, p.food ? 4 : 2.5, 0, 7); g.fill();
              });
              rN.set(t < 0.01 ? 'اضغط شغّل' : 'الماء يدخل من الثقوب ← تصفية الغذاء ← يخرج من الفتحة العلوية');
              txt2(g, 'الأخضر: مخلوقات مجهرية (غذاء)', W - 10, 22, 'right');
            } else if (mode === 'hydra') {
              const hx = cx, top = by - H * 0.5;
              g.strokeStyle = '#4d7c0f'; g.fillStyle = '#84cc16'; g.lineWidth = 3;
              g.beginPath(); g.moveTo(hx - 16, by); g.lineTo(hx - 20, top); g.lineTo(hx + 20, top); g.lineTo(hx + 16, by); g.closePath(); g.fill(); g.stroke();
              const prey = { x: lerp(W * 0.9, hx + 60, Math.min(1, t / 0.35)), y: top - 40 + Math.sin(t * 30) * (t < 0.35 ? 6 : 0) };
              const grab = Math.max(0, Math.min(1, (t - 0.35) / 0.4));
              if (t > 0.75) { prey.x = lerp(hx + 20, hx, (t - 0.75) / 0.25); prey.y = lerp(top - 30, top + 20, (t - 0.75) / 0.25); }
              else if (t > 0.35) { prey.x = lerp(hx + 60, hx + 20, grab); prey.y = lerp(top - 40, top - 30, grab); }
              for (let i = 0; i < 6; i++) {
                const a = -Math.PI / 2 + (i - 2.5) * 0.45; let ex = hx + Math.cos(a) * 90, ey = top + Math.sin(a) * 90;
                if (i >= 3 && t > 0.35) { ex = lerp(ex, prey.x, grab * 0.8); ey = lerp(ey, prey.y, grab * 0.8); }
                g.strokeStyle = '#a3e635'; g.lineWidth = 6; g.beginPath(); g.moveTo(hx + (i - 2.5) * 6, top); g.quadraticCurveTo((hx + ex) / 2 + 10, (top + ey) / 2 - 20, ex, ey); g.stroke();
                for (let j = 1; j < 5; j++) { const tt = j / 5; g.fillStyle = '#f43f5e'; g.beginPath(); g.arc(lerp(hx, ex, tt), lerp(top, ey, tt) - 8 * Math.sin(tt * 3), 2.5, 0, 7); g.fill(); }
              }
              if (t > 0.35 && t < 0.6) { for (let j = 0; j < 6; j++) { g.strokeStyle = '#fde047'; g.lineWidth = 2; g.beginPath(); const a = j; g.moveTo(prey.x, prey.y); g.lineTo(prey.x + Math.cos(a) * 18, prey.y + Math.sin(a) * 18); g.stroke(); } }
              if (t < 0.98) { g.fillStyle = '#fb923c'; g.beginPath(); g.ellipse(prey.x, prey.y, 10, 5, 0, 0, 7); g.fill(); }
              rN.set(t < 0.01 ? 'اضغط شغّل' : t < 0.35 ? 'فريسة صغيرة تقترب من اللوامس' : t < 0.6 ? 'الخلايا اللاسعة تخدّر الفريسة' : t < 0.98 ? 'اللوامس تدفع الفريسة إلى الفم' : 'الغذاء في التجويف الهضمي');
            } else {
              const hx = cx - 40, top = by - H * 0.5;
              g.strokeStyle = '#4d7c0f'; g.fillStyle = '#84cc16'; g.lineWidth = 3;
              g.beginPath(); g.moveTo(hx - 16, by); g.lineTo(hx - 20, top); g.lineTo(hx + 20, top); g.lineTo(hx + 16, by); g.closePath(); g.fill(); g.stroke();
              for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45; g.strokeStyle = '#a3e635'; g.lineWidth = 5; g.beginPath(); g.moveTo(hx + (i - 2.5) * 6, top); g.lineTo(hx + Math.cos(a) * 70, top + Math.sin(a) * 70); g.stroke(); }
              const grow = Math.min(1, t / 0.6), sep = Math.max(0, (t - 0.6) / 0.4);
              const bx = hx + 20 + grow * 30 + sep * 120, byy = by - H * 0.22 + sep * (H * 0.22 - 10);
              const L = 16 + grow * 70, ang = -0.9 * (1 - sep) - Math.PI / 2 * sep;
              g.save(); g.translate(bx, byy); g.rotate(ang + Math.PI / 2);
              g.fillStyle = '#a3e635'; g.strokeStyle = '#4d7c0f'; g.beginPath(); g.roundRect(-L, -8 - grow * 4, L, 16 + grow * 8, 8); g.fill(); g.stroke();
              if (grow > 0.4) for (let i = 0; i < 4; i++) { g.strokeStyle = '#a3e635'; g.lineWidth = 3; g.beginPath(); g.moveTo(-L, 0); g.lineTo(-L - 18 * grow, (i - 1.5) * 9); g.stroke(); }
              g.restore();
              rN.set(t < 0.01 ? 'اضغط شغّل' : t < 0.6 ? 'ينمو برعم على جانب الحيوان الأصلي' : t < 0.99 ? 'البرعم ينفصل' : 'فرد جديد مستقل');
            }
          });
          function txt2(g, s, x, y, al) { g.fillStyle = '#e0f2fe'; g.font = '700 12px Cairo'; g.textAlign = al; g.direction = 'rtl'; g.fillText(s, x, y); }
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('iv1-life', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'tapeworm', title: 'دورة حياة الدودة الشريطية', icon: 'list', activity: 'iv1-tapeworm',
    mount(el, ctx) {
      order(el, {
        title: 'رتّب دورة حياة الدودة الشريطية',
        instr: 'رتّب المراحل من الأولى (أعلى) إلى الأخيرة (أسفل). تذكّر: العائل المتوسط هو الأبقار، والعائل الأساسي هو الإنسان.',
        steps: [
          'تنمو الدودة بتكوين قطع جديدة خلف الرأس، تحتوي كل منها على أعضاء تناسلية ذكرية وأنثوية.',
          'تطلق الأعضاء التناسلية حيوانات منوية وبويضات داخل القطعة فيحدث التخصيب.',
          'عند امتلاء القطعة بالبويضات المخصبة تنفصل وتخرج مع غائط الإنسان فتصل إلى الأعشاب.',
          'تأكل الأبقار الأعشاب فتصاب بالدودة الشريطية.',
          'بعد فقس البويضة تحفر اليرقة في اللحم (عضلات البقر).',
          'تصل الدودة إلى الإنسان عند أكله لحماً غير مطبوخ جيداً قد يحتوي على اليرقات.',
        ],
        onDone: s => ctx.complete('iv1-tapeworm', s),
      });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem' } }, h('b', {}, 'نصيحة صحية: '), 'طهي اللحوم جيداً يقطع دورة حياة الدودة الشريطية ويمنع وصولها إلى الإنسان.'));
    },
  },
  {
    id: 'compare', title: 'صنّف حسب الشعبة', icon: 'layers', activity: 'iv1-compare',
    mount(el, ctx) {
      classify(el, {
        title: 'إلى أي شعبة تنتمي هذه الصفة أو هذا المثال؟',
        cats: [{ id: 'sp', name: 'الإسفنجيات', color: '#f59e0b' }, { id: 'cn', name: 'اللاسعات', color: '#ec4899' }, { id: 'fw', name: 'الديدان المفلطحة', color: '#84cc16' }, { id: 'rw', name: 'الديدان الأسطوانية', color: '#0ea5e9' }],
        items: [
          { id: 1, text: 'سميت بالمساميات لكثرة الفتحات في أجسامها', cat: 'sp' },
          { id: 2, text: 'تتغذى بتصفية الطعام من الماء', cat: 'sp' },
          { id: 3, text: 'عديمة التماثل', cat: 'sp' },
          { id: 4, text: 'تحتوي على خلايا لاسعة تخدّر الفريسة', cat: 'cn' },
          { id: 5, text: 'المرجان وقنديل البحر', cat: 'cn' },
          { id: 6, text: 'جسم أجوف من طبقتين وشبكة عصبية', cat: 'cn' },
          { id: 7, text: 'جسم مفلطح من ثلاث طبقات من الأنسجة', cat: 'fw' },
          { id: 8, text: 'البلاناريا والدودة الشريطية', cat: 'fw' },
          { id: 9, text: 'بعضها لها ممصات أو خطاطيف للتعلق بالعائل', cat: 'fw' },
          { id: 10, text: 'أنبوب داخل أنبوب بينهما تجويف مملوء بسائل', cat: 'rw' },
          { id: 11, text: 'قناة هضمية بفتحتين: الفم والشرج', cat: 'rw' },
          { id: 12, text: 'الإسكارس والدودة القلبية في الكلاب', cat: 'rw' },
        ],
        onDone: s => ctx.complete('iv1-compare', s),
      });
    },
  },
];

const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
