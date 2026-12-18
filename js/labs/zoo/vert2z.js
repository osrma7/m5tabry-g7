// =====================================================================
// معرض الأنواع — الطيور والثدييات (8-2): منقار البط، الكنغر، الجمل، الدولفين، المها العربي، النسر، النعامة
// المعلومات من المذكرة (صفحتا 26–27)
// =====================================================================
import { THREE, V, C, mat, canvasTex, rng, lathe, loft, loftSplit, limb, wobble, eyeHD, spotsTex, skinTex, furTex, skinMat, seabed, shadowAll, ss, dorsalTex, toes, web } from './kit.js';
import { cutZ } from '../../core/fauna.js';

const GY = -1.58;
const MAM = { text: 'الثدييات', kind: 'info' }, MONO = { text: 'ثدييات أولية', kind: 'info' }, MARS = { text: 'ثدييات كيسية', kind: 'info' }, PLAC = { text: 'ثدييات مشيمية', kind: 'info' }, BIRD = { text: 'الطيور', kind: 'info' };
export const INFO = {
  // منقار البط
  pt_fur: { name: 'الفرو', func: 'يغطي جسم الثدييات شعر يحميها من الحرارة والبرودة والرياح والماء.', desc: 'منقار البط من الثدييات الأولية: حيوانان فقط (منقار البط وآكل النمل الشوكي) يعيشان في أستراليا وغينيا الجديدة.', tags: [MAM, MONO] },
  pt_bill: { name: 'المنقار العريض', func: 'منقار عريض يشبه منقار البط يبحث به عن غذائه في قاع الماء.', tags: [MONO] },
  pt_feet: { name: 'الأقدام ذات الأغشية', func: 'بين أصابعها أغشية تساعده على السباحة.', tags: [MONO] },
  pt_tail: { name: 'الذيل العريض', func: 'ذيل عريض مفلطح يساعده في السباحة.', tags: [MONO] },
  pt_eggs: { name: 'البيض', func: 'الثدييات الأولية تتكاثر بالبيض المغطى بالقشور، وتحضنه الأنثى نحو 10 أيام حتى يفقس. وليس للأنثى حلمات؛ بل غدد لبنية يسيل منها الحليب على بطنها فيلعقه الصغار.', tags: [MONO, { text: 'تبيض', kind: 'warn' }] },
  // الكنغر
  kg_fur: { name: 'الشعر', func: 'يغطي الجسم شعر يحميه من الحرارة والبرودة.', desc: 'الكنغر من الثدييات الكيسية (مثل الكوالا ووحش تسمانيا في أستراليا، والأبوسوم في أمريكا).', tags: [MAM, MARS] },
  kg_pouch: { name: 'الكيس', func: 'كيس أسفل بطن الأم يزحف إليه الصغير بعد ولادته غير كامل النمو، فيلتقط ثدي أمه ويتغذى على الحليب حتى يكتمل نموه.', tags: [MARS, { text: 'الكيس', kind: 'ok' }] },
  kg_joey: { name: 'الصغير', func: 'تلد الكيسيات صغاراً غير كاملة النمو والأجنة دون شعر، فيكمل نموه داخل الكيس.', tags: [MARS] },
  kg_hind: { name: 'الأرجل الخلفية', func: 'أرجل خلفية قوية طويلة يقفز بها؛ فأجهزة الثدييات تدعم حياة نشطة (تركض، تسبح، تتسلق، تقفز).', tags: [MAM] },
  kg_tail: { name: 'الذيل', func: 'ذيل قوي سميك يحفظ توازنه أثناء القفز والجلوس.', tags: [MAM] },
  // الجمل
  cm_fur: { name: 'الشعر', func: 'يغطي جسم الجمل شعر يحميه من الحرارة والبرودة والرياح.', desc: 'الجمل من الثدييات المشيمية، ومعظم الثدييات تنتمي إليها (مثل الفيل والماعز والخيل والحمار والأرنب والفأر).', tags: [MAM, PLAC] },
  cm_hump: { name: 'السنام', func: 'يخزن فيه الجمل الدهون مخزوناً للطاقة.', tags: [MAM] },
  cm_womb: { name: 'الرحم والجنين', func: 'في الثدييات المشيمية يكتمل نمو الجنين داخل رحم الأم، فتلد صغاراً كاملة النمو. استخدم «مقطع».', tags: [PLAC, { text: 'مشيمية', kind: 'ok' }] },
  cm_placenta: { name: 'المشيمة والحبل السري', func: 'يتصل الجنين بجدار الرحم بواسطة الحبل السري المرتبط بالمشيمة، ومنها يحصل على الغذاء والأكسجين.', tags: [PLAC] },
  cm_lungs: { name: 'الرئتان', func: 'للثدييات رئات متطورة مكونة من الحويصلات الهوائية.', tags: [MAM] },
  cm_legs: { name: 'الأرجل الطويلة', func: 'أرجل طويلة بأخفاف عريضة تسهل المشي على الرمال.', tags: [MAM] },
  // الدولفين
  dl_skin: { name: 'الجلد الأملس', func: 'لا يمتلك الدولفين الكثير من الشعر على جسمه (شعر خفيف).', tags: [MAM] },
  dl_fat: { name: 'طبقة الدهن', func: 'طبقة من الدهن تحت الجلد تعمل كطبقة عازلة تحميه من البرد؛ ولذلك لا يحتاج إلى شعر كثيف. استخدم «مقطع».', tags: [MAM, { text: 'عازل حراري', kind: 'ok' }] },
  dl_blow: { name: 'فتحة التنفس', func: 'يصعد الدولفين إلى سطح الماء ليتنفس الهواء منها، لأن الثدييات تتنفس برئات متطورة لا بخياشيم.', tags: [MAM] },
  dl_lungs: { name: 'الرئتان', func: 'رئات متطورة مكونة من الحويصلات الهوائية.', tags: [MAM] },
  dl_fins: { name: 'الزعانف', func: 'الزعنفتان الأماميتان للتوجيه، والزعنفة الظهرية لحفظ التوازن.', tags: [MAM] },
  dl_tail: { name: 'الذيل الأفقي', func: 'يحركه إلى أعلى وأسفل ليدفع جسمه في الماء.', tags: [MAM] },
  // المها
  ox_fur: { name: 'الشعر الأبيض', func: 'شعر أبيض يعكس أشعة الشمس ويحميه من حرارة الصحراء وبرودة الليل.', desc: 'المها العربي ثديي مشيمي مهدد بسبب الصيد الجائر والزحف العمراني وفقدان الموطن، ويعيش في أماكن محدودة من الجزيرة العربية.', tags: [MAM, PLAC, { text: 'مهدد', kind: 'warn' }] },
  ox_horns: { name: 'القرنان', func: 'قرنان طويلان مستقيمان يدافع بهما عن نفسه.', tags: [MAM] },
  ox_legs: { name: 'الأرجل والحوافر', func: 'أرجل قوية بحوافر للمشي والجري في الصحراء.', tags: [MAM] },
  ox_teeth: { name: 'الأسنان', func: 'للثدييات أنواع مختلفة من الأسنان؛ والمها من آكلات النباتات.', tags: [MAM] },
  // النسر
  eg_wings: { name: 'الأجنحة الكبيرة', func: 'يستطيع النسر التحليق عالياً لفترة طويلة لأن أجنحته الكبيرة تزوده بقوة رفع كافية، فيطير معظم الوقت دون أن يحركها.', tags: [BIRD] },
  eg_beak: { name: 'المنقار المعقوف', func: 'منقار قوي معقوف يمزق به اللحم؛ فالطيور تتغذى على اللحوم والأسماك والحشرات لتعطيها طاقة كبيرة للطيران.', tags: [BIRD] },
  eg_talons: { name: 'المخالب', func: 'رجلان بمخالب حادة يمسك بهما الفريسة.', tags: [BIRD] },
  eg_tail: { name: 'الذيل', func: 'يوجّه الطائر خلال طيرانه، والريش الطويل عليه يحفظ توازنه.', tags: [BIRD] },
  // النعامة
  os_legs: { name: 'الأرجل القوية', func: 'تستطيع النعامة الركض السريع بسبب أرجلها القوية.', tags: [BIRD, { text: 'عدّاءة', kind: 'ok' }] },
  os_neck: { name: 'العنق الطويل', func: 'عنق طويل يرفع الرأس عالياً لترى المفترسات من بعيد.', tags: [BIRD] },
  os_feathers: { name: 'الريش', func: 'أجسام الطيور مغطاة بالريش؛ وللطيور أشكال وألوان مختلفة من الريش تساعدنا على التمييز بينها.', tags: [BIRD] },
  os_wings: { name: 'الجناحان الصغيران', func: 'للطيور جناحان؛ وجناحا النعامة صغيران فلا تطير، لكنها تستخدمهما في التوازن أثناء الركض.', tags: [BIRD] },
};

