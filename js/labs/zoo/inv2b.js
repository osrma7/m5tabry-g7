// =====================================================================
// معرض الأنواع — اللافقاريات (7-2) ب: أم 44، ذوات الألف رجل، العقرب، قنفذ البحر، خيار البحر
// المعلومات من المذكرة (صفحة 18)
// =====================================================================
import { THREE, V, C, mat, canvasTex, rng, lathe, loft, limb, jointed, wobble, spotsTex, skinTex, ringsTex, scalesTex, skinMat, seabed, shadowAll } from './kit.js';
import { cutZ } from '../../core/fauna.js';

const GY = -1.58;
const MYR = { text: 'عديدات الأرجل', kind: 'info' }, ARA = { text: 'العنكبوتيات', kind: 'info' }, ECH = { text: 'شوكيات الجلد', kind: 'info' };
export const INFO = {
  // أم 44 (ذوات المائة رجل)
  ce_head: { name: 'الرأس', func: 'يحمل قرني استشعار طويلين، وزوجاً من المخالب السامة تقتل بها الفريسة؛ فهي حيوانات مفترسة.', tags: [MYR] },
  ce_ant: { name: 'قرنا الاستشعار', func: 'زائدتان مفصليتان طويلتان للإحساس بما حولها.', tags: [MYR] },
  ce_seg: { name: 'العُقل (القطع)', func: 'جسم طويل رفيع مكوّن من عُقل عديدة متكررة.', tags: [MYR] },
  ce_legs: { name: 'زوج أرجل في كل عقلة', func: 'تحمل كل عقلة زوجاً واحداً من الأرجل (زائدتين) — هذا ما يميّز ذوات المائة رجل مثل «أم 44».', tags: [MYR, { text: 'زوج واحد لكل عقلة', kind: 'ok' }] },
  // ذوات الألف رجل
  mi_head: { name: 'الرأس', func: 'يحمل قرني استشعار قصيرين؛ وهي تتغذى على النباتات.', tags: [MYR] },
  mi_seg: { name: 'العُقل الأسطوانية', func: 'جسم طويل أسطواني مكوّن من عُقل عديدة يغطيها هيكل خارجي صلب.', tags: [MYR] },
  mi_legs: { name: 'زوجا أرجل في كل عقلة', func: 'تحمل كل عقلة زوجين من الأرجل (أربع زوائد) — هذا ما يميّز ذوات الألف رجل.', tags: [MYR, { text: 'زوجان لكل عقلة', kind: 'ok' }] },
  // العقرب
  sc_ceph: { name: 'الرأس صدر', func: 'المنطقة الأمامية من جسم العنكبوتيات، يتصل بها أربعة أزواج من الأرجل المفصلية.', tags: [ARA] },
  sc_claws: { name: 'الملامس الكلّابية', func: 'زائدتان قويتان قرب الفم يمسك بهما العقرب فريسته؛ فهو حيوان مفترس.', tags: [ARA] },
  sc_legs: { name: 'أربعة أزواج من الأرجل', func: 'ثماني أرجل مفصلية للمشي تتصل بالرأس صدر. العنكبوتيات لا تحمل أجنحة.', tags: [ARA, { text: '8 أرجل', kind: 'ok' }] },
  sc_abd: { name: 'البطن', func: 'المنطقة الثانية من جسم العنكبوتيات.', tags: [ARA] },
  sc_tail: { name: 'الذيل والإبرة السامة', func: 'ينتهي بإبرة يحقن بها السم ليشلّ حركة الفريسة أو يدافع عن نفسه.', tags: [ARA, { text: 'سام — لا تقترب', kind: 'warn' }] },
  // قنفذ البحر
  su_spines: { name: 'الأشواك', func: 'أشواك ذات أطوال مختلفة تغطي الجسم من الخارج لحمايته.', tags: [ECH] },
  su_feet: { name: 'الأقدام الأنبوبية', func: 'يتحرك بها قنفذ البحر ويلتصق بالصخور.', tags: [ECH] },
  su_test: { name: 'الهيكل الداخلي (الصفائح)', func: 'جهاز هيكلي داخلي على شكل صفائح شبه عظمية. استخدم «مقطع» لرؤيته من الداخل.', tags: [ECH] },
  su_mouth: { name: 'الفم', func: 'في الأسفل؛ وليس لشوكيات الجلد رأس أو دماغ، ولها جهاز عصبي بسيط.', tags: [ECH] },
  // خيار البحر
  cu_body: { name: 'الجسم', func: 'جسم طري متماثل شعاعياً من شوكيات الجلد، ليس له رأس أو دماغ.', tags: [ECH] },
  cu_tent: { name: 'اللوامس الفموية', func: 'تحيط بالفم وتجمع الغذاء: تصفية الغذاء من الماء والتغذي على المواد المتحللة.', tags: [ECH] },
  cu_feet: { name: 'الأقدام الأنبوبية', func: 'صفوف من الأقدام الأنبوبية على البطن يتحرك بها ببطء على القاع.', tags: [ECH] },
  cu_bumps: { name: 'النتوءات الشوكية', func: 'نتوءات على الجلد؛ فالشوكيات لها أشواك ذات أطوال مختلفة.', tags: [ECH] },
};

