// Runs every Python reference solution against its tests with the local python3.
import { spawnSync } from "node:child_process";
import { problems } from "../src/data/coding.js";
import { equal } from "../src/lib/runner.js";

const py = `
import json, sys
data = json.load(sys.stdin)
out = {}
for p in data:
    ns = {}
    exec(p["code"], ns)
    f = ns[p["fn"]]
    out[p["id"]] = [json.loads(json.dumps(f(*t))) for t in p["tests"]]
print(json.dumps(out))
`;
const input = JSON.stringify(problems.map((p) => ({ id: p.id, fn: p.fn, code: p.solution.py, tests: p.tests.map((t) => t.args) })));
const r = spawnSync("python3", ["-c", py], { input, encoding: "utf8" });
if (r.status !== 0) {
  console.error(r.stderr);
  process.exit(1);
}
const res = JSON.parse(r.stdout);
let bad = 0;
for (const p of problems)
  p.tests.forEach((t, i) => {
    if (!equal(res[p.id][i], t.expected, p.compare)) {
      bad++;
      console.error(`PY solution failed: ${p.id} #${i + 1}`, JSON.stringify(res[p.id][i]), "!=", JSON.stringify(t.expected));
    }
  });
if (bad) process.exit(1);
console.log("all Python reference solutions pass ✓");
