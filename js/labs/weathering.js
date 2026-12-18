// =====================================================================
// الدرس 9-2: التجوية والتعرية — مختبر المحقق الجيولوجي
// المرجع: المذكرة ص 34–39
// =====================================================================
import * as THREE from 'three';
import { mat } from '../core/stage.js';
import { texMat, rockTex } from './zoo/kit.js';
import { inquiry, classify, mcq } from '../core/activities.js';
import { h, icon } from '../core/ui.js';
import { seg, slider, readout, canvas2d } from '../core/sim.js';

// ------------------------------------------------------------------ hero
export function hero() {
  const g = new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1.1, 3); const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); const n = 1 + 0.12 * Math.sin(v.x * 4.1) * Math.cos(v.y * 3.3) + 0.08 * Math.sin(v.z * 6.2); v.multiplyScalar(n); pos.setXYZ(i, v.x, v.y * 0.8, v.z); }
  geo.computeVertexNormals();
  const rT = rockTex('#7d746c', { strata: 7, cracks: 9 }); const rock = new THREE.Mesh(geo, texMat(rT, { roughness: 0.95, bumpScale: 4 }));
  const crack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.5, 0.9), mat('#38bdf8', { emissive: '#0ea5e9', emissiveIntensity: 0.4 })); crack.position.set(0.1, 0.1, 0.35); crack.rotation.z = 0.25;
  const bits = new THREE.Group();
  for (let i = 0; i < 8; i++) { const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + (i % 3) * 0.05, 1), texMat(rockTex(i % 2 ? '#7d746c' : '#92400e', { cracks: 2 }), { roughness: 1, bumpScale: 2 })); b.position.set(-1.4 + i * 0.38, -0.95, 0.6 - (i % 3) * 0.3); bits.add(b); }
  g.add(rock, crack, bits);
  g.userData.animate = t => { rock.rotation.y = t * 0.3; crack.rotation.y = t * 0.3; crack.scale.x = 1 + 0.5 * Math.sin(t * 1.5); bits.children.forEach((b, i) => (b.position.x = -1.4 + ((i * 0.38 + t * 0.25) % 3))); };
  return g;
}

