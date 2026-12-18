// =====================================================================
// معرض الأنواع — اللافقاريات (7-1): قنديل البحر، شقائق النعمان، المرجان، البلاناريا
// المعلومات مأخوذة من المذكرة (صفحات 13–15)
// =====================================================================
import { THREE, V, C, mat, canvasTex, rng, lathe, loft, limb, wobble, skinTex, ringsTex, skinMat, jellyMat, seabed, shadowAll, ss } from './kit.js';
import { cutZ } from '../../core/fauna.js';

const CN = { text: 'اللاسعات (الجوفمعويات)', kind: 'info' };
export const INFO = {
  // قنديل البحر
  jf_bell: { name: 'المظلة (الجرس)', func: 'جسم أجوف هلامي يتكوّن من طبقتين من الخلايا؛ ينقبض فيدفع الماء ويتحرك القنديل.', desc: 'قنديل البحر من شعبة اللاسعات: أجسامها مجوفة ولها تماثل شعاعي.', tags: [CN, 'تماثل شعاعي'] },
  jf_tent: { name: 'اللوامس', func: 'تلتقط الفريسة وتدفعها نحو الفم.', tags: [CN] },
  jf_sting: { name: 'الخلايا اللاسعة', func: 'تخدّر الفريسة أو تشلّها، وتدافع بها عن نفسها؛ ومنها جاء اسم الشعبة «اللاسعات».', tags: [CN, { text: 'لا تلمسه!', kind: 'warn' }] },
  jf_arms: { name: 'الأذرع الفموية', func: 'تحيط بالفم وتنقل الغذاء الملتقَط إليه.', tags: [CN] },
  jf_cavity: { name: 'التجويف الهضمي', func: 'تبطّنه الطبقة الداخلية من الخلايا، ويُهضم فيه الغذاء. للتجويف فتحة واحدة هي الفم.', tags: [CN] },
  jf_gonad: { name: 'الغدد التناسلية', func: 'تُنتج البويضات والحيوانات المنوية؛ يحدث إخصاب خارجي في الماء فيتكوّن فرد جديد (تكاثر جنسي).', tags: [CN, 'تكاثر جنسي'] },
  jf_nerve: { name: 'الشبكة العصبية', func: 'شبكة من الخلايا العصبية تنتشر في الجسم كله، وليس لها دماغ.', tags: [CN] },
  // شقائق النعمان
  an_tent: { name: 'اللوامس', func: 'حلقات من اللوامس حول الفم تلتقط الأسماك الصغيرة والفرائس.', tags: [CN] },
  an_sting: { name: 'الخلايا اللاسعة', func: 'تنتشر على اللوامس، تخدّر الفريسة وتحمي الحيوان من أعدائه.', tags: [CN, { text: 'لاسعة', kind: 'warn' }] },
  an_mouth: { name: 'الفم (القرص الفموي)', func: 'الفتحة الوحيدة للتجويف الهضمي: يدخل منها الغذاء وتخرج منها الفضلات.', tags: [CN] },
  an_column: { name: 'الجسم الأسطواني (العمود)', func: 'جسم أجوف جداره طبقتان من الخلايا: خارجية وداخلية.', tags: [CN] },
  an_cavity: { name: 'التجويف الهضمي', func: 'تبطنه الطبقة الداخلية ويُهضم فيه الغذاء.', tags: [CN] },
  an_base: { name: 'القرص القاعدي', func: 'يُثبّت شقائق النعمان على الصخور في قاع البحر.', tags: [CN] },
  // المرجان
  co_polyp: { name: 'البوليب المرجاني', func: 'حيوان لاسع صغير جداً يشبه شقائق النعمان، يعيش مع آلاف البوليبات معاً في مستعمرة.', tags: [CN] },
  co_tent: { name: 'لوامس البوليب', func: 'تحمل خلايا لاسعة تلتقط بها البوليبات غذاءها من الماء.', tags: [CN] },
  co_skel: { name: 'الهيكل الجيري', func: 'تبنيه البوليبات تحتها ليحميها ويدعمها، وتتراكم الهياكل فتكوّن الشعاب المرجانية.', tags: [CN] },
  // البلاناريا
  pl_body: { name: 'الجسم المفلطح', func: 'جسم طويل مفلطح متماثل جانبياً؛ ولهذا سُمّيت الشعبة «الديدان المفلطحة».', desc: 'البلاناريا دودة مفلطحة تعيش حرة في الماء العذب، بعكس الدودة الشريطية المتطفلة.', tags: [{ text: 'الديدان المفلطحة', kind: 'info' }, 'تماثل جانبي'] },
  pl_layers: { name: 'طبقات الجسم الثلاث', func: 'يتكوّن جسم الديدان المفلطحة من ثلاث طبقات من الأنسجة (خارجية ووسطى وداخلية). استخدم «مقطع» لرؤيتها.', tags: [{ text: 'الديدان المفلطحة', kind: 'info' }] },
  pl_head: { name: 'الرأس', func: 'في مقدمة الجسم؛ وجود رأس وذيل من علامات التماثل الجانبي.', tags: [{ text: 'الديدان المفلطحة', kind: 'info' }] },
  pl_eyes: { name: 'البقعتان العينيتان', func: 'تحسّان بالضوء، فتساعدان الدودة الحرة على الحركة والبحث عن مكان مناسب.', tags: [{ text: 'الديدان المفلطحة', kind: 'info' }] },
  pl_pharynx: { name: 'البلعوم', func: 'أنبوب يخرج من أسفل الجسم تتغذى به البلاناريا لأنها تعيش حرة، بعكس الدودة الشريطية الطفيلية التي لا تمتلك جهازاً هضمياً.', tags: [{ text: 'الديدان المفلطحة', kind: 'info' }] },
};

