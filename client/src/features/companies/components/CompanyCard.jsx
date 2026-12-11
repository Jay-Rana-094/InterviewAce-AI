import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CompanyCard = ({ company }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      whileHover={{
        y: -8,
        scale: 1.02,
      }}
      transition={{
        duration: 0.25,
      }}
      className="group glass-card overflow-hidden"
    >
      <div className="p-6">

        <div className="flex items-center gap-4">

          <img
            src={company.logo}
            alt={company.name}
            className="h-12 w-12 rounded-xl bg-white p-2 object-contain"
          />

          <div>

            <h2 className="font-display text-xl font-bold text-white">

              {company.name}

            </h2>

            <p className="text-sm text-slate-400">
              <span className="font-mono text-white">{company.questions}</span> Questions
            </p>

          </div>

        </div>

        <div className="mt-6 grid grid-cols-3 gap-3">

          <div className="rounded-xl bg-white/[0.05] p-3 text-center">

            <p className="micro-label">

              Easy

            </p>

            <p className="font-mono font-bold text-green-400">

              {company.easy}

            </p>

          </div>

          <div className="rounded-xl bg-white/[0.05] p-3 text-center">

            <p className="micro-label">

              Medium

            </p>

            <p className="font-mono font-bold text-yellow-400">

              {company.medium}

            </p>

          </div>

          <div className="rounded-xl bg-white/[0.05] p-3 text-center">

            <p className="micro-label">

              Hard

            </p>

            <p className="font-mono font-bold text-red-400">

              {company.hard}

            </p>

          </div>

        </div>

        <button
          onClick={() =>
            navigate(`/companies/${company.slug}`)
          }
          className="mt-6 flex w-full items-center justify-center rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Explore

          <ArrowRight
            size={18}
            className="ml-2"
          />

        </button>

      </div>

    </motion.div>
  );
};

export default CompanyCard;