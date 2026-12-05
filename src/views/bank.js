import { questions, categories, catById, TYPE_LABEL, TRACK_LABEL_HE } from "../data/index.js";
import { store } from "../lib/store.js";
import { esc, md, h, levelChip, langToggle, aiBox, renderGrade, noKeyCallout } from "../lib/ui.js";
import { hasKey, gradeAnswer, streamChat, candidateContext, feedbackLang } from "../lib/ai.js";

const STATUS_ICON = { known: "✅", review: "🔁", new: "⚪" };

export function render(el, [catParam]) {
  const f = { text: "", cat: catParam || "", type: "", level: "", track: "", status: "" };

  el.innerHTML = `
  <div class="page-head">
    <h1>📚 מאגר שאלות</h1>
    <p>${questions.length} שאלות ב-${categories.length} קטגוריות — עם תשובות מלאות, רמזים ושאלות המשך. כתוב/הכתב תשובה וקבל ציון מה-AI.</p>
  </div>
  <div class="filters">
    <input type="search" id="f-text" placeholder="🔍 חיפוש חופשי (למשל: index, JWT, RAG)">
    <select id="f-cat"><option value="">כל הקטגוריות</option>${categories.map((c) => `<option value="${c.id}">${c.icon} ${esc(c.title)} (${c.count})</option>`).join("")}</select>
    <select id="f-type"><option value="">כל הסוגים</option>${Object.entries(TYPE_LABEL).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select>
    <select id="f-level"><option value="">כל הרמות</option><option value="easy">קל</option><option value="medium">בינוני</option><option value="hard">קשה</option></select>
    <select id="f-status"><option value="">כל הסטטוסים</option><option value="new">⚪ חדש</option><option value="review">🔁 לחזור</option><option value="known">✅ יודע</option></select>
  </div>
  <div class="row mb">
    <span class="muted small">מסלול:</span>
    <span class="chip clickable on" data-track="">הכל</span>
    ${Object.entries(TRACK_LABEL_HE).map(([k, v]) => `<span class="chip clickable" data-track="${k}">${v}</span>`).join("")}
    <span class="muted small" id="count" style="margin-inline-start:auto"></span>
  </div>
  <div id="cat-desc"></div>
  <div id="list"></div>`;

  const list = el.querySelector("#list");
  const sel = (id) => el.querySelector(id);
  sel("#f-cat").value = f.cat;

  const apply = () => {
    const t = f.text.trim().toLowerCase();
    const res = questions.filter(
      (q) =>
        (!f.cat || q.cat === f.cat) &&
        (!f.type || q.type === f.type) &&
        (!f.level || q.level === f.level) &&
        (!f.track || q.tracks.includes(f.track)) &&
        (!f.status || store.q(q.id).status === f.status) &&
        (!t || q.q.toLowerCase().includes(t) || q.a.toLowerCase().includes(t))
    );
    sel("#count").textContent = `${res.length} שאלות`;
    const c = catById.get(f.cat);
    sel("#cat-desc").innerHTML = c ? `<div class="callout mb">${c.icon} <strong>${esc(c.title)}</strong> — ${esc(c.desc)}</div>` : "";
    list.innerHTML = "";
    for (const q of res) list.appendChild(questionItem(q));
  };

  sel("#f-text").addEventListener("input", (e) => {
    f.text = e.target.value;
    apply();
  });
  for (const k of ["cat", "type", "level", "status"])
    sel(`#f-${k}`).addEventListener("change", (e) => {
      f[k] = e.target.value;
      apply();
    });
  el.querySelectorAll("[data-track]").forEach((chip) =>
    chip.addEventListener("click", () => {
      el.querySelectorAll("[data-track]").forEach((c) => c.classList.remove("on"));
      chip.classList.add("on");
      f.track = chip.dataset.track;
      apply();
    })
  );
  apply();
}

export function questionItem(q, { open = false, onStatus } = {}) {
  const st = store.q(q.id);
  const cat = catById.get(q.cat);
  const item = h(`
  <div class="q-item">
    <div class="q-head">
      <span class="q-status">${STATUS_ICON[st.status] || "⚪"}</span>
      <div class="q-title">
        ${esc(q.q)}
        <div class="q-meta">
          <span class="chip">${cat.icon} ${esc(cat.title)}</span>
          <span class="chip accent">${TYPE_LABEL[q.type] || q.type}</span>
          ${levelChip(q.level)}
          ${q.tracks.length < 3 ? q.tracks.map((t) => `<span class="chip">${TRACK_LABEL_HE[t]}</span>`).join("") : ""}
        </div>
      </div>
    </div>
    <div class="q-body hidden"></div>
  </div>`);
  const body = item.querySelector(".q-body");
  const head = item.querySelector(".q-head");
  let built = false;
  const toggle = () => {
    if (!built) {
      buildBody(q, body, item, onStatus);
      built = true;
    }
    body.classList.toggle("hidden");
  };
  head.addEventListener("click", toggle);
  if (open) toggle();
  return item;
}

