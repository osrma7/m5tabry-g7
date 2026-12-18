// =====================================================================
// لوحة تحكم المعلم — تعرض بيانات حقيقية فقط من ثلاثة مصادر واضحة:
//  1) طلاب سجلوا على هذا الجهاز  2) ملفات نتائج مستوردة  3) خادم المدرسة (إن كان يعمل)
// =====================================================================
import * as store from '../core/store.js';
import { LABS, labById, SKILLS } from '../content/curriculum.js';
import { h, icon, toast, modal, download, pct, timeAgo, arCount } from '../core/ui.js';
// وقت الجهاز المحلي (توقيت البحرين على أجهزة المدرسة) بصيغة YYYY-MM-DD HH:MM
const localStamp = ts => { const d = new Date(ts), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`; };

let unlocked = false, serverPin = '', serverProfiles = [], serverError = '';
const SHORT = { charges: 'الشحنات', circuits: 'التيار', invert1: 'اللافقاريات 1', invert2: 'اللافقاريات 2', vert1: 'الحبليات', vert2: 'الطيور والثدييات', plates: 'الصفائح', weathering: 'التجوية', energy: 'الطاقة', sources: 'المصادر' };

export async function renderTeacher() {
  const root = h('div', {});
  if (!unlocked) { root.append(gate(() => { unlocked = true; draw(); })); return root; }
  async function draw() { root.replaceChildren(await dashboard(draw)); }
  await draw();
  return root;

  function gate(ok) {
    const first = !store.teacherConfigured();
    const pin = h('input', { type: 'password', inputmode: 'numeric', placeholder: 'رمز المعلم', autocomplete: 'off', minlength: 4 });
    const pin2 = first ? h('input', { type: 'password', inputmode: 'numeric', placeholder: 'أعد كتابة الرمز', autocomplete: 'off' }) : null;
    return h('div', { class: 'login' }, h('div', { class: 'login-card glass' },
      icon('lock', 40), h('h1', {}, 'لوحة تحكم المعلم'),
      h('p', { class: 'muted' }, first ? 'أول استخدام على هذا الجهاز: أنشئ رمزاً للمعلم (4 أرقام أو أكثر).' : 'أدخل رمز المعلم.'),
      h('form', { onsubmit: async e => {
        e.preventDefault();
        if (!crypto?.subtle) { toast('يجب فتح المنصة عبر localhost أو https لتفعيل لوحة المعلم.', 'bad'); return; }
        if (first) {
          if (pin.value.length < 4) return toast('الرمز قصير جداً', 'bad');
          if (pin.value !== pin2.value) return toast('الرمزان غير متطابقين', 'bad');
          await store.setTeacherPin(pin.value); toast('تم إنشاء الرمز', 'ok'); serverPin = pin.value; ok();
        } else if (await store.checkTeacherPin(pin.value)) { serverPin = pin.value; ok(); }
        else toast('الرمز غير صحيح', 'bad');
      } }, pin, pin2, h('button', { class: 'btn primary lg block' }, 'دخول')),
      h('p', { class: 'privacy' }, icon('info', 16), 'رمز المعلم يحمي اللوحة من الفتح العرضي على الجهاز نفسه، ولا يعد حماية أمنية قوية؛ للاستخدام المركزي يُعتمد رمز الخادم.'),
      h('a', { class: 'btn ghost', href: '#/' }, 'العودة')));
  }
}

function collect() {
  const rows = [];
  for (const p of store.listProfiles()) rows.push({ p, src: 'هذا الجهاز', kind: 'local' });
  for (const p of store.importedProfiles()) rows.push({ p, src: 'ملف مستورد', kind: 'imported' });
  for (const p of serverProfiles) rows.push({ p, src: 'خادم المدرسة', kind: 'server' });
  // de-duplicate by id keeping most recent
  const by = new Map();
  for (const r of rows) { const o = by.get(r.p.id); if (!o || (r.p.lastSeen || 0) > (o.p.lastSeen || 0)) by.set(r.p.id, r); }
  return [...by.values()];
}

async function dashboard(redraw) {
  const srv = store.serverCentral();
  if (srv && serverPin && !serverProfiles.length && !serverError) {
    try { serverProfiles = await store.fetchServerResults(serverPin); } catch (e) { serverError = e.message; }
  }
  let rows = collect();
  const classes = [...new Set(rows.map(r => r.p.classCode || '—'))].sort();
  const filter = h('select', { onchange: () => paint() }, h('option', { value: '' }, 'كل الصفوف'), classes.map(c => h('option', { value: c }, c)));
  const fileIn = h('input', { type: 'file', accept: '.json,application/json', multiple: true, class: 'hidden', onchange: async () => {
    let n = 0;
    for (const f of fileIn.files) { try { n += store.importResults(await f.text()); } catch (e) { toast(f.name + ': ' + e.message, 'bad'); } }
    if (n) toast(`تم استيراد ${arCount(n, ['طالب واحد', 'طالبين', 'طلاب', 'طالباً'])}`, 'ok'); redraw();
  } });
  const body = h('div');

  function paint() {
    const fc = filter.value;
    const list = rows.filter(r => !fc || (r.p.classCode || '—') === fc);
    body.replaceChildren(...content(list));
  }

  const el = h('div', {},
    h('div', { class: 'page-title' }, h('div', {}, h('h1', {}, 'لوحة تحكم المعلم'), h('p', {}, 'بيانات حقيقية مسجلة من نشاط الطلاب. لا توجد أي أرقام تجريبية.'))),
    h('div', { class: 't-mode' }, icon('info', 20), h('div', {},
      h('b', {}, 'مصادر البيانات الحالية: '),
      `هذا الجهاز (${arCount(store.listProfiles().length, ['طالب واحد', 'طالبان', 'طلاب', 'طالباً'])}) • ملفات مستوردة (${store.importedProfiles().length}) • `,
      srv ? (serverError ? h('span', { class: 'warn-t' }, 'خادم المدرسة: ' + serverError) : h('span', { class: 'ok-t' }, `خادم المدرسة متصل (${arCount(serverProfiles.length, ['طالب واحد', 'طالبان', 'طلاب', 'طالباً'])})`)) : store.serverAvailable() ? h('span', {}, 'خادم المدرسة يعمل لكن التجميع المركزي غير مفعّل: عيّن TEACHER_PIN عند تشغيل server.py. حتى ذلك الحين: اطلب من كل طالب «تصدير نتائجي» ثم استورد الملفات هنا.') : h('span', {}, 'خادم المدرسة غير مشغل — لتجميع نتائج أجهزة متعددة: اطلب من كل طالب «تصدير نتائجي» ثم استورد الملفات هنا، أو شغّل server.py على جهاز في الشبكة.'))),
    h('div', { class: 't-toolbar' },
      filter,
      h('a', { class: 'btn sm', href: '#/share' }, icon('link', 16), 'شارك المنصة (QR)'),
      h('button', { class: 'btn sm', onclick: () => fileIn.click() }, icon('upload', 16), 'استيراد ملفات نتائج'), fileIn,
      h('button', { class: 'btn sm', onclick: () => exportCSV(rows.filter(r => !filter.value || (r.p.classCode || '—') === filter.value)) }, icon('download', 16), 'تصدير CSV (Excel)'),
      h('button', { class: 'btn sm', onclick: () => download(`mysl2-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify({ format: 'mysl-results', version: 1, semester: store.SEMESTER, exportedAt: new Date().toISOString(), profiles: rows.map(r => r.p) }, null, 1)) }, icon('download', 16), 'نسخة احتياطية JSON'),
      srv ? h('button', { class: 'btn sm', onclick: () => { serverProfiles = []; serverError = ''; redraw(); } }, icon('reset', 16), 'تحديث من الخادم') : null,
      h('button', { class: 'btn sm danger', onclick: async () => {
        const r = await modal('مسح البيانات', h('p', {}, 'اختر ما تريد مسحه. لا يمكن التراجع.'), [{ label: 'مسح الملفات المستوردة فقط', value: 'imp' }, { label: 'مسح كل طلاب هذا الجهاز والملفات', value: 'all' }, { label: 'إلغاء', primary: true, value: null }]);
        if (r === 'imp') { store.clearImported(); redraw(); } if (r === 'all') { store.resetAll(); unlocked = true; redraw(); }
      } }, icon('x', 16), 'مسح البيانات'),
      h('button', { class: 'btn sm ghost', onclick: () => { unlocked = false; location.hash = '#/'; } }, icon('lock', 16), 'قفل اللوحة')),
    body);
  paint();
  return el;
}

