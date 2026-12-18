// =====================================================================
// Stage: محرك العرض ثلاثي الأبعاد المشترك لجميع المختبرات
// إضاءة PBR + بيئة انعكاس + ظلال + اختيار الأجزاء + عزل + مقطع + تسميات
// =====================================================================
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/three/addons/OrbitControls.js';
import { RoomEnvironment } from '../../vendor/three/addons/RoomEnvironment.js';
import { settings } from './store.js';

export function detectQuality() {
  const q = settings().quality;
  if (q && q !== 'auto') return q;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 8;
  if (isMobile() && (cores <= 4 || mem <= 3)) return 'low';
  if (isMobile() || cores <= 4) return 'medium';
  return 'high';
}

/** جوال أو لوحي (يشمل آيباد الذي يعرّف نفسه كجهاز ماك) */
export function isMobile() {
  const ua = navigator.userAgent;
  return /Android|iPhone|iPod|iPad|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
}

/** خامات أخف للأجهزة المتوسطة والضعيفة: بلا لمعان القماش، وبلا طبقة اللمعة إلا للزجاج والهلام */
function lighten(m) {
  const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
  for (const mt of mats) {
    if (!mt.isMeshPhysicalMaterial || mt.userData.__lite) continue;
    mt.userData.__lite = true;
    let ch = false;
    if (mt.sheen > 0) { mt.sheen = 0; ch = true; }
    if (mt.clearcoat > 0 && !mt.transparent) { mt.clearcoat = 0; ch = true; }
    if (ch) mt.needsUpdate = true;
  }
}

let envCache = new WeakMap();

