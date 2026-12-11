import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

// Tinted border accent per card color; the glass surface stays the
// same for all cards.
const colors = {
  blue: { border: "rgba(59, 130, 246, 0.35)", bar: "bg-blue-500" },
  green: { border: "rgba(34, 197, 94, 0.35)", bar: "bg-green-500" },
  purple: { border: "rgba(168, 85, 247, 0.35)", bar: "bg-purple-500" },
  orange: { border: "rgba(249, 115, 22, 0.35)", bar: "bg-orange-500" },
};

const StatCard = ({ title, value, color }) => {
  // Split a value like "86%" or "0 Days" into its leading number
  // and the exact suffix text. "–" (loading) has no number and is
  // rendered as-is with no animation.
  const match = String(value).match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? parseFloat(match[1]) : null;
  const suffix = match ? match[2] : "";

  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { stiffness: 80, damping: 20 });
  const rounded = useTransform(spring, (v) => String(Math.round(v)));

  useEffect(() => {
    if (target !== null) motionValue.set(target);
  }, [target, motionValue]);

  const accent = colors[color] || colors.blue;

  return (
    <div
      className="glass-card glass-card-hover p-6"
      style={{ borderColor: accent.border }}
    >
      <div className={`mb-4 h-1 w-10 rounded-full ${accent.bar}`} />

      <p className="micro-label">{title}</p>

      <h2 className="mt-3 font-display text-4xl font-bold">
        {target !== null ? (
          <>
            <motion.span>{rounded}</motion.span>
            <span className="font-mono">{suffix}</span>
          </>
        ) : (
          value
        )}
      </h2>
    </div>
  );
};

export default StatCard;