const glossy = (c, o = {}) => mat(c, Object.assign({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15 }, o));
const inst = (geo, m, items) => {
  const im = new THREE.InstancedMesh(geo, m, items.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(1, 1, 1), up = V(0, 1, 0);
  items.forEach((it, i) => { Q.setFromUnitVectors(up, it.n.clone().normalize()); if (it.s3) S.copy(it.s3); else S.setScalar(it.s ?? 1); M.compose(it.p, Q, S); im.setMatrixAt(i, M); });
  im.castShadow = true; return im;
};

// ------------------------------------------------------------ جسم مقسّم على منحنى + أرجل
function segmentedCrawler(o) {
  const { n, curve, radius, segM, legM, pairs, legLen, flat = 1 } = o;
  const segs = new THREE.Group(), legs = new THREE.Group(), frames = [];
  for (let i = 0; i < n; i++) {
    const t = 0.06 + (i + 0.5) / n * 0.92, p = curve.getPointAt(t), tg = curve.getTangentAt(t);
    const side = V(0, 1, 0).cross(tg).normalize();
    const r = radius(i / (n - 1));
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), segM);
    s.scale.set(r, r * flat, curve.getLength() * 0.92 / n * 0.62); s.position.copy(p); s.lookAt(p.clone().add(tg)); segs.add(s);
    frames.push({ p, tg, side, r });
    for (let k = 0; k < pairs; k++) for (const sd of [-1, 1]) {
      const off = (k - (pairs - 1) / 2) * curve.getLength() / n * 0.42;
      const p0 = p.clone().addScaledVector(tg, off).addScaledVector(side, sd * r * 0.8); p0.y -= r * flat * 0.3;
      const dir = side.clone().multiplyScalar(sd).addScaledVector(tg, -0.25).normalize();
      const L = legLen;
      const p1 = p0.clone().addScaledVector(dir, L * 0.45); p1.y += L * 0.22;
      const p2 = p0.clone().addScaledVector(dir, L * 0.85); p2.y = GY + 0.02;
      legs.add(jointed([p0, p1, p2], o.legR, legM, { taper: 0.5 }));
    }
  }
  return { segs, legs, frames };
}

