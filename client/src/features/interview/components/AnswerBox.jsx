const AnswerBox = ({ value, onChange }) => {
  return (
    <textarea
      rows={8}
      required
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Type your answer here..."
      className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-white outline-none focus:border-blue-500"
    />
  );
};

export default AnswerBox;