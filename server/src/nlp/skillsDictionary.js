/*
 * skillsDictionary.js
 * -------------------
 * The curated vocabulary of the InterviewAce own-NLP resume analyzer.
 *
 * This is a hand-built lexicon: ~230 technical skills grouped into seven
 * categories. Every entry is [canonicalName, ...aliases]. Aliases are the
 * spellings candidates actually write on resumes ("nodejs", "react.js",
 * "postgres"), so the matcher can recognise a skill however it is written
 * and always report it under one canonical name.
 *
 * Design notes:
 *  - Matching is boundary-aware (see analyzer.js), so "Java" never matches
 *    inside "JavaScript" and "SQL" never matches inside "MySQL".
 *  - Ambiguous one/two-letter names are deliberately NOT bare aliases:
 *    "C" only matches as "c programming", "Go" only as "golang", "R" only
 *    as "r programming" — otherwise ordinary English would false-positive.
 *  - A skill lives in exactly one category so category-coverage scoring
 *    stays honest (Redis is a database here, not also a backend skill).
 */

export const SKILL_CATEGORIES = {
  languages: [
    ["JavaScript", "js"],
    ["TypeScript"],
    ["Python"],
    ["Java"],
    ["C++", "cpp"],
    ["C#", "csharp", "c sharp"],
    ["C", "c programming", "c language"],
    ["Go", "golang", "go programming"],
    ["Rust"],
    ["PHP"],
    ["Ruby"],
    ["Kotlin"],
    ["Swift"],
    ["Dart"],
    ["SQL"],
    ["HTML", "html5"],
    ["CSS", "css3"],
    ["R", "r programming"],
    ["Scala"],
    ["Perl"],
    ["MATLAB"],
    ["Bash", "bash scripting", "shell scripting"],
    ["PowerShell"],
    ["Solidity"],
    ["Objective-C", "objective c"],
    ["Groovy"],
    ["Haskell"],
    ["Elixir"],
    ["Erlang"],
    ["Lua"],
    ["Julia"],
    ["VBA"],
  ],

  frontend: [
    ["React", "react.js", "reactjs"],
    ["Angular", "angularjs"],
    ["Vue.js", "vue", "vuejs"],
    ["Next.js", "nextjs"],
    ["Nuxt.js", "nuxt"],
    ["Svelte", "sveltekit"],
    ["Redux", "redux toolkit"],
    ["Tailwind CSS", "tailwind"],
    ["Bootstrap"],
    ["Material UI", "material-ui", "mui"],
    ["Sass", "scss"],
    ["Less", "less css"],
    ["jQuery"],
    ["Webpack"],
    ["Vite"],
    ["Babel"],
    ["Three.js", "threejs"],
    ["React Native"],
    ["Flutter"],
    ["Ionic"],
    ["Electron"],
    ["PWA", "progressive web app", "progressive web apps"],
    ["Responsive Design", "responsive web design"],
    ["Figma"],
    ["Adobe XD"],
    ["WordPress"],
    ["Shopify"],
    ["Gatsby"],
    ["Remix"],
    ["Astro"],
    ["HTMX"],
    ["Storybook"],
    ["Chakra UI"],
    ["Ant Design"],
    ["Styled Components"],
    ["Framer Motion"],
    ["GSAP"],
    ["D3.js", "d3"],
    ["Chart.js"],
  ],

  backend: [
    ["Node.js", "nodejs", "node"],
    ["Express", "express.js", "expressjs"],
    ["NestJS", "nest.js"],
    ["Django"],
    ["Flask"],
    ["FastAPI"],
    ["Spring Boot", "spring"],
    ["Laravel"],
    ["Ruby on Rails", "rails"],
    ["ASP.NET", "asp.net core"],
    [".NET", "dotnet", ".net core"],
    ["GraphQL"],
    ["REST API", "rest apis", "restful", "rest"],
    ["gRPC"],
    ["WebSockets", "websocket", "socket.io"],
    ["Microservices", "microservices architecture"],
    ["Serverless"],
    ["Firebase"],
    ["Prisma"],
    ["Sequelize"],
    ["Mongoose"],
    ["TypeORM"],
    ["Hibernate"],
    ["Celery"],
    ["RabbitMQ"],
    ["Kafka", "apache kafka"],
    ["JWT", "json web token", "json web tokens"],
    ["OAuth", "oauth2", "oauth 2.0"],
    ["Authentication", "auth"],
    ["Stripe"],
    ["Razorpay"],
    ["Twilio"],
    ["SendGrid"],
    ["Cloudinary"],
    ["Payment Gateway", "payment gateways"],
    ["API Development", "api design", "api integration"],
  ],

  databases: [
    ["MongoDB", "mongo"],
    ["MySQL"],
    ["PostgreSQL", "postgres"],
    ["SQLite"],
    ["MariaDB"],
    ["Oracle", "oracle db", "oracle database"],
    ["SQL Server", "microsoft sql server", "mssql"],
    ["Redis"],
    ["Cassandra"],
    ["DynamoDB"],
    ["Firestore"],
    ["Supabase"],
    ["Elasticsearch", "elastic search"],
    ["Neo4j"],
    ["CouchDB"],
    ["InfluxDB"],
    ["Snowflake"],
    ["BigQuery"],
    ["Hadoop"],
    ["Spark", "apache spark"],
    ["Airflow"],
    ["ETL"],
    ["Data Modeling", "data modelling"],
    ["Database Design"],
    ["Database Indexing", "indexing"],
    ["Normalization", "database normalization"],
  ],

  cloudDevops: [
    ["AWS", "amazon web services"],
    ["Azure", "microsoft azure"],
    ["Google Cloud", "gcp", "google cloud platform"],
    ["Docker"],
    ["Kubernetes", "k8s"],
    ["CI/CD", "cicd", "continuous integration", "continuous deployment"],
    ["Jenkins"],
    ["GitHub Actions"],
    ["GitLab CI"],
    ["Terraform"],
    ["Ansible"],
    ["Linux"],
    ["Ubuntu"],
    ["EC2", "amazon ec2"],
    ["S3", "amazon s3"],
    ["Lambda", "aws lambda"],
    ["Vercel"],
    ["Netlify"],
    ["Heroku"],
    ["DigitalOcean"],
    ["Render", "render.com"],
    ["Railway"],
    ["Nginx"],
    ["Apache", "apache http server"],
    ["PM2"],
    ["Prometheus"],
    ["Grafana"],
    ["Sentry"],
    ["Load Balancing", "load balancer"],
    ["Cloud Computing"],
    ["DevOps"],
    ["Virtualization"],
    ["VMware"],
    ["OpenShift"],
    ["Helm"],
    ["ArgoCD"],
    ["CircleCI"],
    ["Monitoring", "application monitoring"],
  ],

  tools: [
    ["Git"],
    ["GitHub"],
    ["GitLab"],
    ["Bitbucket"],
    ["VS Code", "visual studio code"],
    ["IntelliJ", "intellij idea"],
    ["Eclipse"],
    ["Postman"],
    ["Jira"],
    ["Trello"],
    ["Slack"],
    ["Notion"],
    ["npm"],
    ["Yarn"],
    ["pnpm"],
    ["Maven"],
    ["Gradle"],
    ["TensorFlow"],
    ["PyTorch"],
    ["Keras"],
    ["Scikit-learn", "sklearn"],
    ["OpenCV"],
    ["Pandas"],
    ["NumPy"],
    ["Matplotlib"],
    ["Jupyter", "jupyter notebook"],
    ["Anaconda"],
    ["Tableau"],
    ["Power BI"],
    ["Excel", "microsoft excel", "ms excel"],
    ["Android Studio"],
    ["Xcode"],
    ["Unity"],
    ["Unreal Engine"],
    ["Blender"],
    ["Photoshop", "adobe photoshop"],
    ["Illustrator", "adobe illustrator"],
    ["Canva"],
    ["Selenium"],
    ["Cypress"],
    ["Jest"],
    ["Mocha"],
    ["JUnit"],
    ["Pytest"],
    ["Testing", "unit testing", "integration testing", "test automation", "software testing", "manual testing"],
  ],

  concepts: [
    ["Data Structures", "data structures and algorithms", "dsa", "data structure"],
    /*
     * "DSA" satisfies Algorithms too: candidates who write DSA mean
     * data structures AND algorithms, and JDs list them as separate
     * requirements. Without this alias a DSA resume was penalised for
     * "missing Algorithms" it plainly claimed (calibration 2026-12-12).
     */
    ["Algorithms", "algorithm design", "algorithm", "dsa", "data structures and algorithms"],
    ["OOP", "object-oriented programming", "object oriented programming", "object-oriented", "object oriented", "oops"],
    ["DBMS", "database management system", "database management systems"],
    ["Operating System", "operating systems"],
    ["Computer Networks", "computer networking", "networking"],
    ["System Design", "high level design", "low level design"],
    ["Machine Learning"],
    ["Deep Learning"],
    ["Artificial Intelligence", "ai"],
    ["NLP", "natural language processing"],
    ["Computer Vision"],
    ["Data Analysis", "data analytics"],
    ["Data Science"],
    ["Agile", "agile methodology", "scrum"],
    ["SDLC", "software development life cycle"],
    ["Design Patterns"],
    ["MVC", "mvc architecture"],
    ["Web Development", "web dev"],
    ["Full Stack Development", "full-stack", "full stack"],
    ["Frontend Development", "front-end development", "front end development"],
    ["Backend Development", "back-end development", "back end development"],
    ["Mobile Development", "app development", "android development", "ios development"],
    ["Cybersecurity", "cyber security", "information security"],
    ["Blockchain"],
    ["IoT", "internet of things"],
    ["Embedded Systems"],
    ["Multithreading", "multi-threading", "concurrency"],
    ["Caching"],
    ["Performance Optimization", "performance optimisation"],
    ["Debugging"],
    ["Problem Solving"],
    ["Version Control", "source control"],
    ["UI/UX", "ui/ux design", "ux design", "ui design", "user experience", "user interface"],
    ["Accessibility", "web accessibility"],
    ["SEO", "search engine optimization"],
    ["State Management"],
    ["Authorization"],
    ["Encryption"],
    ["Competitive Programming"],
    ["Open Source", "open-source", "oss"],
    ["Technical Writing"],
  ],
};

