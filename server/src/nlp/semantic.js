/*
 * semantic.js
 * -----------
 * Phase E3: semantic (meaning-based) resume-vs-JD matching via
 * Latent Semantic Analysis — a truncated SVD of the TF-IDF
 * term-document matrix over our own corpus (2,483 resumes + 2,500
 * Indian job descriptions; see DATA.md and
 * ~/workspace/nlp-datasets/build-lsa-model.mjs).
 *
 * Why LSA beside the existing JD score? The blended JD score
 * (analyzer.js) is a checklist + exact-vocabulary cosine: precise
 * about named skills, blind to paraphrase. A resume that says
 * "built REST APIs, deployed on AWS" and a JD that asks for
 * "backend services, cloud deployment" share few exact terms but
 * mean nearly the same thing. LSA projects both documents into a
 * 96-dimension latent space where terms that co-occur across the
 * corpus (api/rest/backend, react/typescript/redux) point in
 * similar directions, so related vocabulary matches even when the
 * exact words differ.
 *
 * The semantic score is ADDITIVE and displayed beside the JD match
 * score, never blended into it: the checklist score stays the
 * explainable headline number, and this is the "does the overall
 * meaning line up" view. It is deliberately not blended because
 * latent dimensions cannot name which skill is missing — the
 * matched/missing chips remain dictionary-based.
 *
 * Embedding: a document vector is the TF-IDF-weighted sum of its
 * term vectors (rows of U*Sigma from the SVD), L2-normalized, with
 * component c weighted by sigma_c^-0.5 (effective U*sqrt(Sigma)
 * geometry). The tempering matters: raw U*Sigma lets the first
 * component (sigma1 = 19.1 vs sigma96 = 2.0 — a generic
 * "professional document" direction) swamp the rest, and a real
 * MERN resume scored raw cosine 0.754 against a full-stack JD but
 * 0.732 against a data-analyst JD — nearly indistinguishable.
 * Tempered, those are 0.716 vs 0.437. Terms come from the same
 * extractTerms pipeline used in training (tokenizer, stopwords,
 * Porter stemmer), weights from the same IDF table, so training
 * and runtime agree exactly. Terms outside the 8,500-term model
 * vocabulary contribute nothing; if either document has no
 * in-vocabulary terms the result is null and the UI hides the
 * score rather than showing a fabricated 0.
 *
 * Calibration: measured on hand-written pairs outside the corpus
 * (the training script prints them; raw tempered cosines):
 *   identical text                 1.000
 *   frontend resume vs frontend JD 0.951
 *   data resume vs data JD         0.950
 *   MERN resume vs full-stack JD   0.913
 *   paraphrase pair                0.741  (REST APIs/AWS vs
 *                                          backend services/cloud)
 *   support resume vs support JD   0.719
 *   real MERN resume vs FS JD      0.716
 *   frontend resume vs backend JD  0.496
 *   real MERN resume vs data JD    0.437
 *   MERN resume vs data JD         0.326
 *   real MERN resume vs chef JD    0.148
 *   support resume vs full-stack   0.114
 *   MERN resume vs chef JD         0.059
 *   paraphrase vs chef JD         -0.005
 * The piecewise-linear curve below maps those anchors to a 0-100
 * score where unrelated pairs land under ~35 (chef pairs score
 * 4-20), adjacent-field pairs in the 40s-50s, genuine fits in the
 * 70s, and only near-identical vocabulary above 85. It is a
 * presentation curve, documented here so it can be re-derived
 * after any retraining.
 */

import { extractTerms, sublinearTf, termIdf } from "./corpus.js";
import {
  LSA_DIMS,
  LSA_SIGMA,
  LSA_VOCAB,
  LSA_SCALES_B64,
  LSA_EMBEDDINGS_B64,
} from "./data/lsaModel.js";

/* Per-component tempering weights, sigma^-0.5 (see header). */
const COMPONENT_WEIGHTS = LSA_SIGMA.map((sigma) => 1 / Math.sqrt(sigma));

/*
 * Lazy decode: the model file is ~1.2MB of base64. Decoding to a
 * Float32Array (8,500 x 96) happens once, on first semantic match,
 * so server startup and non-JD analyses never pay for it.
 */
