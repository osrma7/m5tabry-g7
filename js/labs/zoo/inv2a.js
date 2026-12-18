// =====================================================================
// معرض الأنواع — اللافقاريات (7-2) أ: المحار، الأخطبوط، العلق، السرطان، الفراشة
// المعلومات من المذكرة (صفحات 15–18)
// =====================================================================
import { THREE, V, C, mat, canvasTex, rng, lathe, loft, limb, jointed, wobble, eyeHD, eyePair, spotsTex, skinTex, ringsTex, furTex, skinMat, seabed, shadowAll, segmentsAlong } from './kit.js';
import { cutZ } from '../../core/fauna.js';

export const GY = -1.58;
const MOL = { text: 'الرخويات', kind: 'info' }, ANN = { text: 'الديدان الحلقية', kind: 'info' }, CRU = { text: 'القشريات', kind: 'info' }, INS = { text: 'الحشرات', kind: 'info' };
export const INFO = {
  // المحار
  cl_shell: { name: 'الصدفة', func: 'صدفة صلبة من مصراعين تحمي الجسم الطري للمحار.', tags: [MOL] },
  cl_mantle: { name: 'العباءة', func: 'غشاء نسيجي رقيق يغلّف الجسم الطري، وهي التي تفرز الصدفة.', tags: [MOL] },
  cl_gills: { name: 'الخياشيم', func: 'يتنفس بها المحار لأنه يعيش في الماء؛ توجد في تجويف بين العباءة والجسم الطري.', tags: [MOL] },
  cl_foot: { name: 'القدم العضلية', func: 'قدم عضلية قوية يحفر بها المحار في الرمل ويتحرك.', tags: [MOL] },
  cl_heart: { name: 'القلب (جهاز دوري مفتوح)', func: 'يضخ الدم فيتدفق مباشرة حول الأعضاء دون أوعية دموية مغلقة — جهاز دوري مفتوح مثل الحلزون.', tags: [MOL, { text: 'دوري مفتوح', kind: 'warn' }] },
  // الأخطبوط
  oc_mantle: { name: 'العباءة (الكيس الجسمي)', func: 'غشاء يغلّف الأعضاء الداخلية الطرية للأخطبوط؛ وليس له صدفة خارجية.', tags: [MOL] },
  oc_arms: { name: 'الأذرع الثماني', func: 'تحوّرت القدم العضلية إلى ثماني أذرع يمسك بها الفريسة ويتحرك.', tags: [MOL] },
  oc_suckers: { name: 'الممصات', func: 'أقراص على الأذرع يلتصق بها الأخطبوط بالفريسة والصخور.', tags: [MOL] },
  oc_eyes: { name: 'العينان', func: 'عينان كبيرتان متطورتان تساعدانه على الصيد.', tags: [MOL] },
  oc_siphon: { name: 'السيفون (القمع)', func: 'يدفع منه الماء بقوة فيندفع الأخطبوط في الاتجاه المعاكس.', tags: [MOL] },
  oc_vessels: { name: 'الأوعية الدموية (جهاز دوري مغلق)', func: 'يسير الدم داخل الشرايين والأوردة بدلاً من تدفقه حول الأعضاء — جهاز دوري مغلق مثل الحبار. استخدم «مقطع».', tags: [MOL, { text: 'دوري مغلق', kind: 'ok' }] },
  // العلق
  le_body: { name: 'الجسم الحلقي', func: 'جسم مقسّم إلى حلقات متكررة؛ وكل حلقة فيها خلايا عصبية وأوعية دموية وجزء من القناة الهضمية.', tags: [ANN] },
  le_front: { name: 'الممص الأمامي', func: 'يحيط بالفم، يلتصق به العلق بالعائل (مثل الأسماك والسلاحف).', tags: [ANN] },
  le_rear: { name: 'الممص الخلفي', func: 'ممص كبير يثبّت به العلق جسمه، ويتحرك بالتناوب بين الممصين.', tags: [ANN] },
  le_vessel: { name: 'الوعاء الدموي (جهاز دوري مغلق)', func: 'الديدان الحلقية تمتلك جهازاً دورياً مغلقاً: يسير الدم داخل أوعية. استخدم «مقطع».', tags: [ANN] },
  // السرطان
  cr_ceph: { name: 'الرأس صدر', func: 'منطقة تتصل بها زوائد مفصلية عديدة، ويغطيها هيكل خارجي صلب (قشرة) يدعم الجسم ويحميه ويقلل فقد الماء.', tags: [CRU] },
  cr_ant: { name: 'قرون الاستشعار الأربعة', func: 'يتصل بالرأس في القشريات أربعة قرون استشعار للإحساس بما حوله.', tags: [CRU] },
  cr_eyes: { name: 'العينان المحمولتان على سويقات', func: 'تتيحان للسرطان رؤية ما حوله.', tags: [CRU] },
  cr_claws: { name: 'الكلّابات', func: 'زوائد مفصلية قوية يمسك بها الغذاء ويدافع بها عن نفسه.', tags: [CRU] },
  cr_legs: { name: 'أرجل المشي المفصلية', func: 'زوائد مفصلية للمشي؛ ولهذا سُمّيت الشعبة «مفصليات الأرجل».', tags: [CRU] },
  cr_abd: { name: 'البطن', func: 'المنطقة الثانية من الجسم بعد الرأس صدر؛ وفي السرطان تكون مطوية تحت الجسم.', tags: [CRU] },
  // الفراشة
  bt_head: { name: 'الرأس', func: 'يحتوي على الأعضاء الحسية (العينان المركبتان) ويحمل زوجاً من قرون الاستشعار.', tags: [INS] },
  bt_ant: { name: 'قرنا الاستشعار', func: 'زوج من قرون الاستشعار على الرأس للإحساس بالروائح والاتجاه.', tags: [INS] },
  bt_prob: { name: 'الخرطوم', func: 'أنبوب ملفوف تمتص به الفراشة رحيق الأزهار.', tags: [INS] },
  bt_thorax: { name: 'الصدر', func: 'يحمل ستة أرجل مفصلية وأربعة أجنحة.', tags: [INS] },
  bt_wings: { name: 'الأجنحة الأربعة', func: 'للحشرات جناحان أو أربعة أجنحة تتصل بالصدر؛ وللفراشة أربعة أجنحة مغطاة بقشور ملونة.', tags: [INS] },
  bt_legs: { name: 'الأرجل الست', func: 'ست أرجل مفصلية تتصل بالصدر؛ ولهذا تُسمّى الحشرات «سداسية الأرجل».', tags: [INS] },
  bt_abd: { name: 'البطن', func: 'مقسّم إلى أجزاء، يحتوي على الأعضاء التناسلية، ولا تتصل به أرجل.', tags: [INS] },
  bt_spir: { name: 'الثغور التنفسية', func: 'فتحات على جانبي الجسم يدخل منها الأكسجين إلى أنسجة الحشرة مباشرة فلا ينتقل عبر الدم.', tags: [INS] },
};

