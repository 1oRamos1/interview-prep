import { store } from "../lib/store.js";
import { esc, md, aiBox, noKeyCallout, langToggle, renderGrade } from "../lib/ui.js";
import { hasKey, streamChat, askJSON, candidateContext, feedbackLang, gradeAnswer } from "../lib/ai.js";

const SYS = () => `You are an expert career coach and senior engineer who has hired many junior developers in Israeli tech companies. ${candidateContext()} Write in ${feedbackLang()} using clear markdown. Be specific, honest and actionable — no generic filler.`;

const TOOLS = [
  {
    id: "cv",
    icon: "📄",
    title: "ביקורת קורות חיים",
    desc: "הדבק את טקסט קורות החיים (ואופציונלית משרה) — קבל ציון, בעיות, ניסוחים משופרים והתאמה ל-ATS.",
    fields: [
      { id: "cv", label: "טקסט קורות החיים", type: "textarea", rows: 12, required: true },
      { id: "jd", label: "תיאור משרה (אופציונלי — להתאמה ממוקדת)", type: "textarea", rows: 5 },
    ],
    prompt: (v) => `Review this junior developer CV${v.jd ? " against the job description" : ""}.
<cv>
${v.cv}
</cv>
${v.jd ? `<job_description>\n${v.jd}\n</job_description>` : ""}
Give:
1. "ציון: X/10" and a one-paragraph first impression (what a recruiter sees in 7 seconds).
2. Top problems, ordered by impact.
3. Rewrite the 3-5 weakest bullet points into strong, measurable, action-verb bullets (keep the CV language — usually English).
4. Projects section: how to present projects to compensate for no industry experience.
5. ${v.jd ? "Keyword/ATS match vs the job description: missing keywords and where to add them honestly." : "Keywords that Israeli recruiters for this track look for and whether they appear."}
6. Formatting checklist (one page, links to GitHub/LinkedIn, no photo/ID number/marital status needed, etc.).`,
  },
  {
    id: "pitch",
    icon: "🎤",
    title: 'בונה "ספר על עצמך"',
    desc: "הפיץ' של 60-90 שניות — השאלה הראשונה כמעט בכל ראיון. בעברית ובאנגלית.",
    fields: [
      { id: "bg", label: "רקע: תואר, מוסד, שנה, צבא/עבודות רלוונטיות", type: "textarea", rows: 3, required: true },
      { id: "proj", label: "1-3 פרויקטים בולטים (מה, טכנולוגיות, תוצאה)", type: "textarea", rows: 4, required: true },
      { id: "target", label: "משרת יעד / חברה (אופציונלי)", type: "text" },
      { id: "extra", label: "משהו ייחודי עליך (אופציונלי)", type: "text" },
    ],
    prompt: (v) => `Build a "tell me about yourself" pitch for this candidate.
Background: ${v.bg}
Projects: ${v.proj}
Target role/company: ${v.target || "(general)"}
Unique: ${v.extra || "-"}
Produce: (1) a 60-90 second spoken pitch in natural Hebrew (Present -> Past -> Future structure, first person, not robotic), (2) the same pitch in English, (3) a 30-second short version, (4) 3 follow-up questions the interviewer will likely ask based on this pitch, with tips for answering. Don't invent achievements — use placeholders like [מספר] where numbers are missing.`,
  },
  {
    id: "homework",
    icon: "📦",
    title: "Review למבחן בית",
    desc: "הדבק את דרישות המטלה ואת הקוד / README — קבל ביקורת כמו של המראיין שיבדוק אותו.",
    fields: [
      { id: "task", label: "דרישות המטלה", type: "textarea", rows: 5, required: true },
      { id: "code", label: "הקוד (אפשר כמה קבצים — ציין שם קובץ מעל כל אחד) + README", type: "textarea", rows: 16, required: true, code: true },
    ],
    prompt: (v) => `You are the engineer who will review this home assignment from a junior candidate.
<assignment>
${v.task}
</assignment>
<submission>
${v.code}
</submission>
Review like a real Israeli tech-company reviewer:
1. "ציון: X/10" and pass / borderline / fail with reasoning.
2. Requirements coverage — what's missing or misread.
3. Bugs and correctness issues (be concrete: file/function, why, fix).
4. Architecture & structure, error handling, validation, security.
5. Tests: what exists, what critical tests are missing (give 2-3 example test names).
6. DX: README, how to run (docker compose?), config/env, git hygiene.
7. Quick wins to do before submitting (ordered by impact/effort).
8. Questions the interviewer will ask in the follow-up meeting about this code, and suggested answers.`,
  },
  {
    id: "star",
    icon: "⭐",
    title: "בונה סיפורי STAR",
    desc: "כתוב סיפור גולמי מפרויקט/צבא/עבודה — קבל אותו כתשובת STAR חדה, ולאילו שאלות הוא מתאים.",
    fields: [
      { id: "story", label: "הסיפור במילים שלך (גם אם מבולגן)", type: "textarea", rows: 8, required: true, mic: true },
      { id: "q", label: "לאיזו שאלה? (אופציונלי, למשל: ספר על קונפליקט)", type: "text" },
    ],
    prompt: (v) => `Turn this raw story into a strong behavioral interview answer.
Story: """${v.story}"""
Target question: ${v.q || "(suggest the best fits)"}
Give: (1) a STAR version in spoken Hebrew, ~1.5-2 minutes, first person, emphasizing "I" actions and a measurable result, (2) what's weak or missing in the raw story and what details to add (ask me for them), (3) a list of 4-6 common behavioral questions this story can answer and how to angle it for each, (4) one possible follow-up question and how to handle it.`,
  },
  {
    id: "company",
    icon: "🏢",
    title: "הכנה לראיון בחברה ספציפית",
    desc: "שם חברה + תיאור משרה → שאלות צפויות, נושאים לחזור עליהם, מה לחקור ושאלות לשאול.",
    fields: [
      { id: "company", label: "שם החברה + מה ידוע לך עליה", type: "text", required: true },
      { id: "jd", label: "תיאור המשרה", type: "textarea", rows: 8, required: true },
      { id: "stage", label: "שלב הראיון (למשל: ראיון טכני ראשון עם ראש צוות)", type: "text" },
    ],
    prompt: (v) => `Prepare me for an interview.
Company: ${v.company}
Stage: ${v.stage || "unknown"}
<job_description>
${v.jd}
</job_description>
Give: (1) what the role really needs (decode the JD: must-have vs nice-to-have), (2) the 12 most likely technical questions for this stack with 1-2 line answer pointers, (3) 2 likely coding/home-assignment themes, (4) a likely system design or "case" question, (5) behavioral questions tailored to this company type, (6) what to research about the company before the interview (be explicit that your knowledge of the specific company may be outdated — tell me what to verify), (7) 5 smart questions to ask the interviewer, (8) a 2-day cram plan.`,
  },
  {
    id: "network",
    icon: "🤝",
    title: "הודעת נטוורקינג / חבר מביא חבר",
    desc: "בישראל רוב הגיוסים לג'וניורים עוברים דרך הפניות. כתוב הודעת לינקדאין קצרה ואישית.",
    fields: [
      { id: "to", label: "למי? (תפקיד, קשר משותף: אותה אוניברסיטה/יחידה/מכר)", type: "text", required: true },
      { id: "job", label: "המשרה / החברה", type: "text", required: true },
      { id: "me", label: "2-3 משפטים עליך", type: "textarea", rows: 3, required: true },
    ],
    prompt: (v) => `Write LinkedIn outreach messages for a junior developer asking for a referral or a short chat.
Recipient: ${v.to}
Job/company: ${v.job}
About me: ${v.me}
Give 3 variants in Hebrew (short connection-request note under 300 characters, a direct message, and a follow-up after a week of no answer) and 1 in English. Keep them human, specific, respectful of the person's time, with a clear small ask. Add 5 tips for networking as a junior in Israel.`,
  },
  {
    id: "mentor",
    icon: "🧑‍🏫",
    title: "שאל את המנטור",
    desc: "כל שאלה על ראיונות, נושא טכני שלא הבנת, תכנון קריירה — שיחה חופשית.",
    chat: true,
  },
  {
    id: "generate",
    icon: "✨",
    title: "מחולל שאלות חדשות",
    desc: "בחר נושא — ה-AI ייצר שאלות ראיון חדשות עם תשובות, ותוכל לענות ולקבל ציון.",
    generator: true,
  },
];

