'use client';
import { useMemo, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  AreaChart, Area, Cell
} from 'recharts';
import { submissions, nameEntries, nameGroups, stats, findings, timeline } from '@/lib/data';
import { topExactNames, topGroupedNames } from '@/lib/analyze';
import type { NameGroup } from '@/lib/types';

const CHART_COLORS = ['#7c3aed','#6366f1','#0ea5e9','#10b981','#f59e0b','#8b5cf6','#3b82f6','#14b8a6','#f97316','#ec4899'];

function StatCard({ label, value, sub, accent }: { label: string; value: string | number; sub?: string; accent?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className={['text-xl md:text-2xl font-bold tracking-tight', accent ?? 'text-slate-800'].join(' ')}>{value}</div>
      <div className="text-sm font-semibold text-slate-600 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-3 text-sm">
      <div className="font-semibold text-slate-700 mb-1">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ color: p.fill || p.color }} className="flex gap-2">
          <span>{p.name}:</span><span className="font-bold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

function RandomNamePicker() {
  const [picked, setPicked] = useState<NameGroup | null>(null);
  const [spinning, setSpinning] = useState(false);
  const allGroups = useMemo(() => Array.from(nameGroups.values()), []);

  function pick() {
    setSpinning(true);
    setTimeout(() => {
      const idx = Math.floor(Math.random() * allGroups.length);
      setPicked(allGroups[idx]);
      setSpinning(false);
    }, 500);
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div>
          <h2 className="font-semibold text-slate-700 text-base">Random Name Picker</h2>
          <p className="text-xs text-slate-400 mt-0.5">Can't decide? Let fate choose.</p>
        </div>
        <button
          onClick={pick}
          disabled={spinning}
          className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 active:scale-95 transition-all disabled:opacity-60 shadow-sm self-start sm:self-auto whitespace-nowrap"
        >
          {spinning ? 'Picking…' : picked ? 'Pick Again' : 'Pick a Random Name'}
        </button>
      </div>

      {spinning && (
        <div className="bg-violet-50 rounded-xl p-6 border border-violet-100 text-center">
          <div className="text-2xl animate-pulse">✨</div>
          <p className="text-violet-500 text-sm mt-1 font-medium">Choosing a name…</p>
        </div>
      )}

      {picked && !spinning && (
        <div className="bg-gradient-to-br from-violet-50 to-indigo-50 rounded-xl p-5 border border-violet-100">
          <div className="text-3xl font-bold text-violet-800 mb-1">{picked.canonical_name}</div>
          {picked.variants.length > 1 && (
            <div className="text-xs text-violet-400 mb-3">
              also: {picked.variants.filter((v) => v !== picked.canonical_name).join(', ')}
            </div>
          )}
          <div className="flex flex-wrap gap-2 text-sm">
            <span className="bg-white rounded-lg px-3 py-1 shadow-sm border border-slate-100 text-slate-600">
              <span className="font-semibold text-slate-800">{picked.total_count}×</span> suggested
            </span>
            <span className="bg-white rounded-lg px-3 py-1 shadow-sm border border-slate-100 text-slate-600">
              Score: <span className="font-semibold text-violet-700">{picked.weighted_score}</span>
            </span>
            <span className="bg-white rounded-lg px-3 py-1 shadow-sm border border-slate-100 text-slate-500 text-xs">
              by {picked.submitters.slice(0, 3).join(', ')}{picked.submitters.length > 3 ? ` +${picked.submitters.length - 3}` : ''}
            </span>
          </div>
        </div>
      )}

      {!picked && !spinning && (
        <div className="bg-slate-50 rounded-xl p-6 border border-slate-100 text-center text-slate-400 text-sm">
          {allGroups.length} names to choose from
        </div>
      )}
    </div>
  );
}

export default function OverviewPage() {
  const topExact = useMemo(() => topExactNames(nameEntries, 10), []);
  const topGrouped = useMemo(() => topGroupedNames(nameGroups, 10), []);

  const exactChartData = topExact.map((n) => ({
    name: n.display_name,
    '#1': n.rank1,
    '#2': n.rank2,
    '#3': n.rank3,
  }));

  const groupedChartData = topGrouped.map((g) => ({
    name: g.canonical_name,
    count: g.total_count,
  }));

  const timelineData = timeline.map((t) => ({
    date: new Date(t.date).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
    submissions: t.count,
    cumulative: t.cumulative,
  }));

  const letterData = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of nameEntries.filter((e) => !e.is_test && !e.is_flagged)) {
      const l = e.display_name[0]?.toUpperCase() ?? '?';
      map.set(l, (map.get(l) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([letter, count]) => ({ letter, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, []);

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight">Baby Names</h1>
        <p className="text-slate-400 mt-1 text-sm">
          {stats.real_submissions} responses collected{' '}
          {new Date(stats.date_range.earliest).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })} –{' '}
          {new Date(stats.date_range.latest).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard label="Responses" value={stats.real_submissions} sub={`+${stats.test_submissions} test`} accent="text-violet-700" />
        <StatCard label="Unique Names" value={stats.total_unique_exact_names} sub="exact spellings" />
        <StatCard label="Name Groups" value={stats.total_unique_groups} sub="after grouping variants" />
        <StatCard label="Advice Given" value={stats.total_advice_messages} sub={`of ${stats.real_submissions} responses`} />
        <StatCard
          label="Top Exact"
          value={stats.most_popular_exact.name}
          sub={`${stats.most_popular_exact.count}× suggested`}
          accent="text-violet-700"
        />
        <StatCard
          label="Top Grouped"
          value={stats.most_popular_group.name}
          sub={`${stats.most_popular_group.count}× in group`}
          accent="text-indigo-700"
        />
      </div>

      {/* Random Name Picker */}
      <RandomNamePicker />

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-semibold text-slate-600 mb-4 text-xs uppercase tracking-widest">Top 10 — Exact Spelling</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={exactChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} width={70} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="#1" stackId="a" fill="#7c3aed" name="#1 choice" />
              <Bar dataKey="#2" stackId="a" fill="#a78bfa" name="#2 choice" />
              <Bar dataKey="#3" stackId="a" fill="#ddd6fe" name="#3 choice" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-semibold text-slate-600 mb-4 text-xs uppercase tracking-widest">Top 10 — Grouped Variants</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={groupedChartData} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} width={70} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Count" radius={[0, 4, 4, 0]}>
                {groupedChartData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Timeline + First letter */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-semibold text-slate-600 mb-4 text-xs uppercase tracking-widest">Submissions Over Time</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={timelineData}>
              <defs>
                <linearGradient id="gradCum" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="cumulative" name="Total" stroke="#7c3aed" fill="url(#gradCum)" strokeWidth={2} />
              <Bar dataKey="submissions" name="That day" fill="#c4b5fd" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
          <h2 className="font-semibold text-slate-600 mb-4 text-xs uppercase tracking-widest">Top First Letters</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={letterData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="letter" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" name="Names" radius={[4, 4, 0, 0]}>
                {letterData.map((_, i) => (
                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Interesting Findings */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <h2 className="font-semibold text-slate-600 mb-4 text-xs uppercase tracking-widest">Interesting Findings</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {findings.map((f, i) => (
            <div key={i} className="bg-slate-50 rounded-xl p-4 border border-slate-100 hover:border-violet-200 transition-colors">
              <div className="font-semibold text-violet-600 text-sm mb-1">{f.label}</div>
              <div className="text-slate-500 text-sm leading-relaxed">{f.detail}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
