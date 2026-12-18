// =====================================================================
// مختبري | MY SCIENCE LAB — الفصل الدراسي الثاني — التطبيق الرئيسي (التوجيه والصفحات العامة)
// =====================================================================
import * as store from './core/store.js';
import { LABS, labById, SKILLS, CHAPTERS } from './content/curriculum.js';
import { h, icon, $, toast, modal, reward, badgeEl, timeAgo, pct, chime, download, arCount } from './core/ui.js';
import { mountAssistant } from './core/assistant.js';
import { getThumb, whenThumb } from './core/thumbnails.js';
import { botSVG, GUIDE } from './core/mascot.js';
import { startBackground } from './core/bgfx.js';
import { speak, setVoice, voiceOn, voiceSupported, onVoiceChange, stop as stopVoice } from './core/voice.js';

const app = $('#app');
let cleanup = null;

const NAV = [
  { href: '#/', label: 'الرئيسية', icon: 'home' },
  { href: '#/labs', label: 'المختبرات', icon: 'flask' },
  { href: '#/home-lab', label: 'المختبر المنزلي', icon: 'home2' },
  { href: '#/test', label: 'اختبر نفسك', icon: 'target' },
  { href: '#/achievements', label: 'إنجازاتي', icon: 'trophy' },
];
const AV_COLORS = ['#2dd4bf', '#38bdf8', '#0ea5e9', '#84cc16', '#fbbf24', '#fb923c', '#4ade80', '#f87171'];

// ------------------------------------------------------------------ full screen (with a fallback that always works)
const de = document.documentElement;
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
const fsApi = () => de.requestFullscreen || de.webkitRequestFullscreen || null;
const inFocusMode = () => de.classList.contains('focus-mode');
export const isFullscreen = () => !!fsElement() || inFocusMode();

function setFocusMode(on) {
  de.classList.toggle('focus-mode', on);
  let exit = $('#fs-exit');
  if (on && !exit) {
    exit = h('button', { id: 'fs-exit', class: 'btn sm fs-exit', onclick: toggleFullscreen, 'aria-label': 'الخروج من ملء الشاشة' }, icon('shrink', 18), 'الخروج من ملء الشاشة');
    document.body.append(exit);
  } else if (!on) exit?.remove();
  syncFsButtons();
}
export async function toggleFullscreen() {
  if (fsElement()) {
    try { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch { /* already out */ }
    return;
  }
  if (inFocusMode()) { setFocusMode(false); return; }
  const req = fsApi();
  try {
    if (!req) throw new Error('unsupported');
    const r = req.call(de, { navigationUI: 'hide' });
    if (r && r.then) await r;
    // some old WebKit builds accept the call silently and do nothing
    setTimeout(() => { if (!fsElement() && !inFocusMode()) fallback(); }, 400);
  } catch { fallback(); }
  function fallback() {
    setFocusMode(true);
    toast('المتصفح لا يتيح ملء الشاشة هنا (مثل iPhone)، ففعّلنا وضع الشاشة الكاملة داخل الصفحة. لتجربة أفضل أضف المنصة إلى الشاشة الرئيسية.', 'info', 6000);
  }
}
function syncFsButtons() {
  const on = isFullscreen();
  document.querySelectorAll('.fs-btn').forEach(b => {
    b.replaceChildren(icon(on ? 'shrink' : 'expand', 18), h('span', {}, on ? 'الخروج من ملء الشاشة' : 'ملء الشاشة'));
    b.setAttribute('aria-pressed', on); b.title = on ? 'الخروج من ملء الشاشة (Esc)' : 'ملء الشاشة';
  });
}
document.addEventListener('fullscreenchange', syncFsButtons);
document.addEventListener('webkitfullscreenchange', syncFsButtons);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && inFocusMode() && !document.querySelector('.modal-back')) setFocusMode(false); });

function fsButton() {
  const b = h('button', { class: 'btn sm fs-btn', type: 'button', onclick: toggleFullscreen });
  setTimeout(syncFsButtons);
  return b;
}
function voiceButton() {
  if (!voiceSupported()) return null;
  const b = h('button', { class: 'icon-btn voice-btn', type: 'button', onclick: () => { setVoice(!voiceOn()); if (voiceOn()) speak('مرحباً، أنا لبيب. سأقرأ لك الإرشادات.'); } });
  paintVoice(b, voiceOn());
  return b;
}
function paintVoice(b, on) { b.replaceChildren(icon(on ? 'sound' : 'mute', 20)); b.title = on ? 'إيقاف صوت لبيب' : 'تشغيل صوت لبيب'; b.setAttribute('aria-label', b.title); b.classList.toggle('on', on); }
onVoiceChange(on => document.querySelectorAll('.voice-btn').forEach(b => paintVoice(b, on)));

