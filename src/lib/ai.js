// Claude API wrapper. The user's own API key is used directly from the browser
// (dangerouslyAllowBrowser) — the key never leaves the user's machine except to api.anthropic.com.
import Anthropic from "@anthropic-ai/sdk";
import { store } from "./store.js";

export const MODELS = [
  { id: "claude-opus-5-5", label: "Claude Opus 5.5 — הכי חכם (מומלץ)", fallback: true },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 — מהיר וזול יותר", fallback: true },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 — הכי זול ומהיר", fallback: false },
];

export function hasKey() {
  return !!store.settings().apiKey?.trim();
}

let cached = { key: null, client: null };
function client() {
  const key = store.settings().apiKey.trim();
  if (!key) throw new AIError("לא הוגדר מפתח API. היכנס להגדרות והדבק מפתח מ-console.anthropic.com");
  if (cached.key !== key) cached = { key, client: new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true }) };
  return cached.client;
}

export class AIError extends Error {}

function friendly(err) {
  if (err instanceof AIError) return err;
  if (err instanceof Anthropic.AuthenticationError) return new AIError("המפתח לא תקין (401). בדוק אותו בהגדרות.");
  if (err instanceof Anthropic.PermissionDeniedError) return new AIError("אין הרשאה למודל הזה עם המפתח שלך (403). נסה מודל אחר בהגדרות.");
  if (err instanceof Anthropic.NotFoundError) return new AIError("המודל לא נמצא (404). בחר מודל אחר בהגדרות.");
  if (err instanceof Anthropic.RateLimitError) return new AIError("חרגת ממגבלת הקצב או שנגמר הקרדיט (429). נסה שוב בעוד רגע.");
  if (err instanceof Anthropic.BadRequestError) return new AIError("הבקשה נדחתה (400): " + (err.message || ""));
  if (err instanceof Anthropic.APIConnectionError) return new AIError("בעיית תקשורת עם השרת. בדוק חיבור לאינטרנט.");
  if (err instanceof Anthropic.APIError) return new AIError(`שגיאת API (${err.status ?? "?"}): ${err.message}`);
  if (err?.name === "AbortError" || err instanceof Anthropic.APIUserAbortError) return new AIError("הבקשה בוטלה.");
  return new AIError(err?.message || String(err));
}

function baseParams({ system, messages, maxTokens, effort, format }) {
  const s = store.settings();
  const model = s.model || "claude-opus-5-5";
  const info = MODELS.find((m) => m.id === model);
  const params = {
    model,
    max_tokens: maxTokens ?? 16000,
    system,
    messages,
    output_config: { effort: effort || s.effort || "medium", ...(format ? { format } : {}) },
  };
  // Server-side fallback: if the model declines a request, the API retries on a fallback model
  // automatically (routing by refusal category). Not available for Haiku.
  if (info?.fallback !== false) {
    params.betas = ["server-side-fallback-2026-07-01"];
    params.fallbacks = "default";
  }
  return params;
}

export function textOf(message) {
  return (message?.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
}

/**
 * Stream a reply. onText(fullTextSoFar) is called as text arrives.
 * Returns the final message (pass message.content back unchanged in multi-turn chats).
 */
export async function streamChat({ system, messages, onText, effort, maxTokens, signal }) {
  try {
    const stream = client().beta.messages.stream(baseParams({ system, messages, effort, maxTokens: maxTokens ?? 32000 }), { signal });
    let acc = "";
    stream.on("text", (delta) => {
      acc += delta;
      onText?.(acc);
    });
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") throw new AIError("המודל סירב לבקשה הזו. נסח מחדש ונסה שוב.");
    return final;
  } catch (e) {
    throw friendly(e);
  }
}

/** Ask for a JSON object matching `schema` (structured outputs). Returns the parsed object. */
export async function askJSON({ system, prompt, schema, effort, maxTokens, signal }) {
  try {
    const stream = client().beta.messages.stream(
      baseParams({
        system,
        messages: [{ role: "user", content: prompt }],
        effort,
        maxTokens: maxTokens ?? 16000,
        format: { type: "json_schema", schema },
      }),
      { signal }
    );
    const final = await stream.finalMessage();
    if (final.stop_reason === "refusal") throw new AIError("המודל סירב לבקשה הזו.");
    if (final.stop_reason === "max_tokens") throw new AIError("התשובה נחתכה (max_tokens). נסה שוב.");
    return JSON.parse(textOf(final));
  } catch (e) {
    throw friendly(e);
  }
}

export async function testKey() {
  const final = await streamChat({
    system: "Reply with exactly: OK",
    messages: [{ role: "user", content: "ping" }],
    effort: "low",
    maxTokens: 2000,
  });
  return textOf(final);
}

export function feedbackLang() {
  return store.settings().lang === "en" ? "English" : "Hebrew (use English for technical terms, as is common in Israeli tech)";
}

export const TRACK_LABEL = {
  backend: "Junior Backend Developer",
  fullstack: "Junior Fullstack Developer",
  ai: "Junior AI Solutions Engineer / AI Engineer",
};

/** Shared context block that explains who the candidate is. */
export function candidateContext() {
  const t = store.settings().track;
  return `The candidate is a recent CS/software graduate in Israel (2026 job market) looking for a ${TRACK_LABEL[t] || TRACK_LABEL.backend} position. Israeli tech interviews are usually conducted in Hebrew with English technical terms, are direct and informal, and typically include: HR/recruiter screen, technical interview(s) (theory + live coding), a home assignment or code review, sometimes junior-level system design, and a manager/culture fit interview.`;
}

export const GRADE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    score: { type: "integer", description: "0-10" },
    verdict: { type: "string", enum: ["strong_hire", "hire", "borderline", "no_hire"] },
    summary: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    gaps: { type: "array", items: { type: "string" } },
    improved_answer: { type: "string" },
    follow_up_question: { type: "string" },
  },
  required: ["score", "verdict", "summary", "strengths", "gaps", "improved_answer", "follow_up_question"],
};

