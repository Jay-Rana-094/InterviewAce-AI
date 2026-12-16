# SARA / Lenz tuning session — results (Wed 2026-12-16 evening)

**Real Lenz ran** — `sara-lenz 0.1.0` installed from `git+https://github.com/facebookresearch/sara.git`
(commit c535f07) into `.venv`, driven through its CLI (`create → suggest → submit → observe`,
logNEI acquisition, seed 42). No fallback needed. `analyzer.js` was **not** modified;
the harness cached component/sub-scores from the real engine and recombined them exactly
(recombination vs engine output: max diff 1 point, from integer rounding).

## Setup

- JD pairs: Kaggle resumes × Role Radar Indian JDs, matched by category→role-family mapping
  (documented in `prep_data.py`). Tune: 240 same-category + 240 cross-category pairs.
  Held-out: 120 + 120, different seed, never shown to Lenz.
- ATS: 300 tune / 150 held-out rows from `ats-validation.csv` (seed 42 shuffle).
  Note: that file's `text` is resume+JD concatenated with no separator, so component
  scores are computed on the concatenation — Projects averages **0** on it.
- Baseline seeded as trial 0 in both loops; 15 JD evaluations, 25 ATS evaluations.

## Current vs tuned

| Knob / metric | Current | Lenz-tuned | Held-out check |
|---|---|---|---|
| JD coverage share | 0.55 | **0.697** | — |
| JD separation (tune) | 7.15 | **8.19** | — |
| JD separation (held-out) | 4.94 | **5.94** | gain holds (+1.0) |
| ATS weights (S/K/F/E/P) | .25/.25/.20/.15/.15 | .318/.136/.273/.227/.045 (normalised) | — |
| ATS MAE (tune) | 27.27 | **25.79** | — |
| ATS MAE (held-out) | 24.74 | **23.47** | gain holds |
| Jay v5 ATS (anchor) | **80** | 82 | +2, inside tolerance |

## What the numbers actually mean

**JD blend:** separation rises monotonically with coverage share (pure coverage alone
separates by 10.3; cosine alone only 3.3; semantic, not in the blend, 9.2). Lenz walked
straight to the top of the allowed range. But the gain comes from random pairs dropping
faster than same pairs — same-pair mean falls 32.1 → 27.1, so every user's JD score gets
harsher. Cosine is a weak discriminator but it's the part that forgives paraphrasing and
unnamed skills. A move to ~0.65 keeps most of the separation gain (7.86 tune / 5.64
held-out) with less score deflation.

**ATS weights:** every tuned weight sits on a search bound — the signature of fitting an
offset, not a shape. Engine mean on this set is 28.9 vs target mean 49.4; Lenz mostly
raised the mean (→32.7) by upweighting Skills/Format and crushing Projects to 0.045
(because Projects = 0 on the concatenated calibration text). That would actively hurt
real users with strong projects sections. The MAE gain is real but it's calibration-set
artifact, not correctness.

## Recommendation

- **Ship blend only, partially:** coverage share 0.55 → **0.65** (not the full 0.70),
  after Jay's go. Measured, held-out-verified separation gain; modest score deflation.
- **Don't ship ATS weights.** Keep 0.25/0.25/0.20/0.15/0.15. Revisit only with a clean
  calibration set (resume text alone, human- or outcome-labelled).
- v5 anchor: 80 current, 82 under tuned ATS weights — no wild movement either way.

Files: `prep_data.py`, `harness.mjs`, `cache.json`, `objectives.py`, `run_lenz.py`,
`lenz_trials.json`, `lenz_jd_blend.json`, `lenz_ats_weights.json`, `results.json`.
