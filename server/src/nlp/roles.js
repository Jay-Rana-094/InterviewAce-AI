/*
 * roles.js
 * --------
 * Multi-role fit scoring for the InterviewAce own-NLP analyzer.
 *
 * The ATS score answers "how strong is this resume overall?" This
 * module answers a different, additive question: "which software role
 * does the evidence in this resume fit best?"
 *
 * Each role profile is a weighted set of canonical skills from
 * skillsDictionary.js:
 *
 *   core      weight 3 — expected in almost every credible application
 *   important weight 2 — commonly requested / strongly differentiating
 *   nice      weight 1 — useful breadth, but not a gate
 *
 * Profiles intentionally include overlapping foundations (Git, REST
 * APIs, testing, databases) because real roles overlap. They avoid
 * requiring every alternative framework in a category: for example,
 * Backend does not demand Node.js, Django, Spring Boot and Rails all
 * at once. Framework alternatives mostly sit in the nice tier, while
 * language/runtime and data/API fundamentals carry the core weight.
 *
 * Evidence depth matters as well as presence. The analyzer passes in
 * the skills it already detected, together with depth 1/2/3:
 *
 *   depth 3 (proven in a metric/strong-verb line) -> full weight
 *   depth 2 (used in projects/experience/repeated) -> 0.85 weight
 *   depth 1 (listed or mentioned once)             -> 0.65 weight
 *
 * Raw weighted coverage is curved with coverage^0.6. A candidate does
 * not need every nice-to-have to look like a strong fit, while a
 * resume with only a few incidental overlaps remains low. In practice
 * this places a strong genuine fit around 75-90, a partial fit around
 * 45-65, and an unrelated profile below roughly 30.
 */

const profile = (role, rationale, core, important, nice) => ({
  role,
  rationale,
  skills: [
    ...core.map((skill) => ({ skill, weight: 3, tier: "core" })),
    ...important.map((skill) => ({
      skill,
      weight: 2,
      tier: "important",
    })),
    ...nice.map((skill) => ({ skill, weight: 1, tier: "nice" })),
  ],
});

