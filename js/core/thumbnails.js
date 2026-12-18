// صور مصغرة حقيقية لبطاقات المختبرات: تُرسم من المجسمات ثلاثية الأبعاد نفسها بعارض واحد
import * as THREE from 'three';
import { RoomEnvironment } from '../../vendor/three/addons/RoomEnvironment.js';
import { LABS } from '../content/curriculum.js';

const cache = new Map();
const waiters = new Map();
const VERSION = 'v4';

export function getThumb(id) {
  if (cache.has(id)) return cache.get(id);
  try { const s = sessionStorage.getItem(`thumb.${VERSION}.${id}`); if (s) { cache.set(id, s); return s; } } catch { /* ignore */ }
  return null;
}
export function whenThumb(id, fn) {
  const t = getThumb(id); if (t) { fn(t); return; }
  if (!waiters.has(id)) waiters.set(id, []);
  waiters.get(id).push(fn);
}

let started = false;
export async function renderAllThumbs() {
  if (started) return; started = true;
  const todo = LABS.filter(l => !getThumb(l.id));
  if (!todo.length) return;
  const W = 640, H = 400;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  for (const l of todo) {
    await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 300 }));
    try {
      const mod = await import(`../labs/${l.id}.js`);
      if (!mod.hero) continue;
      const scene = new THREE.Scene(); scene.environment = env;
      scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x8fb0d6, 0.8));
      const d = new THREE.DirectionalLight(0xffffff, 2.4); d.position.set(3, 5, 4); scene.add(d);
      const rim = new THREE.DirectionalLight(new THREE.Color(l.color), 1.6); rim.position.set(-4, 2, -4); scene.add(rim);
      const obj = mod.hero(THREE);
      scene.add(obj);
      const box = new THREE.Box3().setFromObject(obj), sph = box.getBoundingSphere(new THREE.Sphere());
      const cam = new THREE.PerspectiveCamera(32, W / H, 0.05, 100);
      const dir = new THREE.Vector3(...(obj.userData.view || [0.55, 0.45, 1])).normalize();
      cam.position.copy(sph.center).addScaledVector(dir, sph.radius / Math.sin((32 * Math.PI) / 360) * 0.92);
      cam.lookAt(sph.center);
      renderer.setClearColor(0x000000, 0);
      renderer.render(scene, cam);
      const url = renderer.domElement.toDataURL('image/webp', 0.86);
      cache.set(l.id, url);
      try { sessionStorage.setItem(`thumb.${VERSION}.${l.id}`, url); } catch { /* quota */ }
      (waiters.get(l.id) || []).forEach(fn => fn(url)); waiters.delete(l.id);
      scene.traverse(m => { m.geometry?.dispose(); const ms = m.material ? [].concat(m.material) : []; ms.forEach(x => { x.map?.dispose(); x.dispose(); }); });
    } catch (e) { console.warn('thumb', l.id, e); }
  }
  env.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss?.();
}
