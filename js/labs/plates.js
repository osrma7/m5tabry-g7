// =====================================================================
// الدرس 9-1: صفائح الأرض المتحركة — مختبر باطن الأرض
// المرجع: المذكرة ص 31–33
// =====================================================================
import * as THREE from 'three';
import { createExplorer } from '../core/explorer.js';
import { mat, canvasTex } from '../core/stage.js';
import { cutZ } from '../core/fauna.js';
import { rockTex, asBump } from './zoo/kit.js';
// Ø¶ÙˆØ¶Ø§Ø¡ Ù‚ÙŠÙ…ÙŠØ© Ù†Ø§Ø¹Ù…Ø© Ù…ØªØ¹Ø¯Ø¯Ø© Ø§Ù„Ø·Ø¨Ù‚Ø§Øª Ù„Ø±Ø³Ù… Ù‚Ø§Ø±Ø§Øª Ø·Ø¨ÙŠØ¹ÙŠØ© Ø§Ù„Ø´ÙƒÙ„
function fbm(seed) { const P = new Float32Array(512); let s = seed; for (let i = 0; i < 512; i++) { s = (s * 9301 + 49297) % 233280; P[i] = s / 233280; } const n2 = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const h = (a, b) => P[((a & 255) + ((b & 255) * 31)) & 511]; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return (h(xi, yi) * (1 - u) + h(xi + 1, yi) * u) * (1 - v) + (h(xi, yi + 1) * (1 - u) + h(xi + 1, yi + 1) * u) * v; }; return (x, y) => { let a = 0, f = 1, amp = 0.5; for (let o = 0; o < 5; o++) { a += n2(x * f, y * f) * amp; f *= 2; amp *= 0.5; } return a; }; }
import { inquiry, classify, match } from '../core/activities.js';
import { h, icon } from '../core/ui.js';
import { seg, slider, readout, canvas2d } from '../core/sim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

const INFO = {
  pl_crust: { name: 'القشرة الأرضية', func: 'طبقة رقيقة مقارنة بباقي نطاقات الأرض، مختلفة السمك، تغطي سطح الأرض وتتكون من الصخور.' },
  pl_litho: { name: 'الغلاف الصخري', func: 'الجزء العلوي من الوشاح مع القشرة الأرضية. وهو حوالي 30 قطعة ضخمة جداً من الصخور تطفو فوق طبقة الوشاح وتعرف بالصفائح الأرضية.' },
  pl_mantle: { name: 'الوشاح', func: 'النطاق الأكبر ضمن طبقات الأرض، وبالرغم من صلابته إلا أنه يتحرك كالمعجون. وفيه تيارات الحمل التي تحرك الصفائح.' },
  pl_outer: { name: 'اللب الخارجي', func: 'يقع فوق اللب الداخلي، ويتكون من عناصر منصهرة.' },
  pl_inner: { name: 'اللب الداخلي', func: 'يتكون من الحديد الصلب، وتصل درجة حرارته إلى حوالي 5000 س.' },
};
const KEYS = Object.keys(INFO);