export const ROLE_PROFILES = [
  profile(
    "Frontend Developer",
    "Browser fundamentals and a modern component framework are core; state, routing/meta-framework, styling systems, API consumption, testing and accessible UI practice separate a job-ready frontend profile from a markup-only one.",
    [
      "JavaScript",
      "TypeScript",
      "HTML",
      "CSS",
      "React",
      "Responsive Design",
    ],
    [
      "Redux",
      "Next.js",
      "Tailwind CSS",
      "Git",
      "REST API",
      "Testing",
      "UI/UX",
      "Accessibility",
      "State Management",
    ],
    [
      "Vue.js",
      "Angular",
      "Sass",
      "Material UI",
      "Bootstrap",
      "Figma",
      "Vite",
      "Webpack",
      "Jest",
      "Cypress",
      "PWA",
      "SEO",
    ]
  ),

  profile(
    "Backend Developer",
    "A server runtime/framework, API design, relational and document data, authentication and version control are core. Caching, containers, queues, GraphQL and system-design breadth are important differentiators without making every backend stack mandatory.",
    [
      "JavaScript",
      "Node.js",
      "Express",
      "REST API",
      "SQL",
      "MongoDB",
      "PostgreSQL",
      "JWT",
    ],
    [
      "TypeScript",
      "MySQL",
      "Redis",
      "Docker",
      "Git",
      "Testing",
      "API Development",
      "Database Design",
      "OAuth",
      "Authentication",
    ],
    [
      "GraphQL",
      "Microservices",
      "Kafka",
      "RabbitMQ",
      "WebSockets",
      "NestJS",
      "Django",
      "Spring Boot",
      "Prisma",
      "Mongoose",
    ]
  ),

  profile(
    "Full-Stack Developer",
    "Full-stack fit requires credible evidence on both sides of the application: browser UI, server APIs, a database and deployment/version-control basics. TypeScript, SQL depth, cloud, containers and testing are important; meta-frameworks and realtime/cache tooling add breadth.",
    [
      "JavaScript",
      "React",
      "Node.js",
      "Express",
      "REST API",
      "MongoDB",
      "HTML",
      "CSS",
    ],
    [
      "TypeScript",
      "Tailwind CSS",
      "SQL",
      "MySQL",
      "PostgreSQL",
      "JWT",
      "OAuth",
      "Git",
      "GitHub",
      "AWS",
      "Docker",
      "Testing",
    ],
    [
      "Redux",
      "Next.js",
      "Redis",
      "CI/CD",
      "Nginx",
      "Linux",
      "API Development",
      "Full Stack Development",
    ]
  ),

  profile(
    "Data Analyst/Scientist",
    "Python, SQL, tabular analysis and statistical/ML foundations are core. Visualization, notebooks, warehouse/ETL exposure and a second database dialect are important; distributed data and deep-learning tools are valuable breadth rather than entry gates.",
    [
      "Python",
      "SQL",
      "Pandas",
      "NumPy",
      "Data Analysis",
      "Machine Learning",
      "Excel",
      "Scikit-learn",
    ],
    [
      "Matplotlib",
      "Tableau",
      "Power BI",
      "Jupyter",
      "PostgreSQL",
      "MySQL",
      "ETL",
      "Data Modeling",
      "Git",
      "Data Science",
    ],
    [
      "R",
      "TensorFlow",
      "PyTorch",
      "Spark",
      "Hadoop",
      "Airflow",
      "BigQuery",
      "Snowflake",
      "MongoDB",
      "Deep Learning",
    ]
  ),

  profile(
    "DevOps Engineer",
    "Linux, containers, orchestration, CI/CD, a major cloud, infrastructure as code and web-server operations are core. Another cloud, configuration management, observability and managed cloud services are important; service-mesh/GitOps and virtualization depth are differentiators.",
    [
      "Linux",
      "Docker",
      "Kubernetes",
      "CI/CD",
      "AWS",
      "Git",
      "Bash",
      "Terraform",
      "Jenkins",
      "Nginx",
    ],
    [
      "Azure",
      "Google Cloud",
      "Ansible",
      "Prometheus",
      "Grafana",
      "GitHub Actions",
      "EC2",
      "S3",
      "Lambda",
      "Monitoring",
      "Load Balancing",
    ],
    [
      "Helm",
      "ArgoCD",
      "DevOps",
      "Cloud Computing",
      "Ubuntu",
      "PM2",
      "Sentry",
    ]
  ),

  profile(
    "Mobile Developer",
    "This profile is cross-platform-leaning because one weighted set cannot credibly demand React Native, Flutter and both native stacks at once. Mobile UI, API integration, state, local storage, auth, testing and platform tooling carry the fit; Kotlin/Swift and native-adjacent skills still contribute important evidence.",
    [
      "JavaScript",
      "TypeScript",
      "React Native",
      "Flutter",
      "Dart",
      "REST API",
      "Mobile Development",
      "UI/UX",
    ],
    [
      "Redux",
      "Firebase",
      "SQLite",
      "Git",
      "Testing",
      "Authentication",
      "Android Studio",
      "Xcode",
      "Kotlin",
      "Swift",
    ],
    [
      "Java",
      "Objective-C",
      "Ionic",
      "PWA",
      "GraphQL",
      "WebSockets",
      "State Management",
      "Performance Optimization",
      "Debugging",
      "Authorization",
    ]
  ),
];

const DEPTH_FACTORS = {
  1: 0.65,
  2: 0.85,
  3: 1,
};

const clampDepth = (depth) => {
  const numericDepth = Number(depth);
  if (!Number.isFinite(numericDepth)) return 1;
  return Math.min(3, Math.max(1, Math.round(numericDepth)));
};

