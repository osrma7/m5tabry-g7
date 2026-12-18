// =====================================================================
// الدرس 6-2: الكهرباء التيارية — مختبر الدوائر الكهربائية
// المرجع: المذكرة ص 10–12 (مكونات الدائرة، التيار والمقاومة والجهد، قانون أوم جـ = ت × م، التوالي والتوازي، القوة الدافعة للأعمدة)
// كل البطاريات هنا افتراضية؛ لا يُطلب من الطالب التعامل مع كهرباء المنزل.
// =====================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../../vendor/three/addons/RoundedBoxGeometry.js';
import { createExplorer } from '../core/explorer.js';
import { mat, glassMat, metalMat, canvasTex } from '../core/stage.js';
import { texMat, woodTex, brushedTex, canvasTex as ctex } from './zoo/kit.js';
// ØºÙ„Ø§Ù Ø§Ù„Ø¨Ø·Ø§Ø±ÙŠØ© Ø§Ù„Ù…Ø·Ø¨ÙˆØ¹: Ø´Ø±ÙŠØ· Ø°Ù‡Ø¨ÙŠØŒ Ø¹Ù„Ø§Ù…Ø© + Ùˆ 1.5VØŒ ÙˆØ­Ø§ÙØ© Ø³Ø§Ù„Ø¨Ø© Ø¯Ø§ÙƒÙ†Ø© (u Ø­ÙˆÙ„ Ø§Ù„Ø£Ø³Ø·ÙˆØ§Ù†Ø©ØŒ v Ø¹Ù„Ù‰ Ø·ÙˆÙ„Ù‡Ø§)
const batteryTex = () => ctex(512, 256, (c, w, h) => { c.fillStyle = '#111827'; c.fillRect(0, 0, w, h); c.fillStyle = '#f59e0b'; c.fillRect(0, 0, w, h * 0.42); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.25, 'rgba(255,255,255,.25)'); g.addColorStop(0.3, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 46px Tahoma'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const x of [0.25, 0.75]) { c.save(); c.translate(x * w, h * 0.68); c.rotate(Math.PI / 2); c.fillText('1.5V', 0, 0); c.restore(); c.save(); c.translate(x * w, h * 0.2); c.rotate(-Math.PI / 2); c.fillStyle = '#111827'; c.fillText('+', 0, 0); c.restore(); } });
import { inquiry, mcq } from '../core/activities.js';
import { h, icon, toast, fmt, chime, celebrate } from '../core/ui.js';
import { seg, slider, readout, canvas2d } from '../core/sim.js';

const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

// ------------------------------------------------------------------ 3D simple circuit
const LOOP = [[-0.3, 1.2], [0.55, 1.2], [1.65, 1.2], [2.2, 1.2], [2.2, -1.4], [0.25, -1.4], [-0.25, -1.4], [-2.2, -1.4], [-2.2, 1.2], [-1.7, 1.2]]; // electron path: from (−) round to (+)
function buildCircuit() {
  const g = new THREE.Group(); const Y = 0.32;
  const board = new THREE.Mesh(new RoundedBoxGeometry(5.4, 0.2, 3.6, 3, 0.06), texMat(woodTex('#c9925a'), { roughness: 0.5, clearcoat: 0.55, bumpScale: 1 })); board.position.y = 0.1; board.receiveShadow = true;
  // battery (along x, + terminal at x = −1.7)
  const battery = new THREE.Group(); battery.position.set(-1, Y + 0.05, 1.2);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.2, 48), mat('#ffffff', { map: batteryTex(), roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 })); can.rotation.z = Math.PI / 2;
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.012, 8, 48), metalMat('#e5e7eb', 0.25)); band.rotation.y = Math.PI / 2; band.position.x = -0.6;
  const clipM = texMat(brushedTex('#c0c6cf'), { roughness: 0.3, bumpScale: 0.3, extra: { metalness: 0.9 } });
  for (const x of [-0.72, 0.68]) { const clip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.3), clipM); clip.position.set(x, -0.05, 0); battery.add(clip); }
  const cradle = new THREE.Mesh(new RoundedBoxGeometry(1.5, 0.12, 0.62, 2, 0.04), mat('#1e293b', { roughness: 0.5 })); cradle.position.y = -0.15; battery.add(cradle);
  const nub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 20), metalMat('#e5e7eb', 0.25)); nub.rotation.z = Math.PI / 2; nub.position.x = -0.65;
  const capN = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 32), metalMat('#e5e7eb', 0.25)); capN.rotation.z = Math.PI / 2; capN.position.x = 0.61;
  battery.add(can, band, nub, capN); battery.traverse(m => (m.castShadow = true));
  // lamp on holder (back centre)
  const lamp = new THREE.Group(); lamp.position.set(0, Y, -1.4);
  const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.25, 40), mat('#f1f5f9', { roughness: 0.25, clearcoat: 1 })); holder.position.y = 0.12;
  for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 6), metalMat('#d97706', 0.3)); t.position.set(s * 0.22, 0.26, 0.12); lamp.add(t); }
  const screw = new THREE.Mesh(new THREE.LatheGeometry(Array.from({ length: 25 }, (_, i) => new THREE.Vector2(0.15 + (i % 4 < 2 ? 0.012 : 0), -0.11 + i * 0.22 / 24)), 32), metalMat('#d1d5db', 0.25)); screw.position.y = 0.35;
  const bulbMat = glassMat('#fef9c3', 0.35, { emissive: '#facc15', emissiveIntensity: 0 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), bulbMat); bulb.position.y = 0.78; bulb.scale.y = 1.15;
  const filMat = new THREE.MeshStandardMaterial({ color: '#78350f', emissive: '#f59e0b', emissiveIntensity: 0 });
  const coilPts = Array.from({ length: 90 }, (_, i) => { const t = i / 89, a = t * Math.PI * 14; return new THREE.Vector3(-0.12 + t * 0.24, Math.cos(a) * 0.018 + Math.sin(t * Math.PI) * 0.05, Math.sin(a) * 0.018); });
  const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 200, 0.006, 6, false), filMat); fil.position.y = 0.76;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.25, 16), glassMat('#f8fafc', 0.4)); stem.position.y = 0.55; lamp.add(stem);
  const legs = new THREE.Group(); for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 6), filMat); l.position.set(s * 0.12, 0.63, 0); legs.add(l); }
  lamp.add(holder, screw, fil, legs, bulb);
  const light = new THREE.PointLight('#fde68a', 0, 8); light.position.set(0, Y + 0.8, -1.4); g.add(light);
  // knife switch (front right)
  const sw = new THREE.Group(); sw.position.set(1.1, Y, 1.2);
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.1, 0.5, 2, 0.03), mat('#f8fafc', { roughness: 0.2, clearcoat: 1 })); base.position.y = 0.05;
  for (const x of [-0.55, 0.55]) for (const z of [-0.17, 0.17]) { const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), metalMat('#9ca3af', 0.3)); sc.position.set(x + (z > 0 ? 0.12 : -0.12), 0.11, z); sw.add(sc); }
  const cu = metalMat('#d97706', 0.3);
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.25, 0.22), cu); c1.position.set(-0.55, 0.2, 0);
  const c2 = c1.clone(); c2.position.x = 0.55;
  const hinge = new THREE.Group(); hinge.position.set(-0.55, 0.3, 0);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 0.1), cu); blade.position.x = 0.575;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), mat('#dc2626')); knob.position.set(1.2, 0.08, 0);
  hinge.add(blade, knob); sw.add(base, c1, c2, hinge);
  // wires
  const tube = (pts, color) => {
    const path = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(new THREE.Vector3(pts[i][0], Y, pts[i][1]), new THREE.Vector3(pts[i + 1][0], Y, pts[i + 1][1])));
    const m = new THREE.Mesh(new THREE.TubeGeometry(path, 80, 0.045, 12, false), mat(color, { roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.2 })); m.castShadow = true;
    // Ø£Ø·Ø±Ø§Ù Ù†Ø­Ø§Ø³ÙŠØ© Ù…ÙƒØ´ÙˆÙØ© Ø¹Ù†Ø¯ Ù†Ù‡Ø§ÙŠØªÙŠ Ø§Ù„Ø³Ù„Ùƒ
    for (const p of [pts[0], pts[pts.length - 1]]) { const cu = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), metalMat('#d97706', 0.25)); cu.position.set(p[0], Y, p[1]); m.add(cu); }
    return m;
  };
  const wires = new THREE.Group();
  wires.add(tube([[-0.38, 1.2], [0.5, 1.2]], '#111827'), tube([[1.7, 1.2], [2.2, 1.2], [2.2, -1.4], [0.3, -1.4]], '#111827'), tube([[-0.3, -1.4], [-2.2, -1.4], [-2.2, 1.2], [-1.66, 1.2]], '#dc2626'));
  // electrons (shown when the circuit is closed)
  const eMat = new THREE.MeshStandardMaterial({ color: '#60a5fa', emissive: '#2563eb', emissiveIntensity: 1.2 });
  const electrons = Array.from({ length: 26 }, () => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), eMat); e.visible = false; g.add(e); return e; });
  const segs = []; let total = 0;
  for (let i = 0; i < LOOP.length - 1; i++) { const l = Math.hypot(LOOP[i + 1][0] - LOOP[i][0], LOOP[i + 1][1] - LOOP[i][1]); segs.push({ a: LOOP[i], b: LOOP[i + 1], l, s: total }); total += l; }
  const at = d => { d = ((d % total) + total) % total; const s = segs.find(x => d <= x.s + x.l) || segs[segs.length - 1]; const t = (d - s.s) / s.l; return [lerp(s.a[0], s.b[0], t), lerp(s.a[1], s.b[1], t)]; };
  g.add(board);
  let closed = false, ang = 0.9, flow = 0;
  const api = {
    g, battery, lamp, sw, wires, board,
    get closed() { return closed; },
    set(on) { closed = on; },
    frame(dt) {
      ang += ((closed ? 0 : 0.9) - ang) * Math.min(1, dt * 6); hinge.rotation.z = ang;
      const on = closed && ang < 0.05;
      const k = on ? 1 : 0;
      bulbMat.emissiveIntensity += (k * 1.4 - bulbMat.emissiveIntensity) * Math.min(1, dt * 8);
      filMat.emissiveIntensity = bulbMat.emissiveIntensity * 3;
      light.intensity = bulbMat.emissiveIntensity * 6;
      if (on) flow += dt * 0.9;
      electrons.forEach((e, i) => { e.visible = on; if (on) { const [x, z] = at(flow + i * total / electrons.length); e.position.set(x, Y + 0.075, z); } });
    },
  };
  return api;
}

