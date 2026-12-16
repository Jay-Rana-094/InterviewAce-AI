"""Objectives over cached sub-scores. Exact recombination of analyzer.js:
JD score  = clamp(share*coverage + (1-share)*cosine)   [line 1697, share=0.55]
ATS score = clamp(sum(weight_i * component_i))          [line 1859]
clampScore rounds to nearest int in [0,100] (verified in analyzer.js).
"""
import json, pathlib, statistics

CACHE = json.loads((pathlib.Path(__file__).parent / "cache.json").read_text())
COMPONENTS = ["skills", "keywords", "format", "experience", "projects"]
CURRENT_WEIGHTS = [0.25, 0.25, 0.20, 0.15, 0.15]
CURRENT_SHARE = 0.55

def clamp(x):
    return max(0, min(100, round(x)))

def jd_separation(share, split=""):
    same = CACHE[f"same{split}"]; rand = CACHE[f"random{split}"]
    s = statistics.mean(clamp(share * p["coverage"] + (1 - share) * p["cosine"]) for p in same)
    r = statistics.mean(clamp(share * p["coverage"] + (1 - share) * p["cosine"]) for p in rand)
    return s - r, s, r

def ats_mae(weights, split="ats_tune"):
    w = [x / sum(weights) for x in weights]
    errs = [abs(clamp(sum(wi * row[c] for wi, c in zip(w, COMPONENTS))) - row["target"])
            for row in CACHE[split]]
    return statistics.mean(errs)

def ats_mean(weights, split="ats_tune"):
    w = [x / sum(weights) for x in weights]
    return statistics.mean(clamp(sum(wi * row[c] for wi, c in zip(w, COMPONENTS)))
                           for row in CACHE[split])
