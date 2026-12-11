import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import companies from "@/features/companies/data/companies";
import problems from "@/pages/dsa/data/problems";

// Ctrl+K / Cmd+K command palette: jump to any page, company, or
// DSA problem without touching the dock. Visual + navigation only.

const PAGES = [
  { label: "Dashboard", hint: "Page", path: "/dashboard" },
  { label: "DSA Practice", hint: "Page", path: "/dsa" },
  { label: "Companies", hint: "Page", path: "/companies" },
  { label: "Analytics", hint: "Page", path: "/analytics" },
  { label: "Reports", hint: "Page", path: "/reports" },
  { label: "AI Interviews", hint: "Page", path: "/interviews" },
  { label: "HR Questions", hint: "Page", path: "/hr-questions" },
  { label: "Resume Interview", hint: "Page", path: "/resume-interview" },
  { label: "Study Roadmap", hint: "Page", path: "/study-plan" },
  { label: "Profile", hint: "Page", path: "/profile" },
  { label: "Settings", hint: "Page", path: "/settings" },
  { label: "Start a mock interview", hint: "Action", path: "/interviews" },
];

const COMPANY_ITEMS = companies.map((c) => ({
  label: c.name,
  hint: `${c.questions} questions`,
  path: `/companies/${c.slug}`,
}));

const PROBLEM_ITEMS = Object.entries(problems).flatMap(([topic, list]) =>
  list.map((p) => ({
    label: p.title,
    hint: `${topic} · ${p.difficulty}`,
    path: `/workspace/${p.id}`,
  }))
);

const MAX_SHOWN = 8;

function matches(item, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    item.label.toLowerCase().includes(q) ||
    item.hint.toLowerCase().includes(q)
  );
}

const CommandPalette = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef(null);
  const rowRefs = useRef([]);

  // Groups filtered by the query, capped at ~8 rows total.
  const groups = useMemo(() => {
    const pages = PAGES.filter((p) => matches(p, query));
    const comps = COMPANY_ITEMS.filter((c) => matches(c, query));
    const probs = PROBLEM_ITEMS.filter((p) => matches(p, query));
    const out = [];
    let remaining = MAX_SHOWN;
    for (const [heading, items] of [
      ["Pages", pages],
      ["Companies", comps],
      ["Problems", probs],
    ]) {
      if (remaining <= 0) break;
      const slice = items.slice(0, remaining);
      if (slice.length > 0) {
        out.push({ heading, items: slice });
        remaining -= slice.length;
      }
    }
    return out;
  }, [query]);

  const flat = useMemo(() => groups.flatMap((g) => g.items), [groups]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setHighlight(0);
  };

  const run = (item) => {
    if (!item) return;
    close();
    navigate(item.path);
  };

  // Ctrl+K / Cmd+K toggles; Esc closes. Arrow keys + Enter only
  // act while the palette is open.
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          if (prev) {
            setQuery("");
            setHighlight(0);
          }
          return !prev;
        });
        return;
      }
      if (!open) return;
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight((h) => Math.min(h + 1, flat.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight((h) => Math.max(h - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        run(flat[highlight]);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // flat/highlight intentionally read fresh via closure re-registration
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, flat, highlight]);

  // Autofocus the input whenever the palette opens.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open ]);

  // Keep the highlighted row in view while arrowing through results.
  useEffect(() => {
    rowRefs.current[highlight]?.scrollIntoView({ block: "nearest" });
  }, [highlight]);

  // Reset highlight when the query (and therefore the list) changes.
  useEffect(() => {
    setHighlight(0);
  }, [query]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-slate-950/70 pt-24 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={close}
        >
          <motion.div
            className="glass-card w-full max-w-xl overflow-hidden"
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <span className="text-slate-400">⌕</span>
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search pages, companies, problems…"
                className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
              />
              <kbd className="shrink-0 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                Ctrl K
              </kbd>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {flat.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-slate-400">
                  No results for “{query}”.
                </p>
              ) : (
                groups.map((group) => {
                  let running = 0;
                  // Offset of this group inside the flat list, so the
                  // highlight index lines up with the right row.
                  const offset = groups
                    .slice(0, groups.indexOf(group))
                    .reduce((n, g) => n + g.items.length, 0);
                  return (
                    <div key={group.heading}>
                      <p className="micro-label px-3 pb-1 pt-2">
                        {group.heading}
                      </p>
                      {group.items.map((item) => {
                        const idx = offset + running;
                        running += 1;
                        const active = idx === highlight;
                        return (
                          <button
                            key={`${group.heading}-${item.path}`}
                            ref={(el) => {
                              rowRefs.current[idx] = el;
                            }}
                            onMouseEnter={() => setHighlight(idx)}
                            onClick={() => run(item)}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors ${
                              active
                                ? "bg-blue-600/20 text-white"
                                : "text-slate-300 hover:bg-white/5"
                            }`}
                          >
                            <span className="font-medium">{item.label}</span>
                            <span className="ml-4 shrink-0 font-mono text-xs text-slate-500">
                              {item.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center gap-4 border-t border-white/10 px-4 py-2.5 text-xs text-slate-500">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>esc close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandPalette;
