/*
 * corpus.js
 * ---------
 * Background corpus + TF-IDF machinery for the InterviewAce own-NLP
 * analyzer.
 *
 * Why a corpus? Raw frequency is a bad keyword ranker: "developed"
 * appears in every resume, "kubernetes" in few. TF-IDF (term frequency
 * x inverse document frequency), the workhorse weighting of information
 * retrieval, fixes this:
 *
 *   tf(t, d)  = 1 + ln(count of t in d)        (sublinear: the 10th
 *                                               mention adds far less
 *                                               than the 2nd)
 *   idf(t)    = ln((N + 1) / (df(t) + 1)) + 1 (df = how many corpus
 *                                               documents contain t;
 *                                               smoothed so unseen terms
 *                                               get max weight, never
 *                                               infinity or zero)
 *   tfidf     = tf * idf
 *
 * Terms that appear in nearly every document ("support", "system")
 * get idf near 1.5; rare, specific terms ("kubernetes", "graphql")
 * get idf up to ~8. Ranking by TF-IDF therefore surfaces what is
 * distinctive about a resume, not what is generic.
 *
 * The IDF statistics are real: computed offline over 2,483 labeled
 * resumes + 2,500 Indian job descriptions (see DATA.md) and bundled
 * as data/idfTable.js — derived statistics only, no raw text. The
 * 16 hand-written documents below remain as a fallback for terms the
 * real corpus pruned or never saw, and as readable examples of the
 * vocabulary. Terms are stemmed (see stemmer.js) and stopwords
 * removed before counting, so "developed/developing/developer" are
 * one term.
 *
 * Cosine similarity (used for JD matching in analyzer.js) treats each
 * document as a TF-IDF vector over the shared vocabulary and measures
 * the angle between vectors: cos = (a . b) / (|a| |b|). 1.0 means the
 * documents use identical vocabulary in identical proportions; 0 means
 * no shared terms. It captures overall topical overlap that a pure
 * skill checklist misses (e.g. a JD full of "api, backend, database"
 * language matching a resume written the same way).
 */

import { stem } from "./stemmer.js";
import { SKILL_CATEGORIES } from "./skillsDictionary.js";
import {
  IDF_TABLE,
  IDF_DOC_COUNT,
  SKILL_IDF_TABLE,
} from "./data/idfTable.js";

/*
 * English stopwords: function words that carry no topical signal.
 * Removed before TF-IDF so vectors describe content, not grammar.
 */
export const STOPWORDS = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am", "an",
  "and", "any", "are", "as", "at", "be", "because", "been", "before",
  "being", "below", "between", "both", "but", "by", "can", "could",
  "did", "do", "does", "doing", "down", "during", "each", "few", "for",
  "from", "further", "had", "has", "have", "having", "he", "her",
  "here", "hers", "him", "his", "how", "i", "if", "in", "into", "is",
  "it", "its", "just", "me", "more", "most", "my", "no", "nor", "not",
  "now", "of", "off", "on", "once", "only", "or", "other", "our",
  "out", "over", "own", "same", "she", "should", "so", "some", "such",
  "than", "that", "the", "their", "them", "then", "there", "these",
  "they", "this", "those", "through", "to", "too", "under", "until",
  "up", "very", "was", "we", "were", "what", "when", "where", "which",
  "while", "who", "whom", "why", "will", "with", "would", "you", "your",
  "also", "per", "via", "etc", "using", "used", "use", "work", "working",
  "worked", "experience", "years", "year", "team", "teams",
]);

/*
 * The background corpus. Hand-written, varied by role and seniority so
 * document frequencies reflect how distinctive a term really is across
 * the software job market. Keep documents short and generic — they are
 * statistics, not training data for any model.
 */
