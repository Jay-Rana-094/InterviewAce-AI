#!/usr/bin/env python3
"""Deterministic sampling for the SARA/Lenz tuning session.

Category mapping (Kaggle resume category -> Role Radar JD role_family_hint):
  INFORMATION-TECHNOLOGY -> fullstack/backend/frontend/devops/mobile/data
  FINANCE, ACCOUNTANT, BANKING -> finance
  HR -> hr
  SALES, BUSINESS-DEVELOPMENT -> sales
  DIGITAL-MEDIA -> marketing
  ADVOCATE -> legal
Only categories with a clean JD counterpart are used. A "same" pair shares
the mapped family; a "random" pair deliberately crosses families.
"""
import csv, json, random, collections, pathlib

csv.field_size_limit(10**7)
ROOT = pathlib.Path.home() / "workspace"
OUT = ROOT / "sara-session"
rng = random.Random(42)

FAMILY = {
    "INFORMATION-TECHNOLOGY": {"fullstack", "backend", "frontend", "devops", "mobile", "data"},
    "FINANCE": {"finance"}, "ACCOUNTANT": {"finance"}, "BANKING": {"finance"},
    "HR": {"hr"}, "SALES": {"sales"}, "BUSINESS-DEVELOPMENT": {"sales"},
    "DIGITAL-MEDIA": {"marketing"}, "ADVOCATE": {"legal"},
}

resumes = collections.defaultdict(list)
with open(ROOT / "nlp-datasets/resumes-kaggle.csv", newline="", encoding="utf-8", errors="replace") as f:
    for row in csv.DictReader(f):
        if row["Category"] in FAMILY and len(row["Resume_str"]) > 500:
            resumes[row["Category"]].append(row["Resume_str"][:12000])

jobs = json.load(open(ROOT / "nlp-datasets/jobs-india.json"))
jds = collections.defaultdict(list)
for j in jobs:
    fam = str(j.get("role_family_hint"))
    desc = (j.get("description") or "").strip()
    if len(desc) > 300:
        jds[fam].append((j.get("title", ""), desc[:6000]))

def make_pairs(n_same, n_rand, rng):
    cats = list(FAMILY)
    same, rand = [], []
    while len(same) < n_same:
        cat = rng.choice(cats)
        fam = rng.choice(sorted(FAMILY[cat]))
        if not jds[fam]:
            continue
        title, desc = rng.choice(jds[fam])
        same.append({"resume": rng.choice(resumes[cat]), "jd": desc,
                     "category": cat, "jd_family": fam, "jd_title": title})
    while len(rand) < n_rand:
        cat = rng.choice(cats)
        fam = rng.choice([f for f in jds if f not in FAMILY[cat] and jds[f]])
        title, desc = rng.choice(jds[fam])
        rand.append({"resume": rng.choice(resumes[cat]), "jd": desc,
                     "category": cat, "jd_family": fam, "jd_title": title})
    return same, rand

same, rand = make_pairs(240, 240, rng)
# Held-out set, different seed stream, never used in tuning
rng2 = random.Random(2026)
same_h, rand_h = make_pairs(120, 120, rng2)

with open(ROOT / "nlp-datasets/ats-validation.csv", newline="", encoding="utf-8", errors="replace") as f:
    ats_rows = list(csv.DictReader(f))
rng.shuffle(ats_rows)
ats_tune = [{"text": r["text"][:15000], "score": float(r["ats_score"]), "label": r["original_label"]}
            for r in ats_rows[:300]]
ats_hold = [{"text": r["text"][:15000], "score": float(r["ats_score"]), "label": r["original_label"]}
            for r in ats_rows[300:450]]

json.dump({"same": same, "random": rand, "same_holdout": same_h, "random_holdout": rand_h},
          open(OUT / "pairs.json", "w"))
json.dump({"tune": ats_tune, "holdout": ats_hold}, open(OUT / "ats_sample.json", "w"))
print("pairs", len(same), len(rand), "holdout", len(same_h), len(rand_h),
      "ats", len(ats_tune), len(ats_hold))
print("same-pair categories", collections.Counter(p["category"] for p in same))