/** Grade one interview answer. */
export function gradeAnswer({ question, modelAnswer, answer, kind }) {
  return askJSON({
    system: `You are a senior engineer at an Israeli tech company interviewing junior candidates. ${candidateContext()}
Grade answers fairly for a JUNIOR level: reward correct fundamentals, clear structure, trade-off awareness and honesty about what they don't know; penalize vagueness, wrong facts and rambling.
For behavioral questions judge STAR structure, ownership, specificity, measurable results and self-awareness.
Write every text field in ${feedbackLang()}. "improved_answer" is a model answer the candidate could actually say out loud (concise, spoken style). Keep markdown simple.`,
    prompt: `Question type: ${kind}
Interview question:
"""${question}"""

${modelAnswer ? `Reference key points (for you, the grader):\n"""${modelAnswer}"""\n` : ""}
Candidate's answer:
"""${answer || "(no answer given)"}"""

Score 0-10 where 7 = a solid junior answer.`,
    schema: GRADE_SCHEMA,
    effort: "medium",
  });
}

export const IDEA_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    verdict: { type: "string", enum: ["correct", "partial", "incorrect"] },
    feedback: { type: "string" },
    complexity: { type: "string" },
    edge_cases: { type: "array", items: { type: "string" } },
    hint: { type: "string" },
    skeleton: { type: "string" },
  },
  required: ["verdict", "feedback", "complexity", "edge_cases", "hint", "skeleton"],
};

/** Check the candidate's verbal idea for an algorithm problem and build a partial-code skeleton from it. */
export function reviewIdea({ title, statement, reference, idea }) {
  return askJSON({
    system: `You are a senior engineer running a coding interview for a junior candidate. ${candidateContext()}
The candidate first explains the IDEA of their solution in words (as they would to an interviewer before coding). You:
1. Decide if the idea solves the problem correctly and efficiently enough for an interview: "correct", "partial" (right direction but a real gap: wrong complexity, missing key step or edge case), or "incorrect".
2. "feedback": short, direct, like a good interviewer. Say what is right, what is wrong or missing, and why. Do not reveal the full solution if the idea is not correct.
3. "complexity": the time/space complexity of THEIR idea (and the optimal one if theirs is worse).
4. "edge_cases": edge cases they should handle (short items).
5. "hint": if not correct, one guiding hint toward the right approach without giving it away; if correct, an empty string.
6. "skeleton": Python 3 partial code for them to complete. If the idea is correct or partial, follow THEIR approach (their data structures and steps). If incorrect, follow the correct approach. Use the same function/class signature as the reference solution. Keep the structure (signature, main loop, data structures) and replace the key logic with 2-5 "# TODO:" lines that say what is missing, without giving it away. Never output the complete solution in the skeleton.
Write feedback, complexity, edge_cases and hint in ${feedbackLang()}. Code and code comments in English.`,
    prompt: `Problem: ${title}
"""${statement}"""

Reference solution (for you only, the candidate does not see it):
"""${reference}"""

Candidate's idea:
"""${idea}"""`,
    schema: IDEA_SCHEMA,
    effort: "medium",
  });
}

export const CODE_REVIEW_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    correct: { type: "boolean" },
    score: { type: "integer", description: "0-10" },
    summary: { type: "string" },
    bugs: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    fixed_code: { type: "string" },
  },
  required: ["correct", "score", "summary", "bugs", "improvements", "fixed_code"],
};

/** Review candidate code (algorithm, SQL or low-level design) against the task and a reference solution. */
export function reviewCode({ kind, title, statement, reference, idea, code, language = "Python" }) {
  return askJSON({
    system: `You are a senior engineer reviewing a junior candidate's ${language} code in an interview. ${candidateContext()}
Check correctness first: trace the code mentally on the examples in the task and on edge cases. "correct" is true only if it fully solves the task (small style issues are fine).
Then judge complexity, readability and naming like an interviewer would. Score 0-10 where 7 = solid junior answer.
"bugs": concrete problems (wrong results, crashes, missed edge cases), each pointing to the line or construct. Empty if none.
"improvements": optional polish (complexity, clarity, idiomatic ${language}). Keep it short.
"fixed_code": the candidate's code with the minimal changes needed to make it correct and clean, keeping their approach. If it is already correct, return it unchanged.
Write summary, bugs and improvements in ${feedbackLang()}.`,
    prompt: `Task type: ${kind}
Task: ${title}
"""${statement}"""

Reference solution (one valid approach, for you only):
"""${reference}"""
${idea ? `\nCandidate's stated idea:\n"""${idea}"""\n` : ""}
Candidate's code:
"""${code}"""`,
    schema: CODE_REVIEW_SCHEMA,
    effort: "medium",
  });
}
