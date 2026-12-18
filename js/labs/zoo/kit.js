// =====================================================================
// عُدّة بناء الكائنات الحية عالية الجودة (مشتركة بين دروس الحيوانات)
// أجسام انسيابية متصلة، خامات جلد/حراشف/فرو/قشور مرسومة برمجياً، عيون لامعة، أطراف مفصلية.
// كل شيء يُبنى داخل المتصفح: بلا ملفات خارجية، ويعمل دون إنترنت.
// =====================================================================
import * as THREE from 'three';
import { mat, glassMat, canvasTex, rng } from '../../core/stage.js';
import { tubeThrough } from '../../core/fauna.js';

export { THREE, mat, glassMat, canvasTex, rng, tubeThrough };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const C = c => new THREE.Color(c);
export const clamp01 = v => Math.max(0, Math.min(1, v));
/** smoothstep من a إلى b (يعمل أيضاً إذا كانت a > b) */
export const ss = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** نافذة ناعمة: 1 داخل [a,b] وتتلاشى خلال f */
export const win = (v, a, b, f) => ss(a - f, a, v) * (1 - ss(b, b + f, v));

// ------------------------------------------------------------ bodies
/**
 * جسم انسيابي متصل على المحور x (الرأس عند x السالبة):
 * profile: [[نصف القطر، الموضع]] من الذيل (موضع سالب) إلى الرأس (موجب)
 * o.lift(x) رفع خط المنتصف، o.back(x)/o.belly(x) تسطيح الظهر/البطن، o.width(x) العرض الجانبي
 * o.color(x, yr, z) لون كل رأس (اختياري)، o.radial تكبير/تصغير نصف القطر
 */
export function loft(profile, o = {}) {
  const k = o.radial ?? 1;
  const pts = new THREE.SplineCurve(profile.map(([r, a]) => new THREE.Vector2(r * k, a))).getPoints(o.steps || 110).map(p => new THREE.Vector2(Math.max(0, p.x), p.y));
  if (o.closeEnds !== false) { pts[0].x = 0; pts[pts.length - 1].x = 0; }
  return shapeLathe(pts, o);
}
/**
 * مثل loft لكن يقسم الجسم إلى مناطق منفصلة قابلة للضغط (ذيل/جذع/عنق/رأس) بلا فواصل ظاهرة.
 * ranges: [[a0, a1], ...] بإحداثيات الملف الجانبي نفسها (a)
 */
export function loftSplit(profile, ranges, o = {}) {
  const k = o.radial ?? 1;
  const pts = new THREE.SplineCurve(profile.map(([r, a]) => new THREE.Vector2(r * k, a))).getPoints(o.steps || 220).map(p => new THREE.Vector2(Math.max(0, p.x), p.y));
  pts[0].x = 0; pts[pts.length - 1].x = 0;
  return ranges.map(([a0, a1]) => {
    let i0 = pts.findIndex(p => p.y >= a0), i1 = pts.length - 1 - [...pts].reverse().findIndex(p => p.y <= a1);
    i0 = Math.max(0, i0 - 1); i1 = Math.min(pts.length - 1, i1 + 1);
    return shapeLathe(pts.slice(i0, i1 + 1).map(p => p.clone()), o);
  });
}
function shapeLathe(pts, o) {
  const geo = new THREE.LatheGeometry(pts, o.segs || 64);
  geo.rotateZ(Math.PI / 2);
  const pos = geo.attributes.position, cols = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); let y = pos.getY(i), z = pos.getZ(i);
    const yr = y;
    y *= y < 0 ? (o.belly ? o.belly(x) : 1) : (o.back ? o.back(x) : 1);
    z *= o.width ? o.width(x, yr) : 1;
    if (o.warp) { const w = o.warp(x, y, z); x !== undefined && pos.setXYZ(i, w[0], w[1] + (o.lift ? o.lift(w[0]) : 0), w[2]); }
    else pos.setXYZ(i, x, y + (o.lift ? o.lift(x) : 0), z);
    if (o.color) { const c = o.color(x, yr, z); cols.push(c.r, c.g, c.b); }
  }
  if (o.color) geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  return geo;
}

