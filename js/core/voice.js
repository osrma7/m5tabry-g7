// =====================================================================
// صوت «لبيب» — تحويل النص إلى كلام (TTS) من المتصفح نفسه، دون إنترنت ودون ملفات صوتية.
// - اختياري: مطفأ افتراضياً، ويُشغَّل من زر الصوت أعلى الصفحة أو من الإعدادات.
// - يستخدم أول صوت عربي متوفر في الجهاز؛ إن لم يوجد صوت عربي يخبر الطالب بذلك بدل القراءة بلكنة خاطئة.
// =====================================================================
import { settings, setSetting } from './store.js';
import { toast } from './ui.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voice = null, voicesReady = false;
const listeners = new Set();

function pickVoice() {
  if (!synth) return null;
  const vs = synth.getVoices();
  if (!vs.length) return null;
  voicesReady = true;
  return vs.find(v => /^ar[-_](BH|SA|AE|KW|QA|OM)/i.test(v.lang)) || vs.find(v => /^ar/i.test(v.lang)) || null;
}
if (synth) {
  voice = pickVoice();
  synth.addEventListener?.('voiceschanged', () => { voice = pickVoice(); });
}

export const voiceSupported = () => !!synth;
export const hasArabicVoice = () => { if (!voice) voice = pickVoice(); return !!voice; };
export const voiceOn = () => !!settings().voice;
export function onVoiceChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function setVoice(on) {
  if (on && !synth) { toast('المتصفح لا يدعم قراءة النصوص صوتياً.', 'bad'); on = false; }
  if (on && !hasArabicVoice() && voicesReady) toast('لا يوجد صوت عربي مثبت على هذا الجهاز؛ قد لا تعمل القراءة الصوتية بالعربية. يمكنك تثبيت اللغة العربية من إعدادات الجهاز.', 'info', 6000);
  setSetting('voice', !!on);
  if (!on) stop();
  listeners.forEach(f => f(!!on));
}

/** يقرأ النص إذا كان الصوت مفعّلاً (أو force). يزيل الرموز التي لا تُنطق. */
export function speak(text, { force = false } = {}) {
  if (!synth || (!force && !voiceOn())) return false;
  const clean = String(text || '').replace(/[«»"“”•✓✔✗×÷→←↑↓⚡]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return false;
  stop();
  const u = new SpeechSynthesisUtterance(clean.slice(0, 600));
  u.lang = voice?.lang || 'ar-SA';
  if (voice) u.voice = voice;
  u.rate = 0.95; u.pitch = 1.05;
  try { synth.speak(u); } catch { return false; }
  return true;
}
export function stop() { try { synth?.cancel(); } catch { /* ignore */ } }
