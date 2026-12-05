// LocalStorage-backed persistence for progress, notes, settings and history.

const KEY = "ipil:v1";

const defaults = {
  settings: {
    apiKey: "",
    model: "claude-opus-5-5",
    effort: "medium",
    track: "backend", // backend | ai
    lang: "he", // language of AI feedback
    theme: "dark",
    rememberKey: true,
  },
  // questionId -> { status: "known" | "review" | "new", notes, lastSeen, seen }
  progress: {},
  // problemId -> { solved: bool, code: {js, py}, lang }
  coding: {},
  // plan checklist item ids -> true
  plan: {},
  // finished simulations
  sessions: [],
  // daily plan: item key -> item state (see store.item)
  lc: {},
  // activity days (YYYY-MM-DD) for streak
  days: [],
};

let state = load();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
    const s = { ...structuredClone(defaults), ...raw };
    s.settings = { ...defaults.settings, ...(raw.settings || {}) };
    if (!["backend", "ai"].includes(s.settings.track)) s.settings.track = "backend"; // Fullstack track was removed
    // a key kept only for this tab lives in sessionStorage
    if (!s.settings.apiKey) s.settings.apiKey = sessionStorage.getItem(KEY + ":key") || "";
    return s;
  } catch {
    return structuredClone(defaults);
  }
}

export function save() {
  const copy = structuredClone(state);
  if (!state.settings.rememberKey) {
    sessionStorage.setItem(KEY + ":key", state.settings.apiKey || "");
    copy.settings.apiKey = "";
  } else {
    sessionStorage.removeItem(KEY + ":key");
  }
  localStorage.setItem(KEY, JSON.stringify(copy));
}

export const store = {
  get state() {
    return state;
  },
  settings() {
    return state.settings;
  },
  setSettings(patch) {
    state.settings = { ...state.settings, ...patch };
    save();
  },
  q(id) {
    return state.progress[id] || { status: "new", notes: "", seen: 0 };
  },
  setQ(id, patch) {
    state.progress[id] = { ...store.q(id), ...patch, lastSeen: Date.now() };
    touchDay();
    save();
  },
  code(id) {
    return state.coding[id] || { solved: false, code: {}, lang: "py" };
  },
  setCode(id, patch) {
    state.coding[id] = { ...store.code(id), ...patch };
    touchDay();
    save();
  },
  planDone(id) {
    return !!state.plan[id];
  },
  setPlan(id, v) {
    if (v) state.plan[id] = true;
    else delete state.plan[id];
    save();
  },
  addSession(s) {
    state.sessions.unshift({ ...s, at: Date.now() });
    state.sessions = state.sessions.slice(0, 50);
    touchDay();
    save();
  },
  // daily plan items: key -> { done, idea, ideaReview, code, codeReview, sql, answer, grade }
  item(key) {
    const v = state.lc[key];
    return v === true ? { done: true } : v || {};
  },
  setItem(key, patch) {
    state.lc[key] = { ...store.item(key), ...patch };
    if (patch.done) touchDay();
    save();
  },
  lcDone(key) {
    return !!store.item(key).done;
  },
  streak() {
    const days = new Set(state.days);
    let n = 0;
    const d = new Date();
    if (!days.has(dayStr(d))) d.setDate(d.getDate() - 1);
    while (days.has(dayStr(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  },
  exportJSON() {
    const copy = structuredClone(state);
    copy.settings.apiKey = "";
    return JSON.stringify(copy, null, 2);
  },
  importJSON(text) {
    const data = JSON.parse(text);
    const key = state.settings.apiKey;
    state = { ...structuredClone(defaults), ...data };
    state.settings = { ...defaults.settings, ...(data.settings || {}), apiKey: key };
    save();
  },
  reset() {
    const key = state.settings.apiKey;
    state = structuredClone(defaults);
    state.settings.apiKey = key;
    save();
  },
};

export function dayStr(d = new Date()) {
  // local date, not UTC — a morning commute in Israel must not land on "yesterday"
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function touchDay() {
  const t = dayStr(new Date());
  if (!state.days.includes(t)) state.days = [...state.days, t].slice(-400);
}
