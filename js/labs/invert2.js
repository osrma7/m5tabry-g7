// =====================================================================
// الدرس 7-2: الرخويات والديدان الحلقية والمفصليات وشوكيات الجلد — مختبر اللافقاريات المتقدم
// المرجع: المذكرة ص 15–20
// =====================================================================
import * as THREE from 'three';
import { createExplorer } from '../core/explorer.js';
import { mat, glassMat, organic, rng } from '../core/stage.js';
import { lathe, tubeThrough, scatter, eye, cutZ } from '../core/fauna.js';
import { inquiry, classify } from '../core/activities.js';
import { h, icon, toast } from '../core/ui.js';
import { seg, readout, canvas2d } from '../core/sim.js';
import { speciesSection } from './zoo/gallery.js';
import { MODELS as ZOO_A, INFO as INFO_A } from './zoo/inv2a.js';
import { MODELS as ZOO_B, INFO as INFO_B } from './zoo/inv2b.js';
import { skinMat, spotsTex, skinTex, ringsTex, furTex, canvasTex as ctex } from './zoo/kit.js';
// خامة صدفة الحلزون: خطوط نمو عرضية + شريط حلزوني داكن (u على طول الأنبوب، v حوله)
const shellTex = () => ctex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#c99055'); g.addColorStop(0.5, '#8f5527'); g.addColorStop(1, '#4a2810'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = i / 260 * w + Math.sin(i) * 2; c.strokeStyle = `rgba(80,40,10,${0.08 + (i % 7 === 0 ? 0.25 : 0.05)})`; c.lineWidth = i % 7 === 0 ? 2 : 1; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 3, h); c.stroke(); } for (const [y, t, a] of [[0.3, 14, 0.55], [0.55, 6, 0.35], [0.72, 18, 0.5]]) { c.fillStyle = `rgba(74,35,10,${a})`; c.fillRect(0, y * h, w, t); } });

const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));

const INFO = {
  sn_shell: { name: 'الصدفة', func: 'معظم الرخويات تحتوي على صدفة تحمي جسمها الطري.' },
  sn_foot: { name: 'القدم العضلية', func: 'قدم عضلية قوية كبيرة تستخدمها الرخويات في الحركة.' },
  sn_mantle: { name: 'العباءة', func: 'غشاء نسيجي رقيق يغلّف جسم الرخويات، وبينه وبين الجسم الطري تجويف يحتوي على الخياشيم أو الرئة.' },
  sn_head: { name: 'الرأس وقرون الاستشعار', func: 'تحمل العيون في أطراف قرني الاستشعار الطويلين. الحلزون من الرخويات ذات الجهاز الدوري المفتوح.' },
  ew_skin: { name: 'الجلد الرطب والحلقات', func: 'جسم مكون من أكثر من 100 حلقة، والجلد مغطى بطبقة رقيقة من المخاط يحدث من خلالها تبادل الغازات (التنفس)؛ والمخاط يحافظ على رطوبتها.' },
  ew_setae: { name: 'الأشواك', func: 'في كل حلقة أشواك تستخدمها الدودة في تثبيت نفسها أثناء الحركة.' },
  ew_mouth: { name: 'الفم', func: 'تندفع الدودة في التربة ملتهمة التراب بما فيه من مواد عضوية.' },
  ew_crop: { name: 'الحوصلة', func: 'يُخزَّن فيها التراب المبتلع.' },
  ew_gizzard: { name: 'القانصة', func: 'عضو عضلي يُطحن فيه التراب والطعام.' },
  ew_gut: { name: 'الأمعاء', func: 'يُهضم فيها الطعام ويُنقل إلى الدم.' },
  ew_anus: { name: 'فتحة الشرج', func: 'تُدفع منها التربة والفضلات إلى خارج الجسم.' },
  gh_head: { name: 'الرأس', func: 'يحمل قرني الاستشعار والعيون وأجزاء الفم.' },
  gh_ant: { name: 'قرنا الاستشعار', func: 'للحشرة قرنا استشعار (زوج واحد) على الرأس.' },
  gh_thorax: { name: 'الصدر', func: 'تتصل به ستة أرجل مفصلية وزوج أو زوجان من الأجنحة.' },
  gh_legs: { name: 'الأرجل المفصلية (ستة)', func: 'زوائد مفصلية؛ ثلاثة أزواج من الأرجل تتصل بالصدر.' },
  gh_wings: { name: 'الأجنحة', func: 'للحشرات زوج أو زوجان من الأجنحة متصلة بالصدر.' },
  gh_abd: { name: 'البطن والهيكل الخارجي', func: 'الهيكل الخارجي يدعم الجسم ويحميه ويقلل فقد الماء؛ ويُستبدل بالانسلاخ عند النمو.' },
  gh_spir: { name: 'الثغور التنفسية', func: 'فتحات تدخل الأكسجين إلى أنسجة الحشرة مباشرة.' },
  sp_ceph: { name: 'الرأس صدر', func: 'في العنكبوتيات يندمج الرأس مع الصدر، وتتصل به أربعة أزواج من الأرجل المفصلية.' },
  sp_abd: { name: 'البطن', func: 'الجزء الخلفي من جسم العنكبوت؛ العنكبوتيات لا تحمل أجنحة.' },
  sp_legs: { name: 'الأرجل (أربعة أزواج)', func: 'ثمانية أرجل مفصلية؛ ولهذا لا يعد العنكبوت حشرة.' },
  sp_fangs: { name: 'الأنياب', func: 'تستخدمها العناكب لاصطياد فرائسها.' },
  sp_spin: { name: 'مغازل الحرير', func: 'تنسج منها العناكب شبكاتها.' },
  sf_arm: { name: 'الأذرع', func: 'نجم البحر متماثل شعاعياً؛ أذرعه موزعة حول قرص مركزي.' },
  sf_spines: { name: 'الأشواك', func: 'لشوكيات الجلد أشواك ذات أطوال مختلفة، وهيكلها الداخلي صفائح شبه عظمية.' },
  sf_feet: { name: 'الأقدام الأنبوبية', func: 'تتحرك شوكيات الجلد بواسطة الأقدام الأنبوبية (انظر أسفل الذراع).' },
  sf_disc: { name: 'القرص المركزي', func: 'ليس لشوكيات الجلد رأس أو دماغ، ولها جهاز عصبي بسيط.' },
  sf_regen: { name: 'ذراع يتجدد', func: 'لبعض شوكيات الجلد القدرة على التجدد مثل نجم البحر: ينمو الذراع المفقود من جديد.' },
};

