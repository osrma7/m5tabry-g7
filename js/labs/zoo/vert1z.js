// =====================================================================
// معرض الأنواع — الفقاريات (8-1): الشفنين، الضفدع، السلمندر المرقط، السحلية، الأفعى، السلحفاة، التمساح
// المعلومات من المذكرة (صفحات 22–25)
// =====================================================================
import { THREE, V, C, mat, canvasTex, rng, lathe, loft, loftSplit, limb, wobble, eyeHD, spotsTex, skinTex, scalesTex, skinMat, seabed, shadowAll, ss, dorsalTex, drawScales, toes, web } from './kit.js';
import { cutZ } from '../../core/fauna.js';

const GY = -1.58;
const CART = { text: 'الأسماك الغضروفية', kind: 'info' }, AMP = { text: 'البرمائيات', kind: 'info' }, REP = { text: 'الزواحف', kind: 'info' };
export const INFO = {
  // الشفنين
  ry_body: { name: 'الجسم المفلطح', func: 'شكل الجسم في الأسماك الغضروفية انسيابي مفلطح؛ والزعانف الصدرية في الشفنين واسعة كالأجنحة يسبح بتموجها.', tags: [CART] },
  ry_cart: { name: 'الهيكل الغضروفي', func: 'هيكل داخلي من الغضاريف لا من العظام. استخدم «مقطع» لرؤيته.', tags: [CART] },
  ry_eyes: { name: 'العينان', func: 'على السطح العلوي للجسم لترى ما فوقها وهي قريبة من القاع.', tags: [CART] },
  ry_gill: { name: 'فتحات الخياشيم', func: 'يتنفس بها؛ وتوجد على السطح السفلي للجسم. أدر المجسم لتراها من الأسفل.', tags: [CART] },
  ry_mouth: { name: 'الفم والفكوك', func: 'للأسماك الغضروفية فكوك متحركة قوية.', tags: [CART] },
  ry_tail: { name: 'الذيل', func: 'ذيل طويل رفيع؛ وفي بعض أنواع الشفنين يحمل شوكة للدفاع.', tags: [CART] },
  // الضفدع
  fr_skin: { name: 'الجلد الرطب', func: 'تتنفس البرمائيات عن طريق جلدها كمصدر ثانٍ للتنفس، لأن القلب ثلاثي الحجرات يخلط الدم فيقل الأكسجين.', tags: [AMP] },
  fr_eyes: { name: 'العينان الكبيرتان', func: 'عيناها كبيرتان لتساعدها على الإمساك بالفريسة؛ تكيّف للعيش على اليابسة.', tags: [AMP] },
  fr_ear: { name: 'طبلة الأذن', func: 'تكيّفت حاسة السمع لهذه الحيوانات للعيش على اليابسة.', tags: [AMP] },
  fr_tongue: { name: 'اللسان اللزج', func: 'لسان لزج طويل مثبت من الأمام وسائب من الخلف، يندفع بشكل خاطف ليمسك الحشرة ويسحبها داخل الفم.', tags: [AMP] },
  fr_hind: { name: 'الأرجل الخلفية القوية', func: 'أرجل خلفية قوية تساعده على القفز والحركة والسباحة؛ وبين أصابعها غشاء للسباحة.', tags: [AMP] },
  fr_front: { name: 'الأرجل الأمامية', func: 'أقصر من الخلفية؛ تسند الجسم عند الجلوس والهبوط بعد القفز.', tags: [AMP] },
  fr_heart: { name: 'القلب ثلاثي الحجرات', func: 'أذينان وبطين واحد يختلط فيه الدم المحمّل بالأكسجين (أحمر) مع المحمّل بثاني أكسيد الكربون (أزرق). استخدم «مقطع».', tags: [AMP, { text: '3 حجرات', kind: 'warn' }] },
  fr_lungs: { name: 'الرئتان', func: 'يتنفس بهما الضفدع المكتمل النمو على اليابسة (وأبو ذنيبة يتنفس بالخياشيم).', tags: [AMP] },
  // السلمندر المرقط
  sa_skin: { name: 'الجلد الرطب المرقط', func: 'جلد رطب يساعد على التنفس؛ والسلمندر من البرمائيات: يعيش جزءاً من حياته في الماء والجزء الآخر على اليابسة. الإخصاب فيه خارجي.', tags: [AMP] },
  sa_legs: { name: 'الأرجل الأربع', func: 'أرجل قصيرة متساوية تقريباً للمشي والسباحة.', tags: [AMP] },
  sa_eyes: { name: 'العينان', func: 'تساعدانه على رؤية الحشرات التي يتغذى عليها.', tags: [AMP] },
  sa_tail: { name: 'الذيل', func: 'ذيل طويل يبقى طوال حياته ويساعده على السباحة.', tags: [AMP] },
  // السحلية
  li_skin: { name: 'الجلد الجاف الحرشفي', func: 'جسم الزواحف يغطى بجلد جاف تغطيه حراشف تحميه وتقلل فقدان الماء؛ ولذلك تعيش طوال حياتها على اليابسة.', tags: [REP] },
  li_neck: { name: 'العنق', func: 'يتيح لرأسها الحركة والرؤية بصورة واسعة؛ وهو مما يميز الزواحف عن البرمائيات.', tags: [REP] },
  li_head: { name: 'الرأس والجفون', func: 'معظم السحالي لها جفون متحركة وأذن خارجية (فتحة خلف العين).', tags: [REP] },
  li_legs: { name: 'الأرجل والأصابع ذات المخالب', func: 'معظم السحالي لها أرجل وأصابع ذات مخالب.', tags: [REP] },
  li_tail: { name: 'الذيل', func: 'ذيل طويل يساعد على التوازن أثناء الحركة.', tags: [REP] },
  li_lungs: { name: 'الرئتان', func: 'تتنفس جميع الزواحف بالرئات. استخدم «مقطع».', tags: [REP] },
  // الأفعى
  sk_body: { name: 'الجسم الحرشفي', func: 'جسم طويل يغطيه جلد جاف حرشفي؛ وتتحرك بالزحف على بطنها، فليس للأفاعي أرجل ولا أذن.', tags: [REP] },
  sk_eye: { name: 'العين بلا جفون', func: 'ليس للأفاعي جفون؛ فعيناها مفتوحتان دائماً.', tags: [REP] },
  sk_jaw: { name: 'الفكان المرنان', func: 'فكان مرنان تستطيع بهما ابتلاع فريسة أكبر من حجم رأسها.', tags: [REP] },
  sk_tongue: { name: 'اللسان المشقوق', func: 'تخرجه الأفعى وتدخله باستمرار لتتعرف على الروائح من حولها.', tags: [REP] },
  // السلحفاة
  tu_shell: { name: 'الغطاء الصلب', func: 'غطاء صلب تنسحب داخله لتحتمي من أعدائها.', tags: [REP] },
  tu_head: { name: 'الرأس والعنق', func: 'لها عنق يتيح لرأسها الحركة؛ وتسحبه داخل الغطاء عند الخطر.', tags: [REP] },
  tu_legs: { name: 'الأرجل الحرشفية', func: 'أرجل قوية يغطيها جلد جاف حرشفي.', tags: [REP] },
  tu_eggs: { name: 'البيض ذو القشرة', func: 'الإخصاب داخلي وتتكاثر بالبيض؛ والبيض مغطى بقشرة تحميه من الجفاف وتحمي الأجنة داخله، فلا تحتاج الزواحف إلى الماء للتكاثر.', tags: [REP] },
  tu_lungs: { name: 'الرئتان', func: 'تتنفس جميع الزواحف بالرئات. استخدم «مقطع».', tags: [REP] },
  // التمساح
  cd_body: { name: 'الجلد الجاف الحرشفي', func: 'جلد سميك جاف تغطيه حراشف وصفائح قرنية تحميه.', tags: [REP] },
  cd_scutes: { name: 'الصفائح الظهرية', func: 'صفائح بارزة صلبة على الظهر تزيد الحماية.', tags: [REP] },
  cd_head: { name: 'الفكان والأسنان', func: 'فكان طويلان قويان بأسنان حادة للإمساك بالفريسة.', tags: [REP] },
  cd_eyes: { name: 'العينان أعلى الرأس', func: 'في أعلى الرأس، فيرى وهو مختبئ في الماء وجسمه تحت السطح.', tags: [REP] },
  cd_legs: { name: 'الأرجل', func: 'أربع أرجل قصيرة بأصابع ذات مخالب؛ تزحف على بطنها.', tags: [REP] },
  cd_tail: { name: 'الذيل', func: 'ذيل قوي مفلطح جانبياً يدفعه في الماء.', tags: [REP] },
};

