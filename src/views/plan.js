import { plan, allPlanIds } from "../data/plan.js";
import { store } from "../lib/store.js";
import { esc } from "../lib/ui.js";

export function render(el) {
  const draw = () => {
    const done = allPlanIds.filter((id) => store.planDone(id)).length;
    el.innerHTML = `
    <div class="page-head">
      <h1>🗓️ תוכנית הכנה — 8 שבועות</h1>
      <p>תוכנית מומלצת ל-2-3 שעות ביום. אפשר לדחוס ל-4 שבועות אינטנסיביים או לפרוס. ההתקדמות נשמרת בדפדפן.</p>
    </div>
    <div class="card mb">
      <div class="row between"><strong>התקדמות כוללת</strong><span>${done}/${allPlanIds.length}</span></div>
      <div class="progress mt"><div style="width:${(100 * done) / allPlanIds.length}%"></div></div>
    </div>
    <div class="grid cols-2">
      ${plan
        .map(
          (w) => `
        <div class="card week">
          <h3>${esc(w.week)} · ${esc(w.title)}</h3>
          <div class="checklist">
            ${w.items
              .map(
                (i) => `<label><input type="checkbox" data-id="${i.id}" ${store.planDone(i.id) ? "checked" : ""}><span>${esc(i.text)}</span></label>`
              )
              .join("")}
          </div>
        </div>`
        )
        .join("")}
    </div>
    <div class="card mt">
      <h3>⏰ שגרה יומית מומלצת (כשכבר בתהליכים)</h3>
      <ul>
        <li><strong>30-45 דק'</strong> — 1-2 תרגילי קוד (פותרים לבד, ורק אז מסתכלים על פתרון)</li>
        <li><strong>15 דק'</strong> — 10 כרטיסיות חזרה (מתמקדים ב"לחזור")</li>
        <li><strong>30 דק'</strong> — נושא עיוני אחד לעומק</li>
        <li><strong>20 דק'</strong> — שאלה אחת בקול עם ציון מה-AI / ראיון דינמי קצר</li>
        <li><strong>30 דק'</strong> — הגשות מועמדות ופניות אישיות</li>
      </ul>
    </div>`;
    el.querySelectorAll("input[type=checkbox]").forEach((cb) =>
      cb.addEventListener("change", () => {
        store.setPlan(cb.dataset.id, cb.checked);
        draw();
      })
    );
  };
  draw();
}