// ------------------------------------------------------------------ models
function snail() {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * Math.PI * 5.2, r = 0.95 * Math.pow(1 - t, 1.2) + 0.05; pts.push(new THREE.Vector3(Math.cos(a) * r * 0.9, 1.0 + Math.sin(a) * r * 0.9, t * 0.6 - 0.3)); }
  const shell = tubeThrough(pts, 0.55, '#b45309', { taper: 0.95, seg: 160, radial: 20, material: skinMat('#ffffff', shellTex(), { roughness: 0.32, clearcoat: 1, bumpScale: 1.5 }) });
  const footProf = []; for (let i = 0; i <= 20; i++) { const y = -2 + i / 20 * 4.1; footProf.push([0.42 * Math.pow(Math.sin(Math.PI * Math.min(0.97, Math.max(0.03, i / 20))), 0.5), y]); }
  const slimeM = skinMat('#ffffff', skinTex('#a17a5a', { n: 4000, size: 3, wrinkle: true, dark: 'rgba(90,60,30,.16)' }), { roughness: 0.25, clearcoat: 1, bumpScale: 2.5, sheen: 0.4, sheenColor: '#fff7ed' });
  const foot = new THREE.Mesh(lathe(footProf, 32), slimeM); foot.rotation.z = Math.PI / 2; foot.scale.set(1, 1, 0.6); foot.position.set(0.2, 0, 0); foot.scale.z = 0.7;
  foot.geometry.scale(1, 1, 1);
  const mantle = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.12, 12, 32), mat('#e7c8a8', { roughness: 0.5 })); mantle.position.set(0.15, 0.48, -0.05); mantle.rotation.y = Math.PI / 2; mantle.rotation.x = 0.3;
  const head = new THREE.Group(); head.position.set(-1.9, 0.15, 0);
  const hb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 16), slimeM); hb.scale.set(1.2, 0.9, 0.9); head.add(hb);
  for (const z of [-0.15, 0.15]) {
    const st = tubeThrough([[-0.1, 0.2, z], [-0.3, 0.6, z * 2], [-0.4, 0.95, z * 2.6]], 0.05, '#d6b89a', { taper: 0.3, seg: 12, material: slimeM }); head.add(st);
    const e = eye(0.06); e.position.set(-0.4, 0.98, z * 2.6); e.rotation.y = -Math.PI / 2; head.add(e);
    head.add(tubeThrough([[-0.25, -0.05, z], [-0.45, 0.05, z * 1.6], [-0.55, 0.1, z * 1.8]], 0.03, '#d6b89a', { taper: 0.4, seg: 10 }));
  }
  g.add(shell, foot, mantle, head); g.position.y = -0.6;
  return { g, shell, foot, mantle, head };
}
function earthworm() {
  const g = new THREE.Group(); g.rotation.z = Math.PI / 2;
  const L = 6.4, N = 60, prof = [];
  for (let i = 0; i <= 360; i++) { const t = i / 360, y = -L / 2 + t * L; const env = 0.3 * Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, t))), 0.35); prof.push([env * (0.94 + 0.06 * Math.cos(t * N * Math.PI * 2)), y]); }
  const skin = new THREE.Mesh(lathe(prof, 40), skinMat('#ffffff', skinTex('#d98484', { n: 3000, size: 2, dark: 'rgba(127,29,29,.12)', light: 'rgba(255,228,230,.15)' }), { roughness: 0.18, clearcoat: 1, bumpScale: 1, sheen: 0.5, sheenColor: '#ffe4e6', side: THREE.DoubleSide }));
  const items = [];
  for (let i = 2; i < N - 2; i++) { const y = -L / 2 + (i + 0.5) / N * L; for (const a of [-0.5, 0.5, Math.PI - 0.5, Math.PI + 0.5]) items.push({ p: [Math.cos(a) * 0.29, y, Math.sin(a) * 0.29], n: new THREE.Vector3(Math.cos(a), -0.4, Math.sin(a)), s: 1 }); }
  const setae = scatter(new THREE.ConeGeometry(0.012, 0.07, 5), mat('#7f1d1d'), items);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 20), mat('#7f1d1d')); mouth.rotation.x = Math.PI / 2; mouth.position.y = L / 2 - 0.05;
  const crop = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), mat('#fbbf24', { roughness: 0.5 })); crop.scale.y = 1.6; crop.position.y = L / 2 - 1.1;
  const giz = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), mat('#b91c1c', { roughness: 0.4 })); giz.scale.y = 1.3; giz.position.y = L / 2 - 1.65;
  const gut = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, L - 2.3, 20), mat('#a16207', { roughness: 0.6 })); gut.position.y = -0.25 + (L / 2 - 1.9 - (L - 2.3) / 2) + 0.25;
  const gutTop = L / 2 - 1.9; gut.position.y = gutTop - (L - 2.3) / 2;
  const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 12), mat('#a16207')); fore.position.y = L / 2 - 0.5;
  const anus = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.015, 8, 16), mat('#7f1d1d')); anus.rotation.x = Math.PI / 2; anus.position.y = -L / 2 + 0.04;
  const gutG = new THREE.Group(); gutG.add(gut, fore);
  g.add(skin, setae, mouth, crop, giz, gutG, anus);
  return { g, skin, setae, mouth, crop, giz, gutG, anus };
}
function grasshopper() {
  const g = new THREE.Group(); g.position.y = 0.1;
  const green = skinMat('#ffffff', spotsTex('#5c9a0c', ['#3f6212', '#84cc16', '#a3a35a'], 700, [1, 4], { speck: true }), { roughness: 0.4, clearcoat: 0.7, bumpScale: 1.5 }), dark = mat('#3f6212', { roughness: 0.5 });
  const head = new THREE.Group(); head.position.set(-1.35, 0.35, 0);
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), green); hm.scale.set(0.95, 1.15, 0.85); head.add(hm);
  for (const z of [-0.2, 0.2]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mat('#78350f', { roughness: 0.2, clearcoat: 1 })); e.position.set(-0.08, 0.12, z); e.scale.set(0.8, 1.2, 0.6); head.add(e); }
  const ant = new THREE.Group();
  for (const z of [-0.08, 0.08]) ant.add(tubeThrough([[-1.55, 0.6, z], [-1.9, 1.2, z * 3], [-2.4, 1.5, z * 6]], 0.018, '#3f6212', { taper: 0.5, seg: 20 }));
  const thorax = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.7, 20), green); thorax.rotation.z = Math.PI / 2; thorax.position.set(-0.75, 0.3, 0);
  const abProf = []; for (let i = 0; i <= 40; i++) { const t = i / 40; abProf.push([0.3 * Math.pow(Math.sin(Math.PI * Math.min(0.98, 0.45 + t * 0.55)), 0.6) * (0.95 + 0.05 * Math.cos(t * 10 * Math.PI * 2)), t * 2.2]); }
  const abd = new THREE.Mesh(lathe(abProf, 28), skinMat('#ffffff', ringsTex('#7cbf14', 'rgba(54,83,20,.45)', 10, { stripe: 'rgba(250,250,210,.25)' }), { roughness: 0.45, clearcoat: 0.6, bumpScale: 1.5 })); abd.rotation.z = -Math.PI / 2; abd.position.set(-0.42, 0.28, 0);
  const sp = []; for (let i = 1; i < 9; i++) for (const z of [-1, 1]) sp.push({ p: [-0.4 + i * 0.22, 0.32, z * 0.27 * Math.sin(Math.PI * (0.5 + i / 20))], n: new THREE.Vector3(0, 0, z), s: 1 });
  const spir = scatter(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10), mat('#1c1917'), sp);
  const legs = new THREE.Group();
  for (const z of [-1, 1]) {
    legs.add(tubeThrough([[-0.95, 0.15, z * 0.2], [-1.1, -0.15, z * 0.45], [-1.2, -0.5, z * 0.55]], 0.035, '#4d7c0f', { seg: 16 }));
    legs.add(tubeThrough([[-0.65, 0.12, z * 0.22], [-0.6, -0.15, z * 0.5], [-0.55, -0.5, z * 0.6]], 0.035, '#4d7c0f', { seg: 16 }));
    legs.add(tubeThrough([[-0.4, 0.2, z * 0.25], [0.3, 0.85, z * 0.45], [0.95, 0.2, z * 0.5]], 0.07, '#4d7c0f', { taper: 0.4, seg: 24 }));
    legs.add(tubeThrough([[0.95, 0.2, z * 0.5], [0.5, -0.2, z * 0.55], [0.2, -0.5, z * 0.58]], 0.03, '#3f6212', { seg: 16 }));
  }
  const wings = new THREE.Group();
  const ws = new THREE.Shape(); ws.moveTo(0, 0); ws.quadraticCurveTo(1.1, 0.25, 2.1, 0.05); ws.quadraticCurveTo(1.1, -0.15, 0, -0.05);
  for (const z of [-1, 1]) { const w = new THREE.Mesh(new THREE.ShapeGeometry(ws, 24), glassMat('#a3a35a', 0.55, { side: THREE.DoubleSide })); w.rotation.x = Math.PI / 2; w.rotation.z = z * 0.08; w.position.set(-0.85, 0.62, z * 0.12); wings.add(w); }
  g.add(head, ant, thorax, abd, spir, legs, wings);
  return { g, head, ant, thorax, abd, spir, legs, wings };
}
function spider() {
  const g = new THREE.Group(); g.position.y = 0.2;
  const dark = skinMat('#ffffff', furTex('#2a2420', '#0f0d0b', '#6b5a48', { len: 5, n: 14000 }), { roughness: 0.75, clearcoat: 0.2, bumpScale: 2.5, sheen: 0.15, sheenColor: '#78716c' }), brown = skinMat('#ffffff', furTex('#3f3934', '#1c1917', '#6b5f53', { len: 4, n: 12000 }), { roughness: 0.6, clearcoat: 0.3, bumpScale: 2 });
  const legM = skinMat('#ffffff', ringsTex('#2e2925', 'rgba(5,4,3,.8)', 8, { stripe: 'rgba(168,150,130,.18)' }), { roughness: 0.55, clearcoat: 0.4 });
  const ceph = new THREE.Mesh(new THREE.SphereGeometry(0.45, 32, 24), brown); ceph.scale.set(1.1, 0.7, 0.95); ceph.position.x = -0.6;
  for (let i = 0; i < 4; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), mat('#020617', { roughness: 0.05, clearcoat: 1 })); e.position.set(-1.05, 0.18 + (i > 1 ? 0.07 : 0), (i % 2 ? 1 : -1) * (i > 1 ? 0.07 : 0.15)); ceph.add(e); e.position.sub(ceph.position); e.position.x += 0.0; }
  const abd = new THREE.Mesh(organic(new THREE.SphereGeometry(0.7, 32, 24), 0.02, 3, 4), dark); abd.scale.set(1.25, 0.95, 1); abd.position.set(0.55, 0.1, 0);
  const fangs = new THREE.Group();
  for (const z of [-0.1, 0.1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 10), mat('#0c0a09')); f.position.set(-1.12, -0.12, z); f.rotation.z = -2.6; fangs.add(f); }
  const spin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 12), mat('#78716c')); spin.rotation.z = Math.PI / 2 + 0.3; spin.position.set(1.4, 0.0, 0);
  const silk = tubeThrough([[1.48, -0.02, 0], [1.9, -0.6, 0.1], [2.1, -1.2, 0.2]], 0.006, '#e2e8f0', { seg: 20, material: glassMat('#f8fafc', 0.7) });
  spin.add(silk); silk.position.set(-1.4, 0, 0); silk.rotation.z = -(Math.PI / 2 + 0.3);
  const legs = new THREE.Group();
  for (const z of [-1, 1]) for (let i = 0; i < 4; i++) {
    const bx = -0.85 + i * 0.17, a = (-0.9 + i * 0.6);
    const dx = Math.sin(a) * 1, dz = Math.cos(a) * z;
    legs.add(tubeThrough([[bx, 0, z * 0.25], [bx + dx * 0.5, 0.55, z * 0.25 + dz * 0.5], [bx + dx * 1.1, 0.3, z * 0.25 + dz * 1.05], [bx + dx * 1.45, -0.45, z * 0.25 + dz * 1.4]], 0.04, '#44403c', { taper: 0.5, seg: 30, material: legM }));
  }
  g.add(ceph, abd, fangs, spin, legs);
  return { g, ceph, abd, fangs, spin, legs };
}
function starfish() {
  const g = new THREE.Group(); g.position.y = -0.4;
  const orange = skinMat('#ffffff', spotsTex('#d4550a', ['#9a3412', '#f97316', '#7c2d12'], 2600, [1.5, 4], { speck: true }), { roughness: 0.7, clearcoat: 0.25, bumpScale: 3 });
  const arms = new THREE.Group(); let regen = null;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.32, 40), orange); disc.position.y = 0.16;
  const R = rng(4), spines = [], feet = [];
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2 + Math.PI / 2, short = i === 3, len = short ? 0.75 : 1.9;
    const prof = []; for (let k = 0; k <= 16; k++) { const t = k / 16; prof.push([0.32 * (1 - t * 0.82), t * len]); }
    const arm = new THREE.Mesh(lathe(prof, 32), short ? skinMat('#fdba74', skinTex('#fdba74', { n: 1500, size: 3 }), { roughness: 0.6, bumpScale: 2 }) : orange);
    arm.scale.set(1, 1, 0.55); arm.rotation.z = -Math.PI / 2; const holder = new THREE.Group(); holder.rotation.y = -a; holder.position.y = 0.16; holder.add(arm);
    arm.rotation.x = Math.PI / 2;
    if (short) regen = holder; else arms.add(holder);
    for (let k = 0; k < (short ? 4 : 12); k++) {
      const t = (k + 0.5) / 12 * (len / 1.9), r = 0.4 + t * 1.6, w = 0.3 * (1 - t * 0.8);
      const ca = Math.cos(a), sa = Math.sin(a);
      for (const off of [-0.5, 0, 0.5]) spines.push({ p: [ca * r - sa * off * w * 0.6, 0.16 + 0.17 * (1 - t * 0.8), sa * r + ca * off * w * 0.6], s: 0.7 + R() * 0.6 });
      for (const off of [-0.35, 0.35]) feet.push({ p: [ca * r - sa * off * w, 0.0, sa * r + ca * off * w], n: new THREE.Vector3(0, -1, 0), s: 1 });
    }
  }
  const sp = scatter(new THREE.SphereGeometry(0.04, 8, 6), mat('#fdba74', { roughness: 0.7 }), spines);
  const tf = scatter(new THREE.CylinderGeometry(0.025, 0.035, 0.14, 8), mat('#fde68a', { roughness: 0.5 }), feet);
  g.add(arms, regen, disc, sp, tf);
  return { g, arms, regen, disc, sp, tf };
}