function layout(content, { active = '', bare = false } = {}) {
  const p = store.activeProfile();
  const top = h('header', { class: 'topbar' },
    h('a', { class: 'brand', href: '#/' }, h('span', { class: 'brand-mark' }), h('span', {}, h('b', {}, 'مختبري'), h('small', {}, 'MY SCIENCE LAB • ف2'))),
    bare ? null : h('nav', { class: 'nav', 'aria-label': 'التنقل الرئيسي' }, NAV.map(n => h('a', { href: n.href, class: n.href === active ? 'on' : '' }, icon(n.icon, 18), n.label))),
    h('div', { class: 'top-tools' }, voiceButton(), fsButton(),
      p ? h('button', { class: 'who', onclick: profileMenu, 'aria-label': 'الحساب' },
        h('span', { class: 'who-name' }, h('b', {}, p.name), ' ', h('span', { class: 'xp-chip' }, p.xp + ' XP')),
        h('span', { class: 'avatar', style: { background: AV_COLORS[p.avatar || 0] } }, p.name.trim()[0])) : (bare ? null : h('a', { class: 'btn sm', href: '#/login' }, 'الدخول'))));
  const foot = h('footer', { class: 'site-foot' },
    h('div', {}, `© ${new Date().getFullYear()} مختبري | MY SCIENCE LAB — جميع الحقوق محفوظة`),
    h('div', { class: 'site-foot-by' }, 'تصميم وإعداد: ', h('b', {}, IDENTITY.author)));
  const main = h('main', { class: 'page', id: 'main' }, content, foot);
  const bottom = bare ? null : h('nav', { class: 'bottom-nav', 'aria-label': 'التنقل' }, NAV.map(n => h('a', { href: n.href, class: n.href === active ? 'on' : '' }, icon(n.icon, 22), n.label)));
  return h('div', { class: 'shell' }, top, main, bottom);
}

async function profileMenu() {
  const p = store.activeProfile();
  const body = h('div', { class: 'stack' },
    h('p', {}, `مسجل الدخول باسم «${p.name}»${p.classCode ? ' — الصف ' + p.classCode : ''}.`),
    h('div', { class: 'two-col' },
      h('a', { class: 'btn', href: '#/achievements' }, icon('trophy', 18), 'إنجازاتي'),
      h('a', { class: 'btn', href: '#/teacher' }, icon('users', 18), 'لوحة المعلم'),
      h('a', { class: 'btn', href: '#/about' }, icon('info', 18), 'عن المنصة والتشغيل'),
      h('a', { class: 'btn', href: '#/share' }, icon('link', 18), 'شارك المنصة (QR)'),
      h('button', { class: 'btn', onclick: settingsDialog }, icon('settings', 18), 'الإعدادات')));
  const r = await modal('حسابي', body, [{ label: 'تبديل الطالب / خروج', value: 'out' }, { label: 'إغلاق', primary: true }]);
  if (r === 'out') { store.logout(); location.hash = '#/login'; }
}

export function settingsDialog() {
  const s = store.settings();
  const q = h('select', { onchange: () => { store.setSetting('quality', q.value); stopBg(); stopBg = startBackground(q.value); } },
    [['auto', 'تلقائي (حسب الجهاز)'], ['high', 'عالية — ظلال ناعمة ودقة كاملة'], ['medium', 'متوسطة'], ['low', 'خفيفة — للأجهزة الضعيفة (بدون ظلال)']].map(([v, t]) => h('option', { value: v, selected: s.quality === v }, t)));
  const snd = h('input', { type: 'checkbox', checked: s.sound, onchange: () => store.setSetting('sound', snd.checked) });
  const lbl = h('input', { type: 'checkbox', checked: s.labels, onchange: () => store.setSetting('labels', lbl.checked) });
  const vc = h('input', { type: 'checkbox', checked: !!s.voice, disabled: !voiceSupported(), onchange: () => setVoice(vc.checked) });
  modal('الإعدادات', h('div', { class: 'stack' },
    h('label', {}, h('b', {}, 'جودة العرض ثلاثي الأبعاد'), q, h('small', { class: 'muted' }, 'خفض الجودة يقلل الظلال ودقة البكسل فقط، وتبقى المجسمات كما هي. يطبق عند فتح المختبر التالي.')),
    h('label', { class: 'part-row' }, snd, 'المؤثرات الصوتية'),
    h('label', { class: 'part-row' }, vc, 'صوت لبيب (قراءة الإرشادات بصوت عربي من الجهاز)'),
    h('label', { class: 'part-row' }, lbl, 'إظهار تسميات الأجزاء افتراضياً')));
}

