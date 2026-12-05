// Checks the daily-plan content: every NeetCode problem has a statement/hint/solution,
// and every SQL reference query runs and returns rows. Python solutions are tested
// by scripts/tests/*.py (run with: npm run check:py).
import { readFileSync, readdirSync } from "node:fs";
import initSqlJs from "sql.js";
import { problems } from "../src/data/neetcode.js";
import { DATASETS, sqlQuestions } from "../src/data/sql.js";
import { designs, codeDesigns } from "../src/data/design.js";

let errors = 0;
const fail = (m) => (errors++, console.error("✗", m));

const dir = new URL("../src/data/lc/", import.meta.url);
const blocks = {};
for (const f of readdirSync(dir)) {
  for (const b of readFileSync(new URL(f, dir), "utf8").split(/^## /m).slice(1)) {
    const slug = b.slice(0, b.indexOf("\n")).trim();
    if (blocks[slug]) fail(`duplicate content for ${slug}`);
    blocks[slug] = b;
  }
}
for (const p of problems) {
  const b = blocks[p.slug];
  if (!b) fail(`no content for ${p.slug}`);
  else if (!/^@hint\s*$/m.test(b) || !/^@solution\s*$/m.test(b) || !b.includes("```python")) fail(`incomplete content for ${p.slug}`);
}

const SQL = await initSqlJs();
for (const q of sqlQuestions) {
  const db = new SQL.Database();
  try {
    db.run(DATASETS[q.dataset].setup);
    const r = db.exec(q.solution);
    if (!r.length || !r[0].values.length) fail(`SQL #${q.id} returns no rows`);
  } catch (e) {
    fail(`SQL #${q.id}: ${e.message}`);
  } finally {
    db.close();
  }
}
if (!designs.length || !codeDesigns.length) fail("no designs");

console.log(`plan: ${problems.length} problems, ${sqlQuestions.length} SQL, ${designs.length} + ${codeDesigns.length} designs`);
if (errors) process.exit(1);
console.log("plan content OK ✓");