function content(list) {
  if (!list.length) return [h('div', { class: 'panel glass' }, h('h3', {}, 'لا توجد بيانات طلاب بعد'), h('p', { class: 'muted' }, 'ستظهر النتائج هنا بعد أن يسجل الطلاب الدخول وينجزوا الأنشطة على هذا الجهاز، أو بعد استيراد ملفات نتائجهم.'))];
  const stats = list.map(r => ({ r, o: store.overall(r.p) }));
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;
  const quizAvg = avg(list.flatMap(r => LABS.map(l => r.p.labs[l.id]?.quiz.best).filter(x => x != null && r.p.labs)));
  // hardest questions
  const qStats = {};
  for (const { p } of list) for (const l of LABS) {
    const last = p.labs[l.id]?.quiz.attempts.at(-1); if (!last) continue;
    for (const q of l.quiz) { const s = qStats[q.id] ||= { q, l, n: 0, wrong: 0 }; s.n++; if (last.wrong.includes(q.id)) s.wrong++; }
  }
  const hard = Object.values(qStats).filter(s => s.n).sort((a, b) => b.wrong / b.n - a.wrong / a.n).slice(0, 10);
  const labCmp = LABS.map(l => ({ l, comp: avg(list.map(r => store.labStatus(l.id, r.p).pct)), quiz: avg(list.map(r => r.p.labs[l.id]?.quiz.best).filter(x => x != null)) }));
  const skillAgg = {};
  for (const { p } of list) for (const [k, v] of Object.entries(store.skillMastery(p))) (skillAgg[k] ||= []).push(v);

  const cell = v => { const lv = v == null ? 0 : v < 0.5 ? 1 : v < 0.8 ? 2 : 3; return h('span', { class: 'cell-pct lvl-' + lv }, v == null ? '—' : pct(v)); };
  return [
    h('div', { class: 't-cards' },
      tcard(list.length, 'عدد الطلاب'), tcard(pct(avg(stats.map(s => s.o.pct))), 'متوسط إنجاز المنهج'),
      tcard(pct(quizAvg), 'متوسط درجات الاختبارات'), tcard(stats.reduce((s, x) => s + x.o.labsComplete, 0), 'مختبرات مكتملة (مجموع)'),
      tcard(stats.filter(s => s.r.p.lastSeen > Date.now() - 7 * 864e5).length, 'نشطون هذا الأسبوع')),
    h('section', { class: 'panel glass', style: { marginBottom: '1rem' } }, h('h3', {}, icon('users', 20), 'قائمة الطلاب — نسبة إنجاز كل مختبر (اضغط على طالب للتفاصيل)'),
      h('div', { class: 't-table-wrap' }, h('table', { class: 't-table' },
        h('thead', {}, h('tr', {}, h('th', {}, 'الطالب'), h('th', {}, 'الصف'), h('th', {}, 'XP'), LABS.map(l => h('th', { title: l.title }, l.n + '. ' + (SHORT[l.id] || l.title))), h('th', {}, 'الشارات'), h('th', {}, 'آخر نشاط'))),
        h('tbody', {}, stats.sort((a, b) => b.o.pct - a.o.pct).map(({ r, o }) => h('tr', { onclick: () => detail(r) },
          h('td', {}, r.p.name, h('span', { class: 'src-badge' }, r.src)), h('td', {}, r.p.classCode || '—'), h('td', {}, r.p.xp),
          LABS.map(l => { const s = store.labStatus(l.id, r.p); return h('td', {}, s.visited ? cell(s.pct) : cell(null)); }),
          h('td', {}, Object.keys(r.p.badges || {}).length), h('td', {}, timeAgo(r.p.lastSeen)))))))),
    h('div', { class: 'two-col' },
      h('section', { class: 'panel glass' }, h('h3', {}, icon('x', 20), 'الأسئلة التي يكثر فيها الخطأ'),
        hard.length ? h('div', { class: 'hard-list' }, hard.map(s => h('div', { class: 'hard-q' }, h('span', {}, h('small', { class: 'muted' }, s.l.title + ' — '), s.q.q), h('div', { class: 'bar' }, h('div', { style: { width: (s.wrong / s.n) * 100 + '%' } })), h('b', { class: 'ltr' }, Math.round((s.wrong / s.n) * 100) + '%'))))
          : h('p', { class: 'muted' }, 'لا توجد اختبارات محلولة بعد.')),
      h('section', { class: 'panel glass' }, h('h3', {}, icon('chart', 20), 'مقارنة الأداء بين المختبرات'),
        h('p', { class: 'muted small' }, 'الشريط: متوسط الإنجاز • الرقم: متوسط أفضل درجة اختبار'),
        h('div', { class: 'chart-bars' }, labCmp.map(x => h('div', { class: 'chart-bar' }, h('span', {}, x.l.n + '. ' + x.l.title), h('div', { class: 'bar' }, h('div', { style: { width: x.comp * 100 + '%', background: x.l.color } })), h('b', { class: 'ltr' }, x.quiz ? pct(x.quiz) : '—')))))),
    h('section', { class: 'panel glass', style: { marginTop: '1rem' } }, h('h3', {}, icon('target', 20), 'إتقان المهارات العلمية للصف'),
      Object.keys(skillAgg).length ? h('div', { class: 'skills' }, Object.entries(SKILLS).filter(([k]) => skillAgg[k]).map(([k, n]) => h('div', { class: 'skill-row' }, h('span', {}, n), h('div', { class: 'bar' }, h('div', { style: { width: avg(skillAgg[k]) * 100 + '%' } })), h('b', {}, pct(avg(skillAgg[k]))))))
        : h('p', { class: 'muted' }, 'لا توجد بيانات مهارات بعد.')),
  ];
}
const tcard = (v, l) => h('div', { class: 'stat glass' }, h('b', {}, v), h('span', {}, l));

