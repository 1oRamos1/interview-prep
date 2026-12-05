// Daily plan: 2 algorithm problems (idea → AI check → skeleton → complete the code),
// 1 SQL question (runs in the browser), 2 design questions (written + code).
import { store } from "../lib/store.js";
import { esc, md, noKeyCallout, renderGrade, langToggle, toast } from "../lib/ui.js";
import { hasKey, reviewIdea, reviewCode, gradeAnswer } from "../lib/ai.js";
import { buildDays, problems } from "../data/neetcode.js";
import { content } from "../data/lc-content.js";
import { sqlQuestions, DATASETS, tablesOf } from "../data/sql.js";
import { designs, codeDesigns } from "../data/design.js";
import { tabKey } from "./sim.js";

const DAYS = buildDays();
const DIFF = { E: ["easy", "Easy"], M: ["medium", "Medium"], H: ["hard", "Hard"] };

/** Everything planned for day n (1-based). */
function dayPlan(n) {
  const sql = sqlQuestions[(n - 1) % sqlQuestions.length];
  const dw = designs[(n - 1) % designs.length];
  const dc = codeDesigns[(n - 1) % codeDesigns.length];
  return [
    ...DAYS[n - 1].map((p) => ({ kind: "algo", key: "lc:" + p.slug, p })),
    { kind: "sql", key: "sql:" + n, q: sql, review: n > sqlQuestions.length },
    { kind: "design", key: "dw:" + n, d: dw, review: n > designs.length },
    { kind: "lld", key: "dc:" + n, d: dc, review: n > codeDesigns.length },
  ];
}
const doneCount = (n) => dayPlan(n).filter((it) => store.lcDone(it.key)).length;
const currentDay = () => {
  for (let n = 1; n <= DAYS.length; n++) if (doneCount(n) < dayPlan(n).length) return n;
  return DAYS.length;
};