const glossy = (c, o = {}) => mat(c, Object.assign({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15 }, o));
/** رجل مفصلية: من نقطة الاتصال باتجاه yaw على المستوى الأفقي حتى الأرض */
function arthLeg(p0, yaw, L, m, r = 0.045, o = {}) {
  const d = V(Math.cos(yaw), 0, Math.sin(yaw)), rise = o.rise ?? 0.3;
  const p1 = p0.clone().addScaledVector(d, L * 0.32).add(V(0, L * rise, 0));
  const p2 = p0.clone().addScaledVector(d, L * 0.72).add(V(0, L * rise * 0.55, 0));
  const p3 = p0.clone().addScaledVector(d, L); p3.y = o.foot ?? GY + 0.02;
  return jointed([p0, p1, p2, p3], r, m, { taper: 0.55 });
}

// ============================================================ المحار
function clam() {
  const g = new THREE.Group();
  const shellTex = canvasTex(512, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f5e6d3'); gr.addColorStop(1, '#a1785a'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const y = (i / 26) ** 0.8 * h; c.fillStyle = i % 3 ? 'rgba(90,60,40,.25)' : 'rgba(255,255,255,.3)'; c.fillRect(0, y, w, 3 + (i % 4)); }
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(80,50,30,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(i * w / 40, 0); c.lineTo(i * w / 40, h); c.stroke(); }
  });
  const shellM = skinMat('#ffffff', shellTex, { roughness: 0.55, clearcoat: 0.4, bumpScale: 3, side: THREE.DoubleSide });
  const nacre = mat('#e0e7ff', { roughness: 0.15, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.6, sheen: 0.5, sheenColor: C('#fbcfe8') });
  const valveGeo = () => { const s = new THREE.SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI * 0.5); s.scale(1.35, 0.42, 1.05); return s; };
  // المصراع السفلي (مقلوب) والعلوي مفتوح من المفصل الخلفي
  const hinge = V(1.2, 0, 0);
  const bottom = new THREE.Group(), top = new THREE.Group();
  const bOut = new THREE.Mesh(valveGeo(), shellM); bOut.scale.y = -1;
  const bIn = new THREE.Mesh(valveGeo(), nacre); bIn.scale.set(0.97, -0.92, 0.97);
  bottom.add(bOut, bIn);
  const tOut = new THREE.Mesh(valveGeo(), shellM), tIn = new THREE.Mesh(valveGeo(), nacre); tIn.scale.set(0.97, 0.92, 0.97);
  const tPivot = new THREE.Group(); tPivot.position.copy(hinge); top.add(tPivot);
  const tHold = new THREE.Group(); tHold.position.copy(hinge).multiplyScalar(-1); tHold.add(tOut, tIn); tPivot.add(tHold); tPivot.rotation.z = -0.62;
  const shell = new THREE.Group(); shell.add(bottom, top);
  const umbo = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.05, 8, 20, Math.PI), mat('#6b4f3a')); umbo.position.copy(hinge).y += 0.02; umbo.rotation.y = Math.PI / 2; shell.add(umbo);
  // العباءة: حافة متموجة تبطّن المصراع السفلي
  const mantleGeo = new THREE.TorusGeometry(1, 0.06, 10, 120); mantleGeo.scale(1.25, 1, 0.97);
  const mp = mantleGeo.attributes.position; for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i); const a = Math.atan2(y, x); mp.setZ(i, mp.getZ(i) + Math.sin(a * 22) * 0.025); }
  mantleGeo.computeVertexNormals(); mantleGeo.rotateX(Math.PI / 2);
  const mantle = new THREE.Group();
  const rim = new THREE.Mesh(mantleGeo, glossy('#fda4af', { emissive: C('#be123c'), emissiveIntensity: 0.08 })); rim.position.y = -0.04;
  const sheet = new THREE.Mesh(new THREE.CircleGeometry(1, 64), mat('#fecdd3', { transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); sheet.rotation.x = -Math.PI / 2; sheet.scale.set(1.22, 0.95, 1); sheet.position.y = -0.05;
  mantle.add(rim, sheet);
  // الخياشيم: صفائح مخططة على الجانبين
  const gillTex = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#c2410c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fdba74'; for (let i = 0; i < 64; i++) c.fillRect(i * 4, 0, 2, h); });
  const gills = new THREE.Group();
  for (const s of [-1, 1]) for (const k of [0, 1]) {
    const gl = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 1.25, 6, 16), skinMat('#ffffff', gillTex, { roughness: 0.5, clearcoat: 0.5 }));
    gl.rotation.z = Math.PI / 2; gl.scale.set(1, 1, 0.35); gl.position.set(0.05, 0.02 + k * 0.03, s * (0.42 + k * 0.17)); gl.rotation.x = s * 0.35; gills.add(gl);
  }
  // القدم العضلية تخرج من الأمام
  const foot = new THREE.Mesh(loft([[0, -0.2], [0.2, 0], [0.28, 0.35], [0.24, 0.75], [0.12, 1.0], [0, 1.05]], { segs: 40, back: () => 0.55 }), glossy('#fb923c', { emissive: C('#9a3412'), emissiveIntensity: 0.1 }));
  foot.position.set(-0.55, -0.05, 0); foot.rotation.z = 0.35;
  // القلب قرب المفصل
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), glossy('#dc2626', { emissive: C('#7f1d1d'), emissiveIntensity: 0.3 })); heart.position.set(0.85, 0.08, 0); heart.scale.set(1.3, 0.9, 1);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), glossy('#fde4cf')); body.scale.set(1.5, 0.35, 0.9); body.position.set(0.2, 0.02, 0);
  g.add(shell, mantle, gills, foot, heart, body);
  g.position.y = GY + 0.55; g.rotation.y = -0.5;
  shadowAll(g); sheet.castShadow = false;
  return {
    parts: [
      { key: 'cl_shell', obj: shell, anchor: V(0.2, 0.85, 0.6) },
      { key: 'cl_mantle', obj: mantle, anchor: V(-0.9, -0.04, 0.7) },
      { key: 'cl_gills', obj: gills, anchor: V(0, 0.05, 0.55) },
      { key: 'cl_foot', obj: foot, anchor: V(-0.9, 0.2, 0.1) },
      { key: 'cl_heart', obj: heart, anchor: V(0, 0.12, 0) },
    ],
    extra: [g, seabed(2.6, '#e8dcc0')],
    camera: [-1.2, 2.8, 4.8], target: [0, -1.0, 0],
    frame(dt, t) { tPivot.rotation.z = -0.62 + Math.sin(t * 0.8) * 0.06; foot.rotation.z = 0.35 + Math.sin(t * 1.2) * 0.08; heart.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * 0.12); },
  };
}