async function detail(r) {
  const p = r.p;
  const body = h('div', { class: 'stack' },
    h('p', { class: 'muted' }, `المصدر: ${r.src} • الصف: ${p.classCode || '—'} • أنشئ: ${new Date(p.createdAt).toLocaleDateString('ar-BH-u-nu-latn')} • XP: ${p.xp}`),
    h('div', { class: 't-table-wrap' }, h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, ['المختبر / النشاط', 'أفضل نتيجة', 'المحاولات', 'تاريخ الإنجاز'].map(t => h('th', {}, t)))),
      h('tbody', {}, LABS.flatMap(l => {
        const lr = p.labs[l.id];
        return [h('tr', { class: 'hl' }, h('td', {}, h('b', {}, l.n + '. ' + l.title)), h('td', {}, lr?.quiz.attempts.length ? 'اختبار: ' + pct(lr.quiz.best) : '—'), h('td', {}, lr?.quiz.attempts.length || 0), h('td', {}, lr?.visited ? 'زار ' + timeAgo(lr.visited) : 'لم يزره')),
          ...l.activities.map(a => { const x = lr?.activities[a.id]; return h('tr', {}, h('td', {}, '— ' + a.title), h('td', {}, x ? pct(x.best) : '—'), h('td', {}, x?.attempts || 0), h('td', {}, x?.completedAt ? new Date(x.completedAt).toLocaleString('ar-BH-u-nu-latn') : '—')); })];
      })))),
    h('h4', {}, 'سجل الإنجاز (آخر 15)'),
    h('ul', { class: 'recent' }, [...(p.log || [])].reverse().slice(0, 15).map(e => h('li', {}, h('span', {}, `${labById[e.labId]?.title || ''} — ${e.type === 'quiz' ? 'اختبار' : e.type === 'visit' ? 'زيارة' : e.type === 'home' ? 'تجربة منزلية' : (labById[e.labId]?.activities.find(a => a.id === e.actId)?.title || 'نشاط')}${e.score != null ? ': ' + pct(e.score) : ''}`), h('span', { class: 'when' }, new Date(e.at).toLocaleString('ar-BH-u-nu-latn'))))),
    Object.keys(p.home || {}).length ? h('div', {}, h('h4', {}, 'ملاحظات التجارب المنزلية'), Object.entries(p.home).map(([k, v]) => h('p', { class: 'small' }, h('b', {}, labById[k]?.title + ': '), v.text))) : null);
  const act = await modal('تفاصيل: ' + p.name, body, [{ label: 'إعادة ضبط تقدم الطالب', value: 'reset' }, { label: 'تصدير ملفه', value: 'exp' }, { label: 'إغلاق', primary: true }], { wide: true });
  if (act === 'exp') download(`mysl2-${p.name}.json`, JSON.stringify({ format: 'mysl-results', version: 1, semester: store.SEMESTER, exportedAt: new Date().toISOString(), profiles: [p] }, null, 1));
  if (act === 'reset') {
    const ok = await modal('تأكيد', h('p', {}, `سيتم حذف كل تقدم «${p.name}» (${r.src}). لا يمكن التراجع.`), [{ label: 'نعم، أعد الضبط', value: 'y' }, { label: 'إلغاء', primary: true }]);
    if (ok !== 'y') return;
    try {
      if (r.kind === 'local') store.resetProfileProgress(p.id);
      else if (r.kind === 'imported') store.removeImported(p.id);
      else { await store.serverReset(serverPin, p.id); serverProfiles = serverProfiles.filter(x => x.id !== p.id); }
      toast('تمت إعادة الضبط', 'ok'); window.dispatchEvent(new HashChangeEvent('hashchange')); // re-render, stay unlocked
    } catch (e) { toast(e.message, 'bad'); }
  }
}

function exportCSV(rows) {
  const head = ['الطالب', 'الصف', 'المصدر', 'XP', 'نسبة إنجاز المنهج', 'مختبرات مكتملة', ...LABS.flatMap(l => [`${l.title} - إنجاز`, `${l.title} - اختبار`]), 'الشارات', 'آخر نشاط'];
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [head.map(esc).join(',')];
  for (const r of rows) {
    const o = store.overall(r.p);
    lines.push([r.p.name, r.p.classCode, r.src, r.p.xp, Math.round(o.pct * 100) + '%', o.labsComplete,
      ...LABS.flatMap(l => { const s = store.labStatus(l.id, r.p); return [Math.round(s.pct * 100) + '%', r.p.labs[l.id]?.quiz.attempts.length ? Math.round(s.quizBest * 100) + '%' : '']; }),
      Object.keys(r.p.badges || {}).length, r.p.lastSeen ? localStamp(r.p.lastSeen) : ''].map(esc).join(','));
  }
  download(`mysl2-results-${new Date().toISOString().slice(0, 10)}.csv`, '﻿' + lines.join('\r\n'), 'text/csv;charset=utf-8');
}
