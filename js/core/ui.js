// UI helpers: element builder, icons, toasts, modals, celebration, sound
import { settings, BADGES } from './store.js';

// Optional children (`cond ? el : null`) are common in this codebase: make native append/prepend skip
// null/undefined/false instead of printing the word "null".
for (const P of [Element.prototype, DocumentFragment.prototype]) for (const m of ['append', 'prepend']) {
  const orig = P[m];
  P[m] = function (...nodes) { return orig.apply(this, nodes.filter(n => n != null && n !== false)); };
}

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sv == null) continue; if (sk.startsWith('--')) el.style.setProperty(sk, sv); else el.style[sk] = sv; } }
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const fmt = (n, d = 2) => {
  const v = Math.round(n * 10 ** d) / 10 ** d;
  return v.toLocaleString('ar-EG-u-nu-latn', { maximumFractionDigits: d });
};
export const pct = x => Math.round(x * 100) + '%';
export function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ------------------------------------------------------------------ icons
const P = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  flask: 'M9 3h6M10 3v6L4.5 18.5A2 2 0 006.2 21.5h11.6a2 2 0 001.7-3L14 9V3M7 15h10',
  back: 'M9 6l6 6-6 6',
  next: 'M15 6l-6 6 6 6',
  close: 'M6 6l12 12M18 6L6 18',
  rotate: 'M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
  eyeoff: 'M3 3l18 18M10.6 5.1A10 10 0 0112 5c6.5 0 10 7 10 7a17 17 0 01-3.2 4.2M6.6 6.6A17 17 0 002 12s3.5 7 10 7a9.8 9.8 0 005.4-1.6M9.9 9.9a3 3 0 004.2 4.2',
  layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5',
  ar: 'M12 2l9 5v10l-9 5-9-5V7l9-5zM12 12l9-5M12 12v10M12 12L3 7',
  camera: 'M4 7h3l2-3h6l2 3h3a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1zM12 17a4 4 0 100-8 4 4 0 000 8z',
  tag: 'M3 12V4a1 1 0 011-1h8l9 9-9 9-9-9zM8 8h.01',
  play: 'M7 4l13 8-13 8V4z',
  pause: 'M7 4h4v16H7zM13 4h4v16h-4z',
  reset: 'M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8M3 3v5h5',
  check: 'M4 12l5 5L20 6',
  x: 'M6 6l12 12M18 6L6 18',
  star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.4 6.5 20.4l1-6.3L3 9.7l6.2-.9L12 3z',
  trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0V4zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  users: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M16 3.5a4 4 0 010 7.5M22 21a7 7 0 00-5-6.7',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  download: 'M12 3v12M7 10l5 5 5-5M4 21h16',
  upload: 'M12 21V9M7 14l5-5 5 5M4 3h16',
  chat: 'M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z',
  settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
  info: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 16v-4M12 8h.01',
  bulb: 'M9 18h6M10 22h4M12 2a7 7 0 00-4 12.7V17h8v-2.3A7 7 0 0012 2z',
  compass: 'M12 22a10 10 0 100-20 10 10 0 000 20zM16 8l-2 6-6 2 2-6 6-2z',
  cell: 'M12 21c5 0 9-4 9-9s-4-9-9-9-9 4-9 9 4 9 9 9zM12 15a3 3 0 100-6 3 3 0 000 6zM6.5 8.5h.01M17 16h.01M16.5 7.5h.01',
  dna: 'M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12M8.5 6h7M8.5 18h7M10 9.5h4M10 14.5h4',
  speed: 'M12 14l4-5M4.9 19a9 9 0 1114.2 0',
  gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
  fern: 'M12 22V8M12 8c0-3 2-5 2-5M12 12l-4-2M12 12l4-2M12 16l-5-2M12 16l5-2M12 19l-3-1.5M12 19l3-1.5',
  leaf: 'M5 21c0-9 5-15 16-16-1 11-7 16-16 16zM5 21l8-8',
  gem: 'M6 3h12l4 6-10 12L2 9l4-6zM2 9h20M12 21L8 9l4-6 4 6-4 12',
  rock: 'M3 18l3-8 5-4 6 2 4 6-2 5H3z',
  atom: 'M12 13a1 1 0 100-2 1 1 0 000 2zM12 21c-4 0-6-4-6-9s2-9 6-9 6 4 6 9-2 9-6 9zM4.2 16.5C2.2 13 6 7.8 12 4.5M19.8 7.5C21.8 11 18 16.2 12 19.5',
  target: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 18a6 6 0 100-12 6 6 0 000 12zM12 14a2 2 0 100-4 2 2 0 000 4z',
  lock: 'M5 11h14v10H5zM8 11V7a4 4 0 018 0v4',
  focus: 'M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5',
  scissors: 'M6 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12',
  sound: 'M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a10 10 0 010 14',
  mute: 'M11 5L6 9H2v6h4l5 4V5zM22 9l-6 6M16 9l6 6',
  sun: 'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',
  moon: 'M21 12.8A9 9 0 1111.2 3 7 7 0 0021 12.8z',
  wifi: 'M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 20h.01M2 9a15 15 0 0120 0',
  server: 'M3 4h18v6H3zM3 14h18v6H3zM7 7h.01M7 17h.01',
  book: 'M4 19.5A2.5 2.5 0 016.5 17H20V3H6.5A2.5 2.5 0 004 5.5v14zM4 19.5A2.5 2.5 0 006.5 22H20v-5',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  clock: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  puzzle: 'M10 3h4v3a2 2 0 104 0V3h3v7h-3a2 2 0 100 4h3v7h-7v-3a2 2 0 10-4 0v3H3v-7h3a2 2 0 100-4H3V3h7z',
  microscope: 'M6 18h8M3 22h18M14 22a7 7 0 100-14h-1M9 14h2M9 12a2 2 0 01-2-2V6h6v4a2 2 0 01-2 2zM12 6V3a1 1 0 00-1-1H9a1 1 0 00-1 1v3',
  home2: 'M3 12l9-9 9 9M9 21V12h6v9',
  expand: 'M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7',
  drop: 'M12 2.7l5.7 5.7a8 8 0 11-11.4 0z',
  link: 'M10 13a5 5 0 007.5.5l3-3a5 5 0 00-7-7l-1.7 1.7M14 11a5 5 0 00-7.5-.5l-3 3a5 5 0 007 7l1.7-1.7',
  hand: 'M18 11V6a2 2 0 00-4 0v5M14 10V4a2 2 0 00-4 0v6M10 10.5V6a2 2 0 00-4 0v8a8 8 0 0016 0v-3a2 2 0 00-4 0',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7l1-8z',
  circuit: 'M4 7h5M15 7h5v10h-5M9 17H4V7M9 5v4M11 6v2M12 17a2 2 0 104 0 2 2 0 00-4 0',
  jelly: 'M4 12a8 8 0 0116 0zM7 12v5c0 1.5-1 2.5-1 4M10.5 12v6c0 1 .5 2 .5 3M13.5 12v6c0 1-.5 2-.5 3M17 12v5c0 1.5 1 2.5 1 4',
  bug: 'M9 7a3 3 0 016 0M7 10h10v5a5 5 0 01-10 0v-5zM12 10v10M3 11l4 1M21 11l-4 1M3 18l4-2M21 18l-4-2M8 5L6 3M16 5l2-2',
  fish: 'M3 12c3-5 9-6 14-2l4-3v10l-4-3c-5 4-11 3-14-2zM15 11h.01',
  bird: 'M3 14c4 0 6-3 8-6 1-2 3-3 5-3 2 0 3 1.5 3 3l2 1-2 1c0 5-5 9-11 9-2 0-4-1-5-2l3-1c-2-.5-3-1-3-2z',
  globe: 'M12 22a10 10 0 100-20 10 10 0 000 20zM2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20',
  flame: 'M12 22a7 7 0 007-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-2 2-5 5-5 8a7 7 0 007 7z',
  shrink: 'M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7',
  wave: 'M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 7c2-3 4-3 6 0s4 3 6 0 4-3 6 0',
  wind: 'M3 8h11a3 3 0 10-3-3M3 12h16a3 3 0 11-3 3M3 16h7',
  house: 'M3 11l9-7 9 7M6 9v11h12V9M10 20v-6h4v6',
  snail: 'M4 18h14a3 3 0 003-3V9M12 18a6 6 0 116-6 3 3 0 11-3-3M21 9l1-3M19 9l-1-3',
};
export function icon(name, size = 22, cls = '') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('width', size); svg.setAttribute('height', size);
  svg.setAttribute('fill', 'none'); svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round'); svg.setAttribute('stroke-linejoin', 'round'); svg.setAttribute('aria-hidden', 'true');
  if (cls) svg.setAttribute('class', cls);
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', P[name] || P.info);
  svg.append(p);
  return svg;
}
export const iconHTML = (name, size = 22) => icon(name, size).outerHTML;

