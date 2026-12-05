// Parser for the question-bank markdown files in src/data/questions/*.md
//
// File format:
//   # <Category title> | <icon> | <short description>
//   @ type=theory tracks=all level=easy          <- file defaults (optional)
//
//   ### <Question text>
//   @ level=medium type=coding tracks=backend,ai   <- per-question meta (optional)
//   @ hint: <hint text>
//   @ follow: <follow-up question>                 <- may repeat
//   <answer in markdown...>
//
// Question ids are derived from the category + a hash of the question text, so progress
// stays attached to a question even if questions are reordered or new ones are added.

function hash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function parseMeta(line, into) {
  const body = line.replace(/^@\s*/, "");
  const kv = body.match(/^(hint|follow):\s*(.*)$/);
  if (kv) {
    if (kv[1] === "follow") (into.follow ||= []).push(kv[2].trim());
    else into.hint = kv[2].trim();
    return;
  }
  for (const m of body.matchAll(/(\w+)=([^\s]+)/g)) {
    const [, k, v] = m;
    if (k === "tracks") into.tracks = v === "all" ? ["backend", "ai"] : v.split(",").filter((t) => t === "backend" || t === "ai");
    else into[k] = v;
  }
}

export function parseCategory(cat, raw) {
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const head = (lines.find((l) => l.startsWith("# ")) || "# " + cat).slice(2).split("|").map((s) => s.trim());
  const category = { id: cat, title: head[0], icon: head[1] || "📘", desc: head[2] || "" };
  const defaults = { type: "theory", level: "easy", tracks: ["backend", "ai"] };
  const questions = [];
  let cur = null;
  let inFence = false;
  let beforeFirst = true;

  const flush = () => {
    if (!cur) return;
    cur.a = cur.a.join("\n").trim();
    questions.push(cur);
  };

  for (const line of lines) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (!inFence && line.startsWith("### ")) {
      flush();
      beforeFirst = false;
      const q = line.slice(4).trim();
      cur = { id: `${cat}-${hash(q)}`, cat, q, a: [], ...structuredClone(defaults) };
      continue;
    }
    if (!inFence && line.startsWith("@")) {
      parseMeta(line, beforeFirst ? defaults : cur);
      continue;
    }
    if (cur) cur.a.push(line);
  }
  flush();
  category.count = questions.length;
  return { category, questions };
}