// ------------------------------------------------------------ helpers
/** شبكة عصبية مرسومة (خطوط متصلة بين نقاط عشوائية) لخريطة شفافة */
function netTex(color = '#7dd3fc') {
  const R = rng(7);
  return canvasTex(512, 512, (c, w, h) => {
    const pts = Array.from({ length: 140 }, () => [R() * w, R() * h]);
    c.strokeStyle = color; c.lineWidth = 2.2; c.lineCap = 'round';
    for (const p of pts) {
      const near = pts.map(q => [q, Math.hypot(q[0] - p[0], q[1] - p[1])]).filter(x => x[1] > 0).sort((a, b) => a[1] - b[1]).slice(0, 3);
      for (const [q] of near) { c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); }
    }
    c.fillStyle = '#e0f2fe'; for (const p of pts) { c.beginPath(); c.arc(p[0], p[1], 4, 0, 7); c.fill(); }
  });
}
/** طيّات متموجة على أنبوب (أذرع فموية، حواف) */
function ruffle(mesh, seg, radial, amp = 0.6, freq = 3) {
  const pos = mesh.geometry.attributes.position, curve = mesh.userData.curve, c = new THREE.Vector3(), v = new THREE.Vector3();
  const n = radial + 1;
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, c);
    for (let j = 0; j < n; j++) {
      const idx = i * n + j; v.fromBufferAttribute(pos, idx).sub(c);
      const k = 1 + amp * Math.max(0, Math.sin(j / radial * Math.PI * 2 * 2)) * (0.6 + 0.4 * Math.sin(i * freq * 0.35));
      v.multiplyScalar(k).add(c); pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  mesh.geometry.computeVertexNormals();
}
const glow = (color, ei = 0.35, o = {}) => mat(color, Object.assign({ emissive: C(color), emissiveIntensity: ei, roughness: 0.35, clearcoat: 0.6 }, o));

