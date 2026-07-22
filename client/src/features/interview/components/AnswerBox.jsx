const AnswerBox = ({ value, onChange }) => {
  return (
    <textarea
      rows={8}
      required
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Type your answer here..."
      className="w-full rounded-2xl border border-slate-700 bg-slate-900 p-5 text-white outline-none focus:border-blue-500"
    />
  );
};

export default AnswerBox;