const glossy = (c, o = {}) => mat(c, Object.assign({ roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15 }, o));
const pick = (pos, i) => V(pos.getX(i), pos.getY(i), pos.getZ(i));

// ============================================================ الشفنين
function ray() {
  const g = new THREE.Group(), Y = -0.35;
  const tex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, h);
    const gr = c.createLinearGradient(0, 0, 0, h * 0.5); gr.addColorStop(0, '#6b5a43'); gr.addColorStop(1, '#a08a66'); c.fillStyle = gr; c.fillRect(0, 0, w, h * 0.5);
    const R = rng(4); for (let i = 0; i < 260; i++) { c.fillStyle = R() < 0.5 ? 'rgba(40,30,20,.35)' : 'rgba(240,220,180,.35)'; c.beginPath(); c.arc(R() * w, R() * h * 0.48, 2 + R() * 6, 0, 7); c.fill(); }
  });
  const geo = new THREE.SphereGeometry(1, 128, 64), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.atan2(z, x);
    const a = 0.93 - 0.14 * Math.tanh(x * 4), b = 1.7, P = 1.35;
    const R = Math.pow(Math.pow(Math.abs(Math.cos(th)) / a, P) + Math.pow(Math.abs(Math.sin(th)) / b, P), -1 / P);
    const nz = z * R, nx = x * R;
    p.setXYZ(i, nx, y * 0.24 + (nz / b) ** 2 * 0.1, nz);
  }
  geo.computeVertexNormals();
  const body = new THREE.Mesh(geo, skinMat('#ffffff', tex, { roughness: 0.45, clearcoat: 0.5, bumpScale: 1.2, side: THREE.DoubleSide }));
  // الهيكل الغضروفي: عمود + أشعة زعنفية
  const cart = new THREE.Group(), cM = glossy('#bfdbfe', { emissive: C('#60a5fa'), emissiveIntensity: 0.25 });
  cart.add(limb([V(-0.75, 0, 0), V(0, 0.02, 0), V(0.8, 0, 0)], 0.035, cM, { taper: 0.3 }));
  for (const s of [-1, 1]) for (let i = 0; i < 13; i++) {
    const x0 = -0.55 + i * 0.1, ang = -0.9 + i * 0.15;
    const rp = []; for (let k = 0; k <= 4; k++) { const f = k / 4 * 0.88, z = 0.12 + Math.cos(ang) * 1.3 * f; rp.push(V(x0 + Math.sin(ang) * 1.0 * f, 0.015 + (z / 1.7) ** 2 * 0.1, s * z)); }
    cart.add(limb(rp, 0.016, cM, { taper: 0.6, seg: 12, radial: 6 }));
  }
  const girdle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 30), cM); girdle.rotation.x = Math.PI / 2; girdle.scale.set(1.5, 1, 1); cart.add(girdle);
  // العينان على السطح العلوي
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) { const bump = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), body.material); bump.position.set(-0.45, 0.17, s * 0.2); bump.scale.y = 0.7; const e = eyeHD(0.055, { iris: '#a16207', pupil: 'h' }); e.position.set(-0.47, 0.215, s * 0.22); e.rotation.x = -Math.PI / 2; e.rotation.z = s * 0.3; eyes.add(bump, e); }
  // فتحات الخياشيم والفم على السطح السفلي
  const gills = new THREE.Group(), slitM = glossy('#334155');
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.12, 3, 8), slitM); sl.rotation.x = Math.PI / 2; sl.rotation.y = s * 0.25; sl.position.set(-0.32 + i * 0.075, -0.226, s * (0.3 + i * 0.01)); gills.add(sl); }
  const mouth = new THREE.Group(); const lip = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 30, Math.PI), glossy('#f1f5f9')); lip.rotation.x = Math.PI / 2; lip.position.set(-0.55, -0.2, 0); lip.rotation.z = Math.PI / 2; mouth.add(lip);
  const mo = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.18, 3, 8), slitM); mo.rotation.x = Math.PI / 2; mo.position.set(-0.56, -0.205, 0); mouth.add(mo);
  // الذيل
  const tail = limb([V(0.72, 0.02, 0), V(1.5, 0.05, 0.05), V(2.3, 0.1, -0.08), V(2.9, 0.16, 0)], 0.07, skinMat('#7a6a50', null, { roughness: 0.5 }), { taper: 0.92, seg: 40 });
  const spine = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.3, 8), glossy('#e7e5e4')); spine.position.set(1.4, 0.09, 0.04); spine.rotation.z = -Math.PI / 2 + 0.2; tail.add(spine);
  g.add(body, cart, eyes, gills, mouth, tail); g.position.y = Y; shadowAll(g);
  const holder = new THREE.Group(); holder.add(g); holder.rotation.y = -0.5;
  return {
    parts: [
      { key: 'ry_body', obj: body, shell: true, anchor: V(0.3, 0.22, -0.9) },
      { key: 'ry_cart', obj: cart, anchor: V(0.2, 0.05, 0.9) },
      { key: 'ry_eyes', obj: eyes, anchor: V(-0.47, 0.3, 0.22) },
      { key: 'ry_gill', obj: gills, anchor: V(-0.2, -0.22, 0.32) },
      { key: 'ry_mouth', obj: mouth, anchor: V(-0.58, -0.2, 0) },
      { key: 'ry_tail', obj: tail, anchor: V(2.3, 0.15, -0.08) },
    ],
    extra: [holder, seabed(3.2, '#e6d7b3')],
    cut: { plane: new THREE.Plane(V(0, -1, 0), Y + 0.035), keys: ['ry_body', 'ry_eyes'] },
    camera: [1.2, 2.6, 5.4], target: [0.3, -0.6, 0],
    frame(dt, t) { g.position.y = Y + Math.sin(t * 1.1) * 0.08; g.rotation.x = Math.sin(t * 0.9) * 0.06; g.rotation.z = Math.sin(t * 0.7) * 0.03; },
  };
}