// small helpers ------------------------------------------------------------
const saveLater = (() => {
  const timers = {};
  return (key, patch) => {
    clearTimeout(timers[key]);
    timers[key] = setTimeout(() => store.setItem(key, patch), 300);
  };
})();
const spinner = (msg) => `<div class="muted"><span class="spinner"></span> ${esc(msg)}</div>`;
const errorBox = (e) => `<div class="callout bad">⚠️ ${esc(e.message || String(e))}</div>`;
const list = (items) => (items?.length ? `<ul>${items.map((x) => `<li>${md(x).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul>` : "");
// "**דוגמה:** `in` → `out`" lines read left-to-right
const mdTask = (text) =>
  md(text).replace(/(<strong>דוגמה:<\/strong>)\s*([\s\S]*?)<\/p>/g, '$1 <bdi dir="ltr" class="example">$2</bdi></p>');
const codeBlock = (code, lang = "python") => md("```" + lang + "\n" + code + "\n```");

function renderCodeReview(r, lang = "python") {
  const color = r.correct ? "var(--good)" : r.score >= 5 ? "var(--warn)" : "var(--bad)";
  return `<div class="card" style="border-color:${color}">
    <div class="row"><span class="score-big" style="color:${color}">${esc(r.score)}/10</span>
      <span class="chip">${r.correct ? "✅ הקוד נכון" : "❌ עדיין לא נכון"}</span></div>
    <div class="ai-output">${md(r.summary)}</div>
    ${r.bugs?.length ? `<h4>🐞 באגים</h4>${list(r.bugs)}` : ""}
    ${r.improvements?.length ? `<h4>✨ שיפורים</h4>${list(r.improvements)}` : ""}
    <details><summary>🛠️ הקוד שלך אחרי תיקון</summary>${codeBlock(r.fixed_code, lang)}</details>
  </div>`;
}

const VERDICT = {
  correct: ["✅ הרעיון נכון", "var(--good)"],
  partial: ["🟡 כמעט, חסר משהו", "var(--warn)"],
  incorrect: ["❌ הרעיון לא עובד", "var(--bad)"],
};
function renderIdeaReview(r) {
  const [label, color] = VERDICT[r.verdict] || VERDICT.partial;
  return `<div class="card" style="border-color:${color}">
    <strong style="color:${color}">${label}</strong>
    <div class="ai-output">${md(r.feedback)}</div>
    <div class="small"><strong>סיבוכיות:</strong> ${esc(r.complexity)}</div>
    ${r.edge_cases?.length ? `<div class="small mt"><strong>מקרי קצה:</strong>${list(r.edge_cases)}</div>` : ""}
    ${r.hint ? `<div class="callout small">💡 ${esc(r.hint)}</div>` : ""}
  </div>`;
}

function codeArea(value, placeholder = "") {
  return `<textarea class="code" spellcheck="false" placeholder="${esc(placeholder)}" style="min-height:200px">${esc(value || "")}</textarea>`;
}

// cards ---------------------------------------------------------------------
function algoCard(it, n) {
  const { p, key } = it;
  const c = content[p.slug];
  const st = store.item(key);
  const [cls, label] = DIFF[p.diff];
  const el = document.createElement("div");
  el.innerHTML = `
    <div class="row small"><span class="chip ${cls}">${label}</span><span class="chip">${esc(p.topicTitle)}</span></div>
    <div class="md mt">${mdTask(c.statement)}</div>

    <h4>1️⃣ הרעיון שלך</h4>
    <p class="muted small">תסביר במילים, כמו למראיין לפני שכותבים קוד: מבנה נתונים, צעדים וסיבוכיות.</p>
    <textarea class="idea" rows="4" placeholder="למשל: אעבור על המערך ואשמור ב-hash map…">${esc(st.idea || "")}</textarea>
    <div class="row mt idea-actions"><button class="btn ai check-idea">🤖 בדוק את הרעיון</button></div>
    <div class="idea-result mt">${st.ideaReview ? renderIdeaReview(st.ideaReview) : ""}</div>

    <h4>2️⃣ השלם את הקוד</h4>
    <p class="muted small">${st.ideaReview ? "השלד נבנה לפי הרעיון שלך. השלם את ה-TODO." : "אחרי בדיקת הרעיון יופיע כאן שלד לפי הגישה שלך. אפשר גם לכתוב ישר."}</p>
    ${codeArea(st.code, "# Python")}
    <div class="row mt"><button class="btn ai check-code">🤖 בדוק את הקוד</button>
      ${st.ideaReview?.skeleton ? `<button class="btn ghost small load-skel">↺ טען שוב את השלד</button>` : ""}</div>
    <div class="code-result mt">${st.codeReview ? renderCodeReview(st.codeReview) : ""}</div>

    <details class="mt"><summary>💡 רמז</summary><div class="md">${md(c.hint)}</div></details>
    <details class="mt"><summary>✅ פתרון</summary><div class="md">${md(c.solution)}</div></details>`;

  const idea = el.querySelector(".idea");
  const code = el.querySelector("textarea.code");
  langToggle(idea, el.querySelector(".idea-actions"));
  idea.addEventListener("input", () => saveLater(key, { idea: idea.value }));
  code.addEventListener("input", () => saveLater(key, { code: code.value }));
  code.addEventListener("keydown", tabKey);

  el.querySelector(".check-idea").onclick = async () => {
    const out = el.querySelector(".idea-result");
    if (!hasKey()) return (out.innerHTML = noKeyCallout());
    if (idea.value.trim().length < 10) return toast("כתוב קודם את הרעיון שלך");
    out.innerHTML = spinner("בודק את הרעיון ובונה שלד קוד…");
    try {
      const r = await reviewIdea({ title: p.title, statement: c.statement, reference: c.code, idea: idea.value });
      const patch = { idea: idea.value, ideaReview: r };
      if (!code.value.trim() || code.value === st.ideaReview?.skeleton) patch.code = r.skeleton;
      store.setItem(key, patch);
      redrawCard(el, it, n);
    } catch (e) {
      out.innerHTML = errorBox(e);
    }
  };
  el.querySelector(".load-skel")?.addEventListener("click", () => {
    code.value = st.ideaReview.skeleton;
    store.setItem(key, { code: code.value });
  });
  el.querySelector(".check-code").onclick = async () => {
    const out = el.querySelector(".code-result");
    if (!hasKey()) return (out.innerHTML = noKeyCallout());
    if (!code.value.trim()) return toast("אין קוד לבדיקה");
    out.innerHTML = spinner("בודק את הקוד…");
    try {
      const r = await reviewCode({ kind: "algorithm (LeetCode-style)", title: p.title, statement: c.statement, reference: c.code, idea: idea.value, code: code.value });
      store.setItem(key, { code: code.value, codeReview: r, ...(r.correct ? { done: true } : {}) });
      redrawCard(el, it, n);
      if (r.correct) toast("✅ נפתר! סומן כבוצע");
    } catch (e) {
      out.innerHTML = errorBox(e);
    }
  };
  return el;
}

function resultTable(res) {
  if (!res.columns.length) return `<div class="muted small">(אין שורות)</div>`;
  return `<div class="table-wrap"><table class="sql-table"><thead><tr>${res.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
    <tbody>${res.values.map((r) => `<tr>${r.map((v) => `<td>${v === null ? '<span class="muted">NULL</span>' : esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

function sqlCard(it, n) {
  const { q, key } = it;
  const ds = DATASETS[q.dataset];
  const st = store.item(key);
  const el = document.createElement("div");
  el.innerHTML = `
    <div class="row small"><span class="chip">${esc(ds.title)}</span>${q.ordered ? '<span class="chip">הסדר חשוב</span>' : ""}${it.review ? '<span class="chip accent">חזרה</span>' : ""}</div>
    <div class="md mt">${md(q.q)}</div>
    <details class="mt tables"><summary>📋 הטבלאות והנתונים</summary><div class="tables-body">${spinner("טוען…")}</div></details>
    ${codeArea(st.sql, "SELECT …")}
    <div class="row mt">
      <button class="btn secondary run">▶ הרץ</button>
      <button class="btn check">✔ בדוק תשובה</button>
      <button class="btn ai review">🤖 משוב על השאילתה</button>
    </div>
    <div class="sql-out mt"></div>
    <details class="mt"><summary>✅ פתרון</summary>${codeBlock(q.solution, "sql")}</details>`;

  const ta = el.querySelector("textarea.code");
  ta.addEventListener("input", () => saveLater(key, { sql: ta.value }));
  ta.addEventListener("keydown", tabKey);
  const out = el.querySelector(".sql-out");
  const sql = () => import("../lib/sql.js");

  el.querySelector(".tables").addEventListener("toggle", async (e) => {
    const body = el.querySelector(".tables-body");
    if (!e.target.open || body.dataset.loaded) return;
    try {
      const { runSQL } = await sql();
      const parts = [];
      for (const t of tablesOf(q.dataset)) parts.push(`<h4 class="ltr">${t}</h4>${resultTable(await runSQL(ds.setup, `SELECT * FROM ${t}`))}`);
      body.innerHTML = parts.join("");
      body.dataset.loaded = 1;
    } catch (err) {
      body.innerHTML = errorBox(err);
    }
  });
  el.querySelector(".run").onclick = async () => {
    out.innerHTML = spinner("מריץ…");
    try {
      const { runSQL } = await sql();
      out.innerHTML = resultTable(await runSQL(ds.setup, ta.value));
    } catch (err) {
      out.innerHTML = errorBox(err);
    }
  };
  el.querySelector(".check").onclick = async () => {
    if (!ta.value.trim()) return toast("כתוב שאילתה קודם");
    out.innerHTML = spinner("בודק…");
    store.setItem(key, { sql: ta.value });
    try {
      const { runSQL, sameResult } = await sql();
      const want = await runSQL(ds.setup, q.solution);
      let got;
      try {
        got = await runSQL(ds.setup, ta.value);
      } catch (err) {
        out.innerHTML = errorBox(err);
        return;
      }
      if (sameResult(got, want, q.ordered)) {
        store.setItem(key, { done: true });
        out.innerHTML = `<div class="callout good">✅ נכון! התוצאה זהה לצפוי.</div>${resultTable(got)}`;
        redrawProgress(n);
      } else {
        const why =
          got.columns.length !== want.columns.length
            ? " (מספר העמודות שונה)"
            : got.values.length !== want.values.length
              ? ` (${got.values.length} שורות במקום ${want.values.length})`
              : q.ordered
                ? " (בדוק גם את הסדר)"
                : "";
        out.innerHTML = `<div class="callout bad">❌ התוצאה שונה מהצפוי${why}.</div>
          <div class="grid cols-2"><div><h4>התוצאה שלך</h4>${resultTable(got)}</div><div><h4>הצפוי</h4>${resultTable(want)}</div></div>`;
      }
    } catch (err) {
      out.innerHTML = errorBox(err);
    }
  };
  el.querySelector(".review").onclick = async () => {
    if (!hasKey()) return (out.innerHTML = noKeyCallout());
    if (!ta.value.trim()) return toast("כתוב שאילתה קודם");
    out.innerHTML = spinner("בודק את השאילתה…");
    try {
      const r = await reviewCode({ kind: "SQL query (SQLite)", title: "SQL", statement: `${q.q}\n\nSchema and data:\n${ds.setup}`, reference: q.solution, code: ta.value, language: "SQL" });
      out.innerHTML = renderCodeReview(r, "sql");
    } catch (err) {
      out.innerHTML = errorBox(err);
    }
  };
  return el;
}

function designCard(it, n) {
  const { d, key } = it;
  const st = store.item(key);
  const el = document.createElement("div");
  el.innerHTML = `
    ${it.review ? '<span class="chip accent">חזרה</span>' : ""}
    <p class="muted small">ענה בכתב כמו בראיון: דרישות, API, מודל נתונים, רכיבים ואיך זה גדל (scale).</p>
    <textarea class="answer" rows="8" placeholder="דרישות: … / API: … / DB: … / רכיבים: …">${esc(st.answer || "")}</textarea>
    <div class="row mt actions"><button class="btn ai grade">🤖 בדוק את התשובה</button></div>
    <div class="grade-out mt">${st.grade ? renderGrade(st.grade) : ""}</div>
    <details class="mt"><summary>📌 מה צריך לכסות</summary>${list(d.points)}</details>`;
  const ta = el.querySelector(".answer");
  langToggle(ta, el.querySelector(".actions"));
  ta.addEventListener("input", () => saveLater(key, { answer: ta.value }));
  el.querySelector(".grade").onclick = async () => {
    const out = el.querySelector(".grade-out");
    if (!hasKey()) return (out.innerHTML = noKeyCallout());
    if (ta.value.trim().length < 20) return toast("כתוב קודם תשובה");
    out.innerHTML = spinner("בודק…");
    try {
      const g = await gradeAnswer({ question: `System design (junior level): ${d.title}`, modelAnswer: d.points.join("\n"), answer: ta.value, kind: "system design" });
      store.setItem(key, { answer: ta.value, grade: g, ...(g.score >= 7 ? { done: true } : {}) });
      out.innerHTML = renderGrade(g);
      redrawProgress(n);
    } catch (e) {
      out.innerHTML = errorBox(e);
    }
  };
  return el;
}

function lldCard(it, n) {
  const { d, key } = it;
  const st = store.item(key);
  const el = document.createElement("div");
  el.innerHTML = `
    ${it.review ? '<span class="chip accent">חזרה</span>' : ""}
    <div class="md">${mdTask(d.prompt)}</div>
    <h4>השלם את הקוד</h4>
    ${codeArea(st.code ?? d.starter)}
    <div class="row mt"><button class="btn ai check-code">🤖 בדוק את הקוד</button><button class="btn ghost small reset">↺ שלד מחדש</button></div>
    <div class="code-result mt">${st.codeReview ? renderCodeReview(st.codeReview) : ""}</div>
    <details class="mt"><summary>✅ פתרון</summary>${codeBlock(d.solution)}</details>`;
  const ta = el.querySelector("textarea.code");
  ta.addEventListener("input", () => saveLater(key, { code: ta.value }));
  ta.addEventListener("keydown", tabKey);
  el.querySelector(".reset").onclick = () => {
    ta.value = d.starter;
    store.setItem(key, { code: d.starter });
  };
  el.querySelector(".check-code").onclick = async () => {
    const out = el.querySelector(".code-result");
    if (!hasKey()) return (out.innerHTML = noKeyCallout());
    out.innerHTML = spinner("בודק את הקוד…");
    try {
      const r = await reviewCode({ kind: "low-level / object-oriented design", title: d.title, statement: d.prompt, reference: d.solution, code: ta.value });
      store.setItem(key, { code: ta.value, codeReview: r, ...(r.correct ? { done: true } : {}) });
      out.innerHTML = renderCodeReview(r);
      redrawProgress(n);
    } catch (e) {
      out.innerHTML = errorBox(e);
    }
  };
  return el;
}

// page ----------------------------------------------------------------------
const SECTION = { algo: "💻 אלגוריתמים", sql: "🗄️ SQL", design: "🏗️ System Design", lld: "🧩 Design בקוד" };
const TITLE = { algo: (it) => it.p.title, sql: (it) => `SQL #${it.q.id}`, design: (it) => it.d.title, lld: (it) => it.d.title };
const BODY = { algo: algoCard, sql: sqlCard, design: designCard, lld: lldCard };

let page = null; // { el, n }

function itemShell(it, n) {
  const done = store.lcDone(it.key);
  const wrap = document.createElement("details");
  wrap.className = `card mb plan-item ${done ? "is-done" : ""}`;
  wrap.dataset.key = it.key;
  wrap.innerHTML = `<summary class="plan-sum">
      <button class="daily-check" type="button" aria-label="סמן כבוצע">${done ? "✓" : ""}</button>
      <span class="q-title">${esc(TITLE[it.kind](it))}</span>
    </summary><div class="plan-body mt"></div>`;
  wrap.querySelector(".daily-check").addEventListener("click", (e) => {
    e.preventDefault();
    store.setItem(it.key, { done: !store.lcDone(it.key) });
    redrawProgress(n);
  });
  // build the body only when opened
  wrap.addEventListener("toggle", () => {
    const body = wrap.querySelector(".plan-body");
    if (wrap.open && !body.firstChild) body.append(BODY[it.kind](it, n));
  });
  return wrap;
}

function redrawCard(el, it, n) {
  el.replaceWith(BODY[it.kind](it, n));
  redrawProgress(n);
}

function redrawProgress(n) {
  if (!page || !page.el.isConnected) return;
  const total = dayPlan(n).length;
  const done = doneCount(n);
  page.el.querySelector("#day-count").textContent = `${done}/${total} היום`;
  page.el.querySelector("#day-bar").style.width = `${(100 * done) / total}%`;
  page.el.querySelectorAll(".plan-item").forEach((w) => {
    const d = store.lcDone(w.dataset.key);
    w.classList.toggle("is-done", d);
    w.querySelector(".daily-check").textContent = d ? "✓" : "";
  });
}

export function render(el, [arg] = []) {
  const n = Math.min(DAYS.length, Math.max(1, Number(arg) || currentDay()));
  page = { el, n };
  const plan = dayPlan(n);
  const solved = problems.filter((p) => store.lcDone("lc:" + p.slug)).length;

  el.innerHTML = `
  <div class="page-head">
    <h1>📅 יום ${n} <span class="muted small">מתוך ${DAYS.length}</span></h1>
    <p>2 אלגוריתמים · SQL · 2 שאלות Design.${hasKey() ? "" : ' <a href="#/settings">הוסף מפתח API</a> כדי לקבל בדיקה של הרעיון והקוד.'}</p>
  </div>
  <div class="card mb">
    <div class="row between">
      <a class="btn ghost small" href="#/daily/${n - 1}" ${n <= 1 ? 'style="visibility:hidden"' : ""}>→ יום ${n - 1}</a>
      <strong><span id="day-count"></span> · ${solved}/${problems.length} אלגוריתמים</strong>
      <a class="btn ghost small" href="#/daily/${n + 1}" ${n >= DAYS.length ? 'style="visibility:hidden"' : ""}>יום ${n + 1} ←</a>
    </div>
    <div class="progress mt"><div id="day-bar"></div></div>
  </div>
  <div id="plan"></div>
  <details class="card mt">
    <summary><strong>🗓️ כל הימים</strong></summary>
    <div class="day-grid mt">
      ${DAYS.map((_, i) => {
        const d = i + 1;
        const c = doneCount(d);
        const cls = c === dayPlan(d).length ? "full" : c ? "part" : "";
        return `<a class="day-pill ${cls} ${d === n ? "cur" : ""}" href="#/daily/${d}">${d}</a>`;
      }).join("")}
    </div>
  </details>`;

  const host = el.querySelector("#plan");
  let last = null;
  for (const it of plan) {
    if (it.kind !== last) host.insertAdjacentHTML("beforeend", `<h3>${SECTION[it.kind]}</h3>`);
    last = it.kind;
    host.append(itemShell(it, n));
  }
  const first = [...host.querySelectorAll(".plan-item")].find((w) => !w.classList.contains("is-done"));
  if (first) first.open = true;
  redrawProgress(n);
}
