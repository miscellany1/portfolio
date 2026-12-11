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
  image?: string;
  featured?: boolean;
}

export const projects: Project[] = [
  {
    slug: "the-conversation",
    hook:
      "Sit across from a struggling employee and handle the conversation. Every choice is scored against the SBI+I feedback model.",
    title: "The Conversation",
    image: "/thumbs/the-conversation.webp",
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
    extraUrl: "/the-conversation-rebuilt",
    extraLabel: "Rebuilt as custom SCORM, no Storyline",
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
    slug: "mindmaze",
    hook:
      "A fantasy text adventure where spotting cognitive biases is the only way through the maze.",
    title: "MindMaze",
    image: "/thumbs/mindmaze.webp",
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
    demoUrl: "/course-eval/dist/index.html",
    caseStudyUrl: "/courseeval-in-practice",
    caseStudyLabel: "See It in Action",
  },
  {
    slug: "teachready",
    hook:
      "A Rise course that gets university faculty ready to run a clear, engaging online course in Canvas.",
    title: "TeachReady",
    image: "/thumbs/teachready.webp",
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
    extraUrl: "/teachready-rebuilt",
    extraLabel: "Rebuilt without Rise and revised from the audit",
  },
];