// ------------------------------------------------------------------ official identity
export const IDENTITY = {
  author: 'أستاذ أسامة عدنان محمد',
  school: 'مدرسة الحد الابتدائية الإعدادية للبنين',
  country: 'مملكة البحرين',
  ministry: 'وزارة التربية والتعليم',
  semester: 'الفصل الدراسي الثاني – الصف الأول الإعدادي',
};
// الشعاران الرسميان يظهران تلقائياً عند وضع ملفاتهما الأصلية في assets/logos (انظر assets/logos/README.txt).
const logo = (file, alt) => h('img', { class: 'gov-logo', src: 'assets/logos/' + file, alt, onerror: e => e.currentTarget.remove() });

function officialHeader() {
  return h('section', { class: 'official glass', 'aria-label': 'البيانات الرسمية' },
    h('div', { class: 'off-row' },
      logo('kingdom-of-bahrain.png', 'شعار مملكة البحرين'),
      h('div', { class: 'off-text' },
        h('span', { class: 'off-gov' }, IDENTITY.country, h('i', { 'aria-hidden': 'true' }, '•'), IDENTITY.ministry),
        h('b', { class: 'off-school' }, IDENTITY.school)),
      logo('ministry-of-education.png', 'شعار وزارة التربية والتعليم')));
}
function identityBar(extra = '') {
  return h('section', { class: 'identity glass ' + extra, 'aria-label': 'جهة الإعداد' },
    h('div', { class: 'id-author' }, h('small', {}, 'إعداد وإشراف'), h('b', {}, IDENTITY.author)),
    h('div', { class: 'id-org' },
      h('span', { class: 'id-school' }, icon('flask', 16), IDENTITY.school),
      h('span', { class: 'id-gov' }, IDENTITY.country, h('i', { 'aria-hidden': 'true' }, '•'), IDENTITY.ministry),
      h('span', { class: 'id-gov' }, IDENTITY.semester)));
}

// ------------------------------------------------------------------ login
function loginPage() {
  let avatar = 0;
  const name = h('input', { type: 'text', id: 'nm', maxlength: 40, placeholder: 'مثال: أحمد ع.', autocomplete: 'off', required: true });
  const cls = h('input', { type: 'text', id: 'cl', maxlength: 12, placeholder: 'مثال: 1/3', autocomplete: 'off' });
  const avs = h('div', { class: 'avatars', role: 'radiogroup', 'aria-label': 'اللون' }, AV_COLORS.map((c, i) => h('button', { type: 'button', class: i === 0 ? 'on' : '', style: { background: c }, 'aria-label': 'لون ' + (i + 1), onclick: e => { avatar = i; [...avs.children].forEach(b => b.classList.remove('on')); e.currentTarget.classList.add('on'); } })));
  const existing = store.listProfiles();
  const form = h('form', { onsubmit: e => {
    e.preventDefault();
    try { store.login(name.value, cls.value, avatar); chime('ok'); location.hash = '#/'; } catch (err) { toast(err.message, 'bad'); }
  } },
    h('label', { for: 'nm' }, 'اسمك الأول أو رقمك المدرسي (غير حساس)'), name,
    h('label', { for: 'cl' }, 'الصف / الشعبة (اختياري)'), cls,
    h('label', {}, 'اختر لونك'), avs,
    h('button', { class: 'btn primary lg block', type: 'submit' }, 'ادخل المختبر', icon('next', 20)));
  return layout(h('div', { class: 'login' }, officialHeader(), identityBar('compact'), h('div', { class: 'login-card glass' },
    h('div', { class: 'brand-mark' }), h('h1', {}, 'مرحباً بك في مختبري'), h('p', { class: 'muted' }, IDENTITY.semester), h('p', { class: 'muted' }, 'اكتشف • جرّب • لاحظ • استنتج'),
    existing.length ? h('div', {}, h('p', { class: 'small muted' }, 'طلاب سجلوا على هذا الجهاز:'),
      h('div', { class: 'profiles-list' }, existing.slice(0, 12).map(p => h('button', { class: 'chip', onclick: () => { store.login(p.name, p.classCode, p.avatar); location.hash = '#/'; } }, p.name + (p.classCode ? ' · ' + p.classCode : ''))))) : null,
    form,
    h('p', { class: 'privacy' }, icon('shield', 16), 'لا نطلب بريداً إلكترونياً أو رقم هاتف. يحفظ تقدمك على هذا الجهاز وهذا المتصفح فقط، ولا يظهر لطالب آخر إلا إذا فتح الحساب على الجهاز نفسه.'))), { bare: true });
}

