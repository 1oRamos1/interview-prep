import guideMd from "../data/guide.md?raw";
import { md } from "../lib/ui.js";

export function render(el) {
  el.innerHTML = `
  <div class="page-head">
    <h1>🧭 מדריך ומחקר: ראיונות ג'וניור בישראל 2026</h1>
    <p>מה מצפה לך בתהליך, אילו שאלות שואלים בכל מסלול, ואיך הכי נכון להתכונן.</p>
  </div>
  <div class="card answer">${md(guideMd)}</div>`;
}
