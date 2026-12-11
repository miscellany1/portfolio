export interface Project {
  title: string;
  subtitle: string;
  description: string;
  skills: string[];
  tech: string[];
  demoUrl: string;
  linkLabel?: string;
  caseStudyUrl?: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    title: "The Conversation",
    subtitle: "Difficult Conversations Simulation",
    description:
      "An Articulate Storyline branching scenario where learners practice navigating a tough performance conversation. Four decision points test empathy, pushback handling, root-cause exploration, and action planning, with a dynamic results page that reviews every choice against best practice using the SBI+I framework.",
    skills: [
      "Branching scenario design",
      "Simulation-based assessment",
      "Feedback frameworks (SBI+I)",
      "Storyline development",
    ],
    tech: ["Articulate Storyline", "HTML", "CSS", "JavaScript"],
    demoUrl: "/the-conversation/TheConversation/story.html",
    linkLabel: "Play Scenario",
    caseStudyUrl: "/the-conversation",
    featured: true,
  },
  {
    title: "CyberWise",
    subtitle: "Cybersecurity Awareness Training",
    description:
      "A scenario-based cybersecurity training experience that teaches employees to recognize phishing, social engineering, and data handling risks through realistic, branching decision scenarios with immediate corrective feedback.",
    skills: [
      "Scenario-based learning",
      "Branching narratives",
      "Corrective feedback design",
      "Risk awareness training",
    ],
    tech: ["React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    demoUrl: "/cyberwise/dist/index.html",
    linkLabel: "Play Scenario",
    caseStudyUrl: "/cyberwise-process",
    featured: true,
  },
  {
    title: "MindMaze",
    subtitle: "Cognitive Bias Learning Game",
    description:
      "An interactive fiction game set in a fantasy world where players encounter cognitive biases through narrative choices. Built in Twine, it turns abstract psychological concepts into tangible decision points that reveal how biases shape thinking.",
    skills: [
      "Gamification",
      "Interactive narrative",
      "Cognitive psychology application",
      "Engagement design",
    ],
    tech: ["Twine", "HTML", "CSS"],
    demoUrl: "/mindmaze.html",
    linkLabel: "Play Game",
  },
  {
    title: "CourseEval",
    subtitle: "Training Evaluation Framework",
    description:
      "Built on the training evaluation framework I developed for Epic Games' Trust & Safety team. An interactive tool that walks reviewers through a structured rubric covering content alignment, instructional design, learner experience, technical quality, and standards compliance, so course quality gets judged consistently instead of by gut feel.",
    skills: [
      "Evaluation frameworks",
      "Rubric design",
      "Quality assurance",
      "Standards alignment",
    ],
    tech: ["React", "TypeScript", "Zustand", "React Router"],
    demoUrl: "/course-eval/dist/index.html",
  },
  {
    title: "TeachReady",
    subtitle: "Online Teaching Best Practices",
    description:
      "An Articulate Rise course designed for university faculty transitioning to online instruction. Covers course structure, asynchronous engagement strategies, accessible content design, and meaningful assessment in digital environments.",
    skills: [
      "Faculty development",
      "Online pedagogy",
      "Higher ed training",
      "Rapid authoring",
    ],
    tech: ["Articulate Rise"],
    demoUrl: "/teachready/launch.html",
  },
];