export function render(el, [toolId]) {
  const current = TOOLS.find((t) => t.id === toolId) || TOOLS[0];
  el.innerHTML = `
  <div class="page-head"><h1>🛠️ כלי AI להכנה</h1><p>כלים שמבוססים על Claude — דורשים מפתח API (בהגדרות).</p></div>
  ${hasKey() ? "" : noKeyCallout()}
  <div class="tabs">${TOOLS.map((t) => `<a class="tab ${t.id === current.id ? "on" : ""}" href="#/tools/${t.id}" style="text-decoration:none">${t.icon} ${esc(t.title)}</a>`).join("")}</div>
  <div id="tool"></div>`;
  const box = el.querySelector("#tool");
  if (current.chat) return mentor(box, current);
  if (current.generator) return generator(box, current);
  form(box, current);
}

function form(el, tool) {
  el.innerHTML = `
  <div class="card">
    <h3>${tool.icon} ${esc(tool.title)}</h3>
    <p class="muted">${esc(tool.desc)}</p>
    ${tool.fields
      .map(
        (f) => `<div class="field"><label>${esc(f.label)}${f.required ? " *" : ""}</label>
        ${f.type === "textarea" ? `<textarea id="f-${f.id}" rows="${f.rows || 4}" class="${f.code ? "code" : ""}" style="${f.code ? "min-height:300px" : ""}"></textarea>` : `<input type="text" id="f-${f.id}">`}
        ${f.mic ? `<div class="row mt" id="mic-${f.id}"></div>` : ""}</div>`
      )
      .join("")}
    <button class="btn ai" id="go">🤖 הפעל</button>
  </div>
  <div class="card hidden" id="out"></div>`;
  for (const f of tool.fields) if (f.mic) langToggle(el.querySelector(`#f-${f.id}`), el.querySelector(`#mic-${f.id}`));
  // keep drafts between visits
  const draftKey = `ipil:draft:${tool.id}`;
  const draft = JSON.parse(localStorage.getItem(draftKey) || "{}");
  for (const f of tool.fields) {
    const input = el.querySelector(`#f-${f.id}`);
    input.value = draft[f.id] || "";
    input.addEventListener("input", () => {
      draft[f.id] = input.value;
      localStorage.setItem(draftKey, JSON.stringify(draft));
    });
  }
  el.querySelector("#go").onclick = async () => {
    const out = el.querySelector("#out");
    out.classList.remove("hidden");
    if (!hasKey()) return (out.innerHTML = noKeyCallout());
    const v = Object.fromEntries(tool.fields.map((f) => [f.id, el.querySelector(`#f-${f.id}`).value.trim()]));
    const missing = tool.fields.filter((f) => f.required && !v[f.id]);
    if (missing.length) return (out.innerHTML = `<div class="callout warn">חסר: ${missing.map((f) => esc(f.label)).join(", ")}</div>`);
    const box = aiBox(out);
    box.loading();
    const btn = el.querySelector("#go");
    btn.disabled = true;
    try {
      await streamChat({ system: SYS(), messages: [{ role: "user", content: tool.prompt(v) }], onText: (t) => box.text(t), effort: "medium" });
    } catch (e) {
      box.error(e);
    }
    btn.disabled = false;
  };
}