function buildBody(q, body, item, onStatus) {
  const st = store.q(q.id);
  body.innerHTML = `
    ${q.hint ? `<div class="callout">💡 <strong>רמז:</strong> ${esc(q.hint)}</div>` : ""}
    <div class="field mt">
      <label>התשובה שלי (כתוב או הכתב בקול — כמו בראיון)</label>
      <textarea class="my-answer" placeholder="נסה לענות לפני שאתה מסתכל על התשובה…"></textarea>
      <div class="row mt mic-row"></div>
    </div>
    <div class="row">
      <button class="btn secondary show-ans">👁️ הצג תשובה</button>
      <button class="btn ai grade">🤖 ציון וביקורת AI</button>
      <button class="btn ghost explain">🧑‍🏫 הסבר לי לעומק</button>
    </div>
    <div class="ai-area mt"></div>
    <div class="answer hidden mt card" style="background:var(--card-2)">${md(q.a)}
      ${q.follow?.length ? `<h4>❓ שאלות המשך שכדאי להתכונן אליהן</h4><ul>${q.follow.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    </div>
    <hr>
    <div class="row between">
      <div class="row">
        <span class="muted small">סמן:</span>
        <button class="btn small ${st.status === "known" ? "good" : "secondary"}" data-st="known">✅ יודע</button>
        <button class="btn small ${st.status === "review" ? "warn" : "secondary"}" data-st="review">🔁 לחזור</button>
        <button class="btn small secondary" data-st="new">⚪ אפס</button>
      </div>
    </div>
    <div class="field mt"><label>הערות אישיות</label><textarea class="notes" style="min-height:60px" placeholder="דוגמה מהפרויקט שלי, מילות מפתח לזכור…">${esc(st.notes || "")}</textarea></div>
  `;
  const ta = body.querySelector(".my-answer");
  langToggle(ta, body.querySelector(".mic-row"));
  body.querySelector(".show-ans").onclick = () => body.querySelector(".answer").classList.toggle("hidden");
  body.querySelector(".notes").addEventListener("change", (e) => store.setQ(q.id, { notes: e.target.value }));
  body.querySelectorAll("[data-st]").forEach((b) =>
    b.addEventListener("click", () => {
      store.setQ(q.id, { status: b.dataset.st });
      item.querySelector(".q-status").textContent = STATUS_ICON[b.dataset.st];
      onStatus?.(b.dataset.st);
      body.querySelectorAll("[data-st]").forEach((x) => (x.className = "btn small secondary"));
      if (b.dataset.st === "known") b.className = "btn small good";
      if (b.dataset.st === "review") b.className = "btn small warn";
    })
  );
  const area = body.querySelector(".ai-area");
  body.querySelector(".grade").onclick = async () => {
    if (!hasKey()) return (area.innerHTML = noKeyCallout());
    if (!ta.value.trim()) return (area.innerHTML = `<div class="callout warn">כתוב קודם תשובה 🙂</div>`);
    const box = aiBox(area);
    box.loading("המראיין בודק את התשובה שלך…");
    try {
      const g = await gradeAnswer({ question: q.q, modelAnswer: q.a, answer: ta.value, kind: q.type });
      area.innerHTML = renderGrade(g);
      store.setQ(q.id, { lastScore: g.score, status: g.score >= 8 ? "known" : g.score <= 5 ? "review" : store.q(q.id).status });
      item.querySelector(".q-status").textContent = STATUS_ICON[store.q(q.id).status];
      onStatus?.(store.q(q.id).status);
    } catch (e) {
      box.error(e);
    }
  };
  body.querySelector(".explain").onclick = async () => {
    if (!hasKey()) return (area.innerHTML = noKeyCallout());
    const box = aiBox(area);
    box.loading();
    try {
      await streamChat({
        system: `You are a patient senior engineer and mentor. ${candidateContext()} Answer in ${feedbackLang()}. Use simple markdown (headings, bullets, short code blocks).`,
        messages: [
          {
            role: "user",
            content: `Teach me this interview topic in depth, so I can answer it confidently and handle follow-ups:\n"${q.q}"\n\nReference answer I already have:\n"""${q.a}"""\n\nGive: intuition with an everyday analogy, the deeper mechanics, a small practical example (code if relevant), common mistakes candidates make, and 3 likely follow-up questions with short answers.`,
          },
        ],
        onText: (t) => box.text(t),
        effort: "medium",
      });
    } catch (e) {
      box.error(e);
    }
  };
}
