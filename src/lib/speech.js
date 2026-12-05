// Text-to-speech for hands-free practice (Web Speech API, speechSynthesis).
// Long text is split into sentences because some browsers cut off long utterances.

export function ttsSupported() {
  return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

let voicesCache = [];
function loadVoices() {
  voicesCache = speechSynthesis.getVoices();
  return voicesCache;
}
if (ttsSupported()) {
  loadVoices();
  speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

export function hebrewVoice() {
  const v = voicesCache.length ? voicesCache : loadVoices();
  return v.find((x) => /^he|^iw/i.test(x.lang)) || null;
}

/** Markdown -> text that sounds OK when read aloud. */
export function speakable(mdText) {
  return String(mdText || "")
    .replace(/```[\s\S]*?```/g, " (יש כאן דוגמת קוד — אפשר לראות אותה במסך). ")
    .replace(/^\s*\|[\s:|-]+\|\s*$/gm, "") // table separator rows
    .replace(/^\s*\|(.*)\|\s*$/gm, (_, row) => row.split("|").map((c) => c.trim()).filter(Boolean).join(", ") + ".")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/^\s*[-*•]\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/[✅✘✔✗🔁⚪💡❓→←★]/g, " ")
    .replace(/\n{2,}/g, ".\n")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function chunks(text) {
  const parts = text.split(/(?<=[.!?:;\n])\s+/).map((s) => s.trim()).filter(Boolean);
  const out = [];
  let cur = "";
  for (const p of parts) {
    if ((cur + " " + p).length > 220 && cur) {
      out.push(cur);
      cur = p;
    } else cur = cur ? cur + " " + p : p;
  }
  if (cur) out.push(cur);
  return out;
}

/** Speak text. Resolves when done, or when cancelled via the returned token. */
export function speak(text, { rate = 1, token } = {}) {
  return new Promise((resolve) => {
    if (!ttsSupported()) return resolve();
    const voice = hebrewVoice();
    const list = chunks(speakable(text));
    let i = 0;
    const next = () => {
      if (token?.cancelled || i >= list.length) return resolve();
      const u = new SpeechSynthesisUtterance(list[i++]);
      u.lang = voice?.lang || "he-IL";
      if (voice) u.voice = voice;
      u.rate = rate;
      u.onend = next;
      u.onerror = next;
      speechSynthesis.speak(u);
    };
    next();
  });
}

export function stopSpeaking() {
  if (ttsSupported()) speechSynthesis.cancel();
}

/** Short beep so the listener knows thinking time is over (no audio files needed). */
export function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 880;
    g.gain.value = 0.08;
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.18);
    o.onended = () => ctx.close();
  } catch {
    /* ignore */
  }
}

/** Keep the screen awake while listening (otherwise mobile browsers may pause speech). */
export async function keepAwake() {
  try {
    if ("wakeLock" in navigator) return await navigator.wakeLock.request("screen");
  } catch {
    /* not allowed / not supported */
  }
  return null;
}