let decoded = null;

const decodeModel = () => {
  if (decoded) return decoded;

  const quantized = new Int8Array(
    Buffer.from(LSA_EMBEDDINGS_B64, "base64")
  );
  const scalesBuffer = Buffer.from(LSA_SCALES_B64, "base64");
  const scales = new Float32Array(
    scalesBuffer.buffer,
    scalesBuffer.byteOffset,
    scalesBuffer.byteLength / Float32Array.BYTES_PER_ELEMENT
  );

  const matrix = new Float32Array(LSA_VOCAB.length * LSA_DIMS);
  for (let row = 0; row < LSA_VOCAB.length; row++) {
    const base = row * LSA_DIMS;
    const scale = scales[row];
    for (let comp = 0; comp < LSA_DIMS; comp++) {
      matrix[base + comp] = quantized[base + comp] * scale;
    }
  }

  decoded = {
    matrix,
    termIndex: new Map(LSA_VOCAB.map((term, i) => [term, i])),
  };
  return decoded;
};

/**
 * Embed text into the 96-dimension LSA space: TF-IDF-weighted sum
 * of term vectors, L2-normalized. Returns a Float64Array, or null
 * when the text has no in-vocabulary terms (nothing meaningful to
 * compare — callers must treat null as "no score", not 0).
 */
export const embedText = (text) => {
  if (typeof text !== "string" || text.trim().length === 0) return null;

  const { matrix, termIndex } = decodeModel();
  const vector = new Float64Array(LSA_DIMS);
  let hits = 0;

  for (const [term, { count }] of extractTerms(text)) {
    const row = termIndex.get(term);
    if (row === undefined) continue;
    hits++;
    const weight = sublinearTf(count) * termIdf(term);
    const base = row * LSA_DIMS;
    for (let comp = 0; comp < LSA_DIMS; comp++) {
      vector[comp] +=
        weight * matrix[base + comp] * COMPONENT_WEIGHTS[comp];
    }
  }

  if (hits === 0) return null;

  let norm = 0;
  for (let comp = 0; comp < LSA_DIMS; comp++) norm += vector[comp] ** 2;
  norm = Math.sqrt(norm);
  if (norm === 0) return null;

  for (let comp = 0; comp < LSA_DIMS; comp++) vector[comp] /= norm;
  return vector;
};

/* Raw-cosine -> 0-100 presentation curve (see header calibration). */
const CALIBRATION_ANCHORS = [
  [-1, 0],
  [0, 4],
  [0.15, 20],
  [0.3, 36],
  [0.45, 52],
  [0.6, 64],
  [0.75, 75],
  [0.85, 82],
  [0.93, 88],
  [1, 100],
];

export const calibrateSemanticScore = (rawCosine) => {
  if (!Number.isFinite(rawCosine)) return null;
  const anchors = CALIBRATION_ANCHORS;
  if (rawCosine <= anchors[0][0]) return anchors[0][1];
  for (let i = 1; i < anchors.length; i++) {
    const [x1, y1] = anchors[i];
    if (rawCosine <= x1) {
      const [x0, y0] = anchors[i - 1];
      const t = (rawCosine - x0) / (x1 - x0);
      return Math.round(y0 + t * (y1 - y0));
    }
  }
  return 100;
};

/**
 * Semantic similarity between a resume and a job description.
 * Returns { rawCosine, score } — rawCosine in [-1, 1] (kept for
 * transparency/debugging), score the calibrated 0-100 integer the
 * UI shows — or null when either text has no in-vocabulary terms.
 */
export const semanticSimilarity = (resumeText, jdText) => {
  const resumeVector = embedText(resumeText);
  const jdVector = embedText(jdText);
  if (!resumeVector || !jdVector) return null;

  let rawCosine = 0;
  for (let comp = 0; comp < LSA_DIMS; comp++) {
    rawCosine += resumeVector[comp] * jdVector[comp];
  }
  rawCosine = Math.max(-1, Math.min(1, rawCosine));

  return {
    rawCosine: Math.round(rawCosine * 10000) / 10000,
    score: calibrateSemanticScore(rawCosine),
  };
};
