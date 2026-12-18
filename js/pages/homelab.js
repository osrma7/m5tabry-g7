// المختبر المنزلي: تجارب آمنة بأدوات منزلية + تسجيل ملاحظات الطالب
import * as store from '../core/store.js';
import { LABS, labById } from '../content/curriculum.js';
import { h, icon, reward, toast } from '../core/ui.js';

// رسومات أدوات بسيطة واقعية (SVG) حسب الكلمات المفتاحية
const TOOL_ART = [
  [/عدسة/, '<circle cx="14" cy="14" r="9" fill="#bae6fd33" stroke="#7dd3fc" stroke-width="2.5"/><path d="M21 21l8 8" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>'],
  [/كوب|برطمان|طبق/, '<path d="M8 6h18l-2 24H10z" fill="#7dd3fc33" stroke="#bae6fd" stroke-width="2"/><path d="M10 18h14l-1 11H11z" fill="#38bdf8aa"/>'],
  [/ماء/, '<path d="M17 4c5 8 9 12 9 17a9 9 0 01-18 0c0-5 4-9 9-17z" fill="#38bdf8" opacity=".85"/>'],
  [/مسطرة|شريط قياس/, '<rect x="3" y="12" width="28" height="10" rx="2" fill="#fbbf24"/><path d="M8 12v4M13 12v6M18 12v4M23 12v6M28 12v4" stroke="#78350f" stroke-width="1.5"/>'],
  [/ساعة|هاتف/, '<rect x="9" y="3" width="16" height="28" rx="4" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><circle cx="17" cy="16" r="5" fill="none" stroke="#5eead4" stroke-width="2"/><path d="M17 13v3l2 1" stroke="#5eead4" stroke-width="1.6"/>'],
  [/ملعقة/, '<ellipse cx="11" cy="10" rx="6" ry="8" fill="#cbd5e1"/><path d="M15 16l14 14" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>'],
  [/بصل/, '<path d="M17 4c-3 6-11 10-11 18a11 9 0 0022 0c0-8-8-12-11-18z" fill="#c084fc"/><path d="M17 6v24" stroke="#f5d0fe" stroke-width="1.2"/>'],
  [/بطاطس/, '<ellipse cx="17" cy="18" rx="13" ry="9" fill="#d6a35c"/><circle cx="11" cy="15" r="1.5" fill="#7c5a2a"/><circle cx="21" cy="21" r="1.5" fill="#7c5a2a"/><path d="M21 13q2-5 5-6" stroke="#4ade80" stroke-width="2" fill="none"/>'],
  [/ملح/, '<rect x="9" y="12" width="7" height="7" fill="#f1f5f9"/><rect x="18" y="16" width="9" height="9" fill="#e2e8f0"/><rect x="12" y="21" width="6" height="6" fill="#f8fafc"/>'],
  [/بالون/, '<ellipse cx="17" cy="13" rx="9" ry="11" fill="#f97316"/><path d="M17 24l-2 3h4zM17 27q-2 4 1 6" stroke="#fdba74" fill="none" stroke-width="1.5"/>'],
  [/كرفس|زهرة/, '<path d="M17 32V10" stroke="#65a30d" stroke-width="4"/><path d="M17 10c-6-2-8-6-6-8M17 10c6-2 8-6 6-8M17 14c-5 0-8-3-8-5" stroke="#84cc16" stroke-width="2.5" fill="none"/>'],
  [/حصى|رمل|تراب/, '<circle cx="9" cy="24" r="4" fill="#78716c"/><circle cx="18" cy="26" r="3" fill="#a8a29e"/><circle cx="25" cy="23" r="5" fill="#57534e"/><path d="M4 30h26" stroke="#d6c39a" stroke-width="3"/>'],
  [/عملات/, '<circle cx="13" cy="17" r="8" fill="#fbbf24" stroke="#b45309" stroke-width="2"/><circle cx="21" cy="19" r="8" fill="#fcd34d" stroke="#b45309" stroke-width="2"/>'],
  [/قلم/, '<path d="M6 28L26 8l3 3L9 31H6z" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>'],
  [/قفاز/, '<path d="M10 30V14c0-2 3-2 3 0V8c0-2 3-2 3 0v-2c0-2 3-2 3 0v2c0-2 3-2 3 0v12l3-3c2-2 4 0 3 2l-6 9z" fill="#5eead4"/>'],
  [/زبدة/, '<rect x="7" y="13" width="20" height="11" rx="2" fill="#fde68a"/>'],
];
function toolIcon(name) {
  const art = (TOOL_ART.find(([re]) => re.test(name)) || [null, '<rect x="7" y="7" width="20" height="20" rx="5" fill="#334155"/><path d="M12 17h10M17 12v10" stroke="#94a3b8" stroke-width="2"/>'])[1];
  const s = document.createElement('span'); s.innerHTML = `<svg viewBox="0 0 34 34">${art}</svg>`; return s.firstElementChild;
}

