// =====================================================================
// الدرس 10-2: مصادر الطاقة — مختبر المدينة المستدامة
// المرجع: المذكرة ص 43–45
// =====================================================================
import * as THREE from 'three';
import { mat } from '../core/stage.js';
import { texMat, brushedTex, canvasTex as ctex } from './zoo/kit.js';
// خلايا اللوح الشمسي: شبكة خلايا زرقاء داكنة بخطوط توصيل فضية
const cellsTex = () => ctex(512, 512, (c, w, h) => { c.fillStyle = '#0b1f4d'; c.fillRect(0, 0, w, h); const n = 6, m = 4; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = i * w / n + 4, y = j * h / m + 4, cw = w / n - 8, ch = h / m - 8; const g = c.createLinearGradient(x, y, x + cw, y + ch); g.addColorStop(0, '#1e3a8a'); g.addColorStop(0.5, '#172554'); g.addColorStop(1, '#1d4ed8'); c.fillStyle = g; c.fillRect(x, y, cw, ch); c.strokeStyle = 'rgba(203,213,225,.55)'; c.lineWidth = 1; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x, y + k * ch / 4); c.lineTo(x + cw, y + k * ch / 4); c.stroke(); } c.lineWidth = 2; for (const f of [0.33, 0.66]) { c.beginPath(); c.moveTo(x + f * cw, y); c.lineTo(x + f * cw, y + ch); c.stroke(); } } });
import { inquiry, classify, order } from '../core/activities.js';
import { h, icon } from '../core/ui.js';
import { seg, slider, readout, canvas2d } from '../core/sim.js';

// ------------------------------------------------------------------ hero: wind turbine + solar panel
export function hero() {
  const g = new THREE.Group();
  const white = mat('#f8fafc', { roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2 });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 2.6, 32), white); tower.position.set(0.55, 0.0, 0);
  const hub = new THREE.Group(); hub.position.set(0.55, 1.35, 0.12);
  const nacelle = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.26, 6, 16), white); nacelle.rotation.x = Math.PI / 2; nacelle.position.set(0.55, 1.35, -0.05);
  const bladeShape = new THREE.Shape(); bladeShape.moveTo(-0.03, 0); bladeShape.quadraticCurveTo(-0.07, 0.25, -0.035, 1.1); bladeShape.lineTo(0.0, 1.12); bladeShape.quadraticCurveTo(0.05, 0.4, 0.03, 0); bladeShape.closePath();
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 16 });
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(bladeGeo, white); b.rotation.y = 0.25; b.position.y = 0.04; const arm = new THREE.Group(); arm.rotation.z = (i / 3) * Math.PI * 2; arm.add(b); hub.add(arm); }
  { const cone = new THREE.Mesh(new THREE.SphereGeometry(0.08, 24, 16), white); cone.scale.z = 1.5; hub.add(cone); }
  const panel = new THREE.Group(); panel.position.set(-0.7, -0.6, 0.2);
  const frameM = texMat(brushedTex('#cbd5e1'), { roughness: 0.3, bumpScale: 0.3, extra: { metalness: 0.85 } });
  const pm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.8), [frameM, frameM, mat('#ffffff', { map: cellsTex(), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03, metalness: 0.3 }), frameM, frameM, frameM]); pm.rotation.x = 0.7; pm.position.y = 0.45;
  
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 16), frameM); leg.position.y = 0.2;
  panel.add(pm, leg); panel.scale.setScalar(1.25);
  const sun = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), mat('#fde047', { emissive: '#facc15', emissiveIntensity: 1.5 })); sun.position.set(-1.2, 1.3, -0.5);
  g.add(tower, nacelle, hub, panel, sun);
  g.userData.animate = t => { hub.rotation.z = -t * 2.2; sun.scale.setScalar(1 + 0.06 * Math.sin(t * 2)); g.rotation.y = Math.sin(t * 0.4) * 0.35; };
  return g;
}