const glossy = (c, o = {}) => mat(c, Object.assign({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15 }, o));
const furM = (base, dark, light, o = {}) => skinMat('#ffffff', furTex(base, dark, light, { len: o.len || 8, dir: o.dir ?? 1.57 }), { roughness: 0.95, clearcoat: 0, sheen: 0.35, sheenColor: o.sheen || light, bumpScale: o.bump ?? 3, side: o.side });
const eyes2 = (pts, r, o = {}) => { const g = new THREE.Group(); pts.forEach(([p, yaw]) => { const e = eyeHD(r, o); e.position.copy(p); e.rotation.y = yaw; g.add(e); }); return g; };

/** رأس عام (يشير نحو x السالبة) مع أذنين وعينين */
function mammalHead(o) {
  const g = new THREE.Group();
  const head = new THREE.Mesh(loft(o.prof, { segs: 48, back: () => o.back ?? 0.85, belly: () => o.belly ?? 0.75, width: () => o.width ?? 0.9 }), o.mat);
  g.add(head);
  if (o.ear) for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), o.mat); ear.scale.set(...o.ear.scale); ear.position.set(o.ear.x, o.ear.y, s * o.ear.z); ear.rotation.set(s * (o.ear.rx ?? 0.4), 0, o.ear.rz ?? 0.3); g.add(ear); }
  const ey = new THREE.Group();
  for (const s of [-1, 1]) { const e = eyeHD(o.eyeR || 0.05, { iris: o.iris || '#2b1a0e', pupil: o.pupil || 'round', lid: o.lid }); e.position.set(o.eye[0], o.eye[1], s * o.eye[2]); e.rotation.y = s > 0 ? -(o.eyeYaw ?? 1.1) : Math.PI + (o.eyeYaw ?? 1.1); ey.add(e); }
  g.add(ey);
  if (o.nose) { const n = new THREE.Mesh(new THREE.SphereGeometry(o.nose.r, 16, 12), glossy('#1c1917')); n.position.set(...o.nose.p); n.scale.set(0.6, 0.8, 1.6); g.add(n); }
  return { g, head, eyes: ey };
}
/** رجل رباعية: نقاط مفصلية من أعلى الجسم إلى الأرض + خف/حافر */
function quadLeg(pts, r, m, foot) {
  const g = new THREE.Group(); g.add(limb(pts.map(p => V(...p)), r, m, { taper: 0.55, seg: 30, radial: 14 }));
  if (foot) { const f = new THREE.Mesh(foot.geo, foot.mat); const e = pts[pts.length - 1]; f.position.set(e[0] + (foot.dx || 0), GY + (foot.h || 0.05), e[2]); f.scale.set(...(foot.scale || [1, 1, 1])); g.add(f); }
  return g;
}