export function createStage(container, opts = {}) {
  const quality = detectQuality();
  const o = Object.assign({
    camera: [0, 1.2, 6], target: [0, 0, 0], fov: 38, minDist: 1.5, maxDist: 18,
    ground: true, groundY: -1.6, groundColor: '#6f9fd8', autoRotate: false, exposure: 1.05,
    enablePan: false, maxPolar: Math.PI * 0.92, background: null, envIntensity: 1,
  }, opts);

  const renderer = new THREE.WebGLRenderer({ antialias: quality !== 'low', alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!o.preserve });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, quality === 'high' ? 2 : quality === 'medium' ? 1.5 : 1));
  const lite = quality !== 'high';
  // الجوال: 30 إطاراً في الثانية تكفي للتدوير وتوفر البطارية والحرارة
  const minFrameMs = lite && isMobile() ? 1000 / 30 - 3 : 0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = o.exposure;
  renderer.shadowMap.enabled = quality !== 'low';
  renderer.shadowMap.type = quality === 'high' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  renderer.localClippingEnabled = true;
  renderer.domElement.className = 'stage-canvas';
  renderer.domElement.setAttribute('aria-label', 'مجسم ثلاثي الأبعاد: اسحب للتدوير، واستخدم العجلة أو إصبعين للتكبير');
  renderer.domElement.tabIndex = 0;

  const wrap = document.createElement('div');
  wrap.className = 'stage';
  const labelLayer = document.createElement('div');
  labelLayer.className = 'label-layer';
  wrap.append(renderer.domElement, labelLayer);
  container.append(wrap);

  const scene = new THREE.Scene();
  if (o.background) scene.background = new THREE.Color(o.background);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = o.envIntensity;

  const camera = new THREE.PerspectiveCamera(o.fov, 1, 0.05, 200);
  camera.position.set(...o.camera);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...o.target);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = o.minDist; controls.maxDistance = o.maxDist;
  controls.enablePan = o.enablePan; controls.maxPolarAngle = o.maxPolar;
  controls.autoRotate = o.autoRotate; controls.autoRotateSpeed = 0.6;
  controls.rotateSpeed = 0.8; controls.zoomSpeed = 0.9;
  controls.update();
  const home = { pos: camera.position.clone(), target: controls.target.clone() };

  // lights
  const hemi = new THREE.HemisphereLight(0xeaf4ff, 0x8fb0d6, 0.75);
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 7, 5);
  key.castShadow = quality !== 'low';
  key.shadow.mapSize.set(quality === 'high' ? 2048 : 1024, quality === 'high' ? 2048 : 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  const rim = new THREE.DirectionalLight(o.rimColor || 0x6ee7ff, 1.1);
  rim.position.set(-5, 3, -6);
  // إضاءة تعبئة أمامية ناعمة (بلا ظلال) تفتح الظلال القاسية على الوجه الأمامي للمجسم
  const fill = new THREE.DirectionalLight(0xfff4e6, 0.45);
  fill.position.set(-3, 1.5, 6);
  scene.add(hemi, key, key.target, rim, fill);
  const keyDir = key.position.clone().normalize();

  // ground: soft radial glow + shadow catcher
  let contact = null, groundDisc = null;
  if (o.ground) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, o.groundColor + '99'); grd.addColorStop(0.4, o.groundColor + '33'); grd.addColorStop(0.72, o.groundColor + '00'); grd.addColorStop(1, o.groundColor + '00');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(o.groundSize || 6, 64), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = o.groundY; disc.renderOrder = -1;
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.24, color: 0x1e3a5f }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = o.groundY + 0.002; shadow.receiveShadow = true;
    scene.add(disc, shadow); groundDisc = disc;
    // ظل التلامس: بقعة داكنة ناعمة تحت المجسم مباشرة (إحساس بالثقل والعمق مثل الإطباق المحيطي)
    const cc = document.createElement('canvas'); cc.width = cc.height = 128;
    const cg = cc.getContext('2d'); const cgr = cg.createRadialGradient(64, 64, 0, 64, 64, 64);
    cgr.addColorStop(0, 'rgba(15,30,55,0.55)'); cgr.addColorStop(0.45, 'rgba(15,30,55,0.28)'); cgr.addColorStop(1, 'rgba(15,30,55,0)');
    cg.fillStyle = cgr; cg.fillRect(0, 0, 128, 128);
    const ctex = new THREE.CanvasTexture(cc);
    contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: ctex, transparent: true, depthWrite: false }));
    contact.rotation.x = -Math.PI / 2; contact.position.y = o.groundY + 0.004; contact.renderOrder = -1; contact.visible = false;
    scene.add(contact);
  }

  const root = new THREE.Group();
  scene.add(root);

  // ملاءمة الظلال لحجم المجسم: كاميرا ظل مضبوطة حول المجسم (ظل أدق) + ظل تلامس بحجمه وموضعه
  let needsFit = true;
  const fitBox = new THREE.Box3(), fitC = new THREE.Vector3(), fitS = new THREE.Vector3();
  function fitShadows() {
    needsFit = false;
    fitBox.makeEmpty();
    root.traverseVisible(m => { if (m.isMesh || m.isInstancedMesh) fitBox.expandByObject(m); });
    if (fitBox.isEmpty()) return;
    fitBox.getCenter(fitC); fitBox.getSize(fitS);
    const r = Math.max(1, fitS.length() * 0.6);
    key.target.position.copy(fitC);
    key.position.copy(fitC).addScaledVector(keyDir, r * 2.5);
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.1, far: r * 5 });
    key.shadow.camera.updateProjectionMatrix();
    if (contact) {
      const gap = fitBox.min.y - o.groundY; // كلما ارتفع المجسم عن الأرض خفّ ظل التلامس
      contact.visible = gap < fitS.y * 0.9 + 0.6;
      contact.material.opacity = Math.max(0.25, 1 - Math.max(0, gap) / (fitS.y + 0.8));
      contact.scale.set(Math.max(0.6, fitS.x * 0.9), Math.max(0.6, fitS.z * 0.9), 1);
      contact.position.x = fitC.x; contact.position.z = fitC.z;
    }
  }

  // ------------------------------------------------------ parts registry
  const parts = new Map(); // key -> {key, obj, shell, label, anchor, labelEl, visible, meshes}
  let hovered = null, selected = null, isolated = null;
  const accent = new THREE.Color(o.accent || '#5eead4');

  function registerPart(key, obj, meta = {}) {
    const meshes = [];
    obj.traverse(m => {
      if (!m.isMesh && !m.isInstancedMesh) return;
      m.userData.partKey = key;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const cloned = mats.map(mt => {
        const c = mt.userData.__shared ? mt : mt.clone();
        c.userData.base = { opacity: c.opacity, transparent: c.transparent, depthWrite: c.depthWrite, emissive: c.emissive?.clone(), ei: c.emissiveIntensity ?? 1 };
        return c;
      });
      m.material = Array.isArray(m.material) ? cloned : cloned[0];
      meshes.push(m);
    });
    const rec = { key, obj, meshes, shell: !!meta.shell, label: meta.label || key, anchor: meta.anchor || null, visible: true, labelEl: null, pickable: meta.pickable !== false };
    if (meta.label && o.labels !== false) {
      const el = document.createElement('button');
      el.className = 'p-label'; el.textContent = meta.label; el.tabIndex = -1;
      el.addEventListener('click', e => { e.stopPropagation(); api.select(key, true); });
      labelLayer.append(el); rec.labelEl = el;
    }
    parts.set(key, rec);
    return rec;
  }

  function eachMat(rec, fn) { rec.meshes.forEach(m => (Array.isArray(m.material) ? m.material : [m.material]).forEach(fn)); }
  function paint() {
    for (const rec of parts.values()) {
      const ghost = isolated && isolated !== rec.key;
      eachMat(rec, mt => {
        const b = mt.userData.base; if (!b) return;
        if (ghost) { mt.transparent = true; mt.opacity = Math.min(b.opacity, 0.07); mt.depthWrite = false; }
        else { mt.transparent = b.transparent; mt.opacity = b.opacity; mt.depthWrite = b.depthWrite; }
        if (mt.emissive) {
          const hi = rec.key === selected ? 0.55 : rec.key === hovered ? 0.3 : 0;
          if (hi) { mt.emissive.copy(accent); mt.emissiveIntensity = hi; }
          else { mt.emissive.copy(b.emissive); mt.emissiveIntensity = b.ei; }
        }
        mt.needsUpdate = true;
      });
      rec.obj.visible = rec.visible;
      if (rec.labelEl) rec.labelEl.classList.toggle('sel', rec.key === selected);
    }
  }

  // ------------------------------------------------------ picking
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let clipPlanes = [];
  let lastHitKeys = [];
  function pickAt(clientX, clientY) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const targets = [];
    for (const rec of parts.values()) if (rec.visible && rec.pickable && (!isolated || isolated === rec.key)) targets.push(...rec.meshes);
    const hits = ray.intersectObjects(targets, false).filter(hit => {
      if (!hit.object.visible || !isVisibleChain(hit.object)) return false;
      const mt = Array.isArray(hit.object.material) ? hit.object.material[0] : hit.object.material;
      if (mt.clippingPlanes?.length) return mt.clippingPlanes.every(p => p.distanceToPoint(hit.point) >= 0);
      return true;
    });
    lastHitKeys = [...new Set(hits.map(hh => hh.object.userData.partKey))];
    if (!hits.length) return null;
    const solid = hits.find(hh => !parts.get(hh.object.userData.partKey)?.shell);
    return solid || hits[0];
  }
  function isVisibleChain(obj) { for (let x = obj; x; x = x.parent) if (!x.visible) return false; return true; }

  let down = null;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; stopTween(); });
  el.addEventListener('pointerup', e => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    if (moved < 7 && performance.now() - down.t < 600) {
      const hit = pickAt(e.clientX, e.clientY);
      const k = hit ? hit.object.userData.partKey : null;
      if (api.onClickPoint) api.onClickPoint(hit, e);
      api.select(k, true, hit);
    }
    down = null;
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || down) return;
    const hit = parts.size ? pickAt(e.clientX, e.clientY) : null;
    const k = hit ? hit.object.userData.partKey : null;
    if (k !== hovered) { hovered = k; el.style.cursor = k ? 'pointer' : 'grab'; paint(); api.onHover?.(k); }
  });
  el.addEventListener('pointerleave', () => { if (hovered) { hovered = null; paint(); } });

  // ------------------------------------------------------ camera tween
  let tween = null;
  function stopTween() { tween = null; }
  function flyTo(pos, target, ms = 700) {
    tween = { t0: performance.now(), ms, p0: camera.position.clone(), p1: pos.clone(), q0: controls.target.clone(), q1: target.clone() };
  }
  function focusObject(obj, factor = 2.6) {
    const box = new THREE.Box3().setFromObject(obj);
    if (box.isEmpty()) return;
    const sph = box.getBoundingSphere(new THREE.Sphere());
    const dir = camera.position.clone().sub(controls.target).normalize();
    const dist = Math.max(controls.minDistance * 1.05, sph.radius * factor / Math.tan((camera.fov * Math.PI) / 360) * 0.55);
    flyTo(sph.center.clone().add(dir.multiplyScalar(dist)), sph.center);
  }

  // ------------------------------------------------------ loop
  const frameFns = new Set();
  const clock = new THREE.Clock();
  let running = true, visible = true, raf = 0, disposed = false, lastT = 0;
  const tmp = new THREE.Vector3();
  // تجهيز مسبق: عند إضافة مجسم جديد نترجم خاماته للمعالج الرسومي في الخلفية قبل رسمه،
  // فتظهر علامة «جاري التحميل» بدل أن تتجمد الشاشة
  let needsWarm = true, warming = false, spinT = 0, afterWarm = null;
  function release() { disposeTree(scene, env); env.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss?.(); }
  const spinner = document.createElement('div');
  spinner.className = 'stage-loading'; spinner.setAttribute('role', 'status');
  spinner.innerHTML = '<span></span>جاري تجهيز المجسم…';
  function warm() {
    needsWarm = false;
    if (lite) scene.traverse(lighten);
    if (!renderer.compileAsync) return;
    warming = true;
    spinT = setTimeout(() => wrap.append(spinner), 120);
    const done = () => { warming = false; clearTimeout(spinT); spinner.remove(); if (afterWarm) { afterWarm(); afterWarm = null; } };
    renderer.compileAsync(scene, camera).then(done, done);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!running || !visible || document.hidden || disposed) return;
    if (needsWarm) warm();
    if (warming) return;
    if (minFrameMs && now - lastT < minFrameMs) return;
    lastT = now;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (tween) {
      const k = Math.min(1, (performance.now() - tween.t0) / tween.ms), e = 1 - Math.pow(1 - k, 3);
      camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.q0, tween.q1, e);
      if (k >= 1) tween = null;
    }
    controls.update();
    frameFns.forEach(fn => fn(dt, t));
    if (needsFit) fitShadows();
    renderer.render(scene, camera);
    updateLabels();
  }
  function updateLabels() {
    if (!labelsOn) return;
    const w = el.clientWidth, hh = el.clientHeight;
    for (const rec of parts.values()) {
      if (!rec.labelEl) continue;
      const show = rec.visible && isVisibleChain(rec.obj) && (!isolated || isolated === rec.key);
      if (!show) { rec.labelEl.style.display = 'none'; continue; }
      if (rec.anchor) tmp.copy(rec.anchor).applyMatrix4(rec.obj.matrixWorld);
      else new THREE.Box3().setFromObject(rec.obj).getCenter(tmp);
      tmp.project(camera);
      if (tmp.z > 1) { rec.labelEl.style.display = 'none'; continue; }
      rec.labelEl.style.display = '';
      rec.labelEl.style.transform = `translate(-50%,-50%) translate(${(tmp.x * 0.5 + 0.5) * w}px, ${(-tmp.y * 0.5 + 0.5) * hh}px)`;
    }
  }
  let labelsOn = o.labelsOn ?? settings().labels;
  labelLayer.style.display = labelsOn ? '' : 'none';

  const ro = new ResizeObserver(() => {
    const w = wrap.clientWidth, hh = wrap.clientHeight;
    if (!w || !hh) return;
    renderer.setSize(w, hh, false);
    camera.aspect = w / hh;
    // الشاشات الضيقة (الجوال عمودياً): نوسّع زاوية الرؤية الرأسية لنحافظ على الزاوية الأفقية
    // التي صُمّم عليها المشهد، فلا تُقصّ أطراف المجسمات
    const REF = 1.1;
    camera.fov = camera.aspect >= REF ? o.fov
      : Math.min(72, 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(o.fov) / 2) * REF / camera.aspect)));
    camera.updateProjectionMatrix();
  });
  ro.observe(wrap);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; });
  io.observe(wrap);
  raf = requestAnimationFrame(frame);

  const api = {
    THREE, scene, camera, renderer, controls, root, quality, wrap, labelLayer, parts, key,
    get groundDisc() { return groundDisc; },
    add(...objs) { root.add(...objs); needsFit = true; needsWarm = true; return objs[0]; },
    /** أعد ملاءمة الظلال (مثلاً بعد تغيير حجم المجسم أو إظهار أجزاء جديدة) */
    refit() { needsFit = true; },
    registerPart(...a) { needsWarm = true; return registerPart(...a); },
    /** all part keys under the last pick ray (front to back) */
    lastHitKeys: () => lastHitKeys,
    onFrame(fn) { frameFns.add(fn); return () => frameFns.delete(fn); },
    onPick: null, onClickPoint: null, onHover: null,
    select(k, user = false, hit = null) {
      selected = k; paint();
      if (api.onPick) api.onPick(k, hit, user);
    },
    get selected() { return selected; },
    isolate(k) { isolated = k; paint(); if (k) focusObject(parts.get(k).obj); },
    get isolated() { return isolated; },
    setPartVisible(k, v) { const r = parts.get(k); if (r) { r.visible = v; paint(); } },
    focus(k) { const r = parts.get(k); if (r) focusObject(r.obj); },
    focusObject, flyTo,
    reset() { isolated = null; selected = null; paint(); flyTo(home.pos, home.target); },
    setHome(pos, target) { home.pos.set(...pos); home.target.set(...target); },
    setLabels(on) { labelsOn = on; labelLayer.style.display = on ? '' : 'none'; },
    get labelsOn() { return labelsOn; },
    setClip(plane, keys) {
      clipPlanes = plane ? [plane] : [];
      for (const k of keys) { const r = parts.get(k); if (!r) continue; eachMat(r, mt => { mt.clippingPlanes = plane ? [plane] : null; mt.clipShadows = true; mt.needsUpdate = true; }); }
    },
    /** احذف كل محتوى المشهد وحرّر ذاكرته من المعالج الرسومي (عند التبديل بين المجسمات) */
    clearRoot() {
      const kids = [...root.children];
      for (const k of kids) { root.remove(k); disposeTree(k, env, false); }
      needsFit = true;
    },
    clearParts() {
      for (const r of parts.values()) r.labelEl?.remove();
      parts.clear(); selected = hovered = isolated = null;
    },
    pause() { running = false; }, resume() { running = true; clock.getDelta(); },
    pickAt,
    screenshot() { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); },
    dispose() {
      if (disposed) return; disposed = true;
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); controls.dispose();
      clearTimeout(spinT); wrap.remove();
      // إن غادر الطالب أثناء تجهيز المجسم: ننتظر انتهاء الترجمة ثم نحرّر (وإلا تعطل المكتبة)
      if (warming) afterWarm = release; else release();
    },
  };
  return api;
}

