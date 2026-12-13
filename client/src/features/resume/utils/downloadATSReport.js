import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/* ------------------------------------------------------- */
/*                     Helper Functions                     */
/* ------------------------------------------------------- */

const PRIMARY = [37, 99, 235];
const SUCCESS = [34, 197, 94];
const WARNING = [245, 158, 11];
const DANGER = [239, 68, 68];

const PAGE_MARGIN = 18;
const CONTENT_WIDTH = 174;

const getGrade = (score) => {
  if (score >= 90) return "A+";
  if (score >= 85) return "A";
  if (score >= 80) return "B+";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  return "D";
};

const getHiringChance = (score) => {
  if (score >= 90) return "Excellent";
  if (score >= 80) return "Very High";
  if (score >= 70) return "High";
  if (score >= 60) return "Average";
  return "Low";
};

const getResumeLevel = (score) => {
  if (score >= 90) return "Professional";
  if (score >= 75) return "Advanced";
  if (score >= 60) return "Intermediate";
  return "Beginner";
};

const scoreColor = (score) => {
  if (score >= 85) return SUCCESS;
  if (score >= 70) return PRIMARY;
  if (score >= 50) return WARNING;
  return DANGER;
};

/* ------------------------------------------------------- */
/*        Own-NLP report helpers (Phase B/C/D fields)       */
/* ------------------------------------------------------- */

/*
 * The additive own-NLP fields (engine, predictedCategory,
 * percentile, projectsScore, scoreBreakdown, bulletAnalysis,
 * roleFit, topSkills, timeline, spellingIssues, jdMatch) exist
 * only on local-engine analyses. Every section below renders
 * only when its field is present and non-empty, so AI-fallback
 * and pre-NLP stored analyses produce exactly the old report.
 */

/* "INFORMATION-TECHNOLOGY" -> "Information Technology"
   (same wording as the dashboard chip). */
const titleCaseCategory = (label) =>
  String(label)
    .toLowerCase()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

/*
 * jsPDF standard fonts use WinAnsi encoding: smart quotes,
 * arrows and similar glyphs from resume text would render as
 * garbage, so fold them to ASCII equivalents in new sections.
 */
const sanitizeText = (value) =>
  String(value ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/→/g, "->")
    .replace(/ /g, " ");

const truncateText = (value, maxLength) => {
  const text = sanitizeText(value).trim();
  return text.length > maxLength
    ? `${text.slice(0, maxLength - 3).trimEnd()}...`
    : text;
};

const DEPTH_LABELS = { 1: "Listed", 2: "Used", 3: "Proven" };

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/* Timeline entries carry "YYYY-MM" (or "present") endpoints. */
const formatTimelineMonth = (value) => {
  if (value === "present") return "Present";
  const [year, month] = String(value).split("-");
  const name = MONTH_NAMES[parseInt(month, 10) - 1];
  return name ? `${name} ${year}` : String(value);
};

const formatDuration = (months) => {
  if (!Number.isFinite(months) || months <= 0) return "0 months";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  if (years === 0) return `${months} month${months === 1 ? "" : "s"}`;
  return rest === 0 ? `${years} yr` : `${years} yr ${rest} mo`;
};

const drawProgressBar = (
  doc,
  y,
  label,
  score
) => {
  const barX = PAGE_MARGIN;
  const barWidth = 120;
  const barHeight = 6;

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");

  doc.setTextColor(30);

  doc.text(label, barX, y);

  doc.text(`${score}%`, 170, y);

  y += 4;

  doc.setFillColor(225, 230, 240);

  doc.roundedRect(
    barX,
    y,
    barWidth,
    barHeight,
    3,
    3,
    "F"
  );

  const color = scoreColor(score);

  doc.setFillColor(
    color[0],
    color[1],
    color[2]
  );

  doc.roundedRect(
    barX,
    y,
    (barWidth * score) / 100,
    barHeight,
    3,
    3,
    "F"
  );

  return y + 14;
};