const INFO = {
  battery: { name: 'البطارية', func: 'مصدر الجهد الكهربائي في الدائرة: تحدث مجالاً كهربائياً يجبر الإلكترونات على الحركة، وفيها تتحول الطاقة الكيميائية إلى طاقة كهربائية.', rows: [['الطرف الموجب', '+ (النتوء المعدني)'], ['الطرف السالب', '− (القاعدة المسطحة)']] },
  lamp: { name: 'المصباح الكهربائي', func: 'يحول الطاقة الكهربائية إلى طاقة ضوئية وحرارية.' },
  switch: { name: 'المفتاح', func: 'يتحكم في فتح الدائرة الكهربائية وغلقها: عند فتحه ينقطع المسار فيتوقف التيار.' },
  wires: { name: 'الأسلاك الكهربائية', func: 'تنتقل فيها الطاقة الكهربائية خلال الدائرة؛ تُصنع من النحاس لأنه موصل جيد وتغطى بالبلاستيك لأنه عازل.' },
  board: { name: 'لوح التثبيت الخشبي', func: 'قاعدة عازلة تُثبَّت عليها مكونات الدائرة (ليس من مكونات الدائرة الكهربائية الأساسية).' },
};

export function hero() {
  const c = buildCircuit(); c.set(true); c.g.add(c.battery, c.lamp, c.sw, c.wires);
  c.g.scale.setScalar(0.55); c.g.position.y = -0.4; c.g.rotation.x = 0.35;
  c.g.userData.animate = (t) => c.frame(1 / 60);
  return c.g;
}

