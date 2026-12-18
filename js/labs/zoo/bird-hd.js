// =====================================================================
// الطائر المطوَّر (نسخة تجريبية منفصلة — لا يستخدمها أي مختبر حالياً)
// مستوحى من البلبل أبيض الخد، وهو من الطيور الشائعة في البحرين.
// يحافظ على الأجزاء نفسها التي يستخدمها مختبر «الطيور والثدييات»:
//   body, beak, down, wings, tail, legs, bones, sacs, heart  + g.userData.flap(t)
// فاعتماده لاحقاً في المنصة استبدال مباشر لدالة bird() دون تغيير الأنشطة.
// كل الأشكال والخامات مبنية برمجياً: لا ملفات خارجية، ويعمل دون إنترنت.
// =====================================================================
import * as THREE from 'three';
import { mat, glassMat, canvasTex } from '../../core/stage.js';
import { tubeThrough } from '../../core/fauna.js';

const C = c => new THREE.Color(c);
const clamp01 = v => Math.max(0, Math.min(1, v));
/** smoothstep من a إلى b (يعمل أيضاً إذا كانت a > b) */
const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** نافذة ناعمة: 1 داخل [a,b] وتتلاشى خلال f */
const win = (v, a, b, f) => ss(a - f, a, v) * (1 - ss(b, b + f, v));