// ------------------------------------------------------------------ 2D helpers
function txt(g, s, x, y, color = '#0f172a', size = 13, align = 'center') { g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = align; g.direction = 'rtl'; g.fillText(s, x, y); }
function skyGrad(g, W, H, a, b) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
function lamp(g, x, y, k) {
  if (k > 0.02) { const gl = g.createRadialGradient(x, y, 2, x, y, 20 + k * 40); gl.addColorStop(0, `rgba(253,224,71,${0.7 * k})`); gl.addColorStop(1, 'rgba(253,224,71,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 20 + k * 40, 0, 7); g.fill(); }
  g.fillStyle = k > 0.02 ? `rgb(${250},${Math.round(204 + 30 * k)},${Math.round(21 + 100 * (1 - k))})` : '#e5e7eb'; g.strokeStyle = '#475569'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#64748b'; g.fillRect(x - 7, y + 12, 14, 10);
}
function meter(g, x, y, w, v, label, color = '#16a34a') { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x, y, w, 14); g.fillStyle = color; g.fillRect(x, y, w * Math.max(0, Math.min(1, v)), 14); g.strokeStyle = '#334155'; g.lineWidth = 1.5; g.strokeRect(x, y, w, 14); txt(g, label, x + w / 2, y - 6, '#1f2937', 12); }

const MIX = [['النفط', 37, '#1f2937'], ['الغاز الطبيعي', 25, '#0ea5e9'], ['الفحم', 21, '#78716c'], ['الطاقة النووية', 9, '#a855f7'], ['الطاقة المتجددة', 8, '#16a34a']];
function pieChart() {
  const c = document.createElement('canvas'); c.width = 520; c.height = 260; c.style.maxWidth = '100%'; c.setAttribute('role', 'img');
  c.setAttribute('aria-label', 'استهلاك الطاقة عالمياً حسب المذكرة: النفط 37%، الغاز الطبيعي 25%، الفحم 21%، الطاقة النووية 9%، الطاقة المتجددة 8%');
  const g = c.getContext('2d'); let a = -Math.PI / 2; const cx = 130, cy = 130, r = 110;
  MIX.forEach(([n, v, col], i) => { const b = a + (v / 100) * Math.PI * 2; g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r, a, b); g.closePath(); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); a = b;
    g.fillStyle = col; g.fillRect(300, 30 + i * 42, 22, 22); txt(g, `${n} ${v}%`, 500, 47 + i * 42, '#0f172a', 17, 'right'); });
  return c;
}