// ------------------------------------------------------------------ 3D earth
const earthTex = () => canvasTex(1024, 512, (c, w, hh) => {
  let s = 11; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  // Ù‚Ø§Ø±Ø§Øª ÙˆÙ…Ø­ÙŠØ·Ø§Øª Ø¨Ø¶ÙˆØ¶Ø§Ø¡ Ø·Ø¨ÙŠØ¹ÙŠØ©: Ø¹Ù…Ù‚ Ø§Ù„Ù…Ø­ÙŠØ·ØŒ Ø´ÙˆØ§Ø·Ø¦ØŒ ØµØ­Ø§Ø±Ù‰ØŒ ØºØ§Ø¨Ø§ØªØŒ Ø¬Ø¨Ø§Ù„ØŒ Ø¬Ù„ÙŠØ¯ Ù‚Ø·Ø¨ÙŠ
  const N = fbm(7), img = c.createImageData(w, hh), D = img.data;
  for (let y = 0; y < hh; y++) { const lat = Math.abs(y / hh - 0.5) * 2; for (let x = 0; x < w; x++) {
    const e = N(x / 150 + 3, y / 120 + 1) * 1.15 - 0.08 * lat, m = N(x / 90 + 40, y / 90 + 9); let r, g, b;
    if (e < 0.57) { const d = Math.max(0, Math.min(1, (0.57 - e) * 4)); r = 22 - d * 14; g = 92 - d * 50; b = 178 - d * 70; }
    else if (e < 0.585) { r = 200; g = 178; b = 120; }
    else { const hgt = (e - 0.585) * 4; if (m < 0.47 && lat < 0.6) { r = 176 - hgt * 40; g = 136 - hgt * 40; b = 78 - hgt * 20; } else { r = 44 + hgt * 50; g = 104 - hgt * 10; b = 36 + hgt * 20; } if (hgt > 0.75) { r = g = b = 130 + hgt * 40; } }
    if (lat > 0.86) { r = g = 240; b = 250; }
    const i = (y * w + x) * 4; D[i] = r; D[i + 1] = g; D[i + 2] = b; D[i + 3] = 255; } }
  c.putImageData(img, 0, 0);
  c.strokeStyle = 'rgba(239,68,68,.85)'; c.lineWidth = 3; c.setLineDash([10, 6]);
  for (let k = 0; k < 9; k++) { c.beginPath(); let x = rnd() * w, y = 30; c.moveTo(x, y); while (y < hh - 30) { x += (rnd() - 0.5) * 70; y += 30 + rnd() * 30; c.lineTo(x, y); } c.stroke(); }
  for (let k = 0; k < 4; k++) { c.beginPath(); let x = 0, y = 80 + rnd() * (hh - 160); c.moveTo(x, y); while (x < w) { x += 40 + rnd() * 40; y += (rnd() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); }
});

function earth() {
  const g = new THREE.Group();
  const layer = (r, color, o = {}) => new THREE.Mesh(new THREE.SphereGeometry(r, 64, 48), mat(color, { side: THREE.DoubleSide, ...o }));
  const capMat = (color, o = {}) => mat(color, { side: THREE.DoubleSide, ...o });
  const ring = (r0, r1, m) => { const geo = r0 ? new THREE.RingGeometry(r0, r1, 96) : new THREE.CircleGeometry(r1, 96); const x = new THREE.Mesh(geo, m); x.position.z = -0.003; x.visible = false; return x; };
  // Ø§Ù„ÙˆØ´Ø§Ø­: ØµØ®Ø± Ù„Ø¯Ù† Ø³Ø§Ø®Ù† Ù…Ø¹ Ø¯ÙˆØ§Ù…Ø§Øª ØªÙŠØ§Ø±Ø§Øª Ø§Ù„Ø­Ù…Ù„
  const mantleTex = canvasTex(512, 512, (c, w) => { const gr = c.createRadialGradient(w / 2, w / 2, w * 0.3, w / 2, w / 2, w / 2); gr.addColorStop(0, '#fb923c'); gr.addColorStop(0.6, '#c2410c'); gr.addColorStop(1, '#7c2d12'); c.fillStyle = gr; c.fillRect(0, 0, w, w); const N = fbm(3), img = c.getImageData(0, 0, w, w), D = img.data; for (let y = 0; y < w; y += 1) for (let x = 0; x < w; x += 1) { const n = N(x / 35, y / 35), k = (y * w + x) * 4, f = 0.75 + n * 0.5; D[k] *= f; D[k + 1] *= f * 0.95; D[k + 2] *= f * 0.9; } c.putImageData(img, 0, 0); for (let i = 0; i < 70; i++) { const a0 = Math.random() * 6.28; c.strokeStyle = `rgba(254,215,170,${0.08 + Math.random() * 0.22})`; c.lineWidth = 1 + Math.random() * 3; c.beginPath(); c.arc(w / 2, w / 2, w * (0.31 + Math.random() * 0.18), a0, a0 + 0.4 + Math.random()); c.stroke(); } });
  const lithoTex = rockTex('#7c4a26', { strata: 6, cracks: 10 }), crustTex = rockTex('#6b625a', { strata: 8, cracks: 6 });

  const inner = new THREE.Group(), outer = new THREE.Group(), mantle = new THREE.Group(), litho = new THREE.Group(), crust = new THREE.Group();
  const outerMat = mat('#f59e0b', { emissive: '#ea580c', emissiveIntensity: 0.4, side: THREE.DoubleSide });
  inner.add(layer(0.7, '#fde047', { emissive: '#facc15', emissiveIntensity: 0.6, metalness: 0.4 }), ring(0, 0.7, capMat('#fef08a', { emissive: '#facc15', emissiveIntensity: 0.5 })));
  outer.add(layer(1.2, '#f59e0b', { emissive: '#ea580c', emissiveIntensity: 0.4 }), ring(0.7, 1.2, outerMat));
  mantle.add(layer(1.8, '#c2410c', { map: mantleTex }), ring(1.2, 1.8, capMat('#ea580c', { map: mantleTex })));
  litho.add(layer(1.93, '#ffffff', { map: lithoTex }), ring(1.8, 1.93, capMat('#ffffff', { map: lithoTex, bumpMap: asBump(lithoTex), bumpScale: 2 })));
  const eT = earthTex();
  crust.add(layer(2.0, '#ffffff', { map: eT, bumpMap: asBump(eT), bumpScale: 3, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 }), ring(1.93, 2.0, capMat('#ffffff', { map: crustTex, bumpMap: asBump(crustTex), bumpScale: 2 })));
  g.add(inner, outer, mantle, litho, crust);
  const caps = [inner, outer, mantle, litho, crust].map(x => x.children[1]);
  return { g, inner, outer, mantle, litho, crust, caps, outerMat };
}

const MODELS = [{
  id: 'earth', name: 'الكرة الأرضية', build() {
    const e = earth();
    return {
      parts: [
        { key: 'pl_crust', obj: e.crust, anchor: V(1.1, 1.65, 0.4) }, { key: 'pl_litho', obj: e.litho, anchor: V(-1.75, 0.6, 0) }, { key: 'pl_mantle', obj: e.mantle, anchor: V(1.05, -1.05, 0) },
        { key: 'pl_outer', obj: e.outer, anchor: V(-0.67, -0.67, 0) }, { key: 'pl_inner', obj: e.inner, anchor: V(0, 0.1, 0) },
      ],
      extra: [e.g],
      cut: { plane: cutZ(), keys: KEYS, onToggle: on => e.caps.forEach(c => (c.visible = on)) },
      frame: (dt, t) => { e.outerMat.emissiveIntensity = 0.35 + Math.sin(t * 2) * 0.1; },
      camera: [0, 1.6, 8.6], target: [0, 0, 0],
    };
  },
}];

export function hero() {
  const e = earth(); e.g.scale.setScalar(0.75);
  e.g.userData.animate = t => { e.g.rotation.y = t * 0.25; e.g.rotation.x = 0.35; };
  return e.g;
}

// ------------------------------------------------------------------ 2D helpers
function txt(g, s, x, y, color = '#0f172a', size = 13, align = 'center') { g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = align; g.direction = 'rtl'; g.fillText(s, x, y); }
function arrow2(g, x0, y0, x1, y1, color = '#111827', w = 3) {
  g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 10 * Math.cos(a - 0.45), y1 - 10 * Math.sin(a - 0.45)); g.lineTo(x1 - 10 * Math.cos(a + 0.45), y1 - 10 * Math.sin(a + 0.45)); g.fill();
}
function rockFill(g, color, lines = 'rgba(0,0,0,.18)') { g.fillStyle = color; g.fill(); g.strokeStyle = lines; g.lineWidth = 1.5; g.stroke(); }