const drawSectionTitle = (
  doc,
  title,
  y
) => {
  doc.setFillColor(...PRIMARY);

  doc.roundedRect(
    PAGE_MARGIN,
    y,
    CONTENT_WIDTH,
    9,
    3,
    3,
    "F"
  );

  doc.setTextColor(255);

  doc.setFontSize(13);

  doc.setFont("helvetica", "bold");

  doc.text(title, PAGE_MARGIN + 4, y + 6);

  return y + 16;
};

/* ------------------------------------------------------- */
/*                 Main PDF Generator                      */
/* ------------------------------------------------------- */

const downloadATSReport = (
  analysis,
  userName = "Candidate"
) => {
  const doc = new jsPDF();

  const pageWidth =
    doc.internal.pageSize.getWidth();

  /* ---------------- Header ---------------- */

  doc.setFillColor(...PRIMARY);

  doc.rect(
    0,
    0,
    pageWidth,
    42,
    "F"
  );

  doc.setTextColor(255);

  doc.setFont("helvetica", "bold");

  doc.setFontSize(23);

  doc.text(
    "InterviewAce AI",
    PAGE_MARGIN,
    18
  );

  doc.setFontSize(14);

  doc.setFont(
    "helvetica",
    "normal"
  );

  doc.text(
    "Professional ATS Resume Report",
    PAGE_MARGIN,
    29
  );

  /* ---------------- Candidate Info ---------------- */

  /*
   * Own-NLP meta lines (engine, predicted category, percentile).
   * Present only on local-engine analyses; when absent the layout
   * below is byte-for-byte the original report (offset 0).
   */
  const metaLines = [];

  if (analysis.engine === "interviewace-nlp") {
    metaLines.push("Analyzed by InterviewAce NLP");
  } else if (analysis.engine === "ai-fallback") {
    metaLines.push("AI analysis");
  }

  if (analysis.predictedCategory?.label) {
    metaLines.push(
      `Predicted category: ${titleCaseCategory(
        analysis.predictedCategory.label
      )}`
    );
  }

  const percentile = analysis.percentile;

  if (
    percentile &&
    Number.isFinite(percentile.value) &&
    Number.isFinite(percentile.sampleSize)
  ) {
    const basisLabel =
      percentile.basis === "live"
        ? `based on ${percentile.sampleSize} resumes analyzed here`
        : `benchmark: ${percentile.sampleSize} public IT resumes`;

    metaLines.push(
      `Higher than ${percentile.value}% of analyzed resumes (${basisLabel})`
    );
  }

  doc.setFontSize(11);

  const metaWrapped = metaLines.flatMap((line) =>
    doc.splitTextToSize(line, 108)
  );

  const metaOffset =
    metaWrapped.length > 0 ? metaWrapped.length * 6 + 2 : 0;

  doc.setTextColor(30);

  doc.text(
    `Candidate : ${userName}`,
    PAGE_MARGIN,
    55
  );

  doc.text(
    `Generated : ${new Date().toLocaleDateString()}`,
    PAGE_MARGIN,
    63
  );

  if (metaWrapped.length > 0) {
    doc.setFontSize(10);

    doc.setTextColor(80);

    doc.text(metaWrapped, PAGE_MARGIN, 71);
  }

  /* ---------------- Score Card ---------------- */

  doc.setFillColor(240, 246, 255);

  doc.roundedRect(
    132,
    48 + metaOffset,
    58,
    40,
    6,
    6,
    "F"
  );

  const color =
    scoreColor(
      analysis.atsScore
    );

  doc.setTextColor(
    color[0],
    color[1],
    color[2]
  );

  doc.setFontSize(28);

  doc.setFont(
    "helvetica",
    "bold"
  );

  doc.text(
    `${analysis.atsScore}%`,
    145,
    66 + metaOffset
  );

  doc.setFontSize(11);

  doc.text(
    "ATS SCORE",
    146,
    77 + metaOffset
  );

  /* ---------------- Stats ---------------- */

  doc.setTextColor(40);

  doc.setFontSize(12);

  doc.text(
    `Grade : ${getGrade(
      analysis.atsScore
    )}`,
    PAGE_MARGIN,
    82 + metaOffset
  );

  doc.text(
    `Hiring Chance : ${getHiringChance(
      analysis.atsScore
    )}`,
    PAGE_MARGIN,
    90 + metaOffset
  );

  doc.text(
    `Resume Level : ${getResumeLevel(
      analysis.atsScore
    )}`,
    PAGE_MARGIN,
    98 + metaOffset
  );

  /* ---------------- Progress Bars ---------------- */

  let y = 110 + metaOffset;

  y = drawSectionTitle(
    doc,
    "Resume Score Breakdown",
    y
  );

  y = drawProgressBar(
    doc,
    y,
    "ATS Score",
    analysis.atsScore
  );

  y = drawProgressBar(
    doc,
    y,
    "Technical Skills",
    analysis.skillsScore
  );

  y = drawProgressBar(
    doc,
    y,
    "Keyword Match",
    analysis.keywordScore
  );

  y = drawProgressBar(
    doc,
    y,
    "Formatting",
    analysis.formatScore
  );

  y = drawProgressBar(
    doc,
    y,
    "Experience",
    analysis.experienceScore
  );

  /* Projects is an own-NLP component; absent on AI fallback. */
  if (Number.isFinite(analysis.projectsScore)) {
    y = drawProgressBar(
      doc,
      y,
      "Projects",
      analysis.projectsScore
    );
  }

  // PART 2 starts from here...

    /* ------------------------------------------------------- */
  /*                 Helper for Page Break                   */
  /* ------------------------------------------------------- */

  const checkPage = (requiredHeight = 30) => {
    if (y + requiredHeight > 270) {
      addFooter();

      doc.addPage();

      y = 22;
    }
  };

  /* ------------------------------------------------------- */
  /*                      Footer Helper                      */
  /* ------------------------------------------------------- */

  const addFooter = () => {
    const pageHeight =
      doc.internal.pageSize.getHeight();

    doc.setDrawColor(220);

    doc.line(
      PAGE_MARGIN,
      pageHeight - 15,
      190,
      pageHeight - 15
    );

    doc.setFontSize(9);

    doc.setTextColor(120);

    doc.text(
      "Generated by InterviewAce AI",
      PAGE_MARGIN,
      pageHeight - 8
    );

    doc.text(
      `Page ${doc.getCurrentPageInfo().pageNumber}`,
      170,
      pageHeight - 8
    );
  };

  /* ------------------------------------------------------- */
  /*                 Keyword Chips Helper                    */
  /* ------------------------------------------------------- */

  const drawChip = (
    text,
    x,
    currentY,
    bgColor,
    textColor
  ) => {
    const width =
      doc.getTextWidth(text) + 12;

    doc.setFillColor(...bgColor);

    doc.roundedRect(
      x,
      currentY,
      width,
      8,
      4,
      4,
      "F"
    );

    doc.setTextColor(...textColor);

    doc.setFontSize(9);

    doc.setFont(
      "helvetica",
      "bold"
    );

    doc.text(
      text,
      x + 6,
      currentY + 5.5
    );

    return width;
  };

  /* ------------------------------------------------------- */
  /*           Own-NLP section helpers (Phase B/C/D)          */
  /* ------------------------------------------------------- */

  /* Wrapped paragraph at the current y; advances y past it. */
  const drawWrapped = (
    text,
    {
      size = 10.5,
      style = "normal",
      color = [40, 40, 40],
      indent = 0,
      lineHeight = 5.5,
      gapAfter = 3,
    } = {}
  ) => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    doc.setTextColor(...color);

    const lines = doc.splitTextToSize(
      sanitizeText(text),
      CONTENT_WIDTH - indent
    );

    checkPage(lines.length * lineHeight + gapAfter);

    doc.text(lines, PAGE_MARGIN + indent, y);

    y += lines.length * lineHeight + gapAfter;
  };

  const drawSubhead = (text) => {
    checkPage(12);

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(30);

    doc.text(sanitizeText(text), PAGE_MARGIN, y);

    y += 7;
  };

  /* Flowing chip row with page-break handling. */
  const drawChipRow = (items, bgColor, textColor) => {
    let rowX = PAGE_MARGIN;

    checkPage(14);

    items.forEach((item) => {
      const label = sanitizeText(item);

      /* Measure at the chip font so widths are honest. */
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");

      const chipWidth = doc.getTextWidth(label) + 12;

      if (rowX + chipWidth > 192) {
        rowX = PAGE_MARGIN;
        y += 11;
        checkPage(14);
      }

      drawChip(label, rowX, y, bgColor, textColor);

      rowX += chipWidth + 5;
    });

    y += 16;
  };

  /* Score bar without a label (label drawn by the caller). */
  const drawBarOnly = (score) => {
    const barWidth = 120;
    const clamped = Math.min(100, Math.max(0, score));

    doc.setFillColor(225, 230, 240);
    doc.roundedRect(PAGE_MARGIN, y, barWidth, 6, 3, 3, "F");

    const color = scoreColor(clamped);
    doc.setFillColor(color[0], color[1], color[2]);
    doc.roundedRect(
      PAGE_MARGIN,
      y,
      (barWidth * clamped) / 100,
      6,
      3,
      3,
      "F"
    );

    y += 12;
  };

  /* ------------------------------------------------------- */
  /*                 Matched Keywords                        */
  /* ------------------------------------------------------- */

  checkPage(45);

  y = drawSectionTitle(
    doc,
    "Matched Keywords",
    y
  );

  let chipX = PAGE_MARGIN;

  analysis.matchedKeywords.forEach((item) => {
    const chipWidth =
      doc.getTextWidth(item) + 12;

    if (
      chipX + chipWidth >
      185
    ) {
      chipX = PAGE_MARGIN;

      y += 11;
    }

    drawChip(
      item,
      chipX,
      y,
      [220, 252, 231],
      [22, 163, 74]
    );

    chipX += chipWidth + 5;
  });

  y += 18;

  /* ------------------------------------------------------- */
  /*                 Missing Keywords                        */
  /* ------------------------------------------------------- */

  checkPage(45);

  y = drawSectionTitle(
    doc,
    "Missing Keywords",
    y
  );

  chipX = PAGE_MARGIN;

  analysis.missingKeywords.forEach((item) => {
    const chipWidth =
      doc.getTextWidth(item) + 12;

    if (
      chipX + chipWidth >
      185
    ) {
      chipX = PAGE_MARGIN;

      y += 11;
    }

    drawChip(
      item,
      chipX,
      y,
      [254, 226, 226],
      [220, 38, 38]
    );

    chipX += chipWidth + 5;
  });

  y += 18;

  /* ------------------------------------------------------- */
  /*              Job Description Match (Phase A/D)           */
  /* ------------------------------------------------------- */

  /*
   * In-session analyses carry jdMatch { score, semanticScore,
   * matchedKeywords, missingKeywords }; a stored resume carries
   * jdMatchScore / jdSemanticScore / jdMatchedKeywords /
   * jdMissingKeywords. Accept either shape.
   */
  const jdScore =
    analysis.jdMatch?.score ?? analysis.jdMatchScore;
  const jdSemanticScore =
    analysis.jdMatch?.semanticScore ?? analysis.jdSemanticScore;
  const jdMatched =
    analysis.jdMatch?.matchedKeywords ??
    analysis.jdMatchedKeywords ??
    [];
  const jdMissing =
    analysis.jdMatch?.missingKeywords ??
    analysis.jdMissingKeywords ??
    [];

  if (Number.isFinite(jdScore)) {
    checkPage(60);

    y = drawSectionTitle(
      doc,
      "Job Description Match",
      y
    );

    checkPage(18);
    y = drawProgressBar(doc, y, "JD Match", jdScore);

    /* Phase E3: LSA semantic score beside the headline match. */
    if (Number.isFinite(jdSemanticScore)) {
      checkPage(30);
      y = drawProgressBar(
        doc,
        y,
        "Semantic Match",
        jdSemanticScore
      );
      drawWrapped(
        "Meaning-based match - understands related terms, trained on 4,983 resumes and job descriptions. Shown beside the keyword match, not blended into it.",
        { color: [100, 100, 100], gapAfter: 6 }
      );
    }

    if (Array.isArray(jdMatched) && jdMatched.length > 0) {
      drawSubhead("Matched JD Keywords");
      drawChipRow(
        jdMatched,
        [220, 252, 231],
        [22, 163, 74]
      );
    }

    if (Array.isArray(jdMissing) && jdMissing.length > 0) {
      drawSubhead("Missing JD Keywords");
      drawChipRow(
        jdMissing,
        [254, 226, 226],
        [220, 38, 38]
      );
    }

    y += 2;
  }

  /* ------------------------------------------------------- */
  /*                 Why This Score (Phase B)                 */
  /* ------------------------------------------------------- */

  if (
    Array.isArray(analysis.scoreBreakdown) &&
    analysis.scoreBreakdown.length > 0
  ) {
    checkPage(60);

    y = drawSectionTitle(doc, "Why This Score", y);

    drawWrapped(
      `Every point explained - contributions sum to your ATS score of ${analysis.atsScore}. Each factor cites what the engine actually found in your resume.`,
      { color: [100, 100, 100], gapAfter: 6 }
    );

    analysis.scoreBreakdown.forEach((entry) => {
      if (!entry || !Number.isFinite(entry.score)) return;

      const contribution = Number.isFinite(entry.contribution)
        ? entry.contribution
        : entry.score * (entry.weight || 0);
      const weightPct = Number.isFinite(entry.weight)
        ? Math.round(entry.weight * 100)
        : null;

      checkPage(30);

      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30);

      doc.text(
        sanitizeText(
          weightPct !== null
            ? `${entry.component} (${weightPct}% of ATS)`
            : entry.component
        ),
        PAGE_MARGIN,
        y
      );

      doc.setTextColor(...PRIMARY);
      doc.text(
        `${entry.score}  (+${contribution.toFixed(1)} pts)`,
        192,
        y,
        { align: "right" }
      );

      y += 4;
      drawBarOnly(entry.score);

      (Array.isArray(entry.factors) ? entry.factors : []).forEach(
        (factor) => {
          if (!factor?.label) return;

          const marker =
            factor.kind === "positive"
              ? "+"
              : factor.kind === "negative"
                ? "!"
                : "-";
          const markerColor =
            factor.kind === "positive"
              ? [22, 163, 74]
              : factor.kind === "negative"
                ? [217, 119, 6]
                : [120, 120, 120];

          doc.setFontSize(10.5);
          doc.setFont("helvetica", "bold");
          const labelLines = doc.splitTextToSize(
            sanitizeText(factor.label),
            CONTENT_WIDTH - 8
          );

          checkPage(labelLines.length * 5.5 + 12);

          doc.setTextColor(...markerColor);
          doc.text(marker, PAGE_MARGIN + 2, y);

          doc.setTextColor(40);
          doc.text(labelLines, PAGE_MARGIN + 8, y);
          y += labelLines.length * 5.5;

          if (factor.detail) {
            drawWrapped(factor.detail, {
              size: 10,
              color: [100, 100, 100],
              indent: 8,
              gapAfter: 4,
            });
          } else {
            y += 2;
          }
        }
      );

      y += 4;
    });
  }

  /* ------------------------------------------------------- */
  /*                   Role Fit (Phase C)                     */
  /* ------------------------------------------------------- */

  if (
    Array.isArray(analysis.roleFit) &&
    analysis.roleFit.length > 0
  ) {
    checkPage(60);

    y = drawSectionTitle(doc, "Role Fit", y);

    const bestRole =
      analysis.roleFit.find(
        (entry) => entry?.role === analysis.bestFitRole
      ) || analysis.roleFit[0];

    if (bestRole?.role) {
      drawWrapped(
        `Best fit: ${bestRole.role} - scored against weighted skill profiles for six roles, with evidence depth counted.`,
        { color: [100, 100, 100], gapAfter: 6 }
      );
    }

    analysis.roleFit.forEach((entry) => {
      if (!entry?.role || !Number.isFinite(entry.score)) return;

      checkPage(18);

      y = drawProgressBar(
        doc,
        y,
        entry.role === bestRole?.role
          ? `${entry.role} (Best fit)`
          : entry.role,
        entry.score
      );
    });

    if (bestRole) {
      if (
        Array.isArray(bestRole.matched) &&
        bestRole.matched.length > 0
      ) {
        drawSubhead(`Matched for ${bestRole.role}`);
        drawChipRow(
          bestRole.matched,
          [220, 252, 231],
          [22, 163, 74]
        );
      }

      if (
        Array.isArray(bestRole.missing) &&
        bestRole.missing.length > 0
      ) {
        drawSubhead(`Biggest gaps for ${bestRole.role}`);
        drawChipRow(
          bestRole.missing,
          [254, 226, 226],
          [220, 38, 38]
        );
      }
    }

    y += 2;
  }

  /* ------------------------------------------------------- */
  /*                 Bullet Feedback (Phase B)                */
  /* ------------------------------------------------------- */

  const bulletAnalysis = analysis.bulletAnalysis;

  if (
    bulletAnalysis &&
    Number.isFinite(bulletAnalysis.totalBullets)
  ) {
    checkPage(60);

    y = drawSectionTitle(doc, "Bullet Feedback", y);

    const bulletIntro =
      bulletAnalysis.totalBullets > 0
        ? `${bulletAnalysis.totalBullets} bullet${
            bulletAnalysis.totalBullets === 1 ? "" : "s"
          } scored on verb + tech + number.${
            Number.isFinite(bulletAnalysis.averageScore)
              ? ` Average bullet score: ${bulletAnalysis.averageScore}.`
              : ""
          }`
        : "No bullets to score yet.";

    drawWrapped(bulletIntro, {
      color: [100, 100, 100],
      gapAfter: 6,
    });

    const weakest = Array.isArray(bulletAnalysis.weakest)
      ? bulletAnalysis.weakest.slice(0, 5)
      : [];

    if (weakest.length === 0 && bulletAnalysis.note) {
      drawWrapped(bulletAnalysis.note, { gapAfter: 6 });
    }

    if (weakest.length > 0) {
      drawSubhead("Weakest bullets - fix these first");

      weakest.forEach((bullet) => {
        if (!bullet?.text) return;

        checkPage(40);

        if (Number.isFinite(bullet.score)) {
          doc.setFontSize(11);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(...scoreColor(bullet.score));
          doc.text(`Score ${bullet.score}`, PAGE_MARGIN, y);
          y += 6;
        }

        drawWrapped(`"${truncateText(bullet.text, 220)}"`, {
          style: "italic",
          gapAfter: 4,
        });

        (Array.isArray(bullet.issues) ? bullet.issues : []).forEach(
          (issue) => {
            drawWrapped(`- ${issue}`, {
              size: 10,
              color: [100, 100, 100],
              indent: 6,
              gapAfter: 2,
            });
          }
        );

        if (bullet.fix) {
          drawWrapped(`Fix: ${bullet.fix}`, {
            size: 10,
            style: "bold",
            color: PRIMARY,
            indent: 6,
            gapAfter: 8,
          });
        } else {
          y += 4;
        }
      });
    }
  }

  /* ------------------------------------------------------- */
  /*                   Top Skills (Phase A/B)                 */
  /* ------------------------------------------------------- */

  if (
    Array.isArray(analysis.topSkills) &&
    analysis.topSkills.length > 0
  ) {
    checkPage(50);

    y = drawSectionTitle(doc, "Top Skills", y);

    drawWrapped(
      "Ranked by evidence depth - proven in bullets beats named in a list.",
      { color: [100, 100, 100], gapAfter: 6 }
    );

    drawChipRow(
      analysis.topSkills
        .filter((entry) => entry?.skill)
        .map(
          (entry) =>
            `${entry.skill} (${
              DEPTH_LABELS[entry.depth] || "Listed"
            }${
              Number.isFinite(entry.mentions)
                ? ` x${entry.mentions}`
                : ""
            })`
        ),
      [237, 233, 254],
      [109, 40, 217]
    );

    y += 2;
  }

  /* ------------------------------------------------------- */
  /*                 Career Timeline (Phase A/B)              */
  /* ------------------------------------------------------- */

  const timeline = analysis.timeline;

  if (
    timeline &&
    Array.isArray(timeline.entries) &&
    timeline.entries.length > 0
  ) {
    checkPage(55);

    y = drawSectionTitle(doc, "Career Timeline", y);

    drawWrapped(
      `Verified experience: ${formatDuration(
        timeline.totalExperienceMonths
      )} (${timeline.totalExperienceMonths || 0} months). Only month-precision ranges count as verified.`,
      { color: [100, 100, 100], gapAfter: 6 }
    );

    timeline.entries.forEach((entry) => {
      if (!entry) return;

      checkPage(12);

      doc.setFontSize(10.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(40);

      doc.text(
        `${formatTimelineMonth(entry.start)} - ${formatTimelineMonth(
          entry.end
        )}`,
        PAGE_MARGIN + 3,
        y
      );

      doc.setFont("helvetica", "normal");
      doc.setTextColor(100);

      doc.text(
        `${formatDuration(entry.months)} - ${
          entry.verified ? "Verified" : "Year only"
        }`,
        192,
        y,
        { align: "right" }
      );

      y += 8;
    });

    if (Array.isArray(timeline.gaps) && timeline.gaps.length > 0) {
      y += 2;

      drawWrapped(
        `${timeline.gaps
          .map(
            (gap) =>
              `${formatDuration(gap.months)} gap between ${formatTimelineMonth(
                gap.afterEnd
              )} and ${formatTimelineMonth(gap.beforeStart)}`
          )
          .join("; ")} - be ready to explain it in interviews.`,
        { size: 10, color: [217, 119, 6], gapAfter: 4 }
      );
    }

    y += 4;
  }

  /* ------------------------------------------------------- */
  /*                   Spelling (Phase A/B)                   */
  /* ------------------------------------------------------- */

  if (Array.isArray(analysis.spellingIssues)) {
    checkPage(45);

    y = drawSectionTitle(doc, "Spelling Check", y);

    if (analysis.spellingIssues.length === 0) {
      drawWrapped("No spelling issues found.", { gapAfter: 6 });
    } else {
      drawWrapped(
        "Typos cost credibility with recruiters and ATS parsers.",
        { color: [100, 100, 100], gapAfter: 6 }
      );

      analysis.spellingIssues.forEach((issue) => {
        if (!issue?.word) return;

        drawWrapped(
          `${issue.word} -> ${issue.suggestion || "?"}${
            issue.count > 1 ? ` (x${issue.count})` : ""
          } - ${
            issue.confidence === "high"
              ? "Likely typo"
              : "Worth checking"
          }`,
          { indent: 3, gapAfter: 3 }
        );
      });

      y += 3;
    }
  }

  /* ------------------------------------------------------- */
  /*                    Strengths                            */
  /* ------------------------------------------------------- */

  checkPage(60);

  y = drawSectionTitle(
    doc,
    "Strengths",
    y
  );

  doc.setFontSize(11);

  doc.setTextColor(40);

  doc.setFont(
    "helvetica",
    "normal"
  );

  analysis.strengths.forEach((item) => {
    checkPage(12);

    doc.text(
      "• " + item,
      PAGE_MARGIN + 3,
      y
    );

    y += 9;
  });

  y += 6;

  /* ------------------------------------------------------- */
  /*               Areas for Improvement                     */
  /* ------------------------------------------------------- */

  checkPage(60);

  y = drawSectionTitle(
    doc,
    "Areas for Improvement",
    y
  );

  analysis.improvements.forEach((item) => {
    checkPage(12);

    doc.text(
      "• " + item,
      PAGE_MARGIN + 3,
      y
    );

    y += 9;
  });

  y += 10;

  // PART 3 starts from here...

    /* ------------------------------------------------------- */
  /*                     AI Summary                          */
  /* ------------------------------------------------------- */

  checkPage(90);

  y = drawSectionTitle(
    doc,
    "AI Summary",
    y
  );

  doc.setFillColor(248, 250, 252);

  const summaryLines = doc.splitTextToSize(
    analysis.summary,
    160
  );

  const summaryHeight =
    summaryLines.length * 6 + 14;

  doc.roundedRect(
    PAGE_MARGIN,
    y,
    170,
    summaryHeight,
    4,
    4,
    "F"
  );

  doc.setDrawColor(220);

  doc.roundedRect(
    PAGE_MARGIN,
    y,
    170,
    summaryHeight,
    4,
    4
  );

  doc.setFontSize(10);

  doc.setTextColor(40);

  doc.setFont(
    "helvetica",
    "normal"
  );

  doc.text(
    summaryLines,
    PAGE_MARGIN + 5,
    y + 8
  );

  y += summaryHeight + 15;

  /* ------------------------------------------------------- */
  /*                Resume Score Breakdown                   */
  /* ------------------------------------------------------- */

  checkPage(90);

  y = drawSectionTitle(
    doc,
    "Resume Score Breakdown",
    y
  );

  autoTable(doc, {
    startY: y,

    head: [["Category", "Score"]],

    body: [
      [
        "ATS Score",
        `${analysis.atsScore}%`,
      ],
      [
        "Technical Skills",
        `${analysis.skillsScore}%`,
      ],
      [
        "Keyword Match",
        `${analysis.keywordScore}%`,
      ],
      [
        "Formatting",
        `${analysis.formatScore}%`,
      ],
      [
        "Experience",
        `${analysis.experienceScore}%`,
      ],
      ...(Number.isFinite(analysis.projectsScore)
        ? [
            [
              "Projects",
              `${analysis.projectsScore}%`,
            ],
          ]
        : []),
    ],

    theme: "grid",

    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      halign: "center",
      fontStyle: "bold",
    },

    bodyStyles: {
      halign: "center",
    },

    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },

    margin: {
      left: PAGE_MARGIN,
      right: PAGE_MARGIN,
    },
  });

  y = doc.lastAutoTable.finalY + 15;

  /* ------------------------------------------------------- */
  /*                 Final Recommendation                    */
  /* ------------------------------------------------------- */

  checkPage(45);

  doc.setFillColor(239, 246, 255);

  doc.roundedRect(
    PAGE_MARGIN,
    y,
    170,
    28,
    5,
    5,
    "F"
  );

  doc.setFontSize(13);

  doc.setFont(
    "helvetica",
    "bold"
  );

  doc.setTextColor(37, 99, 235);

  doc.text(
    "Recommended Next Step",
    PAGE_MARGIN + 5,
    y + 8
  );

  doc.setFontSize(10);

  doc.setFont(
    "helvetica",
    "normal"
  );

  doc.setTextColor(60);

  doc.text(
    "Improve the highlighted areas, upload the updated resume, and aim for an ATS score above 90% for maximum recruiter visibility.",
    PAGE_MARGIN + 5,
    y + 17,
    {
      maxWidth: 158,
    }
  );

  /* ------------------------------------------------------- */
  /*                       Footer                            */
  /* ------------------------------------------------------- */

  addFooter();

  /* ------------------------------------------------------- */
  /*                    Save PDF                             */
  /* ------------------------------------------------------- */

  doc.save(
    `InterviewAce_ATS_Report_${userName.replace(
      /\s+/g,
      "_"
    )}.pdf`
  );
};

export default downloadATSReport;