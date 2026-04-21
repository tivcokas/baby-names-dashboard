'use client';
import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, Legend
} from 'recharts';
import { nameEntries, nameGroups } from '@/lib/data';
import {
  topExactNames, topGroupedNames, topWeightedNames, topFirstChoiceNames, getExactNameCounts
} from '@/lib/analyze';
import type { PopularityMode } from '@/lib/types';

const CHART_COLORS = ['#7c3aed','#6366f1','#0ea5e9','#10b981','#f59e0b','#8b5cf6','#3b82f6','#14b8a6','#f97316','#ec4899','#84cc16','#06b6d4','#a78bfa','#34d399','#fbbf24'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-3 text-sm max-w-xs">
      <div className="font-semibold text-slate-700 mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.fill || p.color }} className="flex justify-between gap-4">
          <span>{p.name}</span><span className="font-bold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

type TabMode = 'exact' | 'grouped' | 'weighted' | 'firstchoice' | 'stacked';

export default function PopularityPage() {
  const [tab, setTab] = useState<TabMode>('exact');
  const [limit, setLimit] = useState(20);

  const exactCounts = useMemo(() => topExactNames(nameEntries, limit), [limit]);
  const groupedCounts = useMemo(() => topGroupedNames(nameGroups, limit), [limit]);
  const weightedCounts = useMemo(() => topWeightedNames(nameEntries, limit), [limit]);
  const firstChoiceCounts = useMemo(() => topFirstChoiceNames(nameEntries, limit), [limit]);
  const allExact = useMemo(() => getExactNameCounts(nameEntries), []);

  const exactChartData = exactCounts.map((n) => ({ name: n.display_name, Count: n.count }));
  const groupedChartData = groupedCounts.map((g) => ({ name: g.canonical_name, Count: g.total_count }));
  const weightedChartData = weightedCounts.map((n) => ({ name: n.display_name, Score: n.weighted_score, Count: n.count }));
  const firstChoiceData = firstChoiceCounts.map((n) => ({ name: n.display_name, '#1 Votes': n.rank1 }));

  const stackedData = allExact.slice(0, limit).map((n) => ({
    name: n.display_name,
    '#1 (3pts)': n.rank1,
    '#2 (2pts)': n.rank2,
    '#3 (1pt)': n.rank3,
  }));

  const TABS: Array<{ key: TabMode; label: string; desc: string }> = [
    { key: 'exact', label: 'Raw Count', desc: 'Total times each exact spelling appeared' },
    { key: 'grouped', label: 'Grouped', desc: 'Total per name group (all variant spellings combined)' },
    { key: 'weighted', label: 'Weighted Score', desc: '#1=3pts · #2=2pts · #3=1pt' },
    { key: 'firstchoice', label: 'First Choice', desc: "Only counts appearances as someone's #1 pick" },
    { key: 'stacked', label: 'Rank Breakdown', desc: 'Side-by-side rank distribution per name' },
  ];

  const chartData =
    tab === 'exact' ? exactChartData :
    tab === 'grouped' ? groupedChartData :
    tab === 'weighted' ? weightedChartData :
    tab === 'firstchoice' ? firstChoiceData : stackedData;

  const dataKey =
    tab === 'weighted' ? 'Score' :
    tab === 'firstchoice' ? '#1 Votes' : 'Count';

  const chartHeight = Math.max(280, (chartData.length * 28) + 40);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Popularity Analysis</h1>
        <p className="text-slate-400 mt-1 text-sm">Compare names across different ranking methods</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={[
              'px-4 py-2 rounded-xl text-sm font-medium transition',
              tab === t.key
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-white text-slate-500 border border-slate-200 hover:border-violet-300 hover:text-violet-600',
            ].join(' ')}
          >
            {t.label}
          </button>
        ))}
        <select
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          className="ml-auto px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none"
        >
          <option value={10}>Top 10</option>
          <option value={15}>Top 15</option>
          <option value={20}>Top 20</option>
          <option value={999}>All</option>
        </select>
      </div>

      {/* Description */}
      <div className="bg-violet-50 rounded-xl px-4 py-2.5 text-sm text-violet-600 border border-violet-100 font-medium">
        {TABS.find((t) => t.key === tab)?.desc}
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <ResponsiveContainer width="100%" height={chartHeight}>
          <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 30, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} width={80} />
            <Tooltip content={<CustomTooltip />} />

            {tab === 'stacked' ? (
              <>
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="#1 (3pts)" stackId="a" fill="#7c3aed" />
                <Bar dataKey="#2 (2pts)" stackId="a" fill="#a78bfa" />
                <Bar dataKey="#3 (1pt)" stackId="a" fill="#ddd6fe" radius={[0, 4, 4, 0]} />
              </>
            ) : tab === 'weighted' ? (
              <>
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="Score" name="Weighted Score" radius={[0, 4, 4, 0]}>
                  {chartData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Bar>
                <Bar dataKey="Count" name="Raw Count" fill="#e2e8f0" radius={[0, 4, 4, 0]} />
              </>
            ) : (
              <Bar dataKey={dataKey} radius={[0, 4, 4, 0]}>
                {chartData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-left">
                <th className="px-4 py-3 font-semibold w-8 text-xs uppercase tracking-wide">#</th>
                <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide">Name</th>
                {tab === 'grouped' && <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide">Variants</th>}
                <th className="px-4 py-3 font-semibold text-center text-xs uppercase tracking-wide">#1</th>
                <th className="px-4 py-3 font-semibold text-center text-xs uppercase tracking-wide">#2</th>
                <th className="px-4 py-3 font-semibold text-center text-xs uppercase tracking-wide">#3</th>
                <th className="px-4 py-3 font-semibold text-center text-xs uppercase tracking-wide">Total</th>
                <th className="px-4 py-3 font-semibold text-center text-xs uppercase tracking-wide">Score</th>
                <th className="px-4 py-3 font-semibold text-xs uppercase tracking-wide">Suggested by</th>
              </tr>
            </thead>
            <tbody>
              {tab === 'grouped' ? (
                groupedCounts.map((g, i) => (
                  <tr key={g.group_key} className="border-t border-slate-50 hover:bg-violet-50/30">
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{i + 1}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{g.canonical_name}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {g.variants.map((v) => (
                          <span key={v} className="text-xs px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">
                            {v}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-center text-violet-600 font-medium">{g.rank_breakdown.rank1 || '—'}</td>
                    <td className="px-4 py-2.5 text-center text-indigo-600 font-medium">{g.rank_breakdown.rank2 || '—'}</td>
                    <td className="px-4 py-2.5 text-center text-sky-600 font-medium">{g.rank_breakdown.rank3 || '—'}</td>
                    <td className="px-4 py-2.5 text-center font-bold text-slate-700">{g.total_count}</td>
                    <td className="px-4 py-2.5 text-center text-amber-500 font-medium">{g.weighted_score}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">
                      {g.submitters.slice(0, 4).join(', ')}{g.submitters.length > 4 ? ` +${g.submitters.length - 4}` : ''}
                    </td>
                  </tr>
                ))
              ) : (
                (tab === 'weighted' ? weightedCounts : tab === 'firstchoice' ? firstChoiceCounts : exactCounts).map((n, i) => (
                  <tr key={n.display_name} className="border-t border-slate-50 hover:bg-violet-50/30">
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{i + 1}</td>
                    <td className="px-4 py-2.5 font-semibold text-slate-800">{n.display_name}</td>
                    <td className="px-4 py-2.5 text-center text-violet-600 font-medium">{n.rank1 || '—'}</td>
                    <td className="px-4 py-2.5 text-center text-indigo-600 font-medium">{n.rank2 || '—'}</td>
                    <td className="px-4 py-2.5 text-center text-sky-600 font-medium">{n.rank3 || '—'}</td>
                    <td className="px-4 py-2.5 text-center font-bold text-slate-700">{n.count}</td>
                    <td className="px-4 py-2.5 text-center text-amber-500 font-medium">{n.weighted_score}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">
                      {n.submitters.slice(0, 4).join(', ')}{n.submitters.length > 4 ? ` +${n.submitters.length - 4}` : ''}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
