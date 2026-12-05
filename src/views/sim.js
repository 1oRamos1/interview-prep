import { forTrack, categories, catById, TYPE_LABEL } from "../data/index.js";
import { problems, starter } from "../data/coding.js";
import { store } from "../lib/store.js";
import { esc, md, shuffle, fmtTime, langToggle, renderGrade, levelChip } from "../lib/ui.js";
import { hasKey, gradeAnswer, askJSON, candidateContext, feedbackLang, TRACK_LABEL } from "../lib/ai.js";
import { runTests } from "../lib/runner.js";

const PRESETS = {
  hr: {
    label: "📞 שיחת סינון HR",
    desc: "15-20 דק' · ספר על עצמך, מוטיבציה, שכר",
    stages: [
      { name: "פתיחה", pick: { ids: ["behavioral:ספר לי על עצמך."] }, n: 1, sec: 120 },
      { name: "מוטיבציה והתאמה", pick: { types: ["hr", "behavioral"] }, n: 4, sec: 150 },
    ],
  },
  screen: {
    label: "🧪 סינון טכני (טלפוני)",
    desc: "30 דק' · שאלות עיוניות מהירות + שאלת קוד",
    stages: [
      { name: "שאלות עיוניות", pick: { types: ["theory"], levels: ["easy", "medium"] }, n: 6, sec: 150 },
      { name: "שאלת קוד", pick: { coding: true, levels: ["easy"] }, n: 1, sec: 900 },
    ],
  },
  full: {
    label: "🎬 ראיון טכני מלא",
    desc: "60-75 דק' · כמו ראיון עם ראש צוות",
    stages: [
      { name: "פתיחה", pick: { ids: ["behavioral:ספר לי על עצמך."] }, n: 1, sec: 120 },
      { name: "פרויקט", pick: { ids: ["behavioral:ספר על פרויקט שאתה גאה בו."] }, n: 1, sec: 300 },
      { name: "עיוני", pick: { types: ["theory"] }, n: 5, sec: 180 },
      { name: "קוד חי", pick: { coding: true, levels: ["easy", "medium"] }, n: 1, sec: 1500 },
      { name: "System Design", pick: { types: ["design"] }, n: 1, sec: 600 },
      { name: "התנהגותי", pick: { types: ["behavioral"] }, n: 2, sec: 180 },
    ],
  },
  manager: {
    label: "👔 ראיון מנהל / Culture fit",
    desc: "30-45 דק' · STAR, בגרות, עבודת צוות",
    stages: [
      { name: "התנהגותי", pick: { types: ["behavioral"] }, n: 5, sec: 180 },
      { name: "חשיבה מערכתית", pick: { types: ["design"], levels: ["medium"] }, n: 1, sec: 480 },
      { name: "סגירה", pick: { types: ["hr"] }, n: 1, sec: 120 },
    ],
  },
  lightning: {
    label: "⚡ סבב בזק",
    desc: "10 דק' · 8 שאלות, 75 שניות לכל אחת",
    stages: [{ name: "בזק", pick: { types: ["theory"] }, n: 8, sec: 75 }],
  },
  custom: { label: "🎛️ מותאם אישית", desc: "בחר נושאים, מספר שאלות וזמן", stages: [] },
};

function pickQuestions(pick, n, used) {
  if (pick.coding) {
    const pool = shuffle(problems.filter((p) => !pick.levels || pick.levels.includes(p.level)));
    return pool.slice(0, n).map((p) => ({ coding: true, problem: p }));
  }
  const track = store.settings().track;
  let pool;
  if (pick.ids) {
    pool = forTrack(track).filter((q) => pick.ids.some((s) => s === `${q.cat}:${q.q}`));
  } else {
    pool = forTrack(track).filter(
      (q) =>
        !used.has(q.id) &&
        (!pick.types || pick.types.includes(q.type)) &&
        (!pick.levels || pick.levels.includes(q.level)) &&
        (!pick.cats || pick.cats.includes(q.cat))
    );
  }
  const chosen = shuffle(pool).slice(0, n);
  chosen.forEach((q) => used.add(q.id));
  return chosen.map((q) => ({ q }));
}