// ------------------------------------------------------------------ 2D helpers
function txt(g, s, x, y, color = '#0f172a', size = 13, align = 'center') { g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = align; g.direction = 'rtl'; g.fillText(s, x, y); }
function sky(g, W, H, top = '#e0f2fe', bot = '#bae6fd') { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
const clamp01 = x => Math.max(0, Math.min(1, x));
function rockShape(g, cx, cy, r) { g.beginPath(); for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI * 2, rr = r * (0.9 + 0.07 * Math.sin(i * 1.9) + 0.04 * Math.cos(i * 3.1)); const x = cx + Math.cos(a) * rr * 1.25, y = cy + Math.sin(a) * rr * 0.8; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }

const AGENTS = {
  freeze: { n: 'تجمد الماء', kind: 'mech' },
  roots: { n: 'جذور النباتات وحفر الحيوانات', kind: 'mech' },
  carbonic: { n: 'حمض الكربونيك', kind: 'chem' },
  tannic: { n: 'حمض التانيك (الأحماض النباتية)', kind: 'chem' },
  oxygen: { n: 'أثر الأكسجين', kind: 'chem' },
};

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'rock', title: 'مختبر الصخرة', icon: 'rock', activity: 'we-rock',
    intro: 'اختر عامل التجوية، ثم اضغط «سرّع الزمن» عدة مرات وراقب ما يحدث للصخرة. هل يتغير تركيبها الكيميائي أم لا؟',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'ما الذي يفتت الصخرة؟',
        mission: 'التجوية عملية سطحية ميكانيكية أو كيميائية تؤدي إلى تفتت الصخور إلى قطع صغيرة. اكتشف أسباب كل نوع.',
        predict: { q: 'عندما يتجمد الماء داخل شق في الصخرة، فإن الشق:', o: ['يتسع', 'يضيق', 'لا يتغير'], a: 0 },
        instructions: 'جرّب «تجمد الماء» و«الجذور» حتى النهاية، ثم جرّب عاملين كيميائيين على الأقل. راقب لوحة «نوع التجوية».',
        explain: { q: 'لماذا اتسع الشق عندما تجمد الماء فيه؟', o: ['لأن الماء يتمدد عند التجمد، فيصبح حجم بلوراته أكبر من حجمه سائلاً', 'لأن الماء يتقلص عند التجمد', 'لأن الجليد يذيب الصخر', 'لأن البرودة تغير لون الصخر'], a: 0, ex: 'يتسرب الماء في الشقوق ويتجمد فيتمدد ويوسع الشقوق، ومع تكرار العملية تتكسر الصخور.' },
        conclude: { q: 'ما الفرق بين التجوية الميكانيكية والتجوية الكيميائية؟', o: ['الكيميائية تغيّر التركيب الكيميائي للصخر، والميكانيكية تفتته دون تغيير تركيبه', 'الميكانيكية أسرع دائماً', 'الكيميائية تحدث بالرياح فقط', 'لا فرق بينهما'], a: 0, ex: 'التجوية الميكانيكية تفتت الصخور دون تغيير تركيبها الكيميائي، والكيميائية تفتتها مع تغيير تركيبها الكيميائي.' },
        mountSim(simEl, api) {
          let agent = 'freeze', t = 0; const prog = Object.fromEntries(Object.keys(AGENTS).map(k => [k, 0])); let ice = 0;
          const rK = readout('نوع التجوية'), rC = readout('هل تغيّر التركيب الكيميائي؟'), rS = readout('ما يحدث');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rK, rC, rS));
          const sA = seg(Object.entries(AGENTS).map(([k, v]) => [k, v.n]), agent, v => { agent = v; });
          const bGo = h('button', { class: 'btn primary', onclick: () => { prog[agent] = Math.min(1, prog[agent] + 0.2); if (agent === 'freeze') ice = 1; chk(); } }, icon('play', 18), 'سرّع الزمن');
          const bReset = h('button', { class: 'btn ghost', onclick: () => { prog[agent] = 0; } }, icon('reset', 18), 'صخرة جديدة');
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'عامل التجوية'), sA), h('div', { class: 'ctl', style: { flexDirection: 'row', gap: '.5rem' } }, bGo, bReset)));
          function chk() {
            const chem = ['carbonic', 'tannic', 'oxygen'].filter(k => prog[k] >= 1).length;
            if (!api.locked && prog.freeze >= 1 && prog.roots >= 1 && chem >= 2) api.observed('مع تكرار تجمد الماء في الشق اتسع الشق حتى انكسرت الصخرة، ونمو الجذور في الشقوق كسرها أيضاً، ولم يتغير لون القطع أو تركيبها (تجوية ميكانيكية). أما الأحماض والأكسجين فغيّرت مادة الصخرة نفسها: تحول الفلسبار إلى كاولين بحمض الكربونيك، وأذاب حمض التانيك بعض المعادن، وصدئ الحديد فاحمرّ الصخر وأصبح هشاً (تجوية كيميائية).');
          }
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; ice = Math.max(0, ice - dt * 0.6);
            const p = prog[agent], A = AGENTS[agent];
            sky(g, W, H, agent === 'freeze' ? '#e0e7ff' : '#fef9c3', agent === 'freeze' ? '#c7d2fe' : '#fde68a');
            g.fillStyle = '#a3a3a3'; g.fillRect(0, H * 0.82, W, H * 0.18);
            const cx = W / 2, cy = H * 0.64, r = Math.min(W, H) * 0.17;
            const base = agent === 'oxygen' ? `rgb(${Math.round(168 + 40 * p)},${Math.round(162 - 80 * p)},${Math.round(158 - 110 * p)})` : '#a8a29e';
            const split = p >= 1 && (A.kind === 'mech' || agent !== 'carbonic') ? 1 : 0;
            if (!split) { rockShape(g, cx, cy, r); g.fillStyle = base; g.fill(); g.strokeStyle = '#57534e'; g.lineWidth = 2; g.stroke(); }
            else {
              for (const [dx, dy, s] of [[-0.6, 0.15, 0.55], [0.55, 0.2, 0.5], [0, -0.25, 0.45], [-0.15, 0.55, 0.3], [0.3, 0.6, 0.25]]) { rockShape(g, cx + dx * r, cy + dy * r, r * s); g.fillStyle = base; g.fill(); g.strokeStyle = '#57534e'; g.stroke(); }
            }
            if (!split) {
              if (agent === 'freeze') {
                const w = 2 + p * 16; g.fillStyle = ice > 0.1 ? '#bfdbfe' : '#38bdf8'; g.beginPath(); g.moveTo(cx - w / 2, cy - r * 0.8); g.lineTo(cx + w / 2, cy - r * 0.8); g.lineTo(cx + 2, cy + r * 0.3); g.lineTo(cx - 2, cy + r * 0.3); g.fill();
                txt(g, ice > 0.1 ? 'تجمد ❄ ← يتمدد' : 'ماء في الشق', cx, cy - r - 14, '#1e3a8a', 13);
              }
              if (agent === 'roots') {
                g.strokeStyle = '#78350f'; g.lineWidth = 3 + p * 5; g.beginPath(); g.moveTo(cx - 6, cy - r * 1.4); g.quadraticCurveTo(cx + 4, cy - r * 0.4, cx - 4, cy - r * 0.8 + p * r * 1.4); g.stroke();
                g.fillStyle = '#16a34a'; g.beginPath(); g.ellipse(cx - 6, cy - r * 1.5, 22 + p * 10, 12, 0, 0, 7); g.fill();
                g.fillStyle = '#44403c'; g.beginPath(); g.ellipse(cx + r * 0.9, cy + r * 0.5, 8, 5, 0, 0, 7); g.fill(); txt(g, 'نفق حيوان', cx + r * 0.9, cy + r * 0.85, '#292524', 11);
              }
              if (agent === 'carbonic') {
                for (let i = 0; i < 16; i++) { g.strokeStyle = 'rgba(37,99,235,.6)'; g.lineWidth = 2; const x = (i * 53 + t * 80) % W; const y = ((i * 31 + t * 160) % (cy - r)); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 10); g.stroke(); }
                g.fillStyle = `rgba(255,255,255,${p})`; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(cx + Math.cos(i * 2.3) * r * 0.6, cy + Math.sin(i * 1.7) * r * 0.45, 8 + p * 8, 0, 7); g.fill(); }
                txt(g, p >= 1 ? 'تحول الفلسبار إلى كاولين' : 'ماء + ثاني أكسيد الكربون ← حمض الكربونيك', cx, H * 0.16, '#1e3a8a', 13);
              }
            }
            if (agent === 'tannic') { g.strokeStyle = '#65a30d'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx - r * 1.2, cy - r * 1.4); g.bezierCurveTo(cx - r * 0.6, cy - r * 0.9, cx - r * 0.2, cy - r * 1.0, cx, cy - r * 0.6); g.stroke(); for (let i = 0; i < 6 * p; i++) { g.fillStyle = 'rgba(132,204,22,.6)'; g.beginPath(); g.arc(cx - r * 0.1 + i * 6, cy - r * 0.55 + Math.sin(t * 3 + i) * 4, 5, 0, 7); g.fill(); } txt(g, 'الجذور تفرز التانين ← حمض التانيك يذيب بعض المعادن', cx, H * 0.16, '#365314', 12); }
            if (agent === 'oxygen') txt(g, 'الأكسجين + الحديد في الصخر ← صدأ (أكسدة)', cx, H * 0.16, '#7f1d1d', 13);
            if (agent === 'carbonic' && p >= 1) txt(g, 'أصبح الصخر هشاً وضعيفاً', cx, cy + r + 24, '#1f2937', 13);
            rK.set(A.kind === 'mech' ? 'ميكانيكية' : 'كيميائية');
            rC.set(p < 0.2 ? '...' : A.kind === 'mech' ? 'لا' : 'نعم');
            rS.set(p === 0 ? 'اضغط «سرّع الزمن»' : p < 1 ? `يحدث التغيّر (${Math.round(p * 100)}%)` : (split ? 'تكسرت الصخرة إلى قطع' : 'تغيّرت مادة الصخرة'));
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('we-rock', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'climate', title: 'المناخ وسرعة التجوية', icon: 'chart', activity: 'we-climate',
    intro: 'ثلاث عينات متماثلة من الصخر في ثلاث مناطق مختلفة المناخ. شغّل الزمن وقارن سرعة التجوية الكيميائية في الرسم البياني.',
    mount(el, ctx) {
      const REG = {
        trop: { n: 'استوائية (حار ورطب)', rate: 1, sky: ['#bbf7d0', '#4ade80'], ground: '#15803d' },
        desert: { n: 'صحراوية (حار وجاف)', rate: 0.22, sky: ['#fef3c7', '#fcd34d'], ground: '#d97706' },
        polar: { n: 'قطبية (باردة)', rate: 0.15, sky: ['#e0f2fe', '#bae6fd'], ground: '#f1f5f9' },
      };
      const inq = inquiry(el, {
        title: 'أين تكون التجوية الكيميائية أسرع؟',
        mission: 'تختلف سرعة التجوية الكيميائية من منطقة إلى أخرى حسب المناخ. قارن بين ثلاث مناطق.',
        predict: { q: 'في أي منطقة تكون التجوية الكيميائية أسرع؟', o: ['المناطق الاستوائية', 'الصحاري', 'القطبان'], a: 0 },
        instructions: 'شاهد المناطق الثلاث بالضغط على كل منها، ثم اضغط «شغّل الزمن» حتى يكتمل الرسم البياني.',
        explain: { q: 'لماذا تكون التجوية الكيميائية بطيئة في الصحراء رغم ارتفاع الحرارة؟', o: ['لأن الصحراء جافة وقليلة الأمطار', 'لأن الصحراء باردة', 'لأن الصحراء كثيرة النباتات', 'لأن الرمال تحمي الصخور من الحرارة'], a: 0, ex: 'التجوية الكيميائية بطيئة في الصحاري لأنها حارة وجافة وقليلة الأمطار.' },
        conclude: { q: 'تكون التجوية الكيميائية سريعة عندما يكون المناخ:', o: ['حاراً ورطباً', 'حاراً وجافاً', 'بارداً وجافاً', 'بارداً ورطباً'], a: 0, ex: 'التجوية الكيميائية سريعة في المناطق الاستوائية (حار ورطب)، وبطيئة في الصحاري والقطبين.' },
        mountSim(simEl, api) {
          let reg = 'trop', run = false, T = 0, t = 0; const seen = new Set(['trop']);
          const rR = readout('المنطقة'), rS = readout('سرعة التجوية الكيميائية'), rT = readout('الزمن');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rR, rS, rT));
          const sR = seg(Object.entries(REG).map(([k, v]) => [k, v.n]), reg, v => { reg = v; seen.add(v); });
          const bRun = h('button', { class: 'btn primary', onclick: () => { if (T >= 1) T = 0; run = true; } }, icon('play', 18), 'شغّل الزمن');
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'المنطقة'), sR), bRun),
            h('p', { class: 'muted', style: { fontSize: '.85rem', margin: '.4rem 0 0' } }, 'نموذج توضيحي: الأعمدة مقارنة نسبية بين المناطق وليست قياسات حقيقية، والزمن الحقيقي آلاف السنين.'));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; if (run) { T = Math.min(1, T + dt / 6); if (T >= 1) { run = false; if (!api.locked && seen.size === 3) api.observed('في المنطقة الاستوائية الحارة الرطبة تقدمت التجوية الكيميائية بسرعة وتغيرت الصخرة كثيراً، أما في الصحراء الحارة الجافة وفي المنطقة القطبية الباردة فكانت التجوية الكيميائية بطيئة.'); } }
            const R = REG[reg]; sky(g, W, H, R.sky[0], R.sky[1]);
            const half = W * 0.5;
            g.fillStyle = R.ground; g.fillRect(0, H * 0.8, half, H * 0.2);
            if (reg === 'trop') for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(30,64,175,.5)'; g.lineWidth = 2; const x = (i * 37 + t * 60) % half, y = (i * 29 + t * 150) % (H * 0.75); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 9); g.stroke(); }
            if (reg === 'desert') { g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(half * 0.8, H * 0.4, 18, 0, 7); g.fill(); }
            if (reg === 'polar') for (let i = 0; i < 16; i++) { g.fillStyle = '#fff'; g.beginPath(); g.arc((i * 41 + t * 15) % half, (i * 23 + t * 25) % (H * 0.8), 2.5, 0, 7); g.fill(); }
            const w = REG[reg].rate * T;
            rockShape(g, half / 2, H * 0.68, Math.min(half, H) * 0.16 * (1 - w * 0.35)); g.fillStyle = `rgb(${168 + 60 * w},${162 + 40 * w},${158 + 20 * w})`; g.fill(); g.strokeStyle = '#57534e'; g.lineWidth = 2; g.stroke();
            // bar chart
            g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(half + 6, H * 0.36, W - half - 12, H * 0.6);
            const keys = Object.keys(REG), bw = (W - half - 40) / 3;
            keys.forEach((k, i) => {
              const x = half + 20 + i * bw, val = REG[k].rate * T, bh = val * H * 0.4;
              g.fillStyle = ['#16a34a', '#d97706', '#38bdf8'][i]; g.fillRect(x + 6, H * 0.88 - bh, bw - 12, bh);
              txt(g, ['استوائية', 'صحراوية', 'قطبية'][i], x + bw / 2, H * 0.94, '#1f2937', 11);
            });
            txt(g, 'مقدار التجوية الكيميائية', half + (W - half) / 2, H * 0.42, '#1f2937', 12);
            rR.set(R.n); rS.set(reg === 'trop' ? 'سريعة' : 'بطيئة'); rT.set(T >= 1 ? 'اكتمل' : run ? 'يمر الزمن...' : 'متوقف');
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('we-climate', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'erosion', title: 'مختبر التعرية', icon: 'wind', activity: 'we-erosion',
    intro: 'التعرية حتّ الصخور أو الرسوبيات ونقلها إلى أماكن الترسيب. جرّب عوامل التعرية الأربعة، وغيّر سرعة الماء الجاري.',
    mount(el, ctx) {
      const AG = { water: 'المياه الجارية', wind: 'الرياح', glacier: 'الجليديات', gravity: 'الجاذبية الأرضية' };
      const inq = inquiry(el, {
        title: 'من ينقل الصخور؟',
        mission: 'تنقل عوامل التعرية الصخور والرسوبيات من مكان إلى آخر. قارن بين عمل الماء والرياح والجليديات والجاذبية.',
        predict: { q: 'كلما زادت سرعة المياه الجارية، فإن مقدرتها على حمل المواد:', o: ['تزداد', 'تقل', 'لا تتغير'], a: 0 },
        instructions: 'في «المياه الجارية» جرّب سرعة منخفضة ثم عالية. ثم جرّب الرياح والجليديات والجاذبية.',
        explain: { q: 'أي عوامل التعرية يكوّن وديان على شكل حرف (U)؟', o: ['الجليديات', 'الرياح', 'المياه الجارية', 'الجاذبية'], a: 0, ex: 'الجليديات كتل ضخمة وسميكة من الجليد تنقل الصخور، وتزيد عرض الوادي وتكوّن وديان على شكل حرف U.' },
        conclude: { q: 'التعرية هي:', o: ['حتّ الصخور أو الرسوبيات ونقلها إلى أماكن الترسيب', 'تفتت الصخور في مكانها فقط', 'تغير لون الصخور بالأكسدة', 'تجمد الماء في الشقوق'], a: 0, ex: 'التعرية عملية حت الصخور أو الرسوبيات ونقلها إلى أماكن الترسيب.' },
        mountSim(simEl, api) {
          let ag = 'water', speed = 30, t = 0, slow = false, fast = false; const seen = new Set(['water']);
          let dune = 0, glac = 0, roll = 0, delta = 0;
          const rA = readout('العامل'), rN = readout('ما يحدث'), rC = readout('يتكوّن');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rA, rN, rC));
          const sS = slider({ label: 'سرعة الماء الجاري', min: 0, max: 100, step: 5, value: speed, unit: '%', onInput: v => { speed = v; if (v <= 20) slow = true; if (v >= 80) fast = true; chk(); } });
          const sA = seg(Object.entries(AG), ag, v => { ag = v; seen.add(v); sS.style.display = v === 'water' ? '' : 'none'; chk(); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'عامل التعرية'), sA), sS));
          function chk() { if (!api.locked && slow && fast && seen.size === 4) api.observed('الماء البطيء حمل حبيبات صغيرة فقط، أما الماء السريع فحمل حبيبات أكبر وأكثر وترسبت عند المصب مكونة الدلتا. والرياح الحاملة للرمال حتّت الصخور (البري) وكونت الكثبان الرملية. والجليديات نقلت الصخور ووسعت الوادي فصار على شكل حرف U. والجاذبية سحبت الصخور نحو أسفل المنحدر.'); }
          const grains = Array.from({ length: 60 }, (_, i) => ({ x: Math.random(), s: [2, 3, 5, 7][i % 4], y: 0 }));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; const k = speed / 100;
            if (ag === 'water') {
              sky(g, W, H, '#dcfce7', '#bbf7d0'); const y0 = H * 0.62;
              g.fillStyle = '#a16207'; g.fillRect(0, y0 + 26, W, H); g.fillStyle = '#0284c7'; g.fillRect(W * 0.82, y0 - 6, W * 0.18, H); txt(g, 'البحر', W * 0.91, y0 - 14, '#0c4a6e', 13);
              g.fillStyle = 'rgba(14,165,233,.8)'; g.fillRect(0, y0, W * 0.82, 26);
              for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; const x = (i * 70 + t * (20 + k * 260)) % (W * 0.82); g.beginPath(); g.moveTo(x, y0 + 8 + (i % 3) * 6); g.lineTo(x + 18, y0 + 8 + (i % 3) * 6); g.stroke(); }
              const maxS = 1 + k * 7;
              for (const q of grains) {
                const moving = q.s <= maxS && k > 0.02;
                if (moving) { q.x += dt * (0.05 + k * 0.35) / q.s * 2; if (q.x > 0.84) { q.x = 0; delta = Math.min(1, delta + 0.002 * q.s); } }
                g.fillStyle = '#78350f'; g.beginPath(); g.arc(q.x * W, moving ? y0 + 13 + Math.sin(t * 5 + q.s) * 5 : y0 + 26 - q.s, q.s, 0, 7); g.fill();
              }
              g.fillStyle = '#ca8a04'; g.beginPath(); g.moveTo(W * 0.82, y0 + 26); g.quadraticCurveTo(W * (0.84 + delta * 0.1), y0 + 10 - delta * 10, W * (0.86 + delta * 0.12), y0 + 26); g.fill();
              rA.set('المياه الجارية'); rN.set(k < 0.2 ? 'تحمل الحبيبات الصغيرة فقط' : k < 0.7 ? 'تحمل حبيبات متوسطة' : 'تحمل حبيبات كبيرة وكثيرة'); rC.set(delta > 0.15 ? 'الدلتا عند المصب' : 'الجداول والأخاديد');
            } else if (ag === 'wind') {
              sky(g, W, H, '#fef3c7', '#fde68a'); dune = Math.min(1, dune + dt * 0.08); const y0 = H * 0.8;
              g.fillStyle = '#d97706'; g.fillRect(0, y0, W, H);
              g.fillStyle = '#fbbf24'; g.beginPath(); g.moveTo(W * 0.5, y0); g.quadraticCurveTo(W * 0.72, y0 - 30 - dune * 70, W * 0.95, y0); g.fill();
              g.fillStyle = '#92400e'; g.beginPath(); g.moveTo(W * 0.12, y0); g.lineTo(W * 0.14, y0 - 90); g.quadraticCurveTo(W * 0.22 - dune * 12, y0 - 60, W * 0.2, y0 - 40); g.lineTo(W * 0.28 - dune * 10, y0 - 30); g.lineTo(W * 0.3, y0); g.fill();
              for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(180,83,9,.7)'; g.beginPath(); g.arc((i * 47 + t * 160) % W, y0 - 10 - (i * 13) % 90, 2, 0, 7); g.fill(); }
              for (let i = 0; i < 5; i++) { g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; const x = (i * 120 + t * 200) % W; g.beginPath(); g.moveTo(x, H * 0.4 + i * 14); g.lineTo(x + 40, H * 0.4 + i * 14); g.stroke(); }
              rA.set('الرياح'); rN.set('الرياح الحاملة للرمال تَحُتّ الصخور (البري أو النحت)'); rC.set('الكثبان الرملية');
            } else if (ag === 'glacier') {
              sky(g, W, H, '#e0f2fe', '#bae6fd'); glac = Math.min(1, glac + dt * 0.1);
              const cx = W / 2, top = H * 0.38, bot = H * 0.92, hw = W * 0.28;
              g.fillStyle = '#78716c'; g.fillRect(0, top, W, H);
              g.fillStyle = '#e0f2fe'; g.beginPath(); g.moveTo(cx - hw, top);
              const vx = (s) => (1 - glac) * s + glac * Math.sign(s) * Math.pow(Math.abs(s), 0.25);
              for (let i = 0; i <= 30; i++) { const s = -1 + i / 15; const x = cx + s * hw; const d = 1 - Math.abs(vx(s)); g.lineTo(x, top + (bot - top) * d * (0.6 + 0.4 * glac) * (glac > 0 ? 1 : 1)); }
              g.lineTo(cx + hw, top); g.closePath(); g.fill();
              g.fillStyle = 'rgba(191,219,254,.95)'; g.fillRect(cx - hw * 0.8, top - 6, hw * 1.6, 18 + glac * 30);
              for (let i = 0; i < 6; i++) { g.fillStyle = '#57534e'; g.beginPath(); g.arc(cx - hw * 0.6 + ((i * 50 + t * 25) % (hw * 1.2)), top + 6 + (i % 2) * 10, 5, 0, 7); g.fill(); }
              txt(g, glac > 0.8 ? 'وادٍ على شكل حرف U' : 'الجليد يتحرك ويوسّع الوادي...', cx, top - 20, '#1e3a8a', 14);
              rA.set('الجليديات'); rN.set('تنقل الصخور وتزيد عرض الوادي'); rC.set(glac > 0.8 ? 'وديان على شكل حرف U' : '...');
            } else {
              sky(g, W, H); roll = (roll + dt * 0.25) % 1;
              g.fillStyle = '#a16207'; g.beginPath(); g.moveTo(0, H * 0.4); g.lineTo(W * 0.75, H * 0.9); g.lineTo(0, H * 0.9); g.fill(); g.fillStyle = '#65a30d'; g.fillRect(0, H * 0.9, W, H * 0.1);
              const x = roll * W * 0.75, y = H * 0.4 + roll * H * 0.5 - 14;
              g.save(); g.translate(x, y); g.rotate(roll * 12); rockShape(g, 0, 0, 12); g.fillStyle = '#57534e'; g.fill(); g.restore();
              g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.88, H * 0.45); g.lineTo(W * 0.88, H * 0.7); g.stroke(); g.beginPath(); g.moveTo(W * 0.88 - 8, H * 0.68); g.lineTo(W * 0.88, H * 0.72); g.lineTo(W * 0.88 + 8, H * 0.68); g.stroke(); txt(g, 'الجاذبية', W * 0.88, H * 0.42, '#1f2937', 13);
              rA.set('الجاذبية الأرضية'); rN.set('تسحب الصخور نحو أسفل المنحدر'); rC.set('حركة الكتل الأرضية');
            }
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('we-erosion', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'slopes', title: 'حركات المنحدرات', icon: 'rock', activity: 'we-slopes',
    intro: 'حركة الكتل الأرضية: تحرك الصخور والرسوبيات نحو أسفل منحدر بسبب الجاذبية الأرضية. شاهد أنواعها الأربعة وقارن سرعتها.',
    mount(el, ctx) {
      const MV = {
        creep: { n: 'الزحف', speed: 'بطيء جداً', desc: 'تتحرك التربة على المنحدر ببطء شديد إلى أسفل' },
        fall: { n: 'السقوط', speed: 'سريع', desc: 'يحدث عادة بسبب الزلازل أو الأمطار الغزيرة' },
        slide: { n: 'الانزلاق الصخري', speed: 'فجائي', desc: 'تتكسر صخور جانب الجرف وتنهار إلى أسفل فجأة' },
        mud: { n: 'التدفق الطيني', speed: 'متدفق', desc: 'خليط كالعجين من الماء والرسوبيات يتحرك نحو أسفل' },
      };
      const inq = inquiry(el, {
        title: 'أربع حركات على المنحدر',
        mission: 'الجاذبية الأرضية تسحب كل شيء نحو مركز الأرض. شاهد كيف تتحرك الصخور والتربة على المنحدرات بأربع طرق مختلفة.',
        predict: { q: 'ما القوة المسؤولة عن حركة الكتل الأرضية نحو أسفل المنحدر؟', o: ['الجاذبية الأرضية', 'الرياح', 'المغناطيسية'], a: 0 },
        instructions: 'اختر كل نوع، ثم حرّك منزلق «الزمن» حتى نهايته وقارن السرعة والشكل.',
        explain: { q: 'أي أنواع حركة الكتل الأرضية يحدث ببطء شديد؟', o: ['الزحف', 'الانزلاق الصخري', 'السقوط', 'التدفق الطيني'], a: 0, ex: 'الزحف: عندما تتحرك التربة على المنحدرات ببطء شديد إلى أسفل.' },
        conclude: { q: 'التدفق الطيني هو:', o: ['خليط كالعجين يتكون من الماء والرسوبيات يتحرك نحو أسفل', 'سقوط الصخور بسبب الزلازل', 'تحرك التربة ببطء شديد', 'نقل الرمال بالرياح'], a: 0, ex: 'التدفق الطيني خليط كالعجين يتكون من الماء والرسوبيات يتحرك نحو أسفل.' },
        mountSim(simEl, api) {
          let mv = 'creep', p = 0, t = 0; const done = new Set();
          const rN = readout('النوع'), rS = readout('السرعة'), rD = readout('الوصف');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rN, rS, rD));
          const sP = slider({ label: 'الزمن', min: 0, max: 100, step: 5, value: 0, unit: '%', onInput: v => { p = v / 100; if (p >= 0.95) { done.add(mv); if (!api.locked && done.size === 4) api.observed('في الزحف مالت الأشجار والأعمدة ببطء شديد مع حركة التربة. وفي السقوط تساقطت الصخور من الجرف بعد زلزال أو أمطار غزيرة. وفي الانزلاق الصخري انفصلت كتلة كبيرة وانهارت فجأة. وفي التدفق الطيني تحرك خليط كالعجين من الماء والرسوبيات نحو الأسفل. وفي جميعها كانت الجاذبية الأرضية هي السبب.'); } } });
          const sM = seg(Object.entries(MV).map(([k, v]) => [k, v.n]), mv, v => { mv = v; const i = sP.querySelector('input'); i.value = 0; i.dispatchEvent(new Event('input', { bubbles: true })); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'نوع الحركة'), sM), sP));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; sky(g, W, H, mv === 'mud' || mv === 'fall' ? '#cbd5e1' : '#e0f2fe', mv === 'mud' || mv === 'fall' ? '#94a3b8' : '#bae6fd');
            const top = H * 0.38, bot = H * 0.92;
            const slope = () => { g.beginPath(); g.moveTo(0, top); g.lineTo(W * 0.25, top); g.lineTo(W * 0.8, bot); g.lineTo(0, bot); g.closePath(); };
            slope(); g.fillStyle = '#a16207'; g.fill(); g.fillStyle = '#65a30d'; g.fillRect(0, bot, W, H - bot);
            const sx = s => W * 0.25 + s * W * 0.55, sy = s => top + s * (bot - top);
            if (mv === 'creep') {
              for (const s of [0.2, 0.45, 0.7]) { const x = sx(s), y = sy(s), tilt = p * 0.5; g.save(); g.translate(x + p * 14, y); g.rotate(tilt); g.fillStyle = '#78350f'; g.fillRect(-3, -50, 6, 50); g.fillStyle = '#16a34a'; g.beginPath(); g.arc(0, -56, 16, 0, 7); g.fill(); g.restore(); }
              g.save(); g.translate(sx(0.85) + p * 10, sy(0.85)); g.rotate(p * 0.6); g.fillStyle = '#334155'; g.fillRect(-2, -40, 4, 40); g.restore();
            } else if (mv === 'fall') {
              if (p > 0 && p < 0.3) { g.save(); g.translate(Math.sin(t * 50) * 3, 0); }
              for (let i = 0; i < 6; i++) { const s = Math.min(1, Math.max(0, p * 1.4 - i * 0.07)); const x = W * 0.2 + i * 6 + s * W * 0.5, y = top - 6 + s * s * (bot - top); g.fillStyle = '#57534e'; rockShape(g, x, y, 9 + (i % 3) * 3); g.fill(); }
              if (p > 0 && p < 0.3) g.restore();
              txt(g, 'زلزال أو أمطار غزيرة', W * 0.7, top - 20, '#1e293b', 13);
              if (p > 0.05) for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(30,64,175,.6)'; g.lineWidth = 2; const x = (i * 51 + t * 90) % W, y = (i * 23 + t * 200) % top; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 9); g.stroke(); }
            } else if (mv === 'slide') {
              const s = p < 0.5 ? 0 : Math.min(1, (p - 0.5) * 2) ** 2;
              g.save(); g.translate(s * W * 0.4, s * (bot - top) * 0.75); g.rotate(s * 0.3);
              g.beginPath(); g.moveTo(W * 0.12, top); g.lineTo(W * 0.25, top); g.lineTo(W * 0.42, sy(0.3)); g.lineTo(W * 0.24, sy(0.36)); g.closePath(); g.fillStyle = '#78716c'; g.fill(); g.strokeStyle = '#44403c'; g.lineWidth = 2; g.stroke(); g.restore();
              if (p > 0.3 && p < 0.5) { g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.moveTo(W * 0.12, top); g.lineTo(W * 0.2, top + 20); g.lineTo(W * 0.24, sy(0.36)); g.stroke(); txt(g, 'تشقق...', W * 0.18, top - 12, '#111', 13); }
              if (s > 0.1) txt(g, 'انهيار فجائي!', W * 0.6, top - 12, '#b91c1c', 15);
            } else {
              const len = p;
              g.beginPath(); g.moveTo(sx(0.05), sy(0.05)); for (let i = 0; i <= 20; i++) { const s = 0.05 + len * 0.95 * (i / 20); g.lineTo(sx(s) + 4, sy(s) - 12 - Math.sin(i + t * 2) * 3); }
              g.lineTo(sx(0.05 + len * 0.95), sy(0.05 + len * 0.95)); g.closePath(); g.fillStyle = '#713f12'; g.fill();
              if (len > 0.9) { g.fillStyle = '#713f12'; g.beginPath(); g.ellipse(W * 0.86, bot + 4, 50, 10, 0, 0, 7); g.fill(); }
              for (let i = 0; i < 14; i++) { g.strokeStyle = 'rgba(30,64,175,.6)'; g.lineWidth = 2; const x = (i * 51 + t * 90) % W, y = (i * 23 + t * 200) % top; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 9); g.stroke(); }
            }
            const M = MV[mv]; rN.set(M.n); rS.set(M.speed); rD.set(M.desc);
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('we-slopes', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'sort', title: 'تجوية أم تعرية؟', icon: 'layers', activity: 'we-sort',
    intro: 'التجوية تفتت الصخور، والتعرية تحتّها وتنقلها. صنّف كل حالة.',
    mount(el, ctx) {
      classify(el, {
        title: 'صنّف الحالة',
        cats: [{ id: 'm', name: 'تجوية ميكانيكية', color: '#64748b' }, { id: 'c', name: 'تجوية كيميائية', color: '#dc2626' }, { id: 'e', name: 'تعرية', color: '#0ea5e9' }],
        items: [
          { id: 1, text: 'تجمد الماء في شقوق الصخر', cat: 'm' }, { id: 2, text: 'نمو الجذور داخل الشقوق', cat: 'm' }, { id: 3, text: 'حفر الحيوانات والحشرات للأنفاق', cat: 'm' },
          { id: 4, text: 'تحول الفلسبار إلى كاولين بحمض الكربونيك', cat: 'c' }, { id: 5, text: 'صدأ الصخر الذي يحتوي على الحديد', cat: 'c' }, { id: 6, text: 'حمض التانيك يذيب بعض المعادن', cat: 'c' },
          { id: 7, text: 'الرياح تكوّن الكثبان الرملية', cat: 'e' }, { id: 8, text: 'الجليديات تكوّن وديان على شكل حرف U', cat: 'e' }, { id: 9, text: 'النهر ينقل المواد ويكوّن الدلتا', cat: 'e' }, { id: 10, text: 'زحف التربة على المنحدر', cat: 'e' },
        ],
        onDone: s => ctx.complete('we-sort', s),
      });
    },
  },
  {
    id: 'detective', title: 'المحقق الجيولوجي', icon: 'target', activity: 'we-detective',
    intro: 'ثماني قضايا جيولوجية: اقرأ الأدلة واكشف العامل المسؤول.',
    mount(el, ctx) {
      mcq(el, {
        title: 'من المسؤول؟',
        instr: 'اقرأ أدلة كل قضية واختر العامل المسؤول عن التغيير.',
        questions: [
          { id: 'd1', q: 'صخرة في منطقة جبلية باردة تتسع شقوقها كل شتاء حتى انقسمت. المسؤول:', o: ['تجمد الماء في الشقوق', 'حمض الكربونيك', 'الرياح', 'الأكسدة'], a: 0, ex: 'يتمدد الماء عند التجمد فيوسع الشقوق، ومع التكرار تتكسر الصخور (تجوية ميكانيكية).' },
          { id: 'd2', q: 'صخرة تحتوي على الحديد تغير لونها إلى الأحمر وأصبحت هشة. المسؤول:', o: ['أثر الأكسجين (الأكسدة)', 'الجليديات', 'نمو الجذور', 'الجاذبية'], a: 0, ex: 'يتحد الأكسجين مع الحديد فيتأكسد مسبباً صدأ الصخور وتغير لونها إلى الأحمر فتصبح هشة.' },
          { id: 'd3', q: 'رصيف مكسور تخرج منه جذور شجرة كبيرة. المسؤول:', o: ['النباتات (تجوية ميكانيكية)', 'حمض الكربونيك', 'الرياح', 'التدفق الطيني'], a: 0, ex: 'نمو جذور النباتات في الشقوق يكسر الصخور دون تغيير تركيبها.' },
          { id: 'd4', q: 'صخور في الصحراء أصبحت ناعمة ومنحوتة، وتجمعت بجانبها كثبان رملية. المسؤول:', o: ['الرياح الحاملة للرمال', 'الجليديات', 'المياه الجوفية', 'تجمد الماء'], a: 0, ex: 'الرياح الحاملة للرمال تحتّ الصخور (البري أو النحت) وتكوّن الكثبان الرملية.' },
          { id: 'd5', q: 'وادٍ عريض على شكل حرف U في منطقة جبلية باردة جداً. المسؤول:', o: ['الجليديات', 'الرياح', 'الزحف', 'الأكسدة'], a: 0, ex: 'الجليديات تزيد عرض الوادي وتكوّن وديان على شكل حرف U.' },
          { id: 'd6', q: 'رواسب كثيرة تتجمع عند مصب نهر في البحر. المسؤول:', o: ['المياه الجارية (الأنهار)', 'الرياح', 'حمض التانيك', 'السقوط'], a: 0, ex: 'حركة الماء في الأنهار تنقل المواد التي قد تترسب وتكوّن الدلتا.' },
          { id: 'd7', q: 'أعمدة الكهرباء وجذوع الأشجار على تل مائلة كلها ببطء عبر السنين. المسؤول:', o: ['الزحف', 'الانزلاق الصخري', 'السقوط', 'التدفق الطيني'], a: 0, ex: 'الزحف حركة بطيئة جداً للتربة على المنحدرات إلى أسفل.' },
          { id: 'd8', q: 'بعد أمطار غزيرة جداً تحرك خليط كالعجين من الماء والتربة إلى أسفل الجبل. المسؤول:', o: ['التدفق الطيني', 'الزحف', 'الجليديات', 'الأكسدة'], a: 0, ex: 'التدفق الطيني خليط كالعجين يتكون من الماء والرسوبيات يتحرك نحو أسفل.' },
        ],
        onDone: s => ctx.complete('we-detective', s),
      });
    },
  },
];