export const BACKGROUND_CORPUS = [
  /* 1 — frontend JD */
  `Frontend Developer. Build responsive web interfaces with React, TypeScript and CSS. You will create reusable components, manage state with Redux, consume REST APIs and write unit tests with Jest. Experience with HTML, JavaScript, Tailwind CSS, Git and Agile sprints required. Knowledge of accessibility, performance optimization and design systems is a plus.`,
  /* 2 — backend JD */
  `Backend Engineer. Design and develop scalable APIs and microservices with Node.js, Express and PostgreSQL. Strong understanding of databases, caching with Redis, authentication, message queues and system design. Experience with Docker, AWS, CI/CD pipelines and monitoring in production environments.`,
  /* 3 — full-stack resume */
  `Full stack developer with experience building web applications using React, Node.js, Express and MongoDB. Developed REST APIs with JWT authentication, deployed applications on AWS EC2 with Nginx, and optimized database queries. Projects include an e-commerce platform with payment gateway integration and a real-time chat application using WebSockets.`,
  /* 4 — data science JD */
  `Data Scientist. Build machine learning models with Python, Pandas, NumPy and Scikit-learn. Experience with data analysis, statistics, feature engineering, SQL and data visualization. Familiarity with TensorFlow, deep learning, model evaluation and deploying models to production is preferred.`,
  /* 5 — ML engineer resume */
  `Machine learning engineer skilled in Python, PyTorch and TensorFlow. Trained deep learning models for computer vision and natural language processing, built data pipelines with Airflow and Spark, and deployed models using Docker and Kubernetes. Published research on transformer architectures.`,
  /* 6 — DevOps JD */
  `DevOps Engineer. Automate infrastructure with Terraform and Ansible, manage Kubernetes clusters on AWS, and build CI/CD pipelines with Jenkins and GitHub Actions. Strong Linux, Docker, monitoring with Prometheus and Grafana, and incident response experience required.`,
  /* 7 — mobile JD */
  `Mobile Developer. Build cross-platform applications with Flutter and React Native for Android and iOS. Experience with Dart, state management, REST API integration, Firebase, push notifications and publishing to app stores. Knowledge of Kotlin or Swift is a bonus.`,
  /* 8 — QA JD */
  `QA Engineer. Design test automation frameworks with Selenium, Cypress and Jest. Experience with manual testing, integration testing, API testing with Postman, bug tracking in Jira and Agile methodologies. Understanding of CI/CD and regression testing in release pipelines.`,
  /* 9 — fresher resume */
  `Final year computer science student skilled in Java, Python, data structures and algorithms. Built academic projects including a library management system with MySQL and a weather application using REST APIs. Completed internships in web development and certifications in cloud computing. Strong problem solving and communication skills.`,
  /* 10 — senior engineer resume */
  `Senior software engineer with eight years of experience architecting distributed systems. Led migration to microservices on Kubernetes, reduced infrastructure costs, and mentored engineering teams. Deep expertise in system design, Java, Spring Boot, Kafka, PostgreSQL and AWS. Delivered platforms serving millions of users.`,
  /* 11 — product manager JD (non-engineering noise) */
  `Product Manager. Define product roadmap and strategy, work with engineering and design teams, analyze user metrics and market research. Experience with Agile, stakeholder management, A/B testing and data-driven decision making. Excellent communication and leadership skills required.`,
  /* 12 — data analyst resume */
  `Data analyst experienced in SQL, Excel, Tableau and Power BI. Built dashboards for business reporting, automated data cleaning with Python and Pandas, and presented insights to stakeholders. Skilled in data visualization, statistics and database querying across MySQL and PostgreSQL.`,
  /* 13 — Java backend resume */
  `Java developer with experience in Spring Boot, Hibernate and microservices architecture. Developed RESTful services with MySQL and Oracle databases, implemented security with OAuth and JWT, and deployed applications using Docker and Jenkins. Strong knowledge of OOP, design patterns and multithreading.`,
  /* 14 — Python backend JD */
  `Python Developer. Develop web applications and APIs with Django and Flask, design database schemas with PostgreSQL, and write clean tested code. Experience with Celery, Redis, Docker, REST API design and Agile development. Familiarity with AWS deployment and Linux servers preferred.`,
  /* 15 — UI/UX JD */
  `UI UX Designer. Create wireframes, prototypes and design systems in Figma. Conduct user research, usability testing and interaction design for web and mobile products. Collaborate with frontend developers on responsive design, accessibility and visual consistency across platforms.`,
  /* 16 — support / IT resume (non-dev noise) */
  `Customer support representative with experience resolving technical queries, training new team members and maintaining service quality metrics. Skilled in communication, documentation, ticketing tools and process improvement. Recognized for customer satisfaction and consistent performance in fast-paced environments.`,
];

