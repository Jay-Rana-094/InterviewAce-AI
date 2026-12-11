const QuestionCard = ({ question }) => {
  return (
    <div className="glass-card p-8 shadow-lg">
      <h2 className="micro-label mb-4">
        Interview Question
      </h2>

      <p className="font-display text-2xl font-semibold leading-10 text-white">
        {question}
      </p>
    </div>
  );
};

export default QuestionCard;