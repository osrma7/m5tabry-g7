// =====================================================================
// محركات الأنشطة التفاعلية العامة: تصنيف، ترتيب، مطابقة، اختيار من متعدد، الاستقصاء
// تعمل باللمس والفأرة ولوحة المفاتيح. لا تكشف الإجابة قبل المحاولة.
// =====================================================================
import { h, icon, chime, shuffle, toast, celebrate } from './ui.js';

function shell(container, title, instr) {
  const box = h('div', { class: 'act glass' },
    h('div', { class: 'act-head' }, h('h3', {}, title), instr ? h('p', {}, instr) : null));
  container.append(box);
  return box;
}
function resultBar(score, onRetry, extra) {
  const good = score >= 0.6;
  return h('div', { class: 'act-result ' + (good ? 'ok' : 'try') },
    icon(good ? 'star' : 'bulb', 22),
    h('div', {}, h('b', {}, good ? 'أحسنت!' : 'محاولة جيدة'), h('span', {}, ` نتيجتك ${Math.round(score * 100)}%. `), extra || null),
    onRetry ? h('button', { class: 'btn sm ghost', onclick: onRetry }, icon('reset', 16), 'أعد المحاولة') : null);
}

// ------------------------------------------------------------------ classify
export function classify(container, { title, instr, cats, items, onDone }) {
  const box = shell(container, title, instr || 'اسحب كل بطاقة إلى المجموعة المناسبة، أو اضغط على البطاقة ثم على المجموعة.');
  let first = true;
  const pool = h('div', { class: 'cl-pool', 'aria-label': 'البطاقات' });
  const bins = h('div', { class: 'cl-bins', style: { '--n': cats.length } });
  const actions = h('div', { class: 'act-actions' });
  box.append(pool, bins, actions);
  let picked = null;
  const binEls = {};
  for (const c of cats) {
    const zone = h('div', { class: 'cl-zone', 'data-cat': c.id });
    const bin = h('div', { class: 'cl-bin', style: c.color ? { '--c': c.color } : null, tabIndex: 0, role: 'button', 'aria-label': 'ضع في ' + c.name,
      onclick: () => { if (picked) place(picked, c.id); },
      onkeydown: e => { if ((e.key === 'Enter' || e.key === ' ') && picked) { e.preventDefault(); place(picked, c.id); } } },
      h('div', { class: 'cl-bin-title' }, c.name), zone);
    binEls[c.id] = { bin, zone }; bins.append(bin);
  }
  const cards = shuffle(items).map(it => {
    const card = h('button', { class: 'cl-card', 'data-id': it.id, type: 'button' }, it.text);
    card._item = it;
    card.addEventListener('click', () => { if (dragMoved) return; select(card); });
    enableDrag(card);
    pool.append(card);
    return card;
  });
  function select(card) { if (picked) picked.classList.remove('picked'); picked = picked === card ? null : card; picked?.classList.add('picked'); }
  function place(card, catId) {
    card.classList.remove('picked', 'right', 'wrong'); picked = null;
    card._cat = catId; binEls[catId].zone.append(card); chime('click'); update();
  }
  let dragMoved = false;
  function enableDrag(card) {
    let sx, sy, ghost = null;
    card.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      sx = e.clientX; sy = e.clientY; dragMoved = false;
      card.setPointerCapture(e.pointerId);
      const move = ev => {
        if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) {
          dragMoved = true;
          ghost = card.cloneNode(true); ghost.classList.add('drag-ghost'); document.body.append(ghost);
          card.classList.add('dragging');
        }
        if (ghost) {
          ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
          const over = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.cl-bin');
          Object.values(binEls).forEach(b => b.bin.classList.toggle('over', b.bin === over));
        }
      };
      const up = ev => {
        card.removeEventListener('pointermove', move); card.removeEventListener('pointerup', up); card.removeEventListener('pointercancel', up);
        if (ghost) {
          ghost.remove(); ghost = null; card.classList.remove('dragging');
          Object.values(binEls).forEach(b => b.bin.classList.remove('over'));
          const over = document.elementFromPoint(ev.clientX, ev.clientY);
          const bin = over?.closest('.cl-bin'); const p = over?.closest('.cl-pool');
          if (bin) place(card, bin.querySelector('.cl-zone').dataset.cat);
          else if (p) { card._cat = null; pool.append(card); update(); }
          setTimeout(() => (dragMoved = false), 0);
        }
      };
      card.addEventListener('pointermove', move); card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
    });
  }
  const check = h('button', { class: 'btn primary', disabled: true, onclick: doCheck }, icon('check', 18), 'تحقق');
  actions.append(check);
  function update() { check.disabled = cards.some(c => !c._cat); }
  function doCheck() {
    let right = 0;
    for (const c of cards) {
      const ok = c._cat === c._item.cat;
      c.classList.toggle('right', ok); c.classList.toggle('wrong', !ok);
      if (ok) right++;
      else if (c._item.why) c.title = c._item.why;
    }
    const score = right / cards.length;
    actions.querySelector('.act-result')?.remove();
    if (score === 1) { chime('ok'); celebrate(); } else chime('bad');
    const wrong = cards.filter(c => c.classList.contains('wrong'));
    const tips = wrong.length ? h('span', { class: 'muted' }, 'البطاقات الحمراء في المكان الخطأ — أعد ترتيبها ثم تحقق مرة أخرى.') : null;
    actions.append(resultBar(score, null, tips));
    if (first) { first = false; onDone?.(score); }
    else if (score === 1) onDone?.(Math.max(score * 0.8, 0.6), true); // corrected later: counts as completion with reduced credit
  }
  return box;
}