// ============================================================ الضفدع
function frog() {
  const g = new THREE.Group(), Y = GY + 0.6;
  const tex = dorsalTex('#4d7c0f', '#ecebc0', {
    draw(c, w, h) {
      const R = rng(12);
      for (let i = 0; i < 90; i++) { const x = (0.02 + R() * 0.46) * w, y = R() * h, s = 8 + R() * 22; c.fillStyle = 'rgba(20,40,5,.75)'; c.beginPath(); c.ellipse(x, y, s, s * 0.7, R() * 3, 0, 7); c.fill(); c.strokeStyle = 'rgba(190,220,120,.5)'; c.lineWidth = 2; c.stroke(); }
      for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(0,0,0,${R() * 0.1})`; c.fillRect(R() * w, R() * h, 2, 2); }
      c.fillStyle = 'rgba(217,249,157,.6)'; for (const x of [0.12, 0.38]) c.fillRect(x * w - 3, 0, 6, h * 0.8);
    },
  });
  const skinM = skinMat('#ffffff', tex, { roughness: 0.28, clearcoat: 1, bumpScale: 2, sheen: 0.2, sheenColor: '#d9f99d' });
  const prof = [[0, -0.8], [0.3, -0.72], [0.5, -0.42], [0.56, -0.05], [0.52, 0.3], [0.44, 0.6], [0.32, 0.85], [0.14, 0.99], [0, 1.02]];
  const geo = loft(prof, { segs: 72, steps: 120, back: () => 0.74, belly: () => 0.66, width: () => 1.22, lift: x => -x * 0.2 });
  const body = new THREE.Mesh(geo, skinM); body.position.y = Y;
  // العينان البارزتان
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) {
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55), skinM); lid.position.set(-0.55, Y + 0.4, s * 0.27);
    const e = eyeHD(0.14, { iris: '#ca8a04', pupil: 'h', ring: '#713f12' }); e.position.set(-0.57, Y + 0.42, s * 0.29); e.rotation.y = s > 0 ? -0.9 : Math.PI + 0.9;
    eyes.add(lid, e);
  }
  // طبلة الأذن
  const ears = new THREE.Group();
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 30), glossy('#78350f')); d.rotation.x = Math.PI / 2; d.position.set(-0.3, Y + 0.2, s * 0.6); d.rotation.y = s * 0.15; const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 8, 30), glossy('#a3e635')); ring.position.copy(d.position); ring.rotation.y = s * 0.15; ears.add(d, ring); }
  // خط الفم (زينة)
  const mline = new THREE.Group(), lineM = glossy('#14532d');
  for (const s of [-1, 1]) mline.add(limb([V(-1.0, Y - 0.02 + 0.2, 0), V(-0.78, Y + 0.11, s * 0.33), V(-0.42, Y + 0.1, s * 0.56)], 0.012, lineM, { taper: 0, seg: 16, radial: 6 }));
  // اللسان (يندفع ويعود)
  const tongue = new THREE.Group(); tongue.position.set(-0.95, Y + 0.16, 0);
  const tg = limb([V(0, 0, 0), V(-0.35, -0.04, 0), V(-0.7, -0.03, 0)], 0.05, glossy('#f472b6', { emissive: C('#9d174d'), emissiveIntensity: 0.15 }), { taper: 0.1, seg: 20 });
  const blob = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), glossy('#ec4899')); blob.position.set(-0.72, -0.03, 0); tg.add(blob); tongue.add(tg);
  // الأرجل الخلفية القوية بغشاء بين الأصابع
  const hind = new THREE.Group(), front = new THREE.Group();
  const legM = skinM, toeM = skinMat('#65a30d', null, { roughness: 0.3, clearcoat: 1 });
  const webM = mat('#84cc16', { transparent: true, opacity: 0.75, side: THREE.DoubleSide, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const hip = V(0.5, Y - 0.08, s * 0.4), knee = V(-0.08, Y - 0.15, s * 0.9), ankle = V(0.6, Y - 0.42, s * 0.98), heel = V(0.2, GY + 0.06, s * 1.0);
    hind.add(limb([hip, knee, ankle, heel], 0.19, legM, { taper: 0.72, seg: 40, radial: 16 }));
    const tips = [];
    hind.add(toes(heel, Math.PI - s * 0.45, 5, 0.62, 0.028, toeM, { spread: 0.24, pad: true, tips, ground: GY + 0.03 }));
    hind.add(web(heel, tips, webM));
    const sh = V(-0.4, Y - 0.12, s * 0.42), el = V(-0.36, Y - 0.32, s * 0.66), wr = V(-0.62, GY + 0.07, s * 0.6);
    front.add(limb([sh, el, wr], 0.08, legM, { taper: 0.45, seg: 20, radial: 12 }));
    front.add(toes(wr, Math.PI - s * 0.15, 4, 0.24, 0.022, toeM, { spread: 0.45, pad: true, ground: GY + 0.03 }));
  }
  // القلب ثلاثي الحجرات والرئتان (داخليان)
  const heart = new THREE.Group();
  const ra = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), glossy('#2563eb', { emissive: C('#1e3a8a'), emissiveIntensity: 0.3 })); ra.position.set(-0.3, Y - 0.04, 0.07);
  const la = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 12), glossy('#dc2626', { emissive: C('#7f1d1d'), emissiveIntensity: 0.3 })); la.position.set(-0.3, Y - 0.04, -0.07);
  const vent = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), glossy('#9333ea', { emissive: C('#581c87'), emissiveIntensity: 0.3 })); vent.scale.set(1, 1.15, 1); vent.position.set(-0.24, Y - 0.17, 0);
  heart.add(ra, la, vent);
  const lungs = new THREE.Group(), lM = glossy('#fda4af', { emissive: C('#be123c'), emissiveIntensity: 0.12 });
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), lM); l.scale.set(1.6, 0.8, 0.9); l.position.set(0.02, Y + 0.04, s * 0.25); lungs.add(l); }
  g.add(body, eyes, ears, mline, tongue, hind, front, heart, lungs); shadowAll(g);
  // ورقة زنبق على ماء
  const pond = new THREE.Group();
  const water = new THREE.Mesh(new THREE.CircleGeometry(3.0, 64), mat('#38bdf8', { transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1 })); water.rotation.x = -Math.PI / 2; water.position.y = GY + 0.004;
  const pad = new THREE.Mesh(new THREE.CircleGeometry(1.7, 64, 0.2, Math.PI * 2 - 0.4), mat('#15803d', { roughness: 0.4, clearcoat: 0.8, side: THREE.DoubleSide })); pad.rotation.x = -Math.PI / 2; pad.position.y = GY + 0.02; pad.receiveShadow = true;
  pond.add(water, pad);
  return {
    parts: [
      { key: 'fr_skin', obj: body, shell: true, anchor: V(0.1, 0.45, 0) },
      { key: 'fr_eyes', obj: eyes, anchor: V(-0.57, Y + 0.58, 0.29) },
      { key: 'fr_ear', obj: ears, anchor: V(-0.3, Y + 0.32, 0.6) },
      { key: 'fr_tongue', obj: tongue, anchor: V(-0.6, 0.05, 0) },
      { key: 'fr_hind', obj: hind, anchor: V(-0.08, Y - 0.05, 0.92) },
      { key: 'fr_front', obj: front, anchor: V(-0.62, GY + 0.25, 0.6) },
      { key: 'fr_heart', obj: heart, anchor: V(-0.27, Y - 0.1, 0) },
      { key: 'fr_lungs', obj: lungs, anchor: V(0.02, Y + 0.1, -0.25) },
    ],
    extra: [g, pond],
    cut: { plane: cutZ(), keys: ['fr_skin'] },
    camera: [-2.4, 1.8, 3.6], target: [-0.1, -1.0, 0],
    frame(dt, t) {
      const flick = Math.pow(Math.max(0, Math.sin(t * 1.3)), 8);
      tongue.scale.set(0.12 + flick * 0.95, 1, 1);
      body.scale.y = 1 + Math.sin(t * 3) * 0.015; // تنفس الحلق
    },
  };
}

// ============================================================ السلمندر المرقط
function salamander() {
  const g = new THREE.Group(), Y = GY + 0.27;
  const tex = dorsalTex('#1e293b', '#475569', {
    draw(c, w, h) {
      const R = rng(5); c.fillStyle = '#facc15';
      for (let i = 0; i < 26; i++) for (const side of [-1, 1]) { const x = (0.25 + side * (0.06 + R() * 0.03)) * w, y = (i + 0.3 + R() * 0.4) / 26 * h, s = 9 + R() * 9; c.beginPath(); c.ellipse(x, y, s, s * 1.4, 0, 0, 7); c.fill(); }
      for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(255,255,255,${R() * 0.06})`; c.fillRect(R() * w, R() * h, 2, 2); }
    },
  });
  const skinM = skinMat('#ffffff', tex, { roughness: 0.22, clearcoat: 1, bumpScale: 0.8 });
  const prof = [[0, -2.7], [0.06, -2.4], [0.15, -1.6], [0.23, -0.8], [0.29, -0.2], [0.31, 0.4], [0.29, 0.95], [0.26, 1.15], [0.29, 1.35], [0.24, 1.6], [0.1, 1.76], [0, 1.79]];
  const zc = x => Math.sin(x * 1.1) * 0.3;
  const opt = { segs: 48, back: () => 0.72, belly: () => 0.6, width: x => (x < 1.2 && x > -1.8 ? 1.12 : 0.9), warp: (x, y, z) => [x, y, z + zc(x)], lift: x => (x < -1.0 ? (-1.0 - x) * 0.12 : 0) };
  const [tailG, bodyG] = loftSplit(prof, [[-2.7, -0.75], [-0.75, 1.79]], opt);
  const body = new THREE.Mesh(bodyG, skinM), tail = new THREE.Mesh(tailG, skinM);
  body.position.y = tail.position.y = Y;
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) { const e = eyeHD(0.065, { iris: '#111827', pupil: 'round' }); e.position.set(-1.5, Y + 0.2, zc(-1.5) + s * 0.21); e.rotation.y = s > 0 ? -0.9 : Math.PI + 0.9; eyes.add(e); }
  const legs = new THREE.Group(), toeM = skinMat('#334155', null, { roughness: 0.3, clearcoat: 1 });
  for (const [x, sgn] of [[-0.85, -1], [0.55, 1]]) for (const s of [-1, 1]) {
    const a = V(x, Y - 0.04, zc(x) + s * 0.28), k = V(x + sgn * 0.05, Y + 0.08, zc(x) + s * 0.55), f = V(x - 0.1, GY + 0.05, zc(x) + s * 0.72);
    legs.add(limb([a, k, f], 0.075, skinM, { taper: 0.4, seg: 20, radial: 10 }));
    legs.add(toes(f, s > 0 ? 0.9 : -0.9, 4, 0.18, 0.022, toeM, { spread: 0.5, pad: true, ground: GY + 0.03 }));
  }
  g.add(body, tail, eyes, legs); shadowAll(g); g.rotation.y = -0.3;
  const moss = seabed(2.9, '#4d6b3a', { spot: ['#3f5a2f', '#6b8a4f'] });
  return {
    parts: [
      { key: 'sa_skin', obj: body, anchor: V(0, 0.3, 0.1) },
      { key: 'sa_tail', obj: tail, anchor: V(1.6, 0.2, zc(1.6)) },
      { key: 'sa_eyes', obj: eyes, anchor: V(-1.5, Y + 0.28, zc(-1.5) + 0.16) },
      { key: 'sa_legs', obj: legs, anchor: V(-0.95, Y - 0.05, zc(-0.85) + 0.72) },
    ],
    extra: [g, moss],
    camera: [0.3, 2.6, 4.4], target: [0, -1.3, 0],
    frame(dt, t) { body.position.y = Y + Math.sin(t * 2.2) * 0.005; },
  };
}

