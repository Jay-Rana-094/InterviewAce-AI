import jsPDF from "jspdf";

export const downloadReportPDF = (report) => {
  const doc = new jsPDF();

  let y = 20;

  const addTitle = (text) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text(text, 20, y);
    y += 12;
  };

  const addHeading = (text) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.text(text, 20, y);
    y += 8;
  };

  const addText = (text) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.text(text, 25, y);
    y += 7;
  };

  addTitle("InterviewAce AI Report");

  doc.setDrawColor(180);
  doc.line(20, y, 190, y);

  y += 12;

  addHeading("Overall Performance");

  addText(`Readiness Score : ${report.readiness}%`);

  addText(`Success Rate : ${report.successRate}%`);

  addText(`Mock Interviews : ${report.interviews}`);

  y += 8;

  addHeading("Strengths");

  report.strengths.forEach((item) => {
    addText(`• ${item}`);
  });

  y += 5;

  addHeading("Weaknesses");

  report.weaknesses.forEach((item) => {
    addText(`• ${item}`);
  });

  y += 5;

  addHeading("Difficulty Distribution");

  addText(`Easy : ${report.difficulty.Easy}`);

  addText(`Medium : ${report.difficulty.Medium}`);

  addText(`Hard : ${report.difficulty.Hard}`);

  y += 5;

  addHeading("Company Progress");

  Object.entries(report.companies).forEach(
    ([company, solved]) => {
      addText(`${company} : ${solved} Problems`);
    }
  );

  y += 5;

  addHeading("AI Recommendations");

  report.recommendations.forEach((item) => {
    const lines = doc.splitTextToSize(item, 160);

    doc.text(lines, 25, y);

    y += lines.length * 7;
  });

  y += 10;

  doc.setDrawColor(180);
  doc.line(20, y, 190, y);

  y += 10;

  doc.setFontSize(10);

  doc.setTextColor(120);

  doc.text(
    `Generated on ${new Date().toLocaleString()}`,
    20,
    y
  );

  doc.save("InterviewAce_AI_Report.pdf");
};