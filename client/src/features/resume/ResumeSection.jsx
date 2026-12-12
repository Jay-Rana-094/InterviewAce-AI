import { motion } from "framer-motion";
import ResumeUploader from "./ResumeUploader";

const ResumeSection = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card glass-card-hover p-8"
    >
      <div className="mb-8">

        <p className="micro-label">Resume</p>
        <h2 className="mt-1 font-display text-3xl font-bold text-white">
          Resume & ATS Analysis
        </h2>

        <p className="mt-2 text-slate-400">
          Upload your resume to receive an ATS evaluation from our own
          NLP engine, keyword analysis, and personalized improvement
          suggestions.
        </p>

      </div>

      <ResumeUploader />
    </motion.div>
  );
};

export default ResumeSection;