// ------------------------------------------------------------------ home
async function homePage() {
  const p = store.activeProfile();
  const o = store.overall(p), lv = store.level(p.xp);
  const hero3d = h('div', { class: 'hero-3d' });
  const recent = store.recentActivity(p, 5);
  const nextLab = LABS.find(l => !store.labStatus(l.id, p).complete) || LABS[0];
  const line = guideLine(p, o, nextLab);
  const el = layout(h('div', {},
    officialHeader(),
    h('section', { class: 'hero' },
      h('div', { class: 'hero-text' },
        h('span', { class: 'kicker semester-chip' }, icon('book', 16), IDENTITY.semester),
        h('h1', {}, 'مختبري'), h('span', { class: 'en' }, 'MY SCIENCE LAB'),
        h('div', { class: 'motto' }, ['اكتشف', 'جرّب', 'لاحظ', 'استنتج'].map(t => h('span', {}, t))),
        h('p', { class: 'muted hero-lead' }, `أهلاً ${p.name}! خمسة فصول وعشرة مختبرات ثلاثية الأبعاد: من الشحنات والدوائر الكهربائية إلى عالم الحيوان وباطن الأرض والطاقة. جرّب بنفسك، ولاحظ، واستنتج.`),
        h('div', { class: 'hero-cta' },
          h('a', { class: 'btn primary lg', href: `#/lab/${nextLab.id}` }, icon('flask', 22), o.activitiesDone ? 'تابع: ' + nextLab.title : 'ادخل المختبر'),
          h('a', { class: 'btn lg', href: '#/labs' }, 'جميع المختبرات')),
        h('div', { class: 'author-card glass' }, h('small', {}, 'إعداد وإشراف'), h('b', {}, IDENTITY.author))),
      hero3d),
    h('h2', { class: 'section-h' }, icon('layers', 22), 'فصول الفصل الدراسي الثاني'),
    h('div', { class: 'chapters' }, CHAPTERS.map(c => chapterCard(c, p))),
    h('div', { class: 'home-grid' },
      h('section', { class: 'panel glass' },
        h('h3', {}, icon('chart', 20), 'تقدمي في الفصل الدراسي الثاني'),
        h('div', { class: 'stat-row' },
          stat(o.labsVisited + '/' + LABS.length, 'مختبرات زرتها'), stat(o.labsComplete + '/' + LABS.length, 'مختبرات أتقنتها'),
          stat(o.activitiesDone, 'أنشطة منجزة'), stat(Object.keys(p.badges).length, 'شارات')),
        h('div', { class: 'lvl' }, h('b', {}, `المستوى ${lv.idx}: ${lv.name}`), h('div', { class: 'bar' }, h('div', { style: { width: lv.progress * 100 + '%' } })), h('small', { class: 'xp-chip' }, p.xp + ' XP')),
        h('div', { class: 'lab-strip' }, LABS.map(l => miniLab(l, p)))),
      h('section', { class: 'panel glass' },
        h('h3', {}, icon('clock', 20), 'آخر ما أنجزته'),
        recent.length ? h('ul', { class: 'recent' }, recent.map(e => h('li', {}, icon(e.type === 'quiz' ? 'target' : e.type === 'home' ? 'home2' : 'check', 18),
          h('span', {}, describeEvent(e)), h('span', { class: 'when' }, timeAgo(e.at)))))
          : h('p', { class: 'muted' }, 'لم تنجز أي نشاط بعد. ابدأ بمختبر الشحنات الكهربائية!'),
        h('p', { class: 'muted small device-note' }, icon('info', 14), ' يُحفظ تقدمك على هذا الجهاز وهذا المتصفح فقط. لنقله إلى المعلم استخدم «تصدير نتائجي» في صفحة إنجازاتي.'))),
  ), { active: '#/' });

  const tip = h('div', { class: 'guide glass' }, botSVG('bot'), h('div', {}, h('b', {}, `${GUIDE.name} — ${GUIDE.role}`), h('p', { class: 'small', style: { margin: 0 } }, line),
    voiceSupported() ? h('button', { class: 'btn sm ghost listen', onclick: () => speak(line, { force: true }) }, icon('sound', 14), 'استمع') : null));
  hero3d.append(tip);
  speak(line);
  setTimeout(async () => {
    const { mountHeroScene } = await import('./core/hero.js');
    if (!hero3d.isConnected) return;
    const dispose = mountHeroScene(hero3d);
    cleanup = dispose;
  }, 30);
  return el;
}
function chapterCard(c, p) {
  const labs = LABS.filter(l => l.chapter === c.n);
  const prog = labs.reduce((s, l) => s + store.labStatus(l.id, p).pct, 0) / labs.length;
  return h('article', { class: 'chapter-card', style: { '--c': c.color, '--c2': c.color2 } },
    h('div', { class: 'ch-top' }, h('span', { class: 'ch-num' }, c.n), h('span', { class: 'ch-ic' }, icon(c.icon, 30))),
    h('span', { class: 'kind' }, 'الفصل ' + c.word),
    h('h3', {}, c.title),
    h('div', { class: 'ch-lessons' }, labs.map(l => h('a', { href: '#/lab/' + l.id, class: 'ch-lesson' },
      h('small', {}, 'الدرس ' + l.code), h('span', {}, l.title),
      store.labStatus(l.id, p).complete ? h('i', { class: 'ok' }, icon('check', 12)) : null))),
    h('div', { class: 'lab-foot' }, h('div', { class: 'bar' }, h('div', { style: { width: prog * 100 + '%' } })), h('small', {}, pct(prog))));
}
function stat(v, l) { return h('div', { class: 'stat' }, h('b', {}, v), h('span', {}, l)); }
function guideLine(p, o, next) {
  if (!o.activitiesDone) return `مرحباً ${p.name}! أنا لبيب، مرشدك في المختبر. نبدأ معاً بالشحنات الكهربائية: تذكّر أن العالِم يتوقع أولاً ثم يجرب.`;
  if (o.labsComplete === LABS.length) return 'مذهل! أتقنت المختبرات العشرة. جرّب «اختبر نفسك» لتحدي المراجعة الشاملة.';
  return `أحسنت! أنجزت ${arCount(o.activitiesDone, ['نشاطاً واحداً', 'نشاطين', 'أنشطة', 'نشاطاً'])}. المختبر التالي المقترح: «${next.title}».`;
}
function describeEvent(e) {
  const l = labById[e.labId]; const lt = l ? l.title : '';
  if (e.type === 'quiz') return `اختبار ${lt}: ${pct(e.score)}`;
  if (e.type === 'home') return `ملاحظة تجربة منزلية — ${lt}`;
  const a = l?.activities.find(x => x.id === e.actId);
  return `${a ? a.title : 'نشاط'} — ${pct(e.score)}`;
}
function miniLab(l, p) {
  const s = store.labStatus(l.id, p);
  const img = h('img', { alt: '', src: getThumb(l.id) || 'data:,' });
  whenThumb(l.id, url => (img.src = url));
  return h('a', { class: 'lab-mini', href: '#/lab/' + l.id, style: { '--c': l.color } }, img, h('span', {}, l.title, h('br'), h('small', { class: 'muted' }, pct(s.pct))));
}

