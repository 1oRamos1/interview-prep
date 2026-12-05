// Daily practice: a stable ~60-minute set for each date, mixing review, technical theory from
// different topics, design, code questions and behavioral — plus a hands-free listening mode.
import { questions, byId, catById, TRACK_LABEL_HE } from "../data/index.js";
import { problems } from "../data/coding.js";
import { store, dayStr } from "../lib/store.js";
import { esc, md, levelChip, langToggle, renderGrade, noKeyCallout, toast } from "../lib/ui.js";
import { hasKey, gradeAnswer } from "../lib/ai.js";
import { questionItem } from "./bank.js";
import { ttsSupported, hebrewVoice, speak, stopSpeaking, beep, keepAwake } from "../lib/speech.js";

// How much each topic matters per track (theory picks are weighted by this).
const WEIGHTS = {
  backend: { cs: 3, dsa: 2, oop: 2, web: 3, db: 3, backend: 3, python: 1.5, langs: 1.5, js: 1, devops: 1.5, "security-testing": 1.5, ai: 1 },
  fullstack: { cs: 2, dsa: 2, oop: 1.5, web: 3, db: 2.5, backend: 2, js: 3, frontend: 3, "security-testing": 1.5, devops: 1, ai: 1, python: 0.5 },
  ai: { ai: 4, ml: 2, python: 3, cs: 2, dsa: 2, web: 2, db: 2, backend: 2, "security-testing": 1, devops: 1, oop: 1, js: 0.5 },
};
const THEORY_PER_DAY = 6;

const SECTIONS = [
  { id: "review", icon: "🔁", title: "חזרה — שאלות שסימנת 'לחזור'", min: 8 },
  { id: "theory", icon: "🧠", title: "שאלות טכניות מנושאים שונים", min: 24 },
  { id: "design", icon: "🏗️", title: "תכנון מערכת / ארכיטקטורה", min: 8 },
  { id: "code", icon: "💻", title: "שאלות קוד", min: 16 },
  { id: "soft", icon: "🗣️", title: "התנהגותי / HR", min: 4 },
];

// ---------- deterministic randomness per date ----------
function seedFrom(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}
function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function recentKeys(date, days) {
  const set = new Set();
  const d = new Date(date + "T12:00:00");
  for (let i = 1; i <= days; i++) {
    d.setDate(d.getDate() - 1);
    for (const k of store.daily(dayStr(d))?.items || []) set.add(k);
  }
  return set;
}

/** Pick the best candidate: review > new > known (least recently seen), random tiebreak. */
function best(cands, rand) {
  const rank = (q) => {
    const s = store.q(q.id);
    const base = s.status === "review" ? 0 : !s.status || s.status === "new" ? 1 : 2;
    return base + (base === 2 ? (s.lastSeen || 0) / 1e15 : 0) + rand() * 0.5;
  };
  return [...cands].sort((a, b) => rank(a) - rank(b))[0];
}

