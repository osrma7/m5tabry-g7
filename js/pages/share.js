// شارك المنصة: رمز QR لرابط المنصة يعرضه المعلم على شاشة الصف
import { h, icon, toast } from '../core/ui.js';
import { drawQR } from '../core/qr.js';

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/;

export function renderShare(identity) {
  const here = location.origin + location.pathname;
  const isLocal = LOCAL.test(location.hostname);
  const canvas = h('canvas', { class: 'qr-canvas', role: 'img', 'aria-label': 'رمز QR لرابط المنصة' });
  const linkText = h('div', { class: 'qr-link', dir: 'ltr' });
  const input = h('input', { type: 'url', dir: 'ltr', value: isLocal ? '' : here, placeholder: 'https://…', 'aria-label': 'رابط المنصة' });
  const warn = h('p', { class: 'qr-warn' }, icon('info', 18),
    'هذا الجهاز يفتح المنصة بعنوان محلي (localhost) لا يعمل على أجهزة الطلاب. الصق رابط المنصة بعد رفعها (مثل رابط Netlify)، أو عنوان جهازك على شبكة المدرسة مثل http://192.168.1.25:8000');

  const render = () => {
    const url = input.value.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) { canvas.hidden = true; linkText.textContent = ''; return false; }
    try { drawQR(canvas, url, 10); } catch (e) { toast(e.message, 'bad'); return false; }
    canvas.hidden = false; linkText.textContent = url;
    return true;
  };
  input.addEventListener('input', render);

  const card = h('div', { class: 'qr-card glass' },
    h('div', { class: 'qr-head' },
      h('b', {}, 'مختبري | MY SCIENCE LAB'),
      h('span', {}, 'اكتشف • جرّب • لاحظ • استنتج')),
    canvas, linkText,
    h('p', { class: 'qr-steps' }, 'افتح الكاميرا ووجّهها نحو الرمز، ثم اضغط على الرابط. في الآيباد: زر المشاركة ← «إضافة إلى الشاشة الرئيسية».'),
    h('div', { class: 'qr-credit' }, h('b', {}, 'إعداد وإشراف: ' + identity.author), h('span', {}, identity.school), h('span', {}, identity.country + ' • ' + identity.ministry)));

  const actions = h('div', { class: 'qr-actions' },
    h('button', { class: 'btn primary', onclick: () => { if (!render()) return toast('اكتب رابطاً صحيحاً يبدأ بـ http أو https', 'bad'); (card.requestFullscreen ? card.requestFullscreen() : Promise.reject()).catch(() => card.classList.toggle('qr-big')); } }, icon('expand', 18), 'عرض على شاشة الصف'),
    h('button', { class: 'btn', onclick: async () => { if (!render()) return toast('لا يوجد رابط لنسخه', 'bad'); try { await navigator.clipboard.writeText(input.value.trim()); toast('تم نسخ الرابط', 'ok'); } catch { toast('تعذر النسخ تلقائياً — انسخ الرابط يدوياً', 'bad'); } } }, icon('link', 18), 'نسخ الرابط'),
    h('button', { class: 'btn', onclick: () => { if (!render()) return toast('لا يوجد رابط', 'bad'); const a = h('a', { href: canvas.toDataURL('image/png'), download: 'mysl-qr.png' }); a.click(); } }, icon('download', 18), 'حفظ صورة الرمز'));

  const el = h('div', { class: 'share-page' },
    h('div', { class: 'page-title' }, h('div', {}, h('h1', {}, 'شارك المنصة مع طلابك'), h('p', {}, 'اعرض هذا الرمز على شاشة الصف، فيمسحه الطلاب بكاميرا الآيباد أو الجوال ويفتحون المنصة مباشرة.'))),
    h('div', { class: 'share-grid' },
      card,
      h('div', { class: 'panel glass' },
        h('h3', {}, 'رابط المنصة'),
        isLocal ? warn : h('p', { class: 'muted small' }, 'الرابط الحالي للمنصة جاهز. يمكنك تغييره إن أردت.'),
        input, actions,
        h('h3', { style: { marginTop: '1.2rem' } }, 'تذكير'),
        h('ul', { class: 'small' },
          h('li', {}, 'كل طالب يدخل باسمه الأول أو رقمه، وتقدمه يُحفظ على جهازه.'),
          h('li', {}, 'إذا لم يكن هناك خادم مدرسة: يصدّر الطالب ملف نتائجه من «إنجازاتي» ويرسله لك، وتستورده في «لوحة المعلم».')))));
  render();
  return el;
}
