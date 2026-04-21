'use client';
import React, { useState, useMemo } from 'react';
import { submissions } from '@/lib/data';
import { submissionsToCSV, downloadCSV } from '@/lib/export';

const PAGE_SIZE = 15;

function formatDate(ts: string) {
  return new Date(ts).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

type SortKey = 'timestamp' | 'submitter_name';

export default function SubmissionsPage() {
  const [search, setSearch] = useState('');
  const [filterAdvice, setFilterAdvice] = useState<'all' | 'with' | 'without'>('all');
  const [filterTest, setFilterTest] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('timestamp');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [nameFilter, setNameFilter] = useState('');

  const filtered = useMemo(() => {
    let result = submissions.filter((s) => filterTest || !s.is_test);

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (s) =>
          s.submitter_name.toLowerCase().includes(q) ||
          s.all_names.some((n) => n.display_name.toLowerCase().includes(q)) ||
          s.advice.toLowerCase().includes(q)
      );
    }

    if (nameFilter.trim()) {
      const q = nameFilter.toLowerCase();
      result = result.filter((s) => s.all_names.some((n) => n.display_name.toLowerCase().includes(q)));
    }

    if (filterAdvice === 'with') result = result.filter((s) => s.has_advice);
    if (filterAdvice === 'without') result = result.filter((s) => !s.has_advice);

    result = [...result].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'timestamp') cmp = a.timestamp.localeCompare(b.timestamp);
      if (sortKey === 'submitter_name') cmp = a.submitter_name.localeCompare(b.submitter_name);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [search, filterAdvice, filterTest, sortKey, sortDir, nameFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  }

  function resetFilters() {
    setSearch(''); setFilterAdvice('all'); setFilterTest(false);
    setNameFilter(''); setSortKey('timestamp'); setSortDir('asc'); setPage(1);
  }

  function handleExport() {
    downloadCSV(submissionsToCSV(filtered), 'baby-names-submissions.csv');
  }

  const SortIcon = ({ k }: { k: SortKey }) => (
    <span className="ml-1 text-xs opacity-50">
      {sortKey === k ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
    </span>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">All Submissions</h1>
        <p className="text-slate-400 mt-1 text-sm">Browse, filter, and export all form responses</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search names, submitters, advice…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="flex-1 min-w-48 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-300"
          />
          <input
            type="text"
            placeholder="Filter by specific name…"
            value={nameFilter}
            onChange={(e) => { setNameFilter(e.target.value); setPage(1); }}
            className="w-44 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-300"
          />
          <select
            value={filterAdvice}
            onChange={(e) => { setFilterAdvice(e.target.value as 'all' | 'with' | 'without'); setPage(1); }}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-violet-300"
          >
            <option value="all">All advice</option>
            <option value="with">With advice</option>
            <option value="without">No advice</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50">
            <input type="checkbox" checked={filterTest} onChange={(e) => setFilterTest(e.target.checked)} className="accent-violet-500" />
            Include test entries
          </label>
          <button
            onClick={resetFilters}
            className="px-3 py-2 rounded-lg text-sm text-slate-500 border border-slate-200 hover:bg-slate-50 transition"
          >
            ✕ Reset
          </button>
          <button
            onClick={handleExport}
            className="px-4 py-2 rounded-lg text-sm bg-violet-600 text-white font-medium hover:bg-violet-700 transition ml-auto"
          >
            ↓ Export CSV ({filtered.length})
          </button>
        </div>
      </div>

      <div className="text-sm text-slate-400">
        Showing {filtered.length} submission{filtered.length !== 1 ? 's' : ''}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-left">
                <th
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-violet-600 whitespace-nowrap text-xs uppercase tracking-wide"
                  onClick={() => toggleSort('timestamp')}
                >
                  Time <SortIcon k="timestamp" />
                </th>
                <th
                  className="px-4 py-3 font-semibold cursor-pointer hover:text-violet-600 whitespace-nowrap text-xs uppercase tracking-wide"
                  onClick={() => toggleSort('submitter_name')}
                >
                  From <SortIcon k="submitter_name" />
                </th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-xs uppercase tracking-wide">Name #1</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-xs uppercase tracking-wide">Name #2</th>
                <th className="px-4 py-3 font-semibold whitespace-nowrap text-xs uppercase tracking-wide">Name #3</th>
                <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide">Advice</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-300">
                    No submissions match your filters.
                  </td>
                </tr>
              )}
              {pageItems.map((s) => (
                <React.Fragment key={s.id}>
                  <tr
                    className={[
                      'border-t border-slate-50 hover:bg-violet-50/40 transition cursor-pointer',
                      s.is_test ? 'opacity-40' : '',
                      expandedId === s.id ? 'bg-violet-50/40' : '',
                    ].join(' ')}
                    onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                  >
                    <td className="px-4 py-3 text-slate-400 whitespace-nowrap text-xs">{formatDate(s.timestamp)}</td>
                    <td className="px-4 py-3 font-medium text-slate-700 whitespace-nowrap">
                      {s.submitter_name}
                      {s.is_test && <span className="ml-1 text-xs text-amber-500">(test)</span>}
                    </td>
                    <td className="px-4 py-3">
                      {s.name_1 ? (
                        <span className={[
                          'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                          s.name_1.is_flagged ? 'bg-amber-100 text-amber-700' : 'bg-violet-100 text-violet-700',
                        ].join(' ')}>
                          {s.name_1.display_name}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {s.name_2 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">
                          {s.name_2.display_name}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {s.name_3 ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-sky-100 text-sky-700">
                          {s.name_3.display_name}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      {s.has_advice ? (
                        <span className="text-slate-500 line-clamp-1 text-xs">{s.advice}</span>
                      ) : (
                        <span className="text-slate-200 text-xs italic">—</span>
                      )}
                      {s.has_advice && (
                        <span className="ml-1 text-violet-400 text-xs">{expandedId === s.id ? '▲' : '▼'}</span>
                      )}
                    </td>
                  </tr>
                  {expandedId === s.id && (
                    <tr className="border-t border-violet-100 bg-violet-50/20">
                      <td colSpan={6} className="px-6 py-4">
                        <div className="space-y-2">
                          {s.has_advice && (
                            <div>
                              <div className="text-xs font-semibold text-violet-600 mb-1 uppercase tracking-wide">Advice</div>
                              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{s.advice}</p>
                            </div>
                          )}
                          {s.parsing_notes && (
                            <div className="mt-2 text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 border border-amber-100">
                              Parsing note: {s.parsing_notes}
                            </div>
                          )}
                          {[s.name_1, s.name_2, s.name_3].some((n) => n && n.raw_name !== n.display_name) && (
                            <div className="text-xs text-slate-400">
                              Raw: {[s.name_1, s.name_2, s.name_3]
                                .filter(Boolean)
                                .filter((n) => n!.raw_name !== n!.display_name)
                                .map((n) => `#${n!.rank}: "${n!.raw_name}"`)
                                .join(' · ')}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-4 py-3 border-t border-slate-50 flex items-center justify-between text-sm text-slate-400">
            <span>
              Page {page} of {totalPages} · {filtered.length} results
            </span>
            <div className="flex gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition"
              >
                ←
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const n = i + 1;
                return (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={[
                      'px-3 py-1 rounded-lg border transition',
                      page === n ? 'bg-violet-600 text-white border-violet-600' : 'border-slate-200 hover:bg-slate-50',
                    ].join(' ')}
                  >
                    {n}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-30 hover:bg-slate-50 transition"
              >
                →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