// ============================================================ أم 44
function centipede() {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 10; i++) { const x = 2.4 - i * 0.48; pts.push(V(x, GY + 0.2, Math.sin(i * 0.8) * 0.45)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const segM = skinMat('#ffffff', spotsTex('#92400e', ['#451a03', '#b45309'], 200, [2, 6], { speck: true }), { roughness: 0.3, clearcoat: 0.9, bumpScale: 1 });
  const legM = glossy('#f59e0b');
  const { segs, legs } = segmentedCrawler({ n: 22, curve, radius: t => 0.17 - Math.abs(t - 0.4) * 0.05, segM, legM, pairs: 1, legLen: 0.75, flat: 0.55, legR: 0.025 });
  // الرأس: قرب بداية المنحنى (t صغير) — المخالب السامة وقرنا الاستشعار
  const hp = curve.getPointAt(0.03), htg = curve.getTangentAt(0.03).negate(), hside = V(0, 1, 0).cross(htg).normalize();
  const head = new THREE.Group();
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 18), skinMat('#ffffff', spotsTex('#7c2d12', ['#451a03'], 120, [2, 5]), { roughness: 0.3, clearcoat: 0.9 })); hm.scale.set(1, 0.55, 1.05); hm.position.copy(hp); head.add(hm);
  for (const s of [-1, 1]) {
    const base = hp.clone().addScaledVector(htg, 0.12).addScaledVector(hside, s * 0.1); base.y -= 0.04;
    head.add(limb([base, base.clone().addScaledVector(htg, 0.12).addScaledVector(hside, s * 0.12), base.clone().addScaledVector(htg, 0.2).addScaledVector(hside, -s * 0.02)], 0.03, glossy('#1c0a00'), { taper: 0.8, seg: 12, radial: 8 }));
  }
  const ant = new THREE.Group();
  for (const s of [-1, 1]) { const b = hp.clone().addScaledVector(htg, 0.15).addScaledVector(hside, s * 0.06); b.y += 0.04; ant.add(limb([b, b.clone().addScaledVector(htg, 0.5).addScaledVector(hside, s * 0.35).add(V(0, 0.25, 0)), b.clone().addScaledVector(htg, 0.9).addScaledVector(hside, s * 0.75).add(V(0, 0.15, 0))], 0.018, legM, { taper: 0.75, seg: 30, radial: 6 })); }
  g.add(segs, legs, head, ant); shadowAll(g);
  return {
    parts: [
      { key: 'ce_head', obj: head, anchor: hp.clone().add(V(0, 0.15, 0)) },
      { key: 'ce_ant', obj: ant, anchor: hp.clone().addScaledVector(htg, 0.7).add(V(0, 0.3, 0)) },
      { key: 'ce_seg', obj: segs, anchor: curve.getPointAt(0.5).add(V(0, 0.15, 0)) },
      { key: 'ce_legs', obj: legs, anchor: curve.getPointAt(0.7).add(V(0, -0.1, 0.6)) },
    ],
    extra: [g, seabed(3.0, '#d6c39a', { spot: ['#a08a5f', '#efe2c4'] })],
    camera: [0.4, 3.2, 4.6], target: [0, -1.3, 0],
    frame(dt, t) { legs.position.x = 0; legs.children.forEach((l, i) => { l.position.y = Math.max(0, Math.sin(t * 8 - i * 0.7)) * 0.03; }); },
  };
}

