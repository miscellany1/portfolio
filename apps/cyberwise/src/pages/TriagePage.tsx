import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../stores/gameStore.ts';
import { DAY_LABELS, DAY_ORDER } from '../game/progression.ts';
import type { DayId } from '../data/scenarios/types.ts';
import {
  TRIAGE_PER_DAY, TRIAGE_MAX_LEVEL, LEVEL_NAMES, pickTriageEmail, triageOutcome,
  type TriageAction, type TriageEmail,
} from '../data/triage.ts';
import { ConfidencePicker, CalibrationNote } from '../components/scenario/ConfidencePicker.tsx';
import { calibrationMessage, type Confidence } from '../game/calibration.ts';
import { Button } from '../components/common/Button.tsx';

const ACTIONS: { id: TriageAction; label: string; sub: string; icon: string }[] = [
  { id: 'trust', label: 'Trust it', sub: 'Treat it as real', icon: 'M5 13l4 4L19 7' },
  { id: 'delete', label: 'Delete it', sub: 'Get rid of it quietly', icon: 'M6 7h12M10 7V5h4v2m-7 0 1 12h8l1-12' },
  { id: 'report', label: 'Report it', sub: 'Flag it to Security', icon: 'M5 21V4m0 0h11l-2 4 2 4H5' },
];

