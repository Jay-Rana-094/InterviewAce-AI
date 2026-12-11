const ProgressBar = ({ current, total }) => {
  const progress = (current / total) * 100;

  return (
    <div className="w-full">
      <div className="mb-2 flex justify-between font-mono text-sm text-slate-400">
        <span>
          Question {current} / {total}
        </span>

        <span>{Math.round(progress)}%</span>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-500"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;