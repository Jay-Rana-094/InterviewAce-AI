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

  doc.setTextColor(30);

  doc.setFontSize(11);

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

  /* ---------------- Score Card ---------------- */

  doc.setFillColor(240, 246, 255);

  doc.roundedRect(
    132,
    48,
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
    66
  );

  doc.setFontSize(11);

  doc.text(
    "ATS SCORE",
    146,
    77
  );

  /* ---------------- Stats ---------------- */

  doc.setTextColor(40);

  doc.setFontSize(12);

  doc.text(
    `Grade : ${getGrade(
      analysis.atsScore
    )}`,
    PAGE_MARGIN,
    82
  );

  doc.text(
    `Hiring Chance : ${getHiringChance(
      analysis.atsScore
    )}`,
    PAGE_MARGIN,
    90
  );

  doc.text(
    `Resume Level : ${getResumeLevel(
      analysis.atsScore
    )}`,
    PAGE_MARGIN,
    98
  );

  /* ---------------- Progress Bars ---------------- */

  let y = 110;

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