// ============================================================ قنديل البحر
function jellyfish() {
  const g = new THREE.Group(); g.position.y = 0.35;
  const bell = new THREE.Group(); g.add(bell);
  // المظلة: جدار سميك (سطح خارجي ينحني عند الحافة إلى سطح داخلي)
  const prof = [[0, 1.08], [0.55, 1.02], [1.02, 0.8], [1.33, 0.42], [1.46, 0.06], [1.4, -0.04], [1.24, 0.08], [0.88, 0.38], [0.4, 0.55], [0, 0.6]];
  const bellGeo = lathe(prof, 72, 90);
  const bellTex = canvasTex(256, 512, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f5d0fe'); gr.addColorStop(0.45, '#c4b5fd'); gr.addColorStop(0.55, '#a78bfa'); gr.addColorStop(1, '#e9d5ff');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * w / 16, 0); c.lineTo(i * w / 16, h * 0.55); c.stroke(); }
  });
  const bellMesh = new THREE.Mesh(bellGeo, jellyMat('#c4b5fd', 0.5, { glow: '#8b5cf6', gi: 0.22, extra: { map: bellTex } }));
  // نتوءات الحافة
  const rimGeo = new THREE.SphereGeometry(0.06, 12, 8), rimM = jellyMat('#e9d5ff', 0.7, { glow: '#c084fc', gi: 0.4 });
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; const s = new THREE.Mesh(rimGeo, rimM); s.position.set(Math.cos(a) * 1.43, -0.02, Math.sin(a) * 1.43); bellMesh.add(s); }
  bell.add(bellMesh);
  // الشبكة العصبية (طبقة داخل جدار المظلة)
  const netGeo = lathe(prof.slice(0, 6).map(([r, y]) => [r * 0.965, y - 0.03]), 72, 60);
  const net = new THREE.Mesh(netGeo, mat('#38bdf8', { map: netTex('#7dd3fc'), transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, emissive: C('#0ea5e9'), emissiveIntensity: 0.6, depthWrite: false }));
  net.material.map.repeat.set(3, 1.2); bell.add(net);
  // التجويف الهضمي + قنوات شعاعية
  const cavity = new THREE.Group(); bell.add(cavity);
  const sac = new THREE.Mesh(new THREE.SphereGeometry(0.46, 40, 24), jellyMat('#fde68a', 0.65, { glow: '#f59e0b', gi: 0.2 })); sac.scale.set(1, 0.32, 1); sac.position.y = 0.66; cavity.add(sac);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; cavity.add(limb([V(Math.cos(a) * 0.3, 0.62, Math.sin(a) * 0.3), V(Math.cos(a) * 0.8, 0.52, Math.sin(a) * 0.8), V(Math.cos(a) * 1.25, 0.2, Math.sin(a) * 1.25), V(Math.cos(a) * 1.4, 0.02, Math.sin(a) * 1.4)], 0.02, sac.material, { taper: 0.2 })); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.016, 8, 96), sac.material); ring.rotation.x = Math.PI / 2; ring.position.y = 0.03; cavity.add(ring);
  // الغدد التناسلية: أربع حدوات وردية
  const gonads = new THREE.Group(); bell.add(gonads);
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 + Math.PI / 4;
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 14, 40, Math.PI * 1.45), glow('#f472b6', 0.4));
    t.rotation.x = Math.PI / 2; t.rotation.z = a + Math.PI * 0.27; t.position.set(Math.cos(a) * 0.42, 0.74, Math.sin(a) * 0.42); t.scale.z = 0.7; gonads.add(t);
  }
  // الفم + الأذرع الفموية المتموجة
  const mouth = new THREE.Mesh(lathe([[0.001, 0.62], [0.16, 0.58], [0.2, 0.42], [0.13, 0.3], [0.05, 0.27]], 32, 30), glow('#f0abfc', 0.25)); bell.add(mouth);
  const arms = new THREE.Group();
  const armM = jellyMat('#f5d0fe', 0.8, { glow: '#e879f9', gi: 0.3 });
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, dx = Math.cos(a), dz = Math.sin(a);
    const pts = [0, 1, 2, 3, 4, 5].map(i => V(dx * (0.1 + i * 0.05) + Math.sin(i * 1.3 + k) * 0.08, 0.32 - i * 0.36, dz * (0.1 + i * 0.05) + Math.cos(i * 1.1 + k) * 0.08));
    const m = limb(pts, 0.085, armM, { seg: 60, radial: 16, taper: 0.55 }); ruffle(m, 60, 16, 0.9, 3); arms.add(m);
  }
  g.add(arms);
  // اللوامس الطويلة الرفيعة + الخلايا اللاسعة على امتدادها
  const tents = new THREE.Group(), stings = [];
  const tm = mat('#fbcfe8', { transparent: true, opacity: 0.85, emissive: C('#f472b6'), emissiveIntensity: 0.25, roughness: 0.3, clearcoat: 0.8 });
  const R = rng(11);
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2, r = 1.36, len = 1.6 + R() * 0.45;
    const pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6; pts.push(V(Math.cos(a) * (r - t * 0.25) + Math.sin(t * 5 + i) * 0.06 * t, -0.02 - t * len, Math.sin(a) * (r - t * 0.25) + Math.cos(t * 4 + i) * 0.06 * t)); }
    const tube = limb(pts, 0.022, tm, { seg: 40, radial: 6, taper: 0.7 }); tents.add(tube);
    for (let j = 1; j < 12; j++) { const p = tube.userData.curve.getPointAt(j / 12 + (R() - 0.5) * 0.03); p.x += (R() - 0.5) * 0.03; p.z += (R() - 0.5) * 0.03; stings.push(p); }
  }
  g.add(tents);
  const sting = new THREE.InstancedMesh(new THREE.SphereGeometry(0.019, 8, 6), glow('#ef4444', 0.6), stings.length);
  const M = new THREE.Matrix4(); stings.forEach((p, i) => { M.makeTranslation(p.x, p.y, p.z); sting.setMatrixAt(i, M); });
  g.add(sting);
  shadowAll(g);
  return {
    parts: [
      { key: 'jf_bell', obj: bellMesh, shell: true, anchor: V(-0.6, 1.0, 0.5) },
      { key: 'jf_nerve', obj: net, anchor: V(0.9, 0.8, 0.4) },
      { key: 'jf_gonad', obj: gonads, anchor: V(0.3, 0.78, 0.3) },
      { key: 'jf_cavity', obj: cavity, anchor: V(-0.2, 0.66, 0) },
      { key: 'jf_arms', obj: arms, anchor: V(0.1, -0.8, 0.2) },
      { key: 'jf_tent', obj: tents, anchor: V(1.2, -1.0, 0.3) },
      { key: 'jf_sting', obj: sting, anchor: V(-1.25, -0.6, 0.3) },
    ],
    extra: [g],
    cut: { plane: cutZ(), keys: ['jf_bell', 'jf_nerve'] },
    camera: [0.6, 2.2, 6.6], target: [0, 0.1, 0],
    frame(dt, t) {
      const s = Math.sin(t * 2.2), p = Math.max(0, s);
      bell.scale.set(1 + 0.06 * s, 1 - 0.07 * p, 1 + 0.06 * s);
      g.position.y = 0.35 + Math.sin(t * 1.1) * 0.08 + p * 0.03;
      const sw = Math.sin(t * 1.3) * 0.05; tents.rotation.z = sw; sting.rotation.z = sw; arms.rotation.y = Math.sin(t * 0.7) * 0.15;
    },
  };
}

