const SelectField = ({
  label,
  value,
  options,
  onChange,
}) => {
  return (
    <div className="space-y-2">

      <label className="text-slate-300 font-medium">
        {label}
      </label>

      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-blue-500"
      >
        {options.map((option) => (
          <option
            key={option}
            value={option}
            className="bg-slate-900"
          >
            {option}
          </option>
        ))}
      </select>

    </div>
  );
};

export default SelectField;