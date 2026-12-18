// =====================================================================
// نظام الطلاب والتقدم — يحفظ محلياً على الجهاز (localStorage)
// - عدة طلاب على الجهاز نفسه (أجهزة iPad مشتركة)
// - XP والشارات تُمنح فقط عند إنجاز حقيقي (أفضل نتيجة جديدة، لا يمكن تكرار الكسب)
// - تصدير/استيراد ملفات النتائج، ومزامنة اختيارية مع خادم المدرسة (server.py)
// =====================================================================
import { LABS, labById } from '../content/curriculum.js';

// مفتاح تخزين مستقل عن منصة الفصل الأول (mysl.v1) حتى لا تختلط البيانات إذا فُتحت المنصتان على المتصفح نفسه
const KEY = 'mysl.s2.v1';
export const SEMESTER = 2;
const listeners = new Set();

export const BADGES = [
  { id: 'little-explorer', name: 'المستكشف الصغير', desc: 'زرت 3 مختبرات مختلفة.', icon: 'compass' },
  { id: 'charge-master', name: 'سيد الشحنات', desc: 'أتقنت مختبر الشحنات والقوى الكهربائية.', icon: 'bolt', lab: 'charges' },
  { id: 'circuit-engineer', name: 'مهندس الدوائر', desc: 'أتقنت مختبر الكهرباء التيارية.', icon: 'circuit', lab: 'circuits' },
  { id: 'reef-explorer', name: 'مستكشف الشعاب', desc: 'أتقنت مختبر الإسفنجيات واللاسعات والديدان.', icon: 'jelly', lab: 'invert1' },
  { id: 'arthropod-expert', name: 'خبير المفصليات', desc: 'أتقنت مختبر الرخويات والحلقيات والمفصليات وشوكيات الجلد.', icon: 'bug', lab: 'invert2' },
  { id: 'chordate-scholar', name: 'عالم الحبليات', desc: 'أتقنت مختبر الأسماك والبرمائيات والزواحف.', icon: 'fish', lab: 'vert1' },
  { id: 'zoologist', name: 'عالم الحيوان', desc: 'أتقنت مختبر الطيور والثدييات.', icon: 'bird', lab: 'vert2' },
  { id: 'plate-tracker', name: 'متتبع الصفائح', desc: 'أتقنت مختبر صفائح الأرض المتحركة.', icon: 'globe', lab: 'plates' },
  { id: 'geo-detective', name: 'المحقق الجيولوجي', desc: 'أتقنت مختبر التجوية والتعرية.', icon: 'rock', lab: 'weathering' },
  { id: 'energy-tamer', name: 'مروّض الطاقة', desc: 'أتقنت مختبر الطاقة وتحولاتها.', icon: 'flame', lab: 'energy' },
  { id: 'green-city', name: 'مخطط المدينة الخضراء', desc: 'أتقنت مختبر مصادر الطاقة.', icon: 'sun', lab: 'sources' },
  { id: 'lab-expert', name: 'خبير المختبر', desc: 'أكملت 5 مختبرات بالكامل.', icon: 'star' },
  { id: 'researcher', name: 'الباحث العلمي', desc: 'أكملت المختبرات العشرة جميعها.', icon: 'trophy' },
  { id: 'precision', name: 'الدقة العلمية', desc: 'حصلت على الدرجة الكاملة في اختبار مختبر.', icon: 'target' },
  { id: 'home-scientist', name: 'عالم المنزل', desc: 'سجلت ملاحظات 3 تجارب منزلية.', icon: 'home' },
];

export const LEVELS = [
  { xp: 0, name: 'مبتدئ المختبر' },
  { xp: 150, name: 'مساعد مختبر' },
  { xp: 400, name: 'باحث ناشئ' },
  { xp: 800, name: 'عالم صغير' },
  { xp: 1300, name: 'عالم متمكن' },
  { xp: 2000, name: 'خبير المختبر' },
];

