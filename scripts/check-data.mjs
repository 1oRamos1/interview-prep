// Validates the question bank and the coding problems (run: npm run check).
import { readFileSync, readdirSync } from "node:fs";
import { parseCategory } from "../src/data/parse.js";
import { problems } from "../src/data/coding.js";

const dir = new URL("../src/data/questions/", import.meta.url);
let total = 0;
const ids = new Set();
let errors = 0;
for (const f of readdirSync(dir).sort()) {
  const slug = f.replace(/^\d+-/, "").replace(/\.md$/, "");
  const { category, questions } = parseCategory(slug, readFileSync(new URL(f, dir), "utf8"));
  for (const q of questions) {
    if (ids.has(q.id)) (errors++, console.error("duplicate id", q.id, q.q));
    ids.add(q.id);
    if (!q.a || q.a.length < 40) (errors++, console.error("short/missing answer:", q.q));
    if (!["easy", "medium", "hard"].includes(q.level)) (errors++, console.error("bad level", q.level, q.q));
    if (!["theory", "coding", "design", "behavioral", "hr"].includes(q.type)) (errors++, console.error("bad type", q.type, q.q));
  }
  console.log(`${category.icon} ${category.title.padEnd(32)} ${questions.length}`);
  total += questions.length;
}
console.log(`\nquestions: ${total}, coding problems: ${problems.length}`);
if (errors) {
  console.error(`${errors} error(s)`);
  process.exit(1);
}

// Verify every reference solution passes its own tests (JS here; Python via scripts/check-python.py).
import { equal } from "../src/lib/runner.js";
let bad = 0;
for (const p of problems) {
  const f = new Function(p.solution.js + `\n;return ${p.fn};`)();
  p.tests.forEach((t, i) => {
    const out = f(...structuredClone(t.args));
    if (!equal(JSON.parse(JSON.stringify(out ?? null)), t.expected, p.compare)) {
      bad++;
      console.error(`JS solution failed: ${p.id} test #${i + 1}`, JSON.stringify(out), "!=", JSON.stringify(t.expected));
    }
  });
}
if (bad) process.exit(1);
console.log("all JS reference solutions pass ✓");
