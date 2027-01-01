import { LEVELS, MAX, CORE, finalStage, generateSession } from "./engine.js";
export const STORAGE_KEY = "pink-purple-math:v1";
export const COLORS = [
  ["Petal pink", "#ec77b5"], ["Grape purple", "#9255cf"], ["Ocean blue", "#3984db"],
  ["Sunset orange", "#efa139"], ["Mint green", "#36a879"], ["Cherry red", "#da5268"],
  ["Golden yellow", "#eac746"], ["Teal", "#159bb0"]
];
export const DEFAULTS = { ten: COLORS[0][1], one: COLORS[1][1], level: LEVELS[0].id };
const validColor = x => /^#[0-9a-f]{6}$/i.test(x);
export function defaults() {
  return { settings: {...DEFAULTS}, session: null, history: [] };
}
export function restore(storage) {
  try {
    const raw = JSON.parse(storage.getItem(STORAGE_KEY));
    if (!raw || typeof raw !== "object") return defaults();
    const settings = {...DEFAULTS};
    for (const key of ["ten", "one"]) if (typeof raw.settings?.[key] === "string" && validColor(raw.settings[key])) settings[key] = raw.settings[key];
    if (settings.ten.toLowerCase() === settings.one.toLowerCase()) settings.one = COLORS.find(c => c[1] !== settings.ten.toLowerCase())[1];
    if (LEVELS.some(l => l.id === raw.settings?.level)) settings.level = raw.settings.level;
    const s = raw.session;
    const validSession = s && LEVELS.some(l => l.id === s.level) &&
      Array.isArray(s.questions) && s.questions.length === MAX &&
      s.questions.every(q => q && Number.isInteger(q.a) && Number.isInteger(q.b) && q.a >= 10 && q.a <= 39 && q.b >= 10 && q.b <= 39) &&
      Number.isInteger(s.index) && s.index >= 0 && s.index < MAX &&
      Number.isInteger(s.stage) && s.stage >= 0 && s.stage <= finalStage(s.questions[s.index]) &&
      typeof s.id === "string" && typeof s.solved === "boolean" && typeof s.complete === "boolean" &&
      (!s.complete || (s.solved && s.index >= CORE - 1));
    const history = Array.isArray(raw.history) ? raw.history.filter(h => h && typeof h.id === "string" && LEVELS.some(l => l.id === h.level) &&
      Number.isInteger(h.bonus) && h.bonus >= 0 && h.bonus <= 2 && typeof h.date === "string").slice(-100) : [];
    return {settings, session: validSession ? s : null, history};
  } catch { return defaults(); }
}
export function persist(storage, data) {
  try { storage.setItem(STORAGE_KEY, JSON.stringify(data)); return true; }
  catch { return false; }
}
export function recordCompletion(history, session, now = new Date()) {
  const bonus = Math.max(0, Math.min(2, session.index + 1 - CORE));
  const existing = history.find(h => h.id === session.id);
  if (existing) return history.map(h => h.id === session.id ? {...h, bonus: Math.max(h.bonus, bonus)} : h);
  return [...history, {id: session.id, level: session.level, date: now.toISOString(), bonus}].slice(-100);
}

// Build a replacement without changing the live state.
export function freshSession(level){
  return {id:globalThis.crypto?.randomUUID?.()??String(Date.now())+Math.random(),
    level,questions:generateSession(level),index:0,stage:0,solved:false,complete:false};
}
export function resetState(data,kind){
  if(!["round","progress","defaults"].includes(kind))return null;
  const next=kind==="defaults"?defaults():kind==="progress"?{...data,history:[],session:null}:{...data};
  return {...next,session:freshSession(next.settings.level)};
}
