'use client';
import { useState, useMemo } from 'react';
import { submissions } from '@/lib/data';
import { ADVICE_THEMES } from '@/lib/types';

export default function AdvicePage() {
  const [search, setSearch] = useState('');
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [submitterFilter, setSubmitterFilter] = useState('');
  const [showEmpty, setShowEmpty] = useState(false);

  const withAdvice = useMemo(
    () => submissions.filter((s) => !s.is_test && (showEmpty || s.has_advice)),
    [showEmpty]
  );

  const allSubmitters = useMemo(
    () => [...new Set(withAdvice.map((s) => s.submitter_name))].sort(),
    [withAdvice]
  );

  const filtered = useMemo(() => {
    let data = withAdvice;

    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter((s) => s.advice.toLowerCase().includes(q) || s.submitter_name.toLowerCase().includes(q));
    }

    if (submitterFilter) {
      data = data.filter((s) => s.submitter_name === submitterFilter);
    }

    if (selectedThemes.length > 0) {
      data = data.filter((s) => selectedThemes.some((t) => s.advice_themes.includes(t)));
    }

    return data;
  }, [withAdvice, search, submitterFilter, selectedThemes]);

  function toggleTheme(id: string) {
    setSelectedThemes((prev) => prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]);
  }

  function resetFilters() {
    setSearch(''); setSubmitterFilter(''); setSelectedThemes([]); setShowEmpty(false);
  }

  const themeCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of withAdvice.filter((s) => s.has_advice)) {
      for (const t of s.advice_themes) {
        map.set(t, (map.get(t) ?? 0) + 1);
      }
    }
    return map;
  }, [withAdvice]);

  function highlightSearch(text: string, query: string): React.ReactNode {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <mark key={i} className="bg-yellow-100 text-yellow-800 rounded px-0.5">{part}</mark>
        : part
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Advice Browser</h1>
        <p className="text-slate-400 mt-1 text-sm">
          {withAdvice.filter((s) => s.has_advice).length} people shared advice and words of wisdom
        </p>
      </div>

      {/* Theme chips + filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-4">
        <div>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">Filter by theme</div>
          <div className="flex flex-wrap gap-2">
            {ADVICE_THEMES.map((theme) => {
              const count = themeCounts.get(theme.id) ?? 0;
              if (count === 0) return null;
              const active = selectedThemes.includes(theme.id);
              return (
                <button
                  key={theme.id}
                  onClick={() => toggleTheme(theme.id)}
                  className={[
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition border',
                    active
                      ? 'border-violet-300 bg-violet-100 text-violet-700 shadow-sm'
                      : `${theme.color} border-transparent hover:border-slate-200`,
                  ].join(' ')}
                >
                  {theme.label}
                  <span className="bg-white/70 px-1.5 py-0.5 rounded-full text-xs font-bold">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search advice text…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-48 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-300"
          />
          <select
            value={submitterFilter}
            onChange={(e) => setSubmitterFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-violet-300"
          >
            <option value="">All submitters</option>
            {allSubmitters.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">
            <input type="checkbox" checked={showEmpty} onChange={(e) => setShowEmpty(e.target.checked)} className="accent-violet-500" />
            Show no-advice rows
          </label>
          {(search || submitterFilter || selectedThemes.length > 0 || showEmpty) && (
            <button onClick={resetFilters} className="px-3 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50">
              ✕ Reset
            </button>
          )}
        </div>
      </div>

      <div className="text-xs text-slate-400 uppercase tracking-wide font-medium">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</div>

      {/* Advice cards */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center text-slate-300">
            No advice matches your filters.
          </div>
        )}
        {filtered.map((s) => (
          <div
            key={s.id}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3 hover:border-violet-200 transition-colors"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-semibold text-slate-800">{s.submitter_name}</span>
                <span className="text-slate-400 text-xs ml-2">
                  {new Date(s.timestamp).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <div className="flex gap-1.5 flex-wrap justify-end shrink-0">
                {s.name_1 && !s.name_1.is_flagged && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-medium">{s.name_1.display_name}</span>
                )}
                {s.name_2 && !s.name_2.is_flagged && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-medium">{s.name_2.display_name}</span>
                )}
                {s.name_3 && !s.name_3.is_flagged && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-sky-100 text-sky-700 font-medium">{s.name_3.display_name}</span>
                )}
              </div>
            </div>

            {s.has_advice ? (
              <blockquote className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap border-l-2 border-violet-200 pl-4 italic">
                {highlightSearch(s.advice, search)}
              </blockquote>
            ) : (
              <p className="text-slate-300 text-sm italic">No advice given.</p>
            )}

            {s.advice_themes.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {s.advice_themes.map((tid) => {
                  const theme = ADVICE_THEMES.find((t) => t.id === tid);
                  if (!theme) return null;
                  return (
                    <button
                      key={tid}
                      onClick={() => toggleTheme(tid)}
                      className={[
                        'text-xs px-2 py-0.5 rounded-full font-medium transition',
                        selectedThemes.includes(tid) ? 'ring-2 ring-violet-300' : '',
                        theme.color,
                      ].join(' ')}
                    >
                      {theme.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Theme summary */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <h2 className="font-semibold text-slate-600 mb-4 text-xs uppercase tracking-widest">Theme Overview</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {ADVICE_THEMES.map((theme) => {
            const count = themeCounts.get(theme.id) ?? 0;
            if (count === 0) return null;
            return (
              <div key={theme.id} className={['rounded-xl p-3 border border-transparent', theme.color].join(' ')}>
                <div className="font-semibold text-sm">{theme.label}</div>
                <div className="text-2xl font-bold mt-0.5">{count}</div>
                <div className="text-xs opacity-70">response{count !== 1 ? 's' : ''}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
