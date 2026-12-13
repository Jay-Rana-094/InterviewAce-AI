/*
 * ATS benchmark bands for peer-percentile context.
 *
 * Provenance: the INFORMATION-TECHNOLOGY subset (n = 120) of the
 * public Kaggle Resume Dataset (Snehaan Bhawal; Hugging Face mirror
 * jannatul-ferdaues/Hiremind-AI-Dataset), scored with this analyzer
 * during the 2026-12-12 calibration run and rechecked on
 * 2026-12-13. Nearest-rank deciles from that run:
 * min 8, p10 13, p20 16, p30 19, p40 21, median 22, p60 25,
 * p70 28, p80 30, p90 33, p95 37, max 56, mean 23.7.
 *
 * Important caveat: those are mostly experienced US professionals
 * (LiveCareer, 2021), while this scorer is tuned for tech/fresher
 * resumes with projects and modern stack keywords. The benchmark is
 * therefore a labelled reference population, not a claim about
 * InterviewAce users. The controller prefers a live InterviewAce
 * aggregate once at least 20 local-engine analyses exist.
 */

export const ATS_BENCHMARK = {
    sampleSize: 120,
    source:
        "Kaggle Resume Dataset, INFORMATION-TECHNOLOGY subset (public IT resumes)",
    population:
        "120 public IT resumes; mostly experienced US professionals, not InterviewAce users",
    generatedAt: "2026-12-13",
    mean: 23.7,
    median: 22,
    min: 8,
    max: 56,
    bands: [
        { percentile: 1, score: 8 },
        { percentile: 10, score: 13 },
        { percentile: 20, score: 16 },
        { percentile: 30, score: 19 },
        { percentile: 40, score: 21 },
        { percentile: 50, score: 22 },
        { percentile: 60, score: 25 },
        { percentile: 70, score: 28 },
        { percentile: 80, score: 30 },
        { percentile: 90, score: 33 },
        { percentile: 95, score: 37 },
        { percentile: 99, score: 56 },
    ],
};

const capPercentile = (value) =>
    Math.min(99, Math.max(0, Math.round(value)));

/*
 * Percentile against the bundled benchmark, linearly interpolated
 * between decile anchors. Capped at 99: even a score above the
 * benchmark maximum (56) is reported as 99th percentile rather
 * than "higher than 100%", because the reference population is
 * small and different from our users.
 */
export const benchmarkPercentile = (score) => {
    if (!Number.isFinite(score)) return null;

    const bands = ATS_BENCHMARK.bands;
    const first = bands[0];
    const last = bands[bands.length - 1];

    if (score <= 0) return 0;
    if (score < first.score) {
        return capPercentile(
            (score / first.score) * first.percentile
        );
    }
    if (score >= last.score) return 99;

    for (let i = 1; i < bands.length; i += 1) {
        const upper = bands[i];
        if (score > upper.score) continue;

        const lower = bands[i - 1];
        const span = upper.score - lower.score;
        const ratio = span === 0 ? 1 : (score - lower.score) / span;

        return capPercentile(
            lower.percentile +
                ratio * (upper.percentile - lower.percentile)
        );
    }

    return 99;
};

/*
 * Live percentile from stored InterviewAce analyses. The caller
 * supplies the aggregate counts; this stays pure for smoke tests.
 * Formula is count(atsScore <= current) / total, capped at 99 for
 * the same display honesty as the benchmark path.
 */
export const livePercentile = (score, total, countAtOrBelow) => {
    if (
        !Number.isFinite(score) ||
        !Number.isFinite(total) ||
        !Number.isFinite(countAtOrBelow) ||
        total <= 0
    ) {
        return null;
    }

    const boundedCount = Math.min(
        total,
        Math.max(0, countAtOrBelow)
    );

    return capPercentile((boundedCount / total) * 100);
};