// ============================================================ ذوات الألف رجل
function millipede() {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 12; i++) { const a = i / 12; pts.push(V(2.0 - a * 3.6, GY + 0.26, Math.sin(a * 5) * 0.5)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const segM = skinMat('#ffffff', spotsTex('#292524', ['#57534e', '#0c0a09'], 120, [2, 4]), { roughness: 0.22, clearcoat: 1, bumpScale: 0.6 });
  const legM = glossy('#d6a35c');
  const { segs, legs } = segmentedCrawler({ n: 30, curve, radius: t => 0.2 - Math.max(0, t - 0.85) * 0.5, segM, legM, pairs: 2, legLen: 0.34, flat: 1, legR: 0.02 });
  // أشرطة حمراء على جوانب كل عقلة
  const bandM = glossy('#b91c1c'), bandG = new THREE.TorusGeometry(1, 0.08, 6, 24);
  for (const s of [...segs.children]) { const b = new THREE.Mesh(bandG, bandM); b.scale.copy(s.scale); b.position.copy(s.position); b.quaternion.copy(s.quaternion); segs.add(b); }
  const hp = curve.getPointAt(0.02), htg = curve.getTangentAt(0.02).negate(), hside = V(0, 1, 0).cross(htg).normalize();
  const head = new THREE.Group();
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.21, 28, 18), segM); hm.position.copy(hp); hm.scale.set(1, 0.9, 1); head.add(hm);
  for (const s of [-1, 1]) {
    const b = hp.clone().addScaledVector(htg, 0.16).addScaledVector(hside, s * 0.08);
    head.add(jointed([b, b.clone().addScaledVector(htg, 0.12).addScaledVector(hside, s * 0.08).add(V(0, 0.08, 0)), b.clone().addScaledVector(htg, 0.24).addScaledVector(hside, s * 0.14).add(V(0, -0.02, 0))], 0.022, glossy('#44403c'), { taper: 0.2 }));
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), glossy('#000')); e.position.copy(hp).addScaledVector(htg, 0.14).addScaledVector(hside, s * 0.12).add(V(0, 0.08, 0)); head.add(e);
  }
  g.add(segs, legs, head); shadowAll(g);
  return {
    parts: [
      { key: 'mi_head', obj: head, anchor: hp.clone().add(V(0, 0.25, 0)) },
      { key: 'mi_seg', obj: segs, anchor: curve.getPointAt(0.5).add(V(0, 0.25, 0)) },
      { key: 'mi_legs', obj: legs, anchor: curve.getPointAt(0.65).add(V(0, -0.15, 0.4)) },
    ],
    extra: [g, seabed(3.0, '#7c5a3c', { spot: ['#5b4029', '#9a7552'] })],
    camera: [0.4, 2.8, 4.6], target: [0, -1.3, 0],
    frame(dt, t) { legs.children.forEach((l, i) => { l.position.y = Math.max(0, Math.sin(t * 6 - i * 0.35)) * 0.025; }); },
  };
}

