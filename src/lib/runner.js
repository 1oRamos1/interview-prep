// Runs user code against test cases inside Web Workers so an infinite loop can't freeze the page.
// JavaScript runs in a plain worker; Python runs in a worker that loads Pyodide from a CDN.

export const PYODIDE_VERSION = "314.0.8";
const PYODIDE_BASE = `https://cdn.jsdelivr.net/npm/pyodide@${PYODIDE_VERSION}/`;

const JS_WORKER = `
self.onmessage = (e) => {
  const { code, fn, tests } = e.data;
  const logs = [];
  const fmt = (a) => { try { return typeof a === "string" ? a : JSON.stringify(a); } catch { return String(a); } };
  console.log = console.info = console.warn = console.error = (...a) => logs.push(a.map(fmt).join(" "));
  let f;
  try {
    f = new Function(code + "\\n;return typeof " + fn + " === 'function' ? " + fn + " : undefined;")();
  } catch (err) {
    self.postMessage({ fatal: "Syntax/Load error: " + err.message, logs });
    return;
  }
  if (typeof f !== "function") {
    self.postMessage({ fatal: "Function '" + fn + "' was not found. Keep the given function name.", logs });
    return;
  }
  const results = tests.map((t) => {
    try {
      const t0 = performance.now();
      const out = f(...structuredClone(t.args));
      const ms = performance.now() - t0;
      return { ok: true, out: out === undefined ? null : JSON.parse(JSON.stringify(out)), ms };
    } catch (err) {
      return { ok: false, error: (err && err.name ? err.name + ": " : "") + (err && err.message ? err.message : String(err)) };
    }
  });
  self.postMessage({ results, logs });
};`;

const PY_HARNESS = `
import json, sys, io, time
_buf = io.StringIO()
_old = sys.stdout
sys.stdout = _buf
_payload = {}
try:
    _ns = {"__name__": "__solution__"}
    try:
        exec(__code, _ns)
    except Exception as _e:
        _payload = {"fatal": f"{type(_e).__name__}: {_e}"}
    else:
        _f = _ns.get(__fn)
        if not callable(_f):
            _payload = {"fatal": f"Function '{__fn}' was not found. Keep the given function name."}
        else:
            _results = []
            for _t in json.loads(__tests):
                try:
                    _t0 = time.perf_counter()
                    _out = _f(*_t["args"])
                    _ms = (time.perf_counter() - _t0) * 1000
                    _results.append({"ok": True, "out": json.loads(json.dumps(_out, default=lambda o: list(o) if isinstance(o, (set, tuple, frozenset)) else str(o))), "ms": _ms})
                except Exception as _e:
                    _results.append({"ok": False, "error": f"{type(_e).__name__}: {_e}"})
            _payload = {"results": _results}
finally:
    sys.stdout = _old
_payload["logs"] = [l for l in _buf.getvalue().splitlines()]
json.dumps(_payload)
`;

const PY_WORKER = `
let pyodideReady = null;
async function getPy() {
  if (!pyodideReady) {
    pyodideReady = (async () => {
      const mod = await import("${PYODIDE_BASE}pyodide.mjs");
      return mod.loadPyodide({ indexURL: "${PYODIDE_BASE}" });
    })();
  }
  return pyodideReady;
}
self.onmessage = async (e) => {
  const { code, fn, tests, harness, warmup } = e.data;
  try {
    const py = await getPy();
    if (warmup) { self.postMessage({ ready: true }); return; }
    py.globals.set("__code", code);
    py.globals.set("__fn", fn);
    py.globals.set("__tests", JSON.stringify(tests));
    const out = py.runPython(harness);
    self.postMessage(JSON.parse(out));
  } catch (err) {
    self.postMessage({ fatal: String(err && err.message ? err.message : err), logs: [] });
  }
};`;

function blobWorker(src, module = false) {
  const url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
  return new Worker(url, module ? { type: "module" } : undefined);
}

let pyWorker = null;
function getPyWorker() {
  if (!pyWorker) pyWorker = blobWorker(PY_WORKER, true);
  return pyWorker;
}

function runInWorker(worker, msg, timeoutMs, { persistent }) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      worker.terminate();
      if (persistent) pyWorker = null;
      resolve({ fatal: `Timeout: הקוד רץ יותר מ-${timeoutMs / 1000} שניות (לולאה אינסופית? סיבוכיות גבוהה מדי?)`, logs: [] });
    }, timeoutMs);
    worker.onmessage = (e) => {
      clearTimeout(timer);
      if (!persistent) worker.terminate();
      resolve(e.data);
    };
    worker.onerror = (e) => {
      clearTimeout(timer);
      if (!persistent) worker.terminate();
      else {
        worker.terminate();
        pyWorker = null;
      }
      resolve({ fatal: e.message || "Worker error", logs: [] });
    };
    worker.postMessage(msg);
  });
}

/** Load Pyodide ahead of time (first load downloads ~12MB). */
export function warmPython() {
  return runInWorker(getPyWorker(), { warmup: true }, 120000, { persistent: true });
}

export async function runTests(lang, code, problem) {
  const tests = problem.tests.map((t) => ({ args: t.args }));
  const raw =
    lang === "py"
      ? await runInWorker(getPyWorker(), { code, fn: problem.fn, tests, harness: PY_HARNESS }, 60000, { persistent: true })
      : await runInWorker(blobWorker(JS_WORKER), { code, fn: problem.fn, tests }, 4000, { persistent: false });
  if (raw.fatal) return { fatal: raw.fatal, logs: raw.logs || [], results: [] };
  const results = raw.results.map((r, i) => {
    const t = problem.tests[i];
    const pass = r.ok && equal(r.out, t.expected, problem.compare);
    return { ...r, pass, args: t.args, expected: t.expected };
  });
  return { results, logs: raw.logs || [], passed: results.filter((r) => r.pass).length, total: results.length };
}

function canon(v) {
  return JSON.stringify(v);
}

export function equal(actual, expected, mode = "exact") {
  if (mode === "unordered") {
    if (!Array.isArray(actual)) return false;
    return canon([...actual].map(canon).sort()) === canon([...expected].map(canon).sort());
  }
  if (mode === "unorderedDeep") {
    if (!Array.isArray(actual) || !actual.every(Array.isArray)) return false;
    const norm = (arr) => arr.map((inner) => canon([...inner].map(canon).sort())).sort();
    return canon(norm(actual)) === canon(norm(expected));
  }
  if (mode === "float") return Math.abs(actual - expected) < 1e-6;
  return canon(actual) === canon(expected);
}