// ------------------------------------------------------------------ labs gallery
function labsPage() {
  const p = store.activeProfile();
  const grid = h('div', { class: 'labs-grid' });
  let ch = 0;
  for (const l of LABS) {
    if (l.chapter !== ch) { ch = l.chapter; const c = CHAPTERS.find(x => x.n === ch); grid.append(h('div', { class: 'chapter-h', style: { '--c': c.color } }, icon(c.icon, 20), `الفصل ${c.word}: ${c.title}`)); }
    grid.append(labCard(l, p));
  }
  return layout(h('div', {}, h('div', { class: 'page-title' }, h('div', {}, h('h1', {}, 'مختبرات الفصل الدراسي الثاني'), h('p', {}, 'عشرة مختبرات وفق ترتيب مذكرة العلوم (الفصول 6–10). لكل درس مختبره الخاص ومجسماته وتجاربه.'))), grid), { active: '#/labs' });
}
function labCard(l, p) {
  const s = store.labStatus(l.id, p);
  const img = getThumb(l.id);
  const thumb = h('div', { class: 'lab-thumb' }, img ? h('img', { src: img, alt: 'مجسم ' + l.title }) : h('div', { class: 'ph' }), h('span', { class: 'lab-num' }, 'الدرس ' + l.code), s.complete ? h('span', { class: 'lab-done', title: 'مكتمل' }, icon('check', 18)) : null);
  if (!img) whenThumb(l.id, url => { thumb.querySelector('.ph')?.replaceWith(h('img', { src: url, alt: 'مجسم ' + l.title })); });
  return h('a', { class: 'lab-card', href: '#/lab/' + l.id, style: { '--c': l.color, '--c2': l.color2 } }, thumb,
    h('div', { class: 'lab-body' },
      h('span', { class: 'kind' }, l.lab),
      h('h3', {}, l.title),
      h('p', {}, l.tagline),
      h('small', { class: 'muted' }, `${l.activities.length} أنشطة وتجارب • اختبار من ${arCount(l.quiz.length, ['سؤال واحد', 'سؤالين', 'أسئلة', 'سؤالاً'])} • صفحات المذكرة ${l.pages}`),
      h('div', { class: 'lab-foot' }, h('div', { class: 'bar' }, h('div', { style: { width: s.pct * 100 + '%' } })), h('small', {}, `${s.done}/${s.total}`))));
}