// ------------------------------------------------------------------ order
export function order(container, { title, instr, steps, onDone }) {
  const box = shell(container, title, instr || 'رتّب الخطوات من الأعلى (الأولى) إلى الأسفل (الأخيرة). اسحب البطاقة أو استخدم الأسهم.');
  const list = h('ol', { class: 'ord-list' });
  let items = shuffle(steps.map((s, i) => ({ s, i })));
  if (items.every((x, k) => x.i === k)) items.reverse();
  let first = true;
  const actions = h('div', { class: 'act-actions' });
  box.append(list, actions);
  function render() {
    list.innerHTML = '';
    items.forEach((it, k) => {
      const li = h('li', { class: 'ord-item', draggable: 'false' },
        h('span', { class: 'ord-n' }, k + 1), h('span', { class: 'ord-t' }, it.s),
        h('span', { class: 'ord-btns' },
          h('button', { class: 'icon-btn sm', 'aria-label': 'لأعلى', disabled: k === 0, onclick: () => swap(k, k - 1) }, icon('back', 16, 'rot-up')),
          h('button', { class: 'icon-btn sm', 'aria-label': 'لأسفل', disabled: k === items.length - 1, onclick: () => swap(k, k + 1) }, icon('back', 16, 'rot-down'))));
      dragSort(li, k);
      list.append(li);
    });
  }
  function swap(a, b) { [items[a], items[b]] = [items[b], items[a]]; chime('click'); render(); }
  function dragSort(li, k) {
    li.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const startY = e.clientY; let cur = k; li.setPointerCapture(e.pointerId); li.classList.add('dragging');
      const mv = ev => {
        li.style.transform = `translateY(${ev.clientY - startY}px)`;
        const hgt = li.offsetHeight + 8;
        const target = Math.max(0, Math.min(items.length - 1, k + Math.round((ev.clientY - startY) / hgt)));
        cur = target;
      };
      const up = () => {
        li.removeEventListener('pointermove', mv); li.removeEventListener('pointerup', up); li.removeEventListener('pointercancel', up);
        li.style.transform = ''; li.classList.remove('dragging');
        if (cur !== k) { const [x] = items.splice(k, 1); items.splice(cur, 0, x); chime('click'); }
        render();
      };
      li.addEventListener('pointermove', mv); li.addEventListener('pointerup', up); li.addEventListener('pointercancel', up);
    });
  }
  render();
  actions.append(h('button', { class: 'btn primary', onclick: () => {
    let right = 0;
    [...list.children].forEach((li, k) => { const ok = items[k].i === k; li.classList.toggle('right', ok); li.classList.toggle('wrong', !ok); if (ok) right++; });
    const score = right / items.length;
    actions.querySelector('.act-result')?.remove();
    score === 1 ? (chime('ok'), celebrate()) : chime('bad');
    actions.append(resultBar(score, null, score < 1 ? h('span', { class: 'muted' }, 'الخطوات الحمراء ليست في مكانها الصحيح.') : null));
    if (first) { first = false; onDone?.(score); } else if (score === 1) onDone?.(0.6, true);
  } }, icon('check', 18), 'تحقق من الترتيب'));
  return box;
}

