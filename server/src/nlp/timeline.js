/*
 * timeline.js
 * -----------
 * Employment-timeline parsing for the InterviewAce own-NLP analyzer.
 *
 * Real ATS systems parse date ranges to compute total experience, spot
 * employment gaps and detect overlapping roles. This module does the
 * same with transparent rules — no date library, just pattern matching
 * over the resume lines the caller scopes for it (the experience
 * section when one is detected, otherwise all lines with education
 * lines filtered out; see analyzer.js). Scoping matters: "BTech
 * 2023 - 2027" is education, not four years of experience.
 *
 * Recognised range forms (case-insensitive):
 *   Jan 2025 - Jun 2025        Mon YYYY - Mon YYYY (full names too)
 *   01/2025 - 06/2025          MM/YYYY - MM/YYYY
 *   2022 - 2024                YYYY - YYYY (Jan of start to Dec of end)
 *   Mar 2022 - Present         open-ended (Present / Current / Now /
 *                              Ongoing), resolved to the current month
 * Separators: hyphen, en/em dash, or the word "to".
 *
 * Verified vs unverified ranges (calibration fix, 2026-12-12):
 * only ranges whose START is month-precision (Mon YYYY or MM/YYYY)
 * count as verified experience. Year-only ranges ("2023 - 2027") are
 * almost always education or course spans — a BTech degree is not
 * four years of employment — so they are reported in `entries`
 * flagged `verified: false` but contribute 0 to
 * totalExperienceMonths, gaps and overlaps. A month-precision start
 * with a year-only end ("Aug 2025 - 2026") still verifies: nobody
 * writes a degree that way.
 *
 * Fallback scoping: when the caller could not detect an experience
 * section (PDF extraction often mangles headings), it passes
 * { requireRoleKeyword: true } and a range is only kept if its line
 * or the line directly above contains a role keyword (intern,
 * developer, representative, lead...). That keeps degree/course
 * spans out of the entries entirely while keeping real roles whose
 * date sits on its own line under the job title.
 *
 * Conventions (documented because every ATS picks slightly different
 * ones):
 *   - Durations are inclusive: Jun 2025 - Aug 2025 is a 3-month
 *     internship, the way candidates describe it.
 *   - Year-only starts mean January, year-only ends mean December.
 *   - Future-dated ranges are offers, not experience: an entry that
 *     starts after the current month is dropped, and an end date in
 *     the future is clamped to the current month.
 *   - totalExperienceMonths is the UNION of all ranges, so overlapping
 *     roles (a job plus freelancing) are never double-counted.
 *   - Gaps are reported only when longer than 6 months — shorter gaps
 *     are normal job changes, not a signal worth surfacing.
 */

const MONTHS = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};

/*
 * One date endpoint. Alternation order matters: "Jan 2025" and
 * "01/2025" must be tried before bare "2025", or the year-only branch
 * would consume the year and orphan the month.
 */
const MONTH_NAME =
  "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|" +
  "jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|" +
  "dec(?:ember)?)";
const ENDPOINT =
  `(?:${MONTH_NAME}\\.?\\s+\\d{4}|\\d{1,2}/\\d{4}|\\d{4})`;
const OPEN_END = "(?:present|current|now|ongoing)";

const RANGE_REGEX = new RegExp(
  `(${ENDPOINT})\\s*(?:[-\\u2013\\u2014]|\\bto\\b)\\s*(${ENDPOINT}|${OPEN_END})`,
  "gi"
);

/* Month index arithmetic: a (year, month) pair as one integer. */
const monthIndex = (year, month) => year * 12 + month;
const formatMonth = (index) => {
  const year = Math.floor((index - 1) / 12);
  const month = index - year * 12;
  return `${year}-${String(month).padStart(2, "0")}`;
};

/*
 * Parse one endpoint string to a month index. `isEnd` decides the
 * year-only convention (December for ends, January for starts) and
 * resolves open ends to the current month. `precision` records how
 * the endpoint was written ("month" | "year" | "open") — verification
 * depends on it, see the header.
 */
const parseEndpoint = (raw, isEnd, nowIndex) => {
  const text = raw.trim().toLowerCase();

  if (/^(present|current|now|ongoing)$/.test(text)) {
    return { index: nowIndex, open: true, precision: "open" };
  }

  const monthYear = text.match(/^([a-z]+)\.?\s+(\d{4})$/);
  if (monthYear) {
    const month = MONTHS[monthYear[1].slice(0, 4)] ??
      MONTHS[monthYear[1].slice(0, 3)];
    if (month) {
      return {
        index: monthIndex(parseInt(monthYear[2], 10), month),
        precision: "month",
      };
    }
  }

  const numeric = text.match(/^(\d{1,2})\/(\d{4})$/);
  if (numeric) {
    const month = parseInt(numeric[1], 10);
    if (month >= 1 && month <= 12) {
      return {
        index: monthIndex(parseInt(numeric[2], 10), month),
        precision: "month",
      };
    }
    return null; // "13/2025" is not a date; reject the whole range
  }

  const yearOnly = text.match(/^(\d{4})$/);
  if (yearOnly) {
    return {
      index: monthIndex(parseInt(yearOnly[1], 10), isEnd ? 12 : 1),
      precision: "year",
    };
  }

  return null;
};

