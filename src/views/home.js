import { store } from "../lib/store.js";
import { questions, categories, forTrack } from "../data/index.js";
import { problems } from "../data/coding.js";
import { allPlanIds } from "../data/plan.js";
import { hasKey } from "../lib/ai.js";
import { esc } from "../lib/ui.js";

const TRACKS = [
  { id: "backend", label: "Backend", icon: "⚙️" },
  { id: "fullstack", label: "Fullstack", icon: "🧱" },
  { id: "ai", label: "AI Solutions", icon: "🤖" },
];

export function render(el) {
  const s = store.settings();
  const trackQs = forTrack(s.track);
  const known = trackQs.filter((q) => store.q(q.id).status === "known").length;
  const review = trackQs.filter((q) => store.q(q.id).status === "review").length;
  const solved = problems.filter((p) => store.code(p.id).solved).length;
  const planDone = allPlanIds.filter((id) => store.planDone(id)).length;
  const sessions = store.state.sessions;
  const avg = sessions.length ? (sessions.slice(0, 5).reduce((a, x) => a + (x.score || 0), 0) / Math.min(5, sessions.length)).toFixed(1) : "—";

  // readiness: weighted mix of knowledge, coding, mocks, plan
  const readiness = Math.round(
    100 *
      (0.4 * (known / Math.max(1, trackQs.length)) +
        0.25 * (solved / problems.length) +
        0.2 * Math.min(1, sessions.length / 8) +
        0.15 * (planDone / allPlanIds.length))
  );

  const catRows = categories
    .map((c) => {
      const qs = questions.filter((q) => q.cat === c.id && q.tracks.includes(s.track));
      if (!qs.length) return "";
      const k = qs.filter((q) => store.q(q.id).status === "known").length;
      const pct = Math.round((100 * k) / qs.length);
      return `<a href="#/bank/${c.id}" style="text-decoration:none;color:inherit">
        <div class="row between small"><span>${c.icon} ${esc(c.title)}</span><span class="muted">${k}/${qs.length}</span></div>
        <div class="progress mb"><div style="width:${pct}%"></div></div></a>`;
    })
    .join("");

  el.innerHTML = `
  <div class="page-head">
    <h1>📊 ההתקדמות שלי</h1>
    <p>הכנה מלאה לראיונות ג'וניור בישראל — שאלות, סימולציות, תרגול קוד ו-AI שנותן ביקורת אמיתית.</p>
  </div>

  <div class="card mb">
    <div class="row between">
      <div>
        <strong>המסלול שלי:</strong>
        <span class="row" style="display:inline-flex;margin-inline-start:8px">
          ${TRACKS.map((t) => `<span class="chip clickable ${s.track === t.id ? "on" : ""}" data-track="${t.id}">${t.icon} ${t.label}</span>`).join("")}
        </span>
      </div>
      <div class="muted small">המסלול קובע אילו שאלות יופיעו בסימולציה ובכרטיסיות</div>
    </div>
  </div>

  <div class="grid cols-4 mb">
    <div class="card stat"><div class="num">${readiness}%</div><div class="lbl">מוכנות לראיון</div></div>
    <div class="card stat"><div class="num">${known}/${trackQs.length}</div><div class="lbl">שאלות שאני יודע</div></div>
    <div class="card stat"><div class="num">${solved}/${problems.length}</div><div class="lbl">תרגילי קוד שנפתרו</div></div>
    <div class="card stat"><div class="num">${store.streak()} 🔥</div><div class="lbl">ימי רצף</div></div>
  </div>

  ${!hasKey() ? `<div class="callout warn mb">🔑 <strong>הפעל את ה-AI:</strong> הוסף מפתח API של Anthropic כדי לקבל ציון וביקורת על תשובות, ראיון דינמי, Review לקוד וקורות חיים. <a href="#/settings">להגדרות ←</a></div>` : ""}

  <div class="grid cols-2">
    <div class="card">
      <h3>🚀 מה לעשות עכשיו</h3>
      <div class="stack">
        <a class="btn" href="#/daily">📅 התוכנית היומית</a>
        <a class="btn secondary" href="#/sim">🎬 סימולציית ראיון מלאה</a>
        <a class="btn ai" href="#/interview">🤖 ראיון דינמי עם מראיין AI</a>
        <a class="btn secondary" href="#/cards">🃏 10 כרטיסיות חזרה ${review ? `(${review} לחזור)` : ""}</a>
        <a class="btn secondary" href="#/coding">💻 תרגיל קוד יומי</a>
        <a class="btn ghost" href="#/guide">🧭 קרא את המדריך: איך נראים ראיונות ב-2026</a>
      </div>
      <hr>
      <div class="row between small"><span>תוכנית ההכנה</span><span class="muted">${planDone}/${allPlanIds.length}</span></div>
      <div class="progress"><div style="width:${(100 * planDone) / allPlanIds.length}%"></div></div>
      <div class="row between small mt"><span>ממוצע 5 סימולציות אחרונות</span><strong>${avg}</strong></div>
    </div>
    <div class="card">
      <h3>📊 התקדמות לפי נושא</h3>
      ${catRows}
    </div>
  </div>

  ${
    sessions.length
      ? `<div class="card mt"><h3>🕘 סימולציות אחרונות</h3><table><thead><tr><th>תאריך</th><th>סוג</th><th>מסלול</th><th>ציון</th></tr></thead><tbody>
      ${sessions
        .slice(0, 8)
        .map(
          (x) =>
            `<tr><td>${new Date(x.at).toLocaleDateString("he-IL")}</td><td>${esc(x.kind)}</td><td>${esc(x.track || "")}</td><td>${x.score != null ? esc(x.score) + "/10" : "—"}</td></tr>`
        )
        .join("")}
      </tbody></table></div>`
      : ""
  }
  `;

  el.querySelectorAll("[data-track]").forEach((c) =>
    c.addEventListener("click", () => {
      store.setSettings({ track: c.dataset.track });
      render(el);
    })
  );
}
