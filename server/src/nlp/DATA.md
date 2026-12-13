# NLP engine data provenance

The engine's statistics are no longer hand-written. Two generated
files in `data/` carry parameters derived offline from public
datasets; **no raw resume or job text is stored in this repo** — only
aggregate statistics (document frequencies, class priors, term
likelihoods).

## Datasets

| Dataset | Source | License | Size used | What it feeds |
|---|---|---|---|---|
| Resume Dataset (Snehaan Bhawal) | Kaggle, via Hugging Face mirror `jannatul-ferdaues/Hiremind-AI-Dataset` | CC0 / apache-2.0 | 2,483 resumes, 24 categories | IDF corpus, Naive Bayes classifier, skill mining, calibration |
| Role Radar | Hugging Face `oksomu/role-radar-dataset` | apache-2.0 | 2,500 Indian job descriptions | IDF corpus, skill mining |
| Resume ATS Score v1 (EN) | Hugging Face `0xnbk/resume-ats-score-v1-en` | apache-2.0 | ~500 validation resumes | External calibration check only (nothing derived ships) |

Raw downloads live outside the repo in `~/workspace/nlp-datasets/`
and must never be copied in.

## What was derived

- **`data/idfTable.js`** — inverse document frequency for 13,146
  stemmed terms over resumes + job descriptions combined
  (N = 4,983 documents), `idf = ln((N+1)/(df+1)) + 1`, pruned to
  document frequency 3 … 60% of documents, capped at 20,000 terms by
  df. Also per-skill IDF for every dictionary skill from the same
  corpus. Replaces the 16 hand-written background documents as the
  primary IDF source (they remain as fallback for unseen terms —
  see `corpus.js`).
- **`data/naiveBayesModel.js`** — multinomial Naive Bayes over the
  24 resume categories: class priors + per-class term
  log-likelihoods (Laplace smoothing; alpha selected on holdout,
  alpha = 1 won), each class pruned to ~400 terms ranked by class
  document frequency x likelihood ratio against the pooled
  background, keeping both tails (300 positive-evidence + 100
  negative-evidence terms). Vocabulary union: 4,212 terms. Powers
  `classifier.js` / `predictedCategory`.
- **`data/benchmark.js`** — Phase D ATS percentile bands from the
  Kaggle INFORMATION-TECHNOLOGY subset (n = 120; nearest-rank
  deciles, median 22, p90 33, max 56). Used only until at least 20
  live InterviewAce local-engine analyses exist, and always
  labelled as a public-resume benchmark in the UI because that
  population differs from InterviewAce users.
- **`data/lsaModel.js`** — Phase E3 semantic JD matching: Latent
  Semantic Analysis term embeddings. Truncated SVD (k = 96,
  randomized SVD with oversampling 16 + 2 power iterations, seed
  42) of the TF-IDF term-document matrix over the full corpus
  (N = 4,983), vocabulary 8,500 stemmed terms (df 5 … 40% of
  documents, capped by TF-IDF energy), document columns
  L2-normalized. Rows of U·Σ stored int8-quantized with per-row
  scales, base64 (~1.2 MB); singular values also stored because
  runtime embedding tempers component c by σ_c^-0.5 (effective
  U·√Σ geometry — raw U·Σ lets the generic first component,
  σ₁ = 19.1 vs σ₉₆ = 2.0, swamp topical signal). Powers
  `semantic.js` / `jdMatch.semanticScore`, displayed beside the
  keyword JD score and never blended into it. Quantization cost
  measured at training time: cosine delta mean 0.0003, max 0.0013
  on calibration/corpus pairs. Calibration pairs (hand-written,
  outside the corpus) and the raw-cosine → 0–100 curve are
  documented in `semantic.js`; the training script reprints the
  pairs on every run so the curve can be re-derived.

## Method notes

- **Same pipeline for training and inference.** The training script
  imports the engine's own `extractTerms` (tokenizer, stopwords,
  Porter stemmer), so a term means exactly the same thing offline
  and at runtime.
- **Label-leakage control.** Training resumes begin with a job-title
  header that nearly copies the category label. A short first line
  with substantial text after it is stripped before classifier
  training (and at inference), so the model learns resume content,
  not titles. Guard: 1,313 of 2,484 resumes are flattened to a
  single line — stripping that "line" would empty the document, so
  single-line and long-first-line texts are kept whole. IDF uses
  full text; title vocabulary is legitimate corpus statistics.
- **Holdout evaluation.** Stratified 80/20 split (train 1,976 /
  test 507), deterministic seed; alpha selected on the holdout.
  The shipped model is retrained on 100% of the data afterwards.
- **Known biases.** Kaggle resumes are mostly experienced US
  professionals (LiveCareer, 2021), not Indian freshers. They are
  good for vocabulary, IDF and category classification; fresher
  score calibration remains anchored on fresher profiles. Indian
  job descriptions balance the corpus toward the target market.

## Results from the training run

- IDF vocabulary: 13,146 terms kept of 43,524 distinct
  (N = 4,983 documents; df 3 … 2,989). Skill IDF covers all 258
  dictionary skills; 16 never appear in the corpus and get the
  maximum IDF (Haskell, Erlang, Less, Three.js, Gatsby, Astro,
  HTMX, TypeORM, Twilio, SendGrid, Cloudinary, CouchDB, Render,
  VS Code, Anaconda, Competitive Programming).
- Naive Bayes holdout accuracy: **54.4% overall** across 24
  categories (alpha = 1; alpha = 0.1 scored 54.2%);
  INFORMATION-TECHNOLOGY 22/24 = 91.7%, ENGINEERING 16/24 = 66.7%.
  Top confusions are semantically adjacent: FINANCE -> ACCOUNTANT,
  CONSULTANT -> INFORMATION-TECHNOLOGY, ARTS -> TEACHER,
  BANKING -> BUSINESS-DEVELOPMENT.
- Calibration (report only, no formula changes; full detail in
  `~/workspace/nlp-datasets/calibration-report.md`): Kaggle
  stratified sample n=603 ATS mean 15.7 / median 14 / p10 10 /
  p90 23; INFORMATION-TECHNOLOGY subset n=120 mean 23.7 /
  median 22 / p10 13 / p90 33. External ATS correlation
  r = 0.116 (n=500; our mean 29.1 vs their 47.7). Low absolute
  scores are expected — the analyzer is a tech-resume scorer, so
  non-tech and pre-2015 IT resumes score low by construction.
- Derived file sizes: `data/idfTable.js` 208 KB,
  `data/naiveBayesModel.js` 284 KB (492 KB combined).

## Retraining

```bash
cd ~/workspace/nlp-datasets
node build-derived-data.mjs
node build-lsa-model.mjs
```

`build-derived-data.mjs` regenerates the IDF + Naive Bayes files
plus `skill-candidates.md` and `calibration-report.md` beside the
script. `build-lsa-model.mjs` regenerates `data/lsaModel.js` and
prints calibration pairs + quantization error — re-check the
score curve in `semantic.js` against them after retraining. Both
deterministic (fixed seed). Skill-mining candidates are
review-only — the script never edits `skillsDictionary.js`.
