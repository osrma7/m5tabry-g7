// =====================================================================
// الدرس 6-1: الشحنات والقوى الكهربائية — مختبر الكهرباء الساكنة
// المرجع: المذكرة ص 7–9 (التجاذب والتنافر، المجال الكهربائي، الموصلات والعوازل، طرق الشحن، البرق والصاعقة ومانعة الصواعق)
// =====================================================================
import * as THREE from 'three';
import { createStage, mat, metalMat, textSprite, arrow } from '../core/stage.js';
import { texMat, woodTex, brushedTex, concreteTex, grassTex, wobble } from './zoo/kit.js';
import { inquiry, match } from '../core/activities.js';
import { h, icon, toast } from '../core/ui.js';
import { seg, slider, readout, canvas2d } from '../core/sim.js';

const POS = '#ef4444', NEG = '#2563eb';
const glyph = (sign, n) => (sign > 0 ? '+' : '−').repeat(n);

function chargedBall(r = 0.36) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat('#ef4444', { roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.3, sheenColor: new THREE.Color('#ffffff') }));
  m.castShadow = true;
  const s = textSprite('+', { bg: false, color: '#fff', scale: 0.42, size: 72 });
  s.position.z = r + 0.02; m.add(s); m.userData.sprite = s; m.userData.txt = '+';
  m.userData.set = (sign, n) => {
    m.material.color.set(sign > 0 ? POS : NEG);
    const t = glyph(sign, n);
    if (m.userData.txt !== t) { m.userData.txt = t; s.userData.update(t); }
  };
  return m;
}

export function hero() {
  const g = new THREE.Group();
  const a = chargedBall(0.5), b = chargedBall(0.5);
  a.userData.set(1, 1); b.userData.set(-1, 1);
  a.position.set(-1.1, 0, 0); b.position.set(1.1, 0, 0);
  const fa = arrow('#facc15', 0.6, 0.05); fa.rotation.z = -Math.PI / 2; fa.position.set(-0.5, 0, 0);
  const fb = arrow('#facc15', 0.6, 0.05); fb.rotation.z = Math.PI / 2; fb.position.set(0.5, 0, 0);
  g.add(a, b, fa, fb);
  g.userData.animate = t => { const s = Math.sin(t * 2) * 0.08; a.position.x = -1.1 + s; b.position.x = 1.1 - s; };
  return g;
}

