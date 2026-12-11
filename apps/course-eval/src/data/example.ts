import type { RatingValue } from "./framework";

export interface EvaluationSnapshot {
  courseName: string;
  evaluatorName: string;
  date: string;
  ratings: Record<string, RatingValue>;
  notes: Record<string, string>;
}

// A completed evaluation of TeachReady, a Rise course by the same designer.
export const teachReadyExample: EvaluationSnapshot = {
  courseName: "TeachReady: Best Practices for Teaching Online",
  evaluatorName: "Liam Sheehan",
  date: "2026-12-11",
  ratings: {
    categorization: 3,
    "objective-alignment": 2,
    "content-accuracy": 3,
    scaffolding: 3,
    engagement: 3,
    "assessment-design": 2,
    navigation: 3,
    accessibility: 2,
    "visual-design": 3,
    "media-quality": 3,
    functionality: 3,
    regulatory: 2,
    "style-guide": 3,
  },
  notes: {
    "objective-alignment": "No stated course or lesson objectives, despite a lesson on writing measurable outcomes.",
    "assessment-design": "Recall-level knowledge checks with weak distractors and no answer feedback.",
    accessibility: "None of the six images has alt text, including the two instructional screenshots.",
    regulatory: "References ADA/WCAG, but research-backed claims carry no citations.",
    engagement: "Scenarios open six of eight lessons but are single-decision.",
  },
};

// A second, fictional reviewer used to demo calibration. Clearly labeled in the UI.
export const sampleSecondReviewer: EvaluationSnapshot = {
  courseName: "TeachReady: Best Practices for Teaching Online",
  evaluatorName: "Sample Reviewer (demo)",
  date: "2026-12-11",
  ratings: {
    categorization: 3,
    "objective-alignment": 1,
    "content-accuracy": 3,
    scaffolding: 3,
    engagement: 2,
    "assessment-design": 2,
    navigation: 4,
    accessibility: 2,
    "visual-design": 3,
    "media-quality": 3,
    functionality: 3,
    regulatory: 4,
    "style-guide": 3,
  },
  notes: {
    "objective-alignment": "No objectives anywhere. Fails the criterion outright.",
    engagement: "Scenarios are one click deep, so they read as decoration.",
    navigation: "Menu, progress and lesson order are very clear.",
    regulatory: "Accessibility law is covered accurately.",
  },
};

export function encodeSnapshot(s: EvaluationSnapshot): string {
  const json = JSON.stringify(s);
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeSnapshot(code: string): EvaluationSnapshot | null {
  try {
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(b64)));
    const s = JSON.parse(json);
    if (!s || typeof s !== "object" || typeof s.ratings !== "object") return null;
    return {
      courseName: String(s.courseName || ""),
      evaluatorName: String(s.evaluatorName || ""),
      date: String(s.date || ""),
      ratings: s.ratings,
      notes: s.notes || {},
    };
  } catch {
    return null;
  }
}