export function generateDay(date, track, regen = 0) {
  const rand = mulberry32(seedFrom(`${date}|${track}|${regen}`));
  const recent = recentKeys(date, 10);
  const inTrack = questions.filter((q) => q.tracks.includes(track));
  const fresh = (q) => !recent.has("q:" + q.id);
  const items = [];
  const used = new Set();
  const add = (section, key) => {
    items.push({ section, key });
    used.add(key);
  };

  // 1) up to 3 "review" questions, least recently seen first
  inTrack
    .filter((q) => store.q(q.id).status === "review" && !recentKeys(date, 1).has("q:" + q.id))
    .sort((a, b) => (store.q(a.id).lastSeen || 0) - (store.q(b.id).lastSeen || 0))
    .slice(0, 3)
    .forEach((q) => add("review", "q:" + q.id));

  // 2) theory questions from distinct topics, weighted by track
  const weights = WEIGHTS[track] || WEIGHTS.backend;
  const pool = inTrack.filter((q) => q.type === "theory" && weights[q.cat] && !used.has("q:" + q.id));
  let cats = [...new Set(pool.map((q) => q.cat))];
  for (let n = 0; n < THEORY_PER_DAY && cats.length; n++) {
    const total = cats.reduce((s, c) => s + weights[c], 0);
    let r = rand() * total;
    let cat = cats[cats.length - 1];
    for (const c of cats) if ((r -= weights[c]) <= 0) {
      cat = c;
      break;
    }
    cats = cats.filter((c) => c !== cat);
    const cands = pool.filter((q) => q.cat === cat);
    const q = best(cands.filter(fresh).length ? cands.filter(fresh) : cands, rand);
    if (q) add("theory", "q:" + q.id);
  }

  // 3) one design question
  const designs = inTrack.filter((q) => q.type === "design" && !used.has("q:" + q.id));
  const d = best(designs.filter(fresh).length ? designs.filter(fresh) : designs, rand);
  if (d) add("design", "q:" + d.id);

  // 4) code: one "code on paper" question (SQL / read code / review) + one easy and one medium problem
  const paper = inTrack.filter((q) => q.type === "coding" && !used.has("q:" + q.id));
  const p = best(paper.filter(fresh).length ? paper.filter(fresh) : paper, rand);
  if (p) add("code", "q:" + p.id);
  for (const level of ["easy", "medium"]) {
    const all = problems.filter((x) => x.level === level);
    const rankP = (x) => (store.code(x.id).solved ? 2 : 0) + (recent.has("p:" + x.id) ? 1 : 0) + rand();
    const pick = [...all].sort((a, b) => rankP(a) - rankP(b))[0];
    if (pick) add("code", "p:" + pick.id);
  }

  // 5) one behavioral / HR question (behavioral most days)
  const softType = rand() < 0.75 ? "behavioral" : "hr";
  const softs = inTrack.filter((q) => q.type === softType && !used.has("q:" + q.id));
  const s = best(softs.filter(fresh).length ? softs.filter(fresh) : softs, rand);
  if (s) add("soft", "q:" + s.id);

  return items;
}

function getDay(date, { create }) {
  const track = store.settings().track;
  let day = store.daily(date);
  if ((!day || !day.items?.length || day.track !== track) && create) {
    const regen = day?.track === track ? day.regen || 0 : 0;
    store.setDaily(date, { items: generateDay(date, track, regen), done: day?.track === track ? day.done || {} : {}, regen, track });
    day = store.daily(date);
  }
  return day;
}

function resolve(item) {
  const [kind, id] = [item.key.slice(0, 1), item.key.slice(2)];
  if (kind === "q") {
    const q = byId.get(id);
    return q ? { kind, q } : null;
  }
  const p = problems.find((x) => x.id === id);
  return p ? { kind, p } : null;
}

function addDays(date, n) {
  const d = new Date(date + "T12:00:00");
  d.setDate(d.getDate() + n);
  return dayStr(d);
}

function heDate(date) {
  return new Date(date + "T12:00:00").toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long" });
}