// ------------------------------------------------------------------ achievements
function achievementsPage() {
  const p = store.activeProfile();
  const o = store.overall(p), lv = store.level(p.xp), sk = store.skillMastery(p);
  return layout(h('div', {},
    h('div', { class: 'page-title' }, h('div', {}, h('h1', {}, 'إنجازاتي'), h('p', {}, 'كل نقطة وشارة هنا ناتجة عن إنجاز حقيقي: إكمال تجربة أو تحسين نتيجتك. البيانات محفوظة على هذا الجهاز وهذا المتصفح.')),
      h('div', { style: { display: 'flex', gap: '.5rem', flexWrap: 'wrap' } },
        store.serverCentral() ? h('button', { class: 'btn sm', onclick: async () => toast((await store.syncNow()) ? 'تم رفع نتائجك إلى خادم المدرسة' : 'تعذر الرفع', 'info') }, icon('server', 16), 'مزامنة مع الخادم') : null,
        h('button', { class: 'btn sm', onclick: () => download(`${['mysl2', p.name, p.classCode].filter(Boolean).join('-')}.json`.replace(/[\\/:*?"<>|]/g, '-'), JSON.stringify(store.exportProfile(), null, 1)) }, icon('download', 16), 'تصدير نتائجي للمعلم'))),
    h('div', { class: 'home-grid' },
      h('section', { class: 'panel glass' }, h('h3', {}, icon('star', 20), 'المستوى والنقاط'),
        h('div', { class: 'stat-row' }, stat(p.xp, 'نقاط الخبرة XP'), stat(lv.idx, lv.name), stat(o.labsComplete + '/' + LABS.length, 'مختبرات مكتملة'), stat(pct(o.pct), 'من الفصل الثاني')),
        h('div', { class: 'lvl' }, h('div', { class: 'bar' }, h('div', { style: { width: lv.progress * 100 + '%' } })), h('small', {}, lv.next ? `${lv.next.xp - p.xp} XP للمستوى التالي` : 'أعلى مستوى!')),
        h('h3', { style: { marginTop: '1.2rem' } }, icon('flask', 20), 'تقدمي في المختبرات'),
        h('div', { class: 'lab-progress-list' }, LABS.map(l => {
          const s = store.labStatus(l.id, p);
          return h('a', { class: 'lp-row', href: '#/lab/' + l.id, style: { '--c': l.color, color: 'inherit', textDecoration: 'none' } }, h('b', {}, l.code + ' ' + l.title), h('div', { class: 'bar' }, h('div', { style: { width: s.pct * 100 + '%' } })), h('small', { class: 'muted' }, `${s.done}/${s.total} • اختبار: ${s.quizBest ? pct(s.quizBest) : '—'}`));
        }))),
      h('section', { class: 'panel glass' }, h('h3', {}, icon('target', 20), 'المهارات العلمية'),
        Object.keys(sk).length ? h('div', { class: 'skills' }, Object.entries(SKILLS).filter(([k]) => sk[k] != null).map(([k, n]) => h('div', { class: 'skill-row' }, h('span', {}, n), h('div', { class: 'bar' }, h('div', { style: { width: sk[k] * 100 + '%' } })), h('b', {}, pct(sk[k])))))
          : h('p', { class: 'muted' }, 'ستظهر مهاراتك هنا بعد أول نشاط.'),
        h('h3', { style: { marginTop: '1.2rem' } }, icon('list', 20), 'تحديات لم تكملها بعد'),
        h('ul', { class: 'recent' }, LABS.flatMap(l => l.activities.filter(a => !(p.labs[l.id]?.activities[a.id]?.best >= store.PASS)).slice(0, 1).map(a => h('li', {}, icon('flask', 16), h('a', { href: `#/lab/${l.id}/${a.id}` }, a.title), h('span', { class: 'when' }, l.title)))).slice(0, 6)))),
    h('h2', { style: { margin: '2rem 0 1rem' } }, 'الشارات'),
    h('div', { class: 'badges-grid' }, store.BADGES.map(b => { const got = !!p.badges[b.id]; return h('div', { class: 'badge-tile glass ' + (got ? '' : 'locked') }, badgeEl(b, got), h('b', {}, b.name), h('small', {}, b.desc), got ? h('small', { class: 'ok-t' }, timeAgo(p.badges[b.id])) : null); })),
  ), { active: '#/achievements' });
}

// ------------------------------------------------------------------ home lab / test
async function homeLabPage(labId) {
  const { renderHomeLab } = await import('./pages/homelab.js');
  return layout(renderHomeLab(labId), { active: '#/home-lab' });
}
async function testPage(labId) {
  const { renderTest } = await import('./pages/test.js');
  return layout(renderTest(labId), { active: '#/test' });
}

// ------------------------------------------------------------------ router
async function route() {
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  stopVoice();
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [page, a, b] = parts;
  const needAuth = !['login', 'about', 'teacher', 'share'].includes(page);
  if (needAuth && !store.activeProfile()) { if (page !== 'login') { location.hash = '#/login'; return; } }
  let view;
  try {
    if (!page) view = await homePage();
    else if (page === 'login') view = loginPage();
    else if (page === 'labs') view = labsPage();
    else if (page === 'lab' && labById[a]) {
      const { renderLab } = await import('./pages/lab.js');
      const r = await renderLab(a, b, layout);
      view = r.el; cleanup = r.cleanup;
    }
    else if (page === 'home-lab') view = await homeLabPage(a);
    else if (page === 'test') view = await testPage(a);
    else if (page === 'achievements') view = achievementsPage();
    else if (page === 'teacher') { const { renderTeacher } = await import('./pages/teacher.js'); view = layout(await renderTeacher(), { active: '' }); }
    else if (page === 'share') { const { renderShare } = await import('./pages/share.js'); view = layout(renderShare(IDENTITY), { active: '' }); }
    else if (page === 'about') { const { renderAbout } = await import('./pages/about.js'); view = layout(renderAbout(), { active: '' }); }
    else view = layout(h('div', { class: 'page-title' }, h('h1', {}, 'الصفحة غير موجودة'), h('a', { class: 'btn', href: '#/' }, 'العودة للرئيسية')));
  } catch (e) {
    console.error(e);
    view = layout(h('div', { class: 'panel glass' }, h('h2', {}, 'حدث خطأ أثناء فتح الصفحة'), h('p', { class: 'muted' }, String(e.message || e)), h('a', { class: 'btn', href: '#/' }, 'العودة للرئيسية')));
  }
  app.replaceChildren(view);
  syncFsButtons();
  if (!(page === 'lab' && b)) window.scrollTo(0, 0);
  document.title = (page === 'lab' && labById[a] ? labById[a].title + ' — ' : '') + 'مختبري | MY SCIENCE LAB — الفصل الثاني';
}

window.addEventListener('hashchange', route);
store.onChange(() => { const chip = $('.who .xp-chip'); const p = store.activeProfile(); if (chip && p) chip.textContent = p.xp + ' XP'; });
export { reward };

let stopBg = startBackground(store.settings().quality);
(async function start() {
  await store.detectServer();
  mountAssistant();
  route();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  import('./core/thumbnails.js').then(m => m.renderAllThumbs());
})();