export const PASS = 0.6; // نسبة الإتقان المطلوبة للنشاط والاختبار

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
let state = load() || { profiles: {}, active: null, settings: { quality: 'auto', sound: true, labels: true, voice: false }, teacher: null, imported: {} };
state.settings ||= { quality: 'auto', sound: true, labels: true, voice: false };
if (state.settings.voice == null) state.settings.voice = false;
state.imported ||= {};

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
}
export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// ------------------------------------------------------------ profiles
const slug = s => s.trim().replace(/\s+/g, ' ');
export function profileId(name, classCode) { return (slug(classCode || 'عام') + '|' + slug(name)).toLowerCase(); }

export function listProfiles() { return Object.values(state.profiles).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0)); }
export function getProfile(id = state.active) { return id ? state.profiles[id] || null : null; }
export function activeProfile() { return getProfile(); }

export function login(name, classCode, avatar = 0) {
  name = slug(name); classCode = slug(classCode || '');
  if (!name) throw new Error('الاسم مطلوب');
  const id = profileId(name, classCode);
  if (!state.profiles[id]) {
    state.profiles[id] = { id, name, classCode, avatar, createdAt: Date.now(), xp: 0, labs: {}, badges: {}, log: [], home: {} };
  }
  state.profiles[id].lastSeen = Date.now();
  state.active = id;
  save();
  return state.profiles[id];
}
export function logout() { state.active = null; save(); }
export function deleteProfile(id) { delete state.profiles[id]; if (state.active === id) state.active = null; save(); }

// ------------------------------------------------------------ settings
export const settings = () => state.settings;
export function setSetting(k, v) { state.settings[k] = v; save(); }

// ------------------------------------------------------------ progress
function labRec(p, labId) {
  p.labs[labId] ||= { visited: null, activities: {}, quiz: { best: 0, attempts: [] } };
  return p.labs[labId];
}

export function visitLab(labId) {
  const p = activeProfile(); if (!p) return;
  const r = labRec(p, labId);
  if (!r.visited) { r.visited = Date.now(); log(p, { type: 'visit', labId }); }
  r.lastVisit = Date.now();
  evaluateBadges(p);
  save();
}

/** Record an activity result. score in [0,1]. Returns {xpGained, newBadges, improved} */
export function recordActivity(labId, actId, score, detail = {}) {
  const p = activeProfile(); if (!p) return { xpGained: 0, newBadges: [] };
  score = Math.max(0, Math.min(1, score));
  const r = labRec(p, labId);
  const a = r.activities[actId] ||= { best: 0, attempts: 0, completedAt: null, history: [] };
  a.attempts++;
  a.history.push({ at: Date.now(), score: +score.toFixed(3), ...detail });
  if (a.history.length > 20) a.history.shift();
  const prevBest = a.best;
  let xpGained = 0;
  if (score > prevBest) {
    xpGained = Math.round((score - prevBest) * 60); // max 60 XP per activity, only for improvement
    a.best = score;
  }
  if (score >= PASS && !a.completedAt) { a.completedAt = Date.now(); xpGained += 20; }
  p.xp += xpGained;
  log(p, { type: 'activity', labId, actId, score });
  const newBadges = evaluateBadges(p);
  save(); queueSync();
  return { xpGained, newBadges, improved: score > prevBest };
}

/** Quiz attempt: answers = [{id, correct}] */
export function recordQuiz(labId, answers) {
  const p = activeProfile(); if (!p) return { xpGained: 0, newBadges: [] };
  const r = labRec(p, labId);
  const correct = answers.filter(x => x.correct).length;
  const score = answers.length ? correct / answers.length : 0;
  r.quiz.attempts.push({ at: Date.now(), score: +score.toFixed(3), correct, total: answers.length, wrong: answers.filter(x => !x.correct).map(x => x.id) });
  if (r.quiz.attempts.length > 15) r.quiz.attempts.shift();
  let xpGained = 0;
  if (score > r.quiz.best) { xpGained = Math.round((score - r.quiz.best) * 100); r.quiz.best = score; }
  p.xp += xpGained;
  log(p, { type: 'quiz', labId, score });
  const extra = [];
  if (score === 1 && !p.badges.precision) { p.badges.precision = Date.now(); extra.push('precision'); }
  const newBadges = [...extra, ...evaluateBadges(p)];
  save(); queueSync();
  return { xpGained, newBadges, score };
}

