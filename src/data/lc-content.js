// Problem statements, hints and solutions (written for this app) for the NeetCode 150 list.
const files = import.meta.glob("./lc/*.md", { query: "?raw", import: "default", eager: true });

export const content = {};
for (const raw of Object.values(files)) {
  for (const block of raw.split(/^## /m).slice(1)) {
    const nl = block.indexOf("\n");
    const slug = block.slice(0, nl).trim();
    const body = block.slice(nl + 1);
    const [statement, rest = ""] = body.split(/^@hint\s*$/m);
    const [hint, solution = ""] = rest.split(/^@solution\s*$/m);
    const code = (solution.match(/```python\n([\s\S]*?)```/) || [])[1] || "";
    content[slug] = { statement: statement.trim(), hint: hint.trim(), solution: solution.trim(), code };
  }
}
