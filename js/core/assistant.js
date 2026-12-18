// =====================================================================
// مساعد المختبر «لبيب»
// - الوضع الافتراضي: مساعد إرشادي محلي يعتمد على محتوى المذكرة المخزن (ليس ذكاءً اصطناعياً)
// - إذا شُغّل خادم المدرسة (server.py) مع مفتاح API في متغيرات البيئة: يتصل بنموذج ذكاء اصطناعي عبر الخادم
//   (المفتاح لا يوجد أبداً في كود الواجهة)
// =====================================================================
import { LABS, labById } from '../content/curriculum.js';
import { h, icon } from './ui.js';
import { serverAvailable } from './store.js';
import { botSVG } from './mascot.js';

const norm = s => s.replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').toLowerCase();
const STOP = new Set(['ما', 'هو', 'هي', 'في', 'من', 'على', 'الى', 'الي', 'عن', 'ان', 'او', 'و', 'لماذا', 'كيف', 'هل', 'ماذا', 'اشرح', 'لي', 'عرف', 'الفرق', 'بين', 'مع', 'التي', 'الذي', 'ذلك', 'هذا', 'هذه', 'يعني', 'معني', 'معنى']);
const tokens = s => norm(s).split(/[^\p{L}\p{N}]+/u).filter(t => t.length > 1 && !STOP.has(t)).map(t => t.replace(/^(وال|بال|كال|فال|لل|ال)/, ''));
const BAD = ['غبي', 'حمار', 'كلب', 'تافه', 'اكرهك', 'لعنه', 'اسكت'];

