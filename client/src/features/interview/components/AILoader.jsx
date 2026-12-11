import { useEffect, useState } from "react";

const loadingSteps = [
  "Initializing AI Engine...",
  "Understanding Job Role...",
  "Selecting Company Question Bank...",
  "Generating Personalized Questions...",
  "Optimizing Interview Difficulty...",
  "Almost Ready..."
];

const AILoader = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setStep((prev) => {
        if (prev >= loadingSteps.length - 1) return prev;
        return prev + 1;
      });
    }, 900);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950">

      {/* Background Glow */}

      <div className="absolute h-[450px] w-[450px] rounded-full bg-blue-600/20 blur-[120px]" />

      <div className="relative w-[500px] rounded-3xl border border-slate-700 bg-slate-900/90 p-10 shadow-2xl backdrop-blur-xl">

        {/* AI Orb */}

        <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">

          <div className="absolute h-28 w-28 animate-ping rounded-full bg-blue-500/20" />

          <div className="absolute h-24 w-24 animate-spin rounded-full border-[5px] border-blue-500 border-t-transparent" />

          <div className="absolute h-16 w-16 rounded-full bg-blue-500 shadow-[0_0_60px_#3b82f6]" />

          <div className="absolute h-4 w-4 animate-pulse rounded-full bg-white" />

        </div>

        <h1 className="text-center font-display text-3xl font-bold text-white">
          InterviewAce AI
        </h1>

        <p className="mt-3 text-center text-slate-400">
          Creating your personalized interview...
        </p>

        {/* Progress */}

        <div className="mt-10 space-y-4">

          {loadingSteps.map((item, index) => (

            <div
              key={item}
              className={`flex items-center gap-4 rounded-xl p-3 transition-all duration-500 ${
                index <= step
                  ? "bg-blue-500/10"
                  : "opacity-40"
              }`}
            >

              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full font-mono text-sm font-bold transition-all duration-300 ${
                  index < step
                    ? "bg-green-500 text-white"
                    : index === step
                    ? "bg-blue-500 text-white animate-pulse"
                    : "bg-slate-700 text-slate-300"
                }`}
              >
                {index < step ? "✓" : index + 1}
              </div>

              <span
                className={`font-medium ${
                  index <= step
                    ? "text-white"
                    : "text-slate-500"
                }`}
              >
                {item}
              </span>

            </div>

          ))}

        </div>

        {/* Loading Dots */}

        <div className="mt-10 flex justify-center gap-2">

          <span className="h-3 w-3 animate-bounce rounded-full bg-blue-500" />

          <span
            className="h-3 w-3 animate-bounce rounded-full bg-blue-400"
            style={{ animationDelay: "0.2s" }}
          />

          <span
            className="h-3 w-3 animate-bounce rounded-full bg-blue-300"
            style={{ animationDelay: "0.4s" }}
          />

        </div>

      </div>

    </div>
  );
};

export default AILoader;