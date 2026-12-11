const CompanyCard = ({ company, selected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl border p-5 transition-all duration-300 ${
        selected
          ? "border-blue-500 bg-blue-500/10"
          : "border-white/10 bg-white/[0.03] hover:border-blue-400"
      }`}
    >
      <img
        src={company.logo}
        alt={company.name}
        className="mx-auto h-14 w-14 rounded-full"
      />

      <h3 className="mt-4 text-center font-display text-lg font-semibold text-white">
        {company.name}
      </h3>
    </button>
  );
};

export default CompanyCard;