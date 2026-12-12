import { motion } from 'framer-motion';
import type { ChoiceRecord, TriageRecord } from '../../data/scenarios/types.ts';
import { calibrationSummary, CONFIDENCE_LABELS, isRight, type CalibrationPoint } from '../../game/calibration.ts';
import { LEVEL_NAMES } from '../../data/triage.ts';

interface Props {
  choiceHistory: ChoiceRecord[];
  triageHistory: TriageRecord[];
}

export const SkillsReport = ({ choiceHistory, triageHistory }: Props) => {
  const points: CalibrationPoint[] = [
    ...choiceHistory.filter((c) => c.confidence).map((c) => ({ confidence: c.confidence!, right: isRight(c.quality) })),
    ...triageHistory.map((t) => ({ confidence: t.confidence, right: t.correct })),
  ];
  const cal = calibrationSummary(points);
  const phish = triageHistory.filter((t) => t.isPhishing);
  const legit = triageHistory.filter((t) => !t.isPhishing);
  const peak = triageHistory.reduce((m, t) => Math.max(m, t.level), 0);
  const reported = phish.filter((t) => t.action === 'report').length;
  const caught = phish.filter((t) => t.action !== 'trust').length;
  const falseAlarms = legit.filter((t) => t.action === 'report').length;

  if (!points.length && !triageHistory.length) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cal.score !== null && (
        <motion.div className="space-y-4 rounded-xl border border-border-subtle bg-surface-raised p-5 shadow-sm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">Calibration</h3>
            <span className="font-mono text-2xl font-bold text-text-primary">{cal.score}</span>
          </div>
          <p className="text-sm text-text-secondary">
            How well your confidence matched your accuracy. In security, knowing when you don't know is as important as knowing the answer.
          </p>
          <div className="space-y-2">
            {cal.byLevel.map((l) => {
              const pct = l.total ? Math.round((l.right / l.total) * 100) : 0;
              return (
                <div key={l.confidence}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-text-primary">When {CONFIDENCE_LABELS[l.confidence].toLowerCase()}</span>
                    <span className="font-mono text-text-secondary">{l.total ? `${l.right}/${l.total} right` : 'never chosen'}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-overlay">
                    <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-sm text-text-primary">
            {cal.overconfident === 0
              ? 'You were never certain about a wrong answer. That’s the habit that keeps people from getting phished.'
              : `${cal.overconfident} time${cal.overconfident === 1 ? '' : 's'} you were certain and wrong. Those are the moments to revisit.`}
          </p>
        </motion.div>
      )}

      {triageHistory.length > 0 && (
        <motion.div className="space-y-4 rounded-xl border border-border-subtle bg-surface-raised p-5 shadow-sm" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-text-secondary">Inbox Triage</h3>
            <span className="text-sm font-semibold text-text-primary">Peak: {peak} &middot; {LEVEL_NAMES[peak]}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              [phish.length ? `${caught}/${phish.length}` : '-', 'Phishing caught'],
              [phish.length ? `${Math.round((reported / phish.length) * 100)}%` : '-', 'Reported'],
              [String(falseAlarms), 'False alarms'],
            ].map(([v, k]) => (
              <div key={k} className="rounded-lg border border-border-subtle bg-surface-overlay p-3">
                <p className="font-mono text-lg font-bold text-text-primary">{v}</p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">{k}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-text-primary">
            {phish.length === 0
              ? 'No phishing came through your triage this week.'
              : reported === phish.length
                ? 'You reported every phishing email you caught. That’s what lets a security team protect everyone else.'
                : caught > reported
                  ? 'You caught more phishing than you reported. Deleting keeps you safe, but reporting protects the whole company.'
                  : 'Review the red flags on the emails that got through, especially the domains.'}
          </p>
        </motion.div>
      )}
    </div>
  );
};