/** مجسم دوراني رأسي (المحور y): profile [[r, y]] */
export function lathe(profile, segs = 48, steps = 60) {
  const pts = new THREE.SplineCurve(profile.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(steps).map(p => new THREE.Vector2(Math.max(0.0005, p.x), p.y));
  const g = new THREE.LatheGeometry(pts, segs); g.computeVertexNormals(); return g;
}

/** إزاحة عضوية ناعمة لرؤوس شكل ما (تموجات طبيعية) */
export function wobble(geo, amp = 0.05, freq = 3, seed = 1) {
  const pos = geo.attributes.position, v = new THREE.Vector3();
  const f = (x, y, z) => Math.sin(x * freq + seed) * Math.sin(y * freq * 1.3 + seed * 2) * Math.sin(z * freq * 0.9 + seed * 3);
  const map = new Map();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    let d = map.get(key); if (d === undefined) { d = f(v.x, v.y, v.z) * amp; map.set(key, d); }
    const n = v.clone().normalize(); v.addScaledVector(n, d); pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); return geo;
}

/** طرف مخروطي ناعم عبر نقاط (ساق، ذراع، لامسة، قرن استشعار) */
export function limb(points, r0, material, o = {}) {
  return tubeThrough(points, r0, '#fff', { seg: o.seg || 24, radial: o.radial || 12, material, taper: o.taper ?? 0.55 });
}

/** طرف مفصلي (للمفصليات): قطع منفصلة بمفاصل كروية بين النقاط */
export function jointed(points, r, material, o = {}) {
  const g = new THREE.Group(); const P = points.map(p => (p.isVector3 ? p : V(...p)));
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], len = a.distanceTo(b), rr = r * (1 - (o.taper ?? 0.4) * (i / (P.length - 1)));
    const seg = new THREE.Mesh(new THREE.CapsuleGeometry(rr, Math.max(0.001, len - rr * 2), 4, 10), material);
    seg.position.copy(a).add(b).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    seg.castShadow = true; g.add(seg);
  }
  return g;
}

/** حلقات/قطع متتالية على منحنى (ديدان، عديدات الأرجل، بطن الحشرات) */
export function segmentsAlong(curve, n, radiusAt, material, o = {}) {
  const g = new THREE.Group(); const list = [];
  for (let i = 0; i < n; i++) {
    const t = (o.t0 ?? 0) + (i + 0.5) / n * ((o.t1 ?? 1) - (o.t0 ?? 0));
    const p = curve.getPointAt(t), tg = curve.getTangentAt(t), r = radiusAt(i / (n - 1 || 1));
    const len = curve.getLength() * ((o.t1 ?? 1) - (o.t0 ?? 0)) / n;
    const geo = o.geo ? o.geo(r, len, i) : new THREE.SphereGeometry(1, 24, 14);
    const m = new THREE.Mesh(geo, typeof material === 'function' ? material(i) : material);
    if (!o.geo) m.scale.set(r * (o.flat ?? 1), len * 0.62, r);
    m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 1, 0), tg); m.castShadow = true;
    g.add(m); list.push({ m, p, tg, r, t });
  }
  g.userData.list = list; return g;
}