/*
 * The ~30 keywords a typical software-role ATS screen looks for.
 * keywordScore measures coverage of this set (curved — nobody has all 30,
 * and a resume that did would read as keyword-stuffed).
 * Every name here must exist as a canonical name in SKILL_CATEGORIES.
 */
export const CORE_EXPECTED_KEYWORDS = [
  "JavaScript",
  "TypeScript",
  "React",
  "Node.js",
  "Express",
  "HTML",
  "CSS",
  "Git",
  "GitHub",
  "REST API",
  "MongoDB",
  "SQL",
  "MySQL",
  "PostgreSQL",
  "Docker",
  "AWS",
  "Testing",
  "CI/CD",
  "Data Structures",
  "Algorithms",
  "OOP",
  "DBMS",
  "Operating System",
  "Computer Networks",
  "Java",
  "Python",
  "Redux",
  "Tailwind CSS",
  "JWT",
  "Agile",
];

/*
 * When we report "missing keywords" we surface the highest-value gaps
 * first — the ones recruiters filter on — then fall back to the rest of
 * the core set, then to an extended list so we can always name five.
 */
export const MISSING_PRIORITY = [
  "Docker",
  "AWS",
  "TypeScript",
  "Testing",
  "CI/CD",
  "PostgreSQL",
  "Redis",
  "Kubernetes",
  "GraphQL",
  "System Design",
];