// ============================================================ السحلية
function lizard() {
  const g = new THREE.Group(), Y = GY + 0.4;
  const tex = dorsalTex('#a16207', '#fef3c7', {
    draw(c, w, h) {
      const R = rng(9);
      for (let i = 0; i < 18; i++) { const y = (i + 0.5) / 18 * h; c.fillStyle = 'rgba(66,32,6,.55)'; c.beginPath(); c.ellipse(0.25 * w, y, w * 0.09, h * 0.012, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.fillStyle = 'rgba(254,243,199,.5)'; c.beginPath(); c.arc((0.25 + s * 0.12) * w, y + R() * 10, 5, 0, 7); c.fill(); } }
      drawScales(c, w, h, 48, 140, 'rgba(60,30,5,.35)', 'rgba(255,240,200,.1)');
    },
  });
  const skinM = skinMat('#ffffff', tex, { roughness: 0.55, clearcoat: 0.35, bumpScale: 2.5 });
  const prof = [[0, -3.0], [0.05, -2.6], [0.12, -1.8], [0.2, -1.0], [0.3, -0.4], [0.36, 0.1], [0.36, 0.6], [0.27, 1.02], [0.24, 1.2], [0.27, 1.42], [0.21, 1.78], [0.09, 2.03], [0, 2.08]];
  const zc = x => Math.sin(x * 0.8 + 0.4) * 0.3;
  const opt = { segs: 56, back: () => 0.8, belly: () => 0.6, width: x => (x > -1.0 && x < 0.8 ? 1.15 : 1), warp: (x, y, z) => [x, y, z + zc(x)], lift: x => ss(-0.9, -1.5, x) * 0.22 };
  const [tailG, trunkG, neckG, headG] = loftSplit(prof, [[-3.0, -0.75], [-0.75, 0.95], [0.95, 1.22], [1.22, 2.08]], opt);
  const tail = new THREE.Mesh(tailG, skinM), trunk = new THREE.Mesh(trunkG, skinM), neck = new THREE.Mesh(neckG, skinM), head = new THREE.Mesh(headG, skinM);
  for (const m of [tail, trunk, neck, head]) m.position.y = Y;
  const headG2 = new THREE.Group(); headG2.add(head);
  const hy = Y + 0.22, hx = -1.62;
  for (const s of [-1, 1]) {
    const e = eyeHD(0.06, { iris: '#b45309', pupil: 'round', lid: '#854d0e' }); e.position.set(hx, hy + 0.08, zc(hx) + s * 0.2); e.rotation.y = s > 0 ? -1.2 : Math.PI + 1.2; headG2.add(e);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), glossy('#1c0a00')); ear.scale.set(1, 1.2, 0.5); ear.position.set(-1.3, hy - 0.02, zc(-1.3) + s * 0.25); headG2.add(ear);
  }
  const legs = new THREE.Group(), clawM = glossy('#1c1917'), toeM = skinMat('#92400e', null, { roughness: 0.5 });
  const legM = skinMat('#b7791f', skinTex('#a16207', { n: 3000, size: 3, dark: 'rgba(60,30,5,.35)' }), { roughness: 0.55, clearcoat: 0.3, bumpScale: 2 });
  for (const [x, back] of [[-0.75, false], [0.55, true]]) for (const s of [-1, 1]) {
    const a = V(x, Y - 0.05, zc(x) + s * 0.3), el = V(x + (back ? 0.15 : -0.1), Y + 0.12, zc(x) + s * 0.68), f = V(x + (back ? 0.05 : -0.2), GY + 0.06, zc(x) + s * 0.85);
    legs.add(limb([a, el, f], back ? 0.1 : 0.085, legM, { taper: 0.5, seg: 20, radial: 12 }));
    legs.add(toes(f, back ? (s > 0 ? 0.6 : -0.6) : (s > 0 ? 2.4 : -2.4), 5, 0.24, 0.018, toeM, { spread: 0.38, claw: clawM, ground: GY + 0.03 }));
  }
  const lungs = new THREE.Group(), lM = glossy('#fda4af', { emissive: C('#be123c'), emissiveIntensity: 0.12 });
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), lM); l.scale.set(2.6, 0.9, 0.9); l.position.set(-0.2, Y + 0.05, zc(-0.2) + s * 0.13); lungs.add(l); }
  g.add(tail, trunk, neck, headG2, legs, lungs); shadowAll(g); g.rotation.y = -0.35;
  return {
    parts: [
      { key: 'li_skin', obj: trunk, shell: true, anchor: V(0, 0.32, zc(0)) },
      { key: 'li_tail', obj: tail, anchor: V(1.8, 0.15, zc(1.8)) },
      { key: 'li_neck', obj: neck, anchor: V(-1.1, 0.28, zc(-1.1)) },
      { key: 'li_head', obj: headG2, anchor: V(-1.7, hy + 0.18, zc(-1.7)) },
      { key: 'li_legs', obj: legs, anchor: V(-0.95, GY + 0.3, zc(-0.75) + 0.85) },
      { key: 'li_lungs', obj: lungs, anchor: V(-0.2, Y + 0.12, zc(-0.2) - 0.13) },
    ],
    extra: [g, seabed(3.2, '#e8c98f', { spot: ['#c9a66b', '#f6e3bb'] })],
    cut: { plane: cutZ(), keys: ['li_skin'] },
    camera: [0.2, 2.4, 4.8], target: [-0.1, -1.2, 0],
    frame(dt, t) { headG2.rotation.y = Math.sin(t * 0.8) * 0.0; head.position.y = Y; },
  };
}

