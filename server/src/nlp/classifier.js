/*
 * classifier.js
 * -------------
 * Resume-category classifier: multinomial Naive Bayes trained offline
 * on 2,483 labeled resumes (24 categories) by
 * ~/workspace/nlp-datasets/build-derived-data.mjs. Only the derived
 * parameters ship here (data/naiveBayesModel.js) — no raw resume text.
 * Provenance, licenses and holdout accuracy: see DATA.md.
 *
 * The model, in one paragraph: each category c has a prior P(c) (how
 * common the category was in training) and, for every vocabulary term
 * t, a likelihood P(t|c) (how often the term appears in that
 * category's resumes, Laplace-smoothed). Scoring a resume multiplies
 * — in log space, adds — the prior and the per-term likelihoods
 * weighted by term counts:
 *
 *   score(c) = log P(c) + sum_t count(t) * log P(t|c)
 *
 * "Naive" is the independence assumption: terms are treated as if
 * they occur independently given the category. That is false
 * ("machine" and "learning" travel together) but works remarkably
 * well for text classification, and every parameter is inspectable —
 * which is the point of building our own NLP instead of calling an
 * API. A softmax over the scores gives a posterior-like confidence;
 * Naive Bayes posteriors are famously overconfident (often >0.99),
 * so read confidence as "relative margin", not calibrated probability.
 *
 * Training/inference consistency matters more than model cleverness:
 * inference uses the exact same extractTerms pipeline (tokenizer,
 * stopwords, Porter stemmer) as training, and strips the first
 * non-empty line just like training did — in the training data that
 * line is a job-title header that leaks the label, and on real
 * resumes it is usually the candidate's name, which is not evidence
 * of category either way.
 */

import { extractTerms } from "./corpus.js";
import { NB_MODEL } from "./data/naiveBayesModel.js";

const VOCABULARY = new Set(NB_MODEL.vocabulary);

/*
 * Drop a SHORT first line (name/title header) when substantial text
 * follows — see header. Guards: a single-line text is all content,
 * and a long first line is a paragraph, not a header; stripping
 * either would destroy the document. Identical rule to training.
 */
const stripFirstLine = (text) => {
  const lines = String(text ?? "").split("\n");
  const first = lines.findIndex((line) => line.trim().length > 0);
  if (first === -1) return "";
  const rest = lines.slice(first + 1).join("\n");
  return lines[first].trim().length <= 80 && rest.trim().length > 200
    ? rest
    : String(text ?? "");
};

/**
 * Classify a resume into one of the 24 training categories
 * (INFORMATION-TECHNOLOGY, ENGINEERING, HR, CHEF, ...).
 *
 * Returns { label, confidence, top3: [{ label, probability }] }.
 * Terms outside the model vocabulary are ignored; vocabulary terms
 * pruned from a class use the pooled background log-probability
 * (identical for every class, so they sway nothing — see the
 * training script for why per-class defaults are a trap). A text
 * with no vocabulary terms at all falls back
 * to the class priors (largest training category wins, low margin).
 */
export const classifyResume = (text) => {
  const terms = extractTerms(stripFirstLine(text));

  const scored = NB_MODEL.labels.map((label) => {
    let score = NB_MODEL.logPriors[label];
    const likelihoods = NB_MODEL.logLikelihoods[label];
    for (const [term, { count }] of terms) {
      if (!VOCABULARY.has(term)) continue;
      score +=
        count * (likelihoods[term] ?? NB_MODEL.backgroundLogProb[term]);
    }
    return { label, score };
  });

  /* Softmax with max-subtraction for numerical stability. */
  const max = Math.max(...scored.map((s) => s.score));
  const expSum = scored.reduce((sum, s) => sum + Math.exp(s.score - max), 0);
  const ranked = scored
    .map(({ label, score }) => ({
      label,
      probability: Math.exp(score - max) / expSum,
    }))
    .sort((a, b) => b.probability - a.probability);

  return {
    label: ranked[0].label,
    confidence: ranked[0].probability,
    top3: ranked.slice(0, 3),
  };
};
