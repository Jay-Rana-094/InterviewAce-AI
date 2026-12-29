/*
 * Golden tests (Ponytail audit #12): the riskiest pure logic in
 * the server — own-NLP scoring calibration, spellcheck
 * false-positive discipline, memory dedupe/expiry policy, and
 * AI-reply validation. Deterministic, no DB, no network.
 * Run: npm test (node --test test/)
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { analyzeResumeLocal } from "../src/nlp/index.js";
import { checkSpelling } from "../src/nlp/spellcheck.js";
import {
  parseJsonReply,
  clampScore,
  validateEvaluation,
  validateQuestions,
  validateResumePrep,
  validateStudyPlan,
  validateAtsAnalysis,
} from "../src/utils/aiValidation.js";
import {
  extractInterviewFacts,
  extractResumeFacts,
  normalizeKey,
  expiryFor,
} from "../src/services/memory.service.js";

/* ---------------- Spellcheck ---------------- */

test("spellcheck: valid tech words do not flag (live false positives)", () => {
  // Jay spotted these live 2026-12-29: micro->minor, rack->race,
  // scroll->scold. They must never flag again.
  assert.deepEqual(checkSpelling("micro rack scroll"), []);
  const paragraph =
    "built a micro services backend with a scroll driven dashboard " +
    "and rack mounted deployment tooling. refactored the codebase " +
    "for scalable realtime analytics, added caching indexing and " +
    "querying layers, authentication authorization middleware " +
    "endpoint payload validation webhook retries onboarding " +
    "mentorship internship coursework workflow fullstack debugging " +
    "latency throughput pagination sorting filtering fallback";
  assert.deepEqual(checkSpelling(paragraph), []);
});

test("spellcheck: real typos flag high with sensible suggestions", () => {
  const issues = checkSpelling(
    "teh recieve enviroment managment experiance seperate occured adress"
  );
  const byWord = Object.fromEntries(
    issues.map((i) => [i.word, i])
  );
  assert.equal(byWord.teh.suggestion, "the");
  assert.equal(byWord.recieve.suggestion, "receive");
  assert.equal(byWord.enviroment.suggestion, "environment");
  assert.equal(byWord.managment.suggestion, "management");
  for (const issue of issues) {
    assert.equal(issue.confidence, "high", issue.word);
  }
});

test("spellcheck: names, MixedCase and acronyms are trusted", () => {
  const issues = checkSpelling(
    "MongoDB JavaScript TypeScript AWS CGPA Vadodara Mysphere Nexture"
  );
  assert.deepEqual(issues, []);
});

/* ---------------- NLP golden resume ---------------- */

const GOLDEN_RESUME = `Jay Rana
jayrana.work.email@gmail.com | +91 6354851548 | Vadodara, Gujarat
github.com/Jay-Rana-094 | linkedin.com/in/jay-rana

SUMMARY
Final-year B.Tech Computer Science student building full-stack web applications
with React, Node.js, Express and MongoDB. Built and deployed InterviewAce AI,
a live mock-interview platform with a custom explainable NLP resume analyzer.

EDUCATION
B.Tech, Computer Science and Engineering, Sigma University, Vadodara
2023 - 2027 | CGPA 8.75/10

SKILLS
JavaScript, TypeScript, React, Node.js, Express, MongoDB, Python, Java, SQL,
HTML, CSS, Tailwind CSS, Git, GitHub, AWS, Docker, REST APIs, Data Structures,
Algorithms, Operating Systems, DBMS, Computer Networks, OOP

PROJECTS
InterviewAce AI - Live mock interview platform
- Built own NLP engine with TF-IDF, Naive Bayes and LSA scoring resumes without external APIs
- Deployed on AWS EC2 with Nginx and PM2, serving real users with 99% uptime
- Implemented JWT authentication, rate limiting and per-user memory layer
- Reduced resume analysis latency to under 200ms for 5000 word documents

AURA - Windows voice assistant
- Developed Hinglish voice command system with Groq conversational fallback
- Automated Spotify playback, app launching and system controls for daily use

EXPERIENCE
Web Development Intern, Mysphere Infotech, Vadodara
- Building production web features with React and Node.js in an agile team

ACHIEVEMENTS
- NASA Open Science 101 certified with 12/12 modules completed
- Co-lead, NSS Sigma, organizing 15+ community service events`;

test("nlp: golden resume scores in its calibrated band", () => {
  const a = analyzeResumeLocal(GOLDEN_RESUME, "");
  assert.equal(a.engine, "interviewace-nlp");
  // Calibrated 2026-12-29: ats 83, format 93. Bands, not exact
  // values — a tuning change that moves these materially must
  // be a deliberate, reviewed recalibration.
  assert.ok(a.atsScore >= 75 && a.atsScore <= 92, `ats ${a.atsScore}`);
  assert.ok(a.formatScore >= 85, `format ${a.formatScore}`);
  assert.ok(a.skillsScore >= 70, `skills ${a.skillsScore}`);
  assert.deepEqual(
    a.spellingIssues.filter((i) => i.confidence === "high"),
    []
  );
});

test("nlp: empty-ish resume scores near zero, never crashes", () => {
  const a = analyzeResumeLocal(
    "john doe\nworked on stuff. did coding. good team player.",
    ""
  );
  assert.ok(a.atsScore < 30, `ats ${a.atsScore}`);
  // Empty text throws by design — runAnalysis catches and
  // falls back to AI; the engine must never return NaN scores.
  assert.throws(() => analyzeResumeLocal("", ""), /empty|short/i);
});