/*
 * Dictionary skill tokens (whole forms and split parts, stemmed):
 * "node.js", "node", "js", "mongodb", "ci", "cd"... Used by topTerms
 * to keep genuine tech proper nouns (React, MongoDB) while dropping
 * personal proper nouns (names, cities) that TF-IDF would otherwise
 * rank as "most distinctive" purely because the corpus never saw them.
 */
const SKILL_TOKENS = new Set(
  Object.values(SKILL_CATEGORIES).flatMap((skills) =>
    skills.flatMap(([name, ...aliases]) =>
      [name, ...aliases].flatMap((form) => [
        form.toLowerCase(),
        ...form
          .toLowerCase()
          .split(/[^a-z0-9+#]+/)
          .filter(Boolean)
          .map(stem),
      ])
    )
  )
);

/*
 * Extract stemmed content terms from text: strip emails/URLs (their
 * fragments are not vocabulary), tokenize preserving case, drop
 * stopwords, pure numbers and 1-letter tokens, stem the rest. Returns
 * a Map of stem -> { count, surface, properOnly } where surface is the
 * most common original form ("MongoDB", "AI", "developed") so the UI
 * displays real words while ranking happens on stems, and properOnly
 * marks terms never seen in lowercase (names, places, tech brands).
 */
export const extractTerms = (text) => {
  const cleaned = String(text ?? "")
    .replace(/\S+@\S+/g, " ")
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/www\.\S+/gi, " ")
    .replace(/\b[\w-]+\.(?:com|in|io|dev|org|net|co|me|ai|app)\b\S*/gi, " ");

  const rawTokens =
    cleaned.match(/[A-Za-z0-9][A-Za-z0-9.+#-]*/g) || [];
  const terms = new Map();

  for (const rawToken of rawTokens) {
    const surface = rawToken.replace(/[.+-]+$/, "");
    const token = surface.toLowerCase();
    if (token.length < 2) continue;
    if (!/[a-z]/.test(token)) continue; // pure numbers carry no topic
    if (STOPWORDS.has(token)) continue;

    const stemmed = stem(token);
    if (stemmed.length < 2 || STOPWORDS.has(stemmed)) continue;

    const entry = terms.get(stemmed) || {
      count: 0,
      surfaces: new Map(),
      seenLowercase: false,
    };
    entry.count += 1;
    entry.surfaces.set(surface, (entry.surfaces.get(surface) || 0) + 1);
    if (surface === token) entry.seenLowercase = true;
    terms.set(stemmed, entry);
  }

  for (const entry of terms.values()) {
    entry.surface = [...entry.surfaces.entries()].sort(
      (a, b) => b[1] - a[1]
    )[0][0];
    entry.properOnly = !entry.seenLowercase;
    delete entry.surfaces;
    delete entry.seenLowercase;
  }

  return terms;
};

/*
 * Inverse document frequency. Primary source is the real table
 * (data/idfTable.js): idf = ln((N+1)/(df+1)) + 1 over N = 4,983
 * resumes + job descriptions, pruned to df >= 3 and df <= 60%.
 *
 * Unknown terms (pruned or never seen) fall back in two steps:
 *   1. If the term appears in the 16 hand-written documents below,
 *      its hand-corpus IDF is rescaled onto the real table's dynamic
 *      range — (idf-1) stretched by ln(N+1)/ln(17) — so a term the
 *      hand corpus calls distinctive stays distinctive, and one it
 *      calls generic stays generic, on one consistent scale.
 *   2. Otherwise DEFAULT_IDF, the smoothed maximum ln(N+1)+1: a term
 *      no background document uses is by definition distinctive.
 *      (Caveat: the handful of terms pruned for exceeding 60% df also
 *      land here if the hand corpus lacks them; in practice those are
 *      near-stopwords the stopword list already removes.)
 */
const CORPUS_SIZE = BACKGROUND_CORPUS.length;

export const idfOf = (df) => Math.log((CORPUS_SIZE + 1) / (df + 1)) + 1;

const FALLBACK_TERM_IDF = (() => {
  const df = new Map();
  for (const doc of BACKGROUND_CORPUS) {
    for (const term of extractTerms(doc).keys()) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }
  const rescale =
    IDF_DOC_COUNT > 0
      ? Math.log(IDF_DOC_COUNT + 1) / Math.log(CORPUS_SIZE + 1)
      : 1;
  const idf = new Map();
  for (const [term, freq] of df) {
    idf.set(term, 1 + (idfOf(freq) - 1) * rescale);
  }
  return idf;
})();

export const DEFAULT_IDF =
  IDF_DOC_COUNT > 0 ? Math.log(IDF_DOC_COUNT + 1) + 1 : idfOf(0);

export const termIdf = (stemmedTerm) =>
  IDF_TABLE[stemmedTerm] ??
  FALLBACK_TERM_IDF.get(stemmedTerm) ??
  DEFAULT_IDF;

/*
 * Skill IDF from the same real corpus (skill document frequency via
 * boundary-aware alias matching, computed offline). Skills never
 * seen in the corpus get DEFAULT_IDF — maximally distinctive, which
 * is fair for e.g. a brand-new framework, and only affects keyword
 * ranking / JD vector weights, never the headline scores.
 */
export const skillIdf = (skillName) =>
  SKILL_IDF_TABLE[skillName] ?? DEFAULT_IDF;

/* Sublinear term frequency: 1 + ln(count). */
export const sublinearTf = (count) => 1 + Math.log(count);

/**
 * TF-IDF vector for a document: Map of stemmed term -> tf * idf.
 * This is the vector cosine similarity compares.
 */
export const tfidfVector = (text) => {
  const vector = new Map();
  for (const [term, { count }] of extractTerms(text)) {
    vector.set(term, sublinearTf(count) * termIdf(term));
  }
  return vector;
};

/**
 * Top TF-IDF terms of a document — its most distinctive vocabulary.
 * Returns [{ term, stem, score }] where term is the most common surface
 * form ("MongoDB", "developed") and stem the ranked form.
 *
 * Personal proper nouns (candidate name, city, college) are filtered
 * out: TF-IDF ranks them top purely because the background corpus
 * never contained them, which is true but useless. Tech proper nouns
 * survive via the dictionary skill-token set. Very short stems are
 * dropped unless they are skill tokens ("ai" stays, "abc" goes).
 */
export const topTerms = (text, limit = 10) =>
  [...extractTerms(text).entries()]
    .filter(
      ([stemmed, { properOnly }]) =>
        (!properOnly || SKILL_TOKENS.has(stemmed)) &&
        (stemmed.length >= 3 || SKILL_TOKENS.has(stemmed))
    )
    .map(([stemmed, { count, surface }]) => ({
      term: surface,
      stem: stemmed,
      score: Math.round(sublinearTf(count) * termIdf(stemmed) * 1000) / 1000,
    }))
    .sort((a, b) => b.score - a.score || a.term.localeCompare(b.term))
    .slice(0, limit);

/**
 * Cosine similarity between two sparse vectors (Maps of feature ->
 * weight). Returns 0 when either vector is empty.
 */
export const cosineSimilarity = (vecA, vecB) => {
  if (vecA.size === 0 || vecB.size === 0) return 0;

  let dot = 0;
  const [smaller, larger] =
    vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
  for (const [feature, weight] of smaller) {
    const other = larger.get(feature);
    if (other !== undefined) dot += weight * other;
  }

  const norm = (vec) =>
    Math.sqrt([...vec.values()].reduce((sum, w) => sum + w * w, 0));
  const denominator = norm(vecA) * norm(vecB);

  return denominator === 0 ? 0 : dot / denominator;
};
