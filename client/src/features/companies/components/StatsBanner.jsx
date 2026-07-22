const StatsBanner = () => {
  return (
    <div className="grid grid-cols-4 gap-5">

      {[
        ["350+", "Companies"],
        ["5000+", "Questions"],
        ["AI", "Hints"],
        ["Daily", "Updates"],
      ].map(([value, label]) => (

        <div
          key={label}
          className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          <h2 className="text-3xl font-bold text-white">

            {value}

          </h2>

          <p className="mt-2 text-slate-400">

            {label}

          </p>

        </div>

      ))}

    </div>
  );
};

export default StatsBanner;