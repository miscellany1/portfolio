import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useEvaluationStore } from "../stores/evaluationStore";
import { decodeSnapshot, teachReadyExample, sampleSecondReviewer, type EvaluationSnapshot } from "../data/example";
import { compare, calibrationCsv, download, slugify } from "../data/exportCsv";
import { ratingLevels } from "../data/framework";

function parse(input: string): EvaluationSnapshot | null {
  const t = input.trim();
  if (!t) return null;
  const m = t.match(/[?&]e=([A-Za-z0-9_-]+)/);
  return decodeSnapshot(m ? m[1] : t);
}

const statusStyle = {
  agree: { label: "Agree", cls: "bg-green-500/10 text-green-700 border-green-500/30" },
  close: { label: "Off by one", cls: "bg-amber-400/10 text-amber-700 border-amber-400/40" },
  discuss: { label: "Discuss", cls: "bg-red-400/10 text-red-700 border-red-400/40" },
  missing: { label: "Not rated", cls: "bg-surface-overlay text-text-secondary border-border-subtle" },
} as const;

const pct = (n: number) => `${Math.round(n * 100)}%`;

function Pill({ v }: { v: number }) {
  const lvl = ratingLevels.find((l) => l.value === v);
  if (!lvl) return <span className="text-text-secondary">-</span>;
  return (
    <span className={`inline-flex w-8 h-8 items-center justify-center rounded-md border font-semibold ${lvl.bgClass} ${lvl.borderClass} ${lvl.textClass}`} title={lvl.label}>
      {v}
    </span>
  );
}

