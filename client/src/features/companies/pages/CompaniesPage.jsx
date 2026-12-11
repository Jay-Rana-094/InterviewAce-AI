import { useMemo, useState } from "react";

import companies from "../data/companies";

import SearchBar from "../components/SearchBar";
import FilterTabs from "../components/FilterTabs";
import CompanyCard from "../components/CompanyCard";
const CATEGORY_MAP = {
  FAANG: [
    "Facebook",
    "Amazon",
    "Apple",
    "Netflix",
    "Google",
  ],

  MANGOS: [
    "Meta",
    "Anthropic",
    "NVIDIA",
    "Google",
    "OpenAI",
    "SpaceX",
  ],

  Product: [
    "Microsoft",
    "Adobe",
    "Oracle",
    "Salesforce",
    "ServiceNow",
    "Atlassian",
    "Snowflake",
    "LinkedIn",
    "X(Twitter)",
    "Spotify",
    "Snap",
    "Pinterest",
    "ByteDance",
    "Roblox",
    "Tencent",
    "Uber",
    "Lyft",
    "Airbnb",
    "eBay",
    "Zoom",
    "Twilio",
    "Intuit",
    "Tesla",
    "Intel",
    "AMD",
    "Qualcomm",
    "Cisco",
  ],

  Finance: [
    "Goldman Sachs",
    "JPMorgan Chase",
    "Morgan Stanley",
    "Bloomberg",
    "PayPal",
    "Stripe",
  ],

  Service: [
    "IBM",
    "Walmart",
  ],
};

const CompaniesPage = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

const filteredCompanies = useMemo(() => {
  return companies.filter((company) => {
    const matchesSearch = company.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All"
        ? true
        : CATEGORY_MAP[category]?.includes(company.name);

    return matchesSearch && matchesCategory;
  });
}, [search, category]);

  const featuredCompanies = companies.slice(0, 6);

  return (
    <div className="space-y-10">

      {/* Hero */}

      <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700 p-10">

        <h1 className="font-display text-4xl font-bold text-white">
          Company Interview Preparation
        </h1>

        <p className="mt-3 max-w-2xl text-slate-200">
          Practice company-specific interview questions and prepare
          for your dream job with curated DSA problems.
        </p>

      </div>

      {/* Search */}

      <SearchBar
        value={search}
        onChange={setSearch}
      />

      {/* Categories */}

      <FilterTabs
  active={category}
  setActive={setCategory}
/>

      {/* Featured */}

      {/* <section>

        <h2 className="mb-6 text-2xl font-bold text-white">
          🔥 Featured Companies
        </h2>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

          {featuredCompanies.map((company) => (
            <CompanyCard
              key={company.id}
              company={company}
            />
          ))}

        </div>

      </section> */}

      {/* All Companies */}

      <section>

        <div className="mb-6 flex items-center justify-between">

          <h2 className="text-2xl font-bold text-white">
            All Companies
          </h2>

          <span className="rounded-full bg-slate-800 px-4 py-2 text-sm text-slate-300">
            {filteredCompanies.length} Companies
          </span>

        </div>

        {filteredCompanies.length === 0 ? (

          <div className="rounded-2xl border border-slate-800 bg-slate-900 py-20 text-center">

            <h3 className="text-xl font-semibold text-white">
              No companies found
            </h3>

            <p className="mt-2 text-slate-400">
              Try searching with a different name.
            </p>

          </div>

        ) : (

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

            {filteredCompanies.map((company) => (
              <CompanyCard
                key={company.id}
                company={company}
              />
            ))}

          </div>

        )}

      </section>

    </div>
  );
};

export default CompaniesPage;