// ============================================================ شقائق النعمان
function anemone() {
  const g = new THREE.Group();
  const B = -1.6;
  // صخرة
  const rockGeo = wobble(new THREE.IcosahedronGeometry(1.1, 5), 0.12, 2.6, 3); rockGeo.scale(1.35, 0.5, 1.1);
  const rock = new THREE.Mesh(rockGeo, skinMat('#78716c', skinTex('#8b8178', { n: 3000, size: 5, dark: 'rgba(30,20,10,.2)' }), { roughness: 0.95, clearcoat: 0, bumpScale: 3 }));
  rock.position.y = B + 0.25; rock.receiveShadow = true;
  // العمود (الجسم الأسطواني)
  const colTex = canvasTex(256, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fb923c'); gr.addColorStop(1, '#c2410c'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(255,237,213,.45)'; c.lineWidth = 3; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(i * w / 24, 0); c.lineTo(i * w / 24, h); c.stroke(); }
    const R = rng(4); c.fillStyle = 'rgba(254,215,170,.7)'; for (let i = 0; i < 120; i++) { c.beginPath(); c.arc(R() * w, R() * h * 0.5, 2 + R() * 3, 0, 7); c.fill(); }
  });
  const Y0 = B + 0.62;
  const colProf = [[0.62, 0], [0.55, 0.15], [0.48, 0.55], [0.5, 0.95], [0.62, 1.2], [0.66, 1.28]];
  const colGeo = lathe(colProf.map(([r, y]) => [r, y + Y0]), 64, 60);
  const column = new THREE.Mesh(colGeo, skinMat('#ffffff', colTex, { bump: true, bumpScale: 1.2, roughness: 0.4, clearcoat: 0.6, side: THREE.DoubleSide }));
  // القرص القاعدي
  const base = new THREE.Mesh(lathe([[0.001, Y0 - 0.06], [0.72, Y0 - 0.05], [0.78, Y0 + 0.02], [0.6, Y0 + 0.06]], 64, 20), mat('#9a3412', { roughness: 0.6 }));
  // التجويف الهضمي (داخلي يظهر بالمقطع)
  const cavGeo = lathe([[0.001, Y0 + 0.12], [0.36, Y0 + 0.2], [0.38, Y0 + 0.9], [0.3, Y0 + 1.16], [0.08, Y0 + 1.22]], 48, 40);
  const cavity = new THREE.Mesh(cavGeo, mat('#fde68a', { roughness: 0.5, emissive: C('#f59e0b'), emissiveIntensity: 0.15, side: THREE.DoubleSide }));
  // القرص الفموي والفم
  const TOP = Y0 + 1.28;
  const disc = new THREE.Mesh(lathe([[0.001, TOP - 0.04], [0.12, TOP - 0.02], [0.5, TOP + 0.03], [0.66, TOP]], 64, 24), mat('#fed7aa', { roughness: 0.35, clearcoat: 0.8 }));
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 12, 32), mat('#9a3412')); lip.rotation.x = Math.PI / 2; lip.scale.set(1.6, 0.8, 1); lip.position.y = TOP - 0.01;
  const mouth = new THREE.Group(); mouth.add(disc, lip);
  // اللوامس: ثلاث حلقات
  const tents = new THREE.Group(), stings = [];
  const tTex = ringsTex('#f9a8d4', 'rgba(157,23,77,.45)', 18); tTex.center.set(0.5, 0.5); tTex.rotation = Math.PI / 2;
  const tMat = skinMat('#ffffff', tTex, { bump: false, roughness: 0.3, clearcoat: 0.9, extra: { emissive: C('#db2777'), emissiveIntensity: 0.12 } });
  const R = rng(21); let n = 0;
  for (const [cnt, r0, len, tilt] of [[24, 0.6, 1.0, 1.3], [18, 0.46, 0.9, 0.85], [12, 0.3, 0.7, 0.45]]) {
    for (let i = 0; i < cnt; i++) {
      const a = (i + (n % 2) * 0.5) / cnt * Math.PI * 2, dx = Math.cos(a), dz = Math.sin(a), L = len * (0.85 + R() * 0.3), tl = tilt + (R() - 0.5) * 0.2;
      const pts = []; for (let j = 0; j <= 5; j++) {
        const t = j / 5, out = r0 + Math.sin(tl) * L * t, up = TOP + Math.cos(tl) * L * t + Math.sin(t * Math.PI) * 0.22 - (tl > 1 ? t * t * 0.35 : 0);
        const sway = Math.sin(t * 3 + i) * 0.06 * t; pts.push(V(dx * out - dz * sway, up, dz * out + dx * sway));
      }
      const tb = limb(pts, 0.065, tMat, { seg: 28, radial: 10, taper: 0.8 }); tb.userData.a = a; tents.add(tb);
      for (let j = 2; j < 6; j++) stings.push(tb.userData.curve.getPointAt(j / 6));
    }
    n++;
  }
  const tip = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 8, 6), glow('#fef08a', 0.5), stings.length);
  const M = new THREE.Matrix4(); stings.forEach((p, i) => { M.makeTranslation(p.x, p.y, p.z); tip.setMatrixAt(i, M); });
  g.add(column, base, cavity, mouth, tents, tip); shadowAll(g);
  return {
    parts: [
      { key: 'an_column', obj: column, shell: true, anchor: V(0.5, Y0 + 0.6, 0.3) },
      { key: 'an_base', obj: base, anchor: V(0.7, Y0, 0.2) },
      { key: 'an_cavity', obj: cavity, anchor: V(0, Y0 + 0.6, 0) },
      { key: 'an_mouth', obj: mouth, anchor: V(0, TOP + 0.05, 0) },
      { key: 'an_tent', obj: tents, anchor: V(-1.1, TOP + 0.4, 0.4) },
      { key: 'an_sting', obj: tip, anchor: V(0.9, TOP + 0.7, 0.3) },
    ],
    extra: [g, rock],
    cut: { plane: cutZ(), keys: ['an_column', 'an_base'] },
    camera: [0.5, 3.4, 5.0], target: [0, -0.3, 0],
    frame(dt, t) { tents.children.forEach((tb, i) => { tb.rotation.y = Math.sin(t * 0.9 + i) * 0.015; }); tents.rotation.y = Math.sin(t * 0.6) * 0.05; tip.rotation.y = tents.rotation.y; },
  };
}

