// صفحة المختبر: تبويبات التجارب والأنشطة + الاختبار + المختبر المنزلي + بطاقة الدرس
import * as store from '../core/store.js';
import { labById, SKILLS } from '../content/curriculum.js';
import { h, icon, progressRing, reward, pct, toast, arCount } from '../core/ui.js';
import { mcq } from '../core/activities.js';
import { homeLabCard } from './homelab.js';
import { botSVG, GUIDE } from '../core/mascot.js';
import { speak, voiceSupported } from '../core/voice.js';

export async function renderLab(labId, sectionId, layout) {
  const lab = labById[labId];
  const mod = await import(`../labs/${labId}.js`);
  store.visitLab(labId);
  let disposeSection = null;

  const sections = [
    ...mod.sections,
    { id: 'quiz', title: 'اختبار المختبر', icon: 'target', mount: el => mountQuiz(el, lab) },
    { id: 'home', title: 'المختبر المنزلي', icon: 'home2', mount: el => { el.append(homeLabCard(lab)); } },
    { id: 'lesson', title: 'بطاقة الدرس', icon: 'book', mount: el => mountLesson(el, lab) },
  ];
  const actIdsOf = s => [].concat(s.activity || (s.id === 'quiz' ? [] : []));
  const ringHost = h('div');
  const tabs = h('div', { class: 'lab-tabs', role: 'tablist' });
  const host = h('div', { class: 'section-host' });

  function paintTabs(activeId) {
    const p = store.activeProfile();
    tabs.replaceChildren(...sections.map(s => {
      const ids = actIdsOf(s);
      const done = s.id === 'quiz' ? (p.labs[labId]?.quiz.best >= store.PASS) : ids.length && ids.every(id => p.labs[labId]?.activities[id]?.best >= store.PASS);
      return h('button', { class: 'lab-tab' + (s.id === activeId ? ' on' : ''), role: 'tab', 'aria-selected': s.id === activeId, onclick: () => { history.replaceState(null, '', `#/lab/${labId}/${s.id}`); open(s.id); } },
        icon(s.icon || 'flask', 18), s.title, done ? h('span', { class: 'ok' }, icon('check', 12)) : null);
    }));
    ringHost.replaceChildren(progressRing(store.labStatus(labId).pct, 60, 5, lab.color));
    // على الشاشات الضيقة: أبقِ التبويب النشط ظاهراً داخل شريط التبويبات (تمرير أفقي للشريط فقط)
    setTimeout(() => {
      const on = tabs.querySelector('.lab-tab.on'); if (!on || tabs.scrollWidth <= tabs.clientWidth) return;
      const tb = tabs.getBoundingClientRect(), ob = on.getBoundingClientRect();
      if (ob.left < tb.left || ob.right > tb.right) tabs.scrollLeft += (ob.left + ob.width / 2) - (tb.left + tb.width / 2);
    }, 30);
  }

  const ctx = {
    lab,
    complete(actId, score, detail) {
      const res = store.recordActivity(labId, actId, score, detail);
      reward(res, document.querySelector('.lab-tab.on'));
      paintTabs(current);
      return res;
    },
    best(actId) { return store.activeProfile()?.labs[labId]?.activities[actId]?.best || 0; },
  };

  let current = null;
  function open(id) {
    const s = sections.find(x => x.id === id) || sections[0];
    current = s.id;
    if (disposeSection) { try { disposeSection(); } catch (e) { console.error(e); } disposeSection = null; }
    host.replaceChildren();
    if (s.intro) host.append(h('div', { class: 'sec-intro' }, icon('info', 20), h('span', {}, s.intro)));
    const el = h('div', { class: 'sec' }); host.append(el);
    try { disposeSection = s.mount(el, ctx) || null; }
    catch (e) { console.error(e); el.append(h('div', { class: 'panel glass' }, h('b', {}, 'تعذر تشغيل هذا القسم: '), String(e.message))); }
    paintTabs(s.id);
  }

  const page = h('div', { class: 'labpage', style: { '--c': lab.color, '--c2': lab.color2, '--accent': lab.color, '--accent2': lab.color2 } },
    h('div', { class: 'lab-head' },
      h('a', { class: 'icon-btn', href: '#/labs', 'aria-label': 'العودة إلى المختبرات' }, icon('back', 22)),
      h('div', { class: 'titles' }, h('span', { class: 'kind' }, `الدرس ${lab.code} • ${lab.lab}`), h('h1', {}, lab.title), h('p', { class: 'muted', style: { margin: 0 } }, lab.tagline)),
      ringHost),
    lab.guide ? h('div', { class: 'lab-guide glass' }, botSVG('bot sm'),
      h('p', {}, h('b', {}, GUIDE.name + ': '), lab.guide),
      voiceSupported() ? h('button', { class: 'btn sm ghost', onclick: () => speak(lab.guide, { force: true }) }, icon('wave', 16), 'استمع') : null) : null,
    tabs, host);
  const el = layout(page, { active: '#/labs' });
  open(sectionId && sections.some(s => s.id === sectionId || [].concat(s.activity || []).includes(sectionId)) ? (sections.find(s => s.id === sectionId || [].concat(s.activity || []).includes(sectionId)).id) : sections[0].id);
  return { el, cleanup: () => { if (disposeSection) disposeSection(); } };
}