// ------------------------------------------------------------------ material helpers
export function mat(color, o = {}) {
  return new THREE.MeshPhysicalMaterial(Object.assign({ color: new THREE.Color(color), roughness: 0.45, metalness: 0, clearcoat: 0.3, clearcoatRoughness: 0.4 }, o));
}
export function glassMat(color, opacity = 0.35, o = {}) {
  return mat(color, Object.assign({ transparent: true, opacity, roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide, depthWrite: false }, o));
}
export function metalMat(color, roughness = 0.3, o = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(color), metalness: 1, roughness }, o));
}

/** Displace a geometry's vertices along normals using smooth value-noise for organic shapes */
export function organic(geo, amp = 0.08, freq = 2.2, seed = 1) {
  // displace radially from the centre: vertices that share a position (non-indexed or seam/edge duplicates)
  // move identically, so the surface never cracks open
  const pos = geo.attributes.position, n = new THREE.Vector3(), v = new THREE.Vector3();
  geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(new THREE.Vector3());
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i); n.copy(v).sub(c); if (n.lengthSq() < 1e-12) n.set(0, 1, 0); n.normalize();
    const d = noise3(v.x * freq + seed, v.y * freq + seed * 2, v.z * freq + seed * 3) * amp;
    v.addScaledVector(n, d); pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return geo;
}
// smooth 3D value noise (deterministic, no deps)
function hash(x, y, z) { let h = x * 374761393 + y * 668265263 + z * 2147483647; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) & 0xffff) / 0xffff; }
export function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const s = t => t * t * (3 - 2 * t);
  const u = s(xf), v = s(yf), w = s(zf);
  const L = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash(xi + dx, yi + dy, zi + dz);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}
