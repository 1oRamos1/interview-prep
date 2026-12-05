import { store } from "../lib/store.js";
import { esc, md, langToggle, noKeyCallout } from "../lib/ui.js";
import { hasKey, streamChat, candidateContext, feedbackLang, TRACK_LABEL, textOf } from "../lib/ai.js";

const TYPES = {
  technical: "Technical interview with a team lead: CS fundamentals, backend/web, databases, the candidate's language, plus one small coding or code-reading question described in words",
  coding: "Live-coding interview: one or two algorithmic problems; the candidate explains the approach and writes code in the chat; you probe complexity and edge cases",
  design: "Junior-level system design interview: one design problem, drive requirements -> API -> data model -> high-level architecture -> one deep dive",
  ai: "AI Solutions Engineer interview: LLM fundamentals, RAG, agents/tool use, evaluation, cost/latency, prompt injection, plus a customer case ('a client wants X with AI — how would you build it?')",
  behavioral: "Manager / culture-fit interview: STAR behavioral questions, motivation, teamwork, conflict, failure, learning, use of AI tools",
  homework: "Home-assignment review interview: ask the candidate to describe a service they built (or their home assignment), then challenge their design decisions, testing, error handling, and ask how they'd extend it",
  hr: "Recruiter/HR screen: tell me about yourself, why us, salary expectations, availability, other processes",
  mixed: "Full realistic loop compressed: intro, project deep-dive, technical theory, a coding question, a mini design question, and behavioral",
};
const TYPE_HE = {
  technical: "⚙️ טכני (ראש צוות)",
  coding: "💻 קוד חי",
  design: "🏗️ System Design",
  ai: "🤖 AI Solutions",
  behavioral: "🗣️ התנהגותי / מנהל",
  homework: "📦 הגנה על מבחן בית / פרויקט",
  hr: "📞 סינון HR",
  mixed: "🎬 משולב מלא",
};
const COMPANY = {
  startup: "a fast-moving Israeli startup (Series A-B, ~50 people, informal, pragmatic, values ownership)",
  product: "a mid-size Israeli product company (like a well-known SaaS unicorn, structured process)",
  enterprise: "a large Israeli enterprise / bank / defense-tech company (formal, Java/.NET, values fundamentals)",
  bigtech: "an Israeli R&D center of a global big-tech company (structured, high bar on algorithms and design)",
};
const COMPANY_HE = { startup: "סטארטאפ", product: "חברת מוצר", enterprise: "אנטרפרייז / בנק", bigtech: "Big Tech" };