export function mountQuiz(el, lab, { onFinish } = {}) {
  const best = store.activeProfile()?.labs[lab.id]?.quiz.best || 0;
  el.append(h('div', { class: 'sec-intro' }, icon('target', 20), h('span', {}, `${arCount(lab.quiz.length, ['سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً'])} من محتوى المذكرة. ستظهر لك تغذية راجعة وتفسير بعد كل إجابة. ${best ? 'أفضل نتيجة سابقة: ' + pct(best) : ''}`)));
  mcq(el, {
    title: 'اختبار ' + lab.title, questions: lab.quiz,
    onDone(score, answers) {
      const res = store.recordQuiz(lab.id, answers);
      reward(res, el);
      onFinish?.(score);
    },
  });
}

function mountLesson(el, lab) {
  el.append(h('div', { class: 'lesson-grid' },
    h('section', { class: 'panel glass' }, h('h3', {}, icon('target', 20), 'أهداف الدرس'), h('ol', {}, lab.objectives.map(o => h('li', {}, o))),
      h('p', { class: 'muted small' }, `المرجع: مذكرة العلوم (الفصل الدراسي الثاني) — الدرس ${lab.code} (ص ${lab.pages}).`)),
    h('section', { class: 'panel glass' }, h('h3', {}, icon('book', 20), 'المصطلحات العلمية'), h('dl', { class: 'gloss' }, lab.glossary.map(g => [h('dt', {}, g.term), h('dd', {}, g.def)]))),
    h('section', { class: 'panel glass' }, h('h3', {}, icon('bulb', 20), 'معلومات أساسية'), h('ul', {}, lab.facts.map(f => h('li', {}, f))),
      h('h3', { style: { marginTop: '1rem' } }, icon('info', 20), 'انتبه! أخطاء شائعة'), h('ul', { class: 'mis' }, lab.misconceptions.map(m => h('li', {}, m)))),
    h('section', { class: 'panel glass', style: { gridColumn: '1 / -1' } }, h('h3', {}, icon('list', 20), 'خريطة ربط الأنشطة بالمنهج'),
      h('div', { class: 't-table-wrap' }, h('table', { class: 'table map-table' },
        h('thead', {}, h('tr', {}, ['النشاط', 'الدرس', 'الهدف التعليمي', 'المفهوم العلمي', 'المهارة'].map(t => h('th', {}, t)))),
        h('tbody', {}, lab.activities.map(a => h('tr', {}, h('td', {}, a.title), h('td', {}, lab.title), h('td', {}, lab.objectives[a.objective - 1]), h('td', {}, a.concept), h('td', {}, SKILLS[a.skill])))))))));
}