export function recordHome(labId, text) {
  const p = activeProfile(); if (!p) return { newBadges: [] };
  const first = !p.home[labId];
  p.home[labId] = { text: text.slice(0, 1500), at: Date.now() };
  let xpGained = 0;
  if (first && text.trim().length >= 15) { xpGained = 30; p.xp += 30; }
  log(p, { type: 'home', labId });
  const newBadges = evaluateBadges(p);
  save(); queueSync();
  return { xpGained, newBadges };
}

function log(p, e) { p.lastSeen = Date.now(); p.log.push({ at: Date.now(), ...e }); if (p.log.length > 300) p.log.splice(0, p.log.length - 300); }

// ------------------------------------------------------------ derived
export function labStatus(labId, p = activeProfile()) {
  const lab = labById[labId];
  const r = p?.labs?.[labId];
  const total = lab.activities.length + 1; // + quiz
  if (!r) return { visited: false, done: 0, total, pct: 0, complete: false, quizBest: 0 };
  let done = lab.activities.filter(a => r.activities[a.id]?.best >= PASS).length;
  const quizOk = r.quiz.best >= PASS;
  if (quizOk) done++;
  return { visited: !!r.visited, done, total, pct: done / total, complete: done === total, quizBest: r.quiz.best };
}

export function overall(p = activeProfile()) {
  if (!p) return { labsVisited: 0, labsComplete: 0, activitiesDone: 0, activitiesTotal: 0, pct: 0 };
  let labsVisited = 0, labsComplete = 0, done = 0, total = 0;
  for (const l of LABS) {
    const s = labStatus(l.id, p);
    if (s.visited) labsVisited++;
    if (s.complete) labsComplete++;
    done += s.done; total += s.total;
  }
  return { labsVisited, labsComplete, activitiesDone: done, activitiesTotal: total, pct: total ? done / total : 0 };
}

export function level(xp) {
  let cur = LEVELS[0], next = null;
  for (let i = 0; i < LEVELS.length; i++) { if (xp >= LEVELS[i].xp) { cur = LEVELS[i]; next = LEVELS[i + 1] || null; } }
  const idx = LEVELS.indexOf(cur);
  return { idx: idx + 1, name: cur.name, xp, next, progress: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1 };
}

function evaluateBadges(p) {
  const earned = [];
  const give = id => { if (!p.badges[id]) { p.badges[id] = Date.now(); earned.push(id); } };
  const o = overall(p);
  if (o.labsVisited >= 3) give('little-explorer');
  for (const b of BADGES) if (b.lab && labStatus(b.lab, p).complete) give(b.id);
  if (o.labsComplete >= 5) give('lab-expert');
  if (o.labsComplete >= 10) give('researcher');
  if (Object.values(p.home || {}).filter(h => h.text?.trim().length >= 15).length >= 3) give('home-scientist');
  return earned;
}

export function recentActivity(p = activeProfile(), n = 5) {
  if (!p) return [];
  return [...p.log].reverse().filter(e => e.type !== 'visit').slice(0, n);
}

/** Skills mastery: average best score per skill across activities + quiz questions */
export function skillMastery(p = activeProfile()) {
  const acc = {};
  const add = (k, v) => { (acc[k] ||= []).push(v); };
  if (!p) return {};
  for (const l of LABS) {
    const r = p.labs[l.id]; if (!r) continue;
    for (const a of l.activities) { const rec = r.activities[a.id]; if (rec) add(a.skill, rec.best); }
    const last = r.quiz.attempts.at(-1);
    if (last) for (const q of l.quiz) add(q.skill, last.wrong.includes(q.id) ? 0 : 1);
  }
  return Object.fromEntries(Object.entries(acc).map(([k, v]) => [k, v.reduce((s, x) => s + x, 0) / v.length]));
}