// ------------------------------------------------------------------ match
export function match(container, { title, instr, pairs, onDone, leftTitle = 'المصطلح', rightTitle = 'الوصف' }) {
  const box = shell(container, title, instr || 'اضغط على عنصر من العمود الأول ثم على ما يناسبه من العمود الثاني.');
  const colors = ['#2dd4bf', '#fb923c', '#fbbf24', '#0ea5e9', '#84cc16', '#f87171', '#38bdf8', '#16a34a'];
  const L = h('div', { class: 'mt-col' }, h('h4', {}, leftTitle));
  const R = h('div', { class: 'mt-col' }, h('h4', {}, rightTitle));
  const actions = h('div', { class: 'act-actions' });
  box.append(h('div', { class: 'mt-grid' }, L, R), actions);
  const links = new Map(); // leftIdx -> rightIdx
  let selL = null, first = true;
  const lEls = pairs.map((p, i) => { const b = h('button', { class: 'mt-item', onclick: () => { selL = i; lEls.forEach(x => x.classList.remove('picked')); b.classList.add('picked'); } }, p.a); L.append(b); return b; });
  const rOrder = shuffle(pairs.map((_, i) => i));
  const rEls = [];
  rOrder.forEach(j => { const b = h('button', { class: 'mt-item', onclick: () => link(j) }, pairs[j].b); rEls[j] = b; R.append(b); });
  function link(j) {
    if (selL == null) { toast('اختر أولاً عنصراً من العمود الأول'); return; }
    for (const [l, r] of links) if (r === j) links.delete(l);
    links.set(selL, j); selL = null; chime('click'); paint();
  }
  function paint() {
    lEls.forEach(b => { b.classList.remove('picked', 'right', 'wrong'); b.style.removeProperty('--mc'); b.classList.remove('linked'); });
    rEls.forEach(b => { b.classList.remove('right', 'wrong', 'linked'); b.style.removeProperty('--mc'); });
    let k = 0;
    for (const [l, r] of links) { const c = colors[k++ % colors.length]; lEls[l].style.setProperty('--mc', c); rEls[r].style.setProperty('--mc', c); lEls[l].classList.add('linked'); rEls[r].classList.add('linked'); }
    chk.disabled = links.size < pairs.length;
  }
  const chk = h('button', { class: 'btn primary', disabled: true, onclick: () => {
    let right = 0;
    for (const [l, r] of links) { const ok = l === r; lEls[l].classList.add(ok ? 'right' : 'wrong'); rEls[r].classList.add(ok ? 'right' : 'wrong'); if (ok) right++; }
    const score = right / pairs.length;
    actions.querySelector('.act-result')?.remove();
    score === 1 ? (chime('ok'), celebrate()) : chime('bad');
    actions.append(resultBar(score, null, score < 1 ? h('span', { class: 'muted' }, 'غيّر الروابط الحمراء ثم تحقق مرة أخرى.') : null));
    if (first) { first = false; onDone?.(score); } else if (score === 1) onDone?.(0.6, true);
  } }, icon('check', 18), 'تحقق');
  actions.append(chk);
  return box;
}