// ============================================================ الأخطبوط
function octopus() {
  const g = new THREE.Group();
  const skin = spotsTex('#c2410c', ['#7c2d12', '#fb923c', '#fdba74'], 500, [2, 9], { speck: true });
  const skinM = skinMat('#ffffff', skin, { roughness: 0.35, clearcoat: 0.8, bumpScale: 2, sheen: 0.2, sheenColor: '#fed7aa' });
  // العباءة: كيس منتفخ للخلف والأعلى
  const mantleGeo = lathe([[0.001, 0], [0.55, 0.12], [0.78, 0.6], [0.72, 1.15], [0.45, 1.55], [0.001, 1.68]], 64, 80);
  const mantle = new THREE.Mesh(mantleGeo, skinM); mantle.position.set(0, GY + 0.8, -0.2); mantle.rotation.x = -0.95; mantle.scale.set(0.85, 0.9, 0.78);
  // الرأس مع العينين
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 32), skinM); head.scale.set(1.1, 0.85, 1); head.position.set(0, GY + 0.72, 0.3);
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) {
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.18, 24, 16), skinM); lid.position.set(s * 0.4, GY + 0.98, 0.52); lid.scale.set(1, 0.8, 0.9);
    const e = eyeHD(0.13, { iris: '#facc15', pupil: 'h', ring: '#854d0e' }); e.position.set(s * 0.44, GY + 1.0, 0.6); e.rotation.y = s * 0.55;
    eyes.add(lid, e);
  }
  // الأذرع: ثمانية أنابيب مدببة تلتف أطرافها، والممصات على باطنها
  const arms = new THREE.Group(), sucks = [];
  const R = rng(8);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2, dx = Math.cos(a), dz = Math.sin(a), L = 2.0 + R() * 0.3;
    const pts = [];
    for (let j = 0; j <= 9; j++) {
      const t = j / 9; let r = 0.35 + t * L, y = GY + 0.4 - Math.sin(Math.min(1, t * 2.2) * Math.PI / 2) * 0.33;
      let side = 0;
      if (t > 0.6) { const c = (t - 0.6) / 0.4; r -= c * c * 0.55; y += c * c * 0.6; side = Math.sin(c * 3) * 0.35 * (i % 2 ? 1 : -1); }
      pts.push(V(dx * r - dz * side, y, dz * r + dx * side));
    }
    const arm = limb(pts, 0.16, skinM, { seg: 70, radial: 14, taper: 0.9 }); arms.add(arm);
    const cv = arm.userData.curve;
    for (let j = 2; j < 34; j++) {
      const t = j / 36, p = cv.getPointAt(t), tg = cv.getTangentAt(t);
      const side = V(0, 1, 0).cross(tg).normalize(); const down = side.clone().cross(tg).normalize(); // باطن الذراع
      const rr = 0.16 * (1 - t * 0.9);
      for (const k of [-1, 1]) sucks.push({ p: p.clone().addScaledVector(down, rr * 0.82).addScaledVector(side, k * rr * 0.45), n: down.clone().negate(), s: rr * 0.55 });
    }
  }
  const suckGeo = new THREE.CylinderGeometry(1, 0.8, 0.5, 14, 1, true); suckGeo.translate(0, -0.25, 0);
  const suckers = new THREE.InstancedMesh(suckGeo, glossy('#fed7aa', { side: THREE.DoubleSide }), sucks.length);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(1, 1, 1);
  sucks.forEach((s, i) => { Q.setFromUnitVectors(V(0, 1, 0), s.n.clone().negate()); S.setScalar(s.s); M.compose(s.p, Q, S); suckers.setMatrixAt(i, M); });
  // السيفون على جانب الرأس
  const siphon = limb([V(0.45, GY + 0.55, 0.0), V(0.7, GY + 0.5, -0.05), V(0.85, GY + 0.55, -0.1)], 0.09, glossy('#ea580c'), { taper: -0.3, seg: 16 });
  // الأوعية الدموية والقلوب داخل العباءة (تظهر بالمقطع)
  const vessels = new THREE.Group(), red = glossy('#dc2626', { emissive: C('#7f1d1d'), emissiveIntensity: 0.35 }), blue = glossy('#2563eb', { emissive: C('#1e3a8a'), emissiveIntensity: 0.3 });
  const hc = V(0, GY + 1.0, -0.45);
  for (const [p, m] of [[hc, red], [hc.clone().add(V(0.28, -0.05, 0.08)), blue], [hc.clone().add(V(-0.28, -0.05, 0.08)), blue]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 18, 12), m); s.position.copy(p); vessels.add(s); }
  vessels.add(limb([hc, V(0.05, GY + 1.3, -0.8), V(0, GY + 1.45, -1.15)], 0.04, red, { taper: 0.4 }));
  vessels.add(limb([hc, V(0, GY + 0.9, 0.1), V(0, GY + 0.6, 0.4)], 0.04, red, { taper: 0.3 }));
  for (const s of [-1, 1]) vessels.add(limb([hc.clone().add(V(s * 0.28, -0.05, 0.08)), V(s * 0.38, GY + 1.15, -0.7), V(s * 0.25, GY + 1.35, -1.0)], 0.03, blue, { taper: 0.4 }));
  g.add(mantle, head, eyes, arms, suckers, siphon, vessels); shadowAll(g);
  return {
    parts: [
      { key: 'oc_mantle', obj: mantle, shell: true, anchor: V(0, 1.25, 0) },
      { key: 'oc_eyes', obj: eyes, anchor: V(0.44, GY + 1.1, 0.6) },
      { key: 'oc_arms', obj: arms, anchor: V(-1.4, GY + 0.3, 1.0) },
      { key: 'oc_suckers', obj: suckers, anchor: sucks[Math.floor(sucks.length * 0.3)].p },
      { key: 'oc_siphon', obj: siphon, anchor: V(0.85, GY + 0.6, -0.1) },
      { key: 'oc_vessels', obj: vessels, anchor: hc.clone() },
    ],
    extra: [g, seabed(2.9, '#d9cba5')],
    cut: { plane: cutZ(), keys: ['oc_mantle'] },
    camera: [0.4, 2.6, 5.8], target: [0, -0.8, 0],
    frame(dt, t) { mantle.scale.set(0.85 + Math.sin(t * 1.6) * 0.025, 0.9, 0.78 + Math.sin(t * 1.6) * 0.025); arms.rotation.y = Math.sin(t * 0.4) * 0.04; suckers.rotation.y = arms.rotation.y; },
  };
}

