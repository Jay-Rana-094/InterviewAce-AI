// Evaluation harness: runs the REAL InterviewAce NLP engine once per
// pair/resume and caches the sub-scores, so knob recombination in Python
// is instant and exact. analyzer.js is not modified.
import { readFileSync, writeFileSync } from "node:fs";
import { analyzeResumeLocal } from "../InterviewAce-AI/server/src/nlp/analyzer.js";

const pairs = JSON.parse(readFileSync(new URL("./pairs.json", import.meta.url)));
const ats = JSON.parse(readFileSync(new URL("./ats_sample.json", import.meta.url)));

const t0 = Date.now();
function jdSubscores(list) {
  return list.map((p) => {
    const r = analyzeResumeLocal(p.resume, p.jd);
    return {
      category: p.category, jd_family: p.jd_family, jd_title: p.jd_title,
      coverage: r.jdMatch.coverageScore, cosine: r.jdMatch.cosineScore,
      semantic: r.jdMatch.semanticScore, engineScore: r.jdMatch.score,
    };
  });
}
function atsComponents(list) {
  return list.map((a) => {
    const r = analyzeResumeLocal(a.text);
    return {
      target: a.score, label: a.label, engineAts: r.atsScore,
      skills: r.skillsScore, keywords: r.keywordScore, format: r.formatScore,
      experience: r.experienceScore, projects: r.projectsScore,
    };
  });
}

const cache = {
  same: jdSubscores(pairs.same),
  random: jdSubscores(pairs.random),
  same_holdout: jdSubscores(pairs.same_holdout),
  random_holdout: jdSubscores(pairs.random_holdout),
  ats_tune: atsComponents(ats.tune),
  ats_holdout: atsComponents(ats.holdout),
};
writeFileSync(new URL("./cache.json", import.meta.url), JSON.stringify(cache));
console.log("cached in", ((Date.now() - t0) / 1000).toFixed(1), "s",
  Object.fromEntries(Object.entries(cache).map(([k, v]) => [k, v.length])));
