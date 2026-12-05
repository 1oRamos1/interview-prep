import { forTrack, categories, catById, TYPE_LABEL } from "../data/index.js";
import { store } from "../lib/store.js";
import { esc, md, shuffle, levelChip } from "../lib/ui.js";

// Spaced-repetition-lite: "review" cards first, then unseen, then known ones seen longest ago.
function deck(track, cat, size) {
  const qs = forTrack(track).filter((q) => (!cat || q.cat === cat) && q.type !== "hr");
  const rank = (q) => {
    const s = store.q(q.id);
    if (s.status === "review") return 0;
    if (s.status === "new" || !s.status) return 1;
    return 2;
  };
  const grouped = [0, 1, 2].map((r) => shuffle(qs.filter((q) => rank(q) === r)));
  grouped[2].sort((a, b) => (store.q(a.id).lastSeen || 0) - (store.q(b.id).lastSeen || 0));
  return grouped.flat().slice(0, size);
}

export function render(el) {
  let cat = "";
  let size = 10;
  let cards = [];
  let i = 0;
  let flipped = false;
  const stats = { known: 0, review: 0 };

  const start = () => {
    cards = deck(store.settings().track, cat, size);
    i = 0;
    flipped = false;
    stats.known = stats.review = 0;
    draw();
  };

  const onKey = (e) => {
    if (e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
    if (e.code === "Space") {
      e.preventDefault();
      flipped = !flipped;
      draw();
    } else if (flipped && (e.key === "1" || e.key === "2")) mark(e.key === "1" ? "known" : "review");
  };
  document.addEventListener("keydown", onKey);

  const mark = (status) => {
    const q = cards[i];
    store.setQ(q.id, { status, seen: (store.q(q.id).seen || 0) + 1 });
    stats[status]++;
    i++;
    flipped = false;
    draw();
  };

  const draw = () => {
    const header = `
    <div class="page-head"><h1>🃏 כרטיסיות חזרה</h1><p>Active recall: נסה לענות בראש (או בקול!) לפני שאתה הופך. כרטיסים שסימנת "לחזור" יחזרו ראשונים.</p></div>
    <div class="row mb">
      <select id="c-cat" style="width:auto"><option value="">כל הנושאים</option>${categories.map((c) => `<option value="${c.id}" ${c.id === cat ? "selected" : ""}>${c.icon} ${esc(c.title)}</option>`).join("")}</select>
      <select id="c-size" style="width:auto">${[10, 20, 40].map((n) => `<option ${n === size ? "selected" : ""}>${n}</option>`).join("")}</select>
      <button class="btn secondary" id="c-new">🔀 חפיסה חדשה</button>
      <span class="muted small">קיצורים: <span class="kbd">Space</span> הפוך · <span class="kbd">1</span> יודע · <span class="kbd">2</span> לחזור</span>
    </div>`;
    if (!cards.length) {
      el.innerHTML = header + `<div class="card center">אין כרטיסים במסנן הזה.</div>`;
    } else if (i >= cards.length) {
      el.innerHTML =
        header +
        `<div class="card center"><h2>🎉 סיימת את החפיסה!</h2><p>✅ ${stats.known} יודע · 🔁 ${stats.review} לחזור</p><button class="btn" id="c-again">עוד חפיסה</button></div>`;
      el.querySelector("#c-again").onclick = start;
    } else {
      const q = cards[i];
      const c = catById.get(q.cat);
      el.innerHTML =
        header +
        `<div class="row between small mb"><span>${i + 1} / ${cards.length}</span><span>${c.icon} ${esc(c.title)} · ${TYPE_LABEL[q.type]} · ${levelChip(q.level)}</span></div>
        <div class="progress mb"><div style="width:${(100 * i) / cards.length}%"></div></div>
        <div class="card flashcard" id="fc">
          ${
            flipped
              ? `<div style="font-weight:600;margin-bottom:12px">${esc(q.q)}</div><div class="answer">${md(q.a)}</div>`
              : `<div style="font-size:1.3rem;font-weight:600">${esc(q.q)}</div>${q.hint ? `<div class="muted small mt">💡 ${esc(q.hint)}</div>` : ""}<div class="muted small mt">לחץ כדי להפוך</div>`
          }
        </div>
        ${flipped ? `<div class="row mt" style="justify-content:center"><button class="btn good" id="k">✅ ידעתי (1)</button><button class="btn warn" id="r">🔁 לחזור (2)</button></div>` : ""}`;
      el.querySelector("#fc").onclick = (e) => {
        if (e.target.closest("a, pre")) return;
        flipped = !flipped;
        draw();
      };
      if (flipped) {
        el.querySelector("#k").onclick = () => mark("known");
        el.querySelector("#r").onclick = () => mark("review");
      }
    }
    el.querySelector("#c-cat").onchange = (e) => {
      cat = e.target.value;
      start();
    };
    el.querySelector("#c-size").onchange = (e) => {
      size = Number(e.target.value);
      start();
    };
    el.querySelector("#c-new").onclick = start;
  };

  start();
  return () => document.removeEventListener("keydown", onKey);
}