// ============================================================ منقار البط
function platypus() {
  const g = new THREE.Group(), Y = GY + 0.3;
  const fur = furM('#3a2412', '#1f1309', '#5e4027', { len: 6, dir: 0 });
  const prof = [[0, -0.95], [0.26, -0.8], [0.33, -0.4], [0.36, 0.05], [0.33, 0.45], [0.25, 0.78], [0.17, 0.95], [0, 1.02]];
  const body = new THREE.Mesh(loft(prof, { segs: 56, back: () => 0.7, belly: () => 0.55, width: () => 1.35 }), fur); body.position.y = Y;
  // المنقار المفلطح
  const bill = new THREE.Mesh(loft([[0.08, 0.95], [0.2, 1.08], [0.24, 1.35], [0.22, 1.55], [0.12, 1.66], [0, 1.68]], { segs: 40, back: () => 0.22, belly: () => 0.2, width: () => 1.25, closeEnds: true }), skinMat('#3f4652', skinTex('#4b5563', { n: 2000, size: 2 }), { roughness: 0.6, clearcoat: 0.3 }));
  bill.position.y = Y + 0.02;
  const ey = eyes2([[V(-0.84, Y + 0.15, 0.24), -1.0], [V(-0.84, Y + 0.15, -0.24), Math.PI + 1.0]], 0.035, { iris: '#111' });
  // الأقدام ذات الأغشية
  const feet = new THREE.Group(), toeM = skinMat('#57534e', null, { roughness: 0.5 }), webM = mat('#78716c', { side: THREE.DoubleSide, roughness: 0.6 });
  for (const [x, back] of [[-0.5, false], [0.45, true]]) for (const s of [-1, 1]) {
    const a = V(x, Y - 0.05, s * 0.35), f = V(x + (back ? 0.1 : -0.1), GY + 0.05, s * 0.62);
    feet.add(limb([a, V(x, Y - 0.1, s * 0.52), f], 0.1, fur, { taper: 0.3, seg: 12, radial: 10 }));
    const tips = []; feet.add(toes(f, back ? (s > 0 ? 0.3 : -0.3) : (s > 0 ? 2.6 : -2.6), 5, 0.2, 0.018, toeM, { spread: 0.32, tips, ground: GY + 0.03 })); feet.add(web(f, tips, webM));
  }
  // الذيل العريض المفلطح
  const tail = new THREE.Mesh(loft([[0, -1.65], [0.22, -1.55], [0.3, -1.25], [0.27, -0.95], [0.2, -0.8]], { segs: 40, back: () => 0.3, belly: () => 0.2, width: () => 1.25 }), fur); tail.position.y = Y - 0.02;
  // البيض
  const eggs = new THREE.Group(), eM = mat('#f5f0e1', { roughness: 0.8 });
  for (const [x, z] of [[0.15, 1.05], [0.38, 1.12]]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), eM); e.scale.set(1, 1.15, 1); e.position.set(x, GY + 0.1, z); eggs.add(e); }
  const nest = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 10, 30), mat('#8b6b3f', { roughness: 1 })); nest.rotation.x = Math.PI / 2; nest.position.set(0.27, GY + 0.05, 1.08);
  g.add(body, bill, ey, feet, tail, eggs, nest); shadowAll(g); g.rotation.y = -0.4;
  return {
    parts: [
      { key: 'pt_fur', obj: body, anchor: V(0, 0.28, 0) },
      { key: 'pt_bill', obj: bill, anchor: V(-1.4, 0.08, 0) },
      { key: 'pt_feet', obj: feet, anchor: V(-0.7, GY + 0.15, 0.7) },
      { key: 'pt_tail', obj: tail, anchor: V(1.25, 0.1, 0) },
      { key: 'pt_eggs', obj: eggs, anchor: V(0.27, GY + 0.3, 1.08) },
    ],
    extra: [g, seabed(3.0, '#a3875c', { spot: ['#7a6440', '#c4a87a'] })],
    camera: [0.4, 2.0, 4.0], target: [0, -1.2, 0.2],
  };
}