// ======================================================================
export function render(el, [dateParam]) {
  const today = dayStr();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateParam || "") && dateParam <= today ? dateParam : today;
  const isToday = date === today;
  let player = null;

  const draw = () => {
    const track = store.settings().track;
    const day = getDay(date, { create: isToday });
    const items = (day?.items || []).map((it) => ({ ...it, r: resolve(it) })).filter((it) => it.r);
    const done = day?.done || {};
    const doneCount = items.filter((it) => done[it.key]).length;
    const totalMin = SECTIONS.filter((s) => items.some((i) => i.section === s.id)).reduce((a, s) => a + s.min, 0);
    const pct = items.length ? Math.round((100 * doneCount) / items.length) : 0;

    el.innerHTML = `
    <div class="page-head">
      <div class="row between">
        <h1>📅 התרגול היומי</h1>
        <div class="row">
          <a class="btn ghost small" href="#/daily/${addDays(date, -1)}" title="יום קודם">→</a>
          <span class="chip">${esc(heDate(date))}${isToday ? " · היום" : ""}</span>
          ${isToday ? "" : `<a class="btn ghost small" href="#/daily/${addDays(date, 1)}" title="יום הבא">←</a><a class="btn small" href="#/daily">להיום</a>`}
        </div>
      </div>
      <p>כל יום סט חדש של ~${totalMin} דקות: חזרה על מה ששכחת, שאלות טכניות מ-${THEORY_PER_DAY} נושאים שונים, תכנון מערכת, שאלות קוד ושאלה התנהגותית — כמו ראיון אמיתי. 🔥 רצף: ${store.streak()} ימים</p>
    </div>

    <div class="card mb">
      <div class="row between">
        <div class="row">
          <span class="muted small">מסלול:</span>
          ${Object.entries(TRACK_LABEL_HE).map(([k, v]) => `<span class="chip clickable ${k === track ? "on" : ""}" data-track="${k}">${v}</span>`).join("")}
        </div>
        <strong>${doneCount}/${items.length} · ${pct}%</strong>
      </div>
      <div class="progress mt"><div style="width:${pct}%"></div></div>
      <div class="row mt daily-actions">
        ${ttsSupported() ? `<button class="btn ai" id="listen">🎧 מצב האזנה (ידיים חופשיות)</button>` : ""}
        <button class="btn secondary" id="ai-int">🤖 ראיון AI על נושאי היום</button>
        ${isToday ? `<button class="btn ghost small" id="regen">🔀 סט אחר</button>` : ""}
      </div>
      <div id="player"></div>
    </div>

    ${!items.length ? `<div class="card center">${isToday ? "אין שאלות למסלול הזה." : "לא תורגל סט ביום הזה."}</div>` : ""}
    ${pct === 100 ? `<div class="callout good mb">🎉 סיימת את התרגול של היום! כל הכבוד. רוצה עוד? <a href="#/sim">סימולציה</a> או <a href="#/cards">כרטיסיות</a>.</div>` : ""}
    <div id="sections"></div>`;

    const sectionsEl = el.querySelector("#sections");
    for (const sec of SECTIONS) {
      const its = items.filter((i) => i.section === sec.id);
      if (!its.length) continue;
      const secDone = its.filter((i) => done[i.key]).length;
      const box = document.createElement("div");
      box.className = "mb daily-section";
      box.innerHTML = `<div class="row between"><h3>${sec.icon} ${esc(sec.title)}</h3><span class="muted small">~${sec.min} דק' · ${secDone}/${its.length}</span></div>`;
      for (const it of its) box.appendChild(itemEl(it, done));
      sectionsEl.appendChild(box);
    }

    el.querySelectorAll("[data-track]").forEach((c) =>
      c.addEventListener("click", () => {
        store.setSettings({ track: c.dataset.track });
        window.dispatchEvent(new Event("ai-settings-changed"));
        draw();
      })
    );
    el.querySelector("#regen")?.addEventListener("click", () => {
      if (doneCount && !confirm("להחליף את הסט של היום? ההתקדמות בסט הנוכחי תתאפס.")) return;
      store.setDaily(date, { items: generateDay(date, track, (day?.regen || 0) + 1), done: {}, regen: (day?.regen || 0) + 1, track });
      draw();
    });
    el.querySelector("#ai-int").onclick = () => {
      const topics = [...new Set(items.filter((i) => i.r.kind === "q").map((i) => catById.get(i.r.q.cat).title))];
      sessionStorage.setItem("ipil:interviewTopics", topics.join(", "));
      location.hash = "#/interview";
    };
    el.querySelector("#listen")?.addEventListener("click", () => {
      player?.stop();
      player = listenMode(el.querySelector("#player"), items, date, draw);
    });
  };

  const markDone = (key, v = true) => {
    const day = store.daily(date);
    if (!day) return;
    const done = { ...(day.done || {}) };
    if (v) done[key] = true;
    else delete done[key];
    store.setDaily(date, { done });
  };

  const itemEl = (it, done) => {
    const wrap = document.createElement("div");
    wrap.className = "daily-item" + (done[it.key] ? " is-done" : "");
    const check = document.createElement("button");
    check.className = "daily-check";
    check.title = "סמן כבוצע";
    check.textContent = done[it.key] ? "✓" : "";
    const setDone = (v) => {
      markDone(it.key, v);
      wrap.classList.toggle("is-done", v);
      check.textContent = v ? "✓" : "";
      updateProgress();
    };
    check.onclick = () => setDone(!wrap.classList.contains("is-done"));
    wrap.appendChild(check);
    const content = document.createElement("div");
    content.className = "daily-content";
    if (it.r.kind === "q") content.appendChild(questionItem(it.r.q, { onStatus: () => setDone(true) }));
    else content.appendChild(problemCard(it.r.p, () => setDone(true)));
    wrap.appendChild(content);
    return wrap;
  };

  const updateProgress = () => {
    const day = store.daily(date);
    const n = day.items.length;
    const d = day.items.filter((k) => day.done?.[k.key]).length;
    const pct = Math.round((100 * d) / n);
    const strong = el.querySelector(".card.mb strong");
    if (strong) strong.textContent = `${d}/${n} · ${pct}%`;
    const bar = el.querySelector(".card.mb .progress > div");
    if (bar) bar.style.width = pct + "%";
    if (pct === 100) toast("🎉 סיימת את התרגול של היום!");
  };

  draw();
  return () => player?.stop();
}