/*
 * Accept the analyzer's Map directly, while remaining convenient for
 * tests and future callers:
 *
 *   Map:    "React" -> { name, depth, mentions }
 *   Array:  [{ skill: "React", depth: 3 }, "Node.js"]
 *   Object: { React: { depth: 3 } } or { React: 3 }
 *
 * The analyzer is the normal caller and passes its already-detected
 * foundSkills merged with depthMap, so role scoring never re-runs
 * dictionary matching or invents a second notion of evidence.
 */
const normalizeDetectedSkills = (detectedSkills) => {
  const normalized = new Map();

  const add = (skill, value = {}) => {
    if (!skill) return;

    const depth =
      typeof value === "number"
        ? value
        : value?.depth ?? value?.evidenceDepth ?? 1;
    const mentions =
      typeof value === "object"
        ? value?.mentions ?? value?.count ?? 0
        : 0;

    const existing = normalized.get(skill);
    if (!existing || clampDepth(depth) > existing.depth) {
      normalized.set(skill, {
        skill,
        depth: clampDepth(depth),
        mentions,
      });
    }
  };

  if (detectedSkills instanceof Map) {
    for (const [skill, value] of detectedSkills.entries()) {
      add(value?.name || value?.skill || skill, value);
    }
  } else if (Array.isArray(detectedSkills)) {
    for (const entry of detectedSkills) {
      if (typeof entry === "string") add(entry);
      else add(entry?.skill || entry?.name, entry);
    }
  } else if (detectedSkills && typeof detectedSkills === "object") {
    for (const [skill, value] of Object.entries(detectedSkills)) {
      add(value?.name || value?.skill || skill, value);
    }
  }

  return normalized;
};

/**
 * Score detected skills against every role profile.
 *
 * @param {Map|Array|Object} detectedSkills - analyzer-detected skills
 *        with evidence depth (see normalizeDetectedSkills).
 * @returns {Array<{role: string, score: number, matched: string[],
 *          missing: string[]}>} sorted by score descending. Matched
 *          contains the six highest-value present profile skills;
 *          missing contains up to five absent core/important skills.
 */
export const scoreRoleFit = (detectedSkills) => {
  const detected = normalizeDetectedSkills(detectedSkills);

  return ROLE_PROFILES.map((roleProfile, profileIndex) => {
    const totalWeight = roleProfile.skills.reduce(
      (sum, entry) => sum + entry.weight,
      0
    );

    let earnedWeight = 0;
    const matchedEntries = [];
    const missingEntries = [];

    roleProfile.skills.forEach((entry, skillIndex) => {
      const evidence = detected.get(entry.skill);

      if (evidence) {
        earnedWeight += entry.weight * DEPTH_FACTORS[evidence.depth];
        matchedEntries.push({ ...entry, ...evidence, skillIndex });
      } else if (entry.weight >= 2) {
        missingEntries.push({ ...entry, skillIndex });
      }
    });

    const coverage = totalWeight > 0 ? earnedWeight / totalWeight : 0;
    const score =
      coverage === 0 ? 0 : Math.round(100 * Math.pow(coverage, 0.6));

    matchedEntries.sort(
      (a, b) =>
        b.weight - a.weight ||
        b.depth - a.depth ||
        b.mentions - a.mentions ||
        a.skillIndex - b.skillIndex
    );
    missingEntries.sort(
      (a, b) => b.weight - a.weight || a.skillIndex - b.skillIndex
    );

    return {
      role: roleProfile.role,
      score: Math.min(100, Math.max(0, score)),
      matched: matchedEntries.slice(0, 6).map((entry) => entry.skill),
      missing: missingEntries.slice(0, 5).map((entry) => entry.skill),
      profileIndex,
    };
  })
    .sort((a, b) => b.score - a.score || a.profileIndex - b.profileIndex)
    .map(({ profileIndex, ...result }) => result);
};
