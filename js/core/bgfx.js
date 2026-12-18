// خلفية حية: أشكال علمية عائمة (فقاعات، ذرات، جزيئات، بلورات) فوق التدرج المتحرك.
// خفيفة: ≤ 30 إطاراً/ث، تتوقف عند إخفاء الصفحة، وتُعطّل مع «تقليل الحركة» أو جودة «منخفضة».
export function startBackground(quality = 'auto') {
  const cv = document.getElementById('bg-fx');
  if (!cv) return () => {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // على الجوال (الوضع التلقائي) نوقف الخلفية المتحركة لتتفرغ المعالجة للمجسمات
  const mobile = /Android|iPhone|iPod|iPad|Mobile/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  if (reduce || quality === 'low' || (mobile && (!quality || quality === 'auto'))) { document.documentElement.classList.add('calm'); cv.style.display = 'none'; return () => {}; }
  document.documentElement.classList.remove('calm'); cv.style.display = '';
  const g = cv.getContext('2d');
  let W = 0, H = 0, raf = 0, last = 0, alive = true;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  const resize = () => { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); addEventListener('resize', resize);

  const COLS = ['#0284c7', '#0d9488', '#f59e0b', '#16a34a', '#0ea5e9', '#ea580c', '#2563eb'];
  const KINDS = ['bubble', 'bubble', 'bubble', 'atom', 'molecule', 'crystal', 'dna', 'leaf'];
  const n = Math.round(Math.min(34, Math.max(14, (innerWidth * innerHeight) / 52000)));
  const items = Array.from({ length: n }, (_, i) => spawn(i, true));
  function spawn(i, anywhere) {
    const kind = KINDS[i % KINDS.length];
    const s = kind === 'bubble' ? 6 + Math.random() * 18 : 16 + Math.random() * 22;
    return { kind, s, x: Math.random() * W, y: anywhere ? Math.random() * H : H + 40, vy: -(6 + Math.random() * 14), vx: (Math.random() - .5) * 6, a: Math.random() * 6.28, va: (Math.random() - .5) * .5, ph: Math.random() * 6.28, c: COLS[i % COLS.length] };
  }
  function draw(o, t) {
    g.save(); g.translate(o.x + Math.sin(t * .4 + o.ph) * 12, o.y); g.rotate(o.a);
    g.strokeStyle = o.c; g.fillStyle = o.c; g.lineWidth = 2;
    const s = o.s;
    if (o.kind === 'bubble') {
      g.globalAlpha = .35; g.beginPath(); g.arc(0, 0, s, 0, 7); g.lineWidth = 1.5; g.strokeStyle = '#ffffff'; g.stroke();
      g.globalAlpha = .18; g.fillStyle = '#ffffff'; g.fill();
      g.globalAlpha = .7; g.beginPath(); g.arc(-s * .35, -s * .35, s * .18, 0, 7); g.fill();
    } else if (o.kind === 'atom') {
      g.globalAlpha = .42;
      for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * Math.PI / 3); g.beginPath(); g.ellipse(0, 0, s, s * .38, 0, 0, 7); g.stroke(); g.restore(); }
      g.beginPath(); g.arc(0, 0, s * .16, 0, 7); g.fill();
      const e = t * 2 + o.ph; g.fillStyle = '#ffffff'; g.globalAlpha = .9;
      g.beginPath(); g.arc(Math.cos(e) * s, Math.sin(e) * s * .38, 2.6, 0, 7); g.fill();
    } else if (o.kind === 'molecule') {
      g.globalAlpha = .4; g.lineWidth = 3;
      const pts = [[0, 0, .32], [s * .9, -s * .5, .22], [-s * .9, -s * .5, .22]];
      g.beginPath(); g.moveTo(pts[1][0], pts[1][1]); g.lineTo(0, 0); g.lineTo(pts[2][0], pts[2][1]); g.stroke();
      for (const [x, y, r] of pts) { g.beginPath(); g.arc(x, y, s * r, 0, 7); g.fill(); }
      g.globalAlpha = .6; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-s * .1, -s * .1, s * .08, 0, 7); g.fill();
    } else if (o.kind === 'crystal') {
      g.globalAlpha = .32; g.beginPath();
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(Math.cos(a) * s * .7, Math.sin(a) * s); }
      g.closePath(); g.fill(); g.globalAlpha = .55; g.strokeStyle = '#ffffff'; g.stroke();
    } else if (o.kind === 'dna') {
      g.globalAlpha = .45; g.lineWidth = 2.2;
      for (const sgn of [1, -1]) { g.beginPath(); for (let y = -s; y <= s; y += 3) g.lineTo(Math.sin(y / s * 3 + t + o.ph) * s * .35 * sgn, y); g.stroke(); }
      g.globalAlpha = .35; for (let y = -s + 4; y < s; y += 7) { const x = Math.sin(y / s * 3 + t + o.ph) * s * .35; g.beginPath(); g.moveTo(-x, y); g.lineTo(x, y); g.stroke(); }
    } else {
      g.globalAlpha = .35; g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * .8, 0, 0, s); g.quadraticCurveTo(-s * .8, 0, 0, -s); g.fill();
      g.globalAlpha = .6; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, -s * .8); g.lineTo(0, s * .9); g.stroke();
    }
    g.restore();
  }
  const loop = now => {
    if (!alive) return;
    raf = requestAnimationFrame(loop);
    if (document.hidden || now - last < 33) return;
    const dt = Math.min(.1, (now - last) / 1000); last = now; const t = now / 1000;
    g.clearRect(0, 0, W, H);
    items.forEach((o, i) => {
      o.y += o.vy * dt; o.x += o.vx * dt; o.a += o.va * dt;
      if (o.y < -60 || o.x < -80 || o.x > W + 80) items[i] = spawn(i, false);
      draw(o, t);
    });
  };
  raf = requestAnimationFrame(loop);
  return () => { alive = false; cancelAnimationFrame(raf); removeEventListener('resize', resize); g.clearRect(0, 0, W, H); };
}