// ============================================================ الأفعى
function snake() {
  const g = new THREE.Group();
  const tex = canvasTex(1024, 128, (c, w, h) => {
    c.fillStyle = '#a3a3a3'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) { const x = i * w / 26; c.fillStyle = i % 2 ? '#111827' : '#b91c1c'; c.fillRect(x, 0, w / 26 * (i % 2 ? 0.55 : 0.3), h); c.fillStyle = '#fde68a'; c.fillRect(x + w / 26 * 0.55, 0, w / 26 * 0.12, h); }
    drawScales(c, w, h, 160, 20, 'rgba(0,0,0,.35)', 'rgba(255,255,255,.12)');
  });
  const skinM = skinMat('#ffffff', tex, { roughness: 0.3, clearcoat: 0.9, bumpScale: 1.5 });
  const pts = [V(-0.05, GY + 1.05, 0.7), V(0.02, GY + 0.98, 0.42), V(0.2, GY + 0.66, 0.2), V(0.42, GY + 0.34, 0.04), V(0.6, GY + 0.2, -0.05)];
  for (let i = 1; i <= 44; i++) { const th = i / 44 * Math.PI * 2 * 1.5, r = 0.6 + th / (Math.PI * 2) * 0.46; pts.push(V(Math.cos(th) * r, GY + 0.2, -Math.sin(th) * r)); }
  const last = pts[pts.length - 1]; pts.push(last.clone().add(V(0.35, 0, 0.45)), last.clone().add(V(0.5, 0, 0.9)));
  const body = limb(pts, 0.2, skinM, { seg: 360, radial: 20, taper: 0.88 });
  // الرأس
  const curve = body.userData.curve, P0 = curve.getPointAt(0), dir = P0.clone().sub(curve.getPointAt(0.01)).normalize();
  const head = new THREE.Group(); head.position.copy(P0); head.quaternion.setFromUnitVectors(V(-1, 0, 0), dir); head.scale.setScalar(1.35);
  const headM = skinMat('#ffffff', tex, { roughness: 0.3, clearcoat: 0.9 });
  const skull = new THREE.Mesh(loft([[0.14, -0.06], [0.16, 0.12], [0.14, 0.3], [0.09, 0.42], [0, 0.46]], { segs: 36, back: () => 0.6, belly: () => 0.25, width: () => 1.15 }), headM);
  head.add(skull);
  const jaw = new THREE.Group(); const jm = new THREE.Mesh(loft([[0.11, -0.04], [0.12, 0.12], [0.09, 0.3], [0.04, 0.4], [0, 0.42]], { segs: 30, back: () => 0.15, belly: () => 0.3, width: () => 1.1 }), glossy('#fde68a'));
  jm.position.y = -0.05; jaw.add(jm); jaw.position.x = 0.0; head.add(jaw);
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) { const e = eyeHD(0.045, { iris: '#ca8a04', pupil: 'v' }); e.position.set(-0.26, 0.06, s * 0.13); e.rotation.y = s > 0 ? -1.1 : Math.PI + 1.1; eyes.add(e); }
  head.add(eyes);
  const tongue = new THREE.Group(), tM = glossy('#dc2626');
  tongue.add(limb([V(-0.4, -0.04, 0), V(-0.6, -0.05, 0)], 0.012, tM, { taper: 0, seg: 6, radial: 6 }));
  for (const s of [-1, 1]) tongue.add(limb([V(-0.6, -0.05, 0), V(-0.72, -0.06, s * 0.05)], 0.009, tM, { taper: 0.5, seg: 6, radial: 6 }));
  head.add(tongue);
  g.add(body, head); shadowAll(g); g.rotation.y = 0.3;
  return {
    parts: [
      { key: 'sk_body', obj: body, anchor: curve.getPointAt(0.55).add(V(0, 0.18, 0)) },
      { key: 'sk_eye', obj: eyes, anchor: V(-0.26, 0.12, 0.13) },
      { key: 'sk_jaw', obj: jaw, anchor: V(-0.2, -0.1, 0.05) },
      { key: 'sk_tongue', obj: tongue, anchor: V(-0.7, -0.05, 0) },
    ],
    extra: [g, seabed(3.0, '#dcc08e', { spot: ['#b9996a', '#f2e0bb'] })],
    camera: [0.5, 2.0, 4.4], target: [0, -0.95, 0],
    frame(dt, t) {
      const f = Math.max(0, Math.sin(t * 3.2)); tongue.scale.set(0.2 + f * 0.8, 1, 1);
      jaw.rotation.z = 0.1 + Math.max(0, Math.sin(t * 0.6)) * 0.28;
      head.rotation.z = 0;
    },
  };
}

