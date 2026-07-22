import { motion } from "framer-motion";
import {
  Sparkles,
  ShieldCheck,
} from "lucide-react";

const ATSReport = ({ children }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 25 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl"
    >
      <div className="relative overflow-hidden border-b border-slate-800 bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 px-10 py-10">

        <div className="absolute inset-0 bg-black/20" />

        <div className="relative flex items-center justify-between">

          <div>

            <div className="mb-4 flex items-center gap-3">

              <Sparkles
                size={32}
                className="text-yellow-300"
              />

              <h1 className="text-4xl font-bold text-white">
                AI ATS Report
              </h1>

            </div>

            <p className="max-w-2xl text-blue-100">
              Your resume has been evaluated using AI-powered
              Applicant Tracking System analysis.
            </p>

          </div>

          <div className="hidden rounded-2xl bg-white/10 p-6 backdrop-blur lg:block">

            <ShieldCheck
              size={55}
              className="text-green-300"
            />

          </div>

        </div>

      </div>

      <div className="space-y-10 p-10">

        {children}

      </div>

    </motion.div>
  );
};

export default ATSReport;