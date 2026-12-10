// Curated HR / behavioral question bank for placements.
// Each entry explains what the interviewer is really checking,
// how to structure the answer, and a short sample answer written
// for a final-year CSE fresher — adapt the details to your own story,
// don't memorize it word for word.

const hrQuestions = [
  // ------------------------- Introduction -------------------------
  {
    id: 1,
    category: "Introduction",
    question: "Tell me about yourself.",
    intent:
      "They want a 60–90 second summary of who you are, not your life story. They are checking clarity, confidence, and relevance.",
    framework:
      "Present → Past → Future: who you are now, what you have built or learned, and what you want next.",
    sampleAnswer:
      "I'm a final-year Computer Science student who enjoys building full-stack projects. I built an AI interview preparation platform with React, Node.js and MongoDB, which taught me how to take a product from an idea to something people can actually use. I'm now looking for an internship where I can keep building real products and learn how a professional engineering team works.",
    tip: "End on the role you're applying for — it makes the answer feel purposeful, not random.",
  },
  {
    id: 2,
    category: "Introduction",
    question: "Walk me through your resume.",
    intent:
      "They want to hear the story behind the bullet points, and see whether you can connect your experiences into one clear narrative.",
    framework:
      "Go in order, but spend the most time on the 1–2 experiences closest to the job. One line per item, then a short story for the highlight.",
    sampleAnswer:
      "I started with my degree in Computer Science, where I focused on full-stack development. Alongside that, I worked in customer service, which taught me how to communicate clearly with people — a skill I use when explaining technical work. My main project is InterviewAce AI, an interview prep platform I built end to end, from the React frontend to deployment on AWS. That project is what made me want to do software development full time.",
    tip: "Don't read the resume out loud. Pick the thread that ties it together and tell that story.",
  },
  {
    id: 3,
    category: "Introduction",
    question: "What should I know about you that isn't on your resume?",
    intent:
      "They want something human — curiosity, discipline, or character — that a resume can't show.",
    framework:
      "Pick one genuine trait, prove it with a small real example, and link it back to the job.",
    sampleAnswer:
      "I'm the kind of person who finishes what I start, even when it's unglamorous. When my interview platform kept crashing after a restart, I spent a full evening tracing the issue through logs, the database, and the deployment setup instead of rebuilding from scratch. That patience with debugging is something I bring to every project.",
    tip: "One honest trait with proof beats three generic adjectives.",
  },
  {
    id: 4,
    category: "Introduction",
    question: "Summarize yourself in 30 seconds.",
    intent:
      "They are testing whether you can prioritize — can you say what matters and stop?",
    framework:
      "One line for who you are, one line for your strongest proof, one line for what you want.",
    sampleAnswer:
      "I'm a final-year CSE student and a full-stack developer. I built and deployed an AI interview platform used by my classmates, working with React, Node and MongoDB. I'm looking for an internship where I can build real products and grow into a professional developer.",
    tip: "Practice this one out loud with a timer. If it runs over 40 seconds, cut a line.",
  },

  // --------------------- Strengths & Growth ----------------------
  {
    id: 5,
    category: "Strengths & Growth",
    question: "What are your greatest strengths?",
    intent:
      "They want strengths that match the job — not a list, but proof you know what you're good at and why it matters here.",
    framework:
      "Name 2 strengths, give one short example for each, and tie each to the role.",
    sampleAnswer:
      "First, I learn by building — when I wanted to understand authentication and deployment, I didn't just watch tutorials, I shipped a full product with login, a database, and hosting. Second, I'm persistent with problems: I enjoy the debugging part, breaking a bug down until I find the cause instead of guessing.",
    tip: "Never say 'I'm a fast learner' without an example. The example is the answer.",
  },
  {
    id: 6,
    category: "Strengths & Growth",
    question: "What is your biggest weakness?",
    intent:
      "They want honesty and self-awareness — and proof you're already working on it. A fake weakness ('I work too hard') is worse than a real one.",
    framework:
      "Name a real, non-fatal weakness → show what it cost you once → show the specific step you're taking to fix it.",
    sampleAnswer:
      "I used to jump into writing code before planning properly, which meant I rewrote features more than once. I've started sketching the data flow and API shape on paper first, even for small features, and it's cut down rework a lot. I'm still building the habit, but the difference is already visible in my projects.",
    tip: "Pick a weakness that is real but fixable, and never pick one that is core to the job — like 'I'm bad at teamwork' for a team role.",
  },
  {
    id: 7,
    category: "Strengths & Growth",
    question: "Tell me about a time you failed.",
    intent:
      "They want ownership and learning, not excuses. Everyone fails; they care what you did next.",
    framework:
      "STAR in short: Situation → what went wrong → what you did → what you changed since.",
    sampleAnswer:
      "During my capstone review, our demo crashed because the server wasn't running when the presentation started. I had assumed the setup was done instead of checking it. I restarted the service live, finished the demo, and since then I keep a pre-demo checklist — server, database, login — and run it before every presentation.",
    tip: "Pick a failure you actually recovered from. The recovery is the point of the story.",
  },
  {
    id: 8,
    category: "Strengths & Growth",
    question: "How do you handle feedback or criticism?",
    intent:
      "They want to know you won't get defensive when a senior reviews your code or your work.",
    framework:
      "Listen first → ask what to change → act on it → give a real example.",
    sampleAnswer:
      "I treat feedback as free debugging for my work. When my faculty advisor reviewed my project, he said my dashboard showed fake numbers and told me to use real data instead. I rebuilt the whole stats layer around the database that week, and the product is much more honest now. I'd rather hear something hard early than find it out later.",
    tip: "A real example of feedback you acted on is worth more than saying 'I'm open to feedback'.",
  },

  // ---------------------- Motivation & Fit -----------------------
  {
    id: 9,
    category: "Motivation & Fit",
    question: "Why do you want to work at our company?",
    intent:
      "They want proof you researched them — their product, their work, their values — not a generic compliment.",
    framework:
      "One specific thing about the company → how it connects to your skills → what you want to contribute.",
    sampleAnswer:
      "I looked at your product and the engineering blog, and I liked that your team works on problems I care about — building tools developers actually use. My own project is in the same space, so I understand the users and the tech. I'd love to learn how your team ships at scale, and contribute while I do.",
    tip: "Name something specific — a product, a project, a value. 'Great culture' without a detail sounds copied.",
  },
  {
    id: 10,
    category: "Motivation & Fit",
    question: "Why should we hire you?",
    intent:
      "They want a short pitch: what you bring, what proof you have, and why you fit this role specifically.",
    framework:
      "Skill + proof + fit, in three short lines. No begging, no overpromising.",
    sampleAnswer:
      "Because I can already build and ship — I took a full-stack product from an idea to a live site with real users, handling the frontend, backend, database and deployment myself. I learn fast, I finish what I start, and I'm genuinely excited about the work your team does.",
    tip: "Keep it under 30 seconds. Confidence is the message; the examples are the evidence.",
  },
  {
    id: 11,
    category: "Motivation & Fit",
    question: "Why did you choose software development?",
    intent:
      "They want genuine motivation, not 'good salary'. Passion that shows in actions is convincing.",
    framework:
      "A moment that hooked you → what you did after → where it led.",
    sampleAnswer:
      "I liked the feeling of building something from nothing and watching someone use it. The first time a classmate used a tool I built to prepare for an interview, I knew I wanted to keep doing this. Since then I've kept building — projects, debugging, deployment — because each one teaches me something new.",
    tip: "A small true story beats a grand statement about 'changing the world'.",
  },
  {
    id: 12,
    category: "Motivation & Fit",
    question: "What do you know about our company?",
    intent:
      "A quick check: did you do even 15 minutes of research before the interview?",
    framework:
      "What they do → who they serve → one recent thing (product, news, or project) → why it interests you.",
    sampleAnswer:
      "You build [product] for [users], and you're known for [one specific thing — e.g. your developer tools / your work in fintech]. I also saw your recent [launch / blog post / project], which caught my eye because it connects to the kind of work I've been doing in my own projects.",
    tip: "Fill in the brackets before every interview. Even three facts are enough — but they must be real facts.",
  },

  // ---------------------- Behavioral (STAR) ----------------------
  {
    id: 13,
    category: "Behavioral (STAR)",
    question: "Tell me about a challenge you overcame.",
    intent:
      "They want to see how you think under difficulty: did you break the problem down, ask for help, and persist?",
    framework:
      "STAR: Situation → Task → Action → Result. Keep the situation to one line; spend most time on your actions.",
    sampleAnswer:
      "My interview platform kept crashing after every server restart, and I couldn't figure out why. I went through the logs line by line, found the database was still provisioning when the app tried to connect, and added a proper startup order. The app has been stable since, and I learned to check service dependencies before blaming my own code.",
    tip: "The result should include something you learned, not just 'it worked'.",
  },
  {
    id: 14,
    category: "Behavioral (STAR)",
    question: "Tell me about a time you worked in a team.",
    intent:
      "They want evidence you can collaborate — listen, divide work, handle disagreements — not just code alone.",
    framework:
      "STAR: the team and goal → your role → how you worked with others → the outcome.",
    sampleAnswer:
      "For our capstone project, three of us built an AI interview platform together. I owned the backend and deployment, while my teammates handled the frontend and the presentation. We split work in a shared doc, reviewed each other's code, and when we disagreed on a design choice, we tested both options quickly instead of arguing. We presented successfully and the platform is live today.",
    tip: "Say 'we' for the outcome and 'I' for your own contribution. Both matter.",
  },
  {
    id: 15,
    category: "Behavioral (STAR)",
    question: "Tell me about a time you took the lead.",
    intent:
      "They want initiative: did you step up without being asked, and did people follow?",
    framework:
      "STAR: the gap you noticed → what you decided → how you organized it → the result.",
    sampleAnswer:
      "In my NSS team, our event planning was scattered across chats and nobody knew the deadlines. I suggested one shared plan with owners and dates, and volunteered to keep it updated. Everyone started using it, we stopped missing deadlines, and the event ran smoothly. I learned that leadership is often just making the plan visible.",
    tip: "Leading doesn't need a title. Organizing chaos counts.",
  },
  {
    id: 16,
    category: "Behavioral (STAR)",
    question: "Tell me about a time you worked under pressure.",
    intent:
      "They want to know you stay functional when things get tense — do you prioritize and communicate, or freeze?",
    framework:
      "STAR: the pressure → what you prioritized → how you communicated → the outcome.",
    sampleAnswer:
      "A day before our seminar presentation, our slides had a formatting bug that broke half the deck. Instead of panicking, I listed what was broken, fixed the worst slides first, and told my teammates exactly what was done and what was left. We presented on time, and the feedback was positive.",
    tip: "Show the method, not just the stress. 'I prioritized X first' is the answer they're listening for.",
  },

  // ------------------- Situational & Teamwork --------------------
  {
    id: 17,
    category: "Situational & Teamwork",
    question: "What would you do if you disagreed with a teammate?",
    intent:
      "They want maturity: can you disagree on the work without making it personal?",
    framework:
      "Listen → test with evidence → escalate to the goal, not to authority → accept the outcome.",
    sampleAnswer:
      "I'd first try to understand their reasoning — they might see something I don't. If we still disagree, I'd suggest we test both approaches on a small scale and pick whichever works better. If it still matters, I'd bring it to the team lead with both options laid out, and once a decision is made, I'd commit to it fully.",
    tip: "Never say 'I'd just do what they want' (no backbone) or 'I'd insist I'm right' (no teamwork).",
  },
  {
    id: 18,
    category: "Situational & Teamwork",
    question: "How do you prioritize when everything is urgent?",
    intent:
      "They want a method, not 'I work harder'. Prioritization is a skill they can test.",
    framework:
      "Impact first → deadlines second → communicate → one thing at a time.",
    sampleAnswer:
      "I'd list everything, then sort by impact and deadline — what blocks others, and what has a hard date. I'd tell whoever is waiting what's coming first and when the rest will follow. Then I'd work through the list one item at a time instead of jumping between tasks, because half-finished work helps nobody.",
    tip: "Mentioning communication is key — managers fear silent reordering more than slow work.",
  },
  {
    id: 19,
    category: "Situational & Teamwork",
    question: "What would you do if you were stuck on a task?",
    intent:
      "They want resourcefulness with a time limit — do you know when to stop struggling alone and ask?",
    framework:
      "Try on your own for a set time → search and read docs → ask a specific question, showing what you tried.",
    sampleAnswer:
      "I'd give myself a fixed window — say 30 to 45 minutes — to debug it myself, checking logs and documentation. If I'm still stuck, I'd ask a teammate, but with specifics: what I tried, what I expected, and what actually happened. That way they can help fast, and I learn from the answer instead of just getting unblocked.",
    tip: "The magic number is the timebox. 'I ask for help' alone sounds dependent; 'I try first, then ask well' sounds professional.",
  },
  {
    id: 20,
    category: "Situational & Teamwork",
    question: "How do you handle tight deadlines?",
    intent:
      "They want evidence you can scope, cut, and deliver — not just work longer hours.",
    framework:
      "Break it down → cut to the must-have → communicate early → deliver on time.",
    sampleAnswer:
      "I break the work into the smallest pieces, then sort them into must-have and nice-to-have. I build the must-haves first, so there's always something working, and I'm honest early if the deadline is at risk — silence is what turns a tight deadline into a missed one. In my final semester, that approach got our project demo ready a day early.",
    tip: "Early honesty about a deadline beats a last-minute surprise every time.",
  },

  // ----------------------- Goals & Closing -----------------------
  {
    id: 21,
    category: "Goals & Closing",
    question: "Where do you see yourself in 5 years?",
    intent:
      "They want ambition that fits this company — someone who will grow, not someone who will leave in six months.",
    framework:
      "Skills you want → role you want to grow into → how this job is the path there.",
    sampleAnswer:
      "In five years I want to be a strong full-stack developer who can own a product end to end — from design to deployment — and mentor newer developers the way I hope to be mentored now. I see this internship as the start of that: learning how a professional team ships, and growing from there.",
    tip: "Tie the future to this company. 'I want your job' is a better answer than 'I want my own startup' in this room.",
  },
  {
    id: 22,
    category: "Goals & Closing",
    question: "What are your salary expectations?",
    intent:
      "As a fresher, they expect you to be reasonable and flexible — they mostly want to know you won't be difficult about it.",
    framework:
      "Deflect to learning first → give a range only if pressed → stay flexible.",
    sampleAnswer:
      "As a fresher, my priority is learning and building real experience, so I'm flexible on the number. I'd be happy with a stipend that's fair for an intern in this role, and I'm open to discussing it. What matters most to me is the work and the mentorship.",
    tip: "If they press for a number, research the market rate for the role beforehand and give a range, not a single figure.",
  },
  {
    id: 23,
    category: "Goals & Closing",
    question: "Do you have any questions for us?",
    intent:
      "Saying 'no' signals disinterest. Good questions show curiosity and that you were listening.",
    framework:
      "Ask 2–3 questions: one about the work, one about the team, one about growth.",
    sampleAnswer:
      "Yes — what does the first month look like for an intern here, and what would success in this role look like by the end of the internship? Also, how does the team usually review code and give feedback to juniors?",
    tip: "Prepare your questions before the interview. Never ask something the website answers in one click, and never ask about salary first.",
  },
  {
    id: 24,
    category: "Goals & Closing",
    question: "Why did you choose computer science?",
    intent:
      "They want a genuine origin story — the moment or habit that made this field yours.",
    framework:
      "A small true moment → what you did next → what it became.",
    sampleAnswer:
      "I first got hooked when I automated a boring, repetitive task for a college event and watched it save everyone hours. That feeling — writing a few lines and making a real problem disappear — made me want to do this properly. I've been building things ever since, and each project has pulled me deeper in.",
    tip: "Keep it personal and specific. Your real story is more convincing than any grand reason.",
  },
];

export const HR_CATEGORIES = [
  "All",
  "Introduction",
  "Strengths & Growth",
  "Motivation & Fit",
  "Behavioral (STAR)",
  "Situational & Teamwork",
  "Goals & Closing",
];

export default hrQuestions;