// ============================================================ الكنغر
function kangaroo() {
  const g = new THREE.Group();
  const fur = furM('#94562b', '#5a3215', '#b8794a', { len: 7 });
  const belly = furM('#d4ad84', '#a8805a', '#e6c8a4', { len: 5 });
  // الجذع مائل للأعلى
  const torso = new THREE.Group(); torso.position.set(0.1, GY + 1.45, 0); torso.rotation.z = -1.15;
  const body = new THREE.Mesh(loft([[0, -0.95], [0.42, -0.8], [0.5, -0.35], [0.44, 0.2], [0.33, 0.62], [0.22, 0.88], [0, 0.98]], { segs: 56, width: () => 0.95 }), fur); torso.add(body);
  // الرأس
  const H = mammalHead({ prof: [[0, -0.15], [0.17, -0.05], [0.18, 0.15], [0.12, 0.38], [0.07, 0.5], [0, 0.53]], mat: fur, ear: { x: -0.02, y: 0.2, z: 0.09, scale: [0.06, 0.2, 0.035], rx: 0.25, rz: 0.15 }, eye: [-0.15, 0.07, 0.11], eyeR: 0.035, nose: { r: 0.03, p: [-0.5, 0.02, 0] } });
  H.g.position.set(-0.42, GY + 2.42, 0); H.g.rotation.z = -0.2;
  // الذراعان الصغيرتان
  const arms = new THREE.Group();
  for (const s of [-1, 1]) arms.add(limb([V(-0.35, GY + 1.95, s * 0.2), V(-0.62, GY + 1.68, s * 0.22), V(-0.6, GY + 1.45, s * 0.18)], 0.06, fur, { taper: 0.4, seg: 16 }));
  // الأرجل الخلفية القوية
  const hind = new THREE.Group();
  for (const s of [-1, 1]) {
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.38, 32, 20), fur); thigh.scale.set(1.25, 1, 0.65); thigh.position.set(0.35, GY + 0.85, s * 0.32); thigh.rotation.z = 0.5; hind.add(thigh);
    hind.add(limb([V(0.4, GY + 0.75, s * 0.33), V(0.7, GY + 0.35, s * 0.34), V(0.55, GY + 0.08, s * 0.3)], 0.11, fur, { taper: 0.4, seg: 16 }));
    hind.add(limb([V(0.6, GY + 0.07, s * 0.3), V(0.1, GY + 0.05, s * 0.3), V(-0.45, GY + 0.05, s * 0.3)], 0.075, fur, { taper: 0.5, seg: 16 }));
  }
  // الذيل
  const tail = limb([V(0.75, GY + 0.8, 0), V(1.3, GY + 0.35, 0), V(1.9, GY + 0.1, 0), V(2.5, GY + 0.06, 0)], 0.16, fur, { taper: 0.85, seg: 40 });
  // الكيس والصغير
  const pouch = new THREE.Group();
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 20, 0, Math.PI * 2, Math.PI * 0.25, Math.PI * 0.75), belly); bag.scale.set(0.8, 1, 1.05); bag.position.set(-0.32, GY + 1.08, 0); bag.rotation.z = 0.35;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 10, 30), belly); rim.position.set(-0.36, GY + 1.3, 0); rim.rotation.x = Math.PI / 2; rim.rotation.y = 0.4;
  pouch.add(bag, rim);
  const J = mammalHead({ prof: [[0, -0.07], [0.08, -0.02], [0.09, 0.08], [0.06, 0.19], [0, 0.24]], mat: furM('#c89566', '#8a5a33', '#e3b98e', { len: 4 }), ear: { x: 0, y: 0.09, z: 0.045, scale: [0.03, 0.08, 0.02] }, eye: [-0.07, 0.035, 0.055], eyeR: 0.02, nose: { r: 0.015, p: [-0.23, 0.01, 0] } });
  J.g.position.set(-0.4, GY + 1.37, 0.02); J.g.rotation.z = -0.35;
  g.add(torso, H.g, arms, hind, tail, pouch, J.g); shadowAll(g); g.rotation.y = 0.75;
  return {
    parts: [
      { key: 'kg_fur', obj: torso, anchor: V(0, 0.4, 0.3) },
      { key: 'kg_pouch', obj: pouch, anchor: V(-0.55, GY + 1.0, 0.2) },
      { key: 'kg_joey', obj: J.g, anchor: V(0, 0.16, 0) },
      { key: 'kg_hind', obj: hind, anchor: V(0.4, GY + 0.5, 0.45) },
      { key: 'kg_tail', obj: tail, anchor: V(1.9, GY + 0.3, 0) },
    ],
    extra: [g, seabed(3.0, '#d4a373', { spot: ['#b07f4f', '#e8c49a'] })],
    camera: [0.8, 1.3, 7.0], target: [0, -0.3, 0],
    frame(dt, t) { J.g.position.y = GY + 1.37 + Math.max(0, Math.sin(t * 0.9)) * 0.06; H.g.rotation.y = Math.sin(t * 0.6) * 0.25; },
  };
}

// ============================================================ الجمل
function camel() {
  const g = new THREE.Group(), Y = GY + 2.0;
  const fur = furM('#a87747', '#6e4b27', '#c79663', { len: 7, dir: 0 }), furIn = furM('#a87747', '#6e4b27', '#c79663', { len: 7, dir: 0, side: THREE.DoubleSide });
  const body = new THREE.Mesh(loft([[0, -1.25], [0.42, -1.1], [0.56, -0.6], [0.6, 0], [0.6, 0.6], [0.5, 1.05], [0, 1.3]], { segs: 64, back: () => 0.92, belly: () => 0.85, width: () => 0.85 }), furIn); body.position.y = Y;
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.55, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), furIn); hump.scale.set(1.15, 1.15, 0.8); hump.position.set(0.05, Y + 0.38, 0);
  const neck = limb([V(-0.95, Y + 0.2, 0), V(-1.45, Y - 0.05, 0), V(-1.85, Y + 0.35, 0), V(-1.95, Y + 0.85, 0)], 0.24, fur, { taper: 0.4, seg: 40, radial: 18 });
  const H = mammalHead({ prof: [[0, -0.12], [0.2, -0.02], [0.2, 0.25], [0.14, 0.5], [0.12, 0.62], [0, 0.66]], mat: fur, back: 0.9, ear: { x: 0.02, y: 0.17, z: 0.12, scale: [0.04, 0.08, 0.03] }, eye: [-0.12, 0.1, 0.15], eyeR: 0.045, lid: '#6b4f2f', nose: { r: 0.025, p: [-0.6, 0.06, 0.06] } });
  H.g.position.set(-2.0, Y + 0.95, 0); H.g.rotation.z = -0.12;
  const legs = new THREE.Group(), padG = new THREE.SphereGeometry(0.17, 20, 12), padM = skinMat('#7c6a55', null, { roughness: 0.9 });
  for (const [x, s] of [[-0.85, 1], [-0.85, -1], [0.85, 1], [0.85, -1]]) legs.add(quadLeg([[x, Y - 0.25, s * 0.3], [x + (x > 0 ? 0.08 : -0.02), Y - 1.0, s * 0.3], [x, GY + 0.35, s * 0.3], [x - 0.06, GY + 0.1, s * 0.3]], 0.16, fur, { geo: padG, mat: padM, scale: [1.3, 0.35, 1.1], dx: -0.05 }));
  const tail = limb([V(1.22, Y + 0.25, 0), V(1.32, Y - 0.2, 0), V(1.3, Y - 0.6, 0)], 0.05, fur, { taper: 0.4 });
  // داخلي: الرحم والجنين + المشيمة والحبل السري + الرئتان
  const womb = new THREE.Group();
  const uterus = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), mat('#f9a8d4', { transparent: true, opacity: 0.45, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false })); uterus.scale.set(1.2, 0.85, 0.75); uterus.position.set(0.35, Y - 0.15, 0);
  const fM = glossy('#f5c6a5', { emissive: C('#c2410c'), emissiveIntensity: 0.08 });
  const fetus = new THREE.Group(); fetus.position.set(0.38, Y - 0.17, 0);
  const fb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), fM); fb.scale.set(1.3, 0.9, 0.8); fetus.add(fb);
  const fh = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), fM); fh.position.set(-0.17, 0.12, 0); fetus.add(fh);
  for (const [x, y] of [[-0.12, -0.15], [0.14, -0.15]]) fetus.add(limb([V(x, -0.05, 0.05), V(x - 0.05, -0.17, 0.05), V(x - 0.15, -0.2, 0.05)], 0.035, fM, { taper: 0.3, seg: 8 }));
  womb.add(uterus, fetus);
  const placenta = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 12), glossy('#b91c1c', { emissive: C('#7f1d1d'), emissiveIntensity: 0.25 })); disc.scale.set(1, 0.4, 1); disc.position.set(0.55, Y + 0.12, 0);
  const cord = []; for (let i = 0; i <= 10; i++) { const t = i / 10; cord.push(V(0.55 - t * 0.12 + Math.sin(t * 9) * 0.03, Y + 0.1 - t * 0.2, Math.cos(t * 9) * 0.03)); }
  placenta.add(disc, limb(cord, 0.022, glossy('#f472b6'), { taper: 0, seg: 40, radial: 8 }));
  const lungs = new THREE.Group(), lM = glossy('#fda4af', { emissive: C('#be123c'), emissiveIntensity: 0.12 });
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), lM); l.scale.set(1.3, 1, 0.6); l.position.set(-0.6, Y + 0.08, s * 0.2); lungs.add(l); }
  g.add(body, hump, neck, H.g, legs, tail, womb, placenta, lungs); shadowAll(g); g.rotation.y = -0.35;
  return {
    parts: [
      { key: 'cm_fur', obj: body, shell: true, anchor: V(0.5, 0.55, 0.3) },
      { key: 'cm_hump', obj: hump, anchor: V(0, 0.55, 0) },
      { key: 'cm_womb', obj: womb, anchor: V(0.3, Y - 0.15, 0) },
      { key: 'cm_placenta', obj: placenta, anchor: V(0.55, Y + 0.2, 0) },
      { key: 'cm_lungs', obj: lungs, anchor: V(-0.6, Y + 0.2, -0.2) },
      { key: 'cm_legs', obj: legs, anchor: V(-0.85, GY + 1.0, 0.4) },
    ],
    extra: [g, seabed(3.4, '#e7c48f', { spot: ['#d0a96f', '#f3dcb2'] })],
    cut: { plane: cutZ(), keys: ['cm_fur', 'cm_hump'] },
    camera: [0.4, 1.6, 7.6], target: [-0.3, -0.1, 0],
    frame(dt, t) { H.g.rotation.z = -0.12 + Math.sin(t * 0.7) * 0.05; fetus.rotation.z = Math.sin(t * 1.1) * 0.04; },
  };
}