// ------------------------------------------------------------------ mcq (one-by-one with feedback)
export function mcq(container, { title, instr, questions, onDone, shuffleOptions = true, summary = true }) {
  const box = shell(container, title, instr);
  const body = h('div', { class: 'mcq' });
  box.append(body);
  const answers = [];
  let i = 0;
  const qs = questions.map(q => {
    const idx = q.o.map((_, k) => k);
    const ord = shuffleOptions ? shuffle(idx) : idx;
    return { ...q, ord };
  });
  function show() {
    const q = qs[i];
    body.innerHTML = '';
    const prog = h('div', { class: 'mcq-prog' }, h('div', { style: { width: (i / qs.length) * 100 + '%' } }));
    const opts = h('div', { class: 'mcq-opts' });
    const fb = h('div', { class: 'mcq-fb' });
    let answered = false;
    q.ord.forEach(k => {
      const b = h('button', { class: 'mcq-opt', onclick: () => {
        if (answered) return; answered = true;
        const ok = k === q.a;
        answers.push({ id: q.id, correct: ok, chosen: k });
        b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) opts.children[q.ord.indexOf(q.a)].classList.add('right');
        [...opts.children].forEach(x => (x.disabled = true));
        ok ? chime('ok') : chime('bad');
        fb.append(h('div', { class: 'mcq-ex ' + (ok ? 'ok' : 'bad') }, icon(ok ? 'check' : 'bulb', 18), h('span', {}, (ok ? 'صحيح! ' : 'ليست الإجابة الصحيحة. ') + (q.ex || ''))),
          h('button', { class: 'btn primary', onclick: () => { i++; i < qs.length ? show() : finish(); } }, i < qs.length - 1 ? 'السؤال التالي' : 'عرض النتيجة', icon('next', 18)));
      } }, q.o[k]);
      opts.append(b);
    });
    body.append(prog, h('div', { class: 'mcq-n' }, `السؤال ${i + 1} من ${qs.length}`), h('h4', { class: 'mcq-q' }, q.q), q.figure || null, opts, fb);
  }
  function finish() {
    const score = answers.filter(a => a.correct).length / answers.length;
    body.innerHTML = '';
    if (summary) {
      body.append(resultBar(score, () => { answers.length = 0; i = 0; show(); }),
        h('ul', { class: 'mcq-review' }, qs.map((q, k) => h('li', { class: answers[k].correct ? 'ok' : 'bad' }, icon(answers[k].correct ? 'check' : 'x', 16), h('span', {}, q.q), !answers[k].correct ? h('small', {}, 'الإجابة: ' + q.o[q.a]) : null))));
    }
    if (score >= 0.6) celebrate();
    onDone?.(score, [...answers]);
  }
  show();
  return box;
}

// ------------------------------------------------------------------ inquiry flow
/**
 * مسار الاستقصاء: المهمة → التوقع → التجريب → الملاحظة → التفسير → الاستنتاج → التغذية الراجعة
 * opts.mountSim(el, api): api.observed(summaryText) يفتح مرحلة التفسير. api.locked يبين إن كانت التجربة مقفلة.
 */