export function render(el) {
  if (!hasKey()) {
    el.innerHTML = `<div class="page-head"><h1>🤖 ראיון AI דינמי</h1><p>מראיין AI ששואל, מקשיב, שואל שאלות המשך ומתאים את הקושי — ובסוף נותן דו"ח מפורט.</p></div>${noKeyCallout()}`;
    return;
  }
  let controller = null;
  const s = store.settings();

  const setup = () => {
    el.innerHTML = `
    <div class="page-head"><h1>🤖 ראיון AI דינמי</h1><p>מראיין AI אמיתי: שואל שאלה אחת בכל פעם, חופר בשאלות המשך לפי התשובות שלך, מתאים קושי — ובסוף נותן דו"ח מפורט עם ציונים.</p></div>
    <div class="card">
      <div class="grid cols-2">
        <div class="field"><label>סוג הראיון</label><select id="type">${Object.entries(TYPE_HE).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
        <div class="field"><label>מסלול</label><select id="track">${Object.entries(TRACK_LABEL).map(([k, v]) => `<option value="${k}" ${k === s.track ? "selected" : ""}>${v}</option>`).join("")}</select></div>
        <div class="field"><label>סוג חברה</label><select id="company">${Object.entries(COMPANY_HE).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></div>
        <div class="field"><label>רמת קושי</label><select id="level"><option value="friendly">ידידותי (מתחיל)</option><option value="realistic" selected>ריאלי</option><option value="tough">קשוח (מראיין חופר)</option></select></div>
        <div class="field"><label>אורך</label><select id="len"><option value="4">קצר (~4 שאלות)</option><option value="7" selected>רגיל (~7 שאלות)</option><option value="12">ארוך (~12 שאלות)</option></select></div>
        <div class="field"><label>מצב</label><select id="mode"><option value="real">ריאלי — משוב רק בסוף</option><option value="coach">מאמן — משוב קצר אחרי כל תשובה</option></select></div>
      </div>
      <div class="field"><label>נושאים לכיסוי (אופציונלי)</label><input type="text" id="topics" placeholder="למשל: Redis, אינדקסים ב-DB, RAG" value="${esc(sessionStorage.getItem("ipil:interviewTopics") || "")}"></div>
      <details><summary>➕ התאמה למשרה ספציפית (מומלץ!)</summary>
        <div class="field mt"><label>תיאור המשרה (הדבק מלינקדאין / אתר החברה)</label><textarea id="jd" placeholder="Junior Backend Engineer — Python, FastAPI, PostgreSQL, AWS..."></textarea></div>
        <div class="field"><label>קורות החיים / פרויקטים שלך (טקסט) — המראיין ישאל עליהם</label><textarea id="cv" placeholder="הדבק כאן טקסט מקורות החיים"></textarea></div>
      </details>
      <button class="btn ai mt" id="go">🎙️ התחל ראיון</button>
    </div>`;
    el.querySelector("#go").onclick = () => {
      const cfg = {
        type: el.querySelector("#type").value,
        track: el.querySelector("#track").value,
        company: el.querySelector("#company").value,
        level: el.querySelector("#level").value,
        len: Number(el.querySelector("#len").value),
        mode: el.querySelector("#mode").value,
        jd: el.querySelector("#jd").value.trim(),
        cv: el.querySelector("#cv").value.trim(),
        topics: el.querySelector("#topics").value.trim(),
      };
      sessionStorage.removeItem("ipil:interviewTopics");
      chat(cfg);
    };
  };

  const systemPrompt = (cfg) => `You are an experienced interviewer at ${COMPANY[cfg.company]}, interviewing a candidate for a ${TRACK_LABEL[cfg.track]} position.
${candidateContext()}

Interview format: ${TYPES[cfg.type]}.
Difficulty: ${{ friendly: "friendly and encouraging, start easy and give gentle nudges", realistic: "realistic for a junior hire in Israel in 2026", tough: "demanding: dig deep with follow-ups, challenge vague answers, ask 'why' and 'what if it scales 100x'" }[cfg.level]}.
Planned length: about ${cfg.len} main questions (follow-ups don't count).
${cfg.topics ? `Focus your questions on these topics (one main question per topic where possible): ${cfg.topics}.` : ""}
${cfg.jd ? `\nJob description:\n<job_description>\n${cfg.jd}\n</job_description>\nTailor questions to this role's stack and responsibilities.` : ""}
${cfg.cv ? `\nCandidate CV / projects:\n<cv>\n${cfg.cv}\n</cv>\nAsk about specific items from it where natural.` : ""}

How to run the interview:
- Conduct it in ${feedbackLang()}, in a natural spoken style, like a real Israeli interviewer (direct, friendly, not formal).
- Ask ONE question at a time and then stop and wait. Keep each turn short (2-6 sentences); no long lectures.
- Adapt: if an answer is strong, go deeper or harder; if weak or vague, ask a targeted follow-up or simplify. Probe "why", trade-offs, edge cases, and real experience.
- For coding questions, describe the problem clearly with an example, let the candidate write code in the chat, then ask about complexity and edge cases.
- ${cfg.mode === "coach" ? "COACH MODE: after each candidate answer, first give 1-3 lines of honest feedback prefixed with '💬 משוב:' (what was good / what was missing), then continue with the next question." : "REALISTIC MODE: do not give feedback or correct answers during the interview; react like a real interviewer (brief neutral acknowledgements), only hint if the candidate explicitly asks for a hint."}
- If the candidate writes "(רמז)" or asks for a hint, give a small hint without revealing the full answer.
- Never answer your own questions. Never break character unless asked for the final evaluation.
- After about ${cfg.len} main questions, ask the candidate if they have questions for you, answer briefly as the company, then say the interview is over and tell them to press "סיום וקבלת משוב".
Start now: greet the candidate briefly, introduce yourself with a plausible Israeli name and role, and ask the first question.`;

  const chat = (cfg) => {
    const messages = [{ role: "user", content: "(המועמד נכנס לחדר / לזום. התחל את הראיון.)" }];
    const visible = []; // {role, text}
    el.innerHTML = `
    <div class="row between mb">
      <h2>🎙️ ${TYPE_HE[cfg.type]} · ${COMPANY_HE[cfg.company]}</h2>
      <div class="row"><button class="btn secondary small" id="restart">↺ ראיון חדש</button><button class="btn good" id="end">🏁 סיום וקבלת משוב</button></div>
    </div>
    <div class="chat" id="chat"></div>
    <div class="card" id="composer">
      <textarea id="input" placeholder="התשובה שלך… (Ctrl+Enter לשליחה)"></textarea>
      <div class="row between mt">
        <div class="row" id="mic"></div>
        <div class="row"><button class="btn ghost small" id="hint">💡 בקש רמז</button><button class="btn" id="send">שלח ↵</button></div>
      </div>
    </div>
    <div id="report"></div>`;
    const chatEl = el.querySelector("#chat");
    const input = el.querySelector("#input");
    langToggle(input, el.querySelector("#mic"));

    const drawMsg = (role, text) => {
      const div = document.createElement("div");
      div.className = `msg ${role}`;
      div.innerHTML = `<div class="who">${role === "user" ? "אתה" : "המראיין"}</div><div class="body ai-output">${role === "user" ? esc(text).replace(/\n/g, "<br>") : md(text)}</div>`;
      chatEl.appendChild(div);
      div.scrollIntoView({ behavior: "smooth", block: "end" });
      return div.querySelector(".body");
    };

    const busy = (b) => {
      for (const id of ["#send", "#hint", "#end"]) el.querySelector(id).disabled = b;
    };

    const turn = async () => {
      busy(true);
      const body = drawMsg("assistant", "");
      body.innerHTML = `<span class="spinner"></span>`;
      controller = new AbortController();
      try {
        const final = await streamChat({
          system: systemPrompt(cfg),
          messages,
          onText: (t) => (body.innerHTML = md(t)),
          effort: "low",
          signal: controller.signal,
        });
        // keep the assistant content unchanged for the next request
        messages.push({ role: "assistant", content: final.content });
        visible.push({ role: "interviewer", text: textOf(final) });
      } catch (e) {
        body.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`;
        messages.pop(); // let the user retry their last message
      }
      busy(false);
      input.focus();
    };

    const send = (text) => {
      if (!text.trim()) return;
      drawMsg("user", text);
      messages.push({ role: "user", content: text });
      visible.push({ role: "candidate", text });
      input.value = "";
      turn();
    };

    el.querySelector("#send").onclick = () => send(input.value);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) send(input.value);
    });
    el.querySelector("#hint").onclick = () => send("(רמז) אני קצת תקוע — אפשר רמז קטן?");
    el.querySelector("#restart").onclick = () => {
      controller?.abort();
      setup();
    };
    el.querySelector("#end").onclick = async () => {
      if (visible.filter((v) => v.role === "candidate").length === 0) return;
      el.querySelector("#composer").classList.add("hidden");
      busy(true);
      const rep = el.querySelector("#report");
      rep.innerHTML = `<div class="card"><span class="spinner"></span> מכין דו"ח משוב מפורט…</div>`;
      const transcript = visible.map((v) => `${v.role === "candidate" ? "CANDIDATE" : "INTERVIEWER"}: ${v.text}`).join("\n\n");
      try {
        let text = "";
        await streamChat({
          system: `You are a senior hiring manager and interview coach. ${candidateContext()} Write in ${feedbackLang()}, using markdown.`,
          messages: [
            {
              role: "user",
              content: `Here is the transcript of a mock ${TYPE_HE[cfg.type]} interview for a ${TRACK_LABEL[cfg.track]} role at ${COMPANY[cfg.company]}:\n\n<transcript>\n${transcript}\n</transcript>\n\nWrite an honest, specific evaluation report:\n1. **Overall score (0-10)** and a hiring decision (Strong hire / Hire / Borderline / No hire) for a junior — on the first line as: "ציון: X/10 — <decision>".\n2. A table scoring: technical knowledge, problem solving, communication & structure, depth/trade-offs, culture fit (each 1-5 with one-line justification).\n3. For each main question: what was good, what was missing, and a better way to answer (short).\n4. Red flags an interviewer might have noticed.\n5. A concrete 1-week practice plan based on the gaps.\nQuote the candidate's words when useful. Be encouraging but don't inflate.`,
            },
          ],
          onText: (t) => {
            text = t;
            rep.innerHTML = `<div class="card ai-output">${md(t)}</div>`;
          },
          effort: "medium",
        });
        const m = text.match(/(\d+(?:\.\d+)?)\s*\/\s*10/);
        store.addSession({ kind: "ראיון AI · " + TYPE_HE[cfg.type], track: cfg.track, score: m ? Number(m[1]) : null });
        rep.insertAdjacentHTML("beforeend", `<div class="row mt"><button class="btn" id="again">🎙️ ראיון נוסף</button></div>`);
        rep.querySelector("#again").onclick = setup;
      } catch (e) {
        rep.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`;
        el.querySelector("#composer").classList.remove("hidden");
      }
      busy(false);
    };

    turn();
  };

  setup();
  return () => controller?.abort();
}
