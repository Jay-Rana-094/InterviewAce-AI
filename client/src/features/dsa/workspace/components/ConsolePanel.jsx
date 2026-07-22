import { useEffect, useState } from "react";

const ConsolePanel = () => {
  const [output, setOutput] = useState(
    "Click Run to execute your code..."
  );

  useEffect(() => {
    const listener = (event) => {
      setOutput(event.detail);
    };

    window.addEventListener(
      "console-output",
      listener
    );

    return () =>
      window.removeEventListener(
        "console-output",
        listener
      );
  }, []);

  return (
    <div className="h-full bg-slate-950 p-5">
      <h2 className="mb-4 text-lg font-semibold text-white">
        Console Output
      </h2>

      <pre className="whitespace-pre-wrap rounded-xl bg-black p-4 text-green-400">
        {output}
      </pre>
    </div>
  );
};

export default ConsolePanel;