export function fbm(x, y, z, oct = 4) { let a = 0.5, f = 1, s = 0; for (let i = 0; i < oct; i++) { s += a * noise3(x * f, y * f, z * f); a *= 0.5; f *= 2; } return s; }

/** Canvas texture helper */
/** حرّر الأشكال والصور لكل ما تحت الكائن (لا يمسّ خامة البيئة المشتركة).
 *  programs=false: نُبقي برامج التظليل المترجمة ليُعاد استخدامها فوراً عند الرجوع للمجسم بلا تجمّد */
export function disposeTree(obj, keep = null, programs = true) {
  obj.traverse(m => {
    if (m.geometry) m.geometry.dispose();
    const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : [];
    mats.forEach(mt => {
      for (const v of Object.values(mt)) if (v?.isTexture && v !== keep && !v.isRenderTargetTexture) v.dispose();
      if (programs) mt.dispose();
    });
    if (m.isSprite && m.material?.map) m.material.map.dispose();
  });
}

export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (opts.color !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

/** Seeded random */
export function rng(seed = 1) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

/** Arrow (shaft + cone) for force vectors */
export function arrow(color = '#facc15', len = 1, radius = 0.04) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, roughness: 0.4 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 16), m);
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.6, radius * 6, 20), m);
  g.add(shaft, head);
  g.setLength = L => { L = Math.max(0.05, L); shaft.scale.y = L; shaft.position.y = L / 2; head.position.y = L + radius * 3; };
  g.setLength(len);
  return g;
}

/** Text sprite (for in-scene numeric labels) */
export function textSprite(text, o = {}) {
  const fs = o.size || 64, pad = 18;
  const c = document.createElement('canvas'); const g = c.getContext('2d');
  g.font = `700 ${fs}px Cairo, Tahoma, sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + pad * 2; c.width = w; c.height = fs + pad * 2;
  g.font = `700 ${fs}px Cairo, Tahoma, sans-serif`; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.bg !== false) { g.fillStyle = o.bg || 'rgba(8,20,40,.78)'; roundRect(g, 0, 0, w, c.height, 22); g.fill(); }
  g.fillStyle = o.color || '#fff'; g.fillText(text, w / 2, c.height / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: o.depthTest ?? false, transparent: true }));
  const k = (o.scale || 0.35) / fs * 2;
  s.scale.set(w * k / 2, c.height * k / 2, 1);
  s.renderOrder = 10;
  s.userData.update = txt => { s.material.map.dispose(); const n = textSprite(txt, o); s.material.map = n.material.map; s.scale.copy(n.scale); };
  return s;
}
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

export { THREE };
