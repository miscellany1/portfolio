import type { ChoiceQuality } from '../data/scenarios/types.ts';

// How sure the learner said they were before seeing the outcome.
export type Confidence = 1 | 2 | 3;

export const CONFIDENCE_LABELS: Record<Confidence, string> = {
  1: 'Guessing',
  2: 'Fairly sure',
  3: 'Certain',
};

// Probability each confidence level implies, used for a Brier-style calibration score.
const IMPLIED: Record<Confidence, number> = { 1: 0.4, 2: 0.7, 3: 0.95 };

export const isRight = (quality: ChoiceQuality) => quality === 'optimal' || quality === 'acceptable';

export interface CalibrationPoint {
  confidence: Confidence;
  right: boolean;
}

export const calibrationMessage = (confidence: Confidence, right: boolean): { tone: 'good' | 'warn' | 'bad'; text: string } => {
  if (right) {
    if (confidence === 3) return { tone: 'good', text: 'You were certain, and you were right. Well calibrated.' };
    if (confidence === 2) return { tone: 'good', text: 'You were fairly sure, and you were right. You can trust that instinct a little more.' };
    return { tone: 'warn', text: "You were guessing and got it right. Read why it works, so next time it isn't luck." };
  }
  if (confidence === 1) return { tone: 'warn', text: "You were guessing, and it didn't work out. When you're unsure, that's the moment to pause and ask." };
  if (confidence === 2) return { tone: 'bad', text: 'You were fairly sure, but this one got you. Worth slowing down on this pattern.' };
  return { tone: 'bad', text: "You were certain, and you were wrong. That's exactly the confidence attackers count on." };
};

// 0-100. 100 means your confidence always matched your accuracy.
export const calibrationScore = (points: CalibrationPoint[]): number | null => {
  if (!points.length) return null;
  const brier = points.reduce((s, p) => s + (IMPLIED[p.confidence] - (p.right ? 1 : 0)) ** 2, 0) / points.length;
  return Math.round((1 - brier) * 100);
};

export const calibrationSummary = (points: CalibrationPoint[]) => {
  const byLevel = ([1, 2, 3] as Confidence[]).map((c) => {
    const at = points.filter((p) => p.confidence === c);
    return { confidence: c, total: at.length, right: at.filter((p) => p.right).length };
  });
  return {
    score: calibrationScore(points),
    byLevel,
    overconfident: points.filter((p) => p.confidence === 3 && !p.right).length,
    underconfident: points.filter((p) => p.confidence === 1 && p.right).length,
  };
};
