// =====================================================================
// الواقع المعزز ووضع الكاميرا للمجسمات
//  • آيفون/آيباد: يُحوَّل المجسم إلى USDZ داخل المتصفح ويُفتح في عارض أبل (AR Quick Look)
//  • أندرويد (Chrome): جلسة WebXR مع تتبّع الأسطح — يوجّه الطالب الكاميرا للطاولة ويضغط لوضع المجسم
//  • الحاسوب/اللابتوب أو الأجهزة بلا دعم: «وضع الكاميرا» — صورة الكاميرا المباشرة خلف المجسم
// كل شيء يعمل على جهاز الطالب: لا خادم ولا رفع صور، والكاميرا لا تُسجَّل ولا تُحفظ.
// =====================================================================
import * as THREE from 'three';
import { RoomEnvironment } from '../../vendor/three/addons/RoomEnvironment.js';
import { h, icon, toast } from './ui.js';

const SIZE_M = 0.35; // أكبر بُعد للمجسم على الطاولة (بالمتر)

/** هل يدعم الجهاز عارض أبل للواقع المعزز؟ */
export function supportsQuickLook() {
  const a = document.createElement('a');
  return !!a.relList?.supports?.('ar');
}
/** هل يدعم المتصفح جلسة WebXR للواقع المعزز؟ */
export async function supportsWebXR() {
  try { return !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')); } catch { return false; }
}

// ------------------------------------------------------------------ تجهيز نسخة من المجسم
/** نسخة من أجزاء المجسم فقط (بلا الأرضية والديكور)، مصغّرة إلى حجم الطاولة وقاعدتها عند الصفر */
function prepModel(stage, { usdz = false } = {}) {
  if (stage.isolated) stage.isolate(null);
  const g = new THREE.Group();
  for (const c of stage.root.children) if (c.visible) g.add(c.clone(true));
  // احذف ما ليس جزءاً من المجسم (أرضية المشهد، الماء، الصخور الزخرفية…)
  const drop = [];
  g.traverse(m => { if ((m.isMesh || m.isSprite || m.isPoints || m.isLine) && !m.userData.partKey) drop.push(m); });
  drop.forEach(m => m.parent?.remove(m));

  if (usdz) {
    // عارض أبل لا يقبل إلا خامة قياسية واحدة لكل شكل، ولا يعرف النسخ المتكررة (Instanced)
    const inst = [];
    g.traverse(m => { if (m.isInstancedMesh) inst.push(m); });
    for (const im of inst) {
      const grp = new THREE.Group(); grp.position.copy(im.position); grp.quaternion.copy(im.quaternion); grp.scale.copy(im.scale);
      const mtx = new THREE.Matrix4();
      for (let i = 0; i < im.count; i++) {
        im.getMatrixAt(i, mtx);
        const mm = new THREE.Mesh(im.geometry, im.material); mm.applyMatrix4(mtx); mm.userData.partKey = im.userData.partKey;
        grp.add(mm);
      }
      im.parent.add(grp); im.parent.remove(im);
    }
    g.traverse(m => {
      if (!m.isMesh) return;
      let mt = m.material;
      if (Array.isArray(mt)) {
        // اختر خامة أكبر مجموعة في الشكل
        let best = 0, n = -1;
        for (const gr of m.geometry.groups || []) if (gr.count > n) { n = gr.count; best = gr.materialIndex; }
        mt = mt[best] || mt[0];
      }
      if (!mt.isMeshStandardMaterial) {
        mt = new THREE.MeshStandardMaterial({ color: mt.color || 0xffffff, map: mt.map || null, transparent: mt.transparent, opacity: mt.opacity ?? 1, side: mt.side, roughness: 0.7 });
      }
      m.material = mt;
    });
  }

  g.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(g);
  if (box.isEmpty()) return null;
  const size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  const k = SIZE_M / Math.max(size.x, size.y, size.z);
  const wrap = new THREE.Group();
  g.scale.setScalar(k);
  g.position.set(-ctr.x * k, -box.min.y * k, -ctr.z * k);
  wrap.add(g);
  wrap.updateMatrixWorld(true);
  if (usdz) fixForUSDZ(wrap, stage);
  return wrap;
}

/** اعكس اتجاه المثلثات (لتصحيح الوجوه بعد الانعكاس أو لصنع وجه خلفي) */
function flipWinding(geo) {
  if (geo.index) {
    const a = geo.index.array;
    for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; }
    geo.index.needsUpdate = true;
  } else {
    for (const at of Object.values(geo.attributes)) {
      const n = at.itemSize, arr = at.array;
      for (let i = 0; i < at.count; i += 3) for (let k = 0; k < n; k++) {
        const x = (i + 1) * n + k, y = (i + 2) * n + k; const t = arr[x]; arr[x] = arr[y]; arr[y] = t;
      }
      at.needsUpdate = true;
    }
  }
  return geo;
}

