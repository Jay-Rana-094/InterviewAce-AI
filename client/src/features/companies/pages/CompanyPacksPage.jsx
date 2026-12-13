import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Package, Search } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getCompanyPacks } from "@/services/companyPacksService";

// Company Packs: every company's curated question set with its
// difficulty mix and the user's real solved progress. Clicking a
// pack opens the existing company practice page
// (/companies/:slug), where solves are attributed back to the
// company so progress here stays honest.

const DifficultyMixBar = ({ difficulty, total }) => {
  const pct = (count) =>
    total > 0 ? Math.max(2, (count / total) * 100) : 0;

  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="bg-green-400"
          style={{ width: `${pct(difficulty.easy)}%` }}
        />
        <div
          className="bg-yellow-400"
          style={{ width: `${pct(difficulty.medium)}%` }}
        />
        <div
          className="bg-red-400"
          style={{ width: `${pct(difficulty.hard)}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between font-mono text-xs">
        <span className="text-green-400">{difficulty.easy} Easy</span>
        <span className="text-yellow-400">
          {difficulty.medium} Medium
        </span>
        <span className="text-red-400">{difficulty.hard} Hard</span>
      </div>
    </div>
  );
};

const PackCard = ({ pack }) => {
  const navigate = useNavigate();

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ duration: 0.25 }}
      className="glass-card glass-card-hover p-6"
    >
      <div className="flex items-center gap-4">
        <img
          src={pack.logo}
          alt={pack.name}
          className="h-12 w-12 rounded-xl bg-white p-2 object-contain"
        />
        <div>
          <h2 className="font-display text-xl font-bold text-white">
            {pack.name}
          </h2>
          <p className="text-sm text-slate-400">
            <span className="font-mono text-white">
              {pack.totalQuestions}
            </span>{" "}
            Questions
          </p>
        </div>
      </div>

      <div className="mt-6">
        <DifficultyMixBar
          difficulty={pack.difficulty}
          total={pack.totalQuestions}
        />
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-400">Your progress</span>
          <span className="font-mono font-semibold text-white">
            {pack.solved}/{pack.totalQuestions} solved
            {pack.progressPercent > 0 &&
              ` · ${pack.progressPercent}%`}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className="h-full rounded-full bg-linear-to-r from-blue-500 to-cyan-400 transition-all"
            style={{ width: `${pack.progressPercent}%` }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate(`/companies/${pack.slug}`)}
        className="mt-6 flex w-full items-center justify-center rounded-xl bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
      >
        {pack.solved > 0 ? "Continue practice" : "Start practice"}
        <ArrowRight size={18} className="ml-2" />
      </button>
    </motion.div>
  );
};

const CompanyPacksPage = () => {
  const { user } = useAuth();
  const userId = user?._id || user?.id;
  const [packs, setPacks] = useState([]);
  const [totals, setTotals] = useState(null);
  const [search, setSearch] = useState("");
  const [state, setState] = useState("loading"); // loading | ready | error

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    getCompanyPacks(userId)
      .then((data) => {
        if (cancelled) return;
        setPacks(Array.isArray(data.packs) ? data.packs : []);
        setTotals({
          companies: data.totalCompanies,
          questions: data.totalQuestions,
        });
        setState("ready");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const filtered = useMemo(
    () =>
      packs.filter((pack) =>
        pack.name.toLowerCase().includes(search.trim().toLowerCase())
      ),
    [packs, search]
  );

  return (
    <div className="space-y-10">
      <div className="rounded-3xl bg-linear-to-r from-blue-600 via-indigo-600 to-purple-700 p-10">
        <div className="flex items-center gap-3">
          <Package size={32} className="text-white" />
          <h1 className="font-display text-4xl font-bold text-white">
            Company Packs
          </h1>
        </div>
        <p className="mt-3 max-w-2xl text-slate-200">
          Curated question sets per company
          {totals
            ? ` — ${totals.questions.toLocaleString()} questions across ${totals.companies} companies`
            : ""}
          . Pick a pack, practice its problems, and watch your
          progress fill up.
        </p>
      </div>

      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search companies…"
          className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-3 pl-11 pr-4 text-white outline-none placeholder:text-slate-600"
        />
      </div>

      {state === "loading" && (
        <div className="glass-card py-20 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
          <p className="mt-4 text-slate-400">Loading company packs…</p>
        </div>
      )}

      {state === "error" && (
        <div className="glass-card py-20 text-center">
          <h3 className="text-xl font-semibold text-white">
            Couldn't load company packs
          </h3>
          <p className="mt-2 text-slate-400">
            Check your connection and refresh the page.
          </p>
        </div>
      )}

      {state === "ready" && filtered.length === 0 && (
        <div className="glass-card py-20 text-center">
          <h3 className="text-xl font-semibold text-white">
            No companies found
          </h3>
          <p className="mt-2 text-slate-400">
            Try searching with a different name.
          </p>
        </div>
      )}

      {state === "ready" && filtered.length > 0 && (
        <section>
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-white">
              All Packs
            </h2>
            <span className="rounded-full bg-white/[0.05] px-4 py-2 font-mono text-sm text-slate-300">
              {filtered.length} Companies
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((pack) => (
              <PackCard key={pack.slug} pack={pack} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default CompanyPacksPage;