// ============================================================ السلحفاة
function turtle() {
  const g = new THREE.Group(), Y = GY + 0.38;
  const shellTex = canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#5b3a1a'; c.fillRect(0, 0, w, h);
    // دروع: صف علوي (حول القطب) + صفان جانبيان
    const plate = (x, y, rw, rh) => {
      const gr = c.createRadialGradient(x, y, 4, x, y, Math.max(rw, rh)); gr.addColorStop(0, '#c08b3e'); gr.addColorStop(0.7, '#8a5a24'); gr.addColorStop(1, '#3b2410');
      c.fillStyle = gr; c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; c.lineTo(x + Math.cos(a) * rw, y + Math.sin(a) * rh); } c.closePath(); c.fill();
      c.strokeStyle = 'rgba(40,20,5,.8)'; c.lineWidth = 5; c.stroke();
      c.strokeStyle = 'rgba(255,220,150,.25)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { c.beginPath(); for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2; c.lineTo(x + Math.cos(a) * rw * k / 4, y + Math.sin(a) * rh * k / 4); } c.closePath(); c.stroke(); }
    };
    for (let i = 0; i < 4; i++) plate((i + 0.5) / 4 * w, h * 0.12, w / 8.5, h * 0.11);
    for (let i = 0; i < 8; i++) plate((i + 0.5) / 8 * w, h * 0.42, w / 17, h * 0.17);
    for (let i = 0; i < 16; i++) plate((i + 0.5) / 16 * w, h * 0.78, w / 34, h * 0.14);
  });
  const shellGeo = new THREE.SphereGeometry(1, 72, 36, 0, Math.PI * 2, 0, Math.PI * 0.5); shellGeo.scale(1.3, 0.75, 1.05);
  const shell = new THREE.Group();
  const cara = new THREE.Mesh(shellGeo, skinMat('#ffffff', shellTex, { roughness: 0.45, clearcoat: 0.7, bumpScale: 4, side: THREE.DoubleSide }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 10, 80), glossy('#5b3a1a')); rim.rotation.x = Math.PI / 2; rim.scale.set(1.31, 1.06, 1);
  const plast = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.08, 64), glossy('#e7d3a1')); plast.scale.set(1.22, 1, 0.98); plast.position.y = -0.08;
  shell.add(cara, rim, plast); shell.position.y = Y;
  const scaleT = skinTex('#7c6a45', { n: 2500, size: 4, dark: 'rgba(40,30,10,.3)' });
  const skinM = skinMat('#ffffff', scaleT, { roughness: 0.6, clearcoat: 0.2, bumpScale: 3 });
  // الرأس والعنق (ينسحب للداخل)
  const headG = new THREE.Group();
  const neck = limb([V(-0.85, Y - 0.02, 0), V(-1.2, Y + 0.08, 0), V(-1.45, Y + 0.22, 0)], 0.17, skinM, { taper: 0.25, seg: 20, radial: 16 });
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.21, 32, 20), skinM); hd.scale.set(1.35, 0.9, 0.95); hd.position.set(-1.62, Y + 0.27, 0);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 16), glossy('#3f3f1a')); beak.rotation.z = Math.PI / 2; beak.position.set(-1.88, Y + 0.24, 0); beak.scale.set(1, 1, 0.8);
  headG.add(neck, hd, beak);
  for (const s of [-1, 1]) { const e = eyeHD(0.045, { iris: '#422006', pupil: 'round', lid: '#57534e' }); e.position.set(-1.74, Y + 0.33, s * 0.15); e.rotation.y = s > 0 ? -1.1 : Math.PI + 1.1; headG.add(e); }
  // الأرجل الأربع والذيل
  const legs = new THREE.Group(), clawM = glossy('#e7e5e4');
  for (const [x, z] of [[-0.75, 0.7], [-0.75, -0.7], [0.75, 0.7], [0.75, -0.7]]) {
    const top = V(x * 0.95, Y - 0.05, z * 0.95), foot = V(x * 1.12, GY + 0.1, z * 1.18);
    legs.add(limb([top, top.clone().lerp(foot, 0.5).add(V(0, 0.02, 0)), foot], 0.17, skinM, { taper: 0.1, seg: 12, radial: 14 }));
    const pad = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 12), skinM); pad.scale.set(1.2, 0.5, 1.1); pad.position.copy(foot).y = GY + 0.06; legs.add(pad);
    for (let k = -1; k <= 1; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 8), clawM); c.position.set(foot.x + (x < 0 ? -0.17 : 0.12), GY + 0.04, foot.z + k * 0.07); c.rotation.z = x < 0 ? Math.PI / 2 : -Math.PI / 2; legs.add(c); }
  }
  legs.add(limb([V(1.15, Y - 0.05, 0), V(1.45, Y - 0.12, 0.05)], 0.07, skinM, { taper: 0.9, seg: 8 }));
  // البيض في حفرة رملية
  const eggs = new THREE.Group(), eM = mat('#fafaf9', { roughness: 0.75, clearcoat: 0.1 });
  [[1.9, 0.9], [2.1, 1.1], [1.95, 1.25], [2.2, 0.85], [2.05, 1.0]].forEach(([x, z], i) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), eM); e.scale.set(1, 1.05, 1); e.position.set(x, GY + 0.1 + (i === 4 ? 0.12 : 0), z); eggs.add(e); });
  // الرئتان تحت الغطاء
  const lungs = new THREE.Group(), lM = glossy('#fda4af', { emissive: C('#be123c'), emissiveIntensity: 0.12 });
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), lM); l.scale.set(2.4, 0.6, 1); l.position.set(0, Y + 0.38, s * 0.38); lungs.add(l); }
  g.add(shell, headG, legs, eggs, lungs); shadowAll(g); g.rotation.y = 0.5;
  return {
    parts: [
      { key: 'tu_shell', obj: shell, shell: true, anchor: V(0.1, 0.8, 0.2) },
      { key: 'tu_head', obj: headG, anchor: V(-1.62, Y + 0.55, 0) },
      { key: 'tu_legs', obj: legs, anchor: V(-0.85, GY + 0.35, 0.85) },
      { key: 'tu_eggs', obj: eggs, anchor: V(2.05, GY + 0.4, 1.0) },
      { key: 'tu_lungs', obj: lungs, anchor: V(0, Y + 0.45, -0.38) },
    ],
    extra: [g, seabed(3.2, '#e8d2a3', { spot: ['#cdb27e', '#f6e8c6'] })],
    cut: { plane: cutZ(), keys: ['tu_shell'] },
    camera: [0.6, 2.4, 5.4], target: [0.2, -1.0, 0],
    frame(dt, t) { const k = ss(0.55, 0.95, (Math.sin(t * 0.5) + 1) / 2); headG.position.x = k * 0.55; headG.scale.setScalar(1 - k * 0.1); },
  };
}