// ---------- coding problem card (think & explain — works on a phone) ----------
function problemCard(p, onDone) {
  const card = document.createElement("div");
  card.className = "q-item";
  card.innerHTML = `
    <div class="q-head"><span class="q-status">${store.code(p.id).solved ? "✅" : "💻"}</span>
      <div class="q-title">${esc(p.title)}<div class="q-meta"><span class="chip accent">שאלת קוד</span>${levelChip(p.level)}${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div></div></div>
    <div class="q-body hidden">
      <div class="answer">${md(p.desc)}</div>
      <div class="callout small">📱 בנסיעה: חשוב על הגישה ותאר אותה במילים (הקלדה או הכתבה) — כמו שמסבירים למראיין לפני שכותבים קוד: רעיון, מבנה נתונים, סיבוכיות, מקרי קצה. את הקוד עצמו אפשר להריץ אחר כך בעורך.</div>
      <textarea class="approach" placeholder="הגישה שלי: …"></textarea>
      <div class="row mt mic"></div>
      <div class="row mt">
        <button class="btn secondary small hint">💡 רמז (${p.hints.length})</button>
        <button class="btn ai small grade">🤖 ציון לגישה</button>
        <button class="btn ghost small sol">👁️ פתרון</button>
        <a class="btn ghost small" href="#/coding/${p.id}">⌨️ פתור בעורך ←</a>
      </div>
      <div class="hints mt"></div>
      <div class="g mt"></div>
      <div class="sol-area mt"></div>
    </div>`;
  const body = card.querySelector(".q-body");
  card.querySelector(".q-head").onclick = () => body.classList.toggle("hidden");
  const ta = card.querySelector(".approach");
  langToggle(ta, card.querySelector(".mic"));
  let shown = 0;
  card.querySelector(".hint").onclick = () => {
    shown = Math.min(p.hints.length, shown + 1);
    card.querySelector(".hints").innerHTML = p.hints.slice(0, shown).map((h, i) => `<div class="callout">💡 ${i + 1}. ${esc(h)}</div>`).join("");
  };
  card.querySelector(".sol").onclick = () => {
    const a = card.querySelector(".sol-area");
    a.innerHTML = a.innerHTML
      ? ""
      : `<div class="muted small">סיבוכיות: ${esc(p.complexity)}</div><details open><summary>Python</summary><pre><code>${esc(p.solution.py)}</code></pre></details><details><summary>JavaScript</summary><pre><code>${esc(p.solution.js)}</code></pre></details>`;
    onDone();
  };
  card.querySelector(".grade").onclick = async () => {
    const g = card.querySelector(".g");
    if (!hasKey()) return (g.innerHTML = noKeyCallout());
    if (!ta.value.trim()) return (g.innerHTML = `<div class="callout warn">תאר קודם את הגישה 🙂</div>`);
    g.innerHTML = `<span class="spinner"></span> בודק…`;
    try {
      const r = await gradeAnswer({
        question: `Coding problem (candidate explains the approach verbally, before coding): ${p.title}\n${p.desc}`,
        modelAnswer: `Optimal approach: ${p.hints.join(" ")} Complexity: ${p.complexity}\nReference:\n${p.solution.py}`,
        answer: ta.value,
        kind: "coding approach explained in words (judge the idea, data structures, complexity and edge cases — not syntax)",
      });
      g.innerHTML = renderGrade(r);
      onDone();
    } catch (e) {
      g.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`;
    }
  };
  return card;
}

// ---------- listening mode ----------
function listenMode(host, items, date, redraw) {
  const prefs = store.state.audio;
  const voiceOk = !!hebrewVoice();
  let i = Math.max(0, items.findIndex((it) => !store.daily(date)?.done?.[it.key]));
  let token = null;
  let wake = null;
  let phase = "idle";

  host.innerHTML = `
  <div class="listen-panel mt">
    <div class="callout small">🎧 ברכבת: עם אוזניות. המצב מקריא את השאלה ונותן זמן לחשוב, בראש או בלחש. אחרי צפצוף התשובה מוקראת ומופיעה גם על המסך. אפשר גם לבטל את ההקראה ולקרוא רק מהמסך.</div>
    ${voiceOk ? "" : `<div class="callout bad small">לא נמצא קול עברי במכשיר. באנדרואיד: הגדרות → שפה → פלט טקסט-לדיבור → התקן עברית. באייפון: הגדרות → נגישות → תוכן מדובר → קולות → עברית.</div>`}
    <div class="listen-now">
      <div class="muted small" id="l-pos"></div>
      <div id="l-title" class="listen-title"></div>
      <div id="l-phase" class="listen-phase"></div>
      <button class="btn ghost small" id="l-reveal">👁 הצג תשובה</button>
      <div id="l-answer" class="listen-answer md" hidden></div>
    </div>
    <div class="listen-controls">
      <button class="btn secondary" id="l-prev" title="הקודם">⏮</button>
      <button class="btn" id="l-play">▶ התחל</button>
      <button class="btn secondary" id="l-next" title="הבא">⏭</button>
      <button class="btn ghost" id="l-close" title="סגור">✖</button>
    </div>
    <div class="row listen-rate mt">
      <button class="btn good" id="l-known">✅ ידעתי</button>
      <button class="btn warn" id="l-review">🔁 לחזור</button>
    </div>
    <div class="row mt small">
      <label class="row" style="margin:0">זמן חשיבה <select id="l-think" style="width:auto">${[10, 20, 30, 45, 60].map((s) => `<option value="${s}" ${s === prefs.think ? "selected" : ""}>${s} שנ'</option>`).join("")}</select></label>
      <label class="row" style="margin:0">מהירות <select id="l-rate" style="width:auto">${[0.8, 0.9, 1, 1.1, 1.25, 1.5].map((r) => `<option value="${r}" ${r === prefs.rate ? "selected" : ""}>${r}x</option>`).join("")}</select></label>
      <label class="row" style="margin:0"><input type="checkbox" id="l-ans" ${prefs.answers ? "checked" : ""}> להקריא תשובות</label>
    </div>
  </div>`;
  const $ = (s) => host.querySelector(s);
  $("#l-think").onchange = (e) => store.setAudio({ think: Number(e.target.value) });
  $("#l-rate").onchange = (e) => store.setAudio({ rate: Number(e.target.value) });
  $("#l-ans").onchange = (e) => store.setAudio({ answers: e.target.checked });

  const texts = (it) => {
    const sec = SECTIONS.find((s) => s.id === it.section);
    if (it.r.kind === "q") {
      const q = it.r.q;
      return { title: q.q, q: `${sec.title}. ${catById.get(q.cat).title}. ${q.q}`, a: q.a + (q.follow?.length ? `. שאלת המשך אפשרית: ${q.follow[0]}` : "") };
    }
    const p = it.r.p;
    return {
      title: p.title,
      q: `שאלת קוד: ${p.title}. ${p.desc}. חשוב על הגישה, מבנה הנתונים והסיבוכיות, ונסח לעצמך את הפתרון.`,
      a: `הגישה: ${p.hints.join(". ")}. סיבוכיות: ${p.complexity}.`,
    };
  };

  const answerMd = (it) =>
    it.r.kind === "q"
      ? it.r.q.a
      : `**הגישה:**\n\n${it.r.p.hints.map((h) => "- " + h).join("\n")}\n\n**סיבוכיות:** ${it.r.p.complexity}`;
  const reveal = (on) => {
    const box = $("#l-answer");
    const it = items[i];
    box.hidden = !on || !it;
    box.innerHTML = on && it ? md(answerMd(it)) : "";
    $("#l-reveal").hidden = on || !it;
  };
  $("#l-reveal").onclick = () => reveal(true);

  const show = (phaseText) => {
    const it = items[i];
    if (!["🔊 מקריא תשובה…", "⏸ מושהה", "📖 זמן לקרוא את התשובה… ⏭ להמשך"].includes(phaseText)) reveal(false);
    $("#l-pos").textContent = it ? `שאלה ${i + 1} מתוך ${items.length}` : "";
    $("#l-title").textContent = it ? texts(it).title : "🎉 סיימת את כל השאלות של היום";
    $("#l-phase").textContent = phaseText;
  };

  const wait = (sec, tk) =>
    new Promise((res) => {
      const end = Date.now() + sec * 1000;
      const t = setInterval(() => {
        const left = Math.ceil((end - Date.now()) / 1000);
        if (tk.cancelled) {
          clearInterval(t);
          return res();
        }
        $("#l-phase").textContent = `🤔 חשוב על התשובה… ${left}`;
        if (left <= 0) {
          clearInterval(t);
          res();
        }
      }, 250);
    });

  const markItem = (key) => {
    const day = store.daily(date);
    if (day) store.setDaily(date, { done: { ...(day.done || {}), [key]: true } });
  };

  const run = async () => {
    const tk = { cancelled: false };
    token = tk;
    wake = wake || (await keepAwake());
    $("#l-play").textContent = "⏸ עצור";
    for (; i < items.length; i++) {
      const it = items[i];
      const t = texts(it);
      phase = "q";
      show("🔊 מקריא שאלה…");
      await speak(`שאלה ${i + 1}. ${t.q}`, { rate: store.state.audio.rate, token: tk });
      if (tk.cancelled) return;
      phase = "think";
      await wait(store.state.audio.think, tk);
      if (tk.cancelled) return;
      beep();
      reveal(true);
      if (store.state.audio.answers) {
        phase = "a";
        show("🔊 מקריא תשובה…");
        await speak(`תשובה. ${t.a}`, { rate: store.state.audio.rate, token: tk });
        if (tk.cancelled) return;
      }
      markItem(it.key);
      // time to read the answer on screen before moving on (⏭ skips)
      const readSec = store.state.audio.answers ? 4 : Math.min(25, Math.max(6, Math.round(answerMd(it).length / 25)));
      show("📖 זמן לקרוא את התשובה… ⏭ להמשך");
      await new Promise((r) => setTimeout(r, readSec * 1000));
      if (tk.cancelled) return;
    }
    phase = "idle";
    show("");
    $("#l-play").textContent = "▶ מההתחלה";
    speak("סיימת את התרגול של היום. כל הכבוד!", { rate: store.state.audio.rate, token: tk });
    i = 0;
    release();
  };

  const release = () => {
    wake?.release?.();
    wake = null;
  };
  const pause = () => {
    if (token) token.cancelled = true;
    token = null;
    stopSpeaking();
    phase = "idle";
    $("#l-play").textContent = "▶ המשך";
    show("⏸ מושהה");
  };

  $("#l-play").onclick = () => (token ? pause() : run());
  $("#l-next").onclick = () => {
    pause();
    i = Math.min(items.length - 1, i + 1);
    run();
  };
  $("#l-prev").onclick = () => {
    pause();
    i = Math.max(0, i - 1);
    run();
  };
  const rate = (status) => {
    const it = items[i];
    if (!it) return;
    if (it.r.kind === "q") store.setQ(it.r.q.id, { status });
    markItem(it.key);
    toast(status === "known" ? "✅ סומן: ידעתי" : "🔁 יחזור בימים הבאים");
  };
  $("#l-known").onclick = () => rate("known");
  $("#l-review").onclick = () => rate("review");
  $("#l-close").onclick = () => {
    stop();
    redraw();
  };
  show("לחץ ▶ כדי להתחיל");

  const stop = () => {
    if (token) token.cancelled = true;
    token = null;
    stopSpeaking();
    release();
    host.innerHTML = "";
  };
  return { stop };
}