/*
 * Role keywords for fallback scoping (see header). Deliberately
 * job-title words only — "student", "university", "course" must NOT
 * be here or education spans walk back in.
 */
const ROLE_KEYWORD =
  /\b(intern|internship|developer|engineer|representative|lead|co-?lead|counsellor|counselor|assistant|analyst|trainee|associate|executive|coordinator)\b/i;

/**
 * Parse employment date ranges from scoped resume lines.
 *
 * @param {string[]} lines - lines to scan (caller handles scoping)
 * @param {Date} [now] - injectable clock, for deterministic tests
 * @param {{requireRoleKeyword?: boolean}} [options] - fallback scoping:
 *        keep a range only if its line or the line above names a role
 * @returns {{ totalExperienceMonths: number,
 *             entries: [{start, end, months, verified}],
 *             gaps: [{afterEnd, beforeStart, months}],
 *             overlaps: number }}
 *   start/end are "YYYY-MM"; end is "present" for open-ended roles.
 *   totalExperienceMonths, gaps and overlaps count VERIFIED
 *   (month-precision-start) ranges only; unverified year-only ranges
 *   appear in entries with verified: false and contribute 0.
 */
export const parseTimeline = (lines, now = new Date(), options = {}) => {
  const nowIndex = monthIndex(now.getFullYear(), now.getMonth() + 1);
  const ranges = [];

  lines.forEach((line, lineIndex) => {
    RANGE_REGEX.lastIndex = 0;
    let match;
    while ((match = RANGE_REGEX.exec(line)) !== null) {
      const start = parseEndpoint(match[1], false, nowIndex);
      const end = parseEndpoint(match[2], true, nowIndex);
      if (!start || !end) continue;

      /* Future start = an offer letter, not experience yet. */
      if (start.index > nowIndex) continue;
      /* Clamp future ends (contract end dates) to the current month. */
      const endIndex = Math.min(end.index, nowIndex);
      if (endIndex < start.index) continue;

      /*
       * Fallback scoping: without a detected experience section, a
       * range must sit on (or directly under) a line naming a role,
       * or it is education/course noise.
       */
      if (
        options.requireRoleKeyword &&
        !ROLE_KEYWORD.test(line) &&
        !(lineIndex > 0 && ROLE_KEYWORD.test(lines[lineIndex - 1]))
      ) {
        continue;
      }

      ranges.push({
        startIndex: start.index,
        endIndex,
        open: Boolean(end.open),
        verified: start.precision === "month",
      });
    }
  });

  ranges.sort((a, b) => a.startIndex - b.startIndex || a.endIndex - b.endIndex);

  /*
   * Everything derived — total, gaps, overlaps — uses verified ranges
   * only. Unverified year-only spans are display-only evidence.
   */
  const verifiedRanges = ranges.filter((r) => r.verified);

  /* Overlapping pairs, counted before merging. */
  let overlaps = 0;
  for (let i = 0; i < verifiedRanges.length; i += 1) {
    for (let j = i + 1; j < verifiedRanges.length; j += 1) {
      if (verifiedRanges[j].startIndex <= verifiedRanges[i].endIndex) {
        overlaps += 1;
      }
    }
  }

  /*
   * Merge into union intervals: total experience without double
   * counting, and the true gaps between employments.
   */
  const merged = [];
  for (const range of verifiedRanges) {
    const last = merged[merged.length - 1];
    if (last && range.startIndex <= last.endIndex + 1) {
      last.endIndex = Math.max(last.endIndex, range.endIndex);
    } else {
      merged.push({ ...range });
    }
  }

  const totalExperienceMonths = merged.reduce(
    (sum, r) => sum + (r.endIndex - r.startIndex + 1),
    0
  );

  const gaps = [];
  for (let i = 1; i < merged.length; i += 1) {
    const gapMonths = merged[i].startIndex - merged[i - 1].endIndex - 1;
    if (gapMonths > 6) {
      gaps.push({
        afterEnd: formatMonth(merged[i - 1].endIndex),
        beforeStart: formatMonth(merged[i].startIndex),
        months: gapMonths,
      });
    }
  }

  return {
    totalExperienceMonths,
    entries: ranges.map((r) => ({
      start: formatMonth(r.startIndex),
      end: r.open ? "present" : formatMonth(r.endIndex),
      months: r.endIndex - r.startIndex + 1,
      verified: r.verified,
    })),
    gaps,
    overlaps,
  };
};