// ============================================================ العقرب
function scorpion() {
  const g = new THREE.Group(), Y = GY + 0.42;
  const tex = spotsTex('#b45309', ['#78350f', '#d97706', '#fbbf24'], 260, [2, 7], { speck: true });
  const bodyM = skinMat('#ffffff', tex, { roughness: 0.3, clearcoat: 0.9, bumpScale: 1.5 });
  const darkM = glossy('#78350f');
  // الرأس صدر
  const ceph = new THREE.Group();
  const cm = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 24), bodyM); cm.scale.set(0.95, 0.42, 1.1); cm.position.set(0, Y, 0.85); ceph.add(cm);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), glossy('#0a0a0a')); e.position.set(s * 0.06, Y + 0.17, 1.0); ceph.add(e); }
  // البطن: سبع حلقات عريضة
  const abd = new THREE.Group();
  for (let i = 0; i < 7; i++) { const w = 0.46 - Math.abs(i - 2) * 0.035 - Math.max(0, i - 4) * 0.06; const s = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), bodyM); s.scale.set(w, 0.2, 0.15); s.position.set(0, Y + 0.02, 0.48 - i * 0.18); abd.add(s); }
  // الذيل: خمس قطع تلتف للأعلى والأمام + الإبرة السامة
  const tailC = new THREE.CatmullRomCurve3([V(0, Y + 0.04, -0.72), V(0, Y + 0.35, -1.2), V(0, Y + 1.05, -1.35), V(0, Y + 1.55, -0.95), V(0, Y + 1.6, -0.5)]);
  const tail = new THREE.Group();
  for (let i = 0; i < 5; i++) { const t = (i + 0.5) / 5.6, p = tailC.getPointAt(t), tg = tailC.getTangentAt(t); const s = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), bodyM); s.scale.set(0.13 - i * 0.008, 0.12 - i * 0.006, tailC.getLength() / 5.6 * 0.6); s.position.copy(p); s.lookAt(p.clone().add(tg)); tail.add(s); }
  const tp = tailC.getPointAt(0.96), ttg = tailC.getTangentAt(0.96);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), glossy('#d97706')); bulb.scale.set(0.9, 0.9, 1.3); bulb.position.copy(tp); bulb.lookAt(tp.clone().add(ttg)); tail.add(bulb);
  const barbPts = [tp.clone().addScaledVector(ttg, 0.12), tp.clone().addScaledVector(ttg, 0.28).add(V(0, -0.05, 0)), tp.clone().addScaledVector(ttg, 0.33).add(V(0, -0.2, 0))];
  tail.add(limb(barbPts, 0.04, glossy('#1c0a00'), { taper: 0.95, seg: 16, radial: 8 }));
  // الملامس الكلّابية الأمامية
  const claws = new THREE.Group();
  for (const s of [-1, 1]) {
    claws.add(jointed([V(s * 0.25, Y, 1.1), V(s * 0.65, Y + 0.12, 1.35), V(s * 0.55, Y + 0.12, 1.75)], 0.06, bodyM, { taper: 0.1 }));
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.2, 28, 18), bodyM); palm.scale.set(0.75, 0.6, 1.3); palm.position.set(s * 0.5, Y + 0.12, 1.98); claws.add(palm);
    for (const [dx, dy, len] of [[0.06, 0.03, 0.34], [-0.05, -0.02, 0.3]]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.06, len, 12), darkM); f.rotation.x = Math.PI / 2; f.position.set(s * (0.47 + dx * s), Y + 0.12 + dy, 2.35); claws.add(f); }
  }
  // أربعة أزواج من الأرجل
  const legs = new THREE.Group();
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const p0 = V(s * 0.32, Y - 0.05, 0.98 - i * 0.16), yw = 0.55 - i * 0.42, yaw = s > 0 ? yw : Math.PI - yw, L = 0.95 + i * 0.07;
    const d = V(Math.cos(yaw), 0, Math.sin(yaw));
    legs.add(jointed([p0, p0.clone().addScaledVector(d, L * 0.35).add(V(0, 0.28, 0)), p0.clone().addScaledVector(d, L * 0.75).add(V(0, 0.12, 0)), (() => { const q = p0.clone().addScaledVector(d, L); q.y = GY + 0.02; return q; })()], 0.04, bodyM, { taper: 0.55 }));
  }
  g.add(ceph, abd, tail, claws, legs); shadowAll(g); g.rotation.y = -0.6;
  return {
    parts: [
      { key: 'sc_ceph', obj: ceph, anchor: V(0, Y + 0.22, 0.85) },
      { key: 'sc_abd', obj: abd, anchor: V(0, Y + 0.25, -0.1) },
      { key: 'sc_tail', obj: tail, anchor: tp.clone().add(V(0, 0.2, 0)) },
      { key: 'sc_claws', obj: claws, anchor: V(0.5, Y + 0.32, 1.98) },
      { key: 'sc_legs', obj: legs, anchor: V(-1.1, Y - 0.2, 0.7) },
    ],
    extra: [g, seabed(3.0, '#e7c9a0', { spot: ['#c9a476', '#f5e1c0'] })],
    camera: [2.2, 2.6, 4.6], target: [0, -0.9, 0.2],
    frame(dt, t) { tail.rotation.x = Math.sin(t * 1.2) * 0.04; },
  };
}

