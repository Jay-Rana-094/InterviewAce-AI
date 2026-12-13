import { useParams } from "react-router-dom";
import companies from "../data/companies";
import CompanyQuestionTable from "../components/CompanyQuestionTable";
import googleQuestions from "../data/googleQuestions";

const CompanyProblems = () => {
  const { company } = useParams();

  const currentCompany = companies.find(
    (c) => c.slug === company
  );

  if (!currentCompany) {
    return (
      <div className="p-10 text-white">
        Company not found
      </div>
    );
  }

  return (
    <div className="space-y-8">

      <div className={`rounded-3xl bg-linear-to-r ${currentCompany.color} p-10`}>

        <div className="flex items-center gap-6">

          <img
            src={currentCompany.logo}
            className="h-20 w-20 rounded-2xl bg-white p-3"
          />

          <div>

            <h1 className="font-display text-4xl font-bold text-white">

              {currentCompany.name}

            </h1>

            <p className="mt-2 text-lg text-white/80">

              {currentCompany.total} Interview Questions

            </p>

          </div>

        </div>

      </div>

      <div className="grid gap-6 md:grid-cols-3">

        <div className="glass-card p-6">

          <p className="micro-label">
            Easy
          </p>

          <h2 className="mt-3 font-display text-4xl font-bold text-green-400">

            {currentCompany.easy}

          </h2>

        </div>

        <div className="glass-card p-6">

          <p className="micro-label">
            Medium
          </p>

          <h2 className="mt-3 font-display text-4xl font-bold text-yellow-400">

            {currentCompany.medium}

          </h2>

        </div>

        <div className="glass-card p-6">

          <p className="micro-label">
            Hard
          </p>

          <h2 className="mt-3 font-display text-4xl font-bold text-red-400">

            {currentCompany.hard}

          </h2>

        </div>

      </div>
      <CompanyQuestionTable
        questions={googleQuestions}
        company={currentCompany.name}
      />
    </div>
  );
};

export default CompanyProblems;