const QuestionCard = ({ question }) => {
  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-lg">
      <h2 className="mb-4 text-lg font-semibold text-slate-400">
        Interview Question
      </h2>

      <p className="text-2xl font-semibold leading-10 text-white">
        {question}
      </p>
    </div>
  );
};

export default QuestionCard;