// ============================================================ قنفذ البحر
function urchin() {
  const g = new THREE.Group(), Y = GY + 0.75;
  // الهيكل الداخلي: صفائح شبه عظمية
  const testTex = scalesTex('#7e22ce', 'rgba(30,0,50,.55)', 22, 14, { shape: 'hex', hi: 'rgba(255,220,255,.25)' });
  const testGeo = new THREE.SphereGeometry(1, 72, 48); testGeo.scale(1, 0.62, 1);
  const test = new THREE.Mesh(testGeo, skinMat('#ffffff', testTex, { roughness: 0.5, clearcoat: 0.5, bumpScale: 3, side: THREE.DoubleSide }));
  test.position.y = Y;
  // الأشواك: مخاريط طويلة مختلفة الأطوال تخرج عمودياً على السطح
  const R = rng(14), spines = [], feet = [];
  const n = 520;
  for (let i = 0; i < n; i++) {
    const yv = 1 - (i + 0.5) / n * 1.55; if (yv < -0.75) continue;
    const rr = Math.sqrt(1 - yv * yv), a = i * 2.39996;
    const nrm = V(Math.cos(a) * rr, yv, Math.sin(a) * rr);
    const pos = V(nrm.x, nrm.y * 0.62, nrm.z).add(V(0, Y, 0));
    const surfN = V(nrm.x, nrm.y / 0.62, nrm.z).normalize();
    // 5 أشرطة (مناطق الأقدام الأنبوبية) بين الأشواك
    const band = Math.abs(Math.sin((a % (Math.PI * 2)) * 2.5)) < 0.17;
    if (band) { if (R() < 0.85) feet.push({ p: pos, n: surfN, s3: V(1, 0.6 + R() * 0.7, 1) }); continue; }
    spines.push({ p: pos, n: surfN.clone().add(V((R() - 0.5) * 0.25, 0, (R() - 0.5) * 0.25)), s3: V(1, 0.4 + R() * 0.55, 1) });
  }
  const spGeo = new THREE.ConeGeometry(0.03, 0.9, 8); spGeo.translate(0, 0.5, 0);
  const spineIM = inst(spGeo, glossy('#3b0764', { emissive: C('#581c87'), emissiveIntensity: 0.15 }), spines);
  const ftGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6); ftGeo.translate(0, 0.16, 0);
  const tipGeo = new THREE.SphereGeometry(0.03, 8, 6); tipGeo.scale(1, 0.5, 1); tipGeo.translate(0, 0.32, 0);
  const footGeo = mergeGeo([ftGeo, tipGeo]);
  const feetIM = inst(footGeo, glossy('#f0abfc', { emissive: C('#c026d3'), emissiveIntensity: 0.2 }), feet);
  // الفم: خمسة أسنان في الأسفل
  const mouth = new THREE.Group();
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 10, 30), glossy('#a855f7')); lip.rotation.x = Math.PI / 2; lip.position.y = Y - 0.62; mouth.add(lip);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const tth = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 8), glossy('#f8fafc')); tth.position.set(Math.cos(a) * 0.07, Y - 0.66, Math.sin(a) * 0.07); tth.rotation.x = Math.PI; mouth.add(tth); }
  g.add(test, spineIM, feetIM, mouth); shadowAll(g);
  const holder = new THREE.Group(); holder.add(g); holder.rotation.x = 0.0;
  return {
    parts: [
      { key: 'su_test', obj: test, shell: true, anchor: V(0.3, 0.62, 0.3) },
      { key: 'su_spines', obj: spineIM, anchor: V(-1.1, Y + 0.9, 0.6) },
      { key: 'su_feet', obj: feetIM, anchor: V(1.0, Y + 0.3, 0.4) },
      { key: 'su_mouth', obj: mouth, anchor: V(0, Y - 0.7, 0.2) },
    ],
    extra: [holder, seabed(2.8, '#e4d6b4')],
    cut: { plane: cutZ(), keys: ['su_test'] },
    camera: [0.6, 2.3, 6.4], target: [0, -0.7, 0],
    frame(dt, t) { feetIM.scale.setScalar(1 + Math.sin(t * 1.5) * 0.02); g.rotation.y = t * 0.05; },
  };
}
function mergeGeo(list) {
  // دمج بسيط لهندستين غير مفهرستين/مفهرستين بنفس السمات
  const geos = list.map(x => x.index ? x.toNonIndexed() : x);
  const total = geos.reduce((s, x) => s + x.attributes.position.count, 0);
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv']) {
    const arr = new Float32Array(total * geos[0].attributes[name].itemSize); let o = 0;
    for (const x of geos) { arr.set(x.attributes[name].array, o); o += x.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(arr, geos[0].attributes[name].itemSize));
  }
  return out;
}

