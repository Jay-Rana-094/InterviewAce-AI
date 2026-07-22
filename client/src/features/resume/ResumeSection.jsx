import { motion } from "framer-motion";
import ResumeUploader from "./ResumeUploader";

const ResumeSection = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-xl"
    >
      <div className="mb-8">

        <h2 className="text-3xl font-bold text-white">
          Resume & ATS Analysis
        </h2>

        <p className="mt-2 text-slate-400">
          Upload your resume to receive an AI-powered ATS evaluation,
          keyword analysis, and personalized improvement suggestions.
        </p>

      </div>

      <ResumeUploader />
    </motion.div>
  );
};

export default ResumeSection;