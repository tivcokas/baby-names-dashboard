'use client';
import { useState, useMemo } from 'react';
import { nameEntries, nameGroups, submissions } from '@/lib/data';
import { getExactNameCounts } from '@/lib/analyze';
import type { NameGroup } from '@/lib/types';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function NamesPage() {
  const [search, setSearch] = useState('');
  const [letterFilter, setLetterFilter] = useState('');
  const [viewMode, setViewMode] = useState<'grouped' | 'exact'>('grouped');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [rankFilter, setRankFilter] = useState<0 | 1 | 2 | 3>(0);

  const exactCounts = useMemo(() => getExactNameCounts(nameEntries), []);

  const groupedData = useMemo(() => {
    let data = Array.from(nameGroups.values()).sort((a, b) => b.total_count - a.total_count);
    if (search) {
      const q = search.toLowerCase();
      data = data.filter(
        (g) =>
          g.canonical_name.toLowerCase().includes(q) ||
          g.variants.some((v) => v.toLowerCase().includes(q))
      );
    }
    if (letterFilter) {
      data = data.filter((g) => g.canonical_name[0]?.toUpperCase() === letterFilter);
    }
    if (rankFilter) {
      data = data.filter((g) => g.entries.some((e) => e.rank === rankFilter));
    }
    return data;
  }, [search, letterFilter, rankFilter]);

  const exactData = useMemo(() => {
    let data = exactCounts;
    if (search) {
      const q = search.toLowerCase();
      data = data.filter((n) => n.display_name.toLowerCase().includes(q));
    }
    if (letterFilter) {
      data = data.filter((n) => n.display_name[0]?.toUpperCase() === letterFilter);
    }
    if (rankFilter) {
      if (rankFilter === 1) data = data.filter((n) => n.rank1 > 0);
      if (rankFilter === 2) data = data.filter((n) => n.rank2 > 0);
      if (rankFilter === 3) data = data.filter((n) => n.rank3 > 0);
    }
    return data;
  }, [search, letterFilter, rankFilter, exactCounts]);

  const selectedGroupData = selectedGroup ? nameGroups.get(selectedGroup) : null;

  function getAdviceForGroup(group: NameGroup): string[] {
    return group.submitters
      .map((s) => submissions.find((sub) => sub.submitter_name === s && sub.has_advice)?.advice)
      .filter((a): a is string => Boolean(a));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Name Explorer</h1>
        <p className="text-slate-400 mt-1 text-sm">Browse all suggested names, see who suggested them and when</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            placeholder="Search names…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-48 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-violet-300 focus:border-violet-300"
          />
          <div className="flex gap-0 rounded-lg border border-slate-200 overflow-hidden text-sm">
            {([['grouped', 'Grouped'], ['exact', 'Exact']] as const).map(([val, label]) => (
              <button
                key={val}
                onClick={() => setViewMode(val)}
                className={[
                  'px-4 py-2 transition text-sm font-medium',
                  viewMode === val ? 'bg-violet-600 text-white' : 'hover:bg-slate-50 text-slate-600',
                ].join(' ')}
              >
                {label}
              </button>
            ))}
          </div>
          <select
            value={rankFilter}
            onChange={(e) => setRankFilter(Number(e.target.value) as any)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:ring-2 focus:ring-violet-300"
          >
            <option value={0}>Any rank</option>
            <option value={1}>#1 choice only</option>
            <option value={2}>#2 choice only</option>
            <option value={3}>#3 choice only</option>
          </select>
          {(search || letterFilter || rankFilter > 0) && (
            <button
              onClick={() => { setSearch(''); setLetterFilter(''); setRankFilter(0); }}
              className="px-3 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              ✕ Reset
            </button>
          )}
        </div>

        {/* Alphabet filter */}
        <div className="flex flex-wrap gap-1">
          {ALPHABET.map((l) => (
            <button
              key={l}
              onClick={() => setLetterFilter(letterFilter === l ? '' : l)}
              className={[
                'w-7 h-7 text-xs font-medium rounded-md transition',
                letterFilter === l
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-500 hover:bg-violet-100 hover:text-violet-700',
              ].join(' ')}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Name grid */}
        <div className="flex-1 min-w-0">
          <div className="text-xs text-slate-400 mb-3 uppercase tracking-wide font-medium">
            {viewMode === 'grouped' ? groupedData.length : exactData.length} names shown
          </div>

          {viewMode === 'grouped' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
              {groupedData.map((g) => (
                <button
                  key={g.group_key}
                  onClick={() => setSelectedGroup(selectedGroup === g.group_key ? null : g.group_key)}
                  className={[
                    'text-left p-3.5 rounded-xl border transition hover:shadow-sm',
                    selectedGroup === g.group_key
                      ? 'border-violet-300 bg-violet-50 shadow-sm'
                      : 'border-slate-100 bg-white hover:border-violet-200',
                  ].join(' ')}
                >
                  <div className="font-semibold text-slate-800 text-sm">{g.canonical_name}</div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xs text-violet-600 font-bold">{g.total_count}×</span>
                    <span className="text-xs text-slate-300">·</span>
                    <span className="text-xs text-amber-500 font-medium">{g.weighted_score}pts</span>
                  </div>
                  <div className="mt-1.5 flex gap-1 flex-wrap">
                    {g.rank_breakdown.rank1 > 0 && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700">#{1}:{g.rank_breakdown.rank1}</span>
                    )}
                    {g.rank_breakdown.rank2 > 0 && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">#{2}:{g.rank_breakdown.rank2}</span>
                    )}
                    {g.rank_breakdown.rank3 > 0 && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-sky-100 text-sky-700">#{3}:{g.rank_breakdown.rank3}</span>
                    )}
                  </div>
                  {g.variants.length > 1 && (
                    <div className="mt-1.5 text-xs text-slate-400 truncate">
                      {g.variants.filter((v) => v !== g.canonical_name).join(', ')}
                    </div>
                  )}
                </button>
              ))}
              {groupedData.length === 0 && (
                <div className="col-span-full text-center py-10 text-slate-300">No names match your filters.</div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
              {exactData.map((n) => (
                <div key={n.display_name} className="p-3.5 rounded-xl border border-slate-100 bg-white">
                  <div className="font-semibold text-slate-800 text-sm">{n.display_name}</div>
                  <div className="text-xs text-violet-600 font-bold mt-0.5">{n.count}×</div>
                  <div className="mt-1.5 flex gap-1 flex-wrap">
                    {n.rank1 > 0 && <span className="text-xs px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700">#{1}:{n.rank1}</span>}
                    {n.rank2 > 0 && <span className="text-xs px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">#{2}:{n.rank2}</span>}
                    {n.rank3 > 0 && <span className="text-xs px-1.5 py-0.5 rounded-full bg-sky-100 text-sky-700">#{3}:{n.rank3}</span>}
                  </div>
                  <div className="mt-1.5 text-xs text-slate-400 line-clamp-1">
                    {n.submitters.slice(0, 3).join(', ')}{n.submitters.length > 3 ? ` +${n.submitters.length - 3}` : ''}
                  </div>
                </div>
              ))}
              {exactData.length === 0 && (
                <div className="col-span-full text-center py-10 text-slate-300">No names match your filters.</div>
              )}
            </div>
          )}
        </div>

        {/* Detail panel */}
        {selectedGroupData && (
          <div className="lg:w-76 lg:shrink-0 w-full">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 lg:sticky lg:top-8 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">{selectedGroupData.canonical_name}</h2>
                  <p className="text-sm text-violet-600 font-medium">{selectedGroupData.total_count} total suggestions</p>
                </div>
                <button onClick={() => setSelectedGroup(null)} className="text-slate-300 hover:text-slate-500 text-lg leading-none">✕</button>
              </div>

              {/* Rank breakdown */}
              <div className="grid grid-cols-3 gap-2 text-center">
                {([
                  ['#1', selectedGroupData.rank_breakdown.rank1, 'bg-violet-50 text-violet-700'],
                  ['#2', selectedGroupData.rank_breakdown.rank2, 'bg-indigo-50 text-indigo-700'],
                  ['#3', selectedGroupData.rank_breakdown.rank3, 'bg-sky-50 text-sky-700'],
                ] as const).map(([label, count, cls]) => (
                  <div key={label} className={['rounded-xl p-2.5', cls].join(' ')}>
                    <div className="text-lg font-bold">{count}</div>
                    <div className="text-xs font-medium">{label} choice</div>
                  </div>
                ))}
              </div>

              {/* Weighted score */}
              <div className="bg-amber-50 rounded-xl p-3 text-center border border-amber-100">
                <div className="text-2xl font-bold text-amber-600">{selectedGroupData.weighted_score}</div>
                <div className="text-xs text-amber-500 mt-0.5">weighted score (#1=3, #2=2, #3=1)</div>
              </div>

              {/* Spellings */}
              {selectedGroupData.variants.length > 1 && (
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Spellings used</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedGroupData.variants.map((v) => (
                      <span key={v} className="px-2 py-1 rounded-lg text-xs bg-slate-100 text-slate-600 font-medium">
                        {v} ({selectedGroupData.exact_counts[v] ?? 0})
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested by */}
              <div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Suggested by ({selectedGroupData.submitters.length})
                </div>
                <div className="space-y-1.5">
                  {selectedGroupData.entries.map((e) => (
                    <div key={e.id} className="flex items-center gap-2 text-sm">
                      <span className={[
                        'text-xs px-1.5 py-0.5 rounded-full font-medium',
                        e.rank === 1 ? 'bg-violet-100 text-violet-700' :
                        e.rank === 2 ? 'bg-indigo-100 text-indigo-700' :
                        'bg-sky-100 text-sky-700',
                      ].join(' ')}>#{e.rank}</span>
                      <span className="text-slate-700">{e.submitter_name}</span>
                      {e.display_name !== selectedGroupData.canonical_name && (
                        <span className="text-slate-400 text-xs italic">({e.display_name})</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Advice from people who suggested this name */}
              {(() => {
                const advices = getAdviceForGroup(selectedGroupData);
                return advices.length > 0 ? (
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Advice from suggesters
                    </div>
                    <div className="space-y-2">
                      {advices.map((a, i) => (
                        <blockquote key={i} className="text-xs text-slate-500 italic border-l-2 border-violet-200 pl-3 leading-relaxed">
                          "{a.slice(0, 150)}{a.length > 150 ? '…' : ''}"
                        </blockquote>
                      ))}
                    </div>
                  </div>
                ) : null;
              })()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
