import { esc, md } from "./md.js";
import { hasKey } from "./ai.js";

export { esc, md };

export function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function $(sel, root = document) {
  return root.querySelector(sel);
}
export function $$(sel, root = document) {
  return [...root.querySelectorAll(sel)];
}

export function toast(msg, ms = 2500) {
  const el = h(`<div class="toast">${esc(msg)}</div>`);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), ms);
}

export function noKeyCallout() {
  return `<div class="callout warn">🔑 כדי להשתמש ביכולות ה-AI צריך מפתח API של Anthropic. <a href="#/settings">להגדרות ←</a></div>`;
}

export function requireKey(container) {
  if (hasKey()) return true;
  container.innerHTML = noKeyCallout();
  return false;
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function fmtTime(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function levelChip(level) {
  const he = { easy: "קל", medium: "בינוני", hard: "קשה" }[level] || level;
  return `<span class="chip ${level}">${he}</span>`;
}

/** Speech-to-text into a textarea (Web Speech API, works in Chrome/Edge). Returns a button element or null. */
export function micButton(textarea, lang = "he-IL") {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const btn = h(`<button type="button" class="btn secondary small" title="הכתבה קולית — תרגול תשובה בעל-פה">🎤 הכתבה</button>`);
  let rec = null;
  btn.onclick = () => {
    if (rec) {
      rec.stop();
      return;
    }
    rec = new SR();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = false;
    const base = textarea.value ? textarea.value.trimEnd() + " " : "";
    let acc = "";
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) acc += e.results[i][0].transcript + " ";
      textarea.value = base + acc;
      textarea.dispatchEvent(new Event("input"));
    };
    rec.onend = () => {
      rec = null;
      btn.textContent = "🎤 הכתבה";
      btn.classList.remove("bad");
    };
    rec.start();
    btn.textContent = "⏹ עצור הקלטה";
    btn.classList.add("bad");
  };
  return btn;
}

export function langToggle(textarea, btnContainer) {
  // allow switching dictation language between Hebrew and English
  const sel = h(`<select style="width:auto" title="שפת הכתבה"><option value="he-IL">עברית</option><option value="en-US">English</option></select>`);
  let mic = micButton(textarea, sel.value);
  if (!mic) return;
  btnContainer.append(mic, sel);
  sel.onchange = () => {
    const nm = micButton(textarea, sel.value);
    mic.replaceWith(nm);
    mic = nm;
  };
}

/** Renders a streaming AI answer into el. */
export function aiBox(el) {
  return {
    loading(msg = "חושב…") {
      el.innerHTML = `<div class="muted"><span class="spinner"></span> ${esc(msg)}</div>`;
    },
    text(t) {
      el.innerHTML = `<div class="ai-output">${md(t)}</div>`;
    },
    error(e) {
      el.innerHTML = `<div class="callout bad">⚠️ ${esc(e.message || String(e))}</div>`;
    },
  };
}

export function verdictLabel(v) {
  return (
    {
      strong_hire: "🟢 Strong hire",
      hire: "🟢 Hire",
      borderline: "🟡 Borderline",
      no_hire: "🔴 No hire",
    }[v] || v
  );
}

export function renderGrade(g) {
  const color = g.score >= 7 ? "var(--good)" : g.score >= 5 ? "var(--warn)" : "var(--bad)";
  return `
  <div class="card" style="border-color:${color}">
    <div class="row between">
      <div class="row"><span class="score-big" style="color:${color}">${esc(g.score)}/10</span><span class="chip">${verdictLabel(g.verdict)}</span></div>
    </div>
    <div class="ai-output">${md(g.summary)}</div>
    ${g.strengths?.length ? `<h4>✅ חוזקות</h4><ul>${g.strengths.map((s) => `<li>${md(s).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul>` : ""}
    ${g.gaps?.length ? `<h4>🔧 מה חסר / לשפר</h4><ul>${g.gaps.map((s) => `<li>${md(s).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul>` : ""}
    <details><summary>💡 תשובה משופרת שאפשר להגיד בראיון</summary><div class="ai-output">${md(g.improved_answer)}</div></details>
    ${g.follow_up_question ? `<div class="callout"><strong>שאלת המשך שמראיין היה שואל:</strong> ${esc(g.follow_up_question)}</div>` : ""}
  </div>`;
}