// ------------------------------------------------------------------ toast
export function toast(msg, kind = 'info', ms = 3200) {
  let wrap = $('#toasts');
  if (!wrap) { wrap = h('div', { id: 'toasts', 'aria-live': 'polite' }); document.body.append(wrap); }
  const t = h('div', { class: 'toast ' + kind }, icon(kind === 'ok' ? 'check' : kind === 'bad' ? 'x' : 'info', 18), h('span', {}, msg));
  wrap.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, ms);
}

// ------------------------------------------------------------------ modal
export function modal(title, body, actions = [{ label: 'حسناً', primary: true }], opts = {}) {
  return new Promise(resolve => {
    const close = v => { back.classList.add('out'); setTimeout(() => back.remove(), 250); document.removeEventListener('keydown', onKey); resolve(v); };
    const onKey = e => { if (e.key === 'Escape' && !opts.locked) close(null); };
    const back = h('div', { class: 'modal-back', onclick: e => { if (e.target === back && !opts.locked) close(null); } },
      h('div', { class: 'modal glass ' + (opts.wide ? 'wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
        h('div', { class: 'modal-head' }, h('h3', {}, title), opts.locked ? null : h('button', { class: 'icon-btn', 'aria-label': 'إغلاق', onclick: () => close(null) }, icon('close'))),
        h('div', { class: 'modal-body' }, body),
        actions.length ? h('div', { class: 'modal-actions' }, actions.map(a => h('button', { class: 'btn ' + (a.primary ? 'primary' : 'ghost'), onclick: () => close(a.value ?? a.label) }, a.label))) : null));
    document.body.append(back);
    document.addEventListener('keydown', onKey);
    setTimeout(() => back.querySelector('.btn.primary, input, button')?.focus(), 50);
  });
}

// ------------------------------------------------------------------ sound (WebAudio, no files)
let actx;
export function chime(kind = 'ok') {
  if (!settings().sound) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const notes = kind === 'ok' ? [660, 880, 1320] : kind === 'badge' ? [523, 659, 784, 1047] : kind === 'click' ? [900] : [300, 220];
    notes.forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
      const t = actx.currentTime + i * 0.09;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(kind === 'click' ? 0.04 : 0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.4);
    });
  } catch { /* audio unavailable */ }
}

