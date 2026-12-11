import { Search } from "lucide-react";

const SearchBar = ({ value, onChange }) => {
  return (
    <div className="relative">

      <Search
        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        size={20}
      />

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search companies..."
        className="w-full rounded-2xl border border-white/10 bg-white/[0.03] py-4 pl-12 pr-5 text-white outline-none focus:border-blue-500"
      />

    </div>
  );
};

export default SearchBar;