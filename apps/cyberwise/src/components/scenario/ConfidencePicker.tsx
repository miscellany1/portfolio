import { motion } from 'framer-motion';
import { CONFIDENCE_LABELS, type Confidence } from '../../game/calibration.ts';

interface ConfidencePickerProps {
  onPick: (c: Confidence) => void;
  hint?: string;
}

const STYLES: Record<Confidence, string> = {
  1: 'hover:border-amber-400/60 hover:bg-amber-400/10',
  2: 'hover:border-accent/60 hover:bg-accent/10',
  3: 'hover:border-green-500/60 hover:bg-green-500/10',
};

// Asked after the learner picks an answer, before they see the outcome.
export const ConfidencePicker = ({ onPick, hint }: ConfidencePickerProps) => (
  <motion.div
    className="rounded-lg border border-accent/30 bg-accent/5 p-4"
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.25 }}
    role="group"
    aria-labelledby="confidence-q"
  >
    <p id="confidence-q" className="text-sm font-semibold text-text-primary">
      How sure are you?
    </p>
    <p className="mb-3 text-xs text-text-secondary">
      {hint ?? 'Lock in your answer. Calibration counts: being certain and wrong is the most dangerous combination in security.'}
    </p>
    <div className="grid grid-cols-3 gap-2">
      {([1, 2, 3] as Confidence[]).map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onPick(c)}
          className={`rounded-lg border border-border-subtle bg-surface-raised px-3 py-2.5 text-sm font-medium text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-accent/50 ${STYLES[c]}`}
        >
          <span className="mb-1 flex justify-center gap-0.5" aria-hidden="true">
            {[1, 2, 3].map((i) => (
              <span key={i} className={`h-1.5 w-3 rounded-full ${i <= c ? 'bg-accent' : 'bg-border-subtle'}`} />
            ))}
          </span>
          {CONFIDENCE_LABELS[c]}
        </button>
      ))}
    </div>
  </motion.div>
);

export const CalibrationNote = ({ tone, text }: { tone: 'good' | 'warn' | 'bad'; text: string }) => {
  const cls = {
    good: 'border-green-500/30 bg-green-500/5 text-green-700',
    warn: 'border-amber-500/30 bg-amber-500/5 text-amber-700',
    bad: 'border-red-500/30 bg-red-500/5 text-red-700',
  }[tone];
  return (
    <div className={`rounded-lg border p-3 text-sm ${cls}`}>
      <span className="mr-1.5 text-xs font-semibold uppercase tracking-wider">Calibration</span>
      {text}
    </div>
  );
};
