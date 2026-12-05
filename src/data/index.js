import { parseCategory } from "./parse.js";

const files = import.meta.glob("./questions/*.md", { query: "?raw", import: "default", eager: true });

export const categories = [];
export const questions = [];

for (const path of Object.keys(files).sort()) {
  const slug = path.split("/").pop().replace(/^\d+-/, "").replace(/\.md$/, "");
  const { category, questions: qs } = parseCategory(slug, files[path]);
  categories.push(category);
  questions.push(...qs);
}

export const byId = new Map(questions.map((q) => [q.id, q]));
export const catById = new Map(categories.map((c) => [c.id, c]));

export const TYPE_LABEL = {
  theory: "עיוני",
  coding: "קוד",
  design: "System Design",
  behavioral: "התנהגותי",
  hr: "HR",
};
export const LEVEL_LABEL = { easy: "קל", medium: "בינוני", hard: "קשה" };
export const TRACK_LABEL_HE = { backend: "Backend", fullstack: "Fullstack", ai: "AI Solutions" };

export function forTrack(track) {
  return questions.filter((q) => q.tracks.includes(track));
}
