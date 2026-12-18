// =====================================================================
// الدرس 10-1: الطاقة وتحولاتها — مختبر عالم الطاقة
// المرجع: المذكرة ص 40–42
// =====================================================================
import * as THREE from 'three';
import { createExplorer } from '../core/explorer.js';
import { mat, glassMat } from '../core/stage.js';
import { tubeThrough } from '../core/fauna.js';
import { texMat, concreteTex, brushedTex, rockTex, woodTex, canvasTex as ctex } from './zoo/kit.js';
const brickTex = (base = '#9a3412') => ctex(512, 512, (c, w, h) => { c.fillStyle = '#d6d3d1'; c.fillRect(0, 0, w, h); const bw = 64, bh = 28; for (let r = 0; r * bh < h; r++) for (let k = -1; k * bw < w; k++) { const x = k * bw + (r % 2 ? bw / 2 : 0) + 2, y = r * bh + 2; c.fillStyle = base; c.globalAlpha = 0.75 + Math.random() * 0.25; c.fillRect(x, y, bw - 4, bh - 4); } c.globalAlpha = 1; for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
const tileTex = () => ctex(512, 512, (c, w, h) => { c.fillStyle = '#7f1d1d'; c.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let k = 0; k < 12; k++) { const x = k * w / 12 + (r % 2 ? w / 24 : 0), y = r * h / 16; const g = c.createLinearGradient(0, y, 0, y + h / 16); g.addColorStop(0, '#b91c1c'); g.addColorStop(1, '#7f1d1d'); c.fillStyle = g; c.beginPath(); c.ellipse(x + w / 24, y + h / 20, w / 26, h / 22, 0, 0, Math.PI); c.fill(); } });
import { inquiry, match, order } from '../core/activities.js';
import { h, icon, toast } from '../core/ui.js';
import { seg, slider, readout, canvas2d } from '../core/sim.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ power station (3D)
const INFO = {
  gn_fuel: { name: 'الوقود', func: 'يختزن طاقة كيميائية في الروابط الكيميائية بين الذرات، والاحتراق يحول الطاقة الكيميائية إلى طاقة حرارية.' },
  gn_boiler: { name: 'المرجل (تسخين الماء)', func: 'تُستخدم الطاقة الحرارية الناتجة من الاحتراق في تسخين الماء حتى يتحول إلى بخار.' },
  gn_turbine: { name: 'التوربين', func: 'مجموعة من الشفرات يدورها البخار لتدير المولد الكهربائي (طاقة حركية).' },
  gn_gen: { name: 'المولد الكهربائي', func: 'آلة تحول الطاقة الحركية إلى طاقة كهربائية. وتعمل جميع محطات الطاقة من خلال المولدات.' },
  gn_lines: { name: 'خطوط النقل', func: 'تنقل الطاقة الكهربائية (الطاقة التي يحملها التيار الكهربائي) من المحطة إلى المنازل والمصانع.' },
  gn_home: { name: 'المنزل', func: 'تتحول الطاقة الكهربائية في المنزل إلى أشكال أخرى: ضوئية في المصباح، وحرارية في المدفأة، وصوتية في المذياع.' },
};
const KEYS = Object.keys(INFO);

function station() {
  const g = new THREE.Group();
  const concrete = texMat(concreteTex('#cbd5e1', { panels: 3 }), { roughness: 0.85, bumpScale: 1.2 }), steel = texMat(brushedTex('#a3acb9'), { roughness: 0.3, bumpScale: 0.3, extra: { metalness: 0.85 } });
  // fuel + furnace
  const fuel = new THREE.Group(); fuel.position.set(-5.2, 0, 0.8);
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 1), texMat(rockTex('#1c1917', { cracks: 3 }), { roughness: 0.5, clearcoat: 0.4, bumpScale: 3 })); c.position.set((i % 3) * 0.32 - 0.3, 0.2 + Math.floor(i / 3) * 0.2, (i % 2) * 0.25); fuel.add(c); }
  const boiler = new THREE.Group(); boiler.position.set(-3.6, 0, 0);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 1.6), texMat(brickTex(), { roughness: 0.9, bumpScale: 2.5 })); body.position.y = 1.1;
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), mat('#f97316', { emissive: '#ea580c', emissiveIntensity: 1.2 })); door.position.set(0, 0.45, 0.81);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.4, 32), steel); tank.rotation.z = Math.PI / 2; tank.position.y = 2.5;
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 1.6, 20), concrete); chimney.position.set(-0.5, 3.0, -0.4);
  const flames = []; for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 10), mat('#fbbf24', { emissive: '#f97316', emissiveIntensity: 1.5 })); f.position.set(-0.3 + i * 0.15, 0.4, 0.85); flames.push(f); boiler.add(f); }
  boiler.add(body, door, tank, chimney);
  // steam pipe
  const pipe = tubeThrough([[-2.9, 2.5, 0], [-2.2, 2.9, 0], [-1.2, 2.9, 0], [-0.9, 1.6, 0]], 0.12, '#e2e8f0', { seg: 40, material: steel });
  const puffs = []; for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), glassMat('#f8fafc', 0.7)); puffs.push(p); g.add(p); }
  // turbine
  const turbine = new THREE.Group(); turbine.position.set(-0.6, 1.3, 0);
  const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.2, 40, 1, true), glassMat('#bae6fd', 0.25)); casing.rotation.z = Math.PI / 2;
  const rotor = new THREE.Group();
  for (const x of [-0.35, 0, 0.35]) for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.65, 0.16), mat('#f59e0b', { metalness: 0.5, roughness: 0.3 })); const a = (i / 12) * Math.PI * 2; b.position.set(x, Math.cos(a) * 0.38, Math.sin(a) * 0.38); b.rotation.x = -a; b.rotation.y = 0.4; rotor.add(b); }
  turbine.add(casing, rotor);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 16), steel); shaft.rotation.z = Math.PI / 2; shaft.position.set(0.6, 1.3, 0);
  // generator
  const gen = new THREE.Group(); gen.position.set(1.7, 1.3, 0);
  const gcase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 40, 1, true), glassMat('#e2e8f0', 0.25)); gcase.rotation.z = Math.PI / 2;
  const coil = new THREE.Group(); for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 40), mat('#b45309', { metalness: 0.8, roughness: 0.3 })); r.rotation.y = Math.PI / 2; r.position.x = -0.5 + i * 0.125; coil.add(r); }
  const magnet = new THREE.Group(); const mN = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 0.35), mat('#dc2626')); mN.position.y = 0.2; const mS = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 0.35), mat('#2563eb')); mS.position.y = -0.2; magnet.add(mN, mS);
  gen.add(gcase, coil, magnet);
  const base = new THREE.Mesh(new THREE.BoxGeometry(4, 0.3, 1.6), concrete); base.position.set(0.5, 0.15, 0);
  // lines + towers
  const lines = new THREE.Group();
  for (const x of [3.6, 5.6]) { const tw = new THREE.Group(); tw.position.set(x, 0, 0); for (const s of [-1, 1]) tw.add(tubeThrough([[s * 0.35, 0, 0], [s * 0.08, 3.2, 0]], 0.04, '#64748b', { seg: 4, material: steel })); const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.2), steel); arm.position.y = 3; tw.add(arm); lines.add(tw); }
  const wire = tubeThrough([[2.4, 1.6, 0], [3.6, 3.0, 0.5], [4.6, 2.7, 0.5], [5.6, 3.0, 0.5], [6.6, 1.8, 0.3]], 0.025, '#111827', { seg: 60, material: mat('#111827') }); lines.add(wire);
  const sparks = []; for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mat('#fde047', { emissive: '#facc15', emissiveIntensity: 2 })); sparks.push(s); lines.add(s); }
  // home
  const home = new THREE.Group(); home.position.set(7.2, 0, 0);
  const walls = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.2, 1.2), texMat(concreteTex('#fef3c7'), { roughness: 0.8 })); walls.position.y = 0.6;
  const hdoor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.6, 0.04), texMat(woodTex('#7c4a26'), { roughness: 0.5 })); hdoor.position.set(0.4, 0.3, 0.61); home.add(hdoor);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.7, 4), texMat(tileTex(), { roughness: 0.55, bumpScale: 2 })); roof.position.y = 1.55; roof.rotation.y = Math.PI / 4;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.4), mat('#fde047', { emissive: '#facc15', emissiveIntensity: 1 })); win.position.set(0, 0.7, 0.61);
  home.add(walls, roof, win);
  g.add(fuel, boiler, pipe, turbine, shaft, gen, base, lines, home);
  const anim = (t, on = 1) => {
    flames.forEach((f, i) => { f.scale.y = 0.7 + 0.4 * Math.abs(Math.sin(t * 8 + i)); });
    rotor.rotation.x = t * 6 * on; magnet.rotation.x = t * 6 * on;
    const curve = pipe.userData.curve; puffs.forEach((p, i) => { const u = (t * 0.4 + i / puffs.length) % 1; curve.getPointAt(u, p.position); });
    const wc = wire.userData.curve; sparks.forEach((s, i) => wc.getPointAt((t * 0.35 + i / sparks.length) % 1, s.position));
    win.material.emissiveIntensity = 0.9 + 0.2 * Math.sin(t * 3);
  };
  return { g, fuel, boiler, pipe, turbine, shaft, gen, lines, home, anim };
}