// ============================================================ العلق
function leech() {
  const g = new THREE.Group(); g.position.y = GY + 0.2;
  // u حول الجسم (عرض الخامة)، v على طوله (ارتفاعها): خطوط طولية + حلقات عرضية كثيرة
  const tex = canvasTex(256, 1024, (c, w, h) => {
    c.fillStyle = '#3f4a2a'; c.fillRect(0, 0, w, h);
    for (const x of [0.18, 0.32, 0.68, 0.82]) { c.fillStyle = '#c2410c'; c.fillRect(x * w - 5, 0, 10, h); c.fillStyle = '#facc15'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc(x * w, i * h / 60 + 8, 3.5, 0, 7); c.fill(); } }
    for (let i = 0; i < 120; i++) { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(0, i * h / 120, w, 2); }
  });
  const prof = [[0, -2.0], [0.42, -1.95], [0.36, -1.7], [0.42, -1.0], [0.4, 0], [0.3, 1.0], [0.17, 1.7], [0.1, 1.95], [0, 2.02]];
  const lf = x => Math.sin(x * 1.2) * 0.2 + 0.32;
  const geo = loft(prof, { segs: 48, steps: 160, back: () => 0.55, belly: () => 0.3, lift: lf });
  const body = new THREE.Mesh(geo, skinMat('#ffffff', tex, { roughness: 0.25, clearcoat: 1, bumpScale: 1.5 }));
  // الممص الخلفي (قرص كبير) والأمامي (حول الفم)
  const rear = new THREE.Mesh(lathe([[0.001, 0], [0.33, -0.02], [0.37, 0.03], [0.3, 0.07]], 40, 16), glossy('#3f4a2a')); rear.position.set(1.98, lf(1.98) - 0.15, 0);
  const front = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 10, 24), glossy('#7c2d12')); front.position.set(-2.0, lf(-2.0), 0); front.rotation.y = Math.PI / 2;
  // وعاء دموي على طول الجسم (يظهر بالمقطع)
  const vpts = []; for (let i = 0; i <= 12; i++) { const x = -1.8 + i * 0.3; vpts.push(V(x, lf(x) + 0.02, 0)); }
  const vessel = limb(vpts, 0.04, glossy('#dc2626', { emissive: C('#7f1d1d'), emissiveIntensity: 0.4 }), { taper: 0 });
  g.add(body, rear, front, vessel); shadowAll(g);
  const stone = new THREE.Mesh(wobble(new THREE.SphereGeometry(1, 48, 24), 0.06, 3), skinMat('#6b7280', skinTex('#7c8591'), { roughness: 0.5, clearcoat: 0.7 })); stone.scale.set(2.8, 0.25, 1.6); stone.position.y = GY - 0.05; stone.receiveShadow = true;
  return {
    parts: [
      { key: 'le_body', obj: body, shell: true, anchor: V(0, 0.4, 0.3) },
      { key: 'le_front', obj: front, anchor: V(0, 0.1, 0) },
      { key: 'le_rear', obj: rear, anchor: V(0.3, 0.05, 0.3) },
      { key: 'le_vessel', obj: vessel, anchor: V(0.3, lf(0.3), 0) },
    ],
    extra: [g, stone],
    cut: { plane: cutZ(), keys: ['le_body'] },
    camera: [0.3, 1.8, 5.2], target: [0, -1.2, 0],
    frame(dt, t) { body.scale.set(1 + Math.sin(t * 1.5) * 0.04, 1 - Math.sin(t * 1.5) * 0.03, 1); },
  };
}