// ============================================================ المرجان
function coral() {
  const g = new THREE.Group(), B = -1.6, R = rng(5);
  const skelTex = skinTex('#f5efe3', { n: 5000, size: 2.5, dark: 'rgba(120,90,60,.25)', light: 'rgba(255,255,255,.4)' });
  const skelM = skinMat('#ffffff', skelTex, { roughness: 0.85, clearcoat: 0, bumpScale: 4 });
  const skel = new THREE.Group(), tips = [];
  function branch(p, dir, len, r, depth) {
    const q = p.clone().addScaledVector(dir, len);
    const mid = p.clone().lerp(q, 0.5).add(V((R() - 0.5) * 0.12, 0, (R() - 0.5) * 0.12));
    skel.add(limb([p, mid, q], r, skelM, { seg: 12, radial: 12, taper: 0.25 }));
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.78, 14, 10), skelM); cap.position.copy(q); skel.add(cap);
    if (depth === 0) { tips.push({ p: q, d: dir.clone() }); return; }
    const k = depth > 2 ? 2 : 2 + (R() < 0.5 ? 1 : 0);
    for (let i = 0; i < k; i++) {
      const nd = dir.clone().add(V((R() - 0.5) * 1.3, 0.25 + R() * 0.3, (R() - 0.5) * 1.3)).normalize();
      branch(q, nd, len * (0.72 + R() * 0.15), r * 0.74, depth - 1);
    }
    for (let i = 0; i < 4; i++) tips.push({ p: p.clone().lerp(q, 0.25 + i * 0.18), d: V(R() - 0.5, 0.6, R() - 0.5).normalize(), side: true });
  }
  const baseP = V(0, B + 0.25, 0);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; branch(baseP, V(Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5).normalize(), 0.95, 0.2, 3); }
  const foot = new THREE.Mesh(wobble(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), 0.05, 4), skelM); foot.scale.set(1.3, 0.5, 1.3); foot.position.copy(baseP).y -= 0.25;
  skel.add(foot);
  // البوليبات: جسم صغير + تاج من 8 لوامس على كل طرف
  const pM = glow('#f59e0b', 0.25, { roughness: 0.4 }), tM = glow('#fde047', 0.45, { transparent: true, opacity: 0.92 });
  const bodyG = new THREE.CylinderGeometry(0.045, 0.06, 0.1, 12); bodyG.translate(0, 0.05, 0);
  const tentG = new THREE.CapsuleGeometry(0.012, 0.09, 3, 6); tentG.translate(0, 0.055, 0);
  const pol = new THREE.InstancedMesh(bodyG, pM, tips.length), ten = new THREE.InstancedMesh(tentG, tM, tips.length * 8);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = V(1, 1, 1), up = V(0, 1, 0), P = V(0, 0, 0);
  const tentBase = [];
  tips.forEach((tp, i) => {
    Q.setFromUnitVectors(up, tp.d); const s = tp.side ? 1.25 : 1.75; S.setScalar(s);
    M.compose(tp.p, Q, S); pol.setMatrixAt(i, M);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2; Q2.setFromEuler(new THREE.Euler(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9)); Q2.premultiply(Q);
      P.set(Math.cos(a) * 0.04, 0.1, Math.sin(a) * 0.04).multiplyScalar(s).applyQuaternion(Q).add(tp.p);
      tentBase.push({ p: P.clone(), q: Q2.clone(), s });
      M.compose(P, Q2, S); ten.setMatrixAt(i * 8 + k, M);
    }
  });
  g.add(skel, pol, ten); shadowAll(g);
  return {
    parts: [
      { key: 'co_skel', obj: skel, anchor: V(0.15, B + 0.6, 0.2) },
      { key: 'co_polyp', obj: pol, anchor: tips[0].p.clone() },
      { key: 'co_tent', obj: ten, anchor: tips[Math.floor(tips.length / 2)].p.clone() },
    ],
    extra: [g, seabed(2.6, '#e9dcbc')],
    camera: [0.4, 1.9, 7.6], target: [0, 0.15, 0],
    frame(dt, t) {
      // اللوامس تنفتح وتنغلق ببطء كأنها تلتقط الغذاء
      const k = 0.75 + Math.sin(t * 1.4) * 0.25;
      tentBase.forEach((b, i) => { S.set(1, k, 1).multiplyScalar(b.s); M.compose(b.p, b.q, S); ten.setMatrixAt(i, M); });
      ten.instanceMatrix.needsUpdate = true;
    },
  };
}
// البلاناريا -----------------------------------------------------------
function planaria() {
  const g = new THREE.Group(); g.position.y = -1.26;
  // شكل ورقي مفلطح: الرأس مثلث بأذينات عند x السالبة
  const prof = [[0.0, 2.05], [0.18, 1.9], [0.34, 1.35], [0.42, 0.6], [0.47, 0], [0.44, -0.7], [0.32, -1.3], [0.2, -1.65], [0.08, -1.9], [0, -2.0]];
  const flat = x => 0.28; // سماكة نسبية
  const tex = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = '#6b4f3a'; c.fillRect(0, 0, w, h);
    const R = rng(3); for (let i = 0; i < 2400; i++) { c.fillStyle = R() < 0.6 ? 'rgba(40,25,15,.35)' : 'rgba(180,140,100,.25)'; c.beginPath(); c.arc(R() * w, R() * h, 1 + R() * 3, 0, 7); c.fill(); }
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(25,15,8,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
  });
  const P = prof.slice().reverse(); // من الذيل إلى الرأس (الرأس عند x السالبة)
  const outerGeo = loft(P, { segs: 64, steps: 140, back: () => flat(), belly: () => 0.16 });
  const outer = new THREE.Mesh(outerGeo, skinMat('#ffffff', tex, { roughness: 0.35, clearcoat: 0.9, bumpScale: 0.8 }));
  const midGeo = loft(P.map(([r, a]) => [r * 0.84, a * 0.97]), { segs: 48, steps: 120, back: () => flat() * 0.72, belly: () => 0.11 });
  const mid = new THREE.Mesh(midGeo, mat('#e9a77f', { roughness: 0.5 }));
  const inGeo = loft(P.map(([r, a]) => [r * 0.6, a * 0.92]), { segs: 40, steps: 100, back: () => flat() * 0.5, belly: () => 0.07 });
  const inner = new THREE.Mesh(inGeo, mat('#f6d365', { roughness: 0.5, emissive: C('#f59e0b'), emissiveIntensity: 0.08 }));
  const layers = new THREE.Group(); layers.add(mid, inner);
  // الرأس: غطاء مقدمة الجسم بأذينتين بارزتين على الجانبين
  const headGeo = loft([[0, 1.3], [0.4, 1.42], [0.41, 1.55], [0.24, 1.85], [0.12, 2.0], [0, 2.09]], { segs: 48, back: () => flat() * 1.12, belly: () => 0.19 });
  const head = new THREE.Mesh(headGeo, skinMat('#e7c9ae', tex, { roughness: 0.45, clearcoat: 0.6, side: THREE.DoubleSide }));
  // البقعتان العينيتان: كأس أسود بحافة بيضاء (النظرة الحولاء المميزة)
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), mat('#f8fafc', { roughness: 0.2, clearcoat: 1 })); w.scale.set(1, 0.45, 1.25);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), mat('#020617', { roughness: 0.1, clearcoat: 1 })); p.scale.set(1, 0.5, 1); p.position.set(0.012, 0.018, -s * 0.018);
    const e = new THREE.Group(); e.add(w, p); e.position.set(-1.62, 0.1, s * 0.12); eyes.add(e);
  }
  // البلعوم: أنبوب يخرج من منتصف البطن (يظهر من جانب الجسم)
  const phar = limb([V(0.1, -0.03, 0), V(0, -0.07, 0.2), V(-0.15, -0.06, 0.42), V(-0.3, -0.04, 0.56)], 0.06, mat('#f1c6a8', { roughness: 0.35, clearcoat: 0.6 }), { taper: 0.2, seg: 30, radial: 16 });
  const lipRing = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.016, 8, 20), phar.material); lipRing.position.set(-0.3, -0.04, 0.56);
  lipRing.quaternion.setFromUnitVectors(V(0, 0, 1), phar.userData.curve.getTangentAt(1)); phar.add(lipRing);
  g.add(outer, head, layers, eyes, phar);
  shadowAll(g);
  const holder = new THREE.Group(); holder.add(g); holder.rotation.y = -0.5;
  // سطح حجر رطب
  const stone = new THREE.Mesh(wobble(new THREE.CylinderGeometry(2.4, 2.6, 0.3, 64, 2), 0.04, 3), skinMat('#6b7280', skinTex('#7c8591', { n: 2500 }), { roughness: 0.55, clearcoat: 0.6 })); stone.position.y = -1.48; stone.receiveShadow = true;
  return {
    parts: [
      { key: 'pl_body', obj: outer, shell: true, anchor: V(0.6, 0.12, 0.2) },
      { key: 'pl_head', obj: head, anchor: V(0.3, 0.12, 0.25) },
      { key: 'pl_eyes', obj: eyes, anchor: V(-1.62, 0.12, 0.12) },
      { key: 'pl_layers', obj: layers, anchor: V(0.9, 0.05, 0) },
      { key: 'pl_pharynx', obj: phar, anchor: V(-0.3, -0.04, 0.56) },
    ],
    extra: [holder, stone],
    cut: { plane: cutZ(), keys: ['pl_body', 'pl_head', 'pl_layers'] },
    camera: [0.5, 2.4, 5.2], target: [0, -1.2, 0],
    frame(dt, t) {
      // انزلاق بطيء بتموج خفيف
      g.position.x = Math.sin(t * 0.4) * 0.15; outer.rotation.x = Math.sin(t * 1.5) * 0.02;
    },
  };
}

export const MODELS = [
  { id: 'jelly', name: 'قنديل البحر', build: jellyfish },
  { id: 'anemone', name: 'شقائق النعمان', build: anemone },
  { id: 'coral', name: 'المرجان', build: coral },
  { id: 'planaria', name: 'البلاناريا', build: planaria },
];
