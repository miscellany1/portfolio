import { Link, useNavigate } from "react-router-dom";
import { useEvaluationStore } from "../../stores/evaluationStore";
import { teachReadyExample } from "../../data/example";
import { motion } from "framer-motion";

export function Hero() {
  const navigate = useNavigate();
  const loadEvaluation = useEvaluationStore((s) => s.loadEvaluation);
  const openExample = () => {
    loadEvaluation(teachReadyExample);
    navigate("/results");
  };
  return (
    <section className="py-20 sm:py-28 text-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl sm:text-5xl font-bold text-text-primary tracking-tight">
          Course Evaluation
          <br />
          <span className="text-accent">Framework</span>
        </h1>
        <p className="mt-4 text-lg text-text-secondary max-w-2xl mx-auto">
          A systematic rubric for evaluating instructional quality across content
          alignment, design, learner experience, technical quality, and
          compliance.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/evaluate"
          className="inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-white font-medium rounded-lg transition-colors"
        >
          Start Evaluation
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 7l5 5m0 0l-5 5m5-5H6"
            />
          </svg>
        </Link>
        <button
          type="button"
          onClick={openExample}
          className="inline-flex items-center gap-2 px-6 py-3 border border-border-subtle hover:border-accent text-text-primary font-medium rounded-lg transition-colors cursor-pointer bg-surface-raised"
        >
          See a Completed Example
        </button>
        </div>
      </motion.div>
    </section>
  );
}