const BOUND = {
  div: { n: 'متباعدة', force: 'قوى شد في اتجاهين متعاكسين', res: 'تتكون المرتفعات' },
  cc: { n: 'تقارب قارية + قارية', force: 'قوى ضغط ناتجة عن التصادم', res: 'تتكون سلاسل الجبال (مثل الهملايا)' },
  oc: { n: 'تقارب محيطية + قارية', force: 'قوى ضغط ناتجة عن التصادم', res: 'تتكون البراكين' },
  oo: { n: 'تقارب محيطية + محيطية', force: 'قوى ضغط ناتجة عن التصادم', res: 'تتكون الجزر البركانية' },
  tr: { n: 'انزلاقية', force: 'قوتان متوازيتان متعاكستان', res: 'تحدث الصدوع والزلازل' },
};

function drawBoundary(g, W, H, type, p, t, shake) {
  const y0 = H * 0.6, th = 30, cx = W / 2;
  if (type === 'tr') {
    // top view
    g.fillStyle = '#d6d3d1'; g.fillRect(0, 0, W, H);
    const off = p * 90;
    const y1 = H * 0.32, mid = (y1 + H) / 2, bh = mid - y1;
    for (const [top, dir, col] of [[y1, -1, '#a8a29e'], [mid, 1, '#c4b5a5']]) {
      g.fillStyle = col; g.fillRect(0, top, W, bh);
      g.strokeStyle = 'rgba(68,64,60,.5)'; g.lineWidth = 2;
      for (let x = -200; x < W + 200; x += 60) { const xx = x + dir * off; g.beginPath(); g.moveTo(xx, top + 8); g.lineTo(xx + 25, top + bh - 8); g.stroke(); }
      g.fillStyle = '#166534'; for (let x = -200; x < W + 200; x += 120) { g.beginPath(); g.arc(x + dir * off + 40, top + bh / 2, 9, 0, 7); g.fill(); }
      arrow2(g, cx - dir * 50, top + bh / 2, cx + dir * 50, top + bh / 2, '#1f2937', 4);
    }
    g.strokeStyle = '#7f1d1d'; g.lineWidth = 4; g.setLineDash([12, 6]); g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke(); g.setLineDash([]);
    txt(g, 'صدع', 40, mid - 8, '#7f1d1d', 14);
    if (shake > 0.02) for (let i = 1; i <= 3; i++) { g.strokeStyle = `rgba(220,38,38,${shake * (1 - i / 4)})`; g.lineWidth = 3; g.beginPath(); g.arc(cx, mid, i * 28 + (t * 60) % 28, 0, 7); g.stroke(); }
    txt(g, 'منظر علوي', W - 50, y1 + 18, '#1f2937', 13);
    return;
  }
  // cross-section
  const sky = g.createLinearGradient(0, 0, 0, y0); sky.addColorStop(0, '#e0f2fe'); sky.addColorStop(1, '#bae6fd'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const mg = g.createLinearGradient(0, y0, 0, H); mg.addColorStop(0, '#fb923c'); mg.addColorStop(1, '#c2410c'); g.fillStyle = mg; g.fillRect(0, y0 + th, W, H - y0 - th);
  txt(g, 'الوشاح', W - 50, H - 14, '#fff7ed', 14);
  const ocean = '#475569', cont = '#a16207';
  const water = (x0, x1) => { g.fillStyle = 'rgba(37,99,235,.55)'; g.fillRect(x0, y0 - 26, x1 - x0, 26); };
  if (type === 'div') {
    const gap = p * 70;
    water(0, W);
    g.beginPath(); g.rect(0, y0, cx - gap / 2, th); rockFill(g, ocean); g.beginPath(); g.rect(cx + gap / 2, y0, W, th); rockFill(g, ocean);
    g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(cx - gap / 2, y0 + th); g.lineTo(cx - gap / 2, y0); g.lineTo(cx, y0 - p * 30); g.lineTo(cx + gap / 2, y0); g.lineTo(cx + gap / 2, y0 + th); g.fill();
    g.fillStyle = '#57534e'; g.beginPath(); g.moveTo(cx - gap / 2 - 40, y0); g.quadraticCurveTo(cx - gap / 2, y0 - p * 40, cx - gap / 2, y0); g.moveTo(cx + gap / 2 + 40, y0); g.quadraticCurveTo(cx + gap / 2, y0 - p * 40, cx + gap / 2, y0); g.fill();
    arrow2(g, cx - 60, y0 + th / 2, cx - 130, y0 + th / 2, '#f8fafc'); arrow2(g, cx + 60, y0 + th / 2, cx + 130, y0 + th / 2, '#f8fafc');
    if (p > 0.3) txt(g, 'مرتفعات', cx, y0 - p * 40 - 34, '#1e3a8a', 14);
  } else if (type === 'cc') {
    const hgt = p * 110;
    g.beginPath(); g.rect(0, y0, W, th); rockFill(g, cont);
    g.beginPath(); g.moveTo(cx - 140, y0); for (let i = 0; i <= 14; i++) { const x = cx - 140 + i * 20; const k = 1 - Math.abs(i - 7) / 7; g.lineTo(x, y0 - hgt * k * (0.75 + 0.25 * Math.sin(i * 2.3))); } g.lineTo(cx + 140, y0); rockFill(g, '#92400e');
    g.strokeStyle = 'rgba(254,243,199,.6)'; g.lineWidth = 2; for (let j = 1; j < 4; j++) { g.beginPath(); for (let i = 0; i <= 28; i++) { const x = cx - 120 + i * 8.5; const k = 1 - Math.abs(i - 14) / 14; const y = y0 - hgt * k * (j / 4) + Math.sin(i * 0.9) * 6 * p; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    if (p > 0.6) { g.fillStyle = '#f8fafc'; g.beginPath(); g.moveTo(cx - 25, y0 - hgt * 0.82); g.lineTo(cx, y0 - hgt); g.lineTo(cx + 25, y0 - hgt * 0.82); g.fill(); }
    arrow2(g, 20, y0 + th / 2, 90, y0 + th / 2, '#f8fafc'); arrow2(g, W - 20, y0 + th / 2, W - 90, y0 + th / 2, '#f8fafc');
    if (p > 0.3) txt(g, 'سلسلة جبال', cx, y0 - hgt - 14, '#1e3a8a', 14);
  } else if (type === 'oc' || type === 'oo') {
    const dip = 0.15 + p * 0.55, bx = cx - 10;
    water(0, type === 'oc' ? bx : W);
    // subducting (left) plate
    g.beginPath(); g.moveTo(0, y0); g.lineTo(bx, y0); g.lineTo(bx + Math.cos(dip) * 220, y0 + Math.sin(dip) * 220); g.lineTo(bx + Math.cos(dip) * 220 - Math.sin(dip) * th, y0 + Math.sin(dip) * 220 + Math.cos(dip) * th); g.lineTo(bx - Math.sin(dip) * th * 0.4, y0 + th); g.lineTo(0, y0 + th); g.closePath(); rockFill(g, ocean);
    // overriding (right) plate
    g.beginPath(); g.moveTo(bx, y0); g.lineTo(W, y0); g.lineTo(W, y0 + th + 6); g.lineTo(bx + 40, y0 + th + 6); g.closePath(); rockFill(g, type === 'oc' ? cont : ocean);
    // magma + volcano
    const vx = bx + 110, vh = p * (type === 'oc' ? 80 : 70);
    if (p > 0.15) {
      g.strokeStyle = '#ef4444'; g.lineWidth = 6; g.beginPath(); g.moveTo(bx + Math.cos(dip) * 160, y0 + Math.sin(dip) * 160); g.quadraticCurveTo(vx + 10, y0 + 60, vx, y0 - vh + 6); g.stroke();
      g.beginPath(); g.moveTo(vx - 60, y0); g.lineTo(vx - 9, y0 - vh); g.lineTo(vx + 9, y0 - vh); g.lineTo(vx + 60, y0); rockFill(g, type === 'oc' ? '#78350f' : '#44403c');
      if (p > 0.6) for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(239,68,68,${0.8 - i * 0.12})`; g.beginPath(); g.arc(vx + Math.sin(t * 3 + i) * 6, y0 - vh - 8 - ((t * 25 + i * 9) % 50), 5 + i, 0, 7); g.fill(); }
    }
    arrow2(g, 20, y0 + th / 2, 90, y0 + th / 2, '#f8fafc'); arrow2(g, W - 20, y0 + th / 2, W - 90, y0 + th / 2, '#f8fafc');
    txt(g, 'محيطية (أعلى كثافة)', 90, y0 + th + 18, '#fff7ed', 12);
    txt(g, type === 'oc' ? 'قارية' : 'محيطية', W - 50, y0 + th + 22, '#fff7ed', 12);
    if (p > 0.4) txt(g, type === 'oc' ? 'بركان' : (vh > 26 ? 'جزيرة بركانية' : ''), vx, y0 - vh - 62, '#1e3a8a', 14);
  }
}

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'layers', title: 'شرّح الكرة الأرضية', icon: 'globe', activity: ['pl-layers', 'pl-find'],
    intro: 'اضغط «مقطع» (المقص) لترى طبقات الأرض الداخلية، ثم اضغط على كل طبقة. (سُمك الطبقات في المجسم مكبّر للتوضيح، وليس بمقياس رسم حقيقي.)',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, { accent: ctx.lab.color, info: INFO, discoverKeys: KEYS, models: MODELS, onDiscover: (k, set) => { if (KEYS.every(x => set.has(x))) ctx.complete('pl-layers', 1); } });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' } },
        icon('target', 26), h('div', { style: { flex: 1, minWidth: '220px' } }, h('b', {}, 'تحدي الطبقات'), h('p', { class: 'muted', style: { margin: 0 } }, 'خمس بطاقات صفات دون تسميات: اضغط على الطبقة المناسبة.')),
        h('button', { class: 'btn primary', onclick: () => ex.startChallenge([
          { prompt: 'الطبقة المكونة من الحديد الصلب، وتصل حرارتها إلى حوالي 5000 س', key: 'pl_inner', hint: 'في مركز الأرض', cut: true },
          { prompt: 'النطاق الأكبر، يتحرك كالمعجون رغم صلابته', key: 'pl_mantle', hint: 'أكبر طبقة سُمكاً', cut: true },
          { prompt: 'الطبقة المكونة من عناصر منصهرة', key: 'pl_outer', hint: 'فوق اللب الداخلي مباشرة', cut: true },
          { prompt: 'طبقة رقيقة مختلفة السمك تغطي سطح الأرض', key: 'pl_crust', hint: 'الطبقة التي نعيش عليها', cut: false },
          { prompt: 'الجزء العلوي من الوشاح مع القشرة، ومنه تتكون الصفائح', key: ['pl_litho', 'pl_crust'], hint: 'الحلقة البنية تحت القشرة مباشرة', cut: true },
        ], { onDone: s => ctx.complete('pl-find', s) }) }, icon('play', 18), 'ابدأ التحدي')));
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem' } }, h('b', {}, 'كيف عرف العلماء طبقات الأرض؟ '), 'اعتماداً على الدراسات الموجية؛ والموجة اضطراب يحمل الطاقة عبر المادة أو عبر الفراغ.'));
      return () => ex.dispose();
    },
  },
  {
    id: 'convection', title: 'تيارات الحمل', icon: 'flame', activity: 'pl-convection',
    intro: 'نموذج مبسّط لمقطع في الوشاح: غيّر الحرارة القادمة من أسفل، وراقب تيارات الحمل والصفائح فوقها.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'لماذا تتحرك الصفائح؟',
        mission: 'الصفائح الأرضية تطفو فوق طبقة الوشاح وتتحرك حركة بطيئة. ابحث عن القوة التي تحركها.',
        predict: { q: 'إذا زادت الحرارة أسفل الوشاح، ماذا يحدث لحركة الصفائح في النموذج؟', o: ['تزداد', 'تتوقف', 'لا تتغير'], a: 0 },
        instructions: 'ارفع الحرارة إلى قيمة عالية وراقب، ثم اخفضها إلى أقل قيمة وراقب مرة أخرى.',
        explain: { q: 'ما الذي حرّك الصفائح في النموذج؟', o: ['تيارات الحمل في طبقة الوشاح', 'الرياح فوق سطح الأرض', 'دوران القمر', 'مياه المحيطات'], a: 0, ex: 'تتحرك الصفائح بسبب تيارات الحمل في طبقة الوشاح، وقوى الدفع والسحب التي تتعرض لها حواف هذه الصفائح.' },
        conclude: { q: 'الوشاح بالرغم من صلابته:', o: ['يتحرك كالمعجون', 'سائل كالماء', 'لا يتحرك أبداً', 'أرق طبقات الأرض'], a: 0, ex: 'الوشاح هو النطاق الأكبر ضمن طبقات الأرض، وبالرغم من صلابته إلا أنه يتحرك كالمعجون.' },
        mountSim(simEl, api) {
          let heat = 50, t = 0, off = 0, hi = false, lo = false;
          const rC = readout('تيارات الحمل'), rP = readout('حركة الصفائح');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rC, rP));
          const sH = slider({ label: 'الحرارة أسفل الوشاح', min: 0, max: 100, step: 5, value: heat, unit: '%', onInput: v => { heat = v; } });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, sH), h('p', { class: 'muted', style: { fontSize: '.85rem', margin: '.4rem 0 0' } }, 'نموذج توضيحي: الحركة الحقيقية للصفائح بطيئة جداً، وقد سُرّعت هنا لتُرى.'));
          const P = Array.from({ length: 140 }, (_, i) => ({ cell: i % 2, a: Math.random() * 6.28, r: 0.35 + Math.random() * 0.6 }));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; const k = heat / 100; const top = H * 0.42, bot = H * 0.92;
            if (k >= 0.7) hi = true; if (k <= 0.1 && hi) lo = true;
            if (!api.locked && hi && lo) { hi = 'done'; api.observed('عندما ارتفعت الحرارة أسفل الوشاح نشطت تيارات الحمل: صعدت المادة الساخنة في الوسط ثم انتشرت نحو الجانبين وهبطت، فتحركت الصفائح فوقها مبتعدة عن بعضها. وعندما قلّت الحرارة ضعفت تيارات الحمل وكادت الصفائح تتوقف.'); }
            const mg = g.createLinearGradient(0, top, 0, bot); mg.addColorStop(0, '#fdba74'); mg.addColorStop(1, '#c2410c'); g.fillStyle = mg; g.fillRect(0, top, W, bot - top);
            const hb = g.createLinearGradient(0, bot, 0, H); hb.addColorStop(0, `rgba(250,204,21,${0.3 + k * 0.7})`); hb.addColorStop(1, `rgba(239,68,68,${0.3 + k * 0.7})`); g.fillStyle = hb; g.fillRect(0, bot, W, H - bot);
            txt(g, 'حرارة من باطن الأرض', W / 2, H - 4, '#7f1d1d', 12);
            const cy = (top + bot) / 2 + 10, rx = W * 0.22, ry = (bot - top) * 0.36;
            for (const q of P) {
              const dir = q.cell === 0 ? -1 : 1; q.a += dir * dt * (0.15 + k * 1.4) * (k > 0.02 ? 1 : 0);
              const ccx = q.cell === 0 ? W * 0.27 : W * 0.73;
              const x = ccx + Math.cos(q.a) * rx * q.r, y = cy + Math.sin(q.a) * ry * q.r;
              const rising = (q.cell === 0 ? Math.cos(q.a) : -Math.cos(q.a)) > 0;
              g.fillStyle = rising ? 'rgba(220,38,38,.85)' : 'rgba(254,243,199,.85)'; g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill();
            }
            if (k > 0.05) for (const ccx of [W * 0.27, W * 0.73]) { g.strokeStyle = `rgba(255,255,255,${0.25 + k * 0.5})`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(ccx, cy, rx * 0.8, ry * 0.8, 0, 0, 7); g.stroke(); }
            off += dt * k * 40;
            for (const [x0, x1, dir] of [[0, W / 2 - 3, -1], [W / 2 + 3, W, 1]]) {
              g.fillStyle = '#57534e'; g.fillRect(x0, top - 26, x1 - x0, 26);
              g.save(); g.beginPath(); g.rect(x0, top - 26, x1 - x0, 26); g.clip(); g.fillStyle = '#a8a29e';
              for (let x = -60; x < W + 60; x += 46) { const xx = x + dir * (off % 46); g.fillRect(xx, top - 20, 18, 14); }
              g.restore();
            }
            if (k > 0.05) { arrow2(g, W / 2 - 20, top - 40, W / 2 - 20 - 30 - k * 40, top - 40, '#1e3a8a'); arrow2(g, W / 2 + 20, top - 40, W / 2 + 20 + 30 + k * 40, top - 40, '#1e3a8a'); }
            txt(g, 'صفيحة', W * 0.2, top - 32, '#1f2937', 12); txt(g, 'صفيحة', W * 0.8, top - 32, '#1f2937', 12); txt(g, 'الوشاح', W - 40, bot - 8, '#fff7ed', 13);
            rC.set(k < 0.1 ? 'ضعيفة جداً' : k < 0.6 ? 'متوسطة' : 'نشطة'); rP.set(k < 0.1 ? 'شبه متوقفة' : k < 0.6 ? 'تتباعد ببطء' : 'تتباعد أسرع');
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('pl-convection', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'boundaries', title: 'حدود الصفائح', icon: 'layers', activity: 'pl-boundaries',
    intro: 'اختر نوع الحدود، ثم حرّك الصفائح بالمنزلق وشاهد التضاريس أو الظواهر التي تتكون.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'ماذا يحدث عند حدود الصفائح؟',
        mission: 'الصفائح الأرضية يمكن أن تتباعد أو تتقارب أو تتحرك جانبياً (تنزلق). جرّب الحالات الخمس وسجّل ما يتكون في كل حالة.',
        predict: { q: 'ماذا يتكون عند تقارب صفيحتين قاريتين؟', o: ['سلاسل جبال', 'جزر بركانية', 'لا شيء'], a: 0 },
        instructions: 'جرّب الحالات الخمس: لكل حالة حرّك منزلق «مقدار الحركة» حتى نهايته.',
        explain: { q: 'لماذا تنزل الصفيحة المحيطية تحت الصفيحة القارية عند تقاربهما؟', o: ['لأنها أعلى كثافة', 'لأنها أقل كثافة', 'لأنها أكثر سمكاً', 'لأنها أسخن'], a: 0, ex: 'عند تقارب صفيحة محيطية مع قارية تنزل الصفيحة المحيطية تحت القارية لأنها أعلى كثافة، فتتكون البراكين.' },
        conclude: { q: 'الصفائح الانزلاقية تسبب:', o: ['الصدوع والزلازل', 'الجزر البركانية', 'سلاسل الجبال', 'المرتفعات فقط'], a: 0, ex: 'تتحرك الصفائح الانزلاقية محاذية لبعضها بسبب قوتين متوازيتين متعاكستين، مسببة حدوث الصدوع والزلازل.' },
        mountSim(simEl, api) {
          let type = 'div', p = 0, t = 0, shake = 0; const done = new Set();
          const rF = readout('القوى المؤثرة'), rR = readout('النتيجة');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rF, rR));
          const sP = slider({ label: 'مقدار الحركة', min: 0, max: 100, step: 5, value: 0, unit: '%', onInput: v => { p = v / 100; if (type === 'tr') shake = 1; if (p >= 0.9) { done.add(type); chk(); } } });
          const sT = seg(Object.entries(BOUND).map(([k, v]) => [k, v.n]), type, v => { type = v; const inp = sP.querySelector('input'); inp.value = 0; inp.dispatchEvent(new Event('input', { bubbles: true })); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'نوع الحدود'), sT), sP));
          function chk() { if (!api.locked && done.size === 5) api.observed('عند تباعد الصفائح بقوى الشد صعدت الصهارة وتكونت المرتفعات. وعند تقارب صفيحتين قاريتين تطوت الصخور وتكونت سلسلة جبال. وعند تقارب صفيحة محيطية مع قارية نزلت المحيطية (الأعلى كثافة) تحتها وتكون بركان. وعند تقارب صفيحتين محيطيتين تكونت جزيرة بركانية. وعند انزلاق الصفيحتين جانبياً حدث صدع واهتزت الأرض (زلزال).'); }
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; shake = Math.max(0, shake - dt * 0.8);
            g.save(); if (type === 'tr' && shake > 0.05) g.translate(Math.sin(t * 60) * 3 * shake, 0);
            drawBoundary(g, W, H, type, p, t, shake); g.restore();
            rF.set(BOUND[type].force); rR.set(p < 0.3 ? '...' : BOUND[type].res);
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('pl-boundaries', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'landforms', title: 'أي حدود صنعت هذا؟', icon: 'rock', activity: 'pl-landforms',
    intro: 'صنّف كل تضريس أو ظاهرة حسب نوع حدود الصفائح التي تسببه.',
    mount(el, ctx) {
      classify(el, {
        title: 'التضاريس وحدود الصفائح',
        cats: [
          { id: 'oo', name: 'محيطية + محيطية', color: '#0ea5e9' }, { id: 'cc', name: 'قارية + قارية', color: '#a16207' }, { id: 'oc', name: 'محيطية + قارية', color: '#ef4444' },
          { id: 'dv', name: 'حدود متباعدة', color: '#22c55e' }, { id: 'tr', name: 'حدود انزلاقية', color: '#8b5cf6' },
        ],
        items: [
          { id: 1, text: 'الجزر البركانية', cat: 'oo' }, { id: 2, text: 'سلاسل الجبال مثل الهملايا', cat: 'cc' }, { id: 3, text: 'تتطوى الصخور وتلتوي', cat: 'cc' },
          { id: 4, text: 'البراكين على حافة القارة', cat: 'oc' }, { id: 5, text: 'تنزل الصفيحة الأعلى كثافة تحت القارة', cat: 'oc' },
          { id: 6, text: 'المرتفعات بسبب قوى الشد', cat: 'dv' }, { id: 7, text: 'الصدوع والزلازل بسبب قوتين متوازيتين متعاكستين', cat: 'tr' },
        ],
        onDone: s => ctx.complete('pl-landforms', s),
      });
    },
  },
  {
    id: 'terms', title: 'مطابقة المصطلحات', icon: 'link', activity: 'pl-terms',
    mount(el, ctx) {
      match(el, {
        title: 'صِل المصطلح بتعريفه',
        pairs: [
          { a: 'اللب الداخلي', b: 'حديد صلب تصل حرارته إلى حوالي 5000 س' },
          { a: 'اللب الخارجي', b: 'يتكون من عناصر منصهرة' },
          { a: 'الوشاح', b: 'النطاق الأكبر، يتحرك كالمعجون رغم صلابته' },
          { a: 'القشرة الأرضية', b: 'طبقة رقيقة مختلفة السمك تغطي سطح الأرض' },
          { a: 'الغلاف الصخري', b: 'الجزء العلوي من الوشاح مع القشرة الأرضية' },
          { a: 'حدود الصفائح', b: 'مناطق التقاء الصفائح بعضها مع بعض' },
          { a: 'الصدوع', b: 'كسور كبيرة في الصخور بفعل حركتها تسبب الزلازل' },
          { a: 'الموجة', b: 'اضطراب يحمل الطاقة عبر المادة أو عبر الفراغ' },
        ],
        onDone: s => ctx.complete('pl-terms', s),
      });
    },
  },
];