export function homeLabCard(lab) {
  const e = lab.home, p = store.activeProfile();
  const prev = p?.home?.[lab.id]?.text || '';
  const ta = h('textarea', { placeholder: 'اكتب ما لاحظته، ثم أجب عن السؤال الاستنتاجي…', maxlength: 1500 }, prev);
  return h('article', { class: 'hl-card glass', style: { '--c': lab.color } },
    h('span', { class: 'kicker' }, 'المختبر المنزلي — ' + lab.title),
    h('h2', {}, e.title),
    h('div', { class: 'hl-meta' }, h('span', { class: 'tag' }, icon('clock', 14), ' ', e.time), h('span', { class: 'tag' }, 'الهدف: ' + e.goal)),
    h('div', { class: 'hl-safety' }, icon('shield', 20), h('span', {}, h('b', {}, 'السلامة أولاً: '), e.safety + ' نفّذ التجربة بإشراف ولي الأمر.')),
    h('h3', {}, 'الأدوات'),
    h('div', { class: 'hl-tools' }, e.materials.map(m => h('span', { class: 'tool-pill' }, toolIcon(m), m))),
    h('h3', { style: { marginTop: '1rem' } }, 'الخطوات'),
    h('ol', { class: 'hl-steps' }, e.steps.map(s => h('li', {}, s))),
    h('h3', {}, 'ماذا تلاحظ؟'), h('p', {}, e.observe),
    h('details', { class: 'reveal' }, h('summary', {}, 'النتيجة المتوقعة والتفسير العلمي (افتحه بعد التجربة)'),
      h('p', {}, h('b', {}, 'النتيجة المتوقعة: '), e.expected), h('p', {}, h('b', {}, 'التفسير العلمي: '), e.science)),
    h('h3', { style: { marginTop: '1rem' } }, 'سؤال استنتاجي'), h('p', { class: 'formula' }, e.question),
    h('label', {}, h('b', {}, 'سجّل ملاحظاتك واستنتاجك'), ta),
    h('div', { class: 'act-actions' }, h('button', { class: 'btn primary', onclick: ev => {
      if (ta.value.trim().length < 15) { toast('اكتب ملاحظة أوضح (جملة كاملة على الأقل).', 'bad'); return; }
      const res = store.recordHome(lab.id, ta.value); reward(res, ev.currentTarget); toast('حُفظت ملاحظاتك.', 'ok');
    } }, icon('check', 18), 'حفظ الملاحظات')));
}

export function renderHomeLab(labId) {
  const lab = labById[labId];
  if (lab) return h('div', { class: 'stack', style: { '--c': lab.color } }, h('a', { class: 'btn sm ghost', href: '#/home-lab' }, icon('back', 16), 'كل التجارب المنزلية'), homeLabCard(lab));
  const p = store.activeProfile();
  return h('div', {},
    h('div', { class: 'page-title' }, h('div', {}, h('h1', {}, 'المختبر المنزلي'), h('p', {}, 'عشر تجارب آمنة بأدوات من المنزل — بلا لهب ولا كهرباء منزلية ولا مواد خطرة. نفّذها بإشراف ولي الأمر وسجّل ملاحظاتك.'))),
    h('div', { class: 'labs-grid' }, LABS.map(l => h('a', { class: 'lab-card', href: '#/home-lab/' + l.id, style: { '--c': l.color, '--c2': l.color2 } },
      h('div', { class: 'lab-body' }, h('span', { class: 'kind' }, 'المختبر ' + l.n + ' • ' + l.title), h('h3', {}, l.home.title), h('p', {}, l.home.goal),
        h('small', { class: 'muted' }, icon('clock', 14), ' ', l.home.time, p?.home?.[l.id] ? ' • ✓ سجلت ملاحظاتك' : ''))))));
}