// ------------------------------------------------------------ teacher
async function sha(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mysl:' + text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
export const teacherConfigured = () => !!state.teacher?.pinHash;
export async function setTeacherPin(pin) { state.teacher = { pinHash: await sha(pin) }; save(); }
export async function checkTeacherPin(pin) {
  if (!crypto?.subtle) return false; // requires secure context (localhost / https)
  return state.teacher?.pinHash === await sha(pin);
}

export function resetProfileProgress(id) {
  const p = state.profiles[id]; if (!p) return;
  Object.assign(p, { xp: 0, labs: {}, badges: {}, log: [], home: {} });
  save();
}
export function resetAll() { state.profiles = {}; state.active = null; state.imported = {}; save(); }

// ------------------------------------------------------------ export / import
export function exportProfile(id = state.active) {
  const p = state.profiles[id]; if (!p) return null;
  return { format: 'mysl-results', version: 1, semester: SEMESTER, exportedAt: new Date().toISOString(), profiles: [p] };
}
export function exportAllLocal() { return { format: 'mysl-results', version: 1, semester: SEMESTER, exportedAt: new Date().toISOString(), profiles: Object.values(state.profiles) }; }

export function importResults(json) {
  let data;
  try { data = typeof json === 'string' ? JSON.parse(json) : json; } catch { throw new Error('الملف ليس ملف نتائج من منصة مختبري'); }
  if (data?.format !== 'mysl-results' || !Array.isArray(data.profiles)) throw new Error('الملف ليس ملف نتائج من منصة مختبري');
  if (data.semester !== SEMESTER) throw new Error('هذا ملف نتائج منصة الفصل الدراسي الأول؛ استورده في لوحة معلم منصة الفصل الأول');
  let n = 0;
  for (const p of data.profiles) {
    if (!p?.id || !p?.name || typeof p.labs !== 'object') continue;
    const prev = state.imported[p.id];
    if (!prev || (p.lastSeen || 0) >= (prev.lastSeen || 0)) { state.imported[p.id] = p; n++; }
  }
  save();
  return n;
}
export function importedProfiles() { return Object.values(state.imported); }
export function removeImported(id) { delete state.imported[id]; save(); }
export function clearImported() { state.imported = {}; save(); }

// ------------------------------------------------------------ central sync (optional server mode)
let server = { checked: false, available: false, teacher: false };
export async function detectServer() {
  if (server.checked) return server.available;
  server.checked = true;
  try {
    const r = await fetch('api/health', { cache: 'no-store' });
    const j = r.ok ? await r.json() : {};
    server.available = j.app === 'mysl';
    server.teacher = server.available && !!j.teacher; // central results only when the server has a TEACHER_PIN
  } catch { server.available = false; server.teacher = false; }
  return server.available;
}
export const serverAvailable = () => server.available;
export const serverCentral = () => server.teacher;

let syncTimer = null;
export const syncState = { last: null, error: null };
function queueSync() {
  if (!server.teacher) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncNow, 1200);
}
export async function syncNow() {
  const p = activeProfile();
  if (!p || !server.teacher) return false;
  try {
    const r = await fetch('api/sync', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ profile: p }) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    syncState.last = Date.now(); syncState.error = null;
    return true;
  } catch (e) { syncState.error = e.message; return false; }
}
export async function fetchServerResults(pin) {
  const r = await fetch('api/results', { headers: { 'X-Teacher-Pin': pin }, cache: 'no-store' });
  if (r.status === 403) throw new Error('رمز المعلم في الخادم غير صحيح');
  if (!r.ok) throw new Error('تعذر الاتصال بالخادم');
  return (await r.json()).profiles || [];
}
export async function serverReset(pin, id) {
  const r = await fetch('api/reset', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Teacher-Pin': pin }, body: JSON.stringify({ id }) });
  if (!r.ok) throw new Error('تعذر إعادة الضبط على الخادم');
}

export { LABS, labById };