/**
 * عارض أبل لا يدعم الأجزاء المعكوسة (مقياس سالب) ولا الأسطح ذات الوجهين:
 *  • الجزء المعكوس: نثبّت تحويله داخل نسخة من الشكل ونصحّح اتجاه وجوهه
 *  • السطح الرقيق ذو الوجهين (جناح، ورقة، غشاء): نضيف له وجهاً خلفياً
 *  (الأغلفة المغلقة لا تحتاج وجهاً خلفياً فلا نضاعف حجمها)
 */
function fixForUSDZ(wrap, stage) {
  const shellKeys = new Set([...stage.parts.values()].filter(r => r.shell).map(r => r.key));
  const meshes = [];
  wrap.traverse(m => { if (m.isMesh) meshes.push(m); });
  const inv = new THREE.Matrix4().copy(wrap.matrixWorld).invert();
  for (const m of meshes) {
    const neg = m.matrixWorld.determinant() < 0;
    let target = m;
    if (neg) {
      const geo = m.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      flipWinding(geo);
      target = new THREE.Mesh(geo, m.material); target.userData.partKey = m.userData.partKey; target.visible = m.visible;
      for (const ch of [...m.children]) wrap.attach(ch); // لا نفقد الأجزاء المعلّقة على الجزء المعكوس
      m.parent.remove(m); wrap.add(target);
      target.updateMatrixWorld(true);
    }
    if (m.material.side === THREE.DoubleSide && !shellKeys.has(m.userData.partKey) && target.visible) {
      const back = target.geometry.clone();
      flipWinding(back);
      const nrm = back.attributes.normal;
      if (nrm) { for (let i = 0; i < nrm.array.length; i++) nrm.array[i] = -nrm.array[i]; nrm.needsUpdate = true; }
      const bm = new THREE.Mesh(back, target.material);
      bm.position.copy(target.position); bm.quaternion.copy(target.quaternion); bm.scale.copy(target.scale);
      target.parent.add(bm);
    }
  }
  wrap.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ آيفون / آيباد
async function openQuickLook(stage, name) {
  const model = prepModel(stage, { usdz: true });
  if (!model) return;
  const { USDZExporter } = await import('../../vendor/three/addons/USDZExporter.js');
  const scene = new THREE.Scene(); scene.add(model); scene.updateMatrixWorld(true);
  const data = await new USDZExporter().parseAsync(scene, { quickLookCompatible: true, maxTextureSize: 1024 });
  const url = URL.createObjectURL(new Blob([data], { type: 'model/vnd.usdz+zip' }));
  const a = document.createElement('a');
  a.rel = 'ar'; a.href = url + '#allowsContentScaling=1'; a.download = (name || 'model') + '.usdz';
  a.append(document.createElement('img')); // عارض أبل يشترط وجود صورة داخل الرابط
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// ------------------------------------------------------------------ أندرويد (WebXR)
async function openWebXR(stage) {
  const model = prepModel(stage);
  if (!model) return;
  const overlay = h('div', { class: 'xr-overlay' },
    h('div', { class: 'xr-hint' }, 'وجّه الكاميرا نحو الطاولة أو الأرض ببطء، ثم اضغط على الشاشة لوضع المجسم'),
    h('div', { class: 'xr-bar' }));
  const bar = overlay.querySelector('.xr-bar');
  document.body.append(overlay);
  // الضغط على أزرار الشريط لا يعني «ضع المجسم هنا»
  overlay.addEventListener('beforexrselect', e => { if (e.target.closest('button')) e.preventDefault(); });

  let session;
  try {
    session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: overlay } });
  } catch (e) { overlay.remove(); throw e; }

  stage.pause();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType('local');
  await renderer.xr.setSession(session);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env; scene.environmentIntensity = 0.8;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(0.5, 2, 1); scene.add(sun);

  // ظل ناعم تحت المجسم ليبدو واقفاً على الطاولة
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  const sg = sc.getContext('2d'); const gr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(SIZE_M * 1.3, SIZE_M * 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.001; model.add(blob);
  model.visible = false; scene.add(model);

  const reticle = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.08, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  reticle.matrixAutoUpdate = false; reticle.visible = false; scene.add(reticle);

  const viewer = await session.requestReferenceSpace('viewer');
  const hitSrc = await session.requestHitTestSource({ space: viewer });
  const cam = renderer.xr.getCamera();
  session.addEventListener('select', () => {
    if (!reticle.visible) return;
    model.position.setFromMatrixPosition(reticle.matrix);
    // وجّه المجسم نحو الطالب
    const cp = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld);
    model.rotation.y = Math.atan2(cp.x - model.position.x, cp.z - model.position.z);
    model.visible = true;
    overlay.querySelector('.xr-hint').textContent = 'اضغط في مكان آخر لنقل المجسم • استخدم الأزرار للتكبير والتدوير';
  });

  const b = (ic, label, fn) => { const el = h('button', { class: 'xr-btn', 'aria-label': label, onclick: fn }, ic); bar.append(el); return el; };
  b('−', 'تصغير', () => model.scale.multiplyScalar(0.8));
  b('+', 'تكبير', () => model.scale.multiplyScalar(1.25));
  b('⟲', 'تدوير', () => { model.rotation.y += Math.PI / 6; });
  b('✕', 'إغلاق', () => session.end());

  renderer.setAnimationLoop((t, frame) => {
    if (frame) {
      const hits = frame.getHitTestResults(hitSrc);
      if (hits.length) {
        const pose = hits[0].getPose(renderer.xr.getReferenceSpace());
        reticle.visible = !!pose; if (pose) reticle.matrix.fromArray(pose.transform.matrix);
      } else reticle.visible = false;
    }
    renderer.render(scene, cam);
  });

  session.addEventListener('end', () => {
    renderer.setAnimationLoop(null);
    hitSrc.cancel?.();
    // النسخة تشارك أشكال المجسم الأصلي وخاماته؛ نحرّر فقط ما أنشأناه هنا
    blob.geometry.dispose(); blob.material.map.dispose(); blob.material.dispose();
    reticle.geometry.dispose(); reticle.material.dispose();
    env.dispose(); pmrem.dispose(); renderer.dispose();
    overlay.remove(); stage.resume();
  });
}

