import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../stores/gameStore.ts';
import { Button } from '../components/common/Button.tsx';

export const LandingPage = () => {
  const navigate = useNavigate();
  const gameStarted = useGameStore((s) => s.gameStarted);
  const startGame = useGameStore((s) => s.startGame);
  const resetGame = useGameStore((s) => s.resetGame);
  const currentDay = useGameStore((s) => s.currentDay);
  const gameCompleted = useGameStore((s) => s.gameCompleted);

  const handleStart = () => {
    startGame();
    navigate('/scenario/monday');
  };

  const handleResume = () => {
    navigate(`/scenario/${currentDay}`);
  };

  const handleRestart = () => {
    resetGame();
    startGame();
    navigate('/scenario/monday');
  };

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 text-center">
      <motion.div
        className="max-w-2xl space-y-8"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Logo / Title */}
        <div className="space-y-4">
          <motion.div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', damping: 15, delay: 0.2 }}
          >
            <svg className="h-10 w-10 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 4.6-3 8.6-7 10-4-1.4-7-5.4-7-10V6l7-3z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4" /></svg>
          </motion.div>
          <h1 className="text-4xl font-bold tracking-tight text-text-primary md:text-5xl">
            Cyber<span className="text-accent">wise</span>
          </h1>
          <p className="text-lg text-text-secondary">
            Cybersecurity Awareness Training
          </p>
        </div>

        {/* Description */}
        <motion.div
          className="space-y-3 rounded-xl border border-border-subtle bg-surface-raised p-6 shadow-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-sm leading-relaxed text-text-primary">
            Welcome to your first week at <span className="font-semibold text-accent">NovaTech</span>.
            As a new employee, you'll face real-world cybersecurity threats across five days - from phishing
            emails to incident response scenarios.
          </p>
          <p className="text-sm text-text-secondary">
            Every choice you make affects your <span className="font-medium text-text-primary">Security Score</span> and
            {' '}<span className="font-medium text-text-primary">Trust Level</span>. Can you survive the week
            and become a Security Champion?
          </p>
        </motion.div>

        {/* Features */}
        <motion.div
          className="grid grid-cols-3 gap-4 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {[
            { icon: 'M4 6h16v12H4z M4 7l8 6 8-6', label: '5 Scenarios' },
            { icon: 'M6 4v16 M6 6c4-2 6 2 12 0v8c-6 2-8-2-12 0', label: '20+ Decisions' },
            { icon: 'M8 4h8v5a4 4 0 01-8 0V4z M8 6H5a3 3 0 003 4 M16 6h3a3 3 0 01-3 4 M12 13v4 M8 20h8', label: '10 Achievements' },
          ].map((feat) => (
            <div key={feat.label} className="rounded-lg border border-border-subtle bg-surface-raised p-3 shadow-sm">
              <svg className="mx-auto h-6 w-6 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d={feat.icon} /></svg>
              <p className="mt-1 text-xs font-medium text-text-secondary">{feat.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Primary action */}
        <motion.div
          className="flex flex-col items-center gap-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          {!gameStarted || gameCompleted ? (
            <>
              <Button size="lg" onClick={handleStart}>
                Start Your First Week
              </Button>
              <Button variant="secondary" size="md" onClick={() => navigate('/days')}>
                Select a Day
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" onClick={handleResume}>
                Resume Training
              </Button>
              <div className="flex gap-3">
                <Button variant="secondary" size="md" onClick={() => navigate('/days')}>
                  Select a Day
                </Button>
                <Button variant="secondary" size="md" onClick={handleRestart}>
                  Start Over
                </Button>
              </div>
            </>
          )}
        </motion.div>

        {/* Footer links */}
        <motion.div
          className="flex justify-center gap-6 pt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <button
            onClick={() => navigate('/objectives')}
            className="text-sm text-text-secondary hover:text-text-primary transition-colors underline underline-offset-2 decoration-border-subtle cursor-pointer"
          >
            Learning Objectives
          </button>
          <span className="text-border-subtle">·</span>
          <button
            onClick={() => navigate('/about')}
            className="text-sm text-text-secondary hover:text-text-primary transition-colors underline underline-offset-2 decoration-border-subtle cursor-pointer"
          >
            About this Project
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};
