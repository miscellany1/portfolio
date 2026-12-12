/*
 * The Conversation: scenario content.
 * Everything a designer would edit lives here. The engine (app.js) never hard-codes story text.
 *
 * Scoring per decision: A = 3 (+1 rapport), B = 2 (0 rapport), C = 1 (-1 rapport).
 * Rapport accumulates across the conversation. Yuki's reaction comes from the running total:
 * >= 1 warm, 0 neutral, < 0 guarded. The latest choice always counts: a best answer lifts a
 * guarded reaction to neutral, and a weak answer drops a warm reaction to neutral.
 * While rapport is negative she also enters each decision guarded.
 */
window.CONVERSATION = {
  id: "the-conversation",
  title: "The Conversation",
  subtitle: "Navigating Your First Difficult Performance Discussion",
  character: { name: "Yuki", fullName: "Yuki Tanaka" },

  objectives: [
    "Open a hard conversation with specific observations and real concern",
    "Acknowledge pushback and find the root cause before solving",
    "Close with a specific plan you build together"
  ],

  sprites: {
    open: { src: "assets/yuki-open.webp", alt: "Yuki, sitting upright and attentive" },
    guarded: { src: "assets/yuki-guarded.webp", alt: "Yuki, arms crossed, guarded" },
    warm: { src: "assets/yuki-warm.webp", alt: "Yuki, resting her chin on her hand, relaxed" }
  },

  intro: [
    "You're a brand new team lead who was promoted three months ago.",
    "One of your strongest designers, Yuki Tanaka, has been slipping. Three rounds on the Nexus mockups. The Henderson pitch deck two days late. Quiet and disengaged in standups.",
    "Your manager suggested you address it. You scheduled a 1:1. Yuki just sat down."
  ],

  decisions: [
    {
      id: "dp1",
      label: "Opening the Conversation", short: "Opening", moment: "the opening",
      sprite: "open",
      setup: [{ speaker: "Yuki", text: "Hey, what's up? Your calendar invite just said 'Check-in'. Is this about the Henderson project?" }],
      prompt: "What should you say?",
      choices: {
        A: "Thanks for making time. I've noticed some changes in your recent work... I'm not here to lecture. I just want to understand what's going on.",
        B: "I'll get right to it. Your recent work quality has been below your usual standard... We need to talk about what's going on.",
        C: "So, hey... I just wanted to, you know, chat. Things are good, right? I mean, mostly good."
      },
      reactions: {
        warm: { sprite: "open", text: "Oh... I didn't realize it was that obvious. Yeah, it's been a rough few weeks." },
        neutral: { sprite: "guarded", text: "Okay... I mean, everyone has off weeks." },
        guarded: { sprite: "guarded", text: "What kind of stuff? Just say what you mean." }
      },
      coaching: "Be specific and lead with concern, not accusation. Vague openings create anxiety; harsh openings create defensiveness.",
      review: {
        A: "Led with empathy and specific observations, framed as concern not accusation.",
        B: "Got to the point but came across as cold. Yuki stiffened.",
        C: "Vague and apologetic opener created anxiety and eroded trust."
      },
      best: "Be specific and lead with concern. Name what you've observed and frame it as out of character."
    },
    {
      id: "dp2",
      label: "Handling Pushback", short: "Pushback", moment: "her pushback",
      sprite: "guarded",
      setup: [{ speaker: "Yuki", text: "Honestly? I've been one of the strongest people on this team for two years. I stayed late finishing Sarah's projects when she left. One rough stretch and I'm getting called in for a talk?" }],
      prompt: "How do you respond to her pushback?",
      choices: {
        A: "You're absolutely right. Your track record speaks for itself... That's actually why this conversation matters to me. What's been weighing on you?",
        B: "I hear you, and your contributions have been valuable. But the recent issues are real. Let's focus on what's happening now.",
        C: "You know what, you're right. I'm probably making too big a deal of this. Let's just forget I said anything."
      },
      reactions: {
        warm: { sprite: "warm", text: "...thanks for saying that. Honestly, nobody's actually acknowledged the Sarah thing until now." },
        neutral: { sprite: "guarded", text: "Fine. What do you want me to do differently?" },
        guarded: { sprite: "guarded", text: "Oh. Okay... so I guess we're done here?" }
      },
      coaching: "Acknowledge the emotion before redirecting. Backing down communicates that pushing back works, and the performance issue remains unaddressed.",
      review: {
        A: "Validated her track record and acknowledged the Sarah situation by name.",
        B: "Acknowledged contributions but pivoted to the problem too quickly.",
        C: "Backed down entirely. Taught Yuki that pushback works."
      },
      best: "Acknowledge the emotion before redirecting. Skipping validation makes people feel unheard."
    },
    {
      id: "dp3",
      label: "Exploring Root Cause", short: "Root cause", moment: "the root cause",
      sprite: "warm",
      setup: [
        { speaker: "Yuki", text: "Look... after Sarah left, I just picked up her work because nobody else was going to. That was five months ago. Nobody backfilled the role, nobody adjusted my workload." },
        { speaker: "Yuki", text: "Now I'm getting three sets of conflicting priorities from three different project leads. I don't even know what's important anymore. I'm just... tired." }
      ],
      prompt: "Yuki just told you what's actually going on. What do you do with that?",
      choices: {
        A: "I appreciate you telling me that. Before we talk about next steps, what would be most helpful for you right now?",
        B: "That makes sense. I didn't realize how much Sarah's departure was still affecting your workload. Let's figure out how to reprioritize.",
        C: "I understand it's been tough, but everyone deals with extra workload sometimes. What's your plan to get your quality back up?"
      },
      reactions: {
        warm: { sprite: "open", text: "Honestly, just hearing you ask that helps. If I could get clarity on which projects actually matter, and maybe hand off one of the accounts, I think I could get back to where I was." },
        neutral: { sprite: "guarded", text: "Yeah. That would help. What are you thinking?" },
        guarded: { sprite: "guarded", text: "I guess I'll just figure it out." }
      },
      coaching: "When someone reveals a root cause, resist jumping to solutions. Asking \"what would help?\" gives them ownership and surfaces information you may not have considered.",
      review: {
        A: "Asked what would be most helpful before jumping to solutions.",
        B: "Acknowledged the workload issue but moved to solutions too fast.",
        C: "Dismissed the root cause and focused only on output."
      },
      best: "Resist the urge to jump to solutions. Asking \"what would help?\" gives ownership and surfaces information you wouldn't have thought of."
    },
    {
      id: "dp4",
      label: "Setting Next Steps", short: "Next steps", moment: "the wrap-up",
      sprite: "open",
      setup: [{ speaker: null, text: "Yuki looks at you, waiting to hear what happens next." }],
      prompt: "The conversation is winding down. What do you say?",
      choices: {
        A: "I'll meet with the project leads to clarify your priorities. Weekly check-ins for the next month to remove blockers. We can revisit that hand-off. Does that feel right?",
        B: "Let me look into reprioritizing your projects. I need to see improvement on the Patel wireframes by Friday. Let's check in again in two weeks.",
        C: "Well, I'm glad we talked. Just... try to bring it back up to your usual level, okay? My door's always open."
      },
      reactions: {
        warm: { sprite: "warm", text: "That actually sounds really reasonable. Yeah, I think that would make a big difference. Thank you." },
        neutral: { sprite: "guarded", text: "Okay. I'll make sure the Patel stuff is solid." },
        guarded: { sprite: "guarded", text: "Sure." }
      },
      coaching: "Effective action plans are specific, time-bound, and collaboratively created. \"My door is always open\" puts the burden on the employee. Structured check-ins put it where it belongs: on the manager.",
      review: {
        A: "Co-created a specific, time-bound plan with structured check-ins.",
        B: "Set a deadline but left Yuki feeling like she was on probation.",
        C: "Left it vague. Nothing will change."
      },
      best: "Effective action plans are specific, time-bound, and co-created. Structured check-ins put accountability where it belongs: on the manager."
    }
  ],

  scoring: {
    points: { A: 3, B: 2, C: 1 },
    rapport: { A: 1, B: 0, C: -1 },
    max: 12,
    tiers: [
      { min: 10, label: "Supportive Leader", tone: "good", text: "Yuki leaves the conversation feeling heard, supported, and clear on expectations. The working relationship is strengthened, and the performance issue now has a real path forward." },
      { min: 6, label: "Mixed Signals", tone: "mixed", text: "Yuki understands there's a problem but isn't sure you're in her corner. Improvement may happen, but engagement has taken a hit." },
      { min: 0, label: "Missed Opportunity", tone: "poor", text: "The conversation either never happened or made things worse. Expect no improvement and possible attrition." }
    ]
  },

  // Prompts for the "plan your own conversation" builder at the end of the debrief.
  builder: {
    intro: "Think of someone you need to give feedback to, at work or anywhere else. Draft what you'd say using SBI+I. Nothing you type leaves this page.",
    fields: [
      { key: "situation", label: "Situation", prompt: "When and where did it happen?", placeholder: "In Tuesday's client call..." },
      { key: "behavior", label: "Behavior", prompt: "What exactly did they do or say? Describe it like a camera would.", placeholder: "you answered the budget question before I could..." },
      { key: "impact", label: "Impact", prompt: "What effect did it have, on you, the team, or the work?", placeholder: "the client heard two different numbers and asked which was right." },
      { key: "intent", label: "Intent", prompt: "What do you want for them, or what do you want to understand?", placeholder: "I want us to look aligned in front of clients. Can we agree who answers what next time?" }
    ]
  },

  sbi: [
    { label: "Situation", text: "\"In last Thursday's standup...\"" },
    { label: "Behavior", text: "\"I noticed you cut off two teammates mid-sentence.\"" },
    { label: "Impact", text: "\"It made the room go quiet and people stopped sharing.\"" },
    { label: "Intent", text: "\"I know that's not the environment you want to create.\"" }
  ]
};