export const TriagePage = () => {
  const { dayId } = useParams<{ dayId: string }>();
  const navigate = useNavigate();
  const gameStarted = useGameStore((s) => s.gameStarted);
  const level = useGameStore((s) => s.triageLevel);
  const history = useGameStore((s) => s.triageHistory);
  const recordTriage = useGameStore((s) => s.recordTriage);

  const day = dayId as DayId;
  const todays = history.filter((h) => h.dayId === day);
  const [action, setAction] = useState<TriageAction | null>(null);
  const [result, setResult] = useState<{ email: TriageEmail; action: TriageAction; confidence: Confidence; levelBefore: number } | null>(null);

  useEffect(() => {
    if (!gameStarted || !DAY_ORDER.includes(day)) navigate('/');
  }, [gameStarted, day, navigate]);

  // The email on screen: the one just answered (while showing feedback), or the next adaptive pick.
  const usedIds = history.map((h) => h.emailId);
  const next = useMemo(() => pickTriageEmail(level, usedIds), [level, history.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const email = result ? result.email : next;
  const doneToday = todays.length >= TRIAGE_PER_DAY || (!email && !result);

  if (!DAY_ORDER.includes(day)) return null;

  const submit = (confidence: Confidence) => {
    if (!email || !action) return;
    const o = triageOutcome(email, action);
    setResult({ email, action, confidence, levelBefore: level });
    recordTriage({
      dayId: day, emailId: email.id, level: email.level, isPhishing: email.isPhishing,
      action, correct: o.correct, best: o.best, points: o.points, confidence,
    });
    setAction(null);
  };

  const outcome = result ? triageOutcome(result.email, result.action) : null;
  const cal = result && outcome ? calibrationMessage(result.confidence, outcome.correct) : null;
  const levelChange = result ? level - result.levelBefore : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">{DAY_LABELS[day]} wrap-up</p>
          <h1 className="text-xl font-bold text-text-primary">Inbox Triage</h1>
          <p className="text-sm text-text-secondary">
            Three emails before you log off. Get them right and they get harder.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">Threat level</p>
            <p className="text-sm font-semibold text-text-primary">
              {level} &middot; {LEVEL_NAMES[level]}
            </p>
          </div>
          <div className="flex gap-1" aria-label={`Threat level ${level} of ${TRIAGE_MAX_LEVEL}`}>
            {Array.from({ length: TRIAGE_MAX_LEVEL }, (_, i) => (
              <motion.span
                key={i}
                className={`h-6 w-2 rounded-sm ${i < level ? 'bg-accent' : 'bg-border-subtle'}`}
                animate={{ scaleY: i === level - 1 ? [1, 1.25, 1] : 1 }}
                transition={{ duration: 0.4 }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Progress pips */}
      <div className="flex gap-2">
        {Array.from({ length: TRIAGE_PER_DAY }, (_, i) => {
          const r = todays[i];
          const color = !r ? 'bg-border-subtle' : r.best ? 'bg-green-500' : r.correct ? 'bg-yellow-500' : 'bg-red-500';
          return <span key={i} className={`h-2 flex-1 rounded-full ${color}`} />;
        })}
      </div>

      {doneToday && !result ? (
        <TriageDone day={day} onContinue={() => navigate(`/transition/${day}`)} />
      ) : (
        email && (
          <AnimatePresence mode="wait">
            <motion.div key={email.id} className="space-y-4" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {/* Email */}
              <div className="overflow-hidden rounded-lg border border-slate-700/50 bg-slate-900">
                <div className="flex items-center gap-2 border-b border-slate-700/50 bg-slate-800 px-4 py-2">
                  <div className="flex gap-1.5">
                    <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
                    <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
                    <div className="h-2.5 w-2.5 rounded-full bg-green-500/60" />
                  </div>
                  <span className="ml-2 text-xs font-mono text-slate-400">NovaTech Mail</span>
                  <span className="ml-auto text-[11px] font-mono text-slate-500">Level {email.level}</span>
                </div>
                <div className="p-4">
                  <div className="mb-2 flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-0.5 text-xs text-slate-400">
                      <p className="text-sm font-semibold text-slate-200 break-all">{email.from}</p>
                      {email.replyTo && <p className="break-all">Reply-To: {email.replyTo}</p>}
                      <p>To: {email.to}</p>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">{email.timestamp}</span>
                  </div>
                  <p className="mb-2 text-sm font-medium text-slate-300">{email.subject}</p>
                  <p className="whitespace-pre-line break-words text-sm leading-relaxed text-slate-400">{email.body}</p>
                  {email.attachments && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {email.attachments.map((a) => (
                        <span key={a} className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-300">
                          <span aria-hidden="true">📎</span> {a}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {!result ? (
                <>
                  <div className="grid grid-cols-3 gap-2">
                    {ACTIONS.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setAction(a.id)}
                        aria-pressed={action === a.id}
                        className={`rounded-lg border p-3 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-accent/50 ${
                          action === a.id ? 'border-accent bg-accent/10' : 'border-border-subtle bg-surface-raised hover:border-accent/40'
                        }`}
                      >
                        <svg viewBox="0 0 24 24" className="mb-1 h-5 w-5 text-accent" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={a.icon} />
                        </svg>
                        <span className="block text-sm font-semibold text-text-primary">{a.label}</span>
                        <span className="block text-xs text-text-secondary">{a.sub}</span>
                      </button>
                    ))}
                  </div>
                  {action && <ConfidencePicker onPick={submit} hint="Before you find out: how confident are you in that call?" />}
                </>
              ) : (
                outcome && (
                  <motion.div
                    className="space-y-3 rounded-xl border border-border-subtle bg-surface-raised p-5 shadow-sm"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        outcome.best ? 'border-green-500/30 bg-green-500/10 text-green-600' : outcome.correct ? 'border-yellow-500/30 bg-yellow-500/10 text-yellow-700' : 'border-red-500/30 bg-red-500/10 text-red-600'
                      }`}>
                        {result.email.verdict}
                      </span>
                      <span className={`text-xs font-mono ${outcome.points >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                        Score {outcome.points >= 0 ? '+' : ''}{outcome.points}
                      </span>
                      {levelChange !== 0 && (
                        <span className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold ${levelChange > 0 ? 'bg-accent/10 text-accent' : 'bg-surface-overlay text-text-secondary'}`}>
                          {levelChange > 0 ? `Level up: ${LEVEL_NAMES[level]}` : `Easing off to ${LEVEL_NAMES[level]}`}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-text-primary">{outcome.headline}</h3>
                    <p className="text-sm leading-relaxed text-text-primary">{outcome.detail}</p>
                    <div className="rounded-lg border border-border-subtle bg-surface-overlay p-4">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-accent">
                        {result.email.isPhishing ? 'The red flags' : 'Why it’s legitimate'}
                      </p>
                      <ul className="list-disc space-y-1 pl-5 text-sm text-text-primary">
                        {result.email.tells.map((t) => <li key={t}>{t}</li>)}
                      </ul>
                    </div>
                    {cal && <CalibrationNote tone={cal.tone} text={cal.text} />}
                    <div className="flex justify-end pt-1">
                      <Button onClick={() => setResult(null)}>
                        {todays.length >= TRIAGE_PER_DAY ? 'Finish Triage' : 'Next Email'}
                      </Button>
                    </div>
                  </motion.div>
                )
              )}
            </motion.div>
          </AnimatePresence>
        )
      )}
    </div>
  );
};

const TriageDone = ({ day, onContinue }: { day: DayId; onContinue: () => void }) => {
  const history = useGameStore((s) => s.triageHistory);
  const todays = history.filter((h) => h.dayId === day);
  const level = useGameStore((s) => s.triageLevel);
  const caught = todays.filter((t) => t.correct).length;
  const reported = todays.filter((t) => t.isPhishing && t.action === 'report').length;
  const phish = todays.filter((t) => t.isPhishing).length;
  return (
    <motion.div className="space-y-5 rounded-xl border border-border-subtle bg-surface-raised p-6 text-center shadow-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h2 className="text-lg font-semibold text-text-primary">Inbox clear</h2>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Called correctly" value={`${caught}/${todays.length}`} />
        <Stat label="Phishing reported" value={phish ? `${reported}/${phish}` : '-'} />
        <Stat label="Tomorrow's level" value={`${level} · ${LEVEL_NAMES[level]}`} />
      </div>
      <Button size="lg" onClick={onContinue}>Wrap Up the Day</Button>
    </motion.div>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-lg border border-border-subtle bg-surface-overlay p-3">
    <p className="text-lg font-bold font-mono text-text-primary">{value}</p>
    <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">{label}</p>
  </div>
);