function buildSession(presetId, custom) {
  const preset = PRESETS[presetId];
  const stages =
    presetId === "custom"
      ? [{ name: "מותאם", pick: { cats: custom.cats.length ? custom.cats : undefined, types: custom.types.length ? custom.types : undefined }, n: custom.n, sec: custom.sec }]
      : preset.stages;
  const used = new Set();
  const items = [];
  for (const st of stages) for (const it of pickQuestions(st.pick, st.n, used)) items.push({ ...it, stage: st.name, sec: st.sec, answer: "" });
  return { presetId, label: preset.label, stages: stages.map((s) => s.name), items };
}

export function render(el) {
  let timer = null;
  const stopTimer = () => timer && clearInterval(timer);

  const setup = () => {
    stopTimer();
    const track = store.settings().track;
    el.innerHTML = `
    <div class="page-head">
      <h1>🎬 סימולציית ראיון</h1>
      <p>ראיון בתנאי אמת: טיימר לכל שאלה, בלי להציץ בתשובות. בסוף — ${hasKey() ? "ציון וביקורת מפורטת מה-AI לכל תשובה + סיכום כולל" : "השוואה לתשובות מודל ודירוג עצמי (עם מפתח API תקבל ציון AI)"}.</p>
    </div>
    <div class="callout">מסלול נוכחי: <strong>${TRACK_LABEL[track]}</strong> · <a href="#/progress">שנה בעמוד ההתקדמות</a></div>
    <div class="grid cols-3 mt">
      ${Object.entries(PRESETS)
        .map(([id, p]) => `<div class="card" style="cursor:pointer" data-preset="${id}"><h3>${p.label}</h3><p class="muted small">${p.desc}</p></div>`)
        .join("")}
    </div>
    <div id="custom" class="card mt hidden">
      <h3>🎛️ הגדרות מותאמות</h3>
      <label>נושאים</label>
      <div class="row mb">${categories.map((c) => `<label style="display:inline-flex;gap:4px;color:var(--text)"><input type="checkbox" value="${c.id}" class="cc"> ${c.icon} ${esc(c.title)}</label>`).join("")}</div>
      <label>סוגי שאלות</label>
      <div class="row mb">${Object.entries(TYPE_LABEL).map(([k, v]) => `<label style="display:inline-flex;gap:4px;color:var(--text)"><input type="checkbox" value="${k}" class="ct"> ${v}</label>`).join("")}</div>
      <div class="row">
        <div class="field"><label>מספר שאלות</label><input type="number" id="cn" value="6" min="1" max="30"></div>
        <div class="field"><label>שניות לשאלה</label><input type="number" id="cs" value="180" min="30" max="1800"></div>
      </div>
      <button class="btn" id="cstart">התחל</button>
    </div>`;
    el.querySelectorAll("[data-preset]").forEach((card) =>
      card.addEventListener("click", () => {
        if (card.dataset.preset === "custom") return el.querySelector("#custom").classList.remove("hidden");
        start(buildSession(card.dataset.preset));
      })
    );
    el.querySelector("#cstart").onclick = () => {
      const custom = {
        cats: [...el.querySelectorAll(".cc:checked")].map((x) => x.value),
        types: [...el.querySelectorAll(".ct:checked")].map((x) => x.value),
        n: Math.max(1, Math.min(30, Number(el.querySelector("#cn").value) || 6)),
        sec: Math.max(30, Number(el.querySelector("#cs").value) || 180),
      };
      start(buildSession("custom", custom));
    };
  };

  const start = (session) => {
    if (!session.items.length) {
      el.innerHTML = `<div class="callout warn">לא נמצאו שאלות להגדרות האלה.</div>`;
      return;
    }
    session.startedAt = Date.now();
    ask(session, 0);
  };

  const ask = (session, idx) => {
    stopTimer();
    if (idx >= session.items.length) return finish(session);
    const it = session.items[idx];
    const stageIdx = session.stages.indexOf(it.stage);
    let left = it.sec;
    const pills = session.stages.map((s, i) => `<span class="stage-pill ${i === stageIdx ? "cur" : i < stageIdx ? "done" : ""}">${esc(s)}</span>`).join("");
    const lang = store.code(it.problem?.id || "").lang || "js";
    el.innerHTML = `
    <div class="row between mb">
      <div class="stage-pills">${pills}</div>
      <div class="row"><span class="muted small">שאלה ${idx + 1}/${session.items.length}</span><span class="timer" id="timer">${fmtTime(left)}</span></div>
    </div>
    ${
      it.coding
        ? `<div class="card"><div class="row between"><h2>💻 ${esc(it.problem.title)}</h2>${levelChip(it.problem.level)}</div><div class="answer">${md(it.problem.desc)}</div>
           <div class="callout small">בראיון אמיתי: הבהר דרישות, תאר פתרון נאיבי, שפר, כתוב קוד, בדוק — ותסביר בקול. כאן אפשר להוסיף הסבר בהערות.</div></div>
           <div class="card"><div class="row between mb"><select id="lang" style="width:auto"><option value="js" ${lang === "js" ? "selected" : ""}>JavaScript</option><option value="py" ${lang === "py" ? "selected" : ""}>Python</option></select>
           <button class="btn secondary small" id="run">▶ הרץ טסטים</button></div>
           <textarea class="code" id="ans" spellcheck="false"></textarea><div id="tests" class="mt"></div></div>`
        : `<div class="card"><div class="muted small">${catById.get(it.q.cat).icon} ${esc(catById.get(it.q.cat).title)} · ${TYPE_LABEL[it.q.type]}</div>
           <h2 style="margin-top:8px">${esc(it.q.q)}</h2>
           <textarea id="ans" style="min-height:200px" placeholder="ענה כאילו אתה מדבר עם המראיין. אפשר להכתיב בקול 🎤"></textarea>
           <div class="row mt" id="mic"></div></div>`
    }
    <div class="row mt between">
      <button class="btn ghost" id="quit">✖ סיים עכשיו</button>
      <div class="row"><button class="btn secondary" id="skip">דלג</button><button class="btn" id="next">${idx === session.items.length - 1 ? "סיים וקבל משוב" : "הבא ←"}</button></div>
    </div>`;
    const ans = el.querySelector("#ans");
    if (it.coding) {
      const langSel = el.querySelector("#lang");
      ans.value = it.answer || starter(it.problem, langSel.value);
      langSel.onchange = () => {
        it.lang = langSel.value;
        ans.value = starter(it.problem, langSel.value);
      };
      it.lang = langSel.value;
      ans.addEventListener("keydown", tabKey);
      el.querySelector("#run").onclick = async () => {
        const out = el.querySelector("#tests");
        out.innerHTML = `<span class="spinner"></span> ${langSel.value === "py" ? "טוען Python (בפעם הראשונה ~10 שניות)…" : "מריץ…"}`;
        const r = await runTests(langSel.value, ans.value, it.problem);
        it.testResult = r;
        out.innerHTML = r.fatal ? `<div class="test-result fail">${esc(r.fatal)}</div>` : `<div class="test-result ${r.passed === r.total ? "pass" : "fail"}">${r.passed}/${r.total} tests passed</div>`;
      };
    } else {
      ans.value = it.answer || "";
      langToggle(ans, el.querySelector("#mic"));
    }
    ans.focus();
    const save = () => (it.answer = ans.value);
    const timerEl = el.querySelector("#timer");
    const t0 = Date.now();
    timer = setInterval(() => {
      left = it.sec - (Date.now() - t0) / 1000;
      timerEl.textContent = left >= 0 ? fmtTime(left) : "+" + fmtTime(-left);
      timerEl.classList.toggle("low", left < 20);
    }, 500);
    const go = (skip) => {
      save();
      it.timeUsed = Math.round((Date.now() - t0) / 1000);
      if (skip) it.answer = "";
      ask(session, idx + 1);
    };
    el.querySelector("#next").onclick = () => go(false);
    el.querySelector("#skip").onclick = () => go(true);
    el.querySelector("#quit").onclick = () => {
      save();
      session.items = session.items.slice(0, idx + 1);
      finish(session);
    };
  };

  const finish = async (session) => {
    stopTimer();
    const answered = session.items.filter((it) => (it.answer || "").trim());
    el.innerHTML = `
    <div class="page-head"><h1>📋 סיכום הסימולציה</h1><p>${esc(session.label)} · ${answered.length}/${session.items.length} שאלות נענו · ${fmtTime((Date.now() - session.startedAt) / 1000)} דקות</p></div>
    <div id="overall"></div>
    <div id="items"></div>
    <div class="row mt"><button class="btn" id="again">🔁 סימולציה חדשה</button><a class="btn secondary" href="#/interview">🤖 נסה ראיון AI דינמי</a></div>`;
    el.querySelector("#again").onclick = setup;
    const itemsEl = el.querySelector("#items");
    const blocks = session.items.map((it, i) => {
      const title = it.coding ? `💻 ${it.problem.title}` : it.q.q;
      const ref = it.coding ? it.problem.solution[it.lang || "js"] : it.q.a;
      const div = document.createElement("div");
      div.className = "card";
      div.innerHTML = `
        <div class="row between"><h3>${i + 1}. ${esc(title)}</h3><span class="muted small">${esc(it.stage)} · ${it.timeUsed != null ? fmtTime(it.timeUsed) : ""}</span></div>
        <details ${it.answer ? "" : "open"}><summary>התשובה שלך</summary>${it.answer ? (it.coding ? `<pre><code>${esc(it.answer)}</code></pre>` : `<p style="white-space:pre-wrap">${esc(it.answer)}</p>`) : `<p class="muted">לא נענתה</p>`}</details>
        ${it.testResult && !it.testResult.fatal ? `<div class="chip">${it.testResult.passed}/${it.testResult.total} tests</div>` : ""}
        <div class="grade-area mt"></div>
        <details><summary>תשובת מודל / פתרון</summary><div class="answer">${it.coding ? `<pre><code>${esc(ref)}</code></pre><p class="muted">${esc(it.problem.complexity)}</p>` : md(ref)}</div></details>
        ${hasKey() ? "" : `<div class="row mt self"><span class="muted small">דירוג עצמי:</span>${[1, 2, 3, 4, 5].map((n) => `<button class="btn small secondary" data-self="${n}">${n}</button>`).join("")}</div>`}`;
      itemsEl.appendChild(div);
      return { it, div };
    });

    const overall = el.querySelector("#overall");
    if (!hasKey()) {
      const selfScores = {};
      const update = () => {
        const vals = Object.values(selfScores);
        const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length) * 2 : null;
        overall.innerHTML = `<div class="callout">דרג את עצמך (1-5) מול תשובת המודל. ${avg != null ? `ציון עצמי: <strong>${avg.toFixed(1)}/10</strong>` : ""} · עם <a href="#/settings">מפתח API</a> תקבל ציון וביקורת אמיתיים.</div>`;
        if (vals.length === blocks.length) store.addSession({ kind: session.label + " (דירוג עצמי)", track: store.settings().track, score: Number(avg.toFixed(1)) });
      };
      blocks.forEach(({ div }, i) =>
        div.querySelectorAll("[data-self]").forEach((b) =>
          b.addEventListener("click", () => {
            selfScores[i] = Number(b.dataset.self);
            div.querySelectorAll("[data-self]").forEach((x) => (x.className = "btn small secondary"));
            b.className = "btn small";
            update();
          })
        )
      );
      update();
      return;
    }

    overall.innerHTML = `<div class="card"><span class="spinner"></span> המראיין עובר על התשובות שלך…</div>`;
    const grades = new Array(blocks.length).fill(null);
    // grade with limited concurrency
    let next = 0;
    const worker = async () => {
      while (next < blocks.length) {
        const i = next++;
        const { it, div } = blocks[i];
        const area = div.querySelector(".grade-area");
        if (!(it.answer || "").trim()) {
          grades[i] = { score: 0, verdict: "no_hire", summary: "לא נענתה." };
          area.innerHTML = `<div class="chip hard">0/10 — לא נענתה</div>`;
          continue;
        }
        area.innerHTML = `<span class="spinner"></span> בודק…`;
        try {
          const g = await gradeAnswer(
            it.coding
              ? {
                  question: `Live coding problem: ${it.problem.title}\n${it.problem.desc}`,
                  modelAnswer: `Reference solution (${it.problem.complexity}):\n${it.problem.solution[it.lang || "js"]}\nTest result of candidate: ${it.testResult ? (it.testResult.fatal ? it.testResult.fatal : `${it.testResult.passed}/${it.testResult.total} passed`) : "not run"}`,
                  answer: it.answer,
                  kind: "coding (judge correctness, complexity, code quality, edge cases)",
                }
              : { question: it.q.q, modelAnswer: it.q.a, answer: it.answer, kind: it.q.type }
          );
          grades[i] = g;
          area.innerHTML = renderGrade(g);
          if (!it.coding) store.setQ(it.q.id, { lastScore: g.score, status: g.score >= 8 ? "known" : g.score <= 5 ? "review" : store.q(it.q.id).status });
        } catch (e) {
          area.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`;
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);

    const valid = grades.filter(Boolean);
    const avg = valid.length ? valid.reduce((a, g) => a + g.score, 0) / valid.length : 0;
    try {
      const summary = await askJSON({
        system: `You are the hiring manager summarizing a mock interview. ${candidateContext()} Write in ${feedbackLang()}.`,
        prompt: `Interview type: ${session.label}\nPer-question results:\n${blocks
          .map(({ it }, i) => `${i + 1}. [${it.stage}] ${it.coding ? it.problem.title : it.q.q}\n   score: ${grades[i]?.score ?? "n/a"} — ${grades[i]?.summary ?? ""}`)
          .join("\n")}\n\nGive an overall hiring decision for a JUNIOR candidate, the top 3 strengths, the top 3 things to practice next (concrete and actionable, referencing topics), and a short motivating closing line.`,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            decision: { type: "string", enum: ["strong_hire", "hire", "borderline", "no_hire"] },
            headline: { type: "string" },
            strengths: { type: "array", items: { type: "string" } },
            practice_next: { type: "array", items: { type: "string" } },
            closing: { type: "string" },
          },
          required: ["decision", "headline", "strengths", "practice_next", "closing"],
        },
      });
      overall.innerHTML = `
      <div class="card">
        <div class="row between"><h2>ציון כולל: ${avg.toFixed(1)}/10</h2><span class="chip">${{ strong_hire: "🟢 Strong hire", hire: "🟢 Hire", borderline: "🟡 Borderline", no_hire: "🔴 No hire" }[summary.decision]}</span></div>
        <p><strong>${esc(summary.headline)}</strong></p>
        <div class="grid cols-2">
          <div><h4>✅ חוזקות</h4><ul>${summary.strengths.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
          <div><h4>🎯 לתרגל הלאה</h4><ul>${summary.practice_next.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
        </div>
        <p class="muted">${esc(summary.closing)}</p>
      </div>`;
    } catch (e) {
      overall.innerHTML = `<div class="card"><h2>ציון כולל: ${avg.toFixed(1)}/10</h2><div class="callout bad">${esc(e.message)}</div></div>`;
    }
    store.addSession({ kind: session.label, track: store.settings().track, score: Number(avg.toFixed(1)) });
  };

  setup();
  return stopTimer;
}

export function tabKey(e) {
  if (e.key !== "Tab") return;
  e.preventDefault();
  const ta = e.target;
  const s = ta.selectionStart;
  ta.value = ta.value.slice(0, s) + "  " + ta.value.slice(ta.selectionEnd);
  ta.selectionStart = ta.selectionEnd = s + 2;
}