// ------------------------------------------------------------ eyes
/** عين عالية الجودة: مقلة + قزحية ملونة + بؤبؤ (دائري أو أفقي أو عمودي) + انعكاس ضوء */
export function eyeHD(r = 0.08, o = {}) {
  const g = new THREE.Group();
  const iris = o.iris || '#3b2412', pupil = o.pupil || 'round';
  const tex = canvasTex(128, 128, (c, w) => {
    const m = w / 2; const gr = c.createRadialGradient(m, m, w * 0.08, m, m, m);
    gr.addColorStop(0, '#000'); gr.addColorStop(0.15, iris); gr.addColorStop(0.75, iris); gr.addColorStop(1, o.ring || '#111');
    c.fillStyle = gr; c.fillRect(0, 0, w, w);
    c.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283; c.beginPath(); c.moveTo(m + Math.cos(a) * w * 0.14, m + Math.sin(a) * w * 0.14); c.lineTo(m + Math.cos(a) * w * 0.45, m + Math.sin(a) * w * 0.45); c.stroke(); }
    c.fillStyle = '#000'; c.beginPath();
    if (pupil === 'h') c.ellipse(m, m, w * 0.26, w * 0.1, 0, 0, 7); else if (pupil === 'v') c.ellipse(m, m, w * 0.07, w * 0.28, 0, 0, 7); else c.arc(m, m, w * 0.17, 0, 7);
    c.fill();
  });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }));
  ball.rotation.y = -Math.PI / 2; // مركز الخامة نحو +z
  const spec = new THREE.Mesh(new THREE.SphereGeometry(r * 0.2, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' })); spec.position.set(-r * 0.32, r * 0.35, r * 0.86);
  g.add(ball, spec);
  if (o.lid) { const lid = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.18, 10, 32), mat(o.lid, { roughness: 0.6, clearcoat: 0 })); g.add(lid); }
  return g;
}
/** ضع عينين متناظرتين: الموضع للعين اليمنى (z موجب) واتجاه النظر إلى الأمام والجانب */
export function eyePair(parent, r, pos, o = {}) {
  const list = [];
  for (const s of [-1, 1]) {
    const e = eyeHD(r, o); e.position.set(pos[0], pos[1], s * pos[2]);
    const yaw = o.yaw ?? 0.45; e.rotation.y = s > 0 ? -yaw : Math.PI + yaw; if (o.pitch) e.rotation.x = s * o.pitch;
    parent.add(e); list.push(e);
  }
  return list;
}

