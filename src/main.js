import "./styles.css";
import { store } from "./lib/store.js";
import { hasKey, MODELS } from "./lib/ai.js";
import { $ } from "./lib/ui.js";

import * as home from "./views/home.js";
import * as daily from "./views/daily.js";
import * as guide from "./views/guide.js";
import * as planView from "./views/plan.js";
import * as bank from "./views/bank.js";
import * as cards from "./views/cards.js";
import * as sim from "./views/sim.js";
import * as interview from "./views/interview.js";
import * as coding from "./views/coding.js";
import * as tools from "./views/tools.js";
import * as settings from "./views/settings.js";

const routes = [
  { sep: "תרגול" },
  { path: "", icon: "📅", label: "תרגול יומי", view: daily },
  { path: "bank", icon: "📚", label: "מאגר שאלות", view: bank },
  { path: "cards", icon: "🃏", label: "כרטיסיות חזרה", view: cards },
  { path: "coding", icon: "💻", label: "תרגול קוד", view: coding },
  { sep: "ראיונות" },
  { path: "sim", icon: "🎬", label: "סימולציית ראיון", view: sim },
  { path: "interview", icon: "🤖", label: "ראיון AI דינמי", view: interview },
  { path: "tools", icon: "🛠️", label: "כלי AI", view: tools },
  { sep: "מעקב והכנה" },
  { path: "progress", icon: "📊", label: "התקדמות", view: home },
  { path: "guide", icon: "🧭", label: "מדריך ומחקר 2026", view: guide },
  { path: "plan", icon: "🗓️", label: "תוכנית הכנה", view: planView },
  { sep: "" },
  { path: "settings", icon: "⚙️", label: "הגדרות ומפתח API", view: settings },
];
// "daily/<date>" shows a past day
const aliases = { daily: "" };

// bottom tab bar on phones
const tabs = [
  { path: "", icon: "📅", label: "יומי" },
  { path: "bank", icon: "📚", label: "שאלות" },
  { path: "coding", icon: "💻", label: "קוד" },
  { path: "sim", icon: "🎬", label: "ראיון" },
  { path: "more", icon: "☰", label: "עוד" },
];

function renderTabs(active) {
  const inTabs = tabs.some((t) => t.path === active);
  $("#bottom-nav").innerHTML = tabs
    .map((t) =>
      t.path === "more"
        ? `<button type="button" id="more-tab" class="${inTabs ? "" : "active"}"><span>${t.icon}</span><span>${t.label}</span></button>`
        : `<a href="#/${t.path}" class="${t.path === active ? "active" : ""}"><span>${t.icon}</span><span>${t.label}</span></a>`
    )
    .join("");
  $("#more-tab").onclick = () => $("#sidebar").classList.toggle("open");
}

function renderNav(active) {
  $("#nav").innerHTML = routes
    .map((r) =>
      r.sep !== undefined
        ? `<div class="nav-sep">${r.sep}</div>`
        : `<a href="#/${r.path}" class="${r.path === active ? "active" : ""}"><span>${r.icon}</span><span>${r.label}</span></a>`
    )
    .join("");
}

export function renderAIStatus() {
  const s = store.settings();
  const m = MODELS.find((x) => x.id === s.model);
  $("#ai-status").innerHTML = hasKey()
    ? `<span class="dot" style="background:var(--good)"></span>AI פעיל · ${(m?.label || s.model).split(" —")[0]}`
    : `<span class="dot" style="background:var(--muted)"></span>AI כבוי · <a href="#/settings">הוסף מפתח</a>`;
}

let cleanup = null;
function router() {
  const hash = location.hash.replace(/^#\/?/, "");
  const [raw, ...rest] = hash.split("/");
  const path = raw in aliases ? aliases[raw] : raw;
  const route = routes.find((r) => r.view && r.path === path) || routes.find((r) => r.path === "");
  if (typeof cleanup === "function") cleanup();
  cleanup = null;
  renderNav(route.path);
  renderTabs(route.path);
  renderAIStatus();
  const el = $("#view");
  el.innerHTML = "";
  window.scrollTo(0, 0);
  cleanup = route.view.render(el, rest.map(decodeURIComponent)) || null;
  $("#sidebar").classList.remove("open");
}

function applyTheme() {
  document.documentElement.classList.toggle("light", store.settings().theme === "light");
}

$("#theme-toggle").onclick = () => {
  store.setSettings({ theme: store.settings().theme === "light" ? "dark" : "light" });
  applyTheme();
};
$("#menu-toggle").onclick = () => $("#sidebar").classList.toggle("open");

applyTheme();
window.addEventListener("hashchange", router);
window.addEventListener("ai-settings-changed", renderAIStatus);
router();
