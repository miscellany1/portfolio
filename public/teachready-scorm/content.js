/*
 * TeachReady: Best Practices for Teaching Online
 * Course content as data. The player (app.js) renders these blocks; it never hard-codes course text.
 *
 * Block types: lead, heading, text, list, image, note, steps, video, scenario, check, research, wrap
 * Scenario option tiers: best (continue), partial and weak (try again)
 */
window.COURSE = {
  id: "teachready",
  brand: "Digital Learning",
  title: "Best Practices for Teaching Online",
  description:
    "The core skills and best practices for revising and running an online course in Canvas: communication, grading, engagement, accessibility, and assessment design that support clarity, community, and student success.",
  objectives: [
    "Write weekly announcements and module overviews that tell students what to do, why it matters, and how it connects to course outcomes.",
    "Rewrite vague learning outcomes as observable, measurable ones that align with your assessments.",
    "Set up a transparent grading scheme and quiz settings in Canvas that support practice and academic integrity.",
    "Design discussion prompts and assignments that ask students to apply ideas, not just recall them.",
    "Find and fix common accessibility issues in course files using Ally."
  ],

  lessons: [
    {
      id: "announcements",
      title: "Announcements and Communication",
      objective: "Plan a weekly announcement routine that answers students' questions before they ask them.",
      blocks: [
        { type: "lead", text: "Clear and consistent communication builds trust. In an online course, your announcements aren't just reminders. They're your connection to your class, and students rely on them to feel informed and supported." },
        {
          type: "scenario",
          id: "sc-announcements",
          title: "The inbox problem",
          icon: "mail",
          steps: [
            {
              prompt: "You're receiving multiple student emails asking the same questions: assignment due dates, where to find course materials, and what to focus on this week. What do you do?",
              options: [
                { text: "Reply to each email individually.", tier: "weak", feedback: "You spend 45 minutes answering nearly identical questions. You're exhausted, and they'll likely ask again next week." },
                { text: "Send one announcement that answers all the common questions.", tier: "best", feedback: "The inbox calms. Students appreciate the clarity, and you get your time back." },
                { text: "Post the answers in a discussion thread and tell the next student who emails to check there.", tier: "partial", feedback: "Some students find the thread, but most never get notified about it. The emails slow down without stopping." }
              ]
            },
            {
              prompt: "The announcement worked. Next week you want to stop the pile-up before it starts. What's your plan?",
              options: [
                { text: "Schedule a short announcement every Monday with the week's goals, due dates, and answers to recent questions.", tier: "best", feedback: "Students start checking announcements on Mondays, and the repeat questions taper off. A predictable rhythm does the work for you." },
                { text: "Add an FAQ page to the course and link it once in the syllabus.", tier: "partial", feedback: "It's a useful reference, but students rarely go back to the syllabus. Questions keep trickling in." },
                { text: "Only send announcements when a problem comes up.", tier: "weak", feedback: "You're back to reacting. By Thursday, the emails have piled up again." }
              ]
            }
          ]
        },
        { type: "heading", text: "Best practices for announcements" },
        {
          type: "list",
          style: "numbered",
          items: [
            "Send weekly updates at the same time. Include a quick overview of the week's goals, upcoming due dates, and answers to questions you've received.",
            "Keep your announcements concise and conversational.",
            "Use real formatting, like bold text and short lists, to make key points easy to scan.",
            "Make sure students actually get notified by checking your Canvas notification settings."
          ]
        },
        {
          type: "image",
          src: "assets/canvas-notifications.webp",
          alt: "Canvas notification settings. Next to Announcement, the Notify immediately option is selected from a menu that also offers Daily summary, Weekly summary, and Notifications off.",
          caption: "In your course notification settings, make sure Notify immediately is selected for announcements."
        },
        {
          type: "check",
          id: "kc-announcements",
          question: "Which approach to course announcements best reduces repeat questions from students?",
          options: [
            { text: "Post a short update at the same time each week with goals, due dates, and answers to recent questions.", correct: true, feedback: "Right. A predictable weekly rhythm means students know where to look before they email you." },
            { text: "Post one detailed announcement at the start of the term covering everything students will need.", feedback: "Front-loading helps, but students won't retain it all. Questions come back week by week, so your updates should too." },
            { text: "Answer questions individually by email so each student gets a personal response.", feedback: "It feels personal, but it doesn't scale, and the next student with the same question still has to ask." },
            { text: "Post announcements only when something changes, so students don't tune them out.", feedback: "Fewer posts can feel cleaner, but students lose a reliable weekly touchpoint and start emailing again." }
          ]
        },
        { type: "wrap", heading: "Announcements aren't extra. They're essential.", text: "Use them to set the tone for your course, show you're present, and clear up confusion early. Next, you'll see why giving students context matters just as much as the content itself." }
      ]
    },

    {
      id: "context",
      title: "Providing Course Context",
      objective: "Write a module overview that explains what students will do, why, and how it connects to the course outcomes.",
      blocks: [
        { type: "lead", text: "Context matters. Students don't just want to know what they're learning. They want to know why it matters and how it connects to their goals." },
        { type: "heading", text: "What we mean by context" },
        { type: "text", text: "Providing context means answering three student questions up front: What am I doing this week? Why am I doing it? How does it connect to the bigger picture of the course or program? Without that framing, even well-designed assignments can feel like busywork. Students see a list of readings, quizzes, and discussions without understanding the purpose behind them." },
        { type: "text", text: "Clear context reduces confusion, boosts motivation, and gives students a reason to engage. It makes your intentions as an instructor visible and keeps everyone on the same page." },
        { type: "heading", text: "Best practices for providing context" },
        {
          type: "list",
          style: "numbered",
          items: [
            "Add a short overview at the start of each module. Announcements, like the ones in the previous lesson, are a good place to frame the week's activities.",
            "Connect weekly work to course-level outcomes.",
            "Explain the real-world relevance or application.",
            "Keep it simple. A short summary is often enough."
          ]
        },
        { type: "heading", text: "Chunking for clarity" },
        { type: "text", text: "How you deliver context matters as much as what you say. Long blocks of text overwhelm students, especially online. Chunking means breaking information into smaller, organized pieces, like short paragraphs, lists, or labeled headings, so learners can process one idea at a time. It reduces cognitive load and helps students connect weekly context to the larger course outcomes." },
        { type: "research", items: ["Sweller, J. (1988). Cognitive load during problem solving: Effects on learning. Cognitive Science, 12(2), 257-285."] },
        {
          type: "check",
          id: "kc-context",
          question: "A module lists three readings, a quiz, and a discussion, with no introduction. What's the most useful thing to add?",
          options: [
            { text: "A short overview of what students will do, why it matters, and how it connects to the course outcomes.", correct: true, feedback: "Exactly. Purpose is what turns a to-do list into a learning sequence." },
            { text: "More detailed instructions for each activity.", feedback: "Instructions help with how, but students still won't know why. Context answers the why." },
            { text: "A list of optional readings for students who want to go deeper.", feedback: "More content without framing adds load without adding direction." },
            { text: "Due dates for every item in the module title.", feedback: "Useful for logistics, but students still can't see the purpose behind the work." }
          ]
        },
        { type: "wrap", heading: "Context is one of the simplest ways to keep students engaged.", text: "When students know why they're doing something, they're far more likely to do it, and to do it well. Next, you'll write outcomes that make that purpose measurable." }
      ]
    },

    {
      id: "outcomes",
      title: "Writing Strong, Measurable Outcomes",
      objective: "Rewrite a vague learning outcome as an observable, measurable one.",
      blocks: [
        { type: "lead", text: "Strong outcomes guide everything: your content, your assessments, and your students' focus. A weak outcome leaves students guessing. A measurable one gives them a clear target, and gives you one to design for." },
        { type: "heading", text: "Before and after" },
        {
          type: "compare",
          before: { label: "Vague", text: "Students will understand critical thinking.", note: "Students aren't sure how to show \"understanding.\" Some may think they're graded on opinions." },
          after: { label: "Measurable", text: "Students will apply critical thinking skills to evaluate sources for credibility.", note: "Students know exactly what they'll be expected to do, and your assessments can align to it." }
        },
        { type: "heading", text: "Best practices for writing outcomes" },
        {
          type: "list",
          style: "numbered",
          items: [
            "Start with an action verb, like analyze, evaluate, or create. Bloom's taxonomy is a helpful reference.",
            "Make it observable and measurable.",
            "Connect each outcome to the assessments and activities that measure it.",
            "Keep outcomes short, specific, and aligned."
          ]
        },
        {
          type: "check",
          id: "kc-outcomes",
          question: "Which of these is the strongest learning outcome?",
          options: [
            { text: "Analyze the causes of the Civil War using primary sources.", correct: true, feedback: "Yes. \"Analyze\" is observable, and \"using primary sources\" tells students how they'll show it." },
            { text: "Understand the major causes of the Civil War.", feedback: "\"Understand\" isn't observable. How would a student show it, and how would you grade it?" },
            { text: "Learn about Civil War history through primary sources.", feedback: "It names a method, but \"learn about\" still doesn't describe something you can see or measure." },
            { text: "Appreciate the significance of the Civil War.", feedback: "Appreciation is an attitude, and attitudes are hard to assess fairly. Aim for an action students can demonstrate." }
          ]
        },
        { type: "wrap", heading: "Clear, measurable outcomes keep you and your students focused.", text: "They make your teaching more intentional and your students' learning more meaningful." }
      ]
    },

    {
      id: "grading",
      title: "Grading with Purpose",
      objective: "Set up and explain a grading scheme in Canvas that students can follow on their own.",
      blocks: [
        { type: "lead", text: "Grading is more than assigning points. How you grade communicates expectations, shapes how students approach learning, and affects their motivation. This lesson covers grading options in Canvas, common best practices, and why all grades belong in Canvas." },
        {
          type: "scenario",
          id: "sc-grading",
          title: "Setting up the gradebook",
          icon: "chart",
          steps: [
            {
              prompt: "You're teaching a course with a mix of assignments, quizzes, and discussions. How do you set up final grades?",
              options: [
                { text: "Use a mix of points and weighted categories, and let students figure out the setup.", tier: "weak", feedback: "Students are confused, and some think their grade dropped unfairly when a small quiz moved their total." },
                { text: "Use weighted categories (Assignments, Quizzes, Discussions) and explain the breakdown clearly in Canvas.", tier: "best", feedback: "Students know exactly how their performance is calculated, and questions about grades drop off." },
                { text: "Use total points and let the gradebook speak for itself.", tier: "partial", feedback: "Fewer surprises than unexplained weights, but students still can't tell what a quiz is worth until grades post." }
              ]
            },
            {
              prompt: "Midterm grades post, and a student emails: \"Why do I have a C when I got an A on the essay?\" What do you do?",
              options: [
                { text: "Walk them through the grading breakdown in Canvas, show how each category contributed, and point out where they can still improve.", tier: "best", feedback: "The student sees the math, knows what to work on, and trusts the system. Transparency turns a complaint into a plan." },
                { text: "Reply that grades are calculated automatically and are final.", tier: "weak", feedback: "Technically true, but the student feels dismissed and disengages. The confusion stays." },
                { text: "Adjust their grade a little to keep them motivated.", tier: "weak", feedback: "You've created an inconsistency other students will notice, and your grading scheme loses credibility." }
              ]
            }
          ]
        },
        { type: "heading", text: "Best practices for grading in Canvas" },
        {
          type: "list",
          style: "numbered",
          items: [
            "Choose a grading scheme, points or weighted categories, and explain it clearly.",
            "Use rubrics for consistency and transparency.",
            "Give timely feedback, and state your feedback turnaround in the syllabus.",
            "Always grade in Canvas, so students can see their standing and the record holds up if it's ever reviewed."
          ]
        },
        { type: "video", title: "How do I add an assignment group in a course?", url: "https://app.guidde.com/share/playbooks/nKyQ4QEqS9bfv8Y2qCkJFF", credit: "Walkthrough by El Rabe on Guidde" },
        { type: "research", items: ["Hattie, J., & Timperley, H. (2007). The power of feedback. Review of Educational Research, 77(1), 81-112."] },
        {
          type: "check",
          id: "kc-grading",
          question: "Why should final grades live in the Canvas gradebook rather than a personal spreadsheet?",
          options: [
            { text: "Canvas is the official record, so students can see their standing and the grades hold up if they're reviewed.", correct: true, feedback: "Right. Visibility for students and an auditable record for you are the real benefits." },
            { text: "Canvas calculates grades more accurately than a spreadsheet.", feedback: "Both can be accurate. The issue is that students can't see a spreadsheet, and it isn't the official record." },
            { text: "Students prefer seeing grades online.", feedback: "Many do, but preference isn't the reason. Transparency and record-keeping are." },
            { text: "Entering grades in Canvas is faster.", feedback: "Sometimes, but speed varies. The lasting benefit is transparency and an official record." }
          ]
        },
        { type: "wrap", heading: "Effective grading isn't about complexity. It's about clarity.", text: "A transparent grading scheme, timely feedback, and keeping everything in Canvas make your course fairer, more efficient, and easier for students to navigate." }
      ]
    },

    {
      id: "engagement",
      title: "Engagement and Community",
      objective: "Write a discussion prompt that requires application and genuine peer dialogue.",
      blocks: [
        { type: "lead", text: "Online courses can feel isolating unless you intentionally create spaces for students to connect. Engagement and community come from deliberate design choices that make learners feel seen, supported, and intellectually challenged." },
        {
          type: "scenario",
          id: "sc-engagement",
          title: "The quiet discussion board",
          icon: "chat",
          steps: [
            {
              prompt: "It's week 3. Your discussion prompt is \"What did you think about this week's reading?\" Students are posting one-sentence replies like \"I agree\" or \"Good point.\" There's no real dialogue. What do you do?",
              options: [
                { text: "Leave it alone. Participation is technically happening.", tier: "weak", feedback: "Students keep giving minimal answers, and the board adds little to their learning." },
                { text: "Redesign the prompt so students apply the reading to a real-world scenario, and require them to respond to two peers.", tier: "best", feedback: "The board comes alive. Students connect ideas, challenge each other respectfully, and you see deeper thinking." },
                { text: "Add a 300-word minimum to every post.", tier: "partial", feedback: "Posts get longer, but not deeper. Students pad their answers to hit the count." }
              ]
            },
            {
              prompt: "The new prompt works, but the same four students dominate every thread. Others post once and disappear. What do you try next?",
              options: [
                { text: "Rotate small discussion groups each week and give each person a role, like summarizer or skeptic.", tier: "best", feedback: "Quieter students now have a defined way in, and smaller groups make it easier to speak up." },
                { text: "Lower the participation grade for anyone who posts only once.", tier: "weak", feedback: "You get more posts, but they're box-checking, and anxious students pull back further." },
                { text: "Reply in each thread to highlight a quieter student's point.", tier: "partial", feedback: "Students notice you noticed, and a few more voices join in. But it only works as long as you keep it up every week." }
              ]
            }
          ]
        },
        { type: "heading", text: "Best practices for building engagement online" },
        {
          type: "list",
          style: "numbered",
          items: [
            "Post regular announcements that show you're present and active.",
            "Write discussion prompts that are specific, applied, and open-ended.",
            "Keep up a quick instructor presence: a short weekly video, a note in discussions, or feedback on posts.",
            "Use low-stakes activities, like polls and check-ins, to keep the community active."
          ]
        },
        { type: "heading", text: "Video discussions" },
        { type: "text", text: "Digital Learning encourages video-based discussions to add some of the human connection that's often lost online. When students can see and hear each other, tone, expression, and presence come through in a way text can't match. Video posts also give students who express ideas more easily out loud another way to participate. Mixing video and text discussions balances flexibility with connection." },
        {
          type: "image",
          src: "assets/kaltura-button.webp",
          alt: "The Canvas rich content editor toolbar. The Embed Kaltura Media button, near the right end of the toolbar, is outlined in red.",
          caption: "Record and add video to any discussion post with the Embed Kaltura Media button.",
          size: "medium"
        },
        {
          type: "steps",
          title: "Video discussion prompt",
          subtitle: "Copy and paste these steps into your Canvas discussion so students know how to post a video.",
          items: [
            "Click Reply to open the text editor.",
            "In the toolbar, click the Embed Kaltura Media button.",
            "Choose Record from Webcam.",
            "Record your video, then click Embed. Your video appears in the text box.",
            "Add any comments you'd like, then click Post Reply."
          ]
        },
        {
          type: "check",
          id: "kc-engagement",
          question: "Which discussion prompt is most likely to produce real dialogue?",
          options: [
            { text: "Choose one idea from this week's reading and apply it to a situation from your work or life. Then respond to two classmates whose examples differ from yours.", correct: true, feedback: "Yes. Application makes each post different, and responding to different examples gives students something real to discuss." },
            { text: "What did you think about this week's reading? Post at least 250 words.", feedback: "Length isn't depth. An open, vague prompt still invites summaries and agreement." },
            { text: "Summarize the three main points of this week's reading.", feedback: "That's recall. Every post says roughly the same thing, so there's nothing to discuss." },
            { text: "Do you agree or disagree with the author? Explain.", feedback: "Closer, but it invites positions rather than application, and gives students little reason to engage with each other." }
          ]
        },
        { type: "wrap", heading: "Engagement isn't just activity. It's connection.", text: "Being present, writing meaningful prompts, and encouraging dialogue builds a community where students feel like true participants." }
      ]
    },

    {
      id: "quizzing",
      title: "Quizzing with Intention",
      objective: "Choose quiz settings in Canvas that support practice, feedback, and academic integrity.",
      blocks: [
        { type: "lead", text: "Quizzes in Canvas are opportunities to check learning, give feedback, and encourage practice. This lesson covers quiz design strategies that make them work harder for you." },
        { type: "heading", text: "Low-stakes quizzes" },
        { type: "text", text: "Frequent low-stakes quizzes give students regular chances to check their understanding without the pressure of a high-stakes grade. Retrieving information to answer questions strengthens long-term memory, and quick feedback helps you spot misconceptions before they snowball. Regular low-stakes practice has also been linked to lower test anxiety." },
        { type: "note", text: "Strong quizzes start with outcomes. Write questions that tie directly to what you want students to learn and demonstrate." },
        { type: "heading", text: "Classic Quizzes and New Quizzes" },
        { type: "text", text: "Canvas offers two quiz tools. Classic Quizzes is the original tool: stable and widely used, and well suited to straightforward multiple-choice or short-answer questions. New Quizzes adds features like shared item banks, printable quizzes, and more randomization options to support academic integrity, with a bit more of a learning curve. Instructure plans to retire Classic Quizzes eventually but hasn't set a universal date, so check your institution's timeline." },
        { type: "video", title: "How do I create a quiz using New Quizzes?", url: "https://app.guidde.com/share/playbooks/jzbKdtXxWjE2mdVxaS9y8V", credit: "Walkthrough by Kindjerz Zanoria on Guidde" },
        { type: "heading", text: "Best practices for quizzes in Canvas" },
        {
          type: "list",
          style: "numbered",
          items: [
            "Use frequent low-stakes quizzes to reinforce learning.",
            "Randomize questions and answers, or pull from item banks, to support academic integrity.",
            "Give meaningful feedback that explains why an answer is right or wrong, not just whether it is.",
            "If you're starting fresh, consider New Quizzes, since it's where Instructure is investing."
          ]
        },
        {
          type: "research",
          items: [
            "Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. Psychological Science, 17(3), 249-255.",
            "Agarwal, P. K., D'Antonio, L., Roediger, H. L., McDermott, K. B., & McDaniel, M. A. (2014). Classroom-based programs of retrieval practice reduce middle school and high school students' test anxiety. Journal of Applied Research in Memory and Cognition, 3(3), 131-139."
          ],
          reviewed: "Canvas quiz guidance reviewed December 2026."
        },
        {
          type: "check",
          id: "kc-quizzing",
          question: "What's the main learning benefit of frequent low-stakes quizzes?",
          options: [
            { text: "Retrieving information to answer questions strengthens memory, and quick feedback catches misconceptions early.", correct: true, feedback: "Right. That's retrieval practice, one of the most reliable findings in learning research." },
            { text: "They give students more points toward their final grade.", feedback: "Points can motivate, but the learning benefit comes from the practice itself, not the grade." },
            { text: "They make it harder to cheat on the final exam.", feedback: "Not directly. Their value is in building and checking understanding along the way." },
            { text: "They reduce your grading workload.", feedback: "Auto-graded quizzes can save time, but that's a side benefit. The main payoff is stronger learning." }
          ]
        },
        { type: "wrap", heading: "Quizzes are one of your most powerful tools for learning.", text: "Frequent low-stakes assessments give students regular touchpoints that reinforce learning and help them reach the course outcomes." }
      ]
    },

    {
      id: "accessibility",
      title: "Accessibility",
      objective: "Use Ally to find and fix common accessibility issues in your Canvas files.",
      blocks: [
        { type: "lead", text: "Accessibility means designing courses that work for all students. Small, intentional choices make a big difference for learners with disabilities, non-native English speakers, mobile users, and anyone balancing school with life." },
        {
          type: "scenario",
          id: "sc-accessibility",
          title: "The unreadable PDF",
          icon: "access",
          steps: [
            {
              prompt: "There's a scanned PDF of an article in your Canvas course. Students email you that it's hard to read on their phones and their screen readers can't read it. What do you do?",
              options: [
                { text: "Tell students to print the article if they're having trouble.", tier: "weak", feedback: "Some students can't print, others still struggle, and accessibility complaints increase." },
                { text: "Use Ally to check the file, upload an accessible version, and make alternative formats available.", tier: "best", feedback: "Students can now read the article the way that works for them: with a screen reader, as HTML, or on their phone." },
                { text: "Replace it with a link to the publisher's website.", tier: "partial", feedback: "Some students find a better version. Others hit a paywall or land on a different edition." }
              ]
            },
            {
              prompt: "Ally gives your syllabus a low score. The main issues: images with no alt text, and headings made with bold text instead of heading styles. Class starts in 20 minutes. What do you do first?",
              options: [
                { text: "Switch the bold lines to real heading styles and add alt text to the images, then recheck the score.", tier: "best", feedback: "Two quick fixes and the score jumps. Screen reader users can now navigate by heading and understand every image." },
                { text: "Upload a PDF version of the syllabus instead.", tier: "weak", feedback: "A PDF inherits the same problems and is harder to fix later. The score barely moves." },
                { text: "Leave it and fix everything at the end of the term.", tier: "weak", feedback: "Students using screen readers struggle with the syllabus all term. Small fixes now help right away." }
              ]
            }
          ]
        },
        { type: "heading", text: "What is Ally?" },
        { type: "text", text: "Ally is an accessibility tool in Canvas that helps you find and fix common accessibility issues in course content. It scans uploaded files, pages, and media, then gives each one an accessibility score and guidance for improving it. Using Ally supports alignment with accessibility standards like WCAG and lets more students use your course content without barriers." },
        { type: "heading", text: "How to use Ally" },
        {
          type: "list",
          style: "bulleted",
          items: [
            "Accessibility scores: each file or page in Canvas shows a color-coded gauge (red, orange, light green, dark green) for its accessibility level.",
            "Alternative formats: students can download materials in the format that works best for them, like HTML for mobile, ePub for e-readers, or audio.",
            "Instructor feedback: you'll see quick tips, like how to add alt text to images, improve heading structure, or replace a scanned PDF with a readable version.",
            "Continuous improvement: you don't have to fix everything at once. Improve files as you update your course."
          ]
        },
        { type: "heading", text: "Best practices for accessibility" },
        {
          type: "list",
          style: "numbered",
          items: [
            "Use Ally to find and fix issues in documents and media.",
            "Always add alt text to images. This course does it too: every instructional image has a description.",
            "Make sure every video has closed captions or a transcript.",
            "Use real heading styles instead of just bold text.",
            "Break content into chunks with short paragraphs, lists, and visuals."
          ]
        },
        { type: "research", items: ["World Wide Web Consortium. (2023). Web Content Accessibility Guidelines (WCAG) 2.2. W3C Recommendation."] },
        {
          type: "check",
          id: "kc-accessibility",
          question: "What does Ally do in Canvas?",
          options: [
            { text: "Scores your files for accessibility, shows you how to fix issues, and offers students alternative formats.", correct: true, feedback: "Exactly. Ally guides your fixes and gives students more ways to access your content." },
            { text: "Automatically fixes every accessibility issue in your files.", feedback: "Ally guides you, but you still make the fixes. A scanned PDF won't fix itself." },
            { text: "Hides files that fail accessibility checks from students.", feedback: "No. Files stay visible. Ally flags issues so you can fix them." },
            { text: "Converts all course content into audio.", feedback: "Audio is one alternative format students can choose, but it's not all Ally does." }
          ]
        },
        { type: "wrap", heading: "Accessibility benefits everyone.", text: "Using Ally, writing clearly, and chunking content into manageable pieces makes your course more inclusive and improves the experience for every student." }
      ]
    },

    {
      id: "assignments",
      title: "Assignment Strategy and Structure",
      objective: "Plan a sequence of assignments that builds skills through low-stakes practice and timely feedback.",
      blocks: [
        { type: "lead", text: "Assignments are where students demonstrate their learning, but how you design and manage them can either motivate or overwhelm. Canvas gives you a range of assignment types and tools to support integrity and meaningful feedback." },
        {
          type: "scenario",
          id: "sc-assignments",
          title: "Two big assignments",
          icon: "doc",
          steps: [
            {
              prompt: "Your course has just two major assignments: a midterm paper and a final project. Students report feeling anxious and disengaged. What do you change?",
              options: [
                { text: "Keep the setup. Fewer assignments means less grading.", tier: "weak", feedback: "Students have no way to gauge their progress early. Many disengage, and final performance drops." },
                { text: "Add smaller, low-stakes assignments throughout the term to build skills.", tier: "best", feedback: "Students build confidence gradually, get feedback earlier, and the big projects come out stronger." },
                { text: "Offer extra credit at the end of the term.", tier: "partial", feedback: "Grades improve a little, but learning doesn't, and the anxiety during the term stays the same." }
              ]
            },
            {
              prompt: "The weekly low-stakes assignments are working, but grading them now eats your weekends. What do you change?",
              options: [
                { text: "Use a short rubric and give brief, targeted comments on two or three points per submission.", tier: "best", feedback: "Feedback stays useful and fast. Students know what to fix, and you get your weekends back." },
                { text: "Stop giving feedback on low-stakes work and just mark it complete.", tier: "partial", feedback: "It saves time, but students lose the feedback that makes practice worth doing." },
                { text: "Cut the low-stakes assignments again.", tier: "weak", feedback: "You're back where you started: anxious students and weaker final projects." }
              ]
            }
          ]
        },
        { type: "video", title: "How do I create a new assignment?", url: "https://app.guidde.com/share/playbooks/uiVxwbgfHQjP9tSndbVKW9", credit: "Walkthrough by Nicolette Staley on Guidde" },
        { type: "heading", text: "Assignment types in Canvas" },
        {
          type: "list",
          style: "bulleted",
          items: [
            "File uploads: essays, reports, or creative projects.",
            "Text entry: reflections or short responses written directly in Canvas.",
            "Media recordings: video or audio submissions.",
            "Group assignments: collaborative projects with shared grading."
          ]
        },
        { type: "heading", text: "Authentic assessment" },
        { type: "text", text: "Authentic assessments go beyond recall and ask students to apply skills and knowledge in meaningful ways, like case studies, scenario-based responses, recorded presentations or reflections, solutions to real-world problems, and portfolios or projects that build over time. Authentic tasks are harder to copy or outsource, which strengthens academic integrity, and they give students a sense of relevance and ownership." },
        { type: "text", text: "Canvas also has built-in tools that support academic integrity. In quizzes, you can randomize questions and answer choices or pull from item banks so no two students see the same test. For assignments, tools like Turnitin can check originality and citations. Clear rubrics and transparent expectations help too, because students understand what's required and how they'll be graded." },
        { type: "heading", text: "Best practices for assignments in Canvas" },
        {
          type: "list",
          style: "numbered",
          items: [
            "Use a mix of assignment types, like video discussions, media recordings, and group work.",
            "Include low-stakes assignments to build confidence and reduce anxiety.",
            "Give timely, constructive feedback. Even short comments guide learning.",
            "Use Canvas tools and group assignments to support integrity and collaboration."
          ]
        },
        {
          type: "check",
          id: "kc-assignments",
          question: "What's the biggest advantage of adding low-stakes assignments before a major project?",
          options: [
            { text: "Students practice the skills and get feedback before the work counts heavily.", correct: true, feedback: "Right. Practice plus feedback is what makes the big project better, and less stressful." },
            { text: "They reduce the total amount of grading you do.", feedback: "Usually the opposite. That's why brief, rubric-based feedback matters." },
            { text: "They give students extra points to fall back on.", feedback: "Points are a side effect. The value is the practice and the feedback." },
            { text: "They make the course look more rigorous.", feedback: "Rigor comes from what students are asked to do, not how many assignments there are." }
          ]
        },
        { type: "wrap", heading: "Assignments are learning opportunities.", text: "Variety, low-stakes practice, and strong feedback help students grow steadily and succeed." }
      ]
    }
  ],

  // One diagnostic question per lesson. Used twice: as an optional pre-check (answer it right
  // to test out of that lesson) and again, shuffled, as the mixed final review.
  precheck: [
    {
      lesson: "announcements",
      question: "It's Monday of week 4. What should this week's announcement include?",
      options: [
        { text: "This week's goals, upcoming due dates, and answers to questions students asked last week.", correct: true },
        { text: "A full reminder of the course policies from the syllabus." },
        { text: "A short motivational note and a link to the course homepage." },
        { text: "Nothing new. Repeating information trains students to ignore announcements." }
      ],
      explain: "A weekly announcement works when it's predictable and practical: goals, deadlines, and the questions you've already been asked."
    },
    {
      lesson: "context",
      question: "A module page lists three readings and a quiz. What's the most useful thing to add?",
      options: [
        { text: "A short overview of what students will do, why it matters, and how it connects to the course outcomes.", correct: true },
        { text: "Bolded due dates for every item." },
        { text: "A longer list of optional readings for students who want more." },
        { text: "A welcome video for the whole course." }
      ],
      explain: "Due dates answer when. Context answers what, why, and how it connects, which is what keeps a list of tasks from feeling like busywork."
    },
    {
      lesson: "outcomes",
      question: "Which learning outcome is measurable?",
      options: [
        { text: "Students will be able to calculate the break-even point for a small business from a cost sheet.", correct: true },
        { text: "Students will understand break-even analysis." },
        { text: "Students will appreciate the role of cost in business decisions." },
        { text: "Students will be exposed to break-even analysis." }
      ],
      explain: "Calculate is something you can see and assess. Understand, appreciate, and be exposed to all happen inside a student's head."
    },
    {
      lesson: "grading",
      question: "Students keep asking how their final grade is calculated. What prevents the question?",
      options: [
        { text: "Weighted assignment groups set up in Canvas, so the gradebook shows the calculation.", correct: true },
        { text: "A grading spreadsheet you share with students at midterm." },
        { text: "Explaining the weights once in the first live session." },
        { text: "Keeping grades hidden until the end of term to avoid confusion." }
      ],
      explain: "When the weights live in Canvas, students can see their standing any time. Anything outside Canvas goes stale or gets lost."
    },
    {
      lesson: "engagement",
      question: "Which discussion prompt is most likely to start a real conversation?",
      options: [
        { text: "Pick one strategy from this week's reading and explain how you'd adapt it for a classroom you know. Then reply to someone who chose a different one.", correct: true },
        { text: "Summarize this week's reading in 250 words." },
        { text: "What did you think of the reading?" },
        { text: "List three key terms from the chapter and define them." }
      ],
      explain: "Asking students to apply an idea to their own context gives every post something different to respond to. Summaries and definitions all look the same."
    },
    {
      lesson: "quizzing",
      question: "What's the main reason to give frequent low-stakes quizzes?",
      options: [
        { text: "Retrieving information strengthens memory, and the results show you misconceptions early.", correct: true },
        { text: "They make it easy to catch students who aren't doing the reading." },
        { text: "They can replace the final exam." },
        { text: "They raise course grades by adding easy points." }
      ],
      explain: "The act of retrieving is what builds memory, and quick results tell you what to reteach before it snowballs."
    },
    {
      lesson: "accessibility",
      question: "You upload a scanned PDF of a journal article and Ally gives it a low score. What's the most likely problem?",
      options: [
        { text: "It's a picture of text, so screen readers can't read it and it won't reflow on a phone.", correct: true },
        { text: "The article is too long for students to finish." },
        { text: "It needs a more descriptive file name." },
        { text: "PDFs can't be accessible, so it has to become a Word document." }
      ],
      explain: "Scanned pages are images. A text-based version works with screen readers, search, and small screens."
    },
    {
      lesson: "assignments",
      question: "Which assignment is hardest to outsource or copy?",
      options: [
        { text: "A short recorded reflection applying this week's concept to a problem from the student's own job.", correct: true },
        { text: "A 10-question multiple-choice quiz from the textbook bank." },
        { text: "A one-page summary of the chapter." },
        { text: "A definitions worksheet." }
      ],
      explain: "Authentic, personal tasks can't be answered by someone else, and they give students a reason to care."
    }
  ],

  capstone: {
    id: "sc-capstone",
    title: "Jordan's week",
    icon: "chat",
    intro: [
      "It's week 6 of your online course. Jordan, who was doing well, has missed two assignments and just emailed you:",
      "“I'm honestly lost on what we're supposed to be doing this week. Also, is it too late to turn in the last assignment? Sorry.”",
      "You have an hour before your next meeting. Each decision draws on a different lesson."
    ],
    steps: [
      {
        ref: "Lesson 1 · Announcements",
        prompt: "Jordan's email suggests other students are lost too. What do you do first?",
        options: [
          { text: "Reply to Jordan personally, then post a short announcement clarifying this week's tasks for everyone.", tier: "best", feedback: "Jordan feels seen, and the announcement reaches the students who are confused but didn't email. Five minutes of writing heads off ten more emails." },
          { text: "Post an announcement for the class without replying to Jordan directly.", tier: "partial", feedback: "The class gets clarity, but Jordan reached out and heard nothing personal back. A student who's slipping needs to know someone noticed." },
          { text: "Reply to Jordan that everything is in the syllabus.", tier: "weak", feedback: "Technically true, and exactly the kind of reply that makes a struggling student stop asking." }
        ]
      },
      {
        ref: "Lesson 2 · Context",
        prompt: "You open week 6's module. It's two readings, a discussion, and a quiz, with no overview. What do you add?",
        options: [
          { text: "Three sentences at the top: what students will do this week, why it matters, and how it connects to the course outcomes.", tier: "best", feedback: "Now “lost” has a fix. Students know the point of the week before they start clicking." },
          { text: "A bolded list of this week's due dates.", tier: "partial", feedback: "Dates answer when, not what or why. Jordan will still wonder how the pieces fit together." },
          { text: "Nothing. The items are clearly labeled already.", tier: "weak", feedback: "Labeled isn't the same as explained. The module that confused Jordan stays exactly as confusing." }
        ]
      },
      {
        ref: "Lesson 3 · Outcomes",
        prompt: "The week 6 outcome reads: “Students will understand market segmentation.” How do you rewrite it?",
        options: [
          { text: "Students will be able to divide a sample customer list into segments and justify the criteria they used.", tier: "best", feedback: "Observable, measurable, and it tells Jordan exactly what this week's assignment is asking for." },
          { text: "Students will learn the main types of market segmentation.", tier: "partial", feedback: "Closer, but learn is still invisible. How would Jordan, or you, know it happened?" },
          { text: "Students will gain a deep appreciation of market segmentation.", tier: "weak", feedback: "More words, same problem. There's nothing here to assess or aim for." }
        ]
      },
      {
        ref: "Lesson 4 · Grading",
        prompt: "Your syllabus allows one late submission per term without penalty. Jordan hasn't used it. What do you do about the missed assignment?",
        options: [
          { text: "Point Jordan to the late policy, extend the due date for Jordan in Canvas, and grade it in the Canvas gradebook.", tier: "best", feedback: "Fair, consistent with what every student was told, and Jordan can see their standing in Canvas the whole time." },
          { text: "Accept the work by email and track the grade in your own spreadsheet.", tier: "partial", feedback: "Jordan gets the extension, but the grade lives outside Canvas, so their standing is invisible to them until you update it." },
          { text: "Give Jordan extra time on everything for the rest of the term.", tier: "weak", feedback: "Kind, but it's a private rule other students don't get, and it doesn't fix what made Jordan fall behind." }
        ]
      },
      {
        ref: "Lesson 7 · Accessibility",
        prompt: "Jordan mentions doing most coursework on a phone during a long commute. One of week 6's readings is a scanned PDF. What do you do?",
        options: [
          { text: "Check it in Ally and replace it with a text-based version that reflows on a phone and works with screen readers.", tier: "best", feedback: "Jordan can actually read it on the train now, and so can every other student on a small screen or using assistive tech." },
          { text: "Suggest Jordan download it and zoom in.", tier: "partial", feedback: "It technically works, with a lot of pinching and scrolling. The barrier is still there for everyone." },
          { text: "Leave it. Most students use laptops.", tier: "weak", feedback: "You just learned that at least one student doesn't. Accessibility problems are usually invisible until someone tells you." }
        ]
      },
      {
        ref: "Lessons 5 and 6 · Engagement and Quizzing",
        prompt: "You want to catch the next student before they slip as far as Jordan did. What do you add to week 7?",
        options: [
          { text: "A short low-stakes quiz with instant feedback, plus a video discussion where students share one thing they're stuck on.", tier: "best", feedback: "Retrieval practice and a moment of presence. You'll see who's struggling in week 7, not week 9." },
          { text: "A higher-stakes quiz to motivate everyone to keep up.", tier: "partial", feedback: "It raises the pressure without raising visibility. Students who are already behind just fall further." },
          { text: "Nothing new. Jordan's situation was a one-off.", tier: "weak", feedback: "Jordan is the one who emailed. The quiet ones rarely do." }
        ]
      }
    ],
    wrap: {
      heading: "You didn't just help Jordan. You fixed the course.",
      text: "Clearer communication, context, outcomes, grading, access, and check-ins mean the next student who starts to slip gets caught early, often before they ever need to email you."
    }
  }
};
