import { store } from "../lib/store.js";
import { MODELS, testKey, hasKey } from "../lib/ai.js";
import { esc, toast } from "../lib/ui.js";

export function render(el) {
  const s = store.settings();
  el.innerHTML = `
  <div class="page-head"><h1>⚙️ הגדרות ומפתח API</h1><p>הפעלת יכולות ה-AI, בחירת מודל, גיבוי ההתקדמות.</p></div>

  <div class="card">
    <h3>🔑 מפתח API של Anthropic (Claude)</h3>
    <ol>
      <li>היכנס ל-<a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer">console.anthropic.com</a> (חשבון Console נפרד מחשבון claude.ai, עם חיוב נפרד לפי שימוש).</li>
      <li>טען קרדיט (Billing) — כמה דולרים מספיקים להרבה ראיונות. אם יש לך מנוי Max/Team ב-claude.ai, ייתכן שכלולים בו קרדיטים ל-API (בהגדרות החיוב).</li>
      <li>צור מפתח ב-API Keys והדבק כאן. מומלץ ליצור מפתח ייעודי לאפליקציה הזו ולהגדיר לו מגבלת הוצאה.</li>
    </ol>
    <div class="field"><label>API Key</label><input type="password" id="key" class="ltr" placeholder="sk-ant-..." value="${esc(s.apiKey)}" autocomplete="off"></div>
    <label style="display:flex;gap:8px;color:var(--text)"><input type="checkbox" id="remember" ${s.rememberKey ? "checked" : ""}> לזכור את המפתח בדפדפן הזה (אחרת — רק עד סגירת הטאב)</label>
    <div class="row mt"><button class="btn" id="save">💾 שמור</button><button class="btn secondary" id="test">🧪 בדוק חיבור</button><button class="btn ghost" id="clear">🗑️ מחק מפתח</button><span id="test-out" class="small"></span></div>
    <div class="callout warn mt small">🔒 <strong>אבטחה:</strong> המפתח נשמר רק בדפדפן שלך (localStorage) ונשלח ישירות ל-api.anthropic.com — אין שרת ביניים. אל תשתמש במחשב ציבורי, ואל תשתף את המפתח. אם הוא דלף — מחק אותו ב-Console וצור חדש.</div>
  </div>

  <div class="card">
    <h3>🧠 מודל ושפה</h3>
    <div class="grid cols-3">
      <div class="field"><label>מודל</label><select id="model">${MODELS.map((m) => `<option value="${m.id}" ${m.id === s.model ? "selected" : ""}>${esc(m.label)}</option>`).join("")}</select></div>
      <div class="field"><label>עומק חשיבה ברירת מחדל (effort)</label><select id="effort">${["low", "medium", "high"].map((e) => `<option value="${e}" ${e === s.effort ? "selected" : ""}>${{ low: "נמוך — מהיר וזול", medium: "בינוני (מומלץ)", high: "גבוה — יסודי ויקר יותר" }[e]}</option>`).join("")}</select></div>
      <div class="field"><label>שפת משוב</label><select id="lang"><option value="he" ${s.lang === "he" ? "selected" : ""}>עברית</option><option value="en" ${s.lang === "en" ? "selected" : ""}>English (לתרגול ראיונות באנגלית)</option></select></div>
    </div>
    <p class="muted small">ב-Opus וב-Sonnet מופעל fallback אוטומטי בצד השרת: אם המודל מסרב לבקשה, ה-API מנסה מחדש עם מודל חלופי. הראיון הדינמי משתמש ב-effort נמוך לתגובות מהירות; ציון ודו"חות משתמשים ב-effort בינוני.</p>
  </div>

  <div class="card">
    <h3>💾 גיבוי ושחזור התקדמות</h3>
    <p class="muted small">ההתקדמות (סטטוס שאלות, הערות, קוד, סימולציות) נשמרת בדפדפן. אפשר לייצא לקובץ ולייבא במחשב אחר. המפתח לא נכלל בייצוא.</p>
    <div class="row"><button class="btn secondary" id="export">⬇️ ייצוא</button><label class="btn secondary" style="margin:0;color:var(--text)">⬆️ ייבוא<input type="file" id="import" accept="application/json" hidden></label><button class="btn bad" id="reset">איפוס כל ההתקדמות</button></div>
  </div>`;

  const $ = (id) => el.querySelector(id);
  const saveKey = () => {
    store.setSettings({ apiKey: $("#key").value.trim(), rememberKey: $("#remember").checked });
    window.dispatchEvent(new Event("ai-settings-changed"));
  };
  $("#save").onclick = () => {
    saveKey();
    toast("נשמר ✓");
  };
  $("#clear").onclick = () => {
    $("#key").value = "";
    saveKey();
    toast("המפתח נמחק");
  };
  $("#remember").onchange = saveKey;
  $("#test").onclick = async () => {
    saveKey();
    const out = $("#test-out");
    if (!hasKey()) return (out.textContent = "הדבק מפתח קודם");
    out.innerHTML = `<span class="spinner"></span> בודק…`;
    try {
      const r = await testKey();
      out.innerHTML = `<span style="color:var(--good)">✓ החיבור עובד (${esc(r.trim().slice(0, 20))})</span>`;
    } catch (e) {
      out.innerHTML = `<span style="color:var(--bad)">✗ ${esc(e.message)}</span>`;
    }
  };
  for (const k of ["model", "effort", "lang"])
    $(`#${k}`).onchange = (e) => {
      store.setSettings({ [k]: e.target.value });
      window.dispatchEvent(new Event("ai-settings-changed"));
      toast("נשמר ✓");
    };
  $("#export").onclick = () => {
    const blob = new Blob([store.exportJSON()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `interview-prep-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  $("#import").onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      store.importJSON(await file.text());
      toast("ההתקדמות שוחזרה ✓");
    } catch {
      toast("קובץ לא תקין");
    }
  };
  $("#reset").onclick = () => {
    if (confirm("למחוק את כל ההתקדמות? (המפתח יישמר)")) {
      store.reset();
      toast("אופס");
    }
  };
}