export const MISSING_EXTENDED = [
  "Next.js",
  "Microservices",
  "Kafka",
  "Machine Learning",
  "React Native",
  "Flutter",
  "Google Cloud",
  "Azure",
  "Elasticsearch",
  "Design Patterns",
];

/* ------------------------------------------------------------------ */
/* Lexicons for tone / grammar / style checks                          */
/* ------------------------------------------------------------------ */

/*
 * Strong resume action verbs. Distinct-verb count feeds experienceScore;
 * total hits feed the tone (confidence) score.
 */
export const ACTION_VERBS = [
  "built", "developed", "designed", "implemented", "created", "engineered",
  "architected", "launched", "deployed", "optimized", "optimised",
  "improved", "reduced", "increased", "automated", "integrated", "led",
  "managed", "mentored", "delivered", "shipped", "scaled", "migrated",
  "refactored", "debugged", "tested", "authored", "contributed",
  "spearheaded", "initiated", "established", "streamlined", "enhanced",
  "resolved", "achieved", "drove", "owned", "coordinated", "presented",
  "trained", "analyzed", "analysed", "researched", "prototyped",
  "configured", "maintained", "monitored", "secured", "accelerated",
  "boosted", "saved", "generated", "handled", "wrote", "programmed",
  "coded", "published", "founded", "organized", "organised",
];

/*
 * Achievement / confidence words. Together with action verbs they form the
 * "confident" side of the tone score.
 */
export const CONFIDENT_WORDS = [
  "achieved", "delivered", "launched", "award", "awarded", "winner",
  "ranked", "selected", "recognized", "recognised", "published",
  "certified", "scholarship", "distinction", "excellence", "successful",
  "successfully", "significant", "measurable", "impact", "growth",
  "revenue", "outperformed", "exceeded", "promoted", "finalist",
  "hackathon", "champion", "merit", "honors", "honours",
];

/*
 * Weak, duty-describing phrases. Recruiters and ATS guides flag these:
 * they describe responsibilities instead of accomplishments.
 */
export const WEAK_PHRASES = [
  "responsible for",
  "duties included",
  "worked on",
  "helped with",
  "assisted in",
  "assisted with",
  "involved in",
  "participated in",
  "familiar with",
  "basic knowledge",
  "exposure to",
  "knowledge of",
  "tasked with",
  "in charge of",
  "various tasks",
  "hard worker",
];

/*
 * Empty buzzwords — claims with no evidence behind them.
 */
export const BUZZWORDS = [
  "hardworking", "hard-working", "team player", "go-getter", "go getter",
  "synergy", "detail-oriented", "detail oriented", "self-motivated",
  "self motivated", "results-driven", "results driven", "quick learner",
  "fast learner", "think outside the box", "people person", "multitasker",
  "multi-tasker", "proactive", "innovative", "seasoned", "guru", "ninja",
  "rockstar", "wizard", "leverage", "best of breed", "world-class",
  "cutting-edge", "state-of-the-art", "passionate", "enthusiastic",
  "dynamic",
];