const MODELS = [{ id: 'station', name: 'محطة توليد الكهرباء', build() {
  const s = station();
  return {
    parts: [
      { key: 'gn_fuel', obj: s.fuel }, { key: 'gn_boiler', obj: s.boiler, anchor: V(0, 3.2, 0) }, { key: 'gn_turbine', obj: s.turbine, anchor: V(0, 0.9, 0) },
      { key: 'gn_gen', obj: s.gen, anchor: V(0, 0.9, 0) }, { key: 'gn_lines', obj: s.lines, anchor: V(4.6, 3.3, 0.5) }, { key: 'gn_home', obj: s.home, anchor: V(0, 2.1, 0) },
    ],
    extra: [s.g, s.pipe, s.shaft], frame: (dt, t) => s.anim(t), camera: [1.4, 5.6, 16.6], target: [1.4, 1.3, 0],
  };
} }];

export function hero() {
  const s = station(); s.g.scale.setScalar(0.34); s.g.position.x = -0.35;
  s.g.userData.animate = t => { s.anim(t); s.g.rotation.y = Math.sin(t * 0.3) * 0.4 - 0.2; };
  return s.g;
}

// ------------------------------------------------------------------ 2D helpers
function txt(g, s, x, y, color = '#0f172a', size = 13, align = 'center') { g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = align; g.direction = 'rtl'; g.fillText(s, x, y); }
function bar(g, x, y, w, hMax, v, color, label) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x, y - hMax, w, hMax); g.fillStyle = color; g.fillRect(x, y - hMax * Math.max(0, Math.min(1, v)), w, hMax * Math.max(0, Math.min(1, v))); g.strokeStyle = '#334155'; g.lineWidth = 1.5; g.strokeRect(x, y - hMax, w, hMax); txt(g, label, x + w / 2, y + 15, '#1f2937', 11); }
const MASS = { 1: 'صغيرة', 2: 'متوسطة', 3: 'كبيرة' };

