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