// ============================================================ خيار البحر
function cucumber() {
  const g = new THREE.Group();
  const tex = spotsTex('#57381f', ['#2b1a0e', '#8a5a33', '#c08552'], 1400, [1, 3.5], { speck: true }); tex.repeat.set(2, 1);
  const prof = [[0, -2.0], [0.34, -1.9], [0.5, -1.3], [0.58, -0.3], [0.55, 0.6], [0.45, 1.4], [0.3, 1.8], [0, 1.92]];
  const geo = loft(prof, { segs: 64, steps: 120, belly: () => 0.55, lift: x => Math.sin(x * 0.9) * 0.12 });
  wobble(geo, 0.03, 6, 2);
  const body = new THREE.Mesh(geo, skinMat('#ffffff', tex, { roughness: 0.4, clearcoat: 0.7, bumpScale: 3, sheen: 0.3, sheenColor: '#d6a77a' }));
  // نتوءات على الظهر
  const R = rng(31), bumps = [], feet = [];
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  for (let i = 0; i < pos.count; i += 7) {
    const p = V(pos.getX(i), pos.getY(i), pos.getZ(i)), n = V(nor.getX(i), nor.getY(i), nor.getZ(i));
    if (Math.abs(p.x) > 1.75) continue;
    if (n.y > 0.25 && R() < 0.35) bumps.push({ p, n, s3: V(1, 0.6 + R() * 0.8, 1) });
    else if (n.y < -0.7 && R() < 0.6) feet.push({ p, n, s3: V(1, 0.8 + R() * 0.4, 1) });
  }
  const bGeo = new THREE.SphereGeometry(0.06, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55); bGeo.scale(1, 1.8, 1);
  const bumpIM = inst(bGeo, skinMat('#7a4f2c', null, { roughness: 0.45, clearcoat: 0.6 }), bumps);
  const fGeo = new THREE.CylinderGeometry(0.03, 0.025, 0.14, 8); fGeo.translate(0, 0.07, 0);
  const feetIM = inst(fGeo, glossy('#e7c08f'), feet);
  // اللوامس الفموية المتفرعة في المقدمة (x السالبة)
  const tent = new THREE.Group(), tM = glossy('#fde68a', { emissive: C('#ca8a04'), emissiveIntensity: 0.15 });
  const front = V(-1.92, Math.sin(-1.92 * 0.9) * 0.12, 0);
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2, dir = V(-0.8, Math.cos(a) * 0.6, Math.sin(a) * 0.6).normalize();
    const p1 = front.clone().addScaledVector(dir, 0.35), p2 = front.clone().addScaledVector(dir, 0.6).add(V(-0.05, 0.05, 0));
    tent.add(limb([front.clone().addScaledVector(dir, 0.05), p1, p2], 0.035, tM, { taper: 0.6, seg: 12, radial: 8 }));
    for (const k of [-1, 1]) { const b = p1.clone().add(V(-0.12, k * 0.08, k * 0.08)); tent.add(limb([p1, b], 0.018, tM, { taper: 0.6, seg: 6, radial: 6 })); }
  }
  g.add(body, bumpIM, feetIM, tent); g.position.y = GY + 0.45; g.rotation.y = 0.4; shadowAll(g);
  return {
    parts: [
      { key: 'cu_body', obj: body, anchor: V(0.4, 0.55, 0.3) },
      { key: 'cu_bumps', obj: bumpIM, anchor: V(-0.6, 0.62, 0.1) },
      { key: 'cu_feet', obj: feetIM, anchor: V(0.6, -0.35, 0.45) },
      { key: 'cu_tent', obj: tent, anchor: front.clone().add(V(-0.55, 0.3, 0)) },
    ],
    extra: [g, seabed(2.9, '#e2d3ad')],
    camera: [0.4, 2.2, 5.2], target: [0, -1.1, 0],
    frame(dt, t) { tent.children.forEach((c, i) => { c.rotation.x = Math.sin(t * 1.4 + i) * 0.04; }); body.scale.set(1 + Math.sin(t * 0.8) * 0.02, 1, 1); },
  };
}

export const MODELS = [
  { id: 'centipede', name: 'أم 44', build: centipede },
  { id: 'millipede', name: 'ذوات الألف رجل', build: millipede },
  { id: 'scorpion', name: 'العقرب', build: scorpion },
  { id: 'urchin', name: 'قنفذ البحر', build: urchin },
  { id: 'cucumber', name: 'خيار البحر', build: cucumber },
];