function mentor(el, tool) {
  const messages = [];
  el.innerHTML = `
  <div class="card mb"><h3>${tool.icon} ${esc(tool.title)}</h3><p class="muted">${esc(tool.desc)}</p>
    <div class="row">${["מה ההבדל בין process ל-thread? תסביר כמו לחבר", "איך מתכוננים למבחן בית בשבוע?", "תן לי תוכנית לימוד RAG לשבועיים", "איך עונים על 'למה אין לך ניסיון?'"]
      .map((s) => `<span class="chip clickable" data-s="${esc(s)}">${esc(s)}</span>`)
      .join("")}</div></div>
  <div class="chat" id="chat"></div>
  <div class="card"><textarea id="in" placeholder="שאל כל דבר… (Ctrl+Enter)"></textarea><div class="row between mt"><div class="row" id="mic"></div><button class="btn" id="send">שלח</button></div></div>`;
  const chat = el.querySelector("#chat");
  const input = el.querySelector("#in");
  langToggle(input, el.querySelector("#mic"));
  const add = (role, html) => {
    const d = document.createElement("div");
    d.className = `msg ${role}`;
    d.innerHTML = `<div class="who">${role === "user" ? "אתה" : "המנטור"}</div><div class="body ai-output">${html}</div>`;
    chat.appendChild(d);
    d.scrollIntoView({ block: "end", behavior: "smooth" });
    return d.querySelector(".body");
  };
  const send = async (text) => {
    if (!text.trim()) return;
    if (!hasKey()) return add("assistant", noKeyCallout());
    add("user", esc(text).replace(/\n/g, "<br>"));
    input.value = "";
    messages.push({ role: "user", content: text });
    const body = add("assistant", `<span class="spinner"></span>`);
    el.querySelector("#send").disabled = true;
    try {
      const final = await streamChat({
        system: `${SYS()} You are a friendly mentor in an ongoing chat. Keep answers focused; use examples and code when useful.`,
        messages,
        onText: (t) => (body.innerHTML = md(t)),
        effort: "medium",
      });
      messages.push({ role: "assistant", content: final.content });
    } catch (e) {
      body.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`;
      messages.pop();
    }
    el.querySelector("#send").disabled = false;
  };
  el.querySelector("#send").onclick = () => send(input.value);
  input.addEventListener("keydown", (e) => e.key === "Enter" && (e.ctrlKey || e.metaKey) && send(input.value));
  el.querySelectorAll("[data-s]").forEach((c) => (c.onclick = () => send(c.dataset.s)));
}

function generator(el, tool) {
  el.innerHTML = `
  <div class="card">
    <h3>${tool.icon} ${esc(tool.title)}</h3><p class="muted">${esc(tool.desc)}</p>
    <div class="grid cols-3">
      <div class="field"><label>נושא</label><input type="text" id="topic" placeholder="למשל: Kafka, React hooks, SQL indexes, LLM evals, Spring"></div>
      <div class="field"><label>סוג</label><select id="kind"><option value="theory">עיוני</option><option value="coding">קוד / SQL</option><option value="design">System Design</option><option value="behavioral">התנהגותי</option><option value="mixed">מעורב</option></select></div>
      <div class="field"><label>רמה</label><select id="lvl"><option value="easy">קל</option><option value="medium" selected>בינוני</option><option value="hard">קשה</option></select></div>
    </div>
    <div class="field"><label>כמה שאלות</label><select id="n" style="width:auto"><option>3</option><option selected>5</option><option>8</option></select></div>
    <button class="btn ai" id="go">✨ צור שאלות</button>
  </div>
  <div id="gen"></div>`;
  el.querySelector("#go").onclick = async () => {
    const out = el.querySelector("#gen");
    if (!hasKey()) return (out.innerHTML = noKeyCallout());
    const topic = el.querySelector("#topic").value.trim() || "general junior " + store.settings().track + " interview topics";
    out.innerHTML = `<div class="card"><span class="spinner"></span> מייצר שאלות…</div>`;
    try {
      const res = await askJSON({
        system: SYS(),
        prompt: `Generate ${el.querySelector("#n").value} realistic interview questions that Israeli companies ask junior candidates.
Topic: ${topic}
Type: ${el.querySelector("#kind").value}
Difficulty: ${el.querySelector("#lvl").value}
Questions in Hebrew (technical terms in English). Each with a complete model answer (markdown, concise but thorough, code if relevant), a hint, and 2 follow-up questions. Avoid trivia; prefer questions that test understanding.`,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  question: { type: "string" },
                  hint: { type: "string" },
                  answer: { type: "string" },
                  follow_ups: { type: "array", items: { type: "string" } },
                },
                required: ["question", "hint", "answer", "follow_ups"],
              },
            },
          },
          required: ["questions"],
        },
      });
      out.innerHTML = "";
      res.questions.forEach((q, i) => {
        const card = document.createElement("div");
        card.className = "card";
        card.innerHTML = `
          <h3>${i + 1}. ${esc(q.question)}</h3>
          <div class="callout">💡 ${esc(q.hint)}</div>
          <textarea class="ans" placeholder="התשובה שלך…"></textarea>
          <div class="row mt"><button class="btn ai small grade">🤖 ציון</button><button class="btn secondary small show">👁️ תשובה</button></div>
          <div class="g mt"></div>
          <div class="answer hidden mt">${md(q.answer)}<h4>שאלות המשך</h4><ul>${q.follow_ups.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></div>`;
        card.querySelector(".show").onclick = () => card.querySelector(".answer").classList.toggle("hidden");
        card.querySelector(".grade").onclick = async () => {
          const g = card.querySelector(".g");
          const a = card.querySelector(".ans").value;
          if (!a.trim()) return (g.innerHTML = `<div class="callout warn">כתוב תשובה קודם</div>`);
          g.innerHTML = `<span class="spinner"></span>`;
          try {
            g.innerHTML = renderGrade(await gradeAnswer({ question: q.question, modelAnswer: q.answer, answer: a, kind: el.querySelector("#kind").value }));
          } catch (e) {
            g.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`;
          }
        };
        out.appendChild(card);
      });
    } catch (e) {
      out.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`;
    }
  };
}

