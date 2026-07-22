const tabs = [
  "All",
  "FAANG",
  "MANGOS",
  "Product",
  "Finance",
  "Service",
];

const FilterTabs = ({ active, setActive }) => {
  return (
    <div className="flex gap-3">

      {tabs.map((tab) => (

        <button
          key={tab}
          onClick={() => setActive(tab)}
          className={`rounded-xl px-5 py-2 transition ${
            active === tab
              ? "bg-blue-600 text-white"
              : "bg-slate-900 text-slate-400 hover:bg-slate-800"
          }`}
        >
          {tab}
        </button>

      ))}

    </div>
  );
};

export default FilterTabs;