// ============================================================ السرطان
function crab() {
  const g = new THREE.Group(), Y = GY + 0.72;
  const shellTex = spotsTex('#c2410c', ['#7c2d12', '#ea580c', '#fdba74'], 420, [2, 10], { speck: true });
  const shellM = skinMat('#ffffff', shellTex, { roughness: 0.35, clearcoat: 0.9, bumpScale: 2.5 });
  const legM = skinMat('#ffffff', spotsTex('#ea580c', ['#9a3412', '#fdba74'], 300, [2, 6]), { roughness: 0.35, clearcoat: 0.8 });
  // الرأس صدر: قشرة عريضة مسطحة بحافة أمامية مسننة
  const cg = new THREE.SphereGeometry(1, 64, 40); const cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { let x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i); if (y < 0) y *= 0.45; z *= 1 - Math.max(0, z) * 0.18; y += -x * x * 0.08 + Math.sin(x * 9) * Math.max(0, z) * 0.015; cp.setXYZ(i, x * 1.3, y * 0.46, z * 0.95); }
  cg.computeVertexNormals();
  const ceph = new THREE.Group(); const cara = new THREE.Mesh(cg, shellM); ceph.add(cara);
  for (let i = -4; i <= 4; i++) { if (Math.abs(i) < 1) continue; const a = i * 0.16; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 10), shellM); sp.position.set(Math.sin(a) * 1.28, 0.02, Math.cos(a) * 0.86); sp.rotation.x = Math.PI / 2; sp.rotation.z = -a; ceph.add(sp); }
  ceph.position.y = Y;
  // العينان على سويقات + قرون الاستشعار الأربعة
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) { const st = limb([V(s * 0.22, Y + 0.12, 0.8), V(s * 0.26, Y + 0.3, 0.92)], 0.04, legM, { taper: 0.1, seg: 8 }); const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), glossy('#0b0b0b')); e.position.set(s * 0.26, Y + 0.34, 0.93); eyes.add(st, e); }
  const ant = new THREE.Group(), antM = glossy('#9a3412');
  for (const s of [-1, 1]) {
    ant.add(limb([V(s * 0.1, Y + 0.08, 0.9), V(s * 0.25, Y + 0.25, 1.25), V(s * 0.55, Y + 0.35, 1.55)], 0.016, antM, { taper: 0.7, seg: 16, radial: 6 }));
    ant.add(limb([V(s * 0.06, Y + 0.06, 0.92), V(s * 0.08, Y + 0.2, 1.1), V(s * 0.14, Y + 0.24, 1.2)], 0.02, antM, { taper: 0.6, seg: 10, radial: 6 }));
  }
  // الكلّابات
  const claws = new THREE.Group();
  for (const s of [-1, 1]) {
    claws.add(jointed([V(s * 0.85, Y - 0.05, 0.45), V(s * 1.2, Y + 0.1, 0.8), V(s * 1.05, Y + 0.15, 1.25)], 0.11, legM, { taper: 0.1 }));
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 20), shellM); palm.scale.set(0.75, 0.62, 1.15); palm.position.set(s * 0.92, Y + 0.17, 1.5); palm.rotation.y = s * 0.45;
    const fixed = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.55, 16), glossy('#431407')); fixed.position.set(s * 0.72, Y + 0.12, 1.88); fixed.rotation.x = Math.PI / 2; fixed.rotation.z = s * 0.5;
    const mov = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.5, 16), glossy('#431407')); mov.position.set(s * 0.78, Y + 0.3, 1.82); mov.rotation.x = Math.PI / 2 - 0.35; mov.rotation.z = s * 0.5; mov.userData.mov = s;
    claws.add(palm, fixed, mov);
  }
  // أرجل المشي: أربعة أزواج
  const legs = new THREE.Group();
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = 0.32 - i * 0.3, yw = 0.35 - i * 0.3, yaw = s > 0 ? yw : Math.PI - yw;
    legs.add(arthLeg(V(s * 1.0, Y - 0.08, z), yaw, 1.45 - Math.abs(i - 1.2) * 0.1, legM, 0.07, { rise: 0.42 }));
  }
  // البطن المطوي تحت الجسم (يبرز من الخلف قليلاً)
  const abd = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16), legM); abd.scale.set(0.9, 0.16, 1.1); abd.position.set(0, Y - 0.26, -0.45);
  const abdR = new THREE.Group(); abdR.add(abd);
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.42 - i * 0.07, 0.012, 6, 40, Math.PI), glossy('#7c2d12')); r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI; r.position.set(0, Y - 0.2, -0.45 - i * 0.07); abdR.add(r); }
  g.add(ceph, eyes, ant, claws, legs, abdR); shadowAll(g); g.rotation.y = -0.35;
  return {
    parts: [
      { key: 'cr_ceph', obj: ceph, anchor: V(0, 0.48, -0.1) },
      { key: 'cr_eyes', obj: eyes, anchor: V(0.26, Y + 0.4, 0.93) },
      { key: 'cr_ant', obj: ant, anchor: V(-0.55, Y + 0.38, 1.55) },
      { key: 'cr_claws', obj: claws, anchor: V(0.92, Y + 0.35, 1.5) },
      { key: 'cr_legs', obj: legs, anchor: V(-1.9, Y - 0.2, -0.2) },
      { key: 'cr_abd', obj: abdR, anchor: V(0, Y - 0.25, -0.8) },
    ],
    extra: [g, seabed(2.9, '#ead9b5')],
    camera: [0.6, 2.6, 5.6], target: [0, -0.9, 0.2],
    frame(dt, t) { claws.children.forEach(c => { if (c.userData.mov) c.rotation.x = Math.PI / 2 - 0.25 - Math.max(0, Math.sin(t * 2 + c.userData.mov)) * 0.3; }); eyes.rotation.x = Math.sin(t * 0.9) * 0.02; },
  };
}