/* ---------------- AI validation ---------------- */

test("aiValidation: parseJsonReply tolerates fences and prose", () => {
  assert.deepEqual(parseJsonReply('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(parseJsonReply('Here you go: [1,2] hope it helps'), [1, 2]);
  assert.equal(parseJsonReply("no json here"), null);
  assert.equal(parseJsonReply(null), null);
});

test("aiValidation: scores clamp, garbage rejects", () => {
  assert.equal(clampScore(150), 100);
  assert.equal(clampScore(-5), 0);
  assert.equal(clampScore("88"), 88);
  assert.equal(clampScore("high"), null);

  const ev = validateEvaluation({
    overallScore: 140,
    communication: "72",
    technicalKnowledge: null,
    strengths: ["Clear answers", 42, ""],
    weaknesses: "not an array",
    feedback: "Solid.",
  });
  assert.equal(ev.overallScore, 100);
  assert.equal(ev.communication, 72);
  assert.equal(ev.technicalKnowledge, 100); // falls back to overall
  assert.deepEqual(ev.strengths, ["Clear answers"]);
  assert.deepEqual(ev.weaknesses, []);

  assert.equal(validateEvaluation({ overallScore: "great" }), null);
  assert.equal(validateEvaluation("not json"), null);
  assert.equal(validateEvaluation([1, 2]), null);
});

test("aiValidation: questions coerce, dedupe, cap", () => {
  const qs = validateQuestions(
    JSON.stringify([
      { question: "Tell me about yourself." },
      "Explain closures.",
      { question: "tell me about yourself." },
      { question: "" },
      42,
    ])
  );
  assert.deepEqual(qs, [
    "Tell me about yourself.",
    "Explain closures.",
  ]);
  assert.deepEqual(validateQuestions("garbage"), []);
  assert.deepEqual(validateQuestions({ questions: ["Q1"] }), ["Q1"]);
});

test("aiValidation: prep, study plan, ATS shapes", () => {
  const prep = validateResumePrep({
    skills: ["React", 5],
    projects: [{ name: "X", technologies: ["Node"] }, { name: "" }],
    weakAreas: ["No testing"],
    questions: [
      { question: "Why?", category: "Weird", basedOn: "X", tip: "Be brief" },
      { question: "" },
    ],
  });
  assert.deepEqual(prep.skills, ["React"]);
  assert.equal(prep.projects.length, 1);
  assert.equal(prep.questions.length, 1);
  assert.equal(prep.questions[0].category, "Technical");
  assert.equal(validateResumePrep("nope"), null);

  const plan = validateStudyPlan({
    summary: "Focus DSA.",
    days: [
      { topic: "Arrays", tasks: ["Solve 3 mediums", 9], hours: 99 },
      { tasks: "not array" },
    ],
  });
  assert.equal(plan.days.length, 2);
  assert.equal(plan.days[0].hours, 8);
  assert.deepEqual(plan.days[0].tasks, ["Solve 3 mediums"]);
  assert.equal(plan.days[1].topic, "Practice");
  assert.equal(validateStudyPlan({ days: [] }), null);

  const ats = validateAtsAnalysis({
    atsScore: 250,
    matchedKeywords: ["React"],
    strengths: "nope",
  });
  assert.equal(ats.atsScore, 100);
  assert.equal(ats.skillsScore, 100);
  assert.deepEqual(ats.strengths, []);
  assert.equal(validateAtsAnalysis({}), null);
});

/* ---------------- Memory policy ---------------- */

test("memory: dedupe key normalizes case and whitespace", () => {
  assert.equal(
    normalizeKey("weak-topic", "  Dynamic   Programming "),
    normalizeKey("weak-topic", "dynamic programming")
  );
  assert.notEqual(
    normalizeKey("weak-topic", "arrays"),
    normalizeKey("strength", "arrays")
  );
});

test("memory: expiry by type, strengths outlive weak topics", () => {
  const now = Date.now();
  const weak = expiryFor("weak-topic").getTime() - now;
  const strength = expiryFor("strength").getTime() - now;
  const pref = expiryFor("preference").getTime() - now;
  assert.ok(weak > 80 * 864e5 && weak < 100 * 864e5);
  assert.ok(strength > weak);
  assert.ok(pref > strength);
  // Unknown types get the 90-day default, never immortal.
  const unknown = expiryFor("whatever").getTime() - now;
  assert.ok(Math.abs(unknown - weak) < 5000);
});

test("memory: critic extracts weak topics and strengths", () => {
  const facts = extractInterviewFacts(
    { role: "SDE Intern", company: "Acme" },
    {
      weaknesses: ["Dynamic programming"],
      strengths: ["Clear communication"],
      communication: 85,
      technicalKnowledge: 45,
      problemSolving: 70,
      confidence: 80,
    }
  );
  const types = facts.map((f) => f.type);
  assert.ok(types.includes("target-role"));
  assert.ok(types.includes("weak-topic"));
  assert.ok(types.includes("strength"));
  assert.deepEqual(extractInterviewFacts(null, null), []);

  const resumeFacts = extractResumeFacts({
    missingKeywords: ["Docker", "AWS"],
    improvements: [],
  });
  assert.ok(resumeFacts.length > 0);
  assert.deepEqual(extractResumeFacts(null), []);
});
