import { Download, FileText } from "lucide-react";
import { downloadReportPDF } from "@/services/pdfService";


const ReportHero = ({ report }) => {
    return (
        <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700 p-10">

            <div className="flex items-center justify-between">

                <div>

                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">

                        <FileText className="text-white" size={30} />

                    </div>

                    <h1 className="font-display text-4xl font-bold text-white">
                        Interview Reports
                    </h1>

                    <p className="mt-3 max-w-2xl text-lg text-white/80">
                        AI-generated reports to help you identify strengths,
                        weaknesses and improve your interview preparation.
                    </p>

                </div>

                <button
                    onClick={() => downloadReportPDF(report)} className="flex items-center gap-2 rounded-2xl bg-white px-6 py-3 font-semibold text-slate-900 transition hover:scale-105"
                >
                    <Download size={20} />

                    Download PDF

                </button>

            </div>

        </div>
    );
};

export default ReportHero;