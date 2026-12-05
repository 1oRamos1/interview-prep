// SQLite in the browser (sql.js / WebAssembly), loaded only when an SQL question is opened.
let enginePromise = null;

function engine() {
  if (!enginePromise) {
    enginePromise = (async () => {
      const [{ default: initSqlJs }, { default: wasmUrl }] = await Promise.all([
        import("sql.js"),
        import("sql.js/dist/sql-wasm.wasm?url"),
      ]);
      return initSqlJs({ locateFile: () => wasmUrl });
    })();
    enginePromise.catch(() => (enginePromise = null));
  }
  return enginePromise;
}

/** Run `query` on a fresh database built from `setup`. Returns the last statement's result. */
export async function runSQL(setup, query) {
  const SQL = await engine();
  const db = new SQL.Database();
  try {
    db.run(setup);
    const res = db.exec(query);
    return res.length ? res[res.length - 1] : { columns: [], values: [] };
  } finally {
    db.close();
  }
}

const norm = (v) => (typeof v === "number" ? Math.round(v * 100) / 100 : v === null ? null : String(v));

/** Same rows (and same order if `ordered`), ignoring column names; numbers compared to 2 decimals. */
export function sameResult(got, want, ordered) {
  if (got.columns.length !== want.columns.length || got.values.length !== want.values.length) return false;
  let a = got.values.map((r) => JSON.stringify(r.map(norm)));
  let b = want.values.map((r) => JSON.stringify(r.map(norm)));
  if (!ordered) {
    a = a.sort();
    b = b.sort();
  }
  return a.every((x, i) => x === b[i]);
}
