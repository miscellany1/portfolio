/*
 * MindMaze content. Every word of the course lives here; app.js only renders it.
 * Each graded room has two steps:
 *   spot - what's going wrong in the thinking (plain language, no bias names)
 *   name - which bias that is
 * Every option carries its own feedback, written for this scene.
 */
window.MAZE = {
  id: "mindmaze",
  title: "The Mind Maze",
  subtitle: "A cognitive bias adventure",

  objectives: [
    "Recognize six common cognitive biases when they show up in someone's reasoning",
    "Tell each bias apart from the ones it's most often confused with",
    "Spot the same patterns in everyday workplace decisions"
  ],

  intro: [
    "Welcome, adventurer, to the Mind Maze. It winds through a bustling market where every stall hides a trap for the mind.",
    "The maze has three branches, and you choose your path. In each room you'll watch someone make a decision. First, spot what's going wrong in their thinking. Then name the bias behind it. Get both right on the first try to master the room.",
    "Clear a room to unlock the next one on its branch. Clear all six to open the Hall of Mirrors, where the biases start to look alike."
  ],

  biases: [
    "Confirmation bias",
    "Social proof",
    "Anchoring bias",
    "Gambler's fallacy",
    "Availability heuristic",
    "Self-serving bias"
  ],

  rooms: [
    {
      id: "confirmation",
      rune: "I",
      place: "The Potion Stall",
      scene: [
        "You're whisked into a crowded marketplace. At a potion stall, a customer turns a small green bottle over in his hands: a Youth Elixir, ten gold pieces.",
        { who: "Customer", line: "My aunt swore by these. Said she felt ten years younger." },
        "An herbalist at the next stall leans over.",
        { who: "Herbalist", line: "The Apothecaries' Guild tested that brew last spring. Forty drinkers, no difference at all." },
        { who: "Customer", line: "Guild scholars say whatever they're paid to say." },
        { who: "Vendor", line: "I drink one every morning myself, friend. Look at this skin." },
        { who: "Customer", line: "See? That's all I needed to hear." }
      ],
      spot: {
        prompt: "What's going wrong in the customer's thinking?",
        options: [
          { text: "He keeps the stories that support what he already believed and throws out the test that didn't.", correct: true,
            feedback: "Right. He walked in wanting it to work. His aunt's story and the vendor's skin fit that belief, so they count. The Guild's test doesn't, so it's dismissed as bought." },
          { text: "He's buying because so many other people already have.",
            feedback: "Not here. No crowd came into it. Look at which evidence he accepted and which he waved away." },
          { text: "He's stuck on the first price he heard.",
            feedback: "The price never moved and he never haggled. The problem is how he's weighing the evidence, not the number." }
        ]
      },
      name: {
        prompt: "Which bias is that?",
        options: [
          { text: "Confirmation bias", correct: true,
            feedback: "Exactly. Confirmation bias is favoring information that fits what you already believe and discounting what doesn't." },
          { text: "Social proof",
            feedback: "Social proof is following what other people are doing. This customer is filtering evidence to protect a belief he arrived with." },
          { text: "Anchoring bias",
            feedback: "Anchoring is leaning too hard on the first number or fact you hear. Nothing here works as an anchor." },
          { text: "Availability heuristic",
            feedback: "Close cousin, but availability is about judging odds by what comes to mind easily. He isn't estimating odds. He's choosing which evidence to believe." }
        ]
      },
      insight: {
        definition: "Confirmation bias is the tendency to seek out, favor, and remember information that supports what you already believe, and to discount information that challenges it.",
        tell: "Evidence that agrees gets a free pass. Evidence that disagrees gets interrogated.",
        atWork: "You're sure the new onboarding course works, so you quote the three glowing survey comments and skip the completion data showing half the learners dropped at module two."
      }
    },

    {
      id: "social-proof",
      rune: "II",
      place: "The Gathering Crowd",
      scene: [
        "The customer still hesitates. Ten gold is ten gold. But a small crowd has started to gather around the stall, and two travelers are already counting out coins.",
        { who: "Passerby", line: "Bought three last week. Half the village is drinking it now. Everyone's talking about it!" },
        "The customer looks at the line forming behind him.",
        { who: "Customer", line: "Well, if all these folk are buying, it can't be a swindle. I'll take three." }
      ],
      spot: {
        prompt: "What tipped the customer into buying?",
        options: [
          { text: "Seeing other people buy it, not anything new about the elixir itself.", correct: true,
            feedback: "Right. He learned nothing new about whether it works. The line behind him and 'half the village' did the convincing." },
          { text: "A dramatic story that made the elixir seem more likely to work than it is.",
            feedback: "The passerby's story isn't vivid or dramatic, and it's not about odds. The pull is the crowd, not the story." },
          { text: "He's been unlucky with potions before, so he figures this one's due to work.",
            feedback: "He never mentions past potions. Look at what changed between his hesitating and his buying." }
        ]
      },
      name: {
        prompt: "Which bias is that?",
        options: [
          { text: "Social proof", correct: true,
            feedback: "Exactly. Social proof is treating what other people do as evidence of what's right, especially when you're unsure." },
          { text: "Confirmation bias",
            feedback: "Confirmation bias is filtering evidence to fit a belief you already hold. Here the push comes from the crowd, not from his prior belief." },
          { text: "Anchoring bias",
            feedback: "Anchoring is about a first number or impression setting the reference point. The crowd isn't a reference point, it's pressure." },
          { text: "Gambler's fallacy",
            feedback: "The gambler's fallacy is about believing a streak changes the odds. No streak here." }
        ]
      },
      insight: {
        definition: "Social proof is the tendency to treat other people's choices as evidence of what's correct, especially when we're uncertain.",
        tell: "\"Everyone's doing it\" is standing in for \"here's why it works.\"",
        atWork: "A team adopts a new authoring tool because every L&D team on LinkedIn seems to be using it, without checking whether it solves their actual problem."
      }
    },

    {
      id: "anchoring",
      rune: "III",
      place: "The Rug Merchant",
      scene: [
        "Deeper in the market, a rug merchant catches your eye and unrolls a woven rug with a flourish.",
        { who: "Merchant", line: "Finest wool in three kingdoms. Two hundred gold, and that's a kindness." },
        "Two hundred! You laugh, counter at sixty, and after some theatrical sighing he lets it go for ninety. You walk away feeling like you robbed him.",
        "Two stalls down, the same rug hangs on a hook. Forty gold."
      ],
      spot: {
        prompt: "Why did ninety gold feel like a bargain?",
        options: [
          { text: "The opening price of two hundred set the reference point, so ninety felt cheap even though it wasn't.", correct: true,
            feedback: "Right. You never asked what the rug was worth. You only measured how far you'd pulled him down from two hundred." },
          { text: "You'd been overcharged earlier, so you figured you were due a good deal.",
            feedback: "Nothing earlier in the market cost you. The number that shaped your judgment came from this merchant." },
          { text: "You wanted the rug, so you ignored anything that said it was overpriced.",
            feedback: "Partly tempting, but you never saw the cheaper rug until after. What made ninety feel good was the number you started from." }
        ]
      },
      name: {
        prompt: "Which bias is that?",
        options: [
          { text: "Anchoring bias", correct: true,
            feedback: "Exactly. The first number you hear becomes the anchor, and every judgment after it adjusts from there, usually not far enough." },
          { text: "Gambler's fallacy",
            feedback: "The gambler's fallacy is about believing past outcomes change future odds. This is about a starting number." },
          { text: "Confirmation bias",
            feedback: "You weren't defending a belief you walked in with. The merchant handed you the reference point." },
          { text: "Self-serving bias",
            feedback: "Self-serving bias is about how we explain our successes and failures. This is about how a number shaped your sense of value." }
        ]
      },
      insight: {
        definition: "Anchoring bias is relying too heavily on the first piece of information you receive, usually a number, and adjusting insufficiently from it.",
        tell: "A judgment that's really a comparison to whatever came first.",
        atWork: "A vendor's opening quote of $80k makes $50k feel reasonable, even though the project was scoped at $30k."
      }
    },

    {
      id: "gamblers-fallacy",
      rune: "IV",
      place: "The Dice Table",
      scene: [
        "A ring of onlookers circles a dice table. Roll seven or higher on two dice and your bet pays double.",
        "A young farmer has bet on high five times in a row and lost all five. He empties the rest of his purse onto the table.",
        { who: "Farmer", line: "Five lows in a row? The dice owe me. This one's coming high, I can feel it." },
        "The dice clatter across the boards."
      ],
      spot: {
        prompt: "What's the flaw in the farmer's reasoning?",
        options: [
          { text: "He thinks the past rolls change the odds of the next one, but each roll is independent.", correct: true,
            feedback: "Right. The dice don't remember. The chance of rolling high is exactly what it was on the first throw." },
          { text: "He's betting because the crowd is cheering him on.",
            feedback: "The onlookers are watching, but he's not following them. Listen to his reason: 'the dice owe me.'" },
          { text: "He's fixated on how much he's already lost and can't think about anything else.",
            feedback: "The losses matter, but the core error is what he believes they mean for the next roll." }
        ]
      },
      name: {
        prompt: "Which bias is that?",
        options: [
          { text: "Gambler's fallacy", correct: true,
            feedback: "Exactly. The gambler's fallacy is believing that a run of one outcome makes the other more likely next time, when the events are independent." },
          { text: "Availability heuristic",
            feedback: "Availability is about how easily examples come to mind. The farmer isn't recalling examples, he's misreading a streak." },
          { text: "Anchoring bias",
            feedback: "Nothing here sets a reference number he adjusts from. The error is about chance and streaks." },
          { text: "Social proof",
            feedback: "The crowd is just watching. His bet comes from what he thinks the streak means." }
        ]
      },
      insight: {
        definition: "The gambler's fallacy is believing that past outcomes of a random, independent event change the odds of the next one.",
        tell: "\"We're due.\"",
        atWork: "\"The last three pilots flopped, so this one's bound to work.\" Each pilot succeeds or fails on its own design, not on the team's streak."
      }
    },

    {
      id: "availability",
      rune: "V",
      place: "The Caravan Yard",
      scene: [
        "At the edge of the market, a caravan leader is choosing a road home. Last night a bard sang a gripping ballad about bandits ambushing a wagon on the River Road. The whole tavern went quiet.",
        { who: "Caravan Leader", line: "Not the River Road. Not after that song. We take the Forest Road." },
        "The guild ledger nailed to the post shows last year's losses: two wagons on the River Road, seven on the Forest Road, mostly to washed-out bridges and wolves. She doesn't look at it."
      ],
      spot: {
        prompt: "How is the caravan leader judging the risk?",
        options: [
          { text: "By how vividly a danger comes to mind, instead of by how often it actually happens.", correct: true,
            feedback: "Right. The ballad made bandits easy to picture. Bridges and wolves are dull, so they barely register, even though the ledger says they're the bigger threat." },
          { text: "She's following what the rest of the tavern decided.",
            feedback: "The tavern went quiet, but nobody told her which road to take. The song itself is doing the work." },
          { text: "She already distrusted the River Road and is looking for reasons to avoid it.",
            feedback: "Nothing says she distrusted it before last night. The vivid story is what changed her mind." }
        ]
      },
      name: {
        prompt: "Which bias is that?",
        options: [
          { text: "Availability heuristic", correct: true,
            feedback: "Exactly. The availability heuristic is judging how likely something is by how easily examples come to mind. Vivid beats frequent." },
          { text: "Confirmation bias",
            feedback: "Confirmation bias protects a belief you already hold. She didn't hold one until the song gave her a memorable example." },
          { text: "Gambler's fallacy",
            feedback: "The gambler's fallacy is about streaks in random events. This is about a memorable story warping her sense of risk." },
          { text: "Social proof",
            feedback: "Social proof would be choosing a road because other caravans chose it. She's reacting to a story, not a crowd." }
        ]
      },
      insight: {
        definition: "The availability heuristic is judging how likely or common something is by how easily examples come to mind, so vivid or recent events feel more probable than they are.",
        tell: "Risk is being measured by how memorable it is.",
        atWork: "After one dramatic phishing incident dominates the all-hands, the team pours budget into that threat and neglects the quieter, more common ones in the data."
      }
    },

    {
      id: "self-serving",
      rune: "VI",
      place: "The Closing Bell",
      scene: [
        "The market bell rings. Bram the candle maker is packing up an empty stall, beaming.",
        { who: "Bram", line: "Sold out by midday! That's what happens when you've got an eye for quality and a silver tongue." },
        "You remember passing him yesterday. His table was full and his mood was foul.",
        { who: "Bram (yesterday)", line: "Rain kept everyone home, and the ones who came were too cheap to buy anything. Nothing I could do." }
      ],
      spot: {
        prompt: "What pattern shows up in how Bram explains his days?",
        options: [
          { text: "Good days are his doing. Bad days are the weather and the customers.", correct: true,
            feedback: "Right. Same stall, same candles, same Bram. When it goes well it's skill, when it goes badly it's circumstance." },
          { text: "He's repeating what the other merchants say about cheap customers.",
            feedback: "Maybe, but that's not the pattern. Compare how he explains the good day with how he explains the bad one." },
          { text: "He's judging today's sales against yesterday's, so today looks better than it is.",
            feedback: "Today really was good. The issue is who gets the credit and who gets the blame." }
        ]
      },
      name: {
        prompt: "Which bias is that?",
        options: [
          { text: "Self-serving bias", correct: true,
            feedback: "Exactly. Self-serving bias is crediting our successes to ourselves and blaming our failures on outside factors." },
          { text: "Confirmation bias",
            feedback: "Confirmation bias is about filtering evidence for a belief. Bram's pattern is specifically about credit and blame for his own results." },
          { text: "Anchoring bias",
            feedback: "Anchoring is leaning on a first reference point. Bram's issue is how he explains outcomes, not how he compares them." },
          { text: "Availability heuristic",
            feedback: "Availability is about estimating likelihood from memorable examples. Bram isn't estimating anything." }
        ]
      },
      insight: {
        definition: "Self-serving bias is attributing our successes to our own abilities and effort, and our failures to factors outside our control.",
        tell: "The credit and the blame always land in the most flattering place.",
        atWork: "When a launch goes well it's the design. When completion is low, \"learners are just too busy.\""
      }
    }
  ],

  // Skill tree: each branch opens with its first room; the second unlocks when the first is cleared.
  tree: [
    { name: "What We Believe", blurb: "How beliefs form and protect themselves", rooms: ["confirmation", "social-proof"] },
    { name: "Numbers and Odds", blurb: "How first numbers and streaks bend judgment", rooms: ["anchoring", "gamblers-fallacy"] },
    { name: "Stories We Tell", blurb: "How memory and ego rewrite what happened", rooms: ["availability", "self-serving"] }
  ],

  // Capstone: unlocks when all six rooms are cleared. Each mirror pits a bias against its closest look-alike.
  capstone: {
    id: "mirrors",
    rune: "VII",
    place: "The Hall of Mirrors",
    intro: "At the heart of the maze is a hall of warped mirrors. Each one shows a scene where two biases look almost identical. Telling them apart is the real test.",
    items: [
      {
        scene: [
          "A guard captain is certain the north gate is the city's weak point. He reads every north gate report closely and skims the rest.",
          "When a south gate report mentions a breach, he decides it must be a clerical error."
        ],
        prompt: "Which bias is driving the captain?",
        options: [
          { text: "Confirmation bias", correct: true,
            feedback: "Right. He started with a belief and is filtering reports to protect it, reading closely what fits and explaining away what doesn't." },
          { text: "Availability heuristic",
            feedback: "This is the look-alike. Availability would be judging the risk by whichever breach story is most vivid. The captain isn't recalling a memorable example, he's discounting evidence that contradicts him." },
          { text: "Anchoring bias",
            feedback: "There's no starting number or first impression he's adjusting from. He's defending a conclusion." },
          { text: "Social proof",
            feedback: "Nobody else's opinion comes into it. This is about how he treats evidence." }
        ]
      },
      {
        scene: [
          "All season, saffron has sold for fifty silver an ounce. This week a merchant offers it at thirty, and a spice trader buys his whole stock, calling it a steal.",
          "What she hasn't checked: the harvest was triple last year's, and every other stall in the city is selling it for twenty."
        ],
        prompt: "Which bias led to the purchase?",
        options: [
          { text: "Anchoring bias", correct: true,
            feedback: "Right. Fifty silver became her reference point, so thirty felt cheap, even though the actual market had moved to twenty." },
          { text: "Gambler's fallacy",
            feedback: "This is the look-alike. The gambler's fallacy is about thinking a streak changes the odds of a random event. She isn't betting on a streak, she's measuring the price against an old number." },
          { text: "Availability heuristic",
            feedback: "She's not judging likelihood from a vivid memory. A single remembered price is setting her sense of value." },
          { text: "Confirmation bias",
            feedback: "She isn't defending a belief against evidence. She just never looked past the first number." }
        ]
      },
      {
        scene: [
          "After the guild's festival stall sells almost nothing, the guildmaster tells the council: \"Every other guild's stall was empty too. Festivals just aren't what they used to be.\"",
          "Two weeks earlier, when the spring fair stall sold out, he gave a long speech about his own planning."
        ],
        prompt: "Which bias is the guildmaster showing?",
        options: [
          { text: "Self-serving bias", correct: true,
            feedback: "Right. The sellout was his planning. The flop was the festival. Credit lands on him and blame lands everywhere else." },
          { text: "Social proof",
            feedback: "This is the look-alike. He mentions the other guilds, but he isn't following them. He's using them to move the blame off himself." },
          { text: "Confirmation bias",
            feedback: "He isn't weighing evidence for a belief. The pattern is in how he explains his own wins and losses." },
          { text: "Anchoring bias",
            feedback: "No reference point is shaping his judgment here. Compare how he explains the good result and the bad one." }
        ]
      }
    ],
    insight: {
      definition: "Biases rarely show up alone or labeled. The skill isn't remembering six definitions, it's noticing which mechanism is actually at work when two of them look alike.",
      tell: "Ask what the person is doing with information: filtering it (confirmation), recalling it (availability), measuring from it (anchoring), reading a streak in it (gambler's fallacy), following others (social proof), or assigning credit (self-serving).",
      atWork: "In a project retro, \"the stakeholders never read the brief\" could be self-serving bias, or it could be true. Asking which mechanism might be at play is how you find out."
    }
  },

  reflection: {
    id: "dissonance",
    rune: "VIII",
    place: "The Sweet Stall",
    scene: [
      "Your last stop is a stall of pastries glazed so thick they shine. You care about your health, and you know these are the opposite of that. You buy one anyway.",
      "Halfway through it, an uncomfortable feeling sets in. What do you do with it?"
    ],
    prompt: "This room isn't graded. Choose honestly.",
    options: [
      { text: "Push the thought away and enjoy the pastry.",
        response: "The pleasure wins for a moment, but the tension doesn't go anywhere. It's just waiting for the next pastry." },
      { text: "Tell yourself you earned it after a long day.",
        response: "That's a rationalization, and it's the most common move. It eases the discomfort by bending the belief instead of facing the choice." },
      { text: "Admit the contradiction and decide what you actually want.",
        response: "The hardest option, and the only one that resolves anything. Sometimes the answer is 'one pastry is fine.' The point is that you chose it on purpose." }
    ],
    insight: {
      definition: "Cognitive dissonance is the discomfort of holding a belief and acting against it. It isn't a bias itself, but it powers many of them.",
      tell: "Rationalizing is how the mind relieves dissonance, and it's the same move behind the customer dismissing the Guild and Bram blaming the rain. Every bias in this maze protects something we'd rather not question.",
      atWork: "A team that championed a program finds every reason the poor results don't count, because admitting it didn't work would clash with having championed it."
    }
  },

  tiers: [
    { min: 14, title: "Master of the Maze", text: "You saw through nearly every trap on the first try, mirrors included. You can tell these biases apart, not just name them." },
    { min: 10, title: "Seasoned Wanderer", text: "You found your way through most rooms cleanly. Review the ones marked below, especially any you named but didn't spot." },
    { min: 0, title: "Still Finding the Way", text: "The maze got the better of you a few times, which is exactly what it's for. Review the field guide below and run it again." }
  ]
};