const MODELS = [
  { id: 'snail', name: 'الحلزون (رخويات)', build() { const s = snail(); return { parts: [{ key: 'sn_shell', obj: s.shell }, { key: 'sn_foot', obj: s.foot }, { key: 'sn_mantle', obj: s.mantle }, { key: 'sn_head', obj: s.head }], extra: [s.g], camera: [0.5, 1.6, 5.8], target: [-0.3, 0.1, 0] }; } },
  { id: 'worm', name: 'دودة الأرض (حلقية)', build() { const s = earthworm(); return { parts: [{ key: 'ew_skin', obj: s.skin, shell: true }, { key: 'ew_setae', obj: s.setae }, { key: 'ew_mouth', obj: s.mouth }, { key: 'ew_crop', obj: s.crop }, { key: 'ew_gizzard', obj: s.giz }, { key: 'ew_gut', obj: s.gutG }, { key: 'ew_anus', obj: s.anus }], extra: [s.g], cut: { plane: cutZ(), keys: ['ew_skin', 'ew_setae'], default: true }, camera: [0, 1.4, 6.2], target: [0, 0, 0] }; } },
  { id: 'hopper', name: 'الجندب (حشرات)', build() { const s = grasshopper(); return { parts: [{ key: 'gh_head', obj: s.head }, { key: 'gh_ant', obj: s.ant }, { key: 'gh_thorax', obj: s.thorax }, { key: 'gh_legs', obj: s.legs }, { key: 'gh_wings', obj: s.wings }, { key: 'gh_abd', obj: s.abd }, { key: 'gh_spir', obj: s.spir }], extra: [s.g], camera: [0.2, 1.8, 4.8], target: [-0.4, 0.2, 0] }; } },
  { id: 'spider', name: 'العنكبوت (عنكبوتيات)', build() { const s = spider(); return { parts: [{ key: 'sp_ceph', obj: s.ceph }, { key: 'sp_abd', obj: s.abd }, { key: 'sp_legs', obj: s.legs }, { key: 'sp_fangs', obj: s.fangs }, { key: 'sp_spin', obj: s.spin }], extra: [s.g], camera: [0, 2.6, 4.6], target: [0, 0, 0] }; } },
  { id: 'star', name: 'نجم البحر (شوكيات الجلد)', build() { const s = starfish(); return { parts: [{ key: 'sf_arm', obj: s.arms }, { key: 'sf_regen', obj: s.regen }, { key: 'sf_disc', obj: s.disc }, { key: 'sf_spines', obj: s.sp }, { key: 'sf_feet', obj: s.tf }], extra: [s.g], camera: [0, 4.2, 3.4], target: [0, 0, 0] }; } },
];
const KEYS = Object.keys(INFO);