// ------------------------------------------------------------------ 2D drawing helpers
function bg(g, W, H) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f8fafc'); gr.addColorStop(1, '#e0f2fe'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function txt(g, s, x, y, color = '#0f172a', size = 13, align = 'center') { g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = align; g.direction = 'rtl'; g.fillText(s, x, y); }
function wire(g, pts, color = '#334155', w = 4) { g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
function lampAt(g, x, y, k, broken = false, r = 18) {
  if (k > 0.02 && !broken) { const gl = g.createRadialGradient(x, y, 2, x, y, r * 3.2); gl.addColorStop(0, `rgba(253,224,71,${0.85 * k})`); gl.addColorStop(1, 'rgba(253,224,71,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 3.2, 0, 7); g.fill(); }
  g.fillStyle = broken ? '#cbd5e1' : k > 0.02 ? `rgb(255,${Math.round(250 - 30 * k)},${Math.round(200 - 150 * k)})` : '#f1f5f9';
  g.strokeStyle = '#334155'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - r * 0.7, y - r * 0.7); g.lineTo(x + r * 0.7, y + r * 0.7); g.moveTo(x + r * 0.7, y - r * 0.7); g.lineTo(x - r * 0.7, y + r * 0.7); g.stroke();
  if (broken) { g.strokeStyle = '#dc2626'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.stroke(); }
}
function cellAt(g, x, y, vertical = true, label = '') {
  g.strokeStyle = '#0f172a'; g.lineWidth = 3;
  if (vertical) { g.beginPath(); g.moveTo(x - 16, y - 5); g.lineTo(x + 16, y - 5); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(x - 8, y + 5); g.lineTo(x + 8, y + 5); g.stroke(); txt(g, '+', x + 24, y - 1, '#dc2626', 14); txt(g, '−', x + 24, y + 14, '#1d4ed8', 14); }
  else { g.beginPath(); g.moveTo(x - 5, y - 16); g.lineTo(x - 5, y + 16); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(x + 5, y - 8); g.lineTo(x + 5, y + 8); g.stroke(); txt(g, '+', x - 6, y - 22, '#dc2626', 14); txt(g, '−', x + 6, y - 22, '#1d4ed8', 14); }
  if (label) txt(g, label, x, vertical ? y + 34 : y + 36, '#334155', 12);
}
function polyLen(p) { let L = 0; for (let i = 0; i < p.length - 1; i++) L += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); return L; }
function polyAt(p, d) { for (let i = 0; i < p.length - 1; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (d <= l) return [lerp(p[i][0], p[i + 1][0], d / l), lerp(p[i][1], p[i + 1][1], d / l)]; d -= l; } return p[p.length - 1]; }
function electronsAlong(g, p, t, gap = 34) { const L = polyLen(p); g.fillStyle = '#2563eb'; for (let d = (t % gap); d < L; d += gap) { const [x, y] = polyAt(p, d); g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); } }
function switchAt(g, x, y, closed, horizontal = true) {
  g.fillStyle = '#334155'; g.beginPath(); g.arc(x - 20, y, 4, 0, 7); g.arc(x + 20, y, 4, 0, 7); g.fill();
  g.strokeStyle = '#0f172a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 20, y);
  if (closed) g.lineTo(x + 20, y); else g.lineTo(x + 14, y - 18); g.stroke();
}

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'explore', title: 'استكشف الدائرة', icon: 'circuit', activity: 'cu-explore',
    intro: 'دائرة كهربائية بسيطة ثلاثية الأبعاد. اضغط على كل مكوّن لتعرف وظيفته، واضغط على المفتاح (أو الزر أسفل المجسم) لفتح الدائرة وإغلاقها.',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      let C = null;
      const KEYS = ['battery', 'lamp', 'switch', 'wires'];
      const state = h('b', {}, 'الدائرة مفتوحة: المصباح لا يضيء');
      const tBtn = h('button', { class: 'btn primary', onclick: () => toggle() }, icon('bolt', 18), 'أغلق المفتاح');
      function toggle() {
        C.set(!C.closed); chime('click');
        tBtn.lastChild.textContent = C.closed ? 'افتح المفتاح' : 'أغلق المفتاح';
        state.textContent = C.closed ? 'الدائرة مغلقة: يسري التيار (الإلكترونات الزرقاء تتحرك) فيضيء المصباح' : 'الدائرة مفتوحة: انقطع المسار فتوقف التيار';
      }
      const ex = createExplorer(host, {
        accent: ctx.lab.color, info: INFO, discoverKeys: KEYS,
        models: [{ id: 'c', name: 'الدائرة البسيطة', build: () => {
          C = buildCircuit();
          return { parts: [{ key: 'battery', obj: C.battery }, { key: 'lamp', obj: C.lamp }, { key: 'switch', obj: C.sw }, { key: 'wires', obj: C.wires }, { key: 'board', obj: C.board, pickable: true }],
            extra: [C.g], frame: dt => C.frame(dt), camera: [0, 4.4, 5.6], target: [0, 0.3, 0] };
        } }],
        onDiscover: (k, set) => { if (KEYS.every(x => set.has(x))) ctx.complete('cu-explore', 1); },
      });
      const orig = ex.stage.onPick;
      ex.stage.onPick = (k, hit, user) => { orig(k, hit, user); if (k === 'switch' && user) toggle(); };
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' } },
        tBtn, h('div', { style: { flex: 1, minWidth: '220px' } }, state, h('p', { class: 'muted small', style: { margin: '.3rem 0 0' } }, 'اكتشف المكونات الأربعة: البطارية، المصباح، المفتاح، الأسلاك.'))));
      return () => ex.dispose();
    },
  },
  {
    id: 'build', title: 'ابنِ دائرة مكتملة', icon: 'puzzle', activity: 'cu-build',
    intro: 'في الدائرة فجوة فارغة. ضع فيها مادة من الأدوات، وتحكّم بالمفتاح، وأنجز المهام الثلاث.',
    mount(el, ctx) {
      const ITEMS = [
        { id: 'none', name: 'فجوة فارغة', cond: false, color: '#fff' },
        { id: 'copper', name: 'سلك نحاس', cond: true, color: '#d97706' },
        { id: 'clip', name: 'مشبك حديد', cond: true, color: '#94a3b8' },
        { id: 'eraser', name: 'ممحاة', cond: false, color: '#f472b6' },
        { id: 'wood', name: 'قطعة خشبية', cond: false, color: '#a16207' },
        { id: 'cotton', name: 'حبل من القطن', cond: false, color: '#e7e5e4' },
      ];
      let item = ITEMS[0], closed = false, t = 0, finished = false;
      const tested = new Set();
      const missions = [
        { id: 'light', text: 'أضئ المصباح.', done: false },
        { id: 'off', text: 'أطفئ المصباح باستخدام المفتاح فقط، مع بقاء مادة موصلة في الفجوة.', done: false },
        { id: 'all', text: 'اختبر المواد الخمس في الفجوة (مع إغلاق المفتاح) لتعرف أيها يكمل الدائرة.', done: false },
      ];
      const list = h('ol', { class: 'missions' });
      const paint = () => list.replaceChildren(...missions.map(m => h('li', { class: m.done ? 'ok' : '' }, icon(m.done ? 'check' : 'target', 16), ' ', m.text)));
      const status = readout('حالة المصباح', 'لا يضيء');
      const box = h('div', { class: 'act glass' }, h('div', { class: 'act-head' }, h('h3', {}, 'مهام المهندس الصغير'), h('p', {}, 'اختر المادة التي توضع في الفجوة، وتحكم في المفتاح.')), list);
      const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, status));
      const sItem = seg(ITEMS.map(x => [x.id, x.name]), item.id, v => { item = ITEMS.find(x => x.id === v); evalState(); });
      const sSw = seg([['open', 'المفتاح مفتوح'], ['closed', 'المفتاح مغلق']], 'open', v => { closed = v === 'closed'; evalState(); });
      box.append(h('div', { class: 'sim' }, stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'المادة في الفجوة'), sItem), h('div', { class: 'ctl' }, h('label', {}, 'المفتاح'), sSw))));
      el.append(box); paint();
      const lit = () => closed && item.cond;
      function evalState() {
        status.set(lit() ? 'يضيء ✓' : 'لا يضيء'); status.classList.toggle('good', lit());
        if (lit()) missions[0].done = true;
        if (!closed && item.cond && missions[0].done) missions[1].done = true;
        if (closed && item.id !== 'none') tested.add(item.id);
        if (tested.size >= 5) missions[2].done = true;
        paint();
        if (!finished && missions.every(m => m.done)) {
          finished = true; chime('ok'); celebrate();
          box.append(h('div', { class: 'act-result ok' }, icon('star', 22), h('div', {}, h('b', {}, 'أحسنت! '), h('span', {}, 'المواد الموصلة (سلك النحاس ومشبك الحديد) تكمل الدائرة فيسري التيار، أما الممحاة والخشب والقطن فعوازل لا تسمح بمرور التيار.'))));
          ctx.complete('cu-build', 1);
        }
      }
      const cv = canvas2d(stageHost, (g, W, H, dt) => {
        bg(g, W, H);
        const L = W * 0.14, R = W * 0.86, T = H * 0.22, B = H * 0.82, gx = W * 0.5;
        const on = lit(); if (on) t += dt * 60;
        wire(g, [[L, H * 0.47], [L, T], [R, T], [R, B], [W * 0.62, B]]);
        wire(g, [[W * 0.62 - 40, B], [gx + 34, B]]); wire(g, [[gx - 34, B], [L, B], [L, H * 0.57]]);
        // gap with item
        g.setLineDash([5, 5]); g.strokeStyle = '#94a3b8'; g.lineWidth = 2; g.strokeRect(gx - 34, B - 16, 68, 32); g.setLineDash([]);
        if (item.id !== 'none') { g.fillStyle = item.color; g.strokeStyle = '#334155'; g.lineWidth = 2; g.beginPath(); g.roundRect(gx - 36, B - 9, 72, 18, 6); g.fill(); g.stroke(); }
        txt(g, item.name, gx, B + 34, '#334155', 13);
        switchAt(g, W * 0.62 - 20, B, closed); txt(g, 'المفتاح', W * 0.62 - 20, B - 26, '#334155', 12);
        cellAt(g, L, H * 0.52, true, 'البطارية');
        lampAt(g, W * 0.5, T, on ? 1 : 0); txt(g, 'المصباح', W * 0.5, T - 28, '#334155', 12);
        if (on) electronsAlong(g, [[L, H * 0.57], [L, B], [R, B], [R, T], [L, T], [L, H * 0.47]], t);
      });
      return () => cv.dispose();
    },
  },
  {
    id: 'ohm', title: 'قانون أوم', icon: 'chart', activity: 'cu-ohm',
    intro: 'غيّر جهد البطارية ومقاومة المصابيح، وسجّل التيار في جدول، ثم اكتشف العلاقة جـ = ت × م.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'العلاقة بين الجهد والتيار والمقاومة',
        mission: 'قانون أوم يربط بين ثلاث كميات: الجهد (فولت) والتيار (أمبير) والمقاومة (أوم). اجمع قراءات من الدائرة وتحقق من العلاقة بينها.',
        predict: { q: 'إذا زدنا جهد البطارية مع بقاء المقاومة ثابتة، فإن التيار:', o: ['يزداد', 'يقل', 'لا يتغير'], a: 0 },
        instructions: 'اختر الجهد والمقاومة ثم اضغط «سجّل القراءة». سجّل ثلاث قراءات على الأقل، منها قراءتان بالمقاومة نفسها وجهدين مختلفين.',
        explain: { q: 'في كل قراءة سجلتها، حاصل ضرب التيار × المقاومة يساوي:', o: ['الجهد', 'صفراً', 'التيار مرة أخرى', 'عدد المصابيح'], a: 0, ex: 'قانون أوم: الجهد = التيار × المقاومة (جـ = ت × م).' },
        conclude: { q: 'احسب جهد دائرة يمر فيها تيار 4 أمبير، ومقاومة مصابيحها 5 أوم.', o: ['9 فولت', '20 فولت', '1.25 فولت', '0.8 فولت'], a: 1, ex: 'جـ = ت × م = 4 × 5 = 20 فولت.' },
        mountSim(simEl, api) {
          let V = 6, R = 3, t = 0;
          const rows = [];
          const I = () => Math.round((V / R) * 100) / 100;
          const rV = readout('الجهد'), rI = readout('التيار'), rR = readout('المقاومة');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rV, rI, rR));
          const sV = slider({ label: 'جهد البطارية', min: 1.5, max: 12, step: 1.5, value: V, unit: 'فولت', onInput: v => (V = v) });
          const sR = slider({ label: 'مقاومة المصابيح', min: 1, max: 12, step: 1, value: R, unit: 'أوم', onInput: v => (R = v) });
          const tb = h('tbody');
          const table = h('table', { class: 'tbl-mini' }, h('thead', {}, h('tr', {}, ['#', 'الجهد (فولت)', 'التيار (أمبير)', 'المقاومة (أوم)', 'ت × م'].map(x => h('th', {}, x)))), tb);
          const rec = h('button', { class: 'btn primary', onclick: () => {
            rows.push({ V, I: I(), R }); tb.append(h('tr', {}, h('td', {}, rows.length), h('td', {}, fmt(V)), h('td', {}, fmt(I())), h('td', {}, R), h('td', {}, fmt(Math.round(I() * R * 10) / 10))));
            chime('click');
            const sameR = rows.some(a => rows.some(b => a !== b && a.R === b.R && a.V !== b.V));
            if (!api.locked && rows.length >= 3 && sameR) {
              const [a, b] = rows.filter(x => rows.some(y => y !== x && y.R === x.R && y.V !== x.V)).slice(0, 2);
              api.observed(`بمقاومة ${a.R} أوم: عند جهد ${fmt(a.V)} فولت كان التيار ${fmt(a.I)} أمبير، وعند جهد ${fmt(b.V)} فولت كان التيار ${fmt(b.I)} أمبير. زيادة الجهد زادت التيار، وفي كل قراءة كان التيار × المقاومة = الجهد.`);
            } else if (!api.locked) toast(rows.length < 3 ? `سجلت ${rows.length} من 3 قراءات.` : 'سجّل قراءتين بالمقاومة نفسها وجهدين مختلفين.', 'info', 2200);
          } }, icon('list', 18), 'سجّل القراءة');
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, sV, sR, rec, h('div', { class: 'formula' }, 'جـ = ت × م'), h('div', { class: 't-table-wrap', style: { flex: '1 1 100%' } }, table)));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            const cur = I(); t += dt * 40 * Math.min(3, cur);
            rV.set(fmt(V) + ' فولت'); rI.set(fmt(cur) + ' أمبير'); rR.set(R + ' أوم');
            bg(g, W, H);
            const L = W * 0.15, Rr = W * 0.85, T = H * 0.3, B = H * 0.85;
            const n = V / 1.5;
            wire(g, [[L, T], [Rr, T], [Rr, B], [L, B], [L, T]]);
            g.fillStyle = '#f8fafc'; g.fillRect(L - 30, (T + B) / 2 - 40, 60, 80);
            for (let i = 0; i < Math.min(n, 8); i++) { g.fillStyle = '#1f2937'; g.fillRect(L - 22 + (i % 4) * 11.5, (T + B) / 2 - 34 + Math.floor(i / 4) * 36, 9, 30); g.fillStyle = '#f59e0b'; g.fillRect(L - 22 + (i % 4) * 11.5, (T + B) / 2 - 34 + Math.floor(i / 4) * 36, 9, 10); }
            txt(g, `${fmt(n)} × 1.5 فولت`, L, B + 22, '#334155', 12);
            const k = Math.min(1, cur / 6);
            lampAt(g, W * 0.45, T, k); lampAt(g, W * 0.62, T, k);
            txt(g, `المقاومة الكلية للمصباحين ${R} أوم`, W * 0.535, T - 30, '#334155', 12);
            electronsAlong(g, [[L, (T + B) / 2 + 40], [L, B], [Rr, B], [Rr, T], [L, T], [L, (T + B) / 2 - 40]], t, 30);
            g.fillStyle = '#0f172a'; g.beginPath(); g.roundRect(W * 0.62, B - 56, 120, 44, 10); g.fill();
            g.fillStyle = '#4ade80'; g.font = '800 18px Cairo, monospace'; g.textAlign = 'center'; g.fillText(fmt(cur) + ' A', W * 0.62 + 60, B - 27);
            txt(g, 'قراءة التيار', W * 0.62 + 60, B - 62, '#334155', 12);
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('cu-ohm', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'series', title: 'التوالي والتوازي', icon: 'layers', activity: 'cu-series',
    intro: 'ثلاثة مصابيح في دائرة. اضغط على أي مصباح لإتلافه (احتراق الشعيرة) أو إصلاحه، وقارن بين التوصيلين.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'دوائر التوالي ودوائر التوازي',
        mission: 'في المنازل توصل الأجهزة بطريقة خاصة. قارن بين التوصيل على التوالي والتوصيل على التوازي عندما يتلف أحد المصابيح.',
        predict: { q: 'ثلاثة مصابيح موصلة على التوالي، احترقت شعيرة أحدها. ماذا يحدث للمصباحين الآخرين؟', o: ['يبقيان مضيئين', 'ينطفئان', 'يزداد ضوؤهما'], a: 1 },
        instructions: 'في التوصيل على التوالي: اضغط على مصباح لإتلافه وراقب الباقي. ثم انتقل إلى التوازي وكرر التجربة.',
        explain: { q: 'لماذا انطفأت جميع المصابيح في دائرة التوالي عند تلف مصباح واحد؟', o: ['لأن البطارية فرغت', 'لأن للتيار مساراً واحداً فقط، فإذا قُطع توقف سريان التيار', 'لأن المصابيح الأخرى احترقت', 'لأن المقاومة صارت صفراً'], a: 1, ex: 'دوائر التوالي: مسار مغلق واحد؛ إذا قُطع أي جزء منه يتوقف التيار. دوائر التوازي: أكثر من مسار؛ إذا فُصل مسار يستمر التيار في المسار الآخر.' },
        conclude: { q: 'لماذا توصل الأجهزة الكهربائية في المنازل على التوازي؟', o: ['تفادياً لانقطاع التيار الكهربائي عن المنزل بأكمله', 'لتقليل عدد الأسلاك', 'لزيادة المقاومة', 'لأن التوالي لا يعمل'], a: 0, ex: 'توصل الأجهزة المنزلية على التوازي تفادياً لانقطاع التيار عن المنزل بأكمله إذا تعطل جهاز.' },
        mountSim(simEl, api) {
          let mode = 'series', t = 0; const broken = [false, false, false]; const seen = { series: false, parallel: false };
          const rS = readout('المصابيح المضيئة', '3 من 3'), rP = readout('عدد مسارات التيار', '1');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rS, rP));
          const sMode = seg([['series', 'توصيل على التوالي'], ['parallel', 'توصيل على التوازي']], mode, v => { mode = v; broken.fill(false); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl' }, h('label', {}, 'طريقة التوصيل'), sMode),
            h('button', { class: 'btn ghost', onclick: () => broken.fill(false) }, icon('reset', 16), 'أصلح كل المصابيح')));
          let lampPos = [];
          const geom = (W, H) => {
            const L = W * 0.12, R = W * 0.9, T = H * 0.2, B = H * 0.84, my = (T + B) / 2;
            if (mode === 'series') return { L, R, T, B, my, lamps: [[W * 0.32, T], [W * 0.52, T], [W * 0.72, T]] };
            return { L, R, T, B, my, lamps: [[W * 0.42, my], [W * 0.64, my], [R, my]] };
          };
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt * 60; bg(g, W, H);
            const G = geom(W, H); lampPos = G.lamps;
            const { L, R, T, B, my } = G;
            let litCount = 0;
            if (mode === 'series') {
              const ok = !broken.some(Boolean);
              wire(g, [[L, my - 12], [L, T], [R, T], [R, B], [L, B], [L, my + 12]]);
              G.lamps.forEach(([x, y], i) => lampAt(g, x, y, ok ? 0.75 : 0, broken[i]));
              litCount = ok ? 3 : 0;
              if (ok) electronsAlong(g, [[L, my + 12], [L, B], [R, B], [R, T], [L, T], [L, my - 12]], t);
              rP.set('1');
            } else {
              wire(g, [[L, my - 12], [L, T], [R, T]]); wire(g, [[L, my + 12], [L, B], [R, B]]);
              G.lamps.forEach(([x], i) => { wire(g, [[x, T], [x, B]]); });
              G.lamps.forEach(([x, y], i) => { lampAt(g, x, y, broken[i] ? 0 : 1, broken[i]); if (!broken[i]) { litCount++; electronsAlong(g, [[L, my + 12], [L, B], [x, B], [x, T], [L, T], [L, my - 12]], t + i * 11); } });
              rP.set('3');
            }
            cellAt(g, L, my, true, 'البطارية');
            rS.set(`${litCount} من 3`);
            txt(g, 'اضغط على مصباح لإتلافه أو إصلاحه', W / 2, H - 6, '#475569', 12);
          });
          cv.canvas.addEventListener('pointerdown', e => {
            const r = cv.canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            const i = lampPos.findIndex(([lx, ly]) => Math.hypot(lx - x, ly - y) < 30);
            if (i < 0) return;
            broken[i] = !broken[i]; chime('click');
            if (broken[i]) {
              seen[mode] = true;
              toast(mode === 'series' ? 'انطفأت جميع المصابيح: المسار الوحيد انقطع.' : 'بقيت المصابيح الأخرى مضيئة: للتيار مسارات أخرى.', 'info', 2400);
              if (!api.locked && seen.series && seen.parallel) api.observed('في التوصيل على التوالي: عند تلف مصباح واحد انطفأت المصابيح الثلاثة لأن للتيار مساراً واحداً. في التوصيل على التوازي: عند تلف مصباح بقي المصباحان الآخران مضيئين لأن لكل مصباح مساراً خاصاً.');
            }
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('cu-series', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'cells', title: 'الأعمدة الكهربائية', icon: 'bolt', activity: 'cu-cells',
    intro: 'صِل عدة أعمدة (بطاريات) على التوالي أو على التوازي، واقرأ القوة الدافعة الكلية بجهاز الفولتميتر.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'القوة الدافعة الكهربائية الكلية',
        mission: 'جهد البطارية (القوة الدافعة) هو فرق الجهد بين طرفيها الموجب والسالب ويقاس بالفولتميتر. ماذا يحدث للقوة الدافعة الكلية عند توصيل عدة أعمدة؟',
        predict: { q: 'وصلنا ثلاثة أعمدة قوة كل منها 1.5 فولت على التوالي. القوة الدافعة الكلية:', o: ['1.5 فولت', '3 فولت', '4.5 فولت'], a: 2 },
        instructions: 'غيّر عدد الأعمدة وقوة كل عمود وطريقة التوصيل. اقرأ الفولتميتر في التوصيلين بعمودين أو أكثر.',
        explain: { q: 'ما القوة الدافعة الكلية للأعمدة الموصلة على التوازي؟', o: ['مجموع قوى الأعمدة', 'قوة عمود واحد', 'صفر', 'نصف قوة عمود'], a: 1, ex: 'على التوالي: ق.د الكلية = ق1 + ق2 + ق3. على التوازي: ق.د الكلية = قوة عمود واحد.' },
        conclude: { q: 'ثلاثة أعمدة على التوالي، قوة كل منها 2 فولت. القوة الدافعة الكلية:', o: ['2 فولت', '6 فولت', '8 فولت', '0.67 فولت'], a: 1, ex: 'على التوالي: 2 + 2 + 2 = 6 فولت.' },
        mountSim(simEl, api) {
          let n = 2, v = 1.5, mode = 'series', t = 0; const seen = { series: false, parallel: false };
          const total = () => (mode === 'series' ? n * v : v);
          const rT = readout('قراءة الفولتميتر'), rF = readout('الحساب');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rT, rF));
          const mark = () => { if (n >= 2) seen[mode] = true; if (!api.locked && seen.series && seen.parallel) api.observed(`على التوالي جُمعت قوى الأعمدة (مثلاً ${n} × ${fmt(v)} = ${fmt(n * v)} فولت)، وعلى التوازي كانت القوة الدافعة الكلية تساوي قوة عمود واحد (${fmt(v)} فولت) مهما زاد عدد الأعمدة.`); };
          const sN = slider({ label: 'عدد الأعمدة', min: 1, max: 4, value: n, onInput: x => { n = x; mark(); } });
          const sV = seg([[1.5, '1.5 فولت'], [2, '2 فولت']], v, x => { v = +x; mark(); });
          const sM = seg([['series', 'على التوالي'], ['parallel', 'على التوازي']], mode, x => { mode = x; mark(); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, sN, h('div', { class: 'ctl' }, h('label', {}, 'قوة كل عمود'), sV), h('div', { class: 'ctl' }, h('label', {}, 'طريقة التوصيل'), sM)));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt * 60; bg(g, W, H);
            const tot = total();
            rT.set(fmt(tot) + ' فولت');
            rF.set(mode === 'series' ? (n > 1 ? Array(n).fill(fmt(v)).join(' + ') + ' = ' + fmt(tot) : fmt(v)) : `قوة عمود واحد = ${fmt(v)}`);
            const cx = W * 0.42, cy = H * 0.5;
            if (mode === 'series') {
              const gap = 56, x0 = cx - (n - 1) * gap / 2;
              wire(g, [[x0 - 40, cy], [x0 + (n - 1) * gap + 40, cy]], '#64748b', 3);
              for (let i = 0; i < n; i++) { g.fillStyle = '#f8fafc'; g.fillRect(x0 + i * gap - 12, cy - 22, 24, 44); cellAt(g, x0 + i * gap, cy, false, fmt(v) + ' ف'); }
              var A = [x0 - 40, cy], B = [x0 + (n - 1) * gap + 40, cy];
            } else {
              const gap = 50, y0 = cy - (n - 1) * gap / 2;
              wire(g, [[cx - 50, y0], [cx - 50, y0 + (n - 1) * gap]], '#64748b', 3); wire(g, [[cx + 50, y0], [cx + 50, y0 + (n - 1) * gap]], '#64748b', 3);
              for (let i = 0; i < n; i++) { wire(g, [[cx - 50, y0 + i * gap], [cx + 50, y0 + i * gap]], '#64748b', 3); g.fillStyle = '#f8fafc'; g.fillRect(cx - 12, y0 + i * gap - 20, 24, 40); cellAt(g, cx, y0 + i * gap, false, ''); }
              txt(g, `كل عمود ${fmt(v)} فولت`, cx, y0 + (n - 1) * gap + 40, '#334155', 12);
              var A = [cx - 50, cy], B = [cx + 50, cy];
            }
            // voltmeter
            const mx = W * 0.82, my = H * 0.28;
            wire(g, [A, [A[0], H * 0.12], [mx - 30, H * 0.12], [mx - 30, my]], '#dc2626', 2.5); wire(g, [B, [B[0], H * 0.9], [mx + 30, H * 0.9], [mx + 30, my]], '#111827', 2.5);
            g.fillStyle = '#fef3c7'; g.strokeStyle = '#92400e'; g.lineWidth = 3; g.beginPath(); g.arc(mx, my, 44, 0, 7); g.fill(); g.stroke();
            const ang = Math.PI * (1.15 + Math.min(1, tot / 8) * 0.7);
            g.strokeStyle = '#dc2626'; g.lineWidth = 3; g.beginPath(); g.moveTo(mx, my + 14); g.lineTo(mx + Math.cos(ang) * 34, my + 14 + Math.sin(ang) * 34); g.stroke();
            txt(g, 'V', mx, my + 32, '#92400e', 16); txt(g, fmt(tot) + ' فولت', mx, my + 66, '#0f172a', 15); txt(g, 'الفولتميتر', mx, my - 52, '#334155', 12);
          });
          mark();
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('cu-cells', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'meters', title: 'الكميات والوحدات', icon: 'target', activity: 'cu-meters',
    mount(el, ctx) {
      mcq(el, {
        title: 'تحدي الكميات والوحدات', instr: 'كل سؤال من محتوى الدرس، وبعد كل إجابة يظهر التفسير.',
        questions: [
          { id: 'm1', q: 'وحدة قياس التيار الكهربائي:', o: ['الأمبير', 'الفولت', 'الأوم', 'المتر'], a: 0, ex: 'يقاس التيار بالأمبير ويرمز له (ت) أو (A).' },
          { id: 'm2', q: 'الرمز (م) أو (Ω) يدل على:', o: ['المقاومة', 'التيار', 'الجهد', 'الطاقة'], a: 0, ex: 'المقاومة الكهربائية تقاس بالأوم ويرمز لها (م) أو (Ω).' },
          { id: 'm3', q: 'جهاز يقيس فرق الجهد بين نقطتين في الدائرة:', o: ['الفولتميتر', 'المصباح', 'المفتاح', 'البطارية'], a: 0, ex: 'يقاس الجهد الكهربائي بجهاز الفولتميتر ووحدته الفولت.' },
          { id: 'm4', q: 'كمية الطاقة الكهربائية التي تنقلها الشحنات عندما تنتقل من نقطة لأخرى في الدائرة:', o: ['الجهد الكهربائي (الفولتية)', 'المقاومة', 'التيار', 'المجال'], a: 0, ex: 'هذا تعريف الجهد الكهربائي، ووحدته الفولت.' },
          { id: 'm5', q: 'مقياس مدى ممانعة سريان الإلكترونات في الجسم:', o: ['المقاومة الكهربائية', 'الجهد', 'القوة الدافعة', 'التيار'], a: 0, ex: 'المقاومة الكهربائية مقياس ممانعة سريان الإلكترونات.' },
          { id: 'm6', q: 'دائرة جهدها 12 فولت ومقاومتها 4 أوم. التيار فيها:', o: ['3 أمبير', '48 أمبير', '16 أمبير', '8 أمبير'], a: 0, ex: 'من جـ = ت × م: 12 = ت × 4، إذن ت = 3 أمبير.' },
          { id: 'm7', q: 'لماذا ترتفع حرارة السلك عندما يسري فيه تيار؟', o: ['بسبب تصادم الإلكترونات مع الذرات فتتحول الطاقة الكهربائية إلى حرارة', 'لأن السلك عازل', 'لأن الإلكترونات تتوقف', 'لأن البطارية ساخنة'], a: 0, ex: 'كلما تصادمت الإلكترونات مع الذرات تحولت الطاقة الكهربائية إلى أشكال أخرى مثل الحرارة والضوء.' },
          { id: 'm8', q: 'ما الذي يحدث في البطارية فيجعل الإلكترونات تتحرك في الدائرة؟', o: ['تحدث مجالاً كهربائياً يجبر الإلكترونات على الحركة', 'تمتص الإلكترونات', 'تحول الضوء إلى كهرباء', 'تزيد المقاومة'], a: 0, ex: 'البطارية تحدث مجالاً كهربائياً يجبر الإلكترونات على الحركة.' },
        ],
        onDone: s => ctx.complete('cu-meters', s),
      });
    },
  },
];
