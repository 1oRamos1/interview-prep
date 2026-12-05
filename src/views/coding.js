import { problems, starter } from "../data/coding.js";
import { store } from "../lib/store.js";
import { esc, md, levelChip, aiBox, noKeyCallout } from "../lib/ui.js";
import { runTests, warmPython } from "../lib/runner.js";
import { hasKey, streamChat, candidateContext, feedbackLang } from "../lib/ai.js";
import { tabKey } from "./sim.js";

export function render(el, [id]) {
  if (id) return detail(el, problems.find((p) => p.id === id));
  list(el);
}

function list(el) {
  const tags = [...new Set(problems.flatMap((p) => p.tags))].sort();
  let tag = "";
  let level = "";
  const draw = () => {
    const res = problems.filter((p) => (!tag || p.tags.includes(tag)) && (!level || p.level === level));
    const solved = problems.filter((p) => store.code(p.id).solved).length;
    el.innerHTML = `
    <div class="page-head"><h1>💻 תרגול קוד</h1>
      <p>${problems.length} תרגילים שמכסים את הדפוסים המרכזיים בראיונות ג'וניור — כולל תרגילי "בקאנד" ו-"AI" מעשיים. כתוב ב-JavaScript או Python, הרץ טסטים בדפדפן, וקבל Code Review מה-AI.</p></div>
    <div class="card mb"><div class="row between"><span>נפתרו: <strong>${solved}/${problems.length}</strong></span>
      <div class="row">
        <select id="lv" style="width:auto"><option value="">כל הרמות</option><option value="easy" ${level === "easy" ? "selected" : ""}>קל</option><option value="medium" ${level === "medium" ? "selected" : ""}>בינוני</option></select>
        <select id="tg" style="width:auto"><option value="">כל הדפוסים</option>${tags.map((t) => `<option ${t === tag ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>
      </div></div>
      <div class="progress mt"><div style="width:${(100 * solved) / problems.length}%"></div></div>
    </div>
    <div class="grid cols-3">
      ${res
        .map(
          (p) => `<a href="#/coding/${p.id}" class="card" style="text-decoration:none;color:inherit">
            <div class="row between"><strong>${store.code(p.id).solved ? "✅ " : ""}${esc(p.title)}</strong>${levelChip(p.level)}</div>
            <div class="q-meta">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div></a>`
        )
        .join("")}
    </div>
    <div class="card mt"><h3>📈 להמשך תרגול</h3><p>אחרי שסיימת כאן: <a href="https://neetcode.io/practice" target="_blank" rel="noopener">NeetCode 150</a> (מסודר לפי דפוסים), <a href="https://leetcode.com/studyplan/top-interview-150/" target="_blank" rel="noopener">LeetCode Top Interview 150</a>, ו-SQL ב-<a href="https://sqlbolt.com" target="_blank" rel="noopener">SQLBolt</a>. אפשר גם לבקש מה-AI ב"כלי AI" לייצר תרגילים חדשים בנושא שחלש אצלך.</p></div>`;
    el.querySelector("#lv").onchange = (e) => {
      level = e.target.value;
      draw();
    };
    el.querySelector("#tg").onchange = (e) => {
      tag = e.target.value;
      draw();
    };
  };
  draw();
}

function detail(el, p) {
  if (!p) {
    el.innerHTML = `<div class="callout bad">התרגיל לא נמצא. <a href="#/coding">חזרה</a></div>`;
    return;
  }
  const saved = store.code(p.id);
  let lang = saved.lang || "js";
  let hintsShown = 0;
  el.innerHTML = `
  <div class="row between mb"><a href="#/coding">→ כל התרגילים</a><span id="solved">${saved.solved ? "✅ נפתר" : ""}</span></div>
  <div class="code-layout">
    <div>
      <div class="card">
        <div class="row between"><h2>${esc(p.title)}</h2>${levelChip(p.level)}</div>
        <div class="q-meta mb">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        <div class="answer">${md(p.desc)}</div>
        <h4>דוגמאות / טסטים</h4>
        ${p.tests
          .slice(0, 3)
          .map((t) => `<div class="test-result">${esc(p.fn)}(${t.args.map((a) => JSON.stringify(a)).join(", ")}) → ${esc(JSON.stringify(t.expected))}</div>`)
          .join("")}
      </div>
      <div class="card">
        <div class="row"><button class="btn secondary small" id="hint">💡 רמז (${p.hints.length})</button>
        <button class="btn ai small" id="ai-hint">🤖 רמז חכם לקוד שלי</button>
        <button class="btn ghost small" id="sol">👁️ פתרון</button></div>
        <div id="hints" class="mt"></div>
        <div id="ai-area" class="mt"></div>
        <div id="sol-area" class="mt"></div>
      </div>
    </div>
    <div>
      <div class="card">
        <div class="row between mb">
          <select id="lang" style="width:auto"><option value="js">JavaScript</option><option value="py">Python 🐍</option></select>
          <div class="row"><button class="btn secondary small" id="reset">↺ איפוס</button><button class="btn" id="run">▶ הרץ טסטים</button><button class="btn ai" id="review">🤖 Code Review</button></div>
        </div>
        <textarea class="code" id="code" spellcheck="false"></textarea>
        <div class="muted small mt">טיפ: <span class="kbd">Ctrl</span>+<span class="kbd">Enter</span> מריץ · <span class="kbd">Tab</span> מזיח · אפשר להשתמש ב-console.log / print</div>
        <div id="out" class="mt"></div>
      </div>
      <div id="review-area"></div>
    </div>
  </div>`;
  const code = el.querySelector("#code");
  const langSel = el.querySelector("#lang");
  langSel.value = lang;
  const load = () => (code.value = store.code(p.id).code?.[lang] || starter(p, lang));
  load();
  const persist = () => store.setCode(p.id, { code: { ...store.code(p.id).code, [lang]: code.value }, lang });
  code.addEventListener("input", persist);
  code.addEventListener("keydown", (e) => {
    tabKey(e);
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) run();
  });
  langSel.onchange = () => {
    lang = langSel.value;
    store.setCode(p.id, { lang });
    load();
    if (lang === "py") warmPython();
  };
  if (lang === "py") warmPython();
  el.querySelector("#reset").onclick = () => {
    code.value = starter(p, lang);
    persist();
  };

  const out = el.querySelector("#out");
  let lastResult = null;
  const run = async () => {
    out.innerHTML = `<span class="spinner"></span> ${lang === "py" ? "מריץ Python (טעינה ראשונה של Pyodide יכולה לקחת 10-20 שניות)…" : "מריץ…"}`;
    const r = await runTests(lang, code.value, p);
    lastResult = r;
    if (r.fatal) {
      out.innerHTML = `<div class="test-result fail">${esc(r.fatal)}</div>${logs(r.logs)}`;
      return;
    }
    const all = r.passed === r.total;
    if (all) {
      store.setCode(p.id, { solved: true });
      el.querySelector("#solved").textContent = "✅ נפתר";
    }
    out.innerHTML =
      `<div class="callout ${all ? "good" : "bad"}">${all ? "🎉 כל הטסטים עברו!" : `${r.passed}/${r.total} טסטים עברו`} ${all ? `· סיבוכיות מצופה: ${esc(p.complexity)}` : ""}</div>` +
      r.results
        .map(
          (t, i) =>
            `<div class="test-result ${t.pass ? "pass" : "fail"}">#${i + 1} ${t.pass ? "✓" : "✗"} ${esc(p.fn)}(${t.args.map((a) => JSON.stringify(a)).join(", ")})
expected: ${esc(JSON.stringify(t.expected))}
${t.ok ? `got:      ${esc(JSON.stringify(t.out))}` : `error:    ${esc(t.error)}`}${t.ms != null ? `   (${t.ms.toFixed(1)}ms)` : ""}</div>`
        )
        .join("") +
      logs(r.logs);
  };
  el.querySelector("#run").onclick = run;

  el.querySelector("#hint").onclick = () => {
    if (hintsShown < p.hints.length) hintsShown++;
    el.querySelector("#hints").innerHTML = p.hints
      .slice(0, hintsShown)
      .map((x, i) => `<div class="callout">💡 ${i + 1}. ${esc(x)}</div>`)
      .join("");
  };
  el.querySelector("#sol").onclick = () => {
    const area = el.querySelector("#sol-area");
    if (area.innerHTML) return (area.innerHTML = "");
    if (!confirm("בטוח? הכי טוב ללמוד אחרי שניסית לבד לפחות 20-30 דקות.")) return;
    area.innerHTML = `<h4>פתרון (${lang === "py" ? "Python" : "JavaScript"}) · ${esc(p.complexity)}</h4><pre><code>${esc(p.solution[lang])}</code></pre>`;
  };

  const problemText = () => `Problem: ${p.title}\n${p.desc}\nFunction: ${p.fn}(${p.params.join(", ")})\nExample tests: ${JSON.stringify(p.tests.slice(0, 3))}`;
  const resultText = () =>
    lastResult ? (lastResult.fatal ? `Run error: ${lastResult.fatal}` : `Tests: ${lastResult.passed}/${lastResult.total} passed. Failures: ${JSON.stringify(lastResult.results.filter((r) => !r.pass).slice(0, 3))}`) : "Tests not run yet.";

  el.querySelector("#ai-hint").onclick = async () => {
    const area = el.querySelector("#ai-area");
    if (!hasKey()) return (area.innerHTML = noKeyCallout());
    const box = aiBox(area);
    box.loading();
    try {
      await streamChat({
        system: `You are a Socratic coding interview coach. ${candidateContext()} Answer in ${feedbackLang()}. NEVER give the full solution or full code. Give one targeted hint (max 4 sentences) that unblocks the next step, based on the candidate's current code. If there's a bug, point to where to look, not the fix.`,
        messages: [{ role: "user", content: `${problemText()}\n\nMy current ${lang === "py" ? "Python" : "JavaScript"} code:\n\`\`\`\n${code.value}\n\`\`\`\n${resultText()}\n\nGive me a hint.` }],
        onText: (t) => box.text(t),
        effort: "low",
      });
    } catch (e) {
      box.error(e);
    }
  };

  el.querySelector("#review").onclick = async () => {
    const area = el.querySelector("#review-area");
    area.innerHTML = `<div class="card" id="rv"></div>`;
    const box = aiBox(area.querySelector("#rv"));
    if (!hasKey()) return (area.innerHTML = noKeyCallout());
    box.loading("עושה Code Review כמו מראיין…");
    try {
      await streamChat({
        system: `You are a senior engineer reviewing a junior candidate's live-coding solution in an Israeli tech interview. ${candidateContext()} Write in ${feedbackLang()} with markdown.`,
        messages: [
          {
            role: "user",
            content: `${problemText()}\n\nCandidate's ${lang === "py" ? "Python" : "JavaScript"} solution:\n\`\`\`\n${code.value}\n\`\`\`\n${resultText()}\n\nReview it like an interviewer: 1) score 0-10 as "ציון: X/10", 2) correctness & edge cases, 3) time/space complexity (and whether optimal), 4) code quality (naming, structure, idioms), 5) what the interviewer would ask next, 6) an improved version only if meaningfully better (keep it short).`,
          },
        ],
        onText: (t) => box.text(t),
        effort: "medium",
      });
    } catch (e) {
      box.error(e);
    }
  };
}

function logs(lines) {
  if (!lines?.length) return "";
  return `<details open><summary>Console output</summary><pre>${esc(lines.join("\n"))}</pre></details>`;
}