// ------------------------------------------------------------------ وضع الكاميرا (الحاسوب وغيره)
function cameraMode(stage, host) {
  let stream = null, video = null, hidden = [];
  function hideScenery() {
    hidden.forEach(o => { o.visible = true; }); hidden = [];
    const add = o => { if (o && o.visible) { o.visible = false; hidden.push(o); } };
    add(stage.groundDisc);
    stage.root.traverse(m => { if ((m.isMesh || m.isSprite || m.isPoints) && !m.userData.partKey) add(m); });
  }
  async function start() {
    if (!navigator.mediaDevices?.getUserMedia) { toast('الكاميرا غير متاحة في هذا المتصفح (تحتاج اتصالاً آمناً https)'); return false; }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false });
    } catch (e) {
      toast(e?.name === 'NotAllowedError' ? 'لم يُسمح باستخدام الكاميرا. يمكنك السماح بها من إعدادات المتصفح.' : 'تعذر تشغيل الكاميرا على هذا الجهاز');
      stream = null; return false;
    }
    video = h('video', { class: 'cam-bg', autoplay: true, muted: true, playsinline: true });
    video.muted = true; video.playsInline = true; video.srcObject = stream;
    // الكاميرا الأمامية تُعرض كالمرآة ليبدو التحرك طبيعياً
    const facing = stream.getVideoTracks()[0]?.getSettings?.().facingMode;
    if (facing !== 'environment') video.classList.add('mirror');
    stage.wrap.prepend(video);
    video.play().catch(() => {});
    host.classList.add('cam-on');
    hideScenery();
    return true;
  }
  function stop() {
    stream?.getTracks().forEach(t => t.stop()); stream = null;
    video?.remove(); video = null;
    host.classList.remove('cam-on');
    hidden.forEach(o => { o.visible = true; }); hidden = [];
  }
  return {
    get on() { return !!stream; },
    async toggle() { if (stream) { stop(); return false; } return start(); },
    refresh() { if (stream) hideScenery(); }, // بعد تبديل المجسم
    stop,
  };
}

// ------------------------------------------------------------------ الزر
/**
 * زر واحد في شريط أدوات المستكشف يختار الطريقة المناسبة للجهاز.
 * يعيد { el, refresh, dispose }
 */
export function arTool(stage, host, getName) {
  const cam = cameraMode(stage, host);
  let mode = supportsQuickLook() ? 'quicklook' : 'camera';
  const label = () => mode === 'camera' ? (cam.on ? 'إيقاف الكاميرا' : 'وضع الكاميرا') : 'شوفه في غرفتك';
  const el = h('button', { class: 'tool-btn', title: 'الواقع المعزز', onclick: run }, icon(mode === 'camera' ? 'camera' : 'ar', 20), h('span', {}, label()));
  const sync = () => { el.querySelector('span').textContent = label(); el.setAttribute('aria-label', label()); el.classList.toggle('on', cam.on); };
  sync();
  if (mode === 'camera') supportsWebXR().then(ok => {
    if (!ok) return;
    mode = 'webxr';
    el.querySelector('svg')?.replaceWith(icon('ar', 20));
    sync();
  });
  let busy = false;
  async function run() {
    if (busy) return; busy = true; el.classList.add('busy');
    try {
      if (mode === 'quicklook') { toast('جاري تجهيز المجسم للواقع المعزز…'); await openQuickLook(stage, getName?.()); }
      else if (mode === 'webxr') await openWebXR(stage);
      else await cam.toggle();
    } catch (e) {
      console.warn(e);
      // إن فشل الواقع المعزز نعرض وضع الكاميرا بديلاً
      if (mode === 'webxr') { toast('تعذر تشغيل الواقع المعزز، جرّب وضع الكاميرا'); mode = 'camera'; el.querySelector('svg')?.replaceWith(icon('camera', 20)); }
      else toast('تعذر فتح الواقع المعزز على هذا الجهاز');
    } finally { busy = false; el.classList.remove('busy'); sync(); }
  }
  return { el, refresh: () => cam.refresh(), dispose: () => cam.stop() };
}
