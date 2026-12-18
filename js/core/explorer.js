// =====================================================================
// Explorer: واجهة استكشاف المجسمات ثلاثية الأبعاد (مشتركة بين المختبرات)
// تدوير/تكبير/نقر على الأجزاء/اسم ووظيفة/عزل/إخفاء/مقطع/إعادة الضبط/تحدي البحث
// =====================================================================
import { createStage } from './stage.js';
import { h, icon, toast, chime, shuffle } from './ui.js';
import { arTool } from './ar.js';

/**
 * opts.models: [{ id, name, build(stage, THREE) => { parts:[{key, obj, label, shell, anchor}], cut?:{plane, keys}, frame?(dt,t), camera?:[x,y,z], target?:[x,y,z] } }]
 * opts.info: { [partKey]: { name, func, tags?:[], extra? } }
 * opts.onDiscover(key, discoveredSet, modelId)
 */
export function createExplorer(container, opts) {
  const root = h('div', { class: 'explorer' });
  container.append(root);
  const stage = createStage(root, Object.assign({ accent: opts.accent }, opts.stage || {}));
  const discovered = new Set();
  let current = null, built = null, unFrame = null, cutOn = false, challenge = null;

  // ---------- UI overlay
  const tabs = h('div', { class: 'ex-tabs', role: 'tablist' });
  const card = h('div', { class: 'ex-card glass hidden', 'aria-live': 'polite' });
  const hint = h('div', { class: 'ex-hint' }, icon('rotate', 16), h('span', {}, opts.hint || 'اسحب للتدوير • قرّب بإصبعين أو بالعجلة • اضغط على أي جزء'));
  const counter = h('div', { class: 'ex-counter' });
  const banner = h('div', { class: 'ex-banner hidden' });
  const tools = h('div', { class: 'ex-tools' });
  const partsPanel = h('div', { class: 'ex-parts glass hidden' });
  root.append(tabs, card, hint, counter, banner, tools, partsPanel);

  const btn = (ic, label, fn, extra = {}) => h('button', { class: 'tool-btn', title: label, 'aria-label': label, onclick: fn, ...extra }, icon(ic, 20), h('span', {}, label));
  const bReset = btn('reset', 'إعادة', () => { stage.reset(); hideCard(); syncIso(); });
  const bLabels = btn('tag', 'التسميات', () => { stage.setLabels(!stage.labelsOn); bLabels.classList.toggle('on', stage.labelsOn); });
  bLabels.classList.toggle('on', stage.labelsOn);
  const bCut = btn('scissors', 'مقطع', () => setCut(!cutOn));
  const bIso = btn('focus', 'عزل الجزء', () => {
    if (stage.isolated) stage.isolate(null); else if (stage.selected) stage.isolate(stage.selected); else toast('اختر جزءاً أولاً ثم اضغط عزل');
    syncIso();
  });
  const bParts = btn('layers', 'الأجزاء', () => partsPanel.classList.toggle('hidden'));
  const bFull = btn('expand', 'ملء الشاشة', () => { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen?.().catch(() => {}); });
  const ar = opts.ar === false ? null : arTool(stage, root, () => current?.name);
  tools.append(bReset, bLabels, bCut, bIso, bParts);
  if (ar) tools.append(ar.el);
  if (root.requestFullscreen) tools.append(bFull);
  function syncIso() { bIso.classList.toggle('on', !!stage.isolated); bIso.querySelector('span').textContent = stage.isolated ? 'إظهار الكل' : 'عزل الجزء'; }

  function setCut(on) {
    if (!built?.cut) return;
    cutOn = on; bCut.classList.toggle('on', on);
    stage.setClip(on ? built.cut.plane : null, built.cut.keys);
    built.cut.onToggle?.(on);
  }

  // ---------- models
  function load(id) {
    const m = opts.models.find(x => x.id === id) || opts.models[0];
    if (unFrame) unFrame();
    stage.clearParts();
    stage.clearRoot();
    current = m; cutOn = false; bCut.classList.remove('on');
    built = m.build(stage, stage.THREE);
    for (const p of built.parts) stage.registerPart(p.key, p.obj, { label: p.label ?? opts.info?.[p.key]?.name, shell: p.shell, anchor: p.anchor, pickable: p.pickable });
    for (const o of built.extra || []) stage.add(o);
    for (const p of built.parts) if (!p.obj.parent) stage.add(p.obj);
    if (built.frame) unFrame = stage.onFrame(built.frame);
    bCut.style.display = built.cut ? '' : 'none';
    if (built.cut?.default) setCut(true);
    if (built.camera) { stage.setHome(built.camera, built.target || [0, 0, 0]); stage.camera.position.set(...built.camera); stage.controls.target.set(...(built.target || [0, 0, 0])); }
    [...tabs.children].forEach(t => t.classList.toggle('on', t.dataset.id === m.id));
    hideCard(); renderPartsPanel(); updateCounter(); syncIso();
    opts.onModel?.(m.id, built, stage);
    ar?.refresh();
    if (challenge) stage.setLabels(false); // never reveal names during a challenge
    bLabels.classList.toggle('on', stage.labelsOn);
  }
  if (opts.models.length > 1) for (const m of opts.models) tabs.append(h('button', { class: 'chip', 'data-id': m.id, role: 'tab', onclick: () => load(m.id) }, m.name));
  else tabs.remove();

  function renderPartsPanel() {
    partsPanel.innerHTML = '';
    partsPanel.append(h('h4', {}, 'إظهار / إخفاء الأجزاء'));
    for (const p of built.parts) {
      if (p.pickable === false) continue;
      const cb = h('input', { type: 'checkbox', checked: true, onchange: () => stage.setPartVisible(p.key, cb.checked) });
      partsPanel.append(h('label', { class: 'part-row' }, cb, h('span', { class: 'dot' + (discovered.has(p.key) ? ' on' : '') }), h('span', {}, p.label ?? opts.info?.[p.key]?.name ?? p.key)));
    }
  }
  function updateCounter() {
    const keys = allKeys();
    const n = keys.filter(k => discovered.has(k)).length;
    counter.innerHTML = '';
    counter.append(icon('compass', 16), h('span', {}, `اكتشفت ${n} من ${keys.length}`));
    counter.classList.toggle('done', n === keys.length && keys.length > 0);
  }
  function allKeys() {
    if (opts.discoverKeys) return opts.discoverKeys;
    return [...new Set(built.parts.filter(p => p.pickable !== false).map(p => p.key))];
  }

  // ---------- card
  function showCard(key) {
    const inf = opts.info?.[key] || built.info?.[key];
    if (!inf) { hideCard(); return; }
    card.innerHTML = '';
    card.append(...[
      h('div', { class: 'ex-card-head' }, h('h3', {}, inf.name), h('button', { class: 'icon-btn sm', 'aria-label': 'إغلاق', onclick: hideCard }, icon('close', 16))),
      inf.func ? h('p', { class: 'func' }, h('b', {}, opts.funcLabel || 'الوظيفة: '), inf.func) : null,
      inf.desc ? h('p', {}, inf.desc) : null,
      inf.rows ? h('dl', { class: 'ex-rows' }, inf.rows.map(([k, v]) => [h('dt', {}, k), h('dd', {}, v)])) : null,
      inf.tags ? h('div', { class: 'tags' }, inf.tags.map(t => h('span', { class: 'tag ' + (t.kind || '') }, t.text || t))) : null,
      h('div', { class: 'ex-card-actions' },
        h('button', { class: 'btn sm ghost', onclick: () => { stage.isolate(stage.isolated === key ? null : key); syncIso(); } }, icon('focus', 16), stage.isolated === key ? 'إظهار الكل' : 'عزل'),
        h('button', { class: 'btn sm ghost', onclick: () => stage.focus(key) }, icon('eye', 16), 'تقريب'))].filter(Boolean));
    card.classList.remove('hidden');
  }
  function hideCard() { card.classList.add('hidden'); }

  stage.onPick = (key, hit, user) => {
    if (challenge) { if (key) challenge.answer(key, hit); return; }
    if (!key) { hideCard(); return; }
    showCard(key);
    if (user) chime('click');
    if (!discovered.has(key)) {
      discovered.add(key); updateCounter(); renderPartsPanel();
      opts.onDiscover?.(key, discovered, current.id, allKeys());
    }
  };

  // ---------- find challenge (اختبار تحديد الأجزاء على المجسم)
  function startChallenge(rounds, { onDone, title = 'تحدي التحديد' } = {}) {
    rounds = shuffle(rounds);
    let i = 0, score = 0, tries = 0, busy = false;
    stage.setLabels(false); bLabels.classList.remove('on'); hideCard();
    banner.classList.remove('hidden');
    const show = () => {
      const r = rounds[i];
      if (r.model && r.model !== current.id) load(r.model);
      // outer layers (membrane / wall) are only tappable with the cutaway closed
      if (built?.cut) setCut(r.cut ?? !!built.cut.default);
      banner.innerHTML = '';
      banner.append(h('div', { class: 'ban-q' }, h('span', { class: 'ban-n' }, `${i + 1}/${rounds.length}`), h('b', {}, r.prompt)),
        h('button', { class: 'btn sm ghost', onclick: () => end(true) }, 'إنهاء'));
    };
    challenge = {
      answer(key, hit) {
        const r = rounds[i];
        if (!r || busy) return; // between rounds (or re-entered from stage.select below)
        const want = Array.isArray(r.key) ? r.key : [r.key];
        // a closed outer layer is the first surface the finger touches, even if an organelle shows through it
        const front = stage.lastHitKeys?.()[0];
        const ok = want.includes(key) || (r.cut === false && want.includes(front) && !!stage.parts.get(front)?.shell);
        tries++;
        if (ok) {
          if (tries === 1) score++;
          chime('ok'); toast('إجابة صحيحة! ' + (r.why || ''), 'ok', 2600);
          i++; tries = 0;
          if (i >= rounds.length) end(false); else { busy = true; setTimeout(() => { busy = false; if (challenge) show(); }, 500); }
        } else {
          chime('bad');
          const nm = opts.info?.[key]?.name || 'هذا الجزء';
          toast(`ليس هذا — اخترت «${nm}». ${tries >= 2 ? 'تلميح: ' + (r.hint || 'راجع وظيفة الجزء') : 'حاول مرة أخرى.'}`, 'bad', 3000);
          if (tries >= 3) { toast('سننتقل إلى السؤال التالي. سيظهر الجزء الصحيح.', 'info'); busy = true; stage.select(Array.isArray(r.key) ? r.key[0] : r.key); i++; tries = 0; setTimeout(() => { busy = false; if (!challenge) return; i >= rounds.length ? end(false) : show(); }, 1400); }
        }
      },
    };
    function end(aborted) {
      challenge = null; banner.classList.add('hidden'); stage.select(null);
      stage.setLabels(true); bLabels.classList.add('on');
      if (!aborted) onDone?.(score / rounds.length, score, rounds.length);
    }
    show();
  }

  load(opts.initial || opts.models[0].id);

  return {
    stage, root, load, discovered, startChallenge, showCard, setCut,
    get model() { return current?.id; }, get built() { return built; },
    dispose() { if (unFrame) unFrame(); ar?.dispose(); stage.dispose(); root.remove(); },
  };
}