// ------------------------------------------------------------------ 2D helpers
function dot(g, x, y, sign, r = 8) {
  g.fillStyle = sign > 0 ? POS : NEG; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r * 0.5, y); g.lineTo(x + r * 0.5, y);
  if (sign > 0) { g.moveTo(x, y - r * 0.5); g.lineTo(x, y + r * 0.5); }
  g.stroke();
}
function label(g, txt, x, y, color = '#0f172a', size = 14) {
  g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(txt, x, y);
}
function bg(g, W, H, a = '#f8fafc', b = '#e0f2fe') { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'forces', title: 'التجاذب والتنافر', icon: 'bolt', activity: 'ch-forces',
    intro: 'كرتان مشحونتان معلقتان بخيطين. غيّر نوع الشحنة وكميتها والمسافة، وراقب اتجاه القوة ومقدارها.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'القوى بين الشحنات',
        mission: 'تنشأ بين الأجسام المشحونة قوى كهربائية. اكتشف متى تتجاذب الكرتان ومتى تتنافران، وما العوامل التي يعتمد عليها مقدار القوة.',
        predict: { q: 'قرّبنا كرتين تحمل كل منهما شحنة سالبة. ماذا تتوقع؟', o: ['تتجاذبان', 'تتنافران', 'لا يحدث شيء'], a: 1 },
        instructions: 'جرّب: (1) شحنتين متشابهتين، (2) شحنتين مختلفتين، (3) غيّر المسافة بين الكرتين، (4) غيّر كمية الشحنة. راقب الأسهم ومؤشر مقدار القوة.',
        explain: { q: 'ماذا حدث لمقدار القوة عندما قرّبنا الكرتين من بعضهما؟', o: ['زادت', 'قلت', 'لم تتغير'], a: 0, ex: 'كلما قلت المسافة بين الجسمين المشحونين زادت القوة الكهربائية بينهما، وكلما زادت كمية الشحنة زادت القوة أيضاً.', hint: 'ارجع إلى مؤشر «مقدار القوة» وحرّك منزلق المسافة.' },
        conclude: { q: 'أي العبارات تصف القوى الكهربائية بشكل صحيح؟', o: ['الشحنات المتشابهة تتجاذب', 'الشحنات المتشابهة تتنافر والمختلفة تتجاذب، وتعتمد القوة على المسافة وكمية الشحنة', 'القوة لا تعتمد على المسافة', 'الشحنات المختلفة تتنافر'], a: 1, ex: 'التنافر قوة بين شحنتين متشابهتين، والتجاذب قوة بين شحنتين مختلفتين، وتعتمد القوى الكهربائية على المسافة بين الجسمين وكمية الشحنة.' },
        mountSim(simEl, api) {
          let sa = 1, sb = 1, na = 1, nb = 1, d = 3, th = 0;
          const seen = { like: false, unlike: false, dist: false, amount: false };
          const rType = readout('نوع القوة'), rMag = readout('مقدار القوة');
          const meter = h('div', { class: 'meter' }, h('i'));
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rType, rMag));
          const forceNow = () => (sa * na * sb * nb) / (d * d);
          const mark = kind => { if (Math.abs(forceNow()) > 0) seen[kind] = true; check(); };
          const sA = seg([[1, 'موجبة +'], [-1, 'سالبة −']], sa, v => { sa = +v; check(); });
          const sB = seg([[1, 'موجبة +'], [-1, 'سالبة −']], sb, v => { sb = +v; check(); });
          const sNa = slider({ label: 'كمية شحنة الكرة أ', min: 1, max: 3, value: na, onInput: v => { na = v; mark('amount'); } });
          const sNb = slider({ label: 'كمية شحنة الكرة ب', min: 1, max: 3, value: nb, onInput: v => { nb = v; mark('amount'); } });
          const sD = slider({ label: 'المسافة بين نقطتي التعليق', min: 1.6, max: 4.4, step: 0.2, value: d, unit: 'وحدة', onInput: v => { d = v; mark('dist'); } });
          simEl.append(stageHost, h('div', { class: 'sim-controls' },
            h('div', { class: 'ctl' }, h('label', {}, 'شحنة الكرة أ'), sA), h('div', { class: 'ctl' }, h('label', {}, 'شحنة الكرة ب'), sB),
            sNa, sNb, sD, h('div', { class: 'ctl' }, h('label', {}, 'مؤشر مقدار القوة'), meter)));
          const st = createStage(stageHost, { camera: [0, 2, 6.4], target: [0, 1.5, 0], groundY: 0, labels: false, maxPolar: Math.PI * 0.55, minDist: 4, maxDist: 12 });
          const steel = texMat(brushedTex('#aeb6c2'), { roughness: 0.3, bumpScale: 0.4, extra: { metalness: 0.85 } });
          const base = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 1.4), texMat(woodTex('#8a5a32'), { roughness: 0.55, clearcoat: 0.5, bumpScale: 1 })); base.position.y = 0.08; base.receiveShadow = true;
          for (const x of [-3, 3]) { const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.08, 32), steel); foot.position.set(x, 0.2, 0); foot.castShadow = true; st.add(foot); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), steel); knob.position.set(x, 3.42, 0); st.add(knob); }
          const post1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.3, 16), steel); post1.position.set(-3, 1.75, 0);
          const post2 = post1.clone(); post2.position.x = 3;
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.1, 16), steel); bar.rotation.z = Math.PI / 2; bar.position.y = 3.4;
          st.add(base, post1, post2, bar);
          const L = 2.1;
          const mk = () => {
            const ball = chargedBall(); const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 8), mat('#f8fafc', { roughness: 0.5, sheen: 1, sheenColor: new THREE.Color('#ffffff') }));
            const fa = arrow('#facc15', 0.6, 0.045); st.add(ball, thread, fa); return { ball, thread, fa };
          };
          const A = mk(), B = mk();
          const tA = textSprite('أ', { scale: 0.3 }), tB = textSprite('ب', { scale: 0.3 }); st.add(tA, tB);
          function place(o, px, x, y) {
            o.ball.position.set(x, y, 0);
            const dx = x - px, dy = y - 3.4, len = Math.hypot(dx, dy);
            o.thread.scale.y = len; o.thread.position.set((x + px) / 2, (y + 3.4) / 2, 0); o.thread.rotation.z = Math.atan2(dx, -dy);
          }
          function check() {
            const F = forceNow();
            if (F > 0) seen.like = true; else if (F < 0) seen.unlike = true;
            if (!api.locked && seen.like && seen.unlike && seen.dist && seen.amount) {
              api.observed('الشحنتان المتشابهتان (++ أو −−) تنافرتا، والمختلفتان (+ و −) تجاذبتا. عندما قلّت المسافة بين الكرتين زاد مقدار القوة، وعندما زادت كمية الشحنة زادت القوة أيضاً.');
            }
          }
          const off = st.onFrame(dt => {
            A.ball.userData.set(sa, na); B.ball.userData.set(sb, nb);
            const F = forceNow();
            const target = Math.max(-0.42, Math.min(0.42, F * 0.32));
            th += (target - th) * Math.min(1, dt * 3.5);
            const pa = d / 2, pb = -d / 2; // الكرة أ على اليمين (اتجاه القراءة)
            let xa = pa + L * Math.sin(th), xb = pb - L * Math.sin(th);
            const minSep = 0.8;
            if (xa - xb < minSep) { const c = (xa + xb) / 2; xa = c + minSep / 2; xb = c - minSep / 2; }
            const ya = 3.4 - Math.sqrt(Math.max(0.1, L * L - (xa - pa) ** 2)), yb = 3.4 - Math.sqrt(Math.max(0.1, L * L - (xb - pb) ** 2));
            place(A, pa, xa, ya); place(B, pb, xb, yb);
            tA.position.set(xa, ya + 0.62, 0); tB.position.set(xb, yb + 0.62, 0);
            const mag = Math.abs(F), len = 0.2 + Math.min(1.1, Math.sqrt(mag) * 0.6);
            const rep = F > 0;
            // arrow() points +y; rotation.z = -PI/2 → +x. Repulsion pushes A (right) to +x and B (left) to -x
            A.fa.rotation.z = rep ? -Math.PI / 2 : Math.PI / 2; B.fa.rotation.z = rep ? Math.PI / 2 : -Math.PI / 2;
            A.fa.setLength(len); B.fa.setLength(len);
            A.fa.position.set(xa + (rep ? 0.4 : -0.4), ya, 0); B.fa.position.set(xb + (rep ? -0.4 : 0.4), yb, 0);
            rType.set(rep ? 'تنافر ↔' : 'تجاذب →←'); rType.classList.toggle('good', !rep); rType.classList.toggle('bad', rep);
            const p = Math.min(1, Math.sqrt(mag / 3.5));
            rMag.set(p < 0.25 ? 'ضعيفة' : p < 0.6 ? 'متوسطة' : 'قوية');
            meter.firstChild.style.width = Math.round(8 + p * 92) + '%';
          });
          check();
          return () => { off(); st.dispose(); };
        },
        onDone: s => ctx.complete('ch-forces', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'field', title: 'المجال الكهربائي', icon: 'atom', activity: 'ch-field',
    intro: 'المجال الكهربائي هو المنطقة المحيطة بالشحنات وتظهر فيها آثار قواها. اختر الشحنات، واضغط في أي مكان لترى اتجاه المجال عنده.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'خطوط المجال الكهربائي',
        mission: 'ارسم خطوط المجال حول شحنة موجبة، ثم حول شحنة سالبة، ثم حول شحنتين معاً، واستنتج اتجاه المجال في كل حالة.',
        predict: { q: 'في أي اتجاه تتوقع أن يتجه المجال الكهربائي حول الشحنة الموجبة؟', o: ['بعيداً عن الشحنة', 'نحو الشحنة', 'لا يوجد له اتجاه'], a: 0 },
        instructions: 'اعرض المجال حول شحنة موجبة، ثم سالبة، ثم شحنتين. اضغط على أي نقطة في اللوحة لوضع «مؤشر الاتجاه».',
        explain: { q: 'كيف كان اتجاه أسهم المجال حول الشحنة السالبة؟', o: ['تتجه بعيداً عنها', 'تتجه نحوها', 'دائرية حولها'], a: 1, ex: 'المجال حول الشحنة السالبة يتجه نحوها، وحول الشحنة الموجبة يتجه بعيداً عنها.' },
        conclude: { q: 'رسم طالب مجالاً كهربائياً تخرج أسهمه من الشحنة (س) وتدخل في الشحنة (ص). ما نوع الشحنتين؟', o: ['س موجبة و ص سالبة', 'س سالبة و ص موجبة', 'كلتاهما موجبة', 'كلتاهما سالبة'], a: 0, ex: 'الأسهم تبدأ من الشحنة الموجبة (المجال بعيداً عنها) وتنتهي عند الشحنة السالبة (المجال نحوها).' },
        mountSim(simEl, api) {
          let cfg = '+', probe = null;
          const seen = new Set();
          const rDir = readout('اتجاه المجال عند المؤشر', 'اضغط على اللوحة');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rDir));
          const sCfg = seg([['+', 'شحنة موجبة'], ['-', 'شحنة سالبة'], ['+-', 'موجبة وسالبة'], ['++', 'موجبتان']], cfg, v => { cfg = v; probe = null; rDir.set('اضغط على اللوحة'); see(); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'الشحنات'), sCfg)));
          function see() {
            seen.add(cfg);
            if (!api.locked && seen.has('+') && seen.has('-') && (seen.has('+-') || seen.has('++')))
              api.observed('حول الشحنة الموجبة تتجه أسهم المجال بعيداً عنها، وحول الشحنة السالبة تتجه نحوها. وعند وجود شحنتين مختلفتين تخرج الخطوط من الموجبة وتدخل في السالبة.');
          }
          const charges = (W, H) => {
            const cx = W / 2, cy = H / 2, s = Math.min(W, H) * 0.22;
            if (cfg === '+') return [{ x: cx, y: cy, q: 1 }];
            if (cfg === '-') return [{ x: cx, y: cy, q: -1 }];
            if (cfg === '+-') return [{ x: cx + s, y: cy, q: 1 }, { x: cx - s, y: cy, q: -1 }];
            return [{ x: cx + s, y: cy, q: 1 }, { x: cx - s, y: cy, q: 1 }];
          };
          const E = (cs, x, y) => { let ex = 0, ey = 0; for (const c of cs) { const dx = x - c.x, dy = y - c.y, r2 = dx * dx + dy * dy + 1, r = Math.sqrt(r2); ex += c.q * dx / (r2 * r); ey += c.q * dy / (r2 * r); } return [ex, ey]; };
          let cache = null, key = '';
          function lines(cs, W, H) {
            const out = [];
            const src = cs.some(c => c.q > 0) ? cs.filter(c => c.q > 0) : cs;
            const dir = cs.some(c => c.q > 0) ? 1 : -1;
            for (const c of src) for (let i = 0; i < 16; i++) {
              const a = (i / 16) * Math.PI * 2 + 0.1;
              let x = c.x + Math.cos(a) * 22, y = c.y + Math.sin(a) * 22; const pts = [[x, y]];
              for (let k = 0; k < 600; k++) {
                const [ex, ey] = E(cs, x, y), m = Math.hypot(ex, ey) || 1;
                x += dir * ex / m * 4; y += dir * ey / m * 4; pts.push([x, y]);
                if (x < -10 || y < -10 || x > W + 10 || y > H + 10) break;
                if (cs.some(o => o !== c && Math.hypot(x - o.x, y - o.y) < 18)) break;
              }
              out.push(pts);
            }
            return { out, dir };
          }
          const cv = canvas2d(stageHost, (g, W, H) => {
            bg(g, W, H, '#0b1730', '#132a4d');
            const cs = charges(W, H);
            const k = cfg + W.toFixed(0) + H.toFixed(0);
            if (k !== key) { key = k; cache = lines(cs, W, H); }
            g.lineWidth = 1.6; g.strokeStyle = 'rgba(253,224,71,.75)'; g.fillStyle = '#fde047';
            for (const pts of cache.out) {
              g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
              for (let i = 22; i < pts.length - 2; i += 34) {
                const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
                let a = Math.atan2(y2 - y1, x2 - x1); if (cache.dir < 0) a += Math.PI;
                g.beginPath(); g.moveTo(x1 + Math.cos(a) * 7, y1 + Math.sin(a) * 7); g.lineTo(x1 + Math.cos(a + 2.5) * 7, y1 + Math.sin(a + 2.5) * 7); g.lineTo(x1 + Math.cos(a - 2.5) * 7, y1 + Math.sin(a - 2.5) * 7); g.fill();
              }
            }
            for (const c of cs) { const gl = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, 34); gl.addColorStop(0, (c.q > 0 ? POS : NEG) + 'aa'); gl.addColorStop(1, 'transparent'); g.fillStyle = gl; g.beginPath(); g.arc(c.x, c.y, 34, 0, 7); g.fill(); dot(g, c.x, c.y, c.q, 16); }
            if (probe) {
              const px = probe[0] * W, py = probe[1] * H, [ex, ey] = E(cs, px, py), a = Math.atan2(ey, ex);
              g.strokeStyle = '#22d3ee'; g.fillStyle = '#22d3ee'; g.lineWidth = 4;
              g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill();
              g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * 40, py + Math.sin(a) * 40); g.stroke();
              g.beginPath(); g.moveTo(px + Math.cos(a) * 50, py + Math.sin(a) * 50); g.lineTo(px + Math.cos(a + 2.6) * 12 + Math.cos(a) * 40, py + Math.sin(a + 2.6) * 12 + Math.sin(a) * 40); g.lineTo(px + Math.cos(a - 2.6) * 12 + Math.cos(a) * 40, py + Math.sin(a - 2.6) * 12 + Math.sin(a) * 40); g.fill();
            }
            label(g, cfg === '-' ? 'المجال يتجه نحو الشحنة السالبة' : cfg === '+' ? 'المجال يتجه بعيداً عن الشحنة الموجبة' : 'من الموجبة ← إلى السالبة', W / 2, H - 14, '#e2e8f0', 14);
          });
          cv.canvas.addEventListener('pointerdown', e => {
            const r = cv.canvas.getBoundingClientRect(); probe = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
            const cs = charges(r.width, r.height); const [ex, ey] = E(cs, probe[0] * r.width, probe[1] * r.height);
            const near = cs.reduce((b, c) => (Math.hypot(c.x - probe[0] * r.width, c.y - probe[1] * r.height) < Math.hypot(b.x - probe[0] * r.width, b.y - probe[1] * r.height) ? c : b));
            const toward = (near.x - probe[0] * r.width) * ex + (near.y - probe[1] * r.height) * ey > 0;
            rDir.set(toward ? `نحو الشحنة ${near.q > 0 ? 'الموجبة' : 'السالبة'} القريبة` : `بعيداً عن الشحنة ${near.q > 0 ? 'الموجبة' : 'السالبة'} القريبة`);
          });
          see();
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('ch-field', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'charging', title: 'طرق الشحن', icon: 'hand', activity: 'ch-charging',
    intro: 'الدوائر الحمراء (+) بروتونات ثابتة في مكانها، والدوائر الزرقاء (−) إلكترونات يمكنها الانتقال. شاهد ما ينتقل في كل طريقة.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'الدلك والتلامس والتأثير',
        mission: 'يصبح الجسم مشحوناً عندما يفقد إلكترونات أو يكتسبها. نفّذ الطرق الثلاث للشحن، وراقب حركة الإلكترونات وعدد الشحنات على كل جسم.',
        predict: { q: 'عند شحن جسم، أي الجسيمات تنتقل من جسم إلى آخر؟', o: ['البروتونات الموجبة', 'الإلكترونات السالبة', 'النيوترونات'], a: 1 },
        instructions: 'اختر الطريقة ثم اضغط «ابدأ». نفّذ الطرق الثلاث: الدلك، والتلامس، والتأثير، وقارن عدد الشحنات بعد كل تجربة.',
        explain: { q: 'في الشحن بالتأثير، لماذا ظهرت شحنة موجبة على جهة الكرة القريبة من المسطرة؟', o: ['لأن بروتونات انتقلت إليها من المسطرة', 'لأن إلكترونات الكرة تنافرت مع المسطرة السالبة فتحركت إلى الجهة البعيدة', 'لأن الكرة لمست المسطرة', 'لأن الكرة فقدت كل إلكتروناتها'], a: 1, ex: 'الشحن بالتأثير إعادة ترتيب للشحنات: المجال الكهربائي للمسطرة السالبة يدفع إلكترونات الكرة إلى الجهة البعيدة، فتبقى الجهة القريبة موجبة، دون أن يتغير عدد الشحنات الكلي.' },
        conclude: { q: 'لمست مسطرة سالبة الشحنة كرة معدنية متعادلة. ما شحنة الكرة بعد التلامس؟', o: ['موجبة', 'سالبة (نفس شحنة المسطرة)', 'متعادلة'], a: 1, ex: 'في الشحن بالتلامس (التوصيل) تنتقل نفس شحنة الجسم المشحون إلى الجسم غير المشحون.' },
        mountSim(simEl, api) {
          let mode = 'rub', k = 0, playing = false; const done = {};
          const r1 = readout('الجسم الأول'), r2 = readout('الجسم الثاني');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, r1, r2));
          const sMode = seg([['rub', 'الشحن بالدلك'], ['contact', 'الشحن بالتلامس'], ['induce', 'الشحن بالتأثير']], mode, v => { mode = v; k = 0; playing = false; });
          const go = h('button', { class: 'btn primary', onclick: () => { k = 0; playing = true; } }, icon('play', 18), 'ابدأ');
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 auto' } }, h('label', {}, 'الطريقة'), sMode), go));
          const state = (p, n) => (p === n ? `متعادل (${p}+ و ${n}−)` : p > n ? `موجب (${p}+ و ${n}−)` : `سالب (${p}+ و ${n}−)`);
          function finish() {
            done[mode] = true;
            const t = { rub: 'بالدلك', contact: 'بالتلامس', induce: 'بالتأثير' }[mode];
            toast(`انتهت تجربة الشحن ${t}.`, 'ok', 2000);
            if (!api.locked && done.rub && done.contact && done.induce)
              api.observed('بالدلك: انتقلت إلكترونات من الصوف إلى المسطرة فأصبحت المسطرة سالبة والصوف موجباً. بالتلامس: انتقلت إلكترونات من المسطرة السالبة إلى الكرة فأصبحت الكرة سالبة مثلها. بالتأثير: لم تلمس المسطرة الكرة، لكن إلكترونات الكرة ابتعدت إلى الجهة البعيدة فأصبحت الجهة القريبة موجبة وانجذبت الكرة نحو المسطرة.');
          }
          const grid = (x, y, w, hh, n, row = 2) => Array.from({ length: n }, (_, i) => [x + (i % Math.ceil(n / row) + 0.5) * (w / Math.ceil(n / row)), y + (Math.floor(i / Math.ceil(n / row)) + 0.5) * (hh / row)]);
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            if (playing) { k = Math.min(1, k + dt / 3.2); if (k >= 1) { playing = false; finish(); } }
            bg(g, W, H);
            g.fillStyle = '#cbd5e1'; g.fillRect(0, H - 24, W, 24);
            if (mode === 'rub') {
              const wx = W * 0.52, wy = H * 0.34, ww = W * 0.36, wh = H * 0.36;
              const rubbing = k > 0 && k < 0.85;
              const rx = (k >= 0.85 ? W * 0.06 : W * 0.2 + Math.sin(k * Math.PI * 10) * W * 0.07 * (rubbing ? 1 : 0)), ry = H * 0.44, rw = W * 0.46, rh = H * 0.15;
              g.fillStyle = '#fef3c7'; g.strokeStyle = '#d6a75a'; g.lineWidth = 3; g.beginPath(); g.roundRect(wx, wy, ww, wh, 22); g.fill(); g.stroke();
              for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(180,140,80,.35)'; g.beginPath(); g.arc(wx + 18 + (i * 37) % (ww - 30), wy + 16 + (i * 53) % (wh - 26), 6, 0, 4); g.stroke(); }
              g.fillStyle = 'rgba(56,189,248,.85)'; g.strokeStyle = '#0369a1'; g.beginPath(); g.roundRect(rx, ry, rw, rh, 6); g.fill(); g.stroke();
              for (let i = 0; i < 12; i++) { g.fillStyle = '#0369a1'; g.fillRect(rx + 10 + i * (rw - 20) / 12, ry, 2, i % 2 ? 7 : 12); }
              label(g, 'مسطرة بلاستيكية', rx + rw / 2, ry - 8); label(g, 'قطعة صوف', wx + ww / 2, wy + wh + 20);
              const wp = grid(wx + 10, wy + 10, ww - 20, wh - 20, 6, 2), wn = grid(wx + 22, wy + 22, ww - 44, wh - 30, 6, 2);
              const rp = grid(rx + 6, ry + 4, rw - 12, rh - 8, 5, 1), rn = grid(rx + 6, ry + 4, rw - 12, rh - 8, 9, 1);
              wp.forEach(([x, y]) => dot(g, x, y, 1)); rp.forEach(([x, y]) => dot(g, x, y - 7, 1, 7));
              const moved = [0, 1, 2].map(i => ease((k - 0.15 - i * 0.18) / 0.22));
              rn.slice(0, 5).forEach(([x, y]) => dot(g, x, y + 7, -1, 7));
              wn.forEach(([x, y], i) => {
                if (i < 3) { const [tx, ty] = rn[5 + i]; dot(g, lerp(x, tx, moved[i]), lerp(y, ty + 7, moved[i]), -1, moved[i] > 0.99 ? 7 : 8); }
                else dot(g, x, y, -1);
              });
              const m = moved.filter(v => v > 0.99).length;
              r1.set('المسطرة: ' + state(5, 5 + m)); r2.set('الصوف: ' + state(6, 6 - m));
            } else {
              const sx = W * 0.66, sy = H * 0.48, R = Math.min(W, H) * 0.2;
              const rw = W * 0.38, rh = H * 0.11;
              let rodX; const contact = mode === 'contact';
              if (contact) rodX = k < 0.4 ? lerp(W * 0.02, sx - R - rw + 6, ease(k / 0.4)) : k < 0.62 ? sx - R - rw + 6 : lerp(sx - R - rw + 6, W * 0.02, ease((k - 0.62) / 0.38));
              else rodX = lerp(W * 0.02, sx - R - rw - 26, ease(k / 0.5));
              const approach = contact ? 0 : ease(k / 0.5);
              const shift = contact ? 0 : approach * R * 0.1; // the sphere leans toward the rod (attraction)
              const cx = sx - shift;
              g.strokeStyle = '#475569'; g.lineWidth = 5; g.beginPath(); g.moveTo(sx, H - 24); g.lineTo(cx, sy + R); g.stroke();
              const gr = g.createRadialGradient(cx - R * 0.3, sy - R * 0.3, 4, cx, sy, R); gr.addColorStop(0, '#f1f5f9'); gr.addColorStop(1, '#94a3b8');
              g.fillStyle = gr; g.strokeStyle = '#475569'; g.lineWidth = 3; g.beginPath(); g.arc(cx, sy, R, 0, 7); g.fill(); g.stroke();
              label(g, 'كرة معدنية متعادلة على حامل عازل', sx, H - 32, '#334155', 13);
              g.fillStyle = 'rgba(56,189,248,.85)'; g.strokeStyle = '#0369a1'; g.beginPath(); g.roundRect(rodX, sy - rh / 2, rw, rh, 6); g.fill(); g.stroke();
              label(g, 'مسطرة سالبة الشحنة', rodX + rw / 2, sy - rh / 2 - 8);
              const rp = grid(rodX + 6, sy - rh / 2 + 3, rw - 12, rh - 6, 5, 1), rn = grid(rodX + 6, sy - rh / 2 + 3, rw - 12, rh - 6, 9, 1);
              rp.forEach(([x, y]) => dot(g, x, y - 6, 1, 6));
              const ang = i => (i / 6) * Math.PI * 2 + 0.3;
              const sp = Array.from({ length: 6 }, (_, i) => [cx + Math.cos(ang(i)) * R * 0.62, sy + Math.sin(ang(i)) * R * 0.62]);
              sp.forEach(([x, y]) => dot(g, x, y, 1));
              const tr = contact ? [0, 1].map(i => ease((k - 0.42 - i * 0.07) / 0.12)) : [0, 0];
              rn.forEach(([x, y], i) => {
                if (contact && i >= 7) { const j = i - 7, t = tr[j]; const tx = cx - R * 0.15 + j * R * 0.3, ty = sy + R * 0.2; dot(g, lerp(x, tx, t), lerp(y + 6, ty, t), -1, 6 + t * 2); }
                else dot(g, x, y + 6, -1, 6);
              });
              Array.from({ length: 6 }, (_, i) => {
                const hx = cx + Math.cos(ang(i) + 0.5) * R * 0.38, hy = sy + Math.sin(ang(i) + 0.5) * R * 0.38;
                const fx = cx + R * 0.55 + (i % 2) * R * 0.15, fy = sy + (i - 2.5) * R * 0.25;
                dot(g, lerp(hx, fx, approach), lerp(hy, fy, approach), -1);
              });
              if (!contact && approach > 0.6) {
                label(g, 'جهة موجبة', cx - R * 0.75, sy - R - 10, POS); label(g, 'جهة سالبة', cx + R * 0.75, sy - R - 10, NEG);
              }
              const m = contact ? tr.filter(v => v > 0.99).length : 0;
              r1.set('المسطرة: ' + state(5, 9 - m));
              r2.set(contact ? 'الكرة: ' + state(6, 6 + m) : (approach > 0.6 ? 'الكرة: متعادلة كلياً لكن شحناتها أُعيد ترتيبها' : 'الكرة: ' + state(6, 6)));
            }
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('ch-charging', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'conductors', title: 'موصل أم عازل؟', icon: 'link', activity: 'ch-conductors',
    intro: 'صِل كرة مشحونة بكرة متعادلة بقضيب من مادة مختلفة في كل مرة، وراقب: هل تنتقل الإلكترونات عبر المادة؟',
    mount(el, ctx) {
      const MATS = [
        { id: 'copper', name: 'سلك نحاس', color: '#d97706', cond: true },
        { id: 'iron', name: 'مشبك حديد', color: '#94a3b8', cond: true },
        { id: 'plastic', name: 'مسطرة بلاستيك', color: '#38bdf8', cond: false },
        { id: 'wood', name: 'قطعة خشب', color: '#a16207', cond: false },
        { id: 'eraser', name: 'ممحاة', color: '#f472b6', cond: false },
        { id: 'cotton', name: 'حبل قطن', color: '#e7e5e4', cond: false },
      ];
      const inq = inquiry(el, {
        title: 'الموصلات والعوازل الكهربائية',
        mission: 'بعض المواد تسمح بمرور الشحنات الكهربائية (الإلكترونات) بداخلها، وبعضها لا يسمح. اختبر ست مواد وصنّفها.',
        predict: { q: 'ماذا تتوقع أن يحدث للإلكترونات عند الوصل بقضيب من البلاستيك؟', o: ['تنتقل بسهولة إلى الكرة الأخرى', 'لا تنتقل', 'تختفي'], a: 1 },
        instructions: 'اختر المادة ثم اضغط «صِل». اختبر أربع مواد على الأقل، منها النحاس والبلاستيك، وراقب مؤشر شحنة الكرة الثانية.',
        explain: { q: 'لماذا تُصنع أسلاك الكهرباء من النحاس وتُغطى بالبلاستيك؟', o: ['النحاس عازل والبلاستيك موصل', 'النحاس موصل جيد يسمح بمرور الشحنات، والبلاستيك عازل يحمينا', 'كلاهما موصل', 'لأن البلاستيك يزيد التيار'], a: 1, ex: 'النحاس من الموصلات الكهربائية، والبلاستيك من العوازل، لذلك يُغطّى به السلك للحماية.' },
        conclude: { q: 'المواد التي لا تسمح بمرور الشحنات الكهربائية بداخلها تسمى:', o: ['الموصلات', 'العوازل', 'الشحنات', 'المجالات'], a: 1, ex: 'العوازل الكهربائية: مواد لا تسمح بمرور الإلكترونات بداخلها مثل البلاستيك والخشب. الموصلات: تسمح بمرورها مثل النحاس والحديد.' },
        mountSim(simEl, api) {
          let m = MATS[0], k = 0, playing = false;
          const results = new Map();
          const rM = readout('المادة', m.name), rR = readout('النتيجة', '—');
          const table = h('div', { class: 'chip-row' });
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rM, rR));
          const sM = seg(MATS.map(x => [x.id, x.name]), m.id, v => { m = MATS.find(x => x.id === v); k = 0; playing = false; rM.set(m.name); rR.set('—'); });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'المادة الواصلة'), sM),
            h('button', { class: 'btn primary', onclick: () => { k = 0; playing = true; } }, icon('link', 18), 'صِل'), h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'نتائجك'), table)));
          function paintTable() { table.replaceChildren(...[...results].map(([id, ok]) => h('span', { class: 'pick ' + (ok ? 'ok' : 'no') }, MATS.find(x => x.id === id).name + (ok ? ': موصل' : ': عازل')))); }
          function finish() {
            results.set(m.id, m.cond); paintTable();
            rR.set(m.cond ? 'انتقلت الإلكترونات ← موصل' : 'لم تنتقل الإلكترونات ← عازل'); rR.classList.toggle('good', m.cond);
            if (!api.locked && results.size >= 4 && results.has('copper') && results.has('plastic')) {
              const c = [...results].filter(([, v]) => v).map(([id]) => MATS.find(x => x.id === id).name).join('، ');
              const n = [...results].filter(([, v]) => !v).map(([id]) => MATS.find(x => x.id === id).name).join('، ');
              api.observed(`سمحت بمرور الإلكترونات (موصلات): ${c || '—'}. لم تسمح بمرورها (عوازل): ${n || '—'}.`);
            }
          }
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            if (playing) { k = Math.min(1, k + dt / 2.6); if (k >= 1) { playing = false; finish(); } }
            bg(g, W, H);
            const R = Math.min(W * 0.13, H * 0.22), y = H * 0.46, x1 = W * 0.2, x2 = W * 0.8;
            g.fillStyle = '#cbd5e1'; g.fillRect(0, H - 22, W, 22);
            [x1, x2].forEach(x => { g.strokeStyle = '#64748b'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y + R); g.lineTo(x, H - 22); g.stroke(); });
            const link = ease(k / 0.25);
            const rx1 = x1 + R - 4, rx2 = lerp(x1 + R, x2 - R + 4, link);
            g.fillStyle = m.color; g.strokeStyle = '#334155'; g.lineWidth = 2; g.beginPath(); g.roundRect(rx1, y - 9, rx2 - rx1, 18, 8); g.fill(); g.stroke();
            [x1, x2].forEach(x => { const gr = g.createRadialGradient(x - R * 0.3, y - R * 0.3, 3, x, y, R); gr.addColorStop(0, '#f8fafc'); gr.addColorStop(1, '#94a3b8'); g.fillStyle = gr; g.strokeStyle = '#475569'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.stroke(); });
            const flow = m.cond ? ease((k - 0.3) / 0.6) : 0;
            const extra = 6, moved = Math.round(extra / 2 * flow);
            for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; dot(g, x1 + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5, 1, 7); dot(g, x2 + Math.cos(a) * R * 0.5, y + Math.sin(a) * R * 0.5, 1, 7); }
            for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + 0.6; dot(g, x1 + Math.cos(a) * R * 0.3, y + Math.sin(a) * R * 0.3, -1, 7); dot(g, x2 + Math.cos(a) * R * 0.3, y + Math.sin(a) * R * 0.3, -1, 7); }
            for (let i = 0; i < extra; i++) {
              const a = i / extra * 6.28 + 0.2, hx = x1 + Math.cos(a) * R * 0.78, hy = y + Math.sin(a) * R * 0.78;
              if (i < 3 && m.cond) {
                const t = ease((flow * 3) - i * 0.6);
                const tx = x2 + Math.cos(a + 1) * R * 0.78, ty = y + Math.sin(a + 1) * R * 0.78;
                const px = t < 0.5 ? lerp(hx, x2 - R, t * 2) : lerp(x2 - R, tx, (t - 0.5) * 2), py = t < 0.5 ? lerp(hy, y, t * 2) : lerp(y, ty, (t - 0.5) * 2);
                dot(g, px, py, -1, 7);
              } else if (i < 3 && !m.cond && playing && k > 0.3) {
                const wob = Math.sin(k * 40 + i) * 3; dot(g, hx + 8 + wob, hy, -1, 7);
              } else dot(g, hx, hy, -1, 7);
            }
            label(g, 'كرة سالبة الشحنة', x1, y - R - 12); label(g, 'كرة متعادلة', x2, y - R - 12);
            label(g, m.name, (x1 + x2) / 2, y + 34, '#334155', 14);
            if (k >= 1) label(g, m.cond ? `أصبحت الكرة الثانية سالبة (${moved} إلكترونات إضافية)` : 'بقيت الإلكترونات في الكرة الأولى', W / 2, H * 0.14, m.cond ? '#15803d' : '#b91c1c', 15);
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('ch-conductors', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'lightning', title: 'البرق والصاعقة', icon: 'shield', activity: 'ch-lightning',
    intro: 'تتراكم الشحنات في السحب حتى يحدث تفريغ كهربائي. جرّب التفريغ بين سحابتين، ثم بين السحابة والأرض مع مانعة الصواعق وبدونها.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'التفريغ الكهربائي ومانعة الصواعق',
        mission: 'الكهرباء الساكنة عدم توازن في كمية الشحنات، والتفريغ الكهربائي انتقال شحنة ساكنة من مكان لآخر. اكتشف الفرق بين البرق والصاعقة، وكيف تحمي مانعة الصواعق المبنى.',
        predict: { q: 'إذا ضربت صاعقة مبنى مزوداً بمانعة صواعق، أين تذهب الشحنات؟', o: ['تبقى في المبنى', 'تُفرَّغ في الأرض عبر سلك المانعة', 'تعود إلى السحابة'], a: 1 },
        instructions: 'اختر نوع التفريغ، ثم اضغط «اشحن السحابة» وانتظر حتى تكتمل الشحنة. جرّب: بين سحابتين، ثم بين السحابة والأرض بدون مانعة، ثم مع مانعة الصواعق.',
        explain: { q: 'ما الفرق بين البرق والصاعقة؟', o: ['لا فرق بينهما', 'البرق تفريغ بين سحابتين مختلفتين، والصاعقة تفريغ بين السحابة والأرض', 'البرق بين السحابة والأرض، والصاعقة بين سحابتين', 'البرق صوت والصاعقة ضوء'], a: 1, ex: 'البرق: شرارة ضخمة بسبب التفريغ بين سحابتين مختلفتين. الصاعقة: شرارة بسبب التفريغ بين السحابة والأرض.' },
        conclude: { q: 'أثناء عاصفة رعدية، أي تصرف هو الأكثر أماناً؟', o: ['الوقوف تحت شجرة عالية', 'الاحتماء في بناية مغلقة وعدم لمس السطوح المعدنية', 'الوقوف في مكان مرتفع مكشوف', 'الإمساك بعمود معدني'], a: 1, ex: 'من طرق الوقاية من الصواعق: البحث عن ملجأ في بناية مغلقة، وعدم لمس السطوح المعدنية.' },
        mountSim(simEl, api) {
          let type = 'ground', rod = false, charge = 0, charging = false;
          const seen = { cloud: false, rod: false, norod: false };
          const rC = readout('شحنة السحابة', '0%'), rT = readout('نوع التفريغ', '—'), rB = readout('حالة المبنى', 'آمن');
          const stageHost = h('div', { class: 'sim-stage tall' }, h('div', { class: 'readouts row' }, rC, rT, rB));
          const sType = seg([['cloud', 'بين سحابتين'], ['ground', 'بين السحابة والأرض']], type, v => { type = v; });
          const sRod = seg([['off', 'بدون مانعة صواعق'], ['on', 'مع مانعة صواعق']], 'off', v => { rod = v === 'on'; rodG.visible = rod; });
          const bCharge = h('button', { class: 'btn primary', onclick: () => { if (!charging) { charge = 0; charging = true; rT.set('…'); } } }, icon('bolt', 18), 'اشحن السحابة');
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl' }, h('label', {}, 'نوع التفريغ'), sType), h('div', { class: 'ctl' }, h('label', {}, 'المبنى'), sRod), bCharge));
          const st = createStage(stageHost, { camera: [2.8, 5.4, 18.5], target: [2.8, 4.6, 0], groundY: 0, labels: false, maxPolar: Math.PI * 0.52, minDist: 8, maxDist: 26, background: '#1e293b', envIntensity: 0.5 });
          st.scene.fog = new THREE.Fog('#1e293b', 18, 40);
          const ground = new THREE.Mesh(new THREE.BoxGeometry(22, 0.3, 10), texMat(grassTex('#3f6212'), { roughness: 0.95, bumpScale: 2, repeat: [5, 2.5] })); ground.position.y = -0.15; ground.receiveShadow = true; st.add(ground);
          const bldg = new THREE.Group(); bldg.position.set(0, 0, 0); st.add(bldg);
          const wallMat = texMat(concreteTex('#e2e8f0', { panels: 4 }), { roughness: 0.75, bumpScale: 1.2 });
          const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 2.2), wallMat); body.position.y = 1.8; body.castShadow = true; bldg.add(body);
          const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.2, 2.4), texMat(concreteTex('#64748b'), { roughness: 0.8 })); roof.position.y = 3.7; bldg.add(roof);
          const frameM = mat('#334155', { roughness: 0.4 });
          const door = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 0.06), texMat(woodTex('#6b4226'), { roughness: 0.5 })); door.position.set(0, 0.5, 1.12); bldg.add(door);
          const winMat = mat('#0ea5e9', { emissive: '#0c4a6e', emissiveIntensity: 0.4 });
          for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) { if (r === 0) continue; const w = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.05), winMat); w.position.set(-0.55 + c * 1.1, 0.9 + r * 1.05, 1.11); const fr = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.65, 0.03), frameM); fr.position.set(w.position.x, w.position.y, 1.1); const sill = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.12), frameM); sill.position.set(w.position.x, w.position.y - 0.33, 1.14); bldg.add(fr, w, sill); }
          const rodG = new THREE.Group(); rodG.visible = false; bldg.add(rodG);
          const copper = metalMat('#d97706', 0.3);
          const rodM = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.3, 12), copper); rodM.position.set(0.9, 4.45, 0.9);
          const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 12), copper); tip.position.set(0.9, 5.25, 0.9);
          const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 5.2, 8), copper); wire.position.set(1.26, 2.4, 1.15);
          const plate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.7), copper); plate.position.set(1.26, -0.12, 1.15);
          rodG.add(rodM, tip, wire, plate);
          const rodTag = textSprite('مانعة الصواعق (نحاس)', { scale: 0.22 }); rodTag.position.set(2.4, 5.2, 1); rodG.add(rodTag);
          const groundTag = textSprite('التأريض', { scale: 0.22 }); groundTag.position.set(2.3, 0.3, 1.2); rodG.add(groundTag);
          const cloud = (x, y, z, s) => {
            const g = new THREE.Group(); const cm = mat('#9ca3af', { roughness: 1, clearcoat: 0, sheen: 0.6, sheenColor: new THREE.Color('#e2e8f0') }), dm = mat('#475569', { roughness: 1, clearcoat: 0 });
            [[0, 0, 0, 1], [1, 0.15, 0.1, 0.8], [-1, 0.1, -0.1, 0.85], [0.4, 0.55, 0, 0.75], [-0.5, 0.5, 0.2, 0.7], [1.8, -0.1, 0, 0.6], [-1.8, -0.05, 0, 0.6], [1.2, 0.5, -0.3, 0.6], [-1.3, 0.45, 0.3, 0.55], [0.1, 0.25, 0.6, 0.7], [0.6, 0.1, -0.6, 0.7]].forEach(([a, b, c, r], i) => { const m = new THREE.Mesh(wobble(new THREE.SphereGeometry(r, 28, 18), r * 0.08, 4, i + 1), cm); m.position.set(a, b, c); m.scale.y = 0.75; g.add(m); });
            const base = new THREE.Mesh(wobble(new THREE.SphereGeometry(1, 32, 16), 0.06, 3, 7), dm); base.scale.set(2.4, 0.4, 1.1); base.position.y = -0.35; g.add(base);
            g.position.set(x, y, z); g.scale.setScalar(s); st.add(g); return g;
          };
          const cA = cloud(0.3, 7.4, 0, 1.15), cB = cloud(7.2, 8.2, -1.5, 1);
          const negs = [], poss = [], gnd = [];
          for (let i = 0; i < 10; i++) { const s = textSprite('−', { bg: false, color: '#93c5fd', scale: 0.5, size: 72 }); s.position.set(-1.6 + (i % 5) * 0.85, 6.65 - Math.floor(i / 5) * 0.35, 1.1); st.add(s); negs.push(s); }
          for (let i = 0; i < 6; i++) { const s = textSprite('+', { bg: false, color: '#fca5a5', scale: 0.45, size: 72 }); s.position.set(5.9 + (i % 3) * 0.9, 9 - Math.floor(i / 3) * 0.35, -0.4); st.add(s); poss.push(s); }
          for (let i = 0; i < 8; i++) { const s = textSprite('+', { bg: false, color: '#fca5a5', scale: 0.4, size: 72 }); s.position.set(-3.2 + i * 0.9, 0.25, 2.2); st.add(s); gnd.push(s); }
          const flash = new THREE.PointLight('#dbeafe', 0, 40); flash.position.set(1, 6, 3); st.add(flash);
          let bolt = null, boltT = 0, pulse = null;
          function jag(a, b, n, amp) {
            const path = new THREE.CurvePath(); let prev = a.clone();
            for (let i = 1; i <= n; i++) {
              const p = a.clone().lerp(b, i / n);
              if (i < n) { p.x += (Math.random() - 0.5) * amp; p.z += (Math.random() - 0.5) * amp * 0.5; p.y += (Math.random() - 0.5) * amp * 0.3; }
              path.add(new THREE.LineCurve3(prev, p)); prev = p;
            }
            return path;
          }
          function makeBolt(a, b) {
            const g = new THREE.Group(); const path = jag(a, b, 12, 0.9);
            g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 96, 0.06, 6, false), new THREE.MeshBasicMaterial({ color: '#fefce8' })));
            g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 96, 0.22, 8, false), new THREE.MeshBasicMaterial({ color: '#a5b4fc', transparent: true, opacity: 0.35, depthWrite: false })));
            const mid = path.getPoint(0.4); const br = jag(mid, mid.clone().add(new THREE.Vector3(1.4, -1.6, 0.3)), 5, 0.5);
            g.add(new THREE.Mesh(new THREE.TubeGeometry(br, 30, 0.035, 5, false), new THREE.MeshBasicMaterial({ color: '#e0e7ff' })));
            return g;
          }
          function disposeObj(o) { o.traverse(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); o.parent?.remove(o); }
          function discharge() {
            const from = new THREE.Vector3(0.3, 6.6, 0.6);
            let to, kind;
            if (type === 'cloud') { to = new THREE.Vector3(6.6, 7.8, -1); kind = 'cloud'; }
            else if (rod) { to = new THREE.Vector3(0.9, 5.4, 0.9); kind = 'rod'; }
            else { to = new THREE.Vector3(-0.6, 3.82, 0.6); kind = 'norod'; }
            bolt = makeBolt(from, to); st.add(bolt); boltT = 0;
            seen[kind] = true;
            rT.set(kind === 'cloud' ? 'برق (بين سحابتين)' : 'صاعقة (بين السحابة والأرض)');
            if (kind === 'rod') {
              rB.set('آمن ✓ الشحنات فُرّغت في الأرض'); rB.classList.add('good'); rB.classList.remove('bad');
              const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshBasicMaterial({ color: '#fde047' })); st.add(p); pulse = { m: p, t: 0 };
            } else if (kind === 'norod') {
              rB.set('خطر! الصاعقة أصابت المبنى'); rB.classList.add('bad'); rB.classList.remove('good');
              roof.material.emissive.set('#ef4444'); roof.material.emissiveIntensity = 2;
            } else { rB.set('آمن'); rB.classList.remove('bad', 'good'); }
            if (!api.locked && seen.cloud && seen.rod && seen.norod)
              api.observed('عند التفريغ بين السحابتين ظهر البرق. عند التفريغ بين السحابة والأرض حدثت صاعقة: بدون مانعة أصابت سطح المبنى، ومع مانعة الصواعق ضربت القضيب النحاسي المدبب وانتقلت الشحنات عبر السلك إلى الأرض (التأريض) فبقي المبنى آمناً.');
            else if (!api.locked) toast('جرّب حالة أخرى من حالات التفريغ.', 'info', 2200);
          }
          const off = st.onFrame(dt => {
            if (charging) { charge = Math.min(1, charge + dt / 2.5); if (charge >= 1) { charging = false; discharge(); charge = 0; } }
            rC.set(Math.round(charge * 100) + '%');
            negs.forEach((s, i) => (s.visible = charge > i / 10 || (bolt && boltT < 0.05)));
            poss.forEach((s, i) => (s.visible = type === 'cloud' && charge > i / 6));
            gnd.forEach((s, i) => (s.visible = type === 'ground' && charge > 0.3 + i / 14));
            if (bolt) {
              boltT += dt; const fl = boltT < 0.5 ? (Math.sin(boltT * 60) > -0.2 ? 1 : 0.2) : 0;
              bolt.visible = fl > 0.5; flash.intensity = fl * 60;
              if (boltT > 0.65) { disposeObj(bolt); bolt = null; flash.intensity = 0; }
            }
            if (pulse) {
              pulse.t += dt / 1.1; const t = Math.min(1, pulse.t);
              const pts = [[0.9, 5.3, 0.9], [1.26, 4.9, 1.15], [1.26, -0.1, 1.15]];
              const seg2 = t < 0.15 ? 0 : 1, lt = seg2 === 0 ? t / 0.15 : (t - 0.15) / 0.85;
              const a = pts[seg2], b = pts[seg2 + 1]; pulse.m.position.set(lerp(a[0], b[0], lt), lerp(a[1], b[1], lt), lerp(a[2], b[2], lt));
              if (pulse.t >= 1.3) { disposeObj(pulse.m); pulse = null; }
            }
            const e = roof.material.emissiveIntensity; if (e > 0) { roof.material.emissiveIntensity = Math.max(0, e - dt * 0.8); }
          });
          return () => { off(); st.dispose(); };
        },
        onDone: s => ctx.complete('ch-lightning', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'terms', title: 'مطابقة المصطلحات', icon: 'puzzle', activity: 'ch-terms',
    mount(el, ctx) {
      match(el, {
        title: 'صِل المصطلح بتعريفه',
        pairs: [
          { a: 'الجسم المتعادل', b: 'يتساوى فيه عدد البروتونات مع عدد الإلكترونات' },
          { a: 'التنافر', b: 'قوة كهربائية بين شحنتين متشابهتين' },
          { a: 'التجاذب', b: 'قوة كهربائية بين شحنتين مختلفتين' },
          { a: 'الموصلات', b: 'مواد تسمح بمرور الإلكترونات مثل النحاس' },
          { a: 'العوازل', b: 'مواد لا تسمح بمرور الإلكترونات مثل البلاستيك' },
          { a: 'الشحن بالتلامس', b: 'انتقال نفس شحنة الجسم المشحون إلى جسم غير مشحون' },
          { a: 'الكهرباء الساكنة', b: 'عدم توازن كمية الشحنات الموجبة والسالبة في جسم' },
          { a: 'التأريض', b: 'تفريغ الشحنات في الأرض عبر سلك موصل' },
        ],
        onDone: s => ctx.complete('ch-terms', s),
      });
    },
  },
];