// ============================================================ الدولفين
function dolphin() {
  const g = new THREE.Group(), Y = -0.1;
  const tex = dorsalTex('#475569', '#e2e8f0', { draw(c, w, h) { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0.36, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(148,163,184,.6)'); gr.addColorStop(0.6, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); } });
  const prof = [[0, -2.1], [0.08, -1.95], [0.2, -1.4], [0.42, -0.6], [0.5, 0], [0.48, 0.5], [0.4, 0.95], [0.33, 1.25], [0.2, 1.45], [0.1, 1.55], [0.07, 1.8], [0, 1.88]];
  const opt = { segs: 64, back: () => 0.95, belly: () => 0.85, width: () => 0.85, lift: x => Math.sin(x * 0.7) * 0.08 };
  const skin = new THREE.Mesh(loft(prof, opt), skinMat('#ffffff', tex, { roughness: 0.2, clearcoat: 1, bump: false, side: THREE.DoubleSide })); skin.position.y = Y;
  const fat = new THREE.Mesh(loft(prof.map(([r, a]) => [r * 0.88, a * 0.97]), opt), mat('#fde68a', { roughness: 0.6, side: THREE.DoubleSide })); fat.position.y = Y;
  const muscle = new THREE.Mesh(loft(prof.map(([r, a]) => [r * 0.66, a * 0.92]), opt), mat('#b91c1c', { roughness: 0.6 })); muscle.position.y = Y;
  const fatG = new THREE.Group(); fatG.add(fat, muscle);
  const lungs = new THREE.Group(), lM = glossy('#fda4af', { emissive: C('#be123c'), emissiveIntensity: 0.12 });
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), lM); l.scale.set(2.2, 0.8, 0.8); l.position.set(-0.3, Y + 0.12, s * 0.12); lungs.add(l); }
  // فتحة التنفس
  const blow = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.018, 8, 24, Math.PI * 1.6), glossy('#1e293b')); blow.rotation.x = Math.PI / 2; blow.position.set(-0.95, Y + 0.38 + Math.sin(-0.95 * 0.7) * 0.08, 0);
  // الزعانف
  const finM = skinMat('#475569', null, { roughness: 0.2, clearcoat: 1 });
  const fins = new THREE.Group();
  const dShape = new THREE.Shape(); dShape.moveTo(0, 0); dShape.quadraticCurveTo(0.2, 0.25, 0.45, 0.55); dShape.quadraticCurveTo(0.42, 0.25, 0.65, 0); dShape.closePath();
  const dGeo = new THREE.ExtrudeGeometry(dShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 16 }); dGeo.translate(-0.2, 0, -0.03);
  const dorsal = new THREE.Mesh(dGeo, finM); dorsal.position.set(0.05, Y + 0.42, 0); fins.add(dorsal);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12), finM); p.scale.set(1, 0.12, 0.42); p.position.set(-0.55, Y - 0.25, s * 0.45); p.rotation.set(s * 0.5, s * 0.6, -0.3); fins.add(p); }
  // الذيل الأفقي
  const tail = new THREE.Group();
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.4, 24, 12), finM); f.scale.set(0.5, 0.06, 1); f.position.set(2.15, Y + Math.sin(2.15 * 0.7) * 0.08, s * 0.32); f.rotation.y = s * 0.5; tail.add(f); }
  const eyes = eyes2([[V(-1.35, Y + 0.12, 0.25), -1.2], [V(-1.35, Y + 0.12, -0.25), Math.PI + 1.2]], 0.04, { iris: '#1f2937' });
  g.add(skin, fatG, lungs, blow, fins, tail, eyes); shadowAll(g);
  const holder = new THREE.Group(); holder.add(g); holder.rotation.y = -0.35;
  const sea = seabed(3.2, '#c9d9df', { spot: ['#a9bfc7', '#e4eef1'] });
  return {
    parts: [
      { key: 'dl_skin', obj: skin, shell: true, anchor: V(0.4, 0.5, 0.2) },
      { key: 'dl_fat', obj: fatG, anchor: V(-0.2, 0.0, 0.42) },
      { key: 'dl_lungs', obj: lungs, anchor: V(-0.3, Y + 0.2, -0.12) },
      { key: 'dl_blow', obj: blow, anchor: V(0, 0.06, 0) },
      { key: 'dl_fins', obj: fins, anchor: V(0.15, Y + 0.95, 0) },
      { key: 'dl_tail', obj: tail, anchor: V(2.2, Y + 0.15, 0.3) },
    ],
    extra: [holder, sea],
    cut: { plane: cutZ(), keys: ['dl_skin', 'dl_fat'] },
    camera: [0.5, 1.6, 5.6], target: [0.1, -0.4, 0],
    frame(dt, t) { g.position.y = Math.sin(t * 1.0) * 0.12; g.rotation.z = Math.sin(t * 1.0 + 1) * 0.05; tail.rotation.z = Math.sin(t * 2) * 0.12; },
  };
}

