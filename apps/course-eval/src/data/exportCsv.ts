import { categories, ratingLevels } from "./framework";
import type { EvaluationSnapshot } from "./example";

const esc = (v: string | number) => {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const label = (v: number) => ratingLevels.find((l) => l.value === v)?.label ?? "Not rated";

export function slugify(s: string) {
  return (s || "evaluation").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "evaluation";
}

export function download(filename: string, text: string) {
  const blob = new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function evaluationCsv(s: EvaluationSnapshot): string {
  const rows: (string | number)[][] = [
    ["Course", s.courseName],
    ["Evaluator", s.evaluatorName],
    ["Date", s.date],
    [],
    ["Category", "Criterion", "Rating (1-4)", "Level", "Notes"],
  ];
  const all: number[] = [];
  for (const cat of categories) {
    const vals: number[] = [];
    for (const cr of cat.criteria) {
      const v = s.ratings[cr.id] || 0;
      if (v) { vals.push(v); all.push(v); }
      rows.push([cat.name, cr.name, v || "", label(v), s.notes[cr.id] || ""]);
    }
    const avg = vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : "";
    rows.push([cat.name, "Category average", avg, "", ""]);
  }
  rows.push([], ["Overall", "", all.length ? (all.reduce((a, b) => a + b, 0) / all.length).toFixed(2) : "", "", ""]);
  return rows.map((r) => r.map(esc).join(",")).join("\r\n");
}

export interface CalibrationRow {
  category: string;
  criterion: string;
  id: string;
  a: number;
  b: number;
  gap: number;
  status: "agree" | "close" | "discuss" | "missing";
}

export function compare(a: EvaluationSnapshot, b: EvaluationSnapshot) {
  const rows: CalibrationRow[] = [];
  for (const cat of categories)
    for (const cr of cat.criteria) {
      const x = a.ratings[cr.id] || 0;
      const y = b.ratings[cr.id] || 0;
      const gap = x && y ? Math.abs(x - y) : -1;
      rows.push({
        category: cat.name, criterion: cr.name, id: cr.id, a: x, b: y, gap,
        status: gap < 0 ? "missing" : gap === 0 ? "agree" : gap === 1 ? "close" : "discuss",
      });
    }
  const both = rows.filter((r) => r.gap >= 0);
  const exact = both.filter((r) => r.gap === 0).length;
  const adjacent = both.filter((r) => r.gap <= 1).length;
  // Crossing the meets-standard line (2 vs 3) changes the verdict even when the gap is 1.
  const verdictSplits = both.filter((r) => (r.a >= 3) !== (r.b >= 3)).length;
  return {
    rows,
    compared: both.length,
    exact: both.length ? exact / both.length : 0,
    adjacent: both.length ? adjacent / both.length : 0,
    verdictSplits,
  };
}

export function calibrationCsv(a: EvaluationSnapshot, b: EvaluationSnapshot): string {
  const { rows } = compare(a, b);
  const an = a.evaluatorName || "Reviewer A";
  const bn = b.evaluatorName || "Reviewer B";
  const out: (string | number)[][] = [
    ["Course", a.courseName || b.courseName],
    [],
    ["Category", "Criterion", an, bn, "Gap", "Status", `${an} notes`, `${bn} notes`],
    ...rows.map((r) => [r.category, r.criterion, r.a || "", r.b || "", r.gap < 0 ? "" : r.gap, r.status, a.notes[r.id] || "", b.notes[r.id] || ""]),
  ];
  return out.map((r) => r.map(esc).join(",")).join("\r\n");
}