function knowledge(labId) {
  const labs = labId ? [labById[labId], ...LABS.filter(l => l.id !== labId)] : LABS;
  const items = [];
  labs.forEach((l, li) => {
    const boost = labId && li === 0 ? 1.5 : 1;
    l.glossary.forEach(g => items.push({ kind: 'term', lab: l, term: g.term, text: g.def, tk: tokens(g.term), body: tokens(g.def), boost }));
    l.facts.forEach(f => items.push({ kind: 'fact', lab: l, text: f, tk: [], body: tokens(f), boost }));
    l.misconceptions.forEach(m => items.push({ kind: 'mis', lab: l, text: m, tk: [], body: tokens(m), boost }));
  });
  return items;
}
function search(q, labId) {
  const qt = tokens(q);
  if (!qt.length) return [];
  return knowledge(labId).map(it => {
    let s = 0;
    for (const t of qt) {
      if (it.tk.some(x => x === t || (t.length > 3 && (x.includes(t) || t.includes(x))))) s += 4;
      if (it.body.some(x => x === t || (t.length > 3 && x.startsWith(t)))) s += 1;
    }
    // مكافأة إذا وردت كل كلمات المصطلح في السؤال (فـ«الطاقة الحركية» تتقدم على «الطاقة الكهربائية»)
    if (it.tk.length && it.tk.every(x => qt.some(t => x === t || (t.length > 3 && (x.includes(t) || t.includes(x)))))) s += 3 * it.tk.length;
    return { ...it, raw: s, score: s * it.boost };
  }).filter(x => x.raw >= 2) // كلمة عابرة واحدة في نص التعريف لا تكفي للإجابة
    .sort((a, b) => b.score - a.score);
}
const currentLab = () => { const m = location.hash.match(/#\/lab\/([^/]+)/); return m && labById[m[1]] ? m[1] : null; };

let ai = null;
async function aiAvailable() {
  if (ai != null) return ai;
  if (!serverAvailable()) return (ai = false);
  try { const r = await fetch('api/health', { cache: 'no-store' }); ai = !!(await r.json()).ai; } catch { ai = false; }
  return ai;
}

export function mountAssistant() {
  let open = false, panel = null, state = { topic: null, level: 0 }, history = [];
  const fab = h('button', { class: 'asst-fab', 'aria-label': 'افتح مساعد المختبر', title: 'مساعد المختبر' }, botSVG('fab-bot'));
  fab.addEventListener('click', toggle);
  document.body.append(fab);

  async function toggle() {
    open = !open;
    if (!open) { panel?.remove(); panel = null; return; }
    const online = await aiAvailable();
    const log = h('div', { class: 'asst-log', 'aria-live': 'polite' });
    const input = h('input', { type: 'text', placeholder: 'اكتب سؤالك العلمي…', maxlength: 300, 'aria-label': 'سؤالك' });
    const sugg = h('div', { class: 'asst-sugg' });
    panel = h('div', { class: 'asst glass', role: 'dialog', 'aria-label': 'مساعد المختبر' },
      h('div', { class: 'asst-head' }, botSVG('bot'), h('div', {}, h('b', {}, 'لبيب — مساعد المختبر'),
        h('small', {}, online ? 'متصل بنموذج ذكاء اصطناعي عبر خادم المدرسة، ويلتزم بمحتوى المذكرة' : 'مساعد إرشادي محلي يعمل دون إنترنت — يعتمد على محتوى الدروس المخزن وليس نموذج ذكاء اصطناعي')),
        h('button', { class: 'icon-btn sm', 'aria-label': 'إغلاق', onclick: toggle }, icon('close', 16))),
      log, sugg,
      h('form', { class: 'asst-form', onsubmit: e => { e.preventDefault(); const t = input.value.trim(); if (t) { input.value = ''; ask(t); } } }, input, h('button', { class: 'btn primary sm', type: 'submit' }, 'إرسال')));
    document.body.append(panel);
    const lab = currentLab() ? labById[currentLab()] : null;
    say(`مرحباً! أنا لبيب. لن أعطيك الإجابة مباشرة، بل سأساعدك على التفكير خطوة بخطوة.${lab ? `\nنحن الآن في «${lab.title}».` : ''}\nاسألني عن أي مفهوم في الدرس.`);
    setSugg(lab ? lab.glossary.slice(0, 3).map(g => 'ما المقصود بـ«' + g.term + '»؟') : ['ما هي الموصلات؟', 'ما المقصود بالتجوية؟', 'ما الفرق بين الطاقة الحركية وطاقة الوضع؟']);
    setTimeout(() => input.focus(), 50);

    function say(t, who = 'bot') { log.append(h('div', { class: 'msg ' + who }, t)); log.scrollTop = log.scrollHeight; if (who === 'bot') history.push({ role: 'assistant', content: t }); else history.push({ role: 'user', content: t }); history = history.slice(-12); }
    function setSugg(arr) { sugg.replaceChildren(...arr.map(s => h('button', { class: 'chip', onclick: () => ask(s) }, s))); }

    async function ask(q) {
      say(q, 'me'); setSugg([]);
      const nq = norm(q);
      if (BAD.some(b => nq.includes(b))) { say('لنحافظ على لغة محترمة في المختبر اسألني سؤالاً علمياً وسأساعدك.'); return; }
      if (/\d{7,}|@|عنوان(ي| بيتي)|رقم (هاتفي|جوالي)/.test(q)) { say('لا تشارك معلومات شخصية مثل رقم الهاتف أو العنوان أو البريد. أنا هنا للأسئلة العلمية فقط.'); return; }
      if (online) {
        try {
          const r = await fetch('api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ labId: currentLab(), messages: history.slice(-10) }) });
          if (r.ok) { const j = await r.json(); if (j.reply) { say(j.reply); return; } }
        } catch { /* fall back */ }
        say('(تعذر الاتصال بخدمة الذكاء الاصطناعي الآن — سأجيب بالمساعد المحلي.)');
      }
      local(q, nq);
    }

    function local(q, nq) {
      // follow-up on current topic
      if (state.topic && /تلميح|ساعدني|لا اعرف|ما عرفت|مش عارف/.test(nq)) { state.level = Math.max(state.level, 1); return explainTopic(); }
      if (state.topic && /اشرح|الاجابه|الجواب|قل لي|اخبرني/.test(nq) && tokens(q).length <= 2) { state.level = 2; return explainTopic(); }
      const cmp = q.match(/الفرق بين\s+(.+?)\s+و\s*(.+?)[؟?]?$/);
      if (cmp) {
        const a = search(cmp[1], currentLab()).find(x => x.kind === 'term'), b = search(cmp[2], currentLab()).find(x => x.kind === 'term');
        if (a && b) {
          state = { topic: { cmp: [a, b] }, level: 0 };
          say(`سؤال مقارنة ممتاز! قبل أن أخبرك: فكّر في «${a.term}» و«${b.term}» من حيث المكان أو الوظيفة أو التركيب.\nما الشيء الذي تعرفه عن كل منهما؟ اكتب فكرتك، أو اضغط «أعطني تلميحاً».`);
          return setSugg(['أعطني تلميحاً', 'اشرح لي']);
        }
      }
      const res = search(q, currentLab());
      if (!res.length) {
        say('لم أجد هذا في دروس المذكرة. جرّب أن تسأل عن مصطلح من الدرس، مثل: «ما هو التيار الكهربائي؟» أو «لماذا تعتبر الطيور خفيفة الوزن؟».\nملاحظة: أنا مساعد محلي محدود ولا أعرف معلومات خارج المنهج.');
        state = { topic: null, level: 0 };
        return;
      }
      const best = res[0];
      if (/لماذا|علل|فسر|سبب/.test(nq)) {
        const related = res.slice(0, 3);
        state = { topic: { why: related }, level: 0 };
        say(`لنفكر معاً ابدأ بما تعرفه: ما وظيفة الأجزاء أو العمليات المذكورة في سؤالك؟\nتلميح أول: ابحث في درس «${best.lab.title}» عن ${best.kind === 'term' ? '«' + best.term + '»' : 'العلاقة بين السبب والنتيجة'}.`);
        return setSugg(['أعطني تلميحاً', 'اشرح لي']);
      }
      state = { topic: best, level: 0 };
      if (best.kind === 'term') {
        const firstWords = best.text.split(' ').slice(0, 3).join(' ');
        say(`«${best.term}» من درس «${best.lab.title}».\nقبل أن أشرح: ماذا تتذكر عن هذا المصطلح؟ فكّر: أين نجده؟ وما دوره أو أثره؟\n(تلميح: يبدأ تعريفه بـ «${firstWords}…»)`);
      } else {
        say(`هذا مرتبط بدرس «${best.lab.title}». حاول أن تصيغ ما تعرفه أولاً، ثم اطلب تلميحاً إن احتجت.`);
      }
      setSugg(['أعطني تلميحاً', 'اشرح لي']);
    }

    function explainTopic() {
      const t = state.topic;
      if (t.cmp) {
        const [a, b] = t.cmp;
        if (state.level === 1) { say(`تلميح: «${a.term}» — ${a.text.split('،')[0]}.\nالآن فكّر: كيف يختلف «${b.term}» عنه؟`); state.level = 2; return setSugg(['اشرح لي']); }
        say(`المقارنة من المذكرة:\n• ${a.term}: ${a.text}\n• ${b.term}: ${b.text}\nجرّب الآن نشاط المقارنة في المختبر لتتأكد من فهمك.`); state = { topic: null, level: 0 }; return;
      }
      if (t.why) {
        if (state.level === 1) { say('تلميح: ' + t.why[0].text.split('،')[0] + '.\nكيف يجيب هذا عن سؤالك؟'); state.level = 2; return setSugg(['اشرح لي']); }
        say('من المذكرة:\n' + t.why.slice(0, 2).map(x => '• ' + x.text).join('\n') + '\nحاول أن تكتب التفسير بكلماتك.'); state = { topic: null, level: 0 }; return;
      }
      if (state.level === 1) {
        const words = t.text.split(' '); say(`تلميح: ${words.slice(0, Math.ceil(words.length / 2)).join(' ')}…\nهل تستطيع إكمال الجملة؟`); state.level = 2; return setSugg(['اشرح لي']);
      }
      say(`${t.term ? '«' + t.term + '»: ' : ''}${t.text}\nللتأكد من فهمك: جرّب الأنشطة في مختبر «${t.lab.title}».`); state = { topic: null, level: 0 };
    }
  }
}
