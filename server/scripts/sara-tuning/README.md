# SARA / Lenz tuning session (2026-12-16)

Bayesian-optimization tuning of the own-NLP engine's knobs (JD blend, ATS weights)
using Meta's Lenz (facebookresearch/sara, CC BY-NC 4.0 — used as a tool, no code copied).

- `RESULTS.md` — baseline vs tuned, held-out checks, recommendation. Read this first.
- `prep_data.py` — builds resume/JD pairs + ATS sample from the local datasets
  (paths point at the maintainer's workspace; adjust `ROOT` to your dataset folder).
- `harness.mjs` — caches component/sub-scores from the real `analyzer.js`.
- `objectives.py`, `run_lenz.py` — Lenz loop driver (suggest -> submit -> observe).
- Generated data (`pairs.json`, `ats_sample.json`, `cache.json`) is not committed;
  `prep_data.py` + `harness.mjs` rebuild it.

Outcome: JD coverage share 0.55 -> 0.65 recommended (not yet shipped);
ATS weights intentionally NOT changed (calibration-set artifact, see RESULTS.md).