export function hero() {
  const s = starfish(); s.g.scale.setScalar(0.7); s.g.rotation.x = 0.6;
  s.g.userData.animate = t => { s.g.rotation.y = t * 0.3; };
  return s.g;
}

// ------------------------------------------------------------------ 2D helpers
function txt(g, s, x, y, color = '#0f172a', size = 13, align = 'center') { g.fillStyle = color; g.font = `800 ${size}px Cairo, Tahoma`; g.textAlign = align; g.direction = 'rtl'; g.fillText(s, x, y); }
function soil(g, W, H) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#a16207'); gr.addColorStop(1, '#713f12'); g.fillStyle = gr; g.fillRect(0, 0, W, H); const R = rng(2); g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 140; i++) { g.beginPath(); g.arc(R() * W, R() * H, 1 + R() * 3, 0, 7); g.fill(); } }

function drawStage(g, kind, stage, x, y, s) {
  g.save(); g.translate(x, y); g.lineWidth = 2.5; g.strokeStyle = '#1f2937';
  const blob = (rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.stroke(); };
  if (stage === 'egg') { for (let i = 0; i < 5; i++) { g.save(); g.translate((i - 2) * s * 0.22, (i % 2) * s * 0.12); blob(s * 0.1, s * 0.14, '#fef3c7'); g.restore(); } }
  else if (stage === 'larva') { for (let i = 0; i < 8; i++) { g.save(); g.translate((i - 3.5) * s * 0.16, Math.sin(i) * s * 0.04); blob(s * 0.11, s * 0.12, i === 0 ? '#16a34a' : '#4ade80'); g.restore(); } }
  else if (stage === 'pupa') { g.save(); g.rotate(0.15); blob(s * 0.18, s * 0.46, '#a3a3a3'); g.restore(); g.beginPath(); g.moveTo(0, -s * 0.46); g.lineTo(0, -s * 0.7); g.stroke(); }
  else if (stage === 'butterfly') { for (const k of [-1, 1]) { g.fillStyle = '#f97316'; g.beginPath(); g.ellipse(k * s * 0.28, -s * 0.15, s * 0.3, s * 0.24, k * 0.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fb923c'; g.beginPath(); g.ellipse(k * s * 0.2, s * 0.2, s * 0.18, s * 0.16, -k * 0.4, 0, 7); g.fill(); g.stroke(); } blob(s * 0.05, s * 0.34, '#1f2937'); g.beginPath(); g.moveTo(0, -s * 0.33); g.lineTo(-s * 0.12, -s * 0.55); g.moveTo(0, -s * 0.33); g.lineTo(s * 0.12, -s * 0.55); g.stroke(); }
  else if (stage === 'nymph' || stage === 'adult') {
    const k = stage === 'nymph' ? 0.6 : 1; g.scale(k, k);
    g.fillStyle = '#84cc16'; g.beginPath(); g.ellipse(-s * 0.05, 0, s * 0.5, s * 0.14, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(-s * 0.55, -s * 0.06, s * 0.14, s * 0.13, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.1, s * 0.05); g.lineTo(s * 0.2, -s * 0.35); g.lineTo(s * 0.45, s * 0.25); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.35, s * 0.1); g.lineTo(-s * 0.4, s * 0.3); g.moveTo(-s * 0.25, s * 0.1); g.lineTo(-s * 0.2, s * 0.3); g.stroke();
    g.beginPath(); g.moveTo(-s * 0.62, -s * 0.15); g.quadraticCurveTo(-s * 0.8, -s * 0.5, -s * 0.95, -s * 0.55); g.stroke();
    if (stage === 'adult') { g.fillStyle = 'rgba(163,163,90,.7)'; g.beginPath(); g.ellipse(s * 0.05, -s * 0.12, s * 0.45, s * 0.08, -0.05, 0, 7); g.fill(); g.stroke(); }
  }
  g.restore();
}

// ------------------------------------------------------------------ sections
export const sections = [
  {
    id: 'explore', title: 'استكشف الكائنات', icon: 'bug', activity: ['iv2-explore', 'iv2-find'],
    intro: 'خمسة مجسمات: الحلزون، دودة الأرض (بمقطع داخلي)، الجندب، العنكبوت، نجم البحر. اضغط على الأجزاء ودوّر المجسم (انظر أسفل نجم البحر لترى الأقدام الأنبوبية).',
    mount(el, ctx) {
      const host = h('div'); el.append(host);
      const ex = createExplorer(host, {
        accent: ctx.lab.color, info: INFO, discoverKeys: KEYS, models: MODELS, stage: { maxPolar: Math.PI },
        onDiscover: (k, set) => { if (KEYS.every(x => set.has(x))) ctx.complete('iv2-explore', 1, { discovered: set.size }); },
      });
      el.append(h('div', { class: 'panel glass', style: { marginTop: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' } },
        icon('target', 26), h('div', { style: { flex: 1, minWidth: '220px' } }, h('b', {}, 'تحدي: أين الجزء؟'), h('p', { class: 'muted', style: { margin: 0 } }, 'ثمانية أسئلة دون تسميات.')),
        h('button', { class: 'btn primary', onclick: () => ex.startChallenge([
          { prompt: 'اضغط على الغشاء الرقيق الذي يغلّف جسم الحلزون', key: 'sn_mantle', hint: 'حلقة فاتحة عند فتحة الصدفة', model: 'snail' },
          { prompt: 'اضغط على الجزء الذي يتحرك به الحلزون', key: 'sn_foot', hint: 'الجزء الطويل الطري أسفل الجسم', model: 'snail' },
          { prompt: 'اضغط على العضو العضلي الذي يطحن التراب في دودة الأرض', key: 'ew_gizzard', hint: 'كرة حمراء داكنة بعد الحوصلة', model: 'worm', cut: true },
          { prompt: 'اضغط على ما تثبت به دودة الأرض نفسها', key: 'ew_setae', hint: 'نتوءات صغيرة داكنة على كل حلقة', model: 'worm', cut: false },
          { prompt: 'اضغط على الفتحات التي تُدخل الأكسجين إلى أنسجة الحشرة مباشرة', key: 'gh_spir', hint: 'نقاط سوداء صغيرة على جانبي البطن', model: 'hopper' },
          { prompt: 'اضغط على الجزء الذي تتصل به الأرجل الست والأجنحة', key: 'gh_thorax', hint: 'بين الرأس والبطن', model: 'hopper' },
          { prompt: 'اضغط على الجزء الذي ينسج منه العنكبوت شبكته', key: 'sp_spin', hint: 'في نهاية البطن', model: 'spider' },
          { prompt: 'اضغط على الأقدام التي يتحرك بها نجم البحر', key: 'sf_feet', hint: 'دوّر المجسم وانظر أسفل الأذرع', model: 'star' },
        ], { onDone: s => ctx.complete('iv2-find', s) }) }, icon('play', 18), 'ابدأ التحدي')));
      return () => ex.dispose();
    },
  },
  speciesSection({
    icon: 'bug',
    intro: 'باقي الأنواع المذكورة في الدرس بمجسمات مفصّلة: المحار (دوري مفتوح) والأخطبوط (دوري مغلق)، والعلق، والسرطان، والفراشة، وأم 44، وذوات الألف رجل، والعقرب، وقنفذ البحر، وخيار البحر. اختر الكائن ثم اضغط على أجزائه.',
    models: [...ZOO_A, ...ZOO_B], info: { ...INFO_A, ...INFO_B },
  }),
  {
    id: 'worm', title: 'حياة دودة الأرض', icon: 'snail', activity: 'iv2-worm',
    intro: 'ثلاثة مشاهد: كيف تتحرك دودة الأرض، وكيف تهضم التراب، وكيف تتنفس من جلدها.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'الحركة والهضم والتنفس في دودة الأرض',
        mission: 'دودة الأرض ليس لها خياشيم ولا رئات ولا أرجل. اكتشف كيف تتحرك وتتغذى وتتنفس، ولماذا لا يجب أن نحملها بأيدٍ جافة.',
        predict: { q: 'كيف تتوقع أن تتنفس دودة الأرض؟', o: ['بالرئتين', 'بالخياشيم', 'من خلال جلدها الرطب', 'لا تتنفس'], a: 2 },
        instructions: 'شاهد مشهد «الحركة» ثم «الهضم» ثم «التنفس». في مشهد التنفس جرّب الجلد الرطب ثم الجلد الجاف.',
        explain: { q: 'ماذا حدث لتبادل الغازات عندما أصبح جلد الدودة جافاً؟', o: ['ازداد', 'توقف تقريباً، فالدودة تختنق', 'لم يتغير', 'أصبحت تتنفس بالرئتين'], a: 1, ex: 'يحدث التنفس (تبادل الغازات) من خلال الجلد المغطى بطبقة رقيقة من المخاط؛ إذا أُزيل المخاط بالأيدي الجافة قد تموت الدودة وتختنق.' },
        conclude: { q: 'ما الترتيب الصحيح لمرور التراب في القناة الهضمية لدودة الأرض؟', o: ['الفم ← الحوصلة ← القانصة ← الأمعاء ← فتحة الشرج', 'الفم ← القانصة ← الحوصلة ← الأمعاء ← الشرج', 'الفم ← الأمعاء ← الحوصلة ← القانصة', 'الحوصلة ← الفم ← الأمعاء ← القانصة'], a: 0, ex: 'يُخزَّن التراب في الحوصلة، ثم يُطحن في القانصة، ثم يُهضم في الأمعاء وينقل إلى الدم، وتُدفع الفضلات من فتحة الشرج.' },
        mountSim(simEl, api) {
          let mode = 'move', wet = true, t = 0; const seen = { move: 0, dig: 0, wet: 0, dry: 0 };
          const rA = readout('المشهد'), rB = readout('الملاحظة', '—');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rA, rB));
          const sM = seg([['move', 'الحركة'], ['dig', 'الهضم'], ['breath', 'التنفس']], mode, v => { mode = v; t = 0; sW.style.display = v === 'breath' ? '' : 'none'; });
          const sW = seg([['wet', 'جلد رطب بالمخاط'], ['dry', 'جلد جاف']], 'wet', v => { wet = v === 'wet'; t = 0; });
          sW.style.display = 'none';
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl' }, h('label', {}, 'المشهد'), sM), sW));
          const check = () => { if (!api.locked && seen.move > 3 && seen.dig > 4 && seen.wet > 3 && seen.dry > 3) api.observed('الحركة: تنقبض عضلات الحلقات وتنبسط على شكل موجة، وتثبّت الأشواك الجزء الخلفي فيندفع الجسم إلى الأمام ملتهماً التراب. الهضم: التراب ← الحوصلة (تخزين) ← القانصة (طحن) ← الأمعاء (هضم ونقل إلى الدم) ← فتحة الشرج. التنفس: مع الجلد الرطب دخل الأكسجين وخرج ثاني أكسيد الكربون عبر الجلد، ومع الجلد الجاف توقف تبادل الغازات تقريباً.'); };
          let last = 0;
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; soil(g, W, H);
            const key = mode === 'breath' ? (wet ? 'wet' : 'dry') : mode; seen[key] = (seen[key] || 0) + dt; if (performance.now() - last > 500) { last = performance.now(); check(); }
            const N = 22, y0 = H * 0.55;
            if (mode === 'move') {
              rA.set('الحركة'); rB.set('موجة انقباض وانبساط تسري على طول الجسم');
              const base = ((t * 30) % (W + 200)) - 100;
              for (let i = N - 1; i >= 0; i--) {
                const ph = Math.sin(t * 5 - i * 0.6), x = W - base - i * (14 + ph * 3), r = 11 - ph * 3;
                g.fillStyle = i === 0 ? '#be123c' : '#e58f8f'; g.strokeStyle = '#9f1239'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y0, 9 + ph * 3, r, 0, 0, 7); g.fill(); g.stroke();
                if (ph < -0.6) { g.strokeStyle = '#7f1d1d'; g.beginPath(); g.moveTo(x, y0 + r); g.lineTo(x + 3, y0 + r + 6); g.stroke(); }
              }
              txt(g, 'الحلقات المنتفخة: عضلات منقبضة (تثبت بالأشواك) — الحلقات الرفيعة: عضلات منبسطة', W / 2, 24, '#fef3c7', 12);
            } else if (mode === 'dig') {
              rA.set('الهضم');
              const x0 = W * 0.9, x1 = W * 0.08, mid = H * 0.5;
              g.fillStyle = '#e58f8f'; g.strokeStyle = '#9f1239'; g.lineWidth = 3; g.beginPath(); g.roundRect(x1, mid - 34, x0 - x1, 68, 34); g.fill(); g.stroke();
              const org = [['الفم', x0 - 10, 8, '#7f1d1d'], ['الحوصلة', x0 - (x0 - x1) * 0.22, 24, '#fbbf24'], ['القانصة', x0 - (x0 - x1) * 0.36, 22, '#b91c1c'], ['الأمعاء', x0 - (x0 - x1) * 0.66, 12, '#a16207'], ['فتحة الشرج', x1 + 10, 7, '#7f1d1d']];
              g.fillStyle = '#a16207'; g.fillRect(x1 + 10, mid - 9, x0 - x1 - 20, 18);
              org.forEach(([n, x, r, c], i) => { if (i === 3) return; g.fillStyle = c; g.beginPath(); g.ellipse(x, mid, r * 1.3, r, 0, 0, 7); g.fill(); g.stroke(); });
              org.forEach(([n, x], i) => txt(g, n, x, i % 2 ? mid + 62 : mid - 46, '#fef3c7', 13));
              const ph = (t * 0.12) % 1, px = lerp(x0, x1, ph);
              const stage = ph < 0.15 ? 0 : ph < 0.3 ? 1 : ph < 0.42 ? 2 : ph < 0.92 ? 3 : 4;
              for (let k = 0; k < 6; k++) { g.fillStyle = stage >= 2 ? '#78350f' : '#57534e'; g.beginPath(); g.arc(px + (k - 2.5) * 5, mid + Math.sin(k * 2 + t * 6) * 4, stage >= 2 ? 2.5 : 4, 0, 7); g.fill(); }
              if (stage === 3) for (let k = 0; k < 4; k++) { g.fillStyle = '#ef4444'; g.beginPath(); g.arc(px + k * 10, mid - 20 - ((t * 40 + k * 8) % 20), 2.5, 0, 7); g.fill(); }
              rB.set(['التراب يدخل من الفم', 'يُخزَّن في الحوصلة', 'يُطحن في القانصة', 'يُهضم في الأمعاء ويُنقل إلى الدم (النقاط الحمراء)', 'تُدفع الفضلات من فتحة الشرج'][stage]);
            } else {
              rA.set('التنفس');
              g.fillStyle = wet ? '#e58f8f' : '#c4a08a'; g.strokeStyle = '#9f1239'; g.lineWidth = 3; g.beginPath(); g.roundRect(W * 0.12, H * 0.38, W * 0.76, H * 0.24, 40); g.fill(); g.stroke();
              if (wet) { g.strokeStyle = 'rgba(186,230,253,.8)'; g.lineWidth = 6; g.beginPath(); g.roundRect(W * 0.12 - 4, H * 0.38 - 4, W * 0.76 + 8, H * 0.24 + 8, 44); g.stroke(); txt(g, 'طبقة رقيقة من المخاط', W / 2, H * 0.32, '#e0f2fe', 13); }
              else { txt(g, 'الجلد جاف — لا مخاط!', W / 2, H * 0.32, '#fecaca', 14); }
              for (let k = 0; k < 10; k++) {
                const x = W * 0.16 + k * W * 0.07, ph = (t * 0.6 + k * 0.13) % 1;
                if (wet) {
                  g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(x, lerp(H * 0.12, H * 0.45, ph), 5, 0, 7); g.fill(); txt(g, 'O₂', x + 12, lerp(H * 0.12, H * 0.45, ph) + 4, '#bae6fd', 10);
                  g.fillStyle = '#a3a3a3'; g.beginPath(); g.arc(x + 20, lerp(H * 0.58, H * 0.9, ph), 5, 0, 7); g.fill(); txt(g, 'CO₂', x + 36, lerp(H * 0.58, H * 0.9, ph) + 4, '#e5e5e5', 10);
                } else { g.fillStyle = '#38bdf8'; g.beginPath(); g.arc(x, H * 0.3 + Math.sin(t * 3 + k) * 6, 5, 0, 7); g.fill(); }
              }
              rB.set(wet ? 'يدخل الأكسجين ويخرج ثاني أكسيد الكربون عبر الجلد' : 'توقف تبادل الغازات تقريباً: الدودة تختنق');
              rB.classList.toggle('bad', !wet); rB.classList.toggle('good', wet);
            }
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('iv2-worm', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'blood', title: 'الجهاز الدوري', icon: 'drop', activity: 'iv2-blood',
    intro: 'قارن بين الجهاز الدوري المفتوح (مثل الحلزون والمحار والمفصليات) والجهاز الدوري المغلق (مثل الأخطبوط والحبار ودودة الأرض).',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'الجهاز الدوري المفتوح والمغلق',
        mission: 'كيف ينتقل الدم في أجسام اللافقاريات؟ شاهد النوعين وحدد الفرق الأساسي بينهما.',
        predict: { q: 'في أي نوع يبقى الدم دائماً داخل أوعية دموية؟', o: ['الجهاز الدوري المفتوح', 'الجهاز الدوري المغلق', 'في النوعين'], a: 1 },
        instructions: 'اعرض الجهاز المفتوح ثم المغلق، وراقب أين يتحرك الدم (النقاط الحمراء) في كل منهما مدة كافية.',
        explain: { q: 'ما الذي يميز الجهاز الدوري المفتوح؟', o: ['ليس له أوعية ينتقل الدم خلالها كلها، فيتدفق الدم مباشرة حول الأعضاء', 'الدم يبقى في الشرايين والأوردة', 'لا يوجد فيه قلب', 'لا يوجد فيه دم'], a: 0, ex: 'الجهاز الدوري المفتوح: يتدفق الدم مباشرة حول الأعضاء (الحلزون، المحار، المفصليات). المغلق: يسير الدم داخل الشرايين والأوردة (الأخطبوط، الحبار، الديدان الحلقية).' },
        conclude: { q: 'أي الحيوانات التالية له جهاز دوري مغلق؟', o: ['الحلزون', 'المحار', 'الحبار', 'الجندب'], a: 2, ex: 'الأخطبوط والحبار من الرخويات ذات الجهاز الدوري المغلق، وكذلك الديدان الحلقية.' },
        mountSim(simEl, api) {
          let mode = 'open', t = 0; const seen = { open: 0, closed: 0 }; let fired = false;
          const rA = readout('النوع'), rB = readout('أمثلة');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rA, rB));
          const sM = seg([['open', 'جهاز دوري مفتوح'], ['closed', 'جهاز دوري مغلق']], mode, v => { mode = v; });
          simEl.append(stageHost, h('div', { class: 'sim-controls' }, h('div', { class: 'ctl' }, h('label', {}, 'اعرض'), sM)));
          const R = rng(11); const cells = Array.from({ length: 60 }, () => ({ u: R(), o: R(), r: R() }));
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            t += dt; seen[mode] += dt;
            if (!fired && !api.locked && seen.open > 4 && seen.closed > 4) { fired = true; api.observed('في الجهاز المفتوح ضخ القلب الدم في أوعية قصيرة، ثم خرج الدم منها وتدفق مباشرة حول الأعضاء في تجويف الجسم قبل أن يعود إلى القلب. في الجهاز المغلق بقي الدم طوال الوقت داخل الأوعية الدموية (الشرايين والأوردة) يدور في مسار مغلق.'); }
            g.fillStyle = '#fff7ed'; g.fillRect(0, 0, W, H);
            const cx = W / 2, cy = H / 2, rx = W * 0.4, ry = H * 0.36;
            g.fillStyle = mode === 'open' ? '#fecdd3' : '#fef2f2'; g.strokeStyle = '#9f1239'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fill(); g.stroke();
            const organs = [[cx - rx * 0.45, cy, '#86efac', 'عضو'], [cx + rx * 0.45, cy + ry * 0.2, '#fde68a', 'عضو'], [cx, cy - ry * 0.45, '#c4b5fd', 'عضو']];
            organs.forEach(([x, y, c, n]) => { g.fillStyle = c; g.strokeStyle = '#475569'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 40, 26, 0, 0, 7); g.fill(); g.stroke(); txt(g, n, x, y + 5, '#334155', 12); });
            const hx = cx, hy = cy + ry * 0.55, beat = 1 + Math.sin(t * 7) * 0.08;
            g.fillStyle = '#dc2626'; g.beginPath(); g.ellipse(hx, hy, 24 * beat, 18 * beat, 0, 0, 7); g.fill(); txt(g, 'القلب', hx, hy + 40, '#7f1d1d', 12);
            if (mode === 'closed') {
              rA.set('مغلق: الدم داخل الأوعية دائماً'); rB.set('الأخطبوط، الحبار، دودة الأرض');
              const loop = (ox, oy) => [[hx, hy], [hx - 10, (hy + oy) / 2], [ox - 50, oy + 10], [ox, oy - 34], [ox + 50, oy + 10], [hx + 10, (hy + oy) / 2], [hx, hy]];
              organs.forEach(([x, y], k) => {
                const p = loop(x, y); g.strokeStyle = '#ef4444'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke();
                for (let j = 0; j < 8; j++) { const u = (t * 0.25 + j / 8 + k * 0.1) % 1, seg2 = u * (p.length - 1), i = Math.floor(seg2), f = seg2 - i; const [a1, b1] = p[i], [a2, b2] = p[Math.min(p.length - 1, i + 1)]; g.fillStyle = '#7f1d1d'; g.beginPath(); g.arc(lerp(a1, a2, f), lerp(b1, b2, f), 3.5, 0, 7); g.fill(); }
              });
            } else {
              rA.set('مفتوح: الدم يتدفق حول الأعضاء'); rB.set('الحلزون، المحار، المفصليات');
              g.strokeStyle = '#ef4444'; g.lineWidth = 7; for (const a of [-2.2, -1.2, -0.3]) { g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + Math.cos(a) * 80, hy + Math.sin(a) * 80); g.stroke(); }
              cells.forEach(c => {
                const ph = (t * 0.15 + c.o) % 1;
                let x, y;
                if (ph < 0.2) { const a = [-2.2, -1.2, -0.3][Math.floor(c.r * 3)]; x = hx + Math.cos(a) * 80 * ph / 0.2; y = hy + Math.sin(a) * 80 * ph / 0.2; }
                else { const a = c.u * Math.PI * 2 + ph * 3, rr = 0.25 + 0.6 * Math.sin(Math.PI * (ph - 0.2) / 0.8); x = cx + Math.cos(a) * rx * rr; y = cy + Math.sin(a) * ry * rr; if (ph > 0.9) { x = lerp(x, hx, (ph - 0.9) / 0.1); y = lerp(y, hy, (ph - 0.9) / 0.1); } }
                g.fillStyle = '#b91c1c'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
              });
            }
          });
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('iv2-blood', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'molt', title: 'الانسلاخ والتحول', icon: 'bug', activity: 'iv2-molt',
    intro: 'الهيكل الخارجي لا ينمو مع الحيوان. نمِّ الحشرة حتى يضيق هيكلها ثم اجعلها تنسلخ، وتابع مراحل التحول الكامل وغير الكامل.',
    mount(el, ctx) {
      const inq = inquiry(el, {
        title: 'الانسلاخ ومراحل التحول',
        mission: 'المفصليات محاطة بهيكل خارجي صلب. كيف تنمو إذن؟ ثم: كيف تتغير الحشرات في شكلها خلال مراحل نموها؟',
        predict: { q: 'ماذا تتوقع أن تفعل الحشرة عندما يضيق عليها هيكلها الخارجي؟', o: ['يتمزق جسمها', 'تستبدل هيكلها الخارجي بهيكل أكبر', 'تتوقف عن النمو إلى الأبد', 'يتمدد الهيكل القديم'], a: 1 },
        instructions: '1) اضغط «نمو» عدة مرات حتى يضيق الهيكل، ثم اضغط «انسلاخ». 2) اختر «التحول الكامل» وانتقل عبر مراحله، ثم «التحول غير الكامل».',
        explain: { q: 'ما الفرق بين التحول الكامل والتحول غير الكامل؟', o: ['الكامل أربع مراحل فيها يرقة وعذراء، وغير الكامل ثلاث مراحل فيها حورية', 'الكامل ثلاث مراحل وغير الكامل أربع', 'لا فرق بينهما', 'غير الكامل فيه عذراء'], a: 0, ex: 'التحول الكامل: بيضة ← يرقة ← عذراء ← حشرة بالغة (الفراشة، النمل). غير الكامل: بيضة ← حورية ← حشرة بالغة (الصراصير، الجندب، الجراد، اليعسوب).' },
        conclude: { q: 'استبدال الهيكل الخارجي للحيوان بسبب نموه يسمى:', o: ['التحول', 'الانسلاخ', 'التجدد', 'التبرعم'], a: 1, ex: 'الانسلاخ: استبدال الهيكل الخارجي للحيوان بسبب نموه، ويحدث في الحشرات والقشريات.' },
        mountSim(simEl, api) {
          let body = 0.55, shell = 0.6, molting = 0, molted = 0, mode = 'molt', step = 0; const seenFull = new Set(), seenInc = new Set();
          const STAGES = { full: [['egg', 'بيضة'], ['larva', 'يرقة'], ['pupa', 'عذراء'], ['butterfly', 'حشرة بالغة (فراشة)']], inc: [['egg', 'بيضة'], ['nymph', 'حورية'], ['adult', 'حشرة بالغة (جندب)']] };
          const rA = readout('الحالة'), rB = readout('عدد مرات الانسلاخ', '0');
          const stageHost = h('div', { class: 'sim-stage' }, h('div', { class: 'readouts row' }, rA, rB));
          const sM = seg([['molt', 'الانسلاخ'], ['full', 'التحول الكامل'], ['inc', 'التحول غير الكامل']], mode, v => { mode = v; step = 0; mark(); paint(); });
          const bGrow = h('button', { class: 'btn ghost', onclick: () => { if (mode !== 'molt') return; if (body < shell - 0.03) { body = Math.min(shell - 0.02, body + 0.06); } else toast('الهيكل الخارجي ضيق جداً! لا يمكن النمو أكثر قبل الانسلاخ.', 'bad', 2400); } }, icon('next', 16), 'نمو');
          const bMolt = h('button', { class: 'btn primary', onclick: () => { if (mode !== 'molt') return; if (body < shell - 0.05) { toast('ما زال في الهيكل متسع؛ لا حاجة للانسلاخ الآن.', 'info', 2200); return; } molting = 0.001; } }, icon('reset', 16), 'انسلاخ');
          const bPrev = h('button', { class: 'btn ghost', onclick: () => { step = Math.max(0, step - 1); mark(); } }, 'المرحلة السابقة');
          const bNext = h('button', { class: 'btn primary', onclick: () => { step = Math.min(STAGES[mode].length - 1, step + 1); mark(); } }, 'المرحلة التالية', icon('next', 16));
          const ctl = h('div', { class: 'sim-controls' }, h('div', { class: 'ctl', style: { flex: '1 1 100%' } }, h('label', {}, 'اعرض'), sM), bGrow, bMolt, bPrev, bNext);
          simEl.append(stageHost, ctl);
          function paint() { bGrow.style.display = bMolt.style.display = mode === 'molt' ? '' : 'none'; bPrev.style.display = bNext.style.display = mode === 'molt' ? 'none' : ''; }
          function mark() { if (mode === 'full') seenFull.add(step); if (mode === 'inc') seenInc.add(step); check(); }
          function check() { if (!api.locked && molted >= 1 && seenFull.size === 4 && seenInc.size === 3) api.observed('عندما نما جسم الحشرة ضاق عليها الهيكل الخارجي ولم تستطع النمو أكثر، فانسلخت: خرجت من الهيكل القديم بهيكل جديد أكبر. وفي التحول الكامل مرت الفراشة بأربع مراحل (بيضة ← يرقة ← عذراء ← حشرة بالغة)، أما في التحول غير الكامل فمر الجندب بثلاث مراحل (بيضة ← حورية ← حشرة بالغة) والحورية تشبه الحشرة البالغة لكنها أصغر وبلا أجنحة.'); }
          paint();
          const cv = canvas2d(stageHost, (g, W, H, dt) => {
            g.fillStyle = '#f0fdf4'; g.fillRect(0, 0, W, H); g.fillStyle = '#bbf7d0'; g.fillRect(0, H - 30, W, 30);
            const s = Math.min(W, H) * 0.45;
            if (mode === 'molt') {
              if (molting > 0) { molting += dt / 2.2; if (molting >= 1) { molting = 0; molted++; shell = Math.min(1.1, body + 0.22); rB.set(String(molted)); toast('تم الانسلاخ! هيكل خارجي جديد أكبر.', 'ok', 2000); check(); } }
              const cx = W / 2, cy = H * 0.55;
              if (molting > 0) { g.globalAlpha = 1 - molting * 0.6; g.save(); g.translate(-molting * W * 0.25, 0); drawShell(g, cx, cy, s * shell, true); g.restore(); g.globalAlpha = 1; }
              g.save(); g.translate(molting * W * 0.05, 0); drawStage(g, 'adult', 'adult', cx, cy, s * body); g.restore();
              if (!molting) drawShell(g, cx, cy, s * shell, false);
              const tight = body >= shell - 0.03;
              rA.set(molting ? 'تنسلخ...' : tight ? 'الهيكل الخارجي ضيق!' : 'تنمو داخل هيكلها'); rA.classList.toggle('bad', tight && !molting);
              txt(g, 'الخط المتقطع: الهيكل الخارجي', W / 2, 22, '#166534', 13);
            } else {
              const st = STAGES[mode], n = st.length;
              st.forEach(([k, name], i) => {
                const x = W * (0.12 + 0.76 * (n === 1 ? 0.5 : (n - 1 - i) / (n - 1))), y = H * 0.5, on = i === step;
                g.globalAlpha = i <= step ? 1 : 0.18;
                drawStage(g, mode, k, x, y, Math.min(W / (n + 1), H * 0.5) * (on ? 0.95 : 0.7));
                g.globalAlpha = 1;
                txt(g, `${i + 1}. ${name}`, x, H * 0.85, on ? '#166534' : '#64748b', on ? 14 : 12);
                if (i < n - 1) { const x2 = W * (0.12 + 0.76 * ((n - 2 - i) / (n - 1))); g.strokeStyle = '#94a3b8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 40, H * 0.82); g.lineTo(x2 + 40, H * 0.82); g.stroke(); g.fillStyle = '#94a3b8'; g.beginPath(); g.moveTo(x2 + 40, H * 0.82); g.lineTo(x2 + 50, H * 0.82 - 5); g.lineTo(x2 + 50, H * 0.82 + 5); g.fill(); }
              });
              rA.set(mode === 'full' ? 'تحول كامل (4 مراحل)' : 'تحول غير كامل (3 مراحل)'); rA.classList.remove('bad');
            }
          });
          function drawShell(g, cx, cy, s, old) { g.save(); g.translate(cx, cy); g.setLineDash([7, 5]); g.strokeStyle = old ? '#a3a3a3' : '#166534'; g.lineWidth = 3; g.beginPath(); g.ellipse(-s * 0.15, 0, s * 0.75, s * 0.42, 0, 0, 7); g.stroke(); g.setLineDash([]); g.restore(); }
          return () => cv.dispose();
        },
        onDone: s => ctx.complete('iv2-molt', s),
      });
      return () => inq.dispose();
    },
  },
  {
    id: 'arthro', title: 'صنّف المفصليات', icon: 'layers', activity: 'iv2-arthro',
    mount(el, ctx) {
      classify(el, {
        title: 'إلى أي مجموعة من المفصليات؟',
        cats: [{ id: 'cr', name: 'القشريات', color: '#ef4444' }, { id: 'in', name: 'الحشرات', color: '#84cc16' }, { id: 'my', name: 'عديدات الأرجل', color: '#a855f7' }, { id: 'ar', name: 'العنكبوتيات', color: '#475569' }],
        items: [
          { id: 1, text: 'سرطان البحر', cat: 'cr' }, { id: 2, text: 'الجمبري', cat: 'cr' }, { id: 3, text: 'قمل الخشب', cat: 'cr' }, { id: 4, text: 'أربعة قرون استشعار', cat: 'cr' },
          { id: 5, text: 'النملة', cat: 'in' }, { id: 6, text: 'الجراد', cat: 'in' }, { id: 7, text: 'رأس وصدر وبطن، وستة أرجل', cat: 'in' },
          { id: 8, text: 'ذات المئة رجل', cat: 'my' }, { id: 9, text: 'ذات الألف رجل (زوجان من الأرجل في كل قطعة)', cat: 'my' },
          { id: 10, text: 'العقرب', cat: 'ar' }, { id: 11, text: 'القراد', cat: 'ar' }, { id: 12, text: 'رأس صدر وبطن، وأربعة أزواج من الأرجل، ولا أجنحة', cat: 'ar' },
        ],
        onDone: s => ctx.complete('iv2-arthro', s),
      });
    },
  },
  {
    id: 'trip', title: 'رحلة تصنيف الكائنات', icon: 'compass', activity: 'iv2-trip',
    intro: 'رحلة ختامية في شعب اللافقاريات الثماني (الدرسان 7-1 و7-2): ضع كل كائن في شعبته.',
    mount(el, ctx) {
      classify(el, {
        title: 'رحلة التصنيف: الشعب الثماني',
        cats: [
          { id: 'sp', name: 'الإسفنجيات', color: '#f59e0b' }, { id: 'cn', name: 'اللاسعات', color: '#ec4899' }, { id: 'fw', name: 'الديدان المفلطحة', color: '#84cc16' }, { id: 'rw', name: 'الديدان الأسطوانية', color: '#0ea5e9' },
          { id: 'an', name: 'الديدان الحلقية', color: '#f43f5e' }, { id: 'mo', name: 'الرخويات', color: '#a16207' }, { id: 'ec', name: 'شوكيات الجلد', color: '#f97316' }, { id: 'ar', name: 'المفصليات', color: '#16a34a' },
        ],
        items: [
          { id: 1, text: 'الإسفنج', cat: 'sp' }, { id: 2, text: 'المرجان', cat: 'cn' }, { id: 3, text: 'قنديل البحر', cat: 'cn' }, { id: 4, text: 'البلاناريا', cat: 'fw' },
          { id: 5, text: 'الإسكارس', cat: 'rw' }, { id: 6, text: 'دودة الأرض', cat: 'an' }, { id: 7, text: 'العلق', cat: 'an' }, { id: 8, text: 'الأخطبوط', cat: 'mo' },
          { id: 9, text: 'المحار', cat: 'mo' }, { id: 10, text: 'قنفذ البحر', cat: 'ec' }, { id: 11, text: 'خيار البحر', cat: 'ec' }, { id: 12, text: 'العنكبوت', cat: 'ar' }, { id: 13, text: 'سرطان البحر', cat: 'ar' },
        ],
        onDone: s => ctx.complete('iv2-trip', s),
      });
    },
  },
];