// ============================================================ التمساح
function crocodile() {
  const g = new THREE.Group(), Y = GY + 0.38;
  const tex = dorsalTex('#3f4f24', '#d9d3a1', { draw(c, w, h) { drawScales(c, w, h, 28, 120, 'rgba(10,15,5,.55)', 'rgba(255,255,220,.08)'); const R = rng(3); for (let i = 0; i < 400; i++) { c.fillStyle = 'rgba(20,25,10,.35)'; c.beginPath(); c.arc(R() * w * 0.5, R() * h, 3 + R() * 6, 0, 7); c.fill(); } } });
  const skinM = skinMat('#ffffff', tex, { roughness: 0.55, clearcoat: 0.4, bumpScale: 4 });
  const prof = [[0, -3.5], [0.05, -3.1], [0.14, -2.1], [0.28, -1.1], [0.42, -0.35], [0.46, 0.3], [0.42, 0.85], [0.33, 1.18], [0.31, 1.38], [0.27, 1.62], [0.17, 1.92], [0.13, 2.4], [0.14, 2.75], [0.06, 2.9], [0, 2.93]];
  const zc = x => Math.sin(x * 0.6 + 1.0) * 0.25;
  const opt = { segs: 64, back: x => (x < -1.3 ? 0.55 : 0.7), belly: () => 0.5, width: x => (x < -1.3 ? 1.35 : x > 0.9 ? 0.75 : 1.2), warp: (x, y, z) => [x, y, z + zc(x)] };
  const [tailG, bodyG, headGeo] = loftSplit(prof, [[-3.5, -0.85], [-0.85, 1.3], [1.3, 2.93]], opt);
  const tail = new THREE.Mesh(tailG, skinM), body = new THREE.Mesh(bodyG, skinM), headM = new THREE.Mesh(headGeo, skinM);
  for (const m of [tail, body, headM]) m.position.y = Y;
  // الرأس: أسنان على جانبي الفكين + فتحتا الأنف
  const head = new THREE.Group(); head.add(headM);
  const toothM = glossy('#fefce8'), toothG = new THREE.ConeGeometry(0.022, 0.08, 6);
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) {
    const x = -1.45 - i * 0.1, a = -x, r = a < 1.9 ? 0.27 - (a - 1.45) * 0.2 : 0.14;
    const t1 = new THREE.Mesh(toothG, toothM); t1.position.set(x, Y - 0.02, zc(x) + s * r * 1.32 * (x < -1.3 ? 1 : 1)); t1.rotation.x = Math.PI; head.add(t1);
    if (i % 2) { const t2 = new THREE.Mesh(toothG, toothM); t2.position.set(x - 0.05, Y - 0.06, zc(x) + s * r * 1.25); head.add(t2); }
  }
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), glossy('#111')); n.position.set(-2.82, Y + 0.08, zc(-2.82) + s * 0.04); head.add(n); }
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) { const bump = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 14), skinM); bump.position.set(-1.62, Y + 0.17, zc(-1.62) + s * 0.17); const e = eyeHD(0.06, { iris: '#ca8a04', pupil: 'v' }); e.position.set(-1.64, Y + 0.21, zc(-1.62) + s * 0.19); e.rotation.y = s > 0 ? -1.0 : Math.PI + 1.0; e.rotation.z = 0; eyes.add(bump, e); }
  // صفائح ظهرية
  const sc = [], R = rng(6);
  for (let i = 0; i < 46; i++) { const x = 1.2 - i * 0.09, a = -x; const rr = a > 0.3 ? 0.42 : a > -0.85 ? 0.46 - Math.abs(a) * 0.04 : Math.max(0.06, 0.28 + (a + 0.85) * 0.14); const rows = x > 0.9 ? 2 : 4; for (let k = 0; k < rows; k++) { const off = (k - (rows - 1) / 2) * 0.13 * Math.min(1, rr / 0.3); sc.push({ p: V(x, Y + rr * (x < -1.3 ? 0.55 : 0.7) * 0.98 + 0.01, zc(x) + off), s: 0.8 + R() * 0.3 }); } }
  const scG = new THREE.SphereGeometry(0.045, 10, 6); scG.scale(1.3, 0.8, 1);
  const scutes = new THREE.InstancedMesh(scG, skinMat('#2f3b1a', null, { roughness: 0.5, clearcoat: 0.4 }), sc.length);
  const M = new THREE.Matrix4(); sc.forEach((it, i) => { M.makeScale(it.s, it.s, it.s).setPosition(it.p); scutes.setMatrixAt(i, M); });
  // الأرجل
  const legs = new THREE.Group(), clawM = glossy('#1c1917');
  const legM = skinMat('#4a5a2c', skinTex('#3f4f24', { n: 3000, size: 4, dark: 'rgba(10,15,5,.4)' }), { roughness: 0.55, clearcoat: 0.3, bumpScale: 3 });
  for (const [x, back] of [[-0.75, false], [0.75, true]]) for (const s of [-1, 1]) {
    const a = V(x, Y - 0.08, zc(x) + s * 0.42), el = V(x + (back ? 0.2 : -0.12), Y + 0.04, zc(x) + s * 0.78), f = V(x + (back ? 0.1 : -0.25), GY + 0.06, zc(x) + s * 0.92);
    legs.add(limb([a, el, f], back ? 0.15 : 0.12, legM, { taper: 0.45, seg: 20, radial: 12 }));
    legs.add(toes(f, back ? (s > 0 ? 0.8 : -0.8) : (s > 0 ? 2.3 : -2.3), back ? 4 : 5, 0.22, 0.03, legM, { spread: 0.35, claw: clawM, ground: GY + 0.03 }));
  }
  g.add(tail, body, head, eyes, scutes, legs); shadowAll(g); g.rotation.y = -0.25;
  // ماء ضحل وطين
  const mud = seabed(3.6, '#7a6a48', { spot: ['#5e5236', '#9a875e'] });
  return {
    parts: [
      { key: 'cd_body', obj: body, anchor: V(0, 0.38, zc(0) + 0.35) },
      { key: 'cd_scutes', obj: scutes, anchor: V(0.2, Y + 0.4, zc(0.2)) },
      { key: 'cd_head', obj: head, anchor: V(-2.3, Y + 0.18, zc(-2.3)) },
      { key: 'cd_eyes', obj: eyes, anchor: V(-1.64, Y + 0.32, zc(-1.62) + 0.19) },
      { key: 'cd_legs', obj: legs, anchor: V(-0.95, GY + 0.3, zc(-0.75) + 0.95) },
      { key: 'cd_tail', obj: tail, anchor: V(2.2, 0.2, zc(2.2)) },
    ],
    extra: [g, mud],
    camera: [0.2, 3.0, 6.6], target: [-0.3, -1.1, 0],
    frame(dt, t) { tail.rotation.y = Math.sin(t * 0.8) * 0.0; },
  };
}

export const MODELS = [
  { id: 'ray', name: 'الشفنين', build: ray },
  { id: 'frog', name: 'الضفدع', build: frog },
  { id: 'salamander', name: 'السلمندر المرقط', build: salamander },
  { id: 'lizard', name: 'السحلية', build: lizard },
  { id: 'snake', name: 'الأفعى', build: snake },
  { id: 'turtle', name: 'السلحفاة', build: turtle },
  { id: 'croc', name: 'التمساح', build: crocodile },
];