function recordTable() {
  const tb = h('tbody', {});const t = h('table', { class: 'tbl-mini' }, h('thead', {}, h('tr', {}, ['#', 'الكتلة', 'المتغير الثاني', 'النتيجة'].map(x => h('th', {}, x)))), tb);
  return { el: h('div', { class: 't-table-wrap', style: { marginTop: '.5rem' } }, t), add: (cells) => tb.append(h('tr', {}, [String(tb.children.length + 1), ...cells].map(c => h('td', {}, c)))), head: t.querySelector('thead tr') };
}

// ------------------------------------------------------------------ chain builder
const FORMS = ['كيميائية', 'حرارية', 'ضوئية (إشعاعية)', 'حركية', 'كهربائية', 'صوتية', 'نووية'];
const DEVICES = [
  { n: 'شمعة تحترق', in: 'كيميائية', out: ['ضوئية (إشعاعية)', 'حرارية'] },
  { n: 'محرك السيارة', in: 'كيميائية', out: ['حركية', 'حرارية'] },
  { n: 'العضلات', in: 'كيميائية', out: ['حركية', 'حرارية'] },
  { n: 'المدفأة الكهربائية', in: 'كهربائية', out: ['حرارية'] },
  { n: 'المولد الكهربائي', in: 'حركية', out: ['كهربائية'] },
  { n: 'كومة السماد العضوي وهي تتحلل', in: 'كيميائية', out: ['حرارية'] },
  { n: 'سلك فلزي يُسخَّن حتى يتوهج', in: 'حرارية', out: ['ضوئية (إشعاعية)'] },
];
function chainBuilder(el, onDone) {
  let i = 0, correct = 0, tries = 0, pickIn = null; const pickOut = new Set();
  const box = h('div', { class: 'act glass', style: { padding: '1rem' } });
  el.append(box);
  function render() {
    box.innerHTML = '';
    if (i >= DEVICES.length) {
      const s = correct / DEVICES.length;
      box.append(h('h3', {}, icon('trophy', 22), 'أنهيت سلاسل التحول'), h('p', {}, `صحيح من المحاولة الأولى: ${correct} من ${DEVICES.length}.`), h('button', { class: 'btn', onclick: () => { i = 0; correct = 0; render(); } }, icon('reset', 18), 'أعد المحاولة'));
      onDone(s); return;
    }
    const d = DEVICES[i]; pickIn = null; pickOut.clear(); tries = 0;
    const inRow = h('div', { class: 'chips', style: { display: 'flex', flexWrap: 'wrap', gap: '.4rem' } }), outRow = h('div', { class: 'chips', style: { display: 'flex', flexWrap: 'wrap', gap: '.4rem' } });
    const fb = h('p', { class: 'muted', 'aria-live': 'polite' });
    FORMS.forEach(f => {
      const a = h('button', { class: 'chip', onclick: () => { pickIn = f; [...inRow.children].forEach(c => c.classList.toggle('on', c === a)); } }, f); inRow.append(a);
      const b = h('button', { class: 'chip', onclick: () => { pickOut.has(f) ? pickOut.delete(f) : pickOut.add(f); b.classList.toggle('on', pickOut.has(f)); } }, f); outRow.append(b);
    });
    box.append(
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.5rem', flexWrap: 'wrap' } }, h('h3', { style: { margin: 0 } }, icon('bolt', 22), d.n), h('span', { class: 'muted' }, `${i + 1} من ${DEVICES.length}`)),
      h('p', { style: { margin: '.6rem 0 .3rem' } }, h('b', {}, 'الطاقة الداخلة (اختر واحدة):')), inRow,
      h('p', { style: { margin: '.8rem 0 .3rem' } }, h('b', {}, 'الطاقة الناتجة (اختر كل ما ينطبق):')), outRow,
      h('div', { style: { display: 'flex', gap: '.5rem', marginTop: '1rem', flexWrap: 'wrap' } },
        h('button', { class: 'btn primary', onclick: check }, icon('check', 18), 'تحقق'),
      ), fb);
    function check() {
      if (!pickIn || !pickOut.size) { fb.textContent = 'اختر الطاقة الداخلة والناتجة أولاً.'; return; }
      tries++;
      const ok = pickIn === d.in && pickOut.size === d.out.length && d.out.every(x => pickOut.has(x));
      if (ok) {
        if (tries === 1) correct++;
        fb.innerHTML = ''; fb.append(h('b', { style: { color: '#16a34a' } }, '✔ صحيح: '), `${d.in} ← ${d.out.join(' و')}`);
        setTimeout(() => { i++; render(); }, 1300);
      } else {
        fb.innerHTML = ''; fb.append(h('b', { style: { color: '#dc2626' } }, '✘ ليس تماماً. '), tries >= 2 ? `الإجابة: ${d.in} ← ${d.out.join(' و')}` : 'فكّر: ما مصدر الطاقة في هذا الجهاز؟ وما الأشكال التي تخرج منه؟');
      }
    }
  }
  render();
  return { dispose: () => box.remove() };
}

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'kinetic', title: 'الطاقة الحركية', icon: 'speed', activity: 'en-kinetic',
    intro: 'الطاقة الحركية هي الطاقة التي يمتلكها الجسم بسبب حركته. أطلق العربة نحو الصندوق: كلما كانت طاقتها الحركية أكبر دفعت الصندوق أبعد.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'على ماذا تعتمد الطاقة الحركية؟',
        mission: 'اكتشف العاملين اللذين تعتمد عليهما الطاقة الحركية، مع تغيير متغير واحد في كل مرة.',
        predict: { q: 'إذا زادت سرعة العربة مع بقاء كتلتها كما هي، فإن طاقتها الحركية:', o: ['تزداد', 'تقل', 'لا تتغير'], a: 0 },
        instructions: 'أجرِ ثلاث تجارب على الأقل: غيّر الكتلة مع تثبيت السرعة، ثم غيّر السرعة مع تثبيت الكتلة. سجّل النتائج في الجدول.',
        explain: { q: 'لماذا دفعت العربة الأثقل الصندوق مسافة أكبر عند السرعة نفسها؟', o: ['لأن الطاقة الحركية تزداد بزيادة الكتلة', 'لأن الكتلة لا تؤثر', 'لأن العربة الأثقل أبطأ دائماً', 'لأن الصندوق أخف'], a: 0, ex: 'تزداد الطاقة الحركية لأي جسم بزيادة كتلته، وبزيادة سرعته.' },
        conclude: { q: 'تعتمد الطاقة الحركية على:', o: ['سرعة الجسم وكتلته', 'ارتفاع الجسم فقط', 'لون الجسم', 'درجة حرارة الجسم'], a: 0, ex: 'الطاقة الحركية هي الطاقة التي يمتلكها الجسم بسبب حركته، وتعتمد على سرعته وكتلته.' },
        mountSim(simEl, api) {
          let m = 1, v = 3, state = 'idle', x = 0, boxX = 0, target = 0; const runs = [];
          const rE = readout('الطاقة الحركية'), rD = readout('مسافة دفع الصندوق');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rE, rD));
          const sM = seg([['1', 'كتلة صغيرة'], ['2', 'متوسطة'], ['3', 'كبيرة']], '1', k => { m = +k; reset(); });
          const sV = slider({ label: 'السرعة', min: 1, max: 5, value: v, format: k => ['', 'بطيئة جداً', 'بطيئة', 'متوسطة', 'سريعة', 'سريعة جداً'][k], onInput: k => { v = k; reset(); } });
          const tbl = recordTable(); tbl.head.children[2].textContent = 'السرعة';
          const go = h('button', { class: 'btn primary', onclick: () => { if (state === 'idle' || state === 'done') { state = 'run'; x = 0; boxX = 0; } } }, icon('play', 18), 'أطلق العربة');
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl' }, h('label', {}, 'الكتلة'), sM), sV, go), tbl.el,
            h('p', { class: 'muted', style: { fontSize: '.85rem', margin: '.4rem 0 0' } }, 'نموذج توضيحي: المسافات بوحدات المربعات المرسومة على المسار للمقارنة فقط.'));
          function reset() { state = 'idle'; x = 0; boxX = 0; }
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            const y0 = H * 0.78, start = W * 0.06, hit = W * 0.45, cell = W * 0.045;
            const ke = m * v * v / 75; // relative only (for the visual bar)
            g.fillStyle = '#f1f5f9'; g.fillRect(0, 0, W, H); g.fillStyle = '#94a3b8'; g.fillRect(0, y0, W, 6);
            for (let i = 0; i < 12; i++) { g.strokeStyle = '#cbd5e1'; g.strokeRect(hit + 40 + i * cell, y0 + 8, cell, 10); txt(g, String(i + 1), hit + 40 + i * cell + cell / 2, y0 + 32, '#64748b', 10); }
            if (state === 'run') { x += dt * (60 + v * 70); if (start + x >= hit) { state = 'push'; target = Math.round(ke * 11 * 10) / 10; } }
            if (state === 'push') { boxX += dt * cell * 6; if (boxX >= target * cell) { boxX = target * cell; state = 'done'; runs.push({ m, v, d: target }); tbl.add([MASS[m], ['', 'بطيئة جداً', 'بطيئة', 'متوسطة', 'سريعة', 'سريعة جداً'][v], `${target} مربع`]); chk(); } }
            const cx = Math.min(start + x, hit);
            g.fillStyle = '#2563eb'; g.fillRect(cx - 60, y0 - 34, 60, 26); for (let i = 0; i < m; i++) { g.fillStyle = '#1e3a8a'; g.fillRect(cx - 56 + i * 18, y0 - 50, 16, 16); }
            g.fillStyle = '#111827'; for (const wx of [cx - 48, cx - 12]) { g.beginPath(); g.arc(wx, y0 - 6, 7, 0, 7); g.fill(); }
            g.fillStyle = '#a16207'; g.fillRect(hit + 40 + boxX - 30, y0 - 36, 30, 36); g.strokeStyle = '#78350f'; g.strokeRect(hit + 40 + boxX - 30, y0 - 36, 30, 36);
            bar(g, W - 46, H * 0.62, 26, H * 0.36, ke, '#f59e0b', 'ط. حركية');
            rE.set(ke > 0.66 ? 'كبيرة' : ke > 0.25 ? 'متوسطة' : 'صغيرة'); rD.set(state === 'done' ? `${target} مربع` : state === 'idle' ? 'اضغط «أطلق»' : '...');
          });
          function chk() {
            const sameV = runs.some(a => runs.some(b => a.v === b.v && a.m !== b.m)), sameM = runs.some(a => runs.some(b => a.m === b.m && a.v !== b.v));
            if (!api.locked && sameV && sameM) api.observed('عند تثبيت السرعة وزيادة الكتلة دفعت العربة الصندوق مسافة أكبر، وعند تثبيت الكتلة وزيادة السرعة دفعته مسافة أكبر أيضاً. إذن تزداد الطاقة الحركية بزيادة الكتلة وبزيادة السرعة.');
          }
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('en-kinetic', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'potential', title: 'طاقة الوضع', icon: 'drop', activity: 'en-potential',
    intro: 'طاقة الوضع هي الطاقة التي يختزنها الجسم بسبب موضعه. أسقط الكرة في الرمل: كلما كانت طاقة وضعها أكبر كانت الحفرة أعمق.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'على ماذا تعتمد طاقة الوضع؟',
        mission: 'كرتان لهما الكتلة نفسها على ارتفاعين مختلفين: أيهما طاقة وضعها أكبر؟ وماذا لو اختلفت الكتلة؟',
        predict: { q: 'إذا زاد ارتفاع الكرة عن سطح الأرض، فإن طاقة وضعها:', o: ['تزداد', 'تقل', 'لا تتغير'], a: 0 },
        instructions: 'أسقط الكرة ثلاث مرات على الأقل: غيّر الارتفاع مع تثبيت الكتلة، ثم غيّر الكتلة مع تثبيت الارتفاع. قارن عمق الحفر.',
        explain: { q: 'من أين جاءت الطاقة التي صنعت الحفرة؟', o: ['من طاقة الوضع التي تحولت إلى طاقة حركية أثناء السقوط', 'من الرمل نفسه', 'من لون الكرة', 'لم تكن هناك طاقة'], a: 0, ex: 'عند السقوط تتحول طاقة الوضع إلى طاقة حركية، وهي التي أحدثت التغيير (الحفرة) في الرمل.' },
        conclude: { q: 'تزداد طاقة الوضع لجسم بزيادة:', o: ['ارتفاعه عن سطح الأرض وكتلته', 'سرعته فقط', 'لونه', 'حجمه فقط'], a: 0, ex: 'تزداد طاقة الوضع لأي جسم بزيادة ارتفاعه عن سطح الأرض، وبزيادة كتلته (أو وزنه).' },
        mountSim(simEl, api) {
          let m = 1, hgt = 2, state = 'idle', y = 0, vy = 0, depth = 0; const runs = []; const craters = [];
          const rE = readout('طاقة الوضع'), rD = readout('عمق الحفرة');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rE, rD));
          const sM = seg([['1', 'كتلة صغيرة'], ['2', 'متوسطة'], ['3', 'كبيرة']], '1', k => { m = +k; state = 'idle'; });
          const sH = slider({ label: 'الارتفاع', min: 1, max: 5, value: hgt, unit: 'م', onInput: k => { hgt = k; state = 'idle'; } });
          const tbl = recordTable(); tbl.head.children[2].textContent = 'الارتفاع';
          const go = h('button', { class: 'btn primary', onclick: () => { if (state !== 'fall') { state = 'fall'; y = 0; vy = 0; } } }, icon('play', 18), 'أسقط الكرة');
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl' }, h('label', {}, 'الكتلة'), sM), sH, go), tbl.el);
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            const ground = H * 0.82, top = H * 0.3, pxPerM = (ground - top) / 5, pe = m * hgt / 15;
            g.fillStyle = '#f8fafc'; g.fillRect(0, 0, W, H);
            g.fillStyle = '#fcd34d'; g.fillRect(0, ground, W, H - ground);
            for (let k = 1; k <= 5; k++) { const yy = ground - k * pxPerM; g.strokeStyle = '#e2e8f0'; g.beginPath(); g.moveTo(W * 0.15, yy); g.lineTo(W * 0.75, yy); g.stroke(); txt(g, `${k} م`, W * 0.1, yy + 4, '#64748b', 11); }
            craters.forEach((c, i) => { g.fillStyle = '#d97706'; g.beginPath(); g.ellipse(W * 0.25 + i * 34, ground, 14, c * 4, 0, 0, Math.PI); g.fill(); });
            const bx = W * 0.45, r = 8 + m * 4;
            let by = ground - hgt * pxPerM - r;
            if (state === 'fall') { vy += dt * 900; y += vy * dt; by += y; if (by >= ground - r) { state = 'done'; depth = Math.round(m * hgt * 0.6 * 10) / 10; runs.push({ m, hgt }); craters.push(depth); if (craters.length > 8) craters.shift(); tbl.add([MASS[m], `${hgt} م`, `عمق ${depth}`]); chk(); } }
            if (state === 'done') by = ground - r + Math.min(r, depth * 3);
            if (state === 'done') { g.fillStyle = '#b45309'; g.beginPath(); g.ellipse(bx, ground, r + depth * 4, depth * 4, 0, 0, Math.PI); g.fill(); }
            g.fillStyle = ['', '#38bdf8', '#2563eb', '#1e3a8a'][m]; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill();
            bar(g, W - 46, H * 0.7, 26, H * 0.4, pe, '#8b5cf6', 'ط. الوضع');
            rE.set(pe > 0.66 ? 'كبيرة' : pe > 0.25 ? 'متوسطة' : 'صغيرة'); rD.set(state === 'done' ? `عمق ${depth} (نسبي)` : state === 'fall' ? '...' : 'اضغط «أسقط»');
          });
          function chk() {
            const sameH = runs.some(a => runs.some(b => a.hgt === b.hgt && a.m !== b.m)), sameM = runs.some(a => runs.some(b => a.m === b.m && a.hgt !== b.hgt));
            if (!api.locked && sameH && sameM) api.observed('عند زيادة الارتفاع مع تثبيت الكتلة أصبحت الحفرة أعمق، وعند زيادة الكتلة مع تثبيت الارتفاع أصبحت الحفرة أعمق أيضاً. إذن تزداد طاقة الوضع بزيادة الارتفاع وبزيادة الكتلة.');
          }
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('en-potential', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'transform', title: 'سلاسل التحول', icon: 'link', activity: 'en-transform',
    intro: 'لكل جهاز حدد الطاقة الداخلة والطاقة الناتجة. ثم رتّب سلسلة التحول عند الاستماع إلى المذياع.',
    mount(el, ctx) {
      const cb = chainBuilder(el, s => ctx.complete('en-transform', s));
      const host = h('div', { style: { marginTop: '1rem' } }); el.append(host);
      order(host, {
        title: 'رتّب: الاستماع إلى المذياع',
        steps: ['طاقة كهربائية', 'طاقة حركية في مكبر الصوت', 'طاقة صوتية في الهواء', 'طاقة حركية لطبلة الأذن', 'طاقة كهربائية في الدماغ والخلايا العصبية'],
        onDone: () => {},
      });
      return () => cb.dispose();
    },
  },
  {
    id: 'conserve', title: 'قانون حفظ الطاقة', icon: 'rotate', activity: 'en-conserve',
    intro: 'راقب بندولاً يتأرجح: كيف تتبادل طاقة الوضع والطاقة الحركية؟ وماذا يحدث عند وجود الاحتكاك؟',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'هل تختفي الطاقة؟',
        mission: 'عندما يتوقف البندول في النهاية، هل فنيت طاقته؟ تتبع أشكال الطاقة في كل لحظة.',
        predict: { q: 'عند أدنى نقطة في مسار البندول تكون طاقته الحركية:', o: ['أكبر ما يمكن', 'أقل ما يمكن', 'صفراً'], a: 0 },
        instructions: 'أفلت البندول وراقب الأعمدة عند أعلى نقطة وأدنى نقطة. ثم شغّل «الاحتكاك» وراقب حتى يكاد يتوقف.',
        explain: { q: 'عندما تباطأ البندول بسبب الاحتكاك، أين ذهبت طاقته؟', o: ['تحولت إلى طاقة حرارية ولم تفنَ', 'فنيت واختفت', 'تحولت إلى طاقة نووية', 'عادت إلى اليد'], a: 0, ex: 'الطاقة لا تستحدث ولا تفنى؛ تحول جزء منها إلى طاقة حرارية، ومجموع الطاقة بقي ثابتاً.' },
        conclude: { q: 'نص قانون حفظ الطاقة:', o: ['الطاقة لا تستحدث ولا تفنى ولكنها تتحول من شكل إلى آخر', 'الطاقة تفنى مع الزمن', 'الطاقة الحركية ثابتة دائماً', 'الطاقة تُصنع في البندول'], a: 0, ex: 'قانون حفظ الطاقة: الطاقة لا تستحدث ولا تفنى ولكنها تتحول من شكل إلى آخر.' },
        mountSim(simEl, api) {
          let th = 1.0, w = 0, fr = false, E0 = 0, t = 0, frT = 0, seenTop = false, seenBot = false;
          const rP = readout('طاقة الوضع'), rK = readout('الطاقة الحركية'), rT = readout('المجموع');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rP, rK, rT));
          const sA = slider({ label: 'زاوية الإفلات', min: 20, max: 70, step: 5, value: 55, unit: '°', onInput: v => { th = v * Math.PI / 180; w = 0; E0 = 1 - Math.cos(th); } });
          const sF = seg([['off', 'بدون احتكاك'], ['on', 'مع احتكاك']], 'off', v => { fr = v === 'on'; });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, sA, h('div', { class: 'ctl' }, h('label', {}, 'الاحتكاك'), sF)));
          th = 55 * Math.PI / 180; E0 = 1 - Math.cos(th);
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; const steps = 8, h2 = dt / steps;
            for (let i = 0; i < steps; i++) { const acc = -9 * Math.sin(th) - (fr ? 0.35 * w : 0); w += acc * h2; th += w * h2; }
            const pe = 1 - Math.cos(th), ke = (w * w) / 18, heat = Math.max(0, E0 - pe - ke), tot = E0;
            if (Math.abs(w) < 0.15 && pe > E0 * 0.6) seenTop = true; if (Math.abs(th) < 0.08 && ke > 0.3 * E0) seenBot = true;
            if (fr) frT += dt; if (!api.locked && seenTop && seenBot && frT > 6) api.observed('عند أعلى نقطة كانت طاقة الوضع أكبر ما يمكن والطاقة الحركية صفراً تقريباً، وعند أدنى نقطة كانت الطاقة الحركية أكبر ما يمكن. ومع الاحتكاك تباطأ البندول وازدادت الطاقة الحرارية، بينما بقي مجموع الطاقة ثابتاً.');
            g.fillStyle = '#f8fafc'; g.fillRect(0, 0, W, H);
            const px = W * 0.38, py = H * 0.28, L = Math.min(H * 0.6, W * 0.4);
            g.fillStyle = '#334155'; g.fillRect(px - 60, py - 8, 120, 8);
            const bx = px + Math.sin(th) * L, by = py + Math.cos(th) * L;
            g.strokeStyle = '#475569'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py); g.lineTo(bx, by); g.stroke();
            g.fillStyle = '#dc2626'; g.beginPath(); g.arc(bx, by, 16, 0, 7); g.fill();
            g.strokeStyle = '#cbd5e1'; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(px - L, py + L); g.lineTo(px + L, py + L); g.stroke(); g.setLineDash([]);
            const bw = 22, base = H * 0.92, hm = H * 0.52, x0 = W * 0.74;
            bar(g, x0, base, bw, hm, pe / Math.max(E0, 0.01), '#8b5cf6', 'وضع'); bar(g, x0 + 30, base, bw, hm, ke / Math.max(E0, 0.01), '#f59e0b', 'حركية'); bar(g, x0 + 60, base, bw, hm, heat / Math.max(E0, 0.01), '#ef4444', 'حرارية'); bar(g, x0 + 90, base, bw, hm, 1, '#16a34a', 'المجموع');
            const pct = v => Math.round((v / Math.max(E0, 0.01)) * 100) + '%';
            rP.set(pct(pe)); rK.set(pct(ke)); rT.set('100% (ثابت)');
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('en-conserve', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'generator', title: 'داخل محطة الكهرباء', icon: 'bolt', activity: 'en-generator',
    intro: 'تتبع الطاقة داخل محطة توليد الكهرباء من الوقود حتى المنزل. اضغط على كل جزء لتعرف تحولات الطاقة فيه.',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, { accent: ctx.lab.color, info: INFO, discoverKeys: KEYS, models: MODELS, onDiscover: (k, set) => { if (KEYS.every(x => set.has(x))) ctx.complete('en-generator', 1); } });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem' } }, h('h3', {}, icon('link', 20), 'سلسلة التحول في المحطة'),
        h('p', {}, 'كيميائية (الوقود) ← حرارية (الاحتراق وتسخين الماء) ← حركية (البخار يدير التوربين) ← كهربائية (المولد) ← ضوئية وحرارية وصوتية (في المنزل).'),
        h('p', { class: 'muted' }, 'الطاقة لا تستحدث ولا تفنى، بل تتحول من شكل إلى آخر في كل خطوة.')));
      return () => ex.dispose();
    },
  },
  {
    id: 'forms', title: 'أشكال الطاقة', icon: 'list', activity: 'en-forms',
    mount(el, ctx) {
      match(el, {
        title: 'صِل شكل الطاقة بتعريفه',
        pairs: [
          { a: 'الطاقة', b: 'القدرة على إحداث تغيير' },
          { a: 'الطاقة الحركية', b: 'الطاقة التي يمتلكها الجسم بسبب حركته' },
          { a: 'طاقة الوضع', b: 'الطاقة التي يختزنها الجسم بسبب موضعه' },
          { a: 'الطاقة الحرارية', b: 'تمتلكها جميع الأجسام وتزداد بازدياد درجة الحرارة' },
          { a: 'الطاقة الكيميائية', b: 'المختزنة في الروابط الكيميائية بين الذرات' },
          { a: 'طاقة الإشعاع', b: 'الطاقة التي يحملها الضوء' },
          { a: 'الطاقة الكهربائية', b: 'الطاقة التي يحملها التيار الكهربائي' },
          { a: 'الطاقة النووية', b: 'الطاقة المختزنة في أنوية الذرات' },
        ],
        onDone: s => ctx.complete('en-forms', s),
      });
    },
  },
];