// ------------------------------------------------------------ textures (خامات مرسومة)
const R = rng(42);
/** نقش منقط/مبرقع: لون أساسي + بقع */
function spotsTex_(base, spot, n = 260, size = [3, 12], o = {}) {
  return canvasTex(o.w || 512, o.h || 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    if (o.grad) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, o.grad[0]); g.addColorStop(1, o.grad[1]); c.fillStyle = g; c.globalAlpha = 0.6; c.fillRect(0, 0, w, h); c.globalAlpha = 1; }
    for (let i = 0; i < n; i++) { c.fillStyle = Array.isArray(spot) ? spot[i % spot.length] : spot; c.globalAlpha = o.alpha ?? (0.35 + R() * 0.5); const s = size[0] + R() * (size[1] - size[0]); c.beginPath(); c.ellipse(R() * w, R() * h, s, s * (0.6 + R() * 0.6), R() * 3, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    if (o.speck) for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(0,0,0,${R() * 0.12})`; c.fillRect(R() * w, R() * h, 1.5, 1.5); }
  });
}
/** حراشف/قشور متراكبة (أسماك وزواحف) — base وedge ألوان، shape: round | hex | plate */
function scalesTex_(base, edge, cols = 24, rows = 16, o = {}) {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    const dx = w / cols, dy = h / rows;
    for (let r = -1; r <= rows; r++) for (let k = -1; k <= cols; k++) {
      const x = k * dx + (r % 2 ? dx / 2 : 0), y = r * dy;
      c.beginPath();
      if (o.shape === 'hex') { for (let j = 0; j < 6; j++) { const a = j / 6 * 6.283 + 0.52; c.lineTo(x + Math.cos(a) * dx * 0.55, y + Math.sin(a) * dy * 0.62); } c.closePath(); }
      else if (o.shape === 'plate') c.roundRect(x - dx * 0.46, y - dy * 0.42, dx * 0.92, dy * 0.84, 3);
      else c.ellipse(x, y, dx * 0.6, dy * 0.9, 0, 0, Math.PI);
      const g = c.createRadialGradient(x, y - dy * 0.3, 1, x, y, dx * 0.7); g.addColorStop(0, o.hi || 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fill(); c.strokeStyle = edge; c.lineWidth = o.line || 1.4; c.stroke();
    }
  });
}
/** فرو/شعر: خطوط قصيرة متجهة */
function furTex_(base, dark, light, o = {}) {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < (o.n || 9000); i++) {
      const x = R() * w, y = R() * h, l = 4 + R() * (o.len || 9), a = (o.dir ?? 1.57) + (R() - 0.5) * 0.6;
      c.strokeStyle = R() < 0.5 ? dark : light; c.globalAlpha = 0.25 + R() * 0.35; c.lineWidth = 0.8 + R();
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    c.globalAlpha = 1;
  });
}
/** جلد ناعم بنمش خفيف ولمعان (رطب) */
function skinTex_(base, o = {}) {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < (o.n || 1800); i++) { c.fillStyle = R() < 0.5 ? (o.dark || 'rgba(0,0,0,.08)') : (o.light || 'rgba(255,255,255,.07)'); const s = 1 + R() * (o.size || 6); c.beginPath(); c.arc(R() * w, R() * h, s, 0, 7); c.fill(); }
    if (o.wrinkle) { c.strokeStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < 120; i++) { c.beginPath(); const x = R() * w, y = R() * h; c.moveTo(x, y); c.bezierCurveTo(x + 20, y + R() * 10, x + 40, y - R() * 10, x + 60, y); c.stroke(); } }
  });
}
/** حلقات عرضية (ديدان، بطن الحشرات، قرون) */
function ringsTex_(base, line, n = 40, o = {}) {
  return canvasTex(64, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { const y = (i + 0.5) * h / n; const g = c.createLinearGradient(0, y - h / n / 2, 0, y + h / n / 2); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(1, line); c.fillStyle = g; c.fillRect(0, y - h / n / 2, w, h / n); }
    if (o.stripe) { c.fillStyle = o.stripe; c.fillRect(w * 0.45, 0, w * 0.1, h); }
  });
}
/**
 * خامة لأجسام loft: الظهر في منتصف النصف الأول (u≈0.25) والبطن حول u≈0.75، والطول على المحور الرأسي للخامة.
 * o.draw(c, w, h) لرسم بقع أو حراشف فوق اللون الأساسي
 */
export function dorsalTex(back, belly, o = {}) {
  return canvasTex(o.w || 512, o.h || 1024, (c, w, h) => {
    c.fillStyle = back; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0)'); g.addColorStop(0.62, belly); g.addColorStop(0.88, belly); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    o.draw?.(c, w, h);
  });
}
/** شبكة حراشف صغيرة فوق خامة موجودة */
export function drawScales(c, w, h, cols, rows, edge = 'rgba(0,0,0,.28)', hi = 'rgba(255,255,255,.12)') {
  const dx = w / cols, dy = h / rows;
  c.lineWidth = 1.2;
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const x = k * dx + (r % 2 ? dx / 2 : 0), y = r * dy;
    c.beginPath(); c.ellipse(x, y, dx * 0.48, dy * 0.6, 0, 0, Math.PI * 2);
    c.fillStyle = hi; c.fill(); c.strokeStyle = edge; c.stroke();
  }
}
/** أصابع تتفرع من نقطة على الأرض (مع مخالب أو وسائد اختيارية) */
export function toes(p, yaw, n, len, r, m, o = {}) {
  const g = new THREE.Group(), gy = o.ground ?? -1.56;
  for (let i = 0; i < n; i++) {
    const a = yaw + (i - (n - 1) / 2) * (o.spread ?? 0.35), d = V(Math.cos(a), 0, Math.sin(a));
    const q = p.clone().addScaledVector(d, len * (1 - Math.abs(i - (n - 1) / 2) * 0.12)); q.y = gy;
    const mid = p.clone().lerp(q, 0.5); mid.y = Math.max(q.y, p.y) + len * 0.08;
    g.add(limb([p, mid, q], r, m, { taper: 0.45, seg: 10, radial: 8 }));
    if (o.claw) { const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.75, r * 3.2, 8), o.claw); c.position.copy(q).addScaledVector(d, r * 1.2); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().add(V(0, -0.35, 0)).normalize()); g.add(c); }
    if (o.pad) { const s = new THREE.Mesh(new THREE.SphereGeometry(r * 1.6, 12, 8), o.pad === true ? m : o.pad); s.scale.y = 0.6; s.position.copy(q); g.add(s); }
    if (o.tips) o.tips.push(q.clone());
  }
  return g;
}
/** غشاء بين الأصابع (أرجل الضفدع الخلفية) */
export function web(base, tips, m) {
  const pos = [];
  for (let i = 0; i < tips.length - 1; i++) {
    const a = tips[i], b = tips[i + 1], mid = a.clone().lerp(b, 0.5).lerp(base, 0.3);
    pos.push(base.x, base.y + 0.01, base.z, a.x, a.y + 0.01, a.z, mid.x, mid.y + 0.01, mid.z, base.x, base.y + 0.01, base.z, mid.x, mid.y + 0.01, mid.z, b.x, b.y + 0.01, b.z);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  return new THREE.Mesh(geo, m);
}

/** نسخة رمادية من أي خامة لاستعمالها كخريطة نتوء (bump) */
export function asBump(tex) { const t = tex.clone(); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; }

/** مادة جلد قياسية: خامة + نتوء + لمعان اختياري */
export function skinMat(color, tex, o = {}) {
  if (tex && o.repeat) { tex.repeat.set(...o.repeat); }
  const bump = tex && o.bump !== false ? asBump(tex) : null; if (bump && o.repeat) bump.repeat.set(...o.repeat);
  return mat(color, Object.assign({ map: tex || null, bumpMap: bump, bumpScale: o.bumpScale ?? 1, roughness: o.roughness ?? 0.6, clearcoat: o.clearcoat ?? 0.2, clearcoatRoughness: 0.4, sheen: o.sheen ?? 0, sheenColor: C(o.sheenColor || '#ffffff'), side: o.side ?? THREE.FrontSide, vertexColors: !!o.vertexColors }, o.extra || {}));
}

/** ماء/جيلي شفاف متوهج (قناديل، سوائل) */
export function jellyMat(color, opacity = 0.5, o = {}) {
  return mat(color, Object.assign({ transparent: true, opacity, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, transmission: 0, side: THREE.DoubleSide, depthWrite: false, emissive: C(o.glow || color), emissiveIntensity: o.gi ?? 0.12 }, o.extra || {}));
}

/** قاعدة مشهد: صخرة/رمل/ماء ضحل لتثبيت الحيوان بصرياً (غير قابلة للاختيار) */
export function seabed(radius = 2.4, color = '#e7d7b0', o = {}) {
  const geo = new THREE.CircleGeometry(radius, 64); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z) / radius; p.setY(i, (Math.sin(x * 3) * Math.cos(z * 2.4)) * 0.014 * (1 - d) - d * d * 0.024); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, skinMat(color, spotsTex(color, o.spot || ['#cbb98f', '#f5ecd3'], 900, [1, 3], { alpha: 0.5 }), { roughness: 1, clearcoat: 0, bumpScale: 2 }));
  m.receiveShadow = true; m.position.y = o.y ?? -1.575; return m; // يبقى فوق أرضية المسرح (-1.6) حتى لا تظهر بقع منها
}

/** يجعل كل الشبكات تلقي ظلاً */
export function shadowAll(obj) { obj.traverse(o => { if (o.isMesh) o.castShadow = true; }); return obj; }

// ------------------------------------------------------------ مواد عامة (مختبرات الفيزياء والأرض)
/** خشب بعروق متموجة وعُقد */
function woodTex_(base = '#c9925a', o = {}) {
  return canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const y = R() * h, a = 0.05 + R() * 0.16; c.strokeStyle = R() < 0.7 ? `rgba(90,50,20,${a})` : `rgba(255,230,190,${a * 0.8})`; c.lineWidth = 0.6 + R() * 2.4;
      c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + Math.sin(x * 0.012 + i) * 5 + Math.sin(x * 0.04 + i * 2) * 1.5); c.stroke();
    }
    for (let k = 0; k < (o.knots ?? 3); k++) { const x = R() * w, y = R() * h; for (let r = 18; r > 2; r -= 3) { c.strokeStyle = `rgba(80,40,15,${0.25 - r * 0.008})`; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x, y, r * 2.2, r * 0.7, 0, 0, 7); c.stroke(); } }
  });
}
/** خرسانة/جص بحبيبات وبقع خفيفة */
function concreteTex_(base = '#cbd5e1', o = {}) {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { c.fillStyle = R() < 0.5 ? `rgba(0,0,0,${R() * 0.07})` : `rgba(255,255,255,${R() * 0.08})`; c.fillRect(R() * w, R() * h, 1 + R() * 2, 1 + R() * 2); }
    for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(60,60,60,${R() * 0.05})`; c.beginPath(); c.ellipse(R() * w, R() * h, 20 + R() * 60, 10 + R() * 40, R() * 3, 0, 7); c.fill(); }
    if (o.panels) { c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let i = 1; i < o.panels; i++) { c.beginPath(); c.moveTo(0, i * h / o.panels); c.lineTo(w, i * h / o.panels); c.stroke(); c.beginPath(); c.moveTo(i * w / o.panels, 0); c.lineTo(i * w / o.panels, h); c.stroke(); } }
  });
}
/** معدن مصقول بخطوط فرشاة دقيقة */
function brushedTex_(base = '#9ca3af') {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) { const y = R() * h; c.strokeStyle = R() < 0.5 ? `rgba(255,255,255,${R() * 0.12})` : `rgba(0,0,0,${R() * 0.1})`; c.lineWidth = 0.5 + R(); c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + (R() - 0.5) * 2); c.stroke(); }
  });
}
/** عشب/تربة من الأعلى */
function grassTex_(base = '#4d7c0f') {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) { const x = R() * w, y = R() * h, l = 2 + R() * 6, a = -1.57 + (R() - 0.5) * 1.2; c.strokeStyle = R() < 0.5 ? `rgba(20,60,10,${0.2 + R() * 0.3})` : `rgba(190,230,120,${0.12 + R() * 0.2})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(110,80,40,${R() * 0.25})`; c.beginPath(); c.ellipse(R() * w, R() * h, 8 + R() * 20, 5 + R() * 12, R() * 3, 0, 7); c.fill(); }
  });
}
/** صخر طبقي/حبيبي مع شقوق */
function rockTex_(base = '#a8a29e', o = {}) {
  return canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    if (o.strata) for (let i = 0; i < o.strata; i++) { const y = (i + R()) * h / o.strata; c.fillStyle = `rgba(${R() < 0.5 ? '120,80,40' : '255,240,220'},${0.06 + R() * 0.1})`; c.fillRect(0, y, w, 4 + R() * 18); }
    for (let i = 0; i < 7000; i++) { c.fillStyle = R() < 0.55 ? `rgba(0,0,0,${R() * 0.15})` : `rgba(255,255,255,${R() * 0.15})`; const s = 1 + R() * 3; c.fillRect(R() * w, R() * h, s, s); }
    c.strokeStyle = 'rgba(30,20,15,.35)'; for (let k = 0; k < (o.cracks ?? 6); k++) { let x = R() * w, y = R() * h; c.lineWidth = 0.8 + R() * 1.5; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (R() - 0.5) * 50; y += (R() - 0.3) * 40; c.lineTo(x, y); } c.stroke(); }
  });
}
/** مادة سريعة من خامة مع نتوء */
export function texMat(tex, o = {}) { return skinMat('#ffffff', tex, Object.assign({ roughness: 0.7, clearcoat: 0, bumpScale: 1.5 }, o)); }

// ------------------------------------------------------------ ذاكرة الخامات
// رسم الخامات على اللوحة مكلف (خصوصاً على الجوال): نرسم كل خامة مرة واحدة ونعيد استخدامها.
// كل استدعاء يعيد نسخة مستقلة (تكرار/دوران مستقل) تشترك في الصورة نفسها، فلا تُرفع للمعالج الرسومي إلا مرة.
const texCache = new Map();
function memo(name, fn) {
  return (...a) => {
    const k = name + JSON.stringify(a);
    let t = texCache.get(k);
    if (!t) { t = fn(...a); texCache.set(k, t); }
    return t.clone();
  };
}
export const spotsTex = memo('spotsTex', spotsTex_);
export const scalesTex = memo('scalesTex', scalesTex_);
export const furTex = memo('furTex', furTex_);
export const skinTex = memo('skinTex', skinTex_);
export const ringsTex = memo('ringsTex', ringsTex_);
export const woodTex = memo('woodTex', woodTex_);
export const concreteTex = memo('concreteTex', concreteTex_);
export const brushedTex = memo('brushedTex', brushedTex_);
export const grassTex = memo('grassTex', grassTex_);
export const rockTex = memo('rockTex', rockTex_);