export function inquiry(container, opts) {
  const STEPS = ['المهمة', 'التوقع', 'التجريب', 'الملاحظة', 'التفسير', 'الاستنتاج'];
  const root = h('div', { class: 'inq' });
  const side = h('aside', { class: 'inq-side glass' });
  const main = h('div', { class: 'inq-main' });
  const simEl = h('div', { class: 'inq-sim' });
  const lock = h('div', { class: 'inq-lock' }, icon('lock', 34), h('b', {}, 'سجّل توقعك أولاً'), h('span', {}, 'العالِم يتوقع قبل أن يجرب!'));
  main.append(simEl, lock);
  root.append(main, side);
  container.append(root);

  let step = 0, prediction = null, observation = null, explainOk = null, concludeOk = null, done = false;
  const stepper = h('ol', { class: 'inq-steps' }, STEPS.map((s, i) => h('li', { 'data-i': i }, h('span', {}, i + 1), s)));
  const panel = h('div', { class: 'inq-panel' });
  side.append(h('div', { class: 'inq-title' }, icon('flask', 20), h('h3', {}, opts.title)), stepper, panel);

  const api = {
    get locked() { return step < 2; },
    observed(summary) {
      if (step < 2) return;
      observation = summary;
      if (step === 2) { step = 3; render(); }
      else if (step === 3) render();
    },
    note(t) { toast(t); },
    get prediction() { return prediction; },
  };
  const cleanup = opts.mountSim(simEl, api);

  function setStepper() {
    [...stepper.children].forEach((li, i) => { li.classList.toggle('on', i === step); li.classList.toggle('done', i < step); });
    lock.classList.toggle('hidden', step >= 2);
  }
  function qBlock(q, onAnswer) {
    const wrap = h('div', { class: 'inq-q' }, h('p', { class: 'q' }, q.q));
    const fb = h('div');
    let tries = 0, locked = false;
    const opts2 = h('div', { class: 'mcq-opts compact' }, q.o.map((t, k) => h('button', { class: 'mcq-opt', onclick: e => {
      if (locked) return;
      tries++;
      const ok = q.a == null || k === q.a;
      if (ok) {
        locked = true; e.currentTarget.classList.add('right'); chime('ok');
        fb.replaceChildren(h('div', { class: 'mcq-ex ok' }, icon('check', 18), h('span', {}, q.ex || 'صحيح')));
        onAnswer(k, tries === 1);
      } else {
        e.currentTarget.classList.add('wrong'); e.currentTarget.disabled = true; chime('bad');
        fb.replaceChildren(h('div', { class: 'mcq-ex bad' }, icon('bulb', 18), h('span', {}, q.hint || 'فكّر مرة أخرى في ما لاحظته في التجربة.')));
      }
    } }, t)));
    wrap.append(opts2, fb);
    return wrap;
  }
  function render() {
    setStepper();
    panel.innerHTML = '';
    if (step === 0) {
      panel.append(h('div', { class: 'mission' }, h('span', { class: 'kicker' }, 'مهمتك العلمية'), h('p', {}, opts.mission)),
        h('button', { class: 'btn primary block', onclick: () => { step = 1; render(); } }, 'لنبدأ', icon('next', 18)));
    } else if (step === 1) {
      panel.append(h('span', { class: 'kicker' }, 'ما توقعك؟'),
        h('p', { class: 'q' }, opts.predict.q),
        h('div', { class: 'mcq-opts compact' }, opts.predict.o.map((t, k) => h('button', { class: 'mcq-opt', onclick: () => { prediction = k; step = 2; chime('click'); render(); } }, t))),
        h('p', { class: 'muted small' }, 'لا توجد إجابة خاطئة في التوقع؛ ستختبره بنفسك.'));
    } else if (step === 2) {
      panel.append(h('div', { class: 'pred' }, h('span', { class: 'kicker' }, 'توقعك'), h('p', {}, opts.predict.o[prediction])),
        h('span', { class: 'kicker' }, 'نفّذ التجربة'), h('p', {}, opts.instructions),
        h('div', { class: 'waiting' }, h('span', { class: 'pulse' }), 'بانتظار ملاحظتك من التجربة…'));
    } else if (step === 3) {
      panel.append(h('div', { class: 'pred' }, h('span', { class: 'kicker' }, 'توقعك'), h('p', {}, opts.predict.o[prediction])),
        h('div', { class: 'obs' }, h('span', { class: 'kicker' }, 'ملاحظتك'), h('p', {}, observation || 'سجلت التجربة نتائجك.')),
        h('p', { class: 'muted small' }, 'يمكنك متابعة التجريب وتغيير المتغيرات قبل الانتقال.'),
        h('button', { class: 'btn primary block', onclick: () => { step = 4; render(); } }, 'انتقل إلى التفسير', icon('next', 18)));
    } else if (step === 4) {
      panel.append(h('span', { class: 'kicker' }, 'فسّر ما حدث'), qBlock(opts.explain, (k, firstTry) => { explainOk = firstTry; setTimeout(() => { step = 5; render(); }, 900); }));
    } else if (step === 5) {
      panel.append(h('span', { class: 'kicker' }, 'ما استنتاجك العلمي؟'), qBlock(opts.conclude, (k, firstTry) => { concludeOk = firstTry; setTimeout(finish, 700); }));
    } else if (step === 6) {
      const score = ((explainOk ? 1 : 0.4) + (concludeOk ? 1 : 0.4)) / 2;
      const predRight = opts.predict.a == null ? null : prediction === opts.predict.a;
      panel.append(
        h('div', { class: 'inq-final' }, icon('star', 30), h('h4', {}, 'أنهيت التجربة!'),
          predRight == null ? null : h('p', { class: predRight ? 'ok' : 'note' }, predRight ? 'توقعك كان صحيحاً — أحسنت التفكير!' : 'توقعك اختلف عن النتيجة — وهذا جزء من التفكير العلمي: التجربة هي الحَكَم.'),
          h('div', { class: 'concl' }, h('span', { class: 'kicker' }, 'الخلاصة'), h('p', {}, opts.summary || opts.conclude.ex)),
          h('p', { class: 'muted' }, `دقة تفسيرك: ${Math.round(score * 100)}%`)),
        h('button', { class: 'btn ghost block', onclick: () => { step = 1; prediction = null; observation = null; explainOk = concludeOk = null; opts.onRestart?.(); render(); } }, icon('reset', 16), 'أعد التجربة'));
    }
  }
  function finish() {
    step = 6; render();
    if (!done) { done = true; const score = ((explainOk ? 1 : 0.4) + (concludeOk ? 1 : 0.4)) / 2; opts.onDone?.(score); }
    else opts.onDone?.(((explainOk ? 1 : 0.4) + (concludeOk ? 1 : 0.4)) / 2);
  }
  render();
  return { root, api, dispose() { cleanup?.(); root.remove(); } };
}