// ------------------------------------------------------------ textures
/** نقش ريش متراكب (حراشف ناعمة) بتدرج رمادي — يضرب في ألوان الرؤوس */
function scallopTex(rows = 16, cols = 18, contrast = 0.22) {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    const dx = w / cols, dy = h / rows;
    for (let r = -1; r <= rows + 1; r++) for (let k = -1; k <= cols + 1; k++) {
      const x = k * dx + (r % 2) * dx / 2 + (Math.random() - 0.5) * dx * 0.3, y = r * dy + (Math.random() - 0.5) * dy * 0.3;
      const g = c.createRadialGradient(x, y - dy * 0.2, dy * 0.15, x, y, dx * 0.62);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(60,50,40,${contrast})`);
      c.fillStyle = g; c.beginPath(); c.ellipse(x, y, dx * 0.62, dy * 0.95, 0, 0, Math.PI); c.fill();
      // شعيرات دقيقة
      c.strokeStyle = `rgba(80,70,60,${contrast * 0.35})`; c.lineWidth = 0.8;
      for (let i = 0; i < 5; i++) { const a = Math.PI * (0.2 + i * 0.15); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * dx * 0.55, y + Math.sin(a) * dy * 0.85); c.stroke(); }
    }
  });
}

/** ريشة كاملة (نصل + محور + أسلات) بخلفية شفافة؛ الطول على المحور الأفقي */
function featherTex(base, tip, edge, tipWhite = false) {
  return canvasTex(512, 128, (c, w, h) => {
    const m = h / 2;
    const path = () => { c.beginPath(); c.moveTo(4, m); c.bezierCurveTo(w * 0.25, m - h * 0.42, w * 0.75, m - h * 0.40, w - 4, m - h * 0.06); c.quadraticCurveTo(w, m + h * 0.05, w - 10, m + h * 0.14); c.bezierCurveTo(w * 0.7, m + h * 0.38, w * 0.3, m + h * 0.36, 4, m); c.closePath(); };
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, base); g.addColorStop(0.62, base); g.addColorStop(0.92, tip); g.addColorStop(1, tipWhite ? '#f5f5f4' : tip);
    path(); c.fillStyle = g; c.fill();
    c.save(); path(); c.clip();
    // أسلات (خطوط مائلة من المحور)
    for (let x = 8; x < w; x += 4) {
      c.strokeStyle = 'rgba(0,0,0,0.13)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(x, m); c.lineTo(x + 26, m - h * 0.45); c.moveTo(x, m); c.lineTo(x + 22, m + h * 0.45); c.stroke();
    }
    // حافة فاتحة
    c.lineWidth = 6; c.strokeStyle = edge; path(); c.stroke();
    c.restore();
    // المحور (الريشة الوسطى)
    c.strokeStyle = 'rgba(235,228,215,0.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(2, m); c.quadraticCurveTo(w * 0.5, m - 3, w - 8, m - h * 0.03); c.stroke();
  });
}

function fluffTex(bg = '#f8fafc') {
  return canvasTex(256, 256, (c, w) => {
    c.fillStyle = bg; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 3500; i++) {
      const x = Math.random() * w, y = Math.random() * w, a = Math.random() * 6.28, l = 3 + Math.random() * 7;
      c.strokeStyle = `rgba(148,163,184,${Math.random() * 0.3})`; c.lineWidth = 0.7;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 1) * l, y + Math.sin(a + 1) * l, x + Math.cos(a) * l * 1.6, y + Math.sin(a) * l * 1.6); c.stroke();
    }
  });
}

function barkTex() {
  return canvasTex(256, 512, (c, w, h) => {
    c.fillStyle = '#6b4f36'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = Math.random() * w; c.strokeStyle = `rgba(${30 + Math.random() * 30},${20 + Math.random() * 20},10,${0.3 + Math.random() * 0.4})`; c.lineWidth = 1 + Math.random() * 3; c.beginPath(); c.moveTo(x, 0); for (let y = 0; y < h; y += 32) c.lineTo(x + Math.sin(y * 0.05 + i) * 4, y); c.stroke(); }
    for (let i = 0; i < 25; i++) { c.fillStyle = 'rgba(160,140,110,.25)'; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 6, 3, 0, 0, 6.3); c.fill(); }
  });
}

function scaleTex() {
  return canvasTex(64, 256, (c, w, h) => {
    c.fillStyle = '#3f3f46'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2;
    for (let y = 6; y < h; y += 12) { c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(w / 2, y + 5, w, y); c.stroke(); }
  });
}

// ------------------------------------------------------------ body shape (جسم ورأس في سطح واحد متصل)
// المقطع الجانبي: [نصف القطر، الموضع على المحور] من نهاية الجسم (الذيل) إلى قاعدة المنقار
const PROFILE = [[0, -1.38], [0.13, -1.3], [0.34, -1.1], [0.62, -0.74], [0.83, -0.3], [0.89, 0.15], [0.81, 0.55], [0.6, 0.88], [0.49, 1.1], [0.51, 1.36], [0.46, 1.6], [0.33, 1.8], [0.17, 1.93], [0, 1.98]];
const lift = x => 0.68 * ss(-0.45, -1.35, x) + 0.12 * ss(0.6, 1.38, x); // ارتفاع خط المنتصف (الرقبة والرأس للأعلى)

function bodyGeometry(radialScale = 1, colored = true) {
  const pts = new THREE.SplineCurve(PROFILE.map(([r, a]) => new THREE.Vector2(r * radialScale, a))).getPoints(110).map(p => new THREE.Vector2(Math.max(0, p.x), p.y));
  pts[0].x = 0; pts[pts.length - 1].x = 0;
  const geo = new THREE.LatheGeometry(pts, 72);
  geo.rotateZ(Math.PI / 2); // المحور على x، والرأس عند x السالبة
  const pos = geo.attributes.position, cols = [];
  const back = C('#6e6258'), belly = C('#dcd6cb'), black = C('#1c1917'), white = C('#f4f1ea'), yellow = C('#f5c518'), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); let y = pos.getY(i), z = pos.getZ(i);
    const yr = y; // الارتفاع النسبي قبل الرفع
    const chest = 1 + 0.12 * win(x, -0.7, 0.3, 0.4); // صدر ممتلئ
    y *= y < 0 ? chest : 0.94;
    z *= 0.84 + 0.08 * ss(-0.9, -1.4, x); // الجسم مضغوط جانبياً، والرأس أكثر استدارة
    pos.setXYZ(i, x, y + lift(x), z);
    if (colored) {
      tmp.copy(back).lerp(belly, ss(-0.02, -0.5, yr));
      tmp.lerp(black, ss(-0.9, -1.2, x)); // الرأس والحلق أسود
      const cheek = win(x, -1.55, -1.08, 0.12) * win(yr, -0.28, 0.1, 0.1) * ss(0.16, 0.3, Math.abs(z));
      tmp.lerp(white, cheek); // البقعة البيضاء على الخد
      tmp.lerp(yellow, ss(0.55, 1.0, x) * ss(-0.08, -0.32, yr)); // الريش الأصفر تحت الذيل
      cols.push(tmp.r, tmp.g, tmp.b);
    }
  }
  if (colored) geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return geo;
}

/** ريشة: مستوى منحنٍ بطول L وعرض W، قاعدتها عند الأصل وتمتد على +x */
function featherMesh(L, W, material, curl = 0) {
  const geo = new THREE.PlaneGeometry(L, W, 10, 2); geo.translate(L / 2, 0, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = p.getX(i) / L, v = p.getY(i) / (W / 2); p.setZ(i, curl * t * t * L + 0.025 * W * (1 - v * v)); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, material); m.castShadow = true; return m;
}

// ------------------------------------------------------------ the bird
export function birdHD() {
  const g = new THREE.Group();
  const nearSide = []; // ما يُخفى في وضع المقطع ليظهر الداخل

  // ---- الجسم والرأس
  const scal = scallopTex(16, 18, 0.16); scal.repeat.set(18, 10);
  const bump = scallopTex(16, 18, 0.35); bump.colorSpace = THREE.NoColorSpace; bump.repeat.set(18, 10);
  const bodyMat = mat('#ffffff', { vertexColors: true, map: scal, bumpMap: bump, bumpScale: 0.5, roughness: 0.88, clearcoat: 0, sheen: 0.18, sheenRoughness: 0.6, sheenColor: C('#8a7b6b'), side: THREE.DoubleSide });
  const body = new THREE.Group();
  const skin = new THREE.Mesh(bodyGeometry(), bodyMat); skin.castShadow = true; body.add(skin);

  // العينان: قزحية بنية لامعة + حلقة + انعكاس ضوء
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(-1.63, 0.8, s * 0.355); e.rotation.y = s > 0 ? -0.35 : Math.PI + 0.35;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.085, 28, 20), mat('#2a1408', { roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.02 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 10, 32), mat('#0c0a09', { roughness: 0.6 }));
    const spec = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); spec.position.set(-0.03, 0.03, 0.075);
    e.add(ball, ring, spec); body.add(e); eyes.push(e);
  }

  // ---- المنقار: فك علوي مقوس قليلاً وفك سفلي
  const beak = new THREE.Group(); beak.position.set(-1.9, 0.655, 0);
  const beakMat = mat('#1f1d1b', { roughness: 0.32, clearcoat: 0.6 });
  const mandible = (r, L, bend, sy) => {
    const geo = new THREE.ConeGeometry(r, L, 28, 10); geo.translate(0, L / 2, 0); geo.rotateZ(Math.PI / 2); // الرأس المدبب نحو -x
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = -p.getX(i) / L; p.setY(i, p.getY(i) * sy - bend * t * t); p.setZ(i, p.getZ(i) * 0.9); }
    geo.computeVertexNormals(); return new THREE.Mesh(geo, beakMat);
  };
  const upper = mandible(0.11, 0.46, 0.07, 0.8); upper.position.y = 0.025;
  const lower = mandible(0.085, 0.38, 0.02, 0.6); lower.position.y = -0.035;
  beak.add(upper, lower);

  // ---- الزغب: طبقة داخلية ناعمة تحت الريش (تظهر في المقطع)
  const down = new THREE.Mesh(bodyGeometry(0.9, false), mat('#f8fafc', { map: fluffTex(), roughness: 1, clearcoat: 0, sheen: 1, sheenRoughness: 0.8, sheenColor: C('#ffffff'), side: THREE.DoubleSide }));

  // ---- الجناحان المطويّان: ريش أولي طويل + ريش ثانوي + ثلاثة صفوف من الريش الغطائي
  const fPrim = mat('#ffffff', { map: featherTex('#4a3f36', '#221c17', 'rgba(205,190,170,.3)'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, clearcoat: 0, sheen: 0.12, sheenColor: C('#a8a29e') });
  const fSec = mat('#ffffff', { map: featherTex('#5a4d42', '#2f2721', 'rgba(215,200,180,.32)'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, clearcoat: 0, sheen: 0.12, sheenColor: C('#a8a29e') });
  const fCov = mat('#ffffff', { map: featherTex('#6f6256', '#55493f', 'rgba(225,212,195,.4)'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, clearcoat: 0, sheen: 0.12, sheenColor: C('#a8a29e') });
  const wings = new THREE.Group(); const wingL = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(-0.7, 0.5, s * 0.74);
    const put = (m, x, y, dz, rz, ry) => { m.rotation.order = 'YZX'; m.rotation.z = rz; m.rotation.y = s * ry; m.position.set(x, y, s * dz); if (s < 0) m.scale.z = -1; w.add(m); };
    for (let i = 0; i < 9; i++) { const t = i / 8; put(featherMesh(1.6 + t * 0.35, 0.32, fPrim, -0.27 + t * 0.02), 0.02 + t * 0.26, -0.06 - t * 0.18, t * 0.004, -0.16 - t * 0.035, 0.0); }
    for (let i = 0; i < 8; i++) { const t = i / 7; put(featherMesh(1.08 + t * 0.2, 0.32, fSec, -0.2), -0.12 + t * 0.4, 0.1 - t * 0.2, 0.018, -0.19 - t * 0.04, 0.0); }
    for (let row = 0; row < 3; row++) for (let i = 0; i < 8; i++) { const t = i / 7; put(featherMesh(0.5 + row * 0.08, 0.24, fCov, -0.08), -0.2 + t * 0.7, 0.2 - row * 0.12 - t * 0.12, 0.036 + row * 0.012, -0.24 - row * 0.02, 0.0); }
    wings.add(w); wingL.push({ w, s }); if (s > 0) nearSide.push(w);
  }

  // ---- الذيل: مروحة من الريش الطويل بأطراف بيضاء + ريش أصفر تحت الذيل
  const tail = new THREE.Group(); tail.position.set(1.12, 0.24, 0); tail.rotation.z = 0.1;
  const fTail = mat('#ffffff', { map: featherTex('#4a3f36', '#3a3029', 'rgba(200,185,165,.45)', true), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8, clearcoat: 0 });
  const fVent = mat('#ffffff', { map: featherTex('#f5c518', '#eab308', 'rgba(255,240,180,.7)'), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, clearcoat: 0, sheen: 0.6, sheenColor: C('#fff') });
  for (let i = 0; i < 10; i++) {
    const b = -0.2 + (i / 9) * 0.4, f = featherMesh(1.4 - Math.abs(b) * 0.4, 0.36, fTail, 0.04);
    f.rotation.order = 'YXZ'; f.rotation.y = -b; f.rotation.x = -Math.PI / 2; f.position.y = 0.02 - Math.abs(b) * 0.05; tail.add(f);
  }
  for (let i = 0; i < 5; i++) { const b = -0.25 + (i / 4) * 0.5, f = featherMesh(0.6, 0.26, fVent, 0.02); f.rotation.order = 'YXZ'; f.rotation.y = -b; f.rotation.x = -Math.PI / 2; f.position.set(-0.15, -0.1, 0); tail.add(f); }

  // ---- الرجلان: فخذ مكسو بالريش + ساق حرشفية + أصابع (3 للأمام و1 للخلف) تقبض على الغصن
  const legs = new THREE.Group();
  const legMat = mat('#ffffff', { map: scaleTex(), roughness: 0.55, clearcoat: 0.3 });
  const thighMat = mat('#c9c1b4', { map: fluffTex('#c9c1b4'), roughness: 1, clearcoat: 0, sheen: 0.8, sheenColor: C('#fff') });
  const PY = -1.58, PR = 0.09; // الغصن
  for (const z of [-1, 1]) {
    const zz = z * 0.3;
    const thigh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), thighMat); thigh.scale.set(1, 1.35, 0.85); thigh.position.set(0.14, -0.62, z * 0.26); legs.add(thigh); if (z > 0) nearSide.push(thigh);
    legs.add(tubeThrough([[0.12, -0.75, z * 0.28], [0.17, -1.12, zz], [0.22, PY + PR + 0.04, zz]], 0.045, '#3f3f46', { seg: 20, radial: 12, material: legMat, taper: 0.25 }));
    const toe = pts => legs.add(tubeThrough(pts, 0.03, '#3f3f46', { seg: 18, radial: 8, material: legMat, taper: 0.7 }));
    for (const dz of [-0.07, 0, 0.07]) toe([[0.22, PY + PR + 0.04, zz], [0.12, PY + PR + 0.02, zz + dz], [0.11, PY + 0.02, zz + dz * 1.2], [0.16, PY - PR - 0.01, zz + dz * 1.25]]);
    toe([[0.22, PY + PR + 0.04, zz], [0.33, PY + PR + 0.01, zz], [0.34, PY, zz], [0.28, PY - PR, zz]]);
  }
  const perch = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR * 1.15, 3.0, 24), mat('#ffffff', { map: barkTex(), roughness: 0.95, clearcoat: 0 }));
  perch.rotation.x = Math.PI / 2; perch.rotation.y = 0.06; perch.position.set(0.22, PY, 0); perch.castShadow = perch.receiveShadow = true;

  // ---- الهيكل العظمي الخفيف (يظهر في المقطع)
  const bm = mat('#f3e9d2', { roughness: 0.5, clearcoat: 0.2 });
  const bones = new THREE.Group();
  const spine = new THREE.CatmullRomCurve3([[-1.45, 0.66, 0], [-1.05, 0.42, 0], [-0.55, 0.5, 0], [0.2, 0.52, 0], [0.75, 0.4, 0], [1.05, 0.3, 0]].map(p => new THREE.Vector3(...p)));
  bones.add(tubeThrough(spine.points, 0.022, '#f3e9d2', { seg: 60, material: bm }));
  for (let i = 0; i <= 24; i++) { // فقرات
    const t = i / 24, p = spine.getPointAt(t), tg = spine.getTangentAt(t);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 12), bm); v.position.copy(p); v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tg); bones.add(v);
  }
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.24, 28, 20), bm); skull.scale.set(1.2, 0.85, 0.8); skull.position.set(-1.55, 0.74, 0); bones.add(skull);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = -0.6 + i * 0.2; bones.add(tubeThrough([[x, 0.5, s * 0.04], [x + 0.08, 0.32, s * 0.4], [x + 0.05, -0.08, s * 0.48], [x - 0.06, -0.36, s * 0.26]], 0.018, '#f3e9d2', { seg: 20, radial: 6, material: bm })); }
  const keelShape = new THREE.Shape(); keelShape.moveTo(-0.9, -0.36); keelShape.lineTo(0.38, -0.42); keelShape.quadraticCurveTo(0.05, -0.62, -0.3, -0.9); keelShape.quadraticCurveTo(-0.75, -0.62, -0.9, -0.36);
  const keel = new THREE.Mesh(new THREE.ExtrudeGeometry(keelShape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), bm); keel.position.z = -0.025; bones.add(keel); // عظم القص (القصّ الزورقي)
  bones.add(tubeThrough([[-0.9, 0.22, -0.26], [-1.0, 0.0, -0.1], [-1.04, -0.12, 0], [-1.0, 0.0, 0.1], [-0.9, 0.22, 0.26]], 0.022, '#f3e9d2', { seg: 30, material: bm })); // عظم الترقوة (الشوكة)
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), bm); pelvis.scale.set(0.42, 0.08, 0.24); pelvis.position.set(0.45, 0.36, 0); bones.add(pelvis);
  const pyg = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 12), bm); pyg.rotation.z = -Math.PI / 2; pyg.position.set(1.13, 0.29, 0); bones.add(pyg);
  for (const s of [-1, 1]) {
    bones.add(tubeThrough([[0.45, 0.32, s * 0.28], [0.25, -0.2, s * 0.3], [0.15, -0.62, s * 0.28]], 0.035, '#f3e9d2', { seg: 16, material: bm }));
    bones.add(tubeThrough([[-0.75, 0.36, s * 0.45], [-0.25, 0.15, s * 0.62], [-0.65, 0.05, s * 0.66], [0.1, -0.05, s * 0.68]], 0.03, '#f3e9d2', { seg: 30, material: bm })); // عظام الجناح المطوي
  }

  // ---- الرئتان والأكياس الهوائية
  const sacs = new THREE.Group();
  const lungMat = mat('#f472b6', { roughness: 0.55, clearcoat: 0.3 });
  const sacMat = glassMat('#bae6fd', 0.45, { depthWrite: true, emissive: C('#38bdf8'), emissiveIntensity: 0.18 });
  const sacList = [];
  for (const s of [-1, 1]) {
    const lung = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), lungMat); lung.scale.set(1.6, 0.65, 0.75); lung.position.set(-0.4, 0.32, s * 0.22); sacs.add(lung);
    for (const [x, y, r] of [[-1.0, 0.3, 0.12], [-0.3, -0.05, 0.19], [0.18, -0.08, 0.2], [0.66, 0.02, 0.2]]) {
      const sc = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), sacMat); sc.position.set(x, y, s * (x > 0.5 ? 0.24 : 0.31)); sacs.add(sc); sacList.push(sc);
      sacs.add(tubeThrough([[-0.4, 0.32, s * 0.22], [(x - 0.4) / 2, (y + 0.32) / 2 + 0.05, s * 0.28], [x, y, s * 0.33]], 0.018, '#f9a8d4', { seg: 12, radial: 6, material: lungMat }));
    }
  }
  const ic = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), sacMat); ic.position.set(-0.88, -0.18, 0); sacs.add(ic); sacList.push(ic);

  // ---- القلب: كبير، بشكل كمثري، مع الشريان الأبهر
  const heartG = new THREE.LatheGeometry(new THREE.SplineCurve([[0, -0.3], [0.12, -0.24], [0.2, -0.08], [0.22, 0.08], [0.17, 0.2], [0, 0.24]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(30), 40);
  const heart = new THREE.Group(); heart.position.set(-0.62, -0.12, 0); heart.rotation.z = 0.35;
  const hm = mat('#c81e1e', { roughness: 0.3, clearcoat: 0.8 });
  heart.add(new THREE.Mesh(heartG, hm), tubeThrough([[0, 0.18, 0], [-0.05, 0.38, 0], [0.12, 0.45, 0], [0.2, 0.3, 0]], 0.045, '#b91c1c', { seg: 20, material: hm }));

  g.add(body, beak, down, wings, tail, legs, bones, sacs, heart, perch);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });

  // ---- حركة هادئة: تنفس، رفّة ذيل، نبض القلب
  // المقطع يقص النصف القريب من الجسم؛ نخفي معه الجناح والفخذ القريبين حتى لا يحجبا الأعضاء الداخلية
  g.userData.setCut = on => { for (const o of nearSide) o.visible = !on; };
  g.userData.flap = t => {
    const br = Math.sin(t * 2.6);
    skin.scale.set(1, 1 + br * 0.012, 1 + br * 0.015); down.scale.copy(skin.scale);
    for (const sc of sacList) sc.scale.setScalar(1 + br * 0.07);
    for (const { w, s } of wingL) w.rotation.x = s * (0.015 + br * 0.012);
    const flick = Math.pow(Math.max(0, Math.sin(t * 0.9)), 24);
    tail.rotation.z = 0.1 + flick * 0.22;
    const beat = Math.pow(Math.max(0, Math.sin(t * 7)), 6); heart.scale.setScalar(1 + beat * 0.07);
    const blink = (t % 4.2) < 0.12 ? 0.15 : 1; for (const e of eyes) e.scale.y = blink;
  };
  return { g, body, beak, down, wings, tail, legs, bones, sacs, heart, perch };
}
