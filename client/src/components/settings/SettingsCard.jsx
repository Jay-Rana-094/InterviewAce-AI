const SettingsCard = ({ title, description, children }) => {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-8">

      <div className="mb-6">

        <h2 className="text-2xl font-semibold text-white">
          {title}
        </h2>

        {description && (
          <p className="mt-1 text-slate-400">
            {description}
          </p>
        )}

      </div>

      {children}

    </div>
  );
};

export default SettingsCard;