// ============================================================ المها العربي
export function oryxHD() {
  const g = new THREE.Group(), Y = GY + 1.45;
  const white = furM('#e4ddcd', '#bfb5a2', '#f4efe4', { len: 6, dir: 0, sheen: '#ffffff' });
  const dark = furM('#3b3128', '#1f1a15', '#5a4b3c', { len: 5 });
  const body = new THREE.Mesh(loft([[0, -1.05], [0.36, -0.92], [0.44, -0.4], [0.46, 0.2], [0.42, 0.7], [0.3, 1.0], [0, 1.12]], { segs: 60, width: () => 0.78 }), white); body.position.y = Y;
  const neck = limb([V(-0.85, Y + 0.12, 0), V(-1.1, Y + 0.45, 0), V(-1.22, Y + 0.8, 0)], 0.19, white, { taper: 0.3, seg: 24, radial: 16 });
  const H = mammalHead({ prof: [[0, -0.1], [0.15, -0.02], [0.16, 0.15], [0.12, 0.35], [0.09, 0.47], [0, 0.5]], mat: white, ear: { x: 0.03, y: 0.15, z: 0.12, scale: [0.04, 0.12, 0.025], rx: 0.6 }, eye: [-0.1, 0.07, 0.12], eyeR: 0.033, nose: { r: 0.02, p: [-0.47, 0.03, 0.04] } });
  H.g.position.set(-1.32, Y + 0.9, 0); H.g.rotation.z = -0.35;
  // علامات الوجه الداكنة
  const mask = new THREE.Group();
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), dark); m.scale.set(2.4, 0.9, 0.5); m.position.set(-0.22, 0.03, s * 0.13); mask.add(m); }
  H.g.add(mask);
  // القرنان الطويلان المستقيمان بحلقات
  const horns = new THREE.Group(), hornM = skinMat('#1f1a15', canvasTex(64, 512, (c, w, h) => { c.fillStyle = '#2b241d'; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, i * h / 40 * 0.6, w, 4); } }), { roughness: 0.35, clearcoat: 0.6 });
  for (const s of [-1, 1]) horns.add(limb([V(-1.3, Y + 1.08, s * 0.07), V(-1.0, Y + 1.55, s * 0.12), V(-0.62, Y + 2.05, s * 0.17)], 0.04, hornM, { taper: 0.85, seg: 30, radial: 10 }));
  // الأرجل مع جوارب داكنة وحوافر
  const legs = new THREE.Group(), hoofG = new THREE.CylinderGeometry(0.06, 0.08, 0.1, 14), hoofM = glossy('#111');
  for (const [x, s] of [[-0.7, 1], [-0.7, -1], [0.72, 1], [0.72, -1]]) {
    legs.add(limb([V(x, Y - 0.2, s * 0.24), V(x + (x > 0 ? 0.08 : 0), Y - 0.75, s * 0.24)], 0.11, white, { taper: 0.35, seg: 12 }));
    legs.add(limb([V(x + (x > 0 ? 0.08 : 0), Y - 0.75, s * 0.24), V(x, GY + 0.35, s * 0.24), V(x - 0.03, GY + 0.1, s * 0.24)], 0.065, dark, { taper: 0.2, seg: 16 }));
    const hf = new THREE.Mesh(hoofG, hoofM); hf.position.set(x - 0.03, GY + 0.05, s * 0.24); legs.add(hf);
  }
  const flank = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), dark); flank.scale.set(1.5, 0.25, 0.8); flank.position.set(0, Y - 0.32, 0); body.add(flank); flank.position.y = -0.32;
  const tail = limb([V(1.1, Y + 0.15, 0), V(1.2, Y - 0.25, 0), V(1.18, Y - 0.55, 0)], 0.035, dark, { taper: 0.2 });
  const teeth = new THREE.Group();
  for (let i = 0; i < 6; i++) { const tt = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.02), mat('#fefce8')); tt.position.set(-0.42 + i * 0.012, -0.06, (i - 2.5) * 0.018); teeth.add(tt); }
  H.g.add(teeth);
  g.add(body, neck, H.g, horns, legs, tail); shadowAll(g);
  return { g, body, horns, legs, teeth, head: H.g };
}
function oryxModel() {
  const o = oryxHD(); o.g.rotation.y = -0.45;
  return {
    parts: [
      { key: 'ox_fur', obj: o.body, anchor: V(0.2, 0.5, 0) },
      { key: 'ox_horns', obj: o.horns, anchor: V(-0.62, GY + 3.55, 0.17) },
      { key: 'ox_legs', obj: o.legs, anchor: V(-0.7, GY + 0.6, 0.3) },
      { key: 'ox_teeth', obj: o.teeth, anchor: V(-0.42, -0.06, 0) },
    ],
    extra: [o.g, seabed(3.2, '#e9cf9e', { spot: ['#d2b37b', '#f6e5c2'] })],
    camera: [0.6, 1.2, 6.8], target: [-0.3, -0.2, 0],
    frame(dt, t) { o.head.rotation.z = -0.35 + Math.sin(t * 0.6) * 0.05; },
  };
}

