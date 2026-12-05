// Daily plan: NeetCode 150 split into days (4 problems from different topics each day,
// easy → hard) + one system design question per day.
import { store } from "../lib/store.js";
import { esc } from "../lib/ui.js";
import { buildDays, lcUrl, videoUrl, problems } from "../data/neetcode.js";
import { designForDay } from "../data/design.js";

const DAYS = buildDays();
const DIFF = { E: ["easy", "Easy"], M: ["medium", "Medium"], H: ["hard", "Hard"] };

const keysOf = (n) => [...DAYS[n - 1].map((p) => "lc:" + p.slug), "design:" + n];
const doneCount = (n) => keysOf(n).filter((k) => store.lcDone(k)).length;
const currentDay = () => {
  const i = DAYS.findIndex((_, d) => doneCount(d + 1) < keysOf(d + 1).length);
  return i < 0 ? DAYS.length : i + 1;
};

export function render(el, [arg] = []) {
  const n = Math.min(DAYS.length, Math.max(1, Number(arg) || currentDay()));
  const day = DAYS[n - 1];
  const design = designForDay(n);
  const solved = problems.filter((p) => store.lcDone("lc:" + p.slug)).length;
  const done = doneCount(n);
  const total = keysOf(n).length;

  const check = (key) =>
    `<button class="daily-check" data-key="${key}" aria-label="סמן כבוצע">${store.lcDone(key) ? "✓" : ""}</button>`;

  el.innerHTML = `
  <div class="page-head">
    <h1>📅 יום ${n} <span class="muted small">מתוך ${DAYS.length}</span></h1>
    <p>${day.length} בעיות LeetCode מנושאים שונים (NeetCode 150) ושאלת System Design אחת.</p>
  </div>

  <div class="card mb">
    <div class="row between">
      <a class="btn ghost small" href="#/daily/${n - 1}" ${n <= 1 ? 'style="visibility:hidden"' : ""}>→ יום ${n - 1}</a>
      <strong>${done}/${total} היום · ${solved}/${problems.length} סה"כ</strong>
      <a class="btn ghost small" href="#/daily/${n + 1}" ${n >= DAYS.length ? 'style="visibility:hidden"' : ""}>יום ${n + 1} ←</a>
    </div>
    <div class="progress mt"><div style="width:${(100 * done) / total}%"></div></div>
  </div>

  <h3>💻 LeetCode</h3>
  ${day
    .map((p) => {
      const key = "lc:" + p.slug;
      const [cls, label] = DIFF[p.diff];
      return `<div class="card mb daily-item ${store.lcDone(key) ? "is-done" : ""}">
        ${check(key)}
        <div class="daily-content">
          <a class="q-title lc-title" href="${lcUrl(p)}" target="_blank" rel="noopener">${esc(p.title)}</a>
          <div class="row small mt">
            <span class="chip ${cls}">${label}</span>
            <span class="chip">${esc(p.topicTitle)}</span>
            <a href="${videoUrl(p)}" target="_blank" rel="noopener">▶ הסבר NeetCode</a>
          </div>
        </div>
      </div>`;
    })
    .join("")}

  <h3>🏗️ System Design ${design.review ? '<span class="chip accent">חזרה</span>' : ""}</h3>
  <div class="card mb daily-item ${store.lcDone("design:" + n) ? "is-done" : ""}">
    ${check("design:" + n)}
    <div class="daily-content">
      <div class="q-title">${esc(design.title)}</div>
      <details class="mt"><summary class="small">מה צריך לכסות</summary>
        <ul class="small">${design.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </details>
    </div>
  </div>

  <details class="card">
    <summary><strong>🗓️ כל הימים</strong></summary>
    <div class="day-grid mt">
      ${DAYS.map((_, i) => {
        const d = i + 1;
        const c = doneCount(d);
        const state = c === keysOf(d).length ? "full" : c ? "part" : "";
        return `<a class="day-pill ${state} ${d === n ? "cur" : ""}" href="#/daily/${d}">${d}</a>`;
      }).join("")}
    </div>
  </details>`;

  el.querySelectorAll(".daily-check").forEach((b) =>
    b.addEventListener("click", () => {
      store.setLc(b.dataset.key, !store.lcDone(b.dataset.key));
      render(el, [n]);
    })
  );
}
