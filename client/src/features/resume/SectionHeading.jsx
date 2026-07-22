import { motion } from "framer-motion";

const SectionHeading = ({
  title,
  subtitle,
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: -20,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
      }}
      viewport={{ once: true }}
    >
      <h2 className="text-2xl font-bold text-white">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-2 text-slate-400">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};

export default SectionHeading;