// ============================================================ النسر
function featherCard(len, w, m) { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(len * 0.4, w, len, w * 0.25); s.quadraticCurveTo(len * 1.02, 0, len, -w * 0.15); s.quadraticCurveTo(len * 0.4, -w * 0.6, 0, 0); const geo = new THREE.ShapeGeometry(s, 10); geo.rotateX(-Math.PI / 2); return new THREE.Mesh(geo, m); }
function eagle() {
  const g = new THREE.Group(), Y = GY + 1.15;
  const brown = furM('#4a2f1b', '#2a1a0e', '#6b4a2e', { len: 9, dir: 0, bump: 2 });
  const white = furM('#f8fafc', '#e2e8f0', '#ffffff', { len: 7, dir: 0 });
  const body = new THREE.Mesh(loft([[0, -0.9], [0.26, -0.75], [0.38, -0.25], [0.4, 0.15], [0.32, 0.5], [0.2, 0.68], [0, 0.72]], { segs: 48 }), brown); body.position.y = Y; body.rotation.z = -0.55;
  const headM = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), white); headM.scale.set(1.15, 0.95, 0.9); headM.position.set(-0.55, Y + 0.62, 0);
  const neck = limb([V(-0.3, Y + 0.3, 0), V(-0.48, Y + 0.52, 0)], 0.2, white, { taper: 0.1, seg: 8 });
  const beak = new THREE.Group(); const bm = glossy('#f59e0b');
  const up = limb([V(-0.68, Y + 0.68, 0), V(-0.88, Y + 0.67, 0), V(-0.98, Y + 0.58, 0), V(-0.96, Y + 0.5, 0)], 0.08, bm, { taper: 0.9, seg: 20, radial: 12 }); up.scale.z = 0.7; beak.add(up);
  const lo = limb([V(-0.68, Y + 0.6, 0), V(-0.86, Y + 0.57, 0)], 0.05, bm, { taper: 0.8, seg: 8 }); lo.scale.z = 0.7; beak.add(lo);
  const ey = eyes2([[V(-0.68, Y + 0.72, 0.15), -1.0], [V(-0.68, Y + 0.72, -0.15), Math.PI + 1.0]], 0.04, { iris: '#facc15', ring: '#a16207' });
  // الأجنحة الكبيرة المفرودة
  const wings = new THREE.Group(), wM = skinMat('#ffffff', furTex('#4a2f1b', '#24160b', '#6b4a2e', { len: 14, dir: 0 }), { roughness: 0.85, clearcoat: 0, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(-0.1, Y + 0.35, s * 0.25); w.rotation.x = -s * 0.35; w.rotation.y = 0;
    const arm = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), brown); arm.scale.set(0.38, 0.07, 1.0); arm.position.set(0.05, 0, s * 0.85); w.add(arm);
    for (let i = 0; i < 10; i++) { const f = featherCard(0.9 + (i < 5 ? i * 0.08 : (9 - i) * 0.05), 0.16, wM); const z = s * (0.3 + i * 0.17); f.position.set(0.15, -0.01 - i * 0.002, z); f.rotation.y = -Math.PI / 2 + (s > 0 ? 0.25 - i * 0.05 : -(0.25 - i * 0.05)) + (s > 0 ? Math.PI : 0); f.rotation.y = s > 0 ? -0.15 - i * 0.07 : 0.15 + i * 0.07; w.add(f); }
    for (let i = 0; i < 6; i++) { const f = featherCard(0.75 - i * 0.03, 0.12, wM); f.position.set(-0.05, 0.01, s * (1.7 + i * 0.09)); f.rotation.y = s > 0 ? -0.9 - i * 0.18 : 0.9 + i * 0.18; f.scale.z = s; w.add(f); }
    wings.add(w);
  }
  // الذيل الأبيض
  const tail = new THREE.Group(), tM = skinMat('#ffffff', furTex('#f8fafc', '#e2e8f0', '#ffffff', { len: 14, dir: 0 }), { roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const f = featherCard(0.75, 0.14, tM); f.position.set(0.55, Y - 0.32, 0); f.rotation.set(0, (i - 4) * 0.09, -0.75); tail.add(f); }
  // الرجلان والمخالب على صخرة
  const talons = new THREE.Group(), legM = glossy('#fbbf24'), clawM = glossy('#111');
  for (const s of [-1, 1]) {
    talons.add(limb([V(0.0, Y - 0.25, s * 0.16), V(0.05, Y - 0.6, s * 0.18)], 0.08, brown, { taper: 0.2, seg: 8 }));
    talons.add(limb([V(0.05, Y - 0.6, s * 0.18), V(0.02, GY + 0.5, s * 0.18)], 0.05, legM, { taper: 0.1, seg: 8 }));
    talons.add(toes(V(0.02, GY + 0.5, s * 0.18), Math.PI, 3, 0.25, 0.03, legM, { spread: 0.5, claw: clawM, ground: GY + 0.42 }));
    talons.add(toes(V(0.02, GY + 0.5, s * 0.18), 0, 1, 0.2, 0.03, legM, { claw: clawM, ground: GY + 0.42 }));
  }
  const rock = new THREE.Mesh(wobble(new THREE.IcosahedronGeometry(0.75, 4), 0.08, 3), skinMat('#78716c', skinTex('#8b8178', { n: 2500 }), { roughness: 0.95, clearcoat: 0 })); rock.scale.set(1.1, 0.62, 0.9); rock.position.set(0, GY + 0.0, 0); rock.receiveShadow = true;
  g.add(body, headM, neck, beak, ey, wings, tail, talons); shadowAll(g); g.rotation.y = 0.5;
  const holder = new THREE.Group(); holder.add(rock); holder.rotation.y = 0.5;
  return {
    parts: [
      { key: 'eg_wings', obj: wings, anchor: V(0.2, Y + 0.6, 1.5) },
      { key: 'eg_beak', obj: beak, anchor: V(-0.98, Y + 0.7, 0) },
      { key: 'eg_talons', obj: talons, anchor: V(0.3, GY + 0.55, 0.3) },
      { key: 'eg_tail', obj: tail, anchor: V(0.9, Y - 0.6, 0) },
    ],
    extra: [g, holder],
    camera: [-1.2, 1.6, 6.4], target: [0, -0.3, 0],
    frame(dt, t) { const f = Math.sin(t * 0.9) * 0.12; wings.children.forEach((w, i) => (w.rotation.x = (i ? 1 : -1) * -0.35 + (i ? 1 : -1) * f)); },
  };
}