export function CalibratePage() {
  const store = useEvaluationStore();
  const mine: EvaluationSnapshot | null = store.getRatedCount() > 0
    ? { courseName: store.courseName, evaluatorName: store.evaluatorName || "You", date: store.date, ratings: store.ratings, notes: store.notes }
    : null;

  const [aText, setAText] = useState("");
  const [bText, setBText] = useState("");
  const [demo, setDemo] = useState(false);
  const [onlyGaps, setOnlyGaps] = useState(false);

  const a = demo ? teachReadyExample : aText ? parse(aText) : mine;
  const b = demo ? sampleSecondReviewer : parse(bText);
  const aErr = !demo && aText.trim() !== "" && !a;
  const bErr = !demo && bText.trim() !== "" && !b;

  const result = useMemo(() => (a && b ? compare(a, b) : null), [a, b]);
  const an = a?.evaluatorName || "Reviewer A";
  const bn = b?.evaluatorName || "Reviewer B";
  const courseMismatch = a && b && a.courseName && b.courseName && a.courseName.trim().toLowerCase() !== b.courseName.trim().toLowerCase();

  const field = "w-full rounded-lg border border-border-subtle bg-surface-raised px-3 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 focus:outline-none focus:border-accent";

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
        <h1 className="text-2xl font-bold text-text-primary">Calibrate Two Reviewers</h1>
        <p className="text-sm text-text-secondary mt-2 max-w-2xl mx-auto">
          A rubric is only defensible if two people using it land in the same place. Compare two evaluations of the same course to see where reviewers agree, and where the criteria need a conversation.
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 mb-4 no-print">
        <label className="block">
          <span className="block text-xs font-semibold uppercase tracking-wide text-text-secondary mb-1.5">Reviewer A</span>
          <input
            className={field}
            placeholder={mine ? `Using your evaluation (${mine.courseName || "untitled"}), or paste a share link` : "Paste a share link"}
            value={demo ? "" : aText}
            onChange={(e) => { setDemo(false); setAText(e.target.value); }}
          />
          {aErr && <span className="text-xs text-red-600 mt-1 block">That doesn't look like a CourseEval share link.</span>}
        </label>
        <label className="block">
          <span className="block text-xs font-semibold uppercase tracking-wide text-text-secondary mb-1.5">Reviewer B</span>
          <input
            className={field}
            placeholder="Paste a share link from a second reviewer"
            value={demo ? "" : bText}
            onChange={(e) => { setDemo(false); setBText(e.target.value); }}
          />
          {bErr && <span className="text-xs text-red-600 mt-1 block">That doesn't look like a CourseEval share link.</span>}
        </label>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3 mb-10 no-print">
        <button
          type="button"
          onClick={() => { setDemo(true); setAText(""); setBText(""); }}
          className="px-4 py-2 border border-border-subtle hover:border-accent bg-surface-raised text-text-primary rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
          Try a Sample Comparison
        </button>
        {demo && <span className="text-xs text-text-secondary">TeachReady example vs. a fictional second reviewer</span>}
      </div>

      {!result && (
        <p className="text-center text-sm text-text-secondary">
          Each reviewer scores the course on their own, copies their share link from the Results page, and pastes it here.
        </p>
      )}

      {result && a && b && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {courseMismatch && (
            <p className="mb-4 rounded-lg border border-amber-400/40 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-800">
              These evaluations name different courses ("{a.courseName}" and "{b.courseName}"). Calibration only means something on the same course.
            </p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[
              ["Exact agreement", pct(result.exact)],
              ["Within one point", pct(result.adjacent)],
              ["Verdict splits", String(result.verdictSplits)],
              ["Criteria compared", `${result.compared}/13`],
            ].map(([k, v]) => (
              <div key={k} className="bg-surface-raised border border-border-subtle rounded-xl p-4 text-center shadow-sm">
                <p className="text-2xl font-bold text-text-primary">{v}</p>
                <p className="text-xs text-text-secondary uppercase tracking-wide mt-1">{k}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-text-secondary mb-4">
            A <strong className="text-text-primary">verdict split</strong> is when one reviewer says a criterion meets the standard (3+) and the other says it doesn't. Those matter most, even when the gap is a single point.
          </p>

          <div className="flex items-center justify-between mb-3 no-print">
            <label className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer">
              <input type="checkbox" checked={onlyGaps} onChange={(e) => setOnlyGaps(e.target.checked)} className="accent-[var(--color-accent)]" />
              Show disagreements only
            </label>
            <button
              type="button"
              onClick={() => download(`${slugify(a.courseName || b.courseName)}-calibration.csv`, calibrationCsv(a, b))}
              className="px-4 py-2 bg-surface-overlay hover:bg-border-subtle text-text-primary rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              Export CSV
            </button>
          </div>

          <div className="bg-surface-raised border border-border-subtle rounded-xl shadow-sm divide-y divide-border-subtle">
            <div className="hidden sm:grid grid-cols-[1fr_4rem_4rem_7rem] gap-3 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-text-secondary">
              <span>Criterion</span>
              <span className="text-center truncate" title={an}>{an.split(" ")[0]}</span>
              <span className="text-center truncate" title={bn}>{bn.split(" ")[0]}</span>
              <span className="text-right">Status</span>
            </div>
            {result.rows
              .filter((r) => !onlyGaps || r.status === "close" || r.status === "discuss")
              .map((r) => {
                const st = statusStyle[r.status];
                const split = r.a && r.b && (r.a >= 3) !== (r.b >= 3);
                const na = a.notes[r.id];
                const nb = b.notes[r.id];
                return (
                  <div key={r.id} className="px-4 py-3">
                    <div className="grid grid-cols-[1fr_auto_auto] sm:grid-cols-[1fr_4rem_4rem_11rem] gap-3 items-center">
                      <div>
                        <p className="text-sm font-medium text-text-primary">{r.criterion}</p>
                        <p className="text-xs text-text-secondary">{r.category}</p>
                      </div>
                      <div className="flex justify-center"><Pill v={r.a} /></div>
                      <div className="flex justify-center"><Pill v={r.b} /></div>
                      <div className="col-span-3 sm:col-span-1 flex sm:justify-end gap-1.5 flex-wrap">
                        {split && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-red-400/10 text-red-700 border-red-400/40">Verdict split</span>}
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${st.cls}`}>{st.label}</span>
                      </div>
                    </div>
                    {(r.status === "close" || r.status === "discuss") && (na || nb) && (
                      <div className="mt-2 grid gap-2 sm:grid-cols-2 text-xs text-text-secondary">
                        <p className="rounded-md bg-surface-overlay px-3 py-2"><span className="font-semibold text-text-primary">{an}:</span> {na || "No note."}</p>
                        <p className="rounded-md bg-surface-overlay px-3 py-2"><span className="font-semibold text-text-primary">{bn}:</span> {nb || "No note."}</p>
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
