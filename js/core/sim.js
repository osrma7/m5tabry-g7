// أدوات مشتركة لواجهات المحاكاة: منزلقات، أزرار مقطعية، قراءات، لوحة رسم ثنائية الأبعاد
import { h, icon, fmt } from './ui.js';

export function slider({ label, min, max, step = 1, value, unit = '', onInput, format }) {
  const out = h('b', {});
  const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label });
  const show = () => { out.textContent = (format ? format(+inp.value) : fmt(+inp.value)) + (unit ? ' ' + unit : ''); };
  inp.addEventListener('input', () => { show(); onInput?.(+inp.value); });
  show();
  const el = h('div', { class: 'ctl' }, h('label', {}, h('span', {}, label), out), inp);
  el.input = inp; el.set = v => { inp.value = v; show(); }; el.get = () => +inp.value;
  return el;
}
export function seg(options, value, onChange) {
  const el = h('div', { class: 'seg', role: 'radiogroup' });
  const paint = () => [...el.children].forEach(b => b.classList.toggle('on', b.dataset.v === String(value)));
  for (const [v, t] of options) el.append(h('button', { type: 'button', 'data-v': v, onclick: () => { value = v; paint(); onChange(v); } }, t));
  paint();
  el.set = v => { value = v; paint(); };
  return el;
}
export function readout(label, value = '—') {
  const b = h('b', {}, value);
  const el = h('div', { class: 'readout' }, h('span', {}, label), b);
  el.set = v => (b.textContent = v);
  return el;
}
export function simLayout(host) {
  const stageHost = h('div', { class: 'sim-stage' });
  const reads = h('div', { class: 'readouts' });
  const controls = h('div', { class: 'sim-controls' });
  stageHost.append(reads);
  host.append(stageHost, controls);
  return { stageHost, reads, controls };
}
export const playBtn = (label, fn, ic = 'play') => h('button', { class: 'btn primary', onclick: fn }, icon(ic, 18), label);

/** HiDPI 2D canvas that tracks its container size */
export function canvas2d(host, draw) {
  const c = h('canvas', { class: 'sim2d' });
  host.append(c);
  const g = c.getContext('2d');
  let w = 0, hh = 0, raf = 0, alive = true, last = performance.now();
  const measure = () => {
    const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (Math.abs(r.width - w) < 0.5 && Math.abs(r.height - hh) < 0.5) return;
    w = r.width; hh = r.height; c.width = Math.max(1, w * d); c.height = Math.max(1, hh * d); g.setTransform(d, 0, 0, d, 0, 0);
  };
  const ro = new ResizeObserver(measure);
  ro.observe(c);
  let n = 0;
  const loop = t => {
    if (!alive) return; raf = requestAnimationFrame(loop);
    if (!w || (++n % 30 === 0)) measure(); // also re-measure periodically (some browsers delay ResizeObserver)
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (w && hh && !document.hidden) draw(g, w, hh, dt, t / 1000);
  };
  raf = requestAnimationFrame(loop);
  return { canvas: c, g, dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); c.remove(); } };
}
