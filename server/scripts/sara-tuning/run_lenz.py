#!/usr/bin/env python3
"""Drive real Lenz (sara-lenz 0.1.0) via its CLI: create -> suggest ->
submit -> observe, evaluating objectives over cached engine sub-scores."""
import json, subprocess, pathlib, sys
from objectives import jd_separation, ats_mae, CURRENT_WEIGHTS, CURRENT_SHARE, COMPONENTS

HERE = pathlib.Path(__file__).parent
LENZ = str(HERE / ".venv/bin/lenz")

def run(*args):
    out = subprocess.run([LENZ, *args], capture_output=True, text=True)
    if out.returncode != 0:
        raise RuntimeError(f"lenz {args[0]} failed: {out.stdout} {out.stderr}")
    return json.loads(out.stdout)["result"]

def loop(name, space, objective, metric, evaluate, baseline_cfg, n_total, seed):
    state = str(HERE / f"lenz_{name}.json")
    pathlib.Path(state).unlink(missing_ok=True)
    run("create", "--state", state, "--space", json.dumps(space),
        "--objectives", json.dumps({metric: objective}), "--seed", str(seed))
    trials = []
    cfg = baseline_cfg
    for i in range(n_total):
        if i > 0:
            sug = run("suggest", "--state", state, "--q", "1")
            cfg = sug["candidates"][0]["config"] if "candidates" in sug else sug[0]["config"]
        run("submit", "--state", state, "--config", json.dumps(cfg))
        value = evaluate(cfg)
        run("observe", "--state", state, "--config", json.dumps(cfg),
            "--metrics", json.dumps({metric: value}))
        trials.append({"config": cfg, metric: value, "source": "baseline" if i == 0 else "lenz"})
        print(name, i, {k: round(v, 4) for k, v in cfg.items()}, metric, round(value, 3), flush=True)
    inc = run("incumbent", "--state", state)
    return trials, inc

# Loop 1: JD coverage share
trials1, inc1 = loop(
    "jd_blend",
    {"coverage_share": {"kind": "range", "lower": 0.40, "upper": 0.70}},
    "maximize", "jd_separation",
    lambda c: jd_separation(c["coverage_share"])[0],
    {"coverage_share": CURRENT_SHARE}, 15, seed=42)

# Loop 2: five ATS weights (normalised inside objective)
bounds = {"skills": (0.15, 0.35), "keywords": (0.15, 0.35), "format": (0.10, 0.30),
          "experience": (0.05, 0.25), "projects": (0.05, 0.25)}
trials2, inc2 = loop(
    "ats_weights",
    {k: {"kind": "range", "lower": lo, "upper": hi} for k, (lo, hi) in bounds.items()},
    "minimize", "ats_mae",
    lambda c: ats_mae([c[k] for k in COMPONENTS]),
    dict(zip(COMPONENTS, CURRENT_WEIGHTS)), 25, seed=42)

json.dump({"jd_trials": trials1, "jd_incumbent": inc1,
           "ats_trials": trials2, "ats_incumbent": inc2},
          open(HERE / "lenz_trials.json", "w"), indent=1)
print("JD incumbent:", json.dumps(inc1)[:400])
print("ATS incumbent:", json.dumps(inc2)[:400])