const SOURCES = {
  oil: { n: 'النفط', renew: false, pollute: true, note: 'غير متجدد، ويسبب التلوث وزيادة درجة حرارة جو الأرض.' },
  gas: { n: 'الغاز الطبيعي', renew: false, pollute: true, note: 'غير متجدد (وقود أحفوري)، ويسبب التلوث.' },
  coal: { n: 'الفحم الحجري', renew: false, pollute: true, note: 'غير متجدد (وقود أحفوري)، ويسبب التلوث.' },
  nuclear: { n: 'الطاقة النووية', renew: false, pollute: false, note: 'لا تلوث الهواء، لكنها غير متجددة ومخلفاتها نشطة إشعاعياً وخطرة على المخلوقات.' },
  hydro: { n: 'الطاقة الكهرومائية', renew: true, pollute: false, note: 'متجددة ولا تسبب تلوثاً، لكنها تضر المخلوقات المائية وخاصة الأسماك.' },
  solar: { n: 'الطاقة الشمسية', renew: true, pollute: false, note: 'متجددة ولا يمكن استهلاكها تماماً، وتقنيات استخدامها ما تزال في مجال البحث والتطوير.' },
  wind: { n: 'طاقة الرياح', renew: true, pollute: false, note: 'متجددة ولا تلوث الهواء، لكن طواحينها تصدر أصواتاً مزعجة وتحتاج مساحات كبيرة وقد تقتل الطيور.' },
  geo: { n: 'الطاقة الجوفية الحرارية', renew: true, pollute: false, note: 'متجددة، لا تلوث الهواء، ولا تترك مخلفات ضارة.' },
  tide: { n: 'المد والجزر', renew: true, pollute: false, note: 'الاستفادة منها محدودة لقلة الأماكن التي يكون فرق الارتفاع فيها كافياً لإدارة التوربينات.' },
};

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'map', title: 'خريطة مصادر الطاقة', icon: 'globe', activity: 'so-map',
    intro: 'صنّف مصادر الطاقة إلى غير متجددة ومتجددة وبديلة، ثم اقرأ الرسم البياني لاستهلاك الطاقة عالمياً كما ورد في المذكرة.',
    mount(el, ctx) {
      classify(el, {
        title: 'صنّف المصدر',
        cats: [{ id: 'n', name: 'غير متجددة', color: '#475569' }, { id: 'r', name: 'متجددة', color: '#0ea5e9' }, { id: 'a', name: 'بديلة', color: '#16a34a' }],
        items: [
          { id: 1, text: 'النفط', cat: 'n' }, { id: 2, text: 'الغاز الطبيعي', cat: 'n' }, { id: 3, text: 'الفحم الحجري', cat: 'n' }, { id: 4, text: 'الطاقة النووية', cat: 'n' },
          { id: 5, text: 'تُستنفد أسرع كثيراً مما يتم التعويض عنها', cat: 'n' },
          { id: 6, text: 'الطاقة الكهرومائية', cat: 'r' }, { id: 7, text: 'تتجدد باستمرار ولا تنضب', cat: 'r' },
          { id: 8, text: 'الطاقة الشمسية', cat: 'a' }, { id: 9, text: 'الطاقة الجوفية الحرارية', cat: 'a' }, { id: 10, text: 'طاقة الرياح', cat: 'a' },
          { id: 11, text: 'أكثر أماناً وأقل إضراراً بالبيئة، وتقنياتها ما تزال في البحث والتطوير', cat: 'a' },
        ],
        onDone: s => ctx.complete('so-map', s),
      });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem' } }, h('h3', {}, icon('chart', 20), 'استهلاك الطاقة عالمياً (من الرسم البياني في المذكرة)'), pieChart(),
        h('p', { class: 'muted' }, 'لاحظ: الوقود الأحفوري (النفط والغاز والفحم) يشكل معظم الاستهلاك، بينما الطاقة المتجددة 8% فقط.')));
    },
  },
  {
    id: 'fossil', title: 'نشأة الوقود الأحفوري', icon: 'layers', activity: 'so-fossil',
    intro: 'النفط والغاز الطبيعي والفحم الحجري احتاجت إلى ملايين السنين لتتكون. رتّب مراحل نشأة النفط والغاز الطبيعي.',
    mount(el, ctx) {
      el.append(h('div', { class: 'panel glass', style: { marginBottom: '1rem' } },
        h('table', { class: 'tbl-mini' }, h('thead', {}, h('tr', {}, ['', 'النفط والغاز الطبيعي', 'الفحم الحجري'].map(x => h('th', {}, x)))),
          h('tbody', {}, [['نشأ من', 'تحلل المخلوقات المجهرية', 'تحلل بقايا النباتات'], ['بفعل', 'الضغط والحرارة الشديدة في باطن الأرض', 'الضغط والحرارة الشديدة في باطن الأرض'], ['المدة', 'منذ ملايين السنين', 'منذ ملايين السنين']].map(r => h('tr', {}, r.map((c, i) => h(i ? 'td' : 'th', {}, c))))))));
      order(el, {
        title: 'رتّب: كيف نشأ النفط والغاز الطبيعي؟',
        steps: ['تموت المخلوقات المجهرية وتبقى بقاياها', 'تُدفن البقايا في باطن الأرض', 'تتحلل البقايا بفعل الضغط والحرارة الشديدة', 'بعد ملايين السنين يتكون النفط والغاز الطبيعي', 'نستخرجه ونستنفده أسرع كثيراً مما يتم التعويض عنه'],
        onDone: s => ctx.complete('so-fossil', s),
      });
    },
  },
  {
    id: 'solar', title: 'الطاقة الشمسية', icon: 'sun', activity: 'so-solar',
    intro: 'يتم جمع طاقة الشمس بطريقتين: الخلايا الكهروضوئية والسخانات الشمسية. وجّه اللوح وغيّر حالة السماء وراقب النتيجة.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'كيف نجمع طاقة الشمس؟',
        mission: 'تعد الشمس أصل كل الطاقات التي على الأرض تقريباً. صمّم أفضل طريقة لجمع طاقتها فوق سطح منزل.',
        predict: { q: 'متى تنتج الخلية الكهروضوئية كهرباء أكثر؟', o: ['عندما تواجه أشعة الشمس مباشرة', 'عندما تكون مائلة بعيداً عن الشمس', 'لا فرق'], a: 0 },
        instructions: 'مع «الخلية الكهروضوئية»: وجّه اللوح نحو الشمس ثم أبعده عنها، وجرّب السماء الغائمة. ثم جرّب «السخان الشمسي».',
        explain: { q: 'ما الفرق بين الخلية الكهروضوئية والسخان الشمسي؟', o: ['الخلية تحول الطاقة الإشعاعية مباشرة إلى كهربائية، والسخان يستخدمها لتسخين الماء', 'كلاهما ينتج كهرباء فقط', 'السخان ينتج كهرباء والخلية تسخن الماء', 'لا فرق بينهما'], a: 0, ex: 'الخلايا الكهروضوئية أدوات تحول طاقة الشمس الإشعاعية مباشرة إلى طاقة كهربائية، والسخانات الشمسية تجمعها لتسخين الماء.' },
        conclude: { q: 'تعد الطاقة الشمسية مصدراً:', o: ['متجدداً لا يمكن للإنسان استهلاكه تماماً', 'غير متجدد', 'ينفد بعد سنوات', 'يلوث الهواء'], a: 0, ex: 'الشمس مصدر متجدد لا يمكن للإنسان استهلاكه تماماً.' },
        mountSim(simEl, api) {
          let dev = 'pv', ang = 45, sky = 'sun', t = 0, waterT = 0; const seen = { face: false, away: false, cloud: false, heat: false };
          const rO = readout('الناتج'), rS = readout('ما يصل إلى اللوح');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rO, rS));
          const sD = seg([['pv', 'خلية كهروضوئية'], ['heat', 'سخان شمسي']], dev, v => { dev = v; });
          const sA = slider({ label: 'ميل اللوح عن اتجاه الشمس', min: 0, max: 90, step: 5, value: ang, unit: '°', onInput: v => { ang = v; } });
          const sK = seg([['sun', 'مشمس'], ['cloud', 'غائم']], sky, v => { sky = v; });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl' }, h('label', {}, 'الجهاز'), sD), sA, h('div', { class: 'ctl' }, h('label', {}, 'السماء'), sK)),
            h('p', { class: 'muted', style: { fontSize: '.85rem', margin: '.4rem 0 0' } }, 'نموذج توضيحي للمقارنة النسبية فقط.'));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; const k = Math.max(0, Math.cos(ang * Math.PI / 180)) * (sky === 'sun' ? 1 : 0.3);
            if (dev === 'pv') { if (ang <= 10 && sky === 'sun') seen.face = true; if (ang >= 60) seen.away = true; if (sky === 'cloud') seen.cloud = true; }
            else { waterT = Math.min(1, waterT + dt * 0.15 * k); if (waterT > 0.6) seen.heat = true; }
            if (!api.locked && seen.face && seen.away && seen.cloud && seen.heat) { seen.heat = 'done'; api.observed('أنتجت الخلية الكهروضوئية أكبر كهرباء عندما واجهت أشعة الشمس مباشرة في يوم مشمس، وقلّت الكهرباء عندما مال اللوح بعيداً عن الشمس أو غطت الغيوم السماء. أما السخان الشمسي فلم ينتج كهرباء، بل سخّن الماء.'); }
            skyGrad(g, W, H, sky === 'sun' ? '#7dd3fc' : '#94a3b8', sky === 'sun' ? '#e0f2fe' : '#cbd5e1');
            const sx = W * 0.15, sy = H * 0.42;
            g.fillStyle = '#fde047'; g.beginPath(); g.arc(sx, sy, 24, 0, 7); g.fill();
            if (sky === 'cloud') for (const [cx, cy] of [[sx + 20, sy + 10], [W * 0.45, H * 0.4]]) { g.fillStyle = '#f1f5f9'; for (const d of [-22, 0, 22]) { g.beginPath(); g.arc(cx + d, cy, 20, 0, 7); g.fill(); } }
            g.fillStyle = '#a3a3a3'; g.fillRect(0, H * 0.9, W, H * 0.1);
            const hx = W * 0.55, hy = H * 0.9; g.fillStyle = '#fde68a'; g.fillRect(hx - 70, hy - 70, 140, 70); g.fillStyle = '#b91c1c'; g.beginPath(); g.moveTo(hx - 80, hy - 70); g.lineTo(hx, hy - 110); g.lineTo(hx + 80, hy - 70); g.fill();
            // panel on roof (angle relative to sun direction)
            const px = hx - 10, py = hy - 100, base = Math.atan2(py - sy, px - sx) + Math.PI / 2; const a = base + (ang * Math.PI / 180);
            g.save(); g.translate(px, py); g.rotate(a); g.fillStyle = dev === 'pv' ? '#1e3a8a' : '#111827'; g.fillRect(-36, -4, 72, 8); g.strokeStyle = '#93c5fd'; for (let i = -24; i <= 24; i += 12) { g.beginPath(); g.moveTo(i, -4); g.lineTo(i, 4); g.stroke(); } g.restore();
            for (let i = 0; i < 6; i++) { const f = ((t * 0.6 + i / 6) % 1); g.strokeStyle = `rgba(250,204,21,${0.3 + 0.6 * k})`; g.lineWidth = 2; g.beginPath(); g.moveTo(sx + (px - sx) * f - 6, sy + (py - sy) * f); g.lineTo(sx + (px - sx) * Math.min(1, f + 0.08) - 6, sy + (py - sy) * Math.min(1, f + 0.08)); g.stroke(); }
            if (dev === 'pv') { lamp(g, hx + 40, hy - 35, k); meter(g, W * 0.75, H * 0.62, W * 0.2, k, 'الكهرباء'); rO.set(k > 0.7 ? 'كهرباء كثيرة' : k > 0.25 ? 'كهرباء متوسطة' : 'كهرباء قليلة'); }
            else { g.fillStyle = '#e2e8f0'; g.fillRect(hx + 25, hy - 60, 34, 46); g.fillStyle = `rgb(${Math.round(59 + 180 * waterT)},${Math.round(130 - 60 * waterT)},${Math.round(246 - 180 * waterT)})`; g.fillRect(hx + 28, hy - 45, 28, 28); meter(g, W * 0.75, H * 0.62, W * 0.2, waterT, 'سخونة الماء', '#ef4444'); rO.set(waterT > 0.6 ? 'ماء ساخن (لا كهرباء)' : 'الماء يسخن...'); }
            rS.set(k > 0.7 ? 'أشعة كثيرة' : k > 0.25 ? 'أشعة متوسطة' : 'أشعة قليلة');
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('so-solar', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'wind', title: 'طاقة الرياح', icon: 'wind', activity: 'so-wind',
    intro: 'تقوم طواحين الهواء بتحويل الطاقة الحركية للرياح إلى طاقة كهربائية. غيّر سرعة الرياح وراقب المصباح.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'من الرياح إلى الكهرباء',
        mission: 'تخطط المدينة لبناء مزرعة رياح. اختبر كيف تؤثر سرعة الرياح في الكهرباء الناتجة، وتعرّف عيوب طواحين الهواء.',
        predict: { q: 'كلما زادت سرعة الرياح، فإن الكهرباء الناتجة من الطاحونة:', o: ['تزداد', 'تقل', 'لا تتغير'], a: 0 },
        instructions: 'أوقف الرياح تماماً، ثم ارفع سرعتها إلى قيمة عالية، وراقب سرعة دوران الشفرات والمصباح.',
        explain: { q: 'تحول طواحين الهواء:', o: ['الطاقة الحركية للرياح إلى طاقة كهربائية', 'الطاقة الكهربائية إلى رياح', 'الطاقة الكيميائية إلى حرارية', 'الطاقة النووية إلى كهربائية'], a: 0, ex: 'تقوم طواحين الهواء بتحويل الطاقة الحركية للرياح إلى طاقة كهربائية.' },
        conclude: { q: 'من عيوب طواحين الهواء:', o: ['تصدر أصواتاً مزعجة وتحتاج مساحات كبيرة وقد تسبب قتل الطيور', 'تلوث الهواء', 'غير متجددة', 'مخلفاتها مشعة'], a: 0, ex: 'طاقة الرياح متجددة ولا تلوث الهواء، لكن من عيوب طواحينها: أصوات مزعجة، مساحات كبيرة، وقد تسبب قتل الطيور.' },
        mountSim(simEl, api) {
          let wind = 40, rot = 0, t = 0, zero = false, high = false;
          const rW = readout('سرعة الرياح'), rE = readout('الكهرباء الناتجة');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rW, rE));
          const sW = slider({ label: 'سرعة الرياح', min: 0, max: 100, step: 5, value: wind, unit: '%', onInput: v => { wind = v; if (v === 0) zero = true; if (v >= 80) high = true; if (!api.locked && zero && high) api.observed('عندما توقفت الرياح توقفت الشفرات وانطفأ المصباح، وكلما زادت سرعة الرياح دارت الشفرات أسرع وأضاء المصباح أكثر؛ أي أن الكهرباء الناتجة تزداد بزيادة سرعة الرياح.'); } });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, sW), h('p', { class: 'muted', style: { fontSize: '.85rem', margin: '.4rem 0 0' } }, 'نموذج توضيحي للمقارنة النسبية فقط.'));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; const k = wind / 100; rot += dt * k * 9;
            skyGrad(g, W, H, '#bae6fd', '#f0f9ff'); g.fillStyle = '#84cc16'; g.fillRect(0, H * 0.88, W, H * 0.12);
            for (let i = 0; i < Math.round(3 + k * 10); i++) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; const x = (i * 97 + t * (40 + k * 400)) % W, y = H * 0.4 + (i * 29) % (H * 0.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y); g.stroke(); }
            const tx = W * 0.4, ty = H * 0.45; g.fillStyle = '#f8fafc'; g.strokeStyle = '#94a3b8'; g.lineWidth = 2;
            g.beginPath(); g.moveTo(tx - 6, ty); g.lineTo(tx - 12, H * 0.88); g.lineTo(tx + 12, H * 0.88); g.lineTo(tx + 6, ty); g.fill(); g.stroke();
            for (let i = 0; i < 3; i++) { const a = rot + (i / 3) * Math.PI * 2; g.save(); g.translate(tx, ty); g.rotate(a); g.beginPath(); g.ellipse(0, -48, 8, 48, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
            g.fillStyle = '#cbd5e1'; g.beginPath(); g.arc(tx, ty, 7, 0, 7); g.fill();
            g.strokeStyle = '#111827'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx + 12, H * 0.86); g.lineTo(W * 0.78, H * 0.86); g.lineTo(W * 0.78, H * 0.66); g.stroke();
            lamp(g, W * 0.78, H * 0.6, k); meter(g, W * 0.66, H * 0.38, W * 0.26, k, 'الكهرباء');
            rW.set(k === 0 ? 'ساكنة' : k < 0.4 ? 'ضعيفة' : k < 0.75 ? 'متوسطة' : 'قوية'); rE.set(k === 0 ? 'لا توجد' : k < 0.4 ? 'قليلة' : k < 0.75 ? 'متوسطة' : 'كثيرة');
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('so-wind', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'geo', title: 'حرارة باطن الأرض', icon: 'flame', activity: 'so-geo',
    intro: 'الطاقة الجوفية الحرارية هي الحرارة الموجودة في باطن الأرض، وتستخدم في الاستشفاء وتوليد الكهرباء.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'كيف نستفيد من حرارة باطن الأرض؟',
        mission: 'تحت المدينة صخور ساخنة جداً. استخدم حرارتها في توليد الكهرباء وفي الاستشفاء.',
        predict: { q: 'ماذا يحدث للماء عندما يُضخ إلى الصخور الساخنة في باطن الأرض؟', o: ['يسخن ويتحول إلى بخار', 'يتجمد', 'لا يتغير'], a: 0 },
        instructions: 'اختر «توليد الكهرباء» واضغط «ضخ الماء» وراقب البخار والتوربين. ثم اختر «الاستشفاء».',
        explain: { q: 'من مزايا الطاقة الجوفية الحرارية:', o: ['مصدر متجدد لا يلوث الهواء ولا يترك مخلفات ضارة', 'غير متجددة', 'تلوث الهواء بالدخان', 'مخلفاتها مشعة'], a: 0, ex: 'تمتاز الطاقة الجوفية الحرارية بأنها مصدر متجدد، لا تلوث الهواء الجوي، ولا تترك مخلفات ضارة.' },
        conclude: { q: 'تُستخدم الطاقة الجوفية الحرارية في:', o: ['الاستشفاء وتوليد الكهرباء', 'صناعة الفحم فقط', 'تحريك الرياح', 'تكوين النفط'], a: 0, ex: 'الطاقة الجوفية الحرارية هي الحرارة الموجودة في باطن الأرض، وتستخدم في الاستشفاء وتوليد الكهرباء.' },
        mountSim(simEl, api) {
          let use = 'elec', pump = false, t = 0, steam = 0, sawE = false, sawS = false;
          const rS = readout('البخار'), rE = readout('الناتج');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rS, rE));
          const sU = seg([['elec', 'توليد الكهرباء'], ['spa', 'الاستشفاء']], use, v => { use = v; });
          const bP = h('button', { class: 'btn primary', onclick: () => { pump = !pump; bP.lastChild.textContent = pump ? 'أوقف الضخ' : 'ضخ الماء'; } }, icon('play', 18), h('span', {}, 'ضخ الماء'));
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl' }, h('label', {}, 'الاستخدام'), sU), bP));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; steam = Math.max(0, Math.min(1, steam + (pump ? dt * 0.4 : -dt * 0.5)));
            if (use === 'elec' && steam > 0.8) sawE = true; if (use === 'spa') sawS = true;
            if (!api.locked && sawE && sawS) { sawS = 'done'; api.observed('عندما ضُخ الماء إلى الصخور الساخنة في باطن الأرض سخن وتحول إلى بخار، فأدار البخار التوربين وأنتج المولد كهرباء أضاءت المنزل. وفي الاستشفاء يخرج الماء الدافئ من باطن الأرض إلى ينابيع يستخدمها الناس.'); }
            const gy = H * 0.5;
            skyGrad(g, W, gy, '#bae6fd', '#e0f2fe'); g.fillRect(0, 0, 0, 0);
            const ug = g.createLinearGradient(0, gy, 0, H); ug.addColorStop(0, '#a16207'); ug.addColorStop(0.6, '#c2410c'); ug.addColorStop(1, '#ef4444'); g.fillStyle = ug; g.fillRect(0, gy, W, H - gy);
            txt(g, 'صخور ساخنة في باطن الأرض', W * 0.5, H - 10, '#fff7ed', 13);
            if (use === 'elec') {
              const x1 = W * 0.3, x2 = W * 0.5;
              g.strokeStyle = '#64748b'; g.lineWidth = 8; g.beginPath(); g.moveTo(x1, gy - 10); g.lineTo(x1, H * 0.88); g.lineTo(x2, H * 0.88); g.lineTo(x2, gy - 30); g.stroke();
              if (pump) for (let i = 0; i < 6; i++) { const f = (t * 0.5 + i / 6) % 1; g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(x1, gy + f * (H * 0.88 - gy), 4, 0, 7); g.fill(); }
              for (let i = 0; i < 6 * steam; i++) { const f = (t * 0.7 + i / 6) % 1; g.fillStyle = 'rgba(248,250,252,.9)'; g.beginPath(); g.arc(x2 + Math.sin(i + t * 3) * 3, H * 0.88 - f * (H * 0.88 - gy + 30), 6, 0, 7); g.fill(); }
              const tx = x2 + 40, ty = gy - 40; g.fillStyle = '#cbd5e1'; g.fillRect(x2 - 10, ty - 6, 60, 12);
              g.save(); g.translate(tx, ty); g.rotate(t * 8 * steam); g.fillStyle = '#f59e0b'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.fillRect(-3, 0, 6, 18); } g.restore();
              g.fillStyle = '#475569'; g.fillRect(tx + 24, ty - 16, 34, 32); txt(g, 'مولد', tx + 41, ty - 22, '#1f2937', 11);
              g.strokeStyle = '#111827'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx + 58, ty); g.lineTo(W * 0.85, ty); g.lineTo(W * 0.85, ty + 10); g.stroke();
              lamp(g, W * 0.85, ty + 26, steam);
              rS.set(steam > 0.8 ? 'بخار كثير' : steam > 0.1 ? 'يتكوّن...' : 'لا يوجد'); rE.set(steam > 0.8 ? 'كهرباء' : '—');
            } else {
              const px = W * 0.55; g.fillStyle = '#7dd3fc'; g.beginPath(); g.ellipse(px, gy, 90, 18, 0, 0, 7); g.fill();
              g.strokeStyle = 'rgba(248,113,113,.8)'; g.lineWidth = 6; g.beginPath(); g.moveTo(px, H * 0.9); g.quadraticCurveTo(px - 30, H * 0.7, px, gy + 8); g.stroke();
              for (let i = 0; i < 5; i++) { const f = (t * 0.5 + i / 5) % 1; g.strokeStyle = `rgba(255,255,255,${0.8 - f * 0.8})`; g.lineWidth = 3; g.beginPath(); g.moveTo(px - 40 + i * 20, gy - 10 - f * 40); g.quadraticCurveTo(px - 46 + i * 20, gy - 20 - f * 40, px - 40 + i * 20, gy - 30 - f * 40); g.stroke(); }
              g.fillStyle = '#fcd34d'; for (const d of [-40, 30]) { g.beginPath(); g.arc(px + d, gy - 8, 9, 0, 7); g.fill(); }
              txt(g, 'ينبوع ماء دافئ للاستشفاء', px, gy - 64, '#0c4a6e', 13);
              rS.set('ماء دافئ'); rE.set('الاستشفاء');
            }
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('so-geo', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'saving', title: 'منزل الترشيد', icon: 'house', activity: 'so-saving',
    intro: 'في هذا المنزل هدر للطاقة. أطفئ ما لا حاجة إليه وأغلق ما يجب إغلاقه، دون أن تطفئ ما يستخدمه أحد.',
    mount(el, ctx) {
      const ITEMS = [
        { id: 'l1', n: 'مصباح غرفة فارغة', on: true, waste: true, act: 'أطفئ' },
        { id: 'tv', n: 'تلفاز يعمل ولا أحد يشاهده', on: true, waste: true, act: 'أطفئ' },
        { id: 'win', n: 'نافذة مفتوحة والمكيف يعمل', on: true, waste: true, act: 'أغلق النافذة' },
        { id: 'door', n: 'باب الشرفة مفتوح في يوم حار', on: true, waste: true, act: 'أغلق الباب' },
        { id: 'ins', n: 'سقف بلا عزل حراري', on: true, waste: true, act: 'أضف عزلاً حرارياً' },
        { id: 'l2', n: 'مصباح مكتب يذاكر عليه أخوك', on: true, waste: false, act: 'أطفئ' },
        { id: 'fr', n: 'الثلاجة', on: true, waste: false, act: 'أطفئ' },
      ];
      const state = Object.fromEntries(ITEMS.map(i => [i.id, true])); let wrong = 0, done = false;
      const bar = h('div', { class: 'meter', style: { height: '18px' } }, h('i', {})); const lbl = h('b', {});
      const fb = h('p', { class: 'muted', 'aria-live': 'polite' });
      const grid = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(210px,1fr))', gap: '.6rem', marginTop: '.8rem' } });
      function upd() {
        const waste = ITEMS.filter(i => i.waste && state[i.id]).length; const v = waste / 5;
        bar.firstChild.style.width = Math.round(15 + v * 85) + '%'; bar.firstChild.style.background = v > 0.5 ? '#ef4444' : v > 0 ? '#f59e0b' : '#16a34a';
        lbl.textContent = v === 0 ? 'استهلاك مرشّد' : v > 0.5 ? 'هدر كبير' : 'هدر متوسط';
        if (!waste && !done) { done = true; fb.innerHTML = ''; fb.append(h('b', { style: { color: '#16a34a' } }, '✔ أحسنت! '), 'أطفأت الأضواء والأجهزة عند عدم الحاجة، وأغلقت الأبواب والنوافذ، واستخدمت العزل الحراري.'); ctx.complete('so-saving', Math.max(0.4, 1 - wrong * 0.3)); }
      }
      ITEMS.forEach(it => {
        const st = h('span', { class: 'muted' }, ''); const b = h('button', { class: 'btn sm' }, it.act);
        const card = h('div', { class: 'panel glass', style: { padding: '.8rem' } }, h('b', {}, it.n), h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '.5rem', gap: '.5rem' } }, st, b));
        const sync = () => { st.textContent = state[it.id] ? (it.waste ? 'هدر للطاقة' : 'قيد الاستخدام') : 'تم ✔'; b.disabled = !state[it.id]; };
        b.onclick = () => {
          if (!it.waste) { wrong++; fb.innerHTML = ''; fb.append(h('b', { style: { color: '#dc2626' } }, 'انتبه: '), `«${it.n}» قيد الاستخدام الآن؛ الترشيد يعني إطفاء ما لا نحتاج إليه فقط.`); return; }
          state[it.id] = false; sync(); upd();
        };
        sync(); grid.append(card);
      });
      el.append(h('div', { class: 'panel glass' }, h('div', { style: { display: 'flex', justifyContent: 'space-between' } }, h('span', {}, 'استهلاك الطاقة في المنزل'), lbl), bar, grid, fb));
      upd();
    },
  },
  {
    id: 'city', title: 'صمّم مدينة المستقبل', icon: 'bolt', activity: 'so-city',
    intro: 'اختر مصادر الطاقة لست محطات في المدينة. لكل مصدر مزايا وعيوب كما في المذكرة: حاول أن تقلل التلوث وتزيد المصادر المتجددة.',
    mount(el, ctx) {
      const slots = Array(6).fill(null); let sel = 0, best = -1;
      const slotRow = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))', gap: '.5rem' } });
      const pal = h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '.4rem', marginTop: '.8rem' } });
      const notes = h('ul', { style: { margin: '.5rem 0 0', paddingInlineStart: '1.2rem' } });
      const mP = h('div', { class: 'meter' }, h('i', {})), mR = h('div', { class: 'meter' }, h('i', {}));
      const lP = h('b', {}), lR = h('b', {}); const fb = h('p', { 'aria-live': 'polite' });
      function render() {
        slotRow.innerHTML = '';
        slots.forEach((s, i) => slotRow.append(h('button', { class: 'chip' + (i === sel ? ' on' : ''), style: { minHeight: '56px', whiteSpace: 'normal' }, onclick: () => { sel = i; render(); } }, `محطة ${i + 1}: `, s ? SOURCES[s].n : '— فارغة —')));
        const chosen = slots.filter(Boolean); const pol = chosen.filter(k => SOURCES[k].pollute).length, ren = chosen.filter(k => SOURCES[k].renew).length;
        mP.firstChild.style.width = Math.round((pol / 6) * 100) + '%'; mP.firstChild.style.background = '#ef4444'; lP.textContent = `${pol} من 6`;
        mR.firstChild.style.width = Math.round((ren / 6) * 100) + '%'; mR.firstChild.style.background = '#16a34a'; lR.textContent = `${ren} من 6`;
        notes.innerHTML = ''; [...new Set(chosen)].forEach(k => notes.append(h('li', {}, h('b', {}, SOURCES[k].n + ': '), SOURCES[k].note)));
        if (chosen.length === 6) {
          fb.innerHTML = '';
          if (pol === 0) { fb.append(h('b', { style: { color: '#16a34a' } }, '✔ مدينتك لا تلوث الهواء! '), 'راجع عيوب كل مصدر في القائمة؛ فلكل مصدر مزايا وعيوب.'); }
          else fb.append(h('b', { style: { color: '#b45309' } }, 'مدينتك تعمل، لكن فيها مصادر تلوث الهواء. '), 'جرّب استبدالها بمصادر متجددة أو بديلة.');
          const sc = Math.max(0.3, (6 - pol) / 6); if (sc > best) { best = sc; ctx.complete('so-city', sc); }
        } else { fb.textContent = `اختر مصادر لـ ${6 - chosen.length} محطات أخرى.`; }
      }
      Object.entries(SOURCES).forEach(([k, s]) => pal.append(h('button', { class: 'btn sm ' + (s.renew ? '' : 'ghost'), onclick: () => { slots[sel] = k; sel = Math.min(5, slots.findIndex(x => !x) >= 0 ? slots.findIndex(x => !x) : sel); render(); } }, s.n)));
      el.append(h('div', { class: 'panel glass' },
        h('p', { class: 'muted', style: { marginTop: 0 } }, 'اختر محطة ثم اضغط على مصدر الطاقة.'), slotRow, pal,
        h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' } },
          h('div', {}, h('div', { style: { display: 'flex', justifyContent: 'space-between' } }, h('span', {}, 'مصادر تلوث الهواء'), lP), mP),
          h('div', {}, h('div', { style: { display: 'flex', justifyContent: 'space-between' } }, h('span', {}, 'مصادر متجددة أو بديلة'), lR), mR)),
        fb, h('h4', { style: { margin: '.8rem 0 0' } }, 'مزايا وعيوب المصادر التي اخترتها (من المذكرة)'), notes));
      render();
    },
  },
];