// ============================================================ النعامة
function ostrich() {
  const g = new THREE.Group(), Y = GY + 2.0;
  const black = furM('#1c1917', '#0c0a09', '#44403c', { len: 14, bump: 4 });
  const skinPink = skinMat('#e8a99a', skinTex('#e3a493', { n: 1500, size: 3 }), { roughness: 0.6, clearcoat: 0.2 });
  const body = new THREE.Mesh(wobble(new THREE.SphereGeometry(0.75, 48, 32), 0.05, 7, 3), black); body.scale.set(1.3, 0.85, 0.95); body.position.set(0.15, Y, 0);
  // الريش الأبيض على الجناحين والذيل
  const wings = new THREE.Group(), plumeM = skinMat('#ffffff', furTex('#f8fafc', '#d6d3d1', '#ffffff', { len: 16, dir: 0 }), { roughness: 0.9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const f = featherCard(0.9, 0.28, plumeM); f.position.set(-0.3 + i * 0.07, Y + 0.2 - i * 0.05, s * (0.8 + i * 0.012)); f.rotation.set(Math.PI / 2, -s * 0.08, -0.2 - i * 0.12, 'ZYX'); wings.add(f); }
  const tailF = new THREE.Group(); for (let i = 0; i < 7; i++) { const f = featherCard(0.7, 0.28, plumeM); f.position.set(1.0, Y + 0.2, (i - 3) * 0.07); f.rotation.set(Math.PI / 2, (i - 3) * 0.12, 0.55, 'ZYX'); tailF.add(f); }
  wings.add(tailF);
  // العنق الطويل والرأس
  const neck = limb([V(-0.65, Y + 0.25, 0), V(-0.85, Y + 0.9, 0), V(-0.8, Y + 1.5, 0), V(-0.88, Y + 1.95, 0)], 0.11, skinPink, { taper: 0.35, seg: 40, radial: 14 });
  const head = new THREE.Group(); head.position.set(-0.92, Y + 2.02, 0);
  const hs = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), skinPink); hs.scale.set(1.2, 0.9, 0.9); head.add(hs);
  const bk = new THREE.Mesh(loft([[0.05, 0], [0.07, 0.08], [0.05, 0.2], [0, 0.26]], { segs: 20, back: () => 0.5, belly: () => 0.4, width: () => 1.3 }), glossy('#d6a28b')); bk.position.x = -0.1; head.add(bk);
  for (const s of [-1, 1]) { const e = eyeHD(0.055, { iris: '#3b2412', lid: '#1c1917' }); e.position.set(-0.04, 0.04, s * 0.09); e.rotation.y = s > 0 ? -1.1 : Math.PI + 1.1; head.add(e); }
  const neckG = new THREE.Group(); neckG.add(neck, head);
  // الأرجل القوية بإصبعين
  const legs = new THREE.Group(), clawM = glossy('#1c1917');
  for (const s of [-1, 1]) {
    const th = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), skinPink); th.scale.set(1, 1.6, 0.8); th.position.set(0.2, Y - 0.6, s * 0.28); legs.add(th);
    legs.add(limb([V(0.2, Y - 0.85, s * 0.28), V(0.3, Y - 1.2, s * 0.28), V(0.05, GY + 0.12, s * 0.28)], 0.09, skinPink, { taper: 0.45, seg: 24, radial: 14 }));
    legs.add(toes(V(0.05, GY + 0.1, s * 0.28), Math.PI - s * 0.1, 2, 0.32, 0.045, skinPink, { spread: 0.35, claw: clawM, ground: GY + 0.04 }));
  }
  g.add(body, wings, neckG, legs); shadowAll(g); g.rotation.y = 0.55;
  return {
    parts: [
      { key: 'os_feathers', obj: body, anchor: V(0, 0.75, 0) },
      { key: 'os_wings', obj: wings, anchor: V(0.4, Y + 0.3, 0.8) },
      { key: 'os_neck', obj: neckG, anchor: V(-0.8, Y + 1.2, 0.1) },
      { key: 'os_legs', obj: legs, anchor: V(0.3, GY + 0.9, 0.4) },
    ],
    extra: [g, seabed(3.0, '#e7c58f', { spot: ['#cfa66c', '#f3dbb0'] })],
    camera: [0.4, 1.4, 8.2], target: [-0.2, 0.3, 0],
    frame(dt, t) { neckG.rotation.z = Math.sin(t * 0.8) * 0.03; },
  };
}

export const MODELS = [
  { id: 'platypus', name: 'منقار البط', build: platypus },
  { id: 'kangaroo', name: 'الكنغر', build: kangaroo },
  { id: 'camel', name: 'الجمل', build: camel },
  { id: 'dolphin', name: 'الدولفين', build: dolphin },
  { id: 'oryx', name: 'المها العربي', build: oryxModel },
  { id: 'eagle', name: 'النسر', build: eagle },
  { id: 'ostrich', name: 'النعامة', build: ostrich },
];
