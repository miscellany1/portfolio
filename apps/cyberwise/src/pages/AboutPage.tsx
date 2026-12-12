import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/common/Button.tsx';
import { Card } from '../components/common/Card.tsx';

const sections = [
  {
    title: 'Design Rationale',
    content: `Cyberwise uses a branching scenario simulation model - an evidence-based approach where learners make decisions in realistic contexts and receive immediate, specific feedback. This design pattern is well-supported by research in situated cognition and experiential learning.`,
  },
  {
    title: 'Bloom\'s Taxonomy Integration',
    content: `Each day's scenario targets a progressively higher cognitive level: from Knowledge (identifying phishing indicators) through Comprehension, Application, and Analysis, culminating in Evaluation (incident response decision-making). This scaffolded progression ensures learners build foundational understanding before tackling complex judgment calls.`,
  },
  {
    title: 'Gamification Framework',
    content: `The game mechanics - Security Score, Trust Level, Achievements, and multiple endings - leverage intrinsic motivation through competence feedback, autonomy in decision-making, and narrative engagement. The scoring system provides both formative assessment (per-choice feedback) and summative assessment (final report card).`,
  },
  {
    title: 'Feedback Design',
    content: `Every choice triggers a three-part feedback panel: quality rating with score impact, instructional explanation of why the choice matters, and real-world context connecting the scenario to actual cybersecurity practice. This approach follows Merrill's First Principles of Instruction by integrating new knowledge with real-world application.`,
  },
  {
    title: 'Confidence and Calibration',
    content: `Before seeing the outcome of any decision, learners rate how sure they are. The report card turns this into a calibration score: how well confidence matched accuracy. In security, the dangerous learner isn't the one who's unsure, it's the one who's certain and wrong, so the game makes that pattern visible instead of hiding it inside a single score.`,
  },
  {
    title: 'Adaptive Inbox Triage',
    content: `Each day ends with three emails to Trust, Delete, or Report. Two correct calls in a row raise the threat level, from obvious scams to thread hijacks and lookalike domains. A miss eases it back down. Reporting phishing scores higher than quietly deleting it, because reporting is the behavior that protects everyone else.`,
  },
  {
    title: 'Technical Implementation',
    content: `Built with React, TypeScript, Tailwind CSS, Framer Motion, and Zustand. The architecture separates pure game data and logic from UI components, making content easy to update without touching code. State persists to localStorage for session continuity. Fully static - no backend required.`,
  },
];

export const AboutPage = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-text-primary">About Cyberwise</h1>
        <p className="text-sm text-text-secondary">
          Design decisions, instructional strategy, and technical details.
        </p>
      </motion.div>

      <div className="space-y-4">
        {sections.map((section, i) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <Card variant="default" padding="md">
              <h2 className="mb-2 text-base font-semibold text-text-primary">{section.title}</h2>
              <p className="text-sm leading-relaxed text-text-secondary">{section.content}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card variant="outlined" padding="md">
        <h2 className="mb-2 text-base font-semibold text-text-primary">Tech Stack</h2>
        <div className="flex flex-wrap gap-2">
          {['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Zustand', 'React Router'].map(
            (tech) => (
              <span
                key={tech}
                className="rounded-full border border-border-subtle bg-surface-overlay px-3 py-1 text-xs font-medium text-text-secondary"
              >
                {tech}
              </span>
            )
          )}
        </div>
      </Card>

      <div className="flex justify-center gap-3 pt-4">
        <Button onClick={() => navigate('/')}>Back to Home</Button>
      </div>
    </div>
  );
};