// ============================================================ الفراشة
function wingShape(pts) { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 3) s.bezierCurveTo(...pts[i], ...pts[i + 1], ...pts[i + 2]); return new THREE.ShapeGeometry(s, 40); }
function wingTex(fore) {
  return canvasTex(512, 512, (c, w, h) => {
    // مركز القاعدة عند (0, h/2) تقريباً — لون برتقالي بعروق سوداء وحافة سوداء منقطة بالأبيض
    const gr = c.createRadialGradient(0, h * 0.55, 10, 0, h * 0.55, w * 1.1); gr.addColorStop(0, '#9a3412'); gr.addColorStop(0.25, '#f97316'); gr.addColorStop(0.8, '#fb923c'); gr.addColorStop(1, '#fdba74');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#111'; c.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = -1.0 + i * 0.28; c.lineWidth = 9 - i * 0.5; c.beginPath(); c.moveTo(0, h * 0.55); c.quadraticCurveTo(w * 0.45 * Math.cos(a), h * 0.55 + h * 0.4 * Math.sin(a), w * 1.1 * Math.cos(a), h * 0.55 + h * 1.0 * Math.sin(a)); c.stroke(); }
    c.lineWidth = 6; c.beginPath(); c.arc(0, h * 0.55, w * 0.42, -1.2, 1.2); c.stroke();
    const R = rng(fore ? 3 : 9);
    c.fillStyle = '#111'; c.beginPath(); c.arc(0, h * 0.55, w * 1.0, -2, 2); c.lineTo(w * 2, h * 2); c.lineTo(w * 2, -h); c.closePath(); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { const a = -1.35 + i * 0.105; const rr = w * (0.94 + (i % 2) * 0.05); c.beginPath(); c.arc(Math.cos(a) * rr, h * 0.55 + Math.sin(a) * rr, 7 + R() * 5, 0, 7); c.fill(); }
  });
}
function uvFromBox(geo) { geo.computeBoundingBox(); const b = geo.boundingBox, p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (b.max.x * 1.02), 0.55 + p.getY(i) / ((b.max.y - b.min.y) * 1.8)); uv.needsUpdate = true; }
function butterfly() {
  const g = new THREE.Group(), Y = GY + 1.55;
  const fur = furTex('#3f2a1d', '#1c120c', '#7c5a3c', { len: 7 });
  const furM = skinMat('#ffffff', fur, { roughness: 0.9, clearcoat: 0, sheen: 0.6, sheenColor: '#d6b48a', bumpScale: 2 });
  // الرأس والعينان المركبتان
  const head = new THREE.Group(); head.position.set(0, Y + 0.05, 0.78);
  const hs = new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 20), furM); head.add(hs);
  const hexT = canvasTex(128, 128, (c, w) => { c.fillStyle = '#1f2937'; c.fillRect(0, 0, w, w); c.strokeStyle = '#4b5563'; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { c.beginPath(); c.arc(x * 11 + (y % 2) * 5, y * 11, 5, 0, 7); c.stroke(); } });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 28, 20), mat('#ffffff', { map: hexT, roughness: 0.2, clearcoat: 1 })); e.position.set(s * 0.11, 0.03, 0.05); head.add(e); }
  // قرنا الاستشعار بنهاية منتفخة
  const ant = new THREE.Group(), antM = glossy('#111827');
  for (const s of [-1, 1]) { const a = limb([V(s * 0.05, Y + 0.18, 0.86), V(s * 0.2, Y + 0.55, 1.15), V(s * 0.38, Y + 0.8, 1.45)], 0.012, antM, { taper: 0, seg: 20, radial: 6 }); const club = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), antM); club.scale.set(1, 1, 1.8); club.position.set(s * 0.38, Y + 0.8, 1.45); ant.add(a, club); }
  // الخرطوم الملفوف
  const ppts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 4, r = 0.11 * (1 - t * 0.8); ppts.push(V(0, Y - 0.1 - 0.02 - r * Math.cos(a) + 0.11, 0.92 + r * Math.sin(a))); }
  const prob = limb(ppts, 0.014, glossy('#1f2937'), { taper: 0.4, seg: 80, radial: 6 });
  // الصدر والبطن
  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 24), furM); thorax.scale.set(0.9, 0.9, 1.45); thorax.position.set(0, Y, 0.38);
  const abdTex = ringsTex('#3f2a1d', 'rgba(0,0,0,.55)', 9);
  const abdGeo = loft([[0, -0.7], [0.1, -0.62], [0.15, -0.3], [0.16, 0.05], [0.13, 0.25], [0, 0.3]], { segs: 32 }); abdGeo.rotateY(Math.PI / 2);
  const abd = new THREE.Mesh(abdGeo, skinMat('#ffffff', abdTex, { roughness: 0.6, clearcoat: 0.3, sheen: 0.4, sheenColor: '#d6b48a' })); abd.position.set(0, Y - 0.04, -0.15); abd.rotation.x = -0.1;
  // الثغور التنفسية على جانبي البطن (بنفس إحداثيات البطن)
  const spir = new THREE.Group(), spM = glossy('#fde047', { emissive: C('#ca8a04'), emissiveIntensity: 0.5 });
  spir.position.copy(abd.position); spir.rotation.copy(abd.rotation);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -0.5 + i * 0.1, r = a < -0.3 ? 0.1 + (a + 0.62) / 0.32 * 0.05 : 0.15; const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), spM); d.position.set(s * r * 0.97, 0.02, a); spir.add(d); }
  // الأجنحة الأربعة
  const wings = new THREE.Group(), wl = [];
  const foreGeo = wingShape([[0, 0], [0.4, 0.5], [1.2, 0.95], [1.75, 0.85], [1.9, 0.6], [1.65, 0.05], [1.2, -0.1], [0.8, -0.15], [0.3, -0.12], [0, -0.05]]);
  const hindGeo = wingShape([[0, -0.08], [0.6, -0.1], [1.35, -0.2], [1.3, -0.65], [1.2, -1.15], [0.6, -1.3], [0.35, -1.05], [0.15, -0.7], [0.05, -0.4], [0, -0.15]]);
  uvFromBox(foreGeo); uvFromBox(hindGeo);
  const wm = tx => mat('#ffffff', { map: tx, emissiveMap: tx, emissive: C('#ffffff'), emissiveIntensity: 0.28, side: THREE.DoubleSide, roughness: 0.7, clearcoat: 0.05 });
  const fM = wm(wingTex(true)), hM = wm(wingTex(false));
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * 0.12, Y + 0.08, 0.38);
    const f = new THREE.Mesh(foreGeo, fM), hw = new THREE.Mesh(hindGeo, hM);
    for (const m of [f, hw]) { m.rotation.x = Math.PI / 2; if (s < 0) m.scale.x = -1; pivot.add(m); }
    f.position.z = 0.05; wings.add(pivot); wl.push({ pivot, s });
  }
  // الأرجل الست من الصدر
  const legs = new THREE.Group(), legM = glossy('#1f2937');
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const p0 = V(s * 0.1, Y - 0.15, 0.55 - i * 0.16), yaw = s > 0 ? 0.9 - i * 0.6 : Math.PI - 0.9 + i * 0.6;
    legs.add(arthLeg(p0, yaw, 0.62, legM, 0.022, { rise: 0.3, foot: Y - 0.66 }));
  }
  // زهرة يقف عليها
  const flower = new THREE.Group(), petM = mat('#f472b6', { roughness: 0.5, sheen: 0.7, sheenColor: C('#fdf2f8'), side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12), petM); p.scale.set(1.6, 0.08, 0.55); const a = i / 10 * Math.PI * 2; p.position.set(Math.cos(a) * 0.75, Y - 0.8, Math.sin(a) * 0.75); p.rotation.y = -a; p.rotation.z = 0.15; flower.add(p); }
  const ctr = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16), skinMat('#facc15', spotsTex('#eab308', ['#a16207', '#fde047'], 600, [2, 5]), { roughness: 0.8 })); ctr.scale.set(1, 0.25, 1); ctr.position.y = Y - 0.76; flower.add(ctr);
  const stem = limb([V(0, Y - 0.8, 0), V(0.1, Y - 1.2, 0), V(0, GY, 0.1)], 0.07, mat('#16a34a'), { taper: 0 }); flower.add(stem);
  g.add(head, ant, prob, thorax, abd, spir, wings, legs); shadowAll(g); shadowAll(flower);
  g.rotation.y = -0.6;
  const fl = new THREE.Group(); fl.add(flower); fl.rotation.y = -0.6;
  return {
    parts: [
      { key: 'bt_head', obj: head, anchor: V(0, 0.15, 0) },
      { key: 'bt_ant', obj: ant, anchor: V(0.38, Y + 0.85, 1.45) },
      { key: 'bt_prob', obj: prob, anchor: V(0, Y - 0.12, 0.95) },
      { key: 'bt_thorax', obj: thorax, anchor: V(0, 0.2, 0) },
      { key: 'bt_abd', obj: abd, anchor: V(0, 0.1, -0.5) },
      { key: 'bt_spir', obj: spir, anchor: V(0.15, 0.02, -0.3) },
      { key: 'bt_wings', obj: wings, anchor: V(-1.3, Y + 0.5, 0.6) },
      { key: 'bt_legs', obj: legs, anchor: V(0.5, Y - 0.55, 0.6) },
    ],
    extra: [g, fl],
    camera: [1.8, 3.2, 5.0], target: [0, -0.4, 0.2],
    frame(dt, t) { const f = 0.42 + Math.sin(t * 1.8) * 0.32; for (const w of wl) w.pivot.rotation.z = w.s * f; ant.rotation.x = Math.sin(t * 1.3) * 0.03; },
  };
}

export const MODELS = [
  { id: 'clam', name: 'المحار', build: clam },
  { id: 'octopus', name: 'الأخطبوط', build: octopus },
  { id: 'leech', name: 'العلق', build: leech },
  { id: 'crab', name: 'السرطان', build: crab },
  { id: 'butterfly', name: 'الفراشة', build: butterfly },
];
