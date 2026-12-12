export interface Project {
  slug: string;
  hook: string;
  title: string;
  subtitle: string;
  description: string;
  skills: string[];
  tech: string[];
  demoUrl: string;
  linkLabel?: string;
  caseStudyUrl?: string;
  caseStudyLabel?: string;
  extraUrl?: string;
  extraLabel?: string;
  extraBadge?: string;
  image?: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    slug: "the-conversation",
    hook:
      "Sit across from a struggling employee and handle the conversation. First built in Storyline, now a hand-coded SCORM package that's 95% lighter and fully trackable.",
    title: "The Conversation",
    image: "/thumbs/the-conversation.webp",
    subtitle: "Branching Scenario \u00B7 Custom SCORM",
    description:
      "A branching scenario where learners practice navigating a tough performance conversation, scored against the SBI+I feedback model. The debrief charts Yuki's mood across the conversation, lets learners replay any decision to see how she would have reacted, and ends with a builder for drafting a real SBI+I conversation. Originally built in Articulate Storyline, then rebuilt as a hand-coded SCORM 1.2 package.",
    skills: [
      "Branching scenario design",
      "Simulation-based assessment",
      "Feedback frameworks (SBI+I)",
      "Custom SCORM development",
    ],
    tech: ["Custom SCORM 1.2", "JavaScript", "Storyline (original)"],
    demoUrl: "/the-conversation-scorm/index.html",
    linkLabel: "Play Scenario",
    caseStudyUrl: "/the-conversation-rebuilt",
    caseStudyLabel: "Before & After",
    extraUrl: "/the-conversation",
    extraBadge: "Process",
    extraLabel: "How I designed the scenario",
    featured: true,
  },
  {
    slug: "teachready",
    hook:
      "A faculty course I audited, rebuilt without Rise, and revised. Same rubric, score up from 2.69 to 3.46, and 98% lighter to load.",
    title: "TeachReady",
    image: "/thumbs/teachready.webp",
    subtitle: "Faculty Course \u00B7 Custom SCORM",
    description:
      "An online teaching course for university faculty, first built in Articulate Rise. After a CourseEval audit, I rebuilt it as a hand-coded SCORM 1.2 course and fixed every finding. Experienced faculty can now test out of lessons, a capstone scenario pulls the whole course together, and a mixed final review shows growth against the pre-check.",
    skills: [
      "Faculty development",
      "Course evaluation and revision",
      "Assessment design",
      "Custom SCORM development",
    ],
    tech: ["Custom SCORM 1.2", "JavaScript", "Rise (original)"],
    demoUrl: "/teachready-scorm/index.html",
    linkLabel: "Take the Course",
    caseStudyUrl: "/teachready-rebuilt",
    caseStudyLabel: "Before & After",
    extraUrl: "/courseeval-in-practice",
    extraBadge: "Audit",
    extraLabel: "The audit that drove the rebuild",
    featured: true,
  },
  {
    slug: "cyberwise",
    hook:
      "Survive your first week at NovaTech without falling for phishing, pretexting, or careless data handling.",
    title: "CyberWise",
    image: "/thumbs/cyberwise.webp",
    subtitle: "Cybersecurity Awareness Training",
    description:
      "A scenario-based cybersecurity training experience that teaches employees to recognize phishing, social engineering, and data handling risks through realistic, branching decision scenarios with immediate corrective feedback. Learners rate their confidence before every call, and each day ends with an adaptive inbox triage that rewards reporting phishing over quietly deleting it.",
    skills: [
      "Scenario-based learning",
      "Branching narratives",
      "Confidence calibration",
      "Adaptive difficulty",
      "Risk awareness training",
    ],
    tech: ["React", "TypeScript", "Tailwind CSS", "Framer Motion"],
    demoUrl: "/cyberwise/",
    linkLabel: "Play Scenario",
    caseStudyUrl: "/cyberwise-process",
    featured: true,
  },
  {
    slug: "mindmaze",
    hook:
      "A fantasy cognitive bias game on a skill tree, rebuilt from Twine as custom SCORM. Learners have to spot each bias before they can name it.",
    title: "MindMaze",
    image: "/thumbs/mindmaze.webp",
    subtitle: "Cognitive Bias Learning Game",
    description:
      "Six rooms in a fantasy market, each hiding a cognitive bias, laid out on a skill tree that unlocks as you go. Learners first spot what's going wrong in a character's thinking in plain language, then name the bias, and a capstone pits each bias against its closest look-alike. Originally a Twine game for a university philosophy course, rebuilt as a tracked SCORM 1.2 package after I audited my own design.",
    skills: [
      "Gamification",
      "Skill tree progression",
      "Scenario-based assessment",
      "Distractor design",
      "Transfer to the workplace",
    ],
    tech: ["Custom SCORM 1.2", "JavaScript", "HTML/CSS", "Twine (original)"],
    demoUrl: "/mindmaze-scorm/index.html",
    linkLabel: "Play Game",
    caseStudyUrl: "/mindmaze-rebuilt",
    caseStudyLabel: "Case Study & Before/After",
  },
  {
    slug: "courseeval",
    hook:
      "A 13-criterion rubric tool that turns course reviews from gut feel into consistent, defensible scores.",
    title: "CourseEval",
    image: "/thumbs/courseeval.webp",
    subtitle: "Training Evaluation Framework",
    description:
      "A training evaluation framework I designed from the ground up, turned into an interactive tool. Reviewers score courses across content alignment, instructional design, learner experience, technical quality, and standards compliance, so quality reviews are consistent and defensible instead of based on gut feel.",
    skills: [
      "Evaluation frameworks",
      "Rubric design",
      "Quality assurance",
      "Standards alignment",
    ],
    tech: ["React", "TypeScript", "Zustand", "React Router"],
    demoUrl: "/courseeval/",
    caseStudyUrl: "/courseeval-in-practice",
    caseStudyLabel: "See It in Action",
  },
];