// ------------------------------------------------------------------ celebration
export function celebrate(x = innerWidth / 2, y = innerHeight / 2, colors = ['#2dd4bf', '#38bdf8', '#fbbf24', '#fb923c', '#4ade80']) {
  const c = h('canvas', { class: 'fx-canvas' });
  c.width = innerWidth; c.height = innerHeight; document.body.append(c);
  const g = c.getContext('2d');
  const parts = Array.from({ length: 90 }, () => ({ x, y, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 3, r: 3 + Math.random() * 4, c: colors[Math.random() * colors.length | 0], a: Math.random() * 6, s: Math.random() < .5 }));
  let t = 0;
  (function f() {
    g.clearRect(0, 0, c.width, c.height);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.35; p.vx *= 0.99; p.a += 0.2;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = Math.max(0, 1 - t / 90); g.fillStyle = p.c;
      if (p.s) g.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); else { g.beginPath(); g.arc(0, 0, p.r / 1.4, 0, 7); g.fill(); }
      g.restore();
    }
    if (++t < 95) requestAnimationFrame(f); else c.remove();
  })();
}

/** Show reward feedback after store.record* */
export function reward(res, anchor) {
  if (!res) return;
  if (res.xpGained > 0) {
    const r = anchor?.getBoundingClientRect?.();
    const b = h('div', { class: 'xp-pop' }, '+' + res.xpGained + ' XP');
    b.style.left = (r ? r.left + r.width / 2 : innerWidth / 2) + 'px';
    b.style.top = (r ? r.top : innerHeight / 2) + 'px';
    document.body.append(b); setTimeout(() => b.remove(), 1500);
  }
  for (const id of res.newBadges || []) {
    const bd = BADGES.find(b => b.id === id); if (!bd) continue;
    chime('badge'); celebrate();
    modal('شارة جديدة!', h('div', { class: 'badge-award' }, badgeEl(bd, true), h('h2', {}, bd.name), h('p', {}, bd.desc)), [{ label: 'رائع!', primary: true }]);
  }
}

export function badgeEl(b, earned) {
  return h('div', { class: 'badge-medal ' + (earned ? 'earned' : 'locked'), title: b.name }, h('div', { class: 'medal-core' }, icon(earned ? b.icon : 'lock', 30)));
}

export function progressRing(p, size = 56, stroke = 5, color = 'var(--accent)') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const wrap = h('div', { class: 'ring', style: { width: size + 'px', height: size + 'px' } });
  wrap.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="rgba(255,255,255,.1)" stroke-width="${stroke}" fill="none"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color}" stroke-width="${stroke}" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><span>${Math.round(p * 100)}%</span>`;
  return wrap;
}

export function download(filename, content, type = 'application/json') {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = h('a', { href: URL.createObjectURL(blob), download: filename });
  document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

// عدّ عربي صحيح: [عبارة المفرد كاملة، المثنى، جمع (0 و3–10)، تمييز مفرد منصوب (11+)]
export function arCount(n, [one, two, few, many]) {
  if (n === 1) return one;
  if (n === 2) return two;
  const r = n % 100;
  return `${n} ${n === 0 || (r >= 3 && r <= 10) ? few : many}`;
}

export function timeAgo(ts) {
  if (!ts) return '—';
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return 'الآن';
  if (s < 3600) { const m = Math.round(s / 60); return m === 1 ? 'قبل دقيقة' : m === 2 ? 'قبل دقيقتين' : `قبل ${m} ${m % 100 >= 3 && m % 100 <= 10 ? 'دقائق' : 'دقيقة'}`; }
  if (s < 86400) { const hr = Math.round(s / 3600); return hr === 1 ? 'قبل ساعة' : hr === 2 ? 'قبل ساعتين' : `قبل ${hr} ${hr >= 3 && hr <= 10 ? 'ساعات' : 'ساعة'}`; }
  return new Date(ts).toLocaleDateString('ar-BH-u-nu-latn', { day: 'numeric', month: 'short' });
}
