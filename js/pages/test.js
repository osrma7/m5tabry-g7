// اختبر نفسك: اختبارات المختبرات + تحدي المراجعة الشاملة
import * as store from '../core/store.js';
import { LABS, labById } from '../content/curriculum.js';
import { h, icon, pct, shuffle, arCount } from '../core/ui.js';
import { mcq } from '../core/activities.js';
import { mountQuiz } from './lab.js';

export function renderTest(labId) {
  const lab = labById[labId];
  if (lab) {
    const box = h('div', { class: 'stack', style: { '--c': lab.color, '--accent': lab.color } }, h('a', { class: 'btn sm ghost', href: '#/test' }, icon('back', 16), 'كل الاختبارات'));
    mountQuiz(box, lab);
    return box;
  }
  if (labId === 'mixed') {
    const box = h('div', { class: 'stack' }, h('a', { class: 'btn sm ghost', href: '#/test' }, icon('back', 16), 'كل الاختبارات'));
    const qs = shuffle(LABS.flatMap(l => shuffle(l.quiz).slice(0, 1).map(q => ({ ...q, q: `[${l.title}] ${q.q}` }))));
    mcq(box, { title: 'تحدي المراجعة الشاملة — سؤال من كل مختبر', questions: qs, instr: 'مراجعة سريعة للمنهج كاملاً. هذا التحدي للتدريب ولا يغير درجات اختبارات المختبرات.' });
    return box;
  }
  const p = store.activeProfile();
  return h('div', {},
    h('div', { class: 'page-title' }, h('div', {}, h('h1', {}, 'اختبر نفسك'), h('p', {}, 'اختبار لكل مختبر مع تغذية راجعة فورية وتفسير علمي، وتحدي مراجعة شاملة.'))),
    h('a', { class: 'panel glass', href: '#/test/mixed', style: { display: 'flex', gap: '1rem', alignItems: 'center', textDecoration: 'none', color: 'inherit', marginBottom: '1.2rem' } },
      icon('trophy', 34), h('div', {}, h('h3', { style: { margin: 0 } }, 'تحدي المراجعة الشاملة'), h('p', { class: 'muted', style: { margin: 0 } }, '10 أسئلة عشوائية — سؤال من كل مختبر'))),
    h('div', { class: 'labs-grid' }, LABS.map(l => {
      const r = p.labs[l.id]?.quiz;
      return h('a', { class: 'lab-card', href: '#/test/' + l.id, style: { '--c': l.color, '--c2': l.color2 } },
        h('div', { class: 'lab-body' }, h('span', { class: 'kind' }, 'المختبر ' + l.n), h('h3', {}, l.title), h('p', {}, arCount(l.quiz.length, ['سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً'])),
          h('div', { class: 'lab-foot' }, h('div', { class: 'bar' }, h('div', { style: { width: (r?.best || 0) * 100 + '%' } })), h('small', {}, r?.attempts.length ? 'أفضل: ' + pct(r.best) : 'لم يُحل'))));
    })));
}
