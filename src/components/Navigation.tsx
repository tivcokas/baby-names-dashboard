'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/',            label: 'Overview',      icon: '✦' },
  { href: '/submissions', label: 'Submissions',   icon: '☰' },
  { href: '/names',       label: 'Name Explorer', icon: '◈' },
  { href: '/popularity',  label: 'Popularity',    icon: '▲' },
  { href: '/advice',      label: 'Advice',        icon: '❝' },
  { href: '/data-notes',  label: 'Data Notes',    icon: 'ℹ' },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-52 shrink-0 bg-white border-r border-slate-100 min-h-screen py-7 px-3 shadow-sm">
        <div className="px-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-violet-600 flex items-center justify-center text-white text-lg mb-3 shadow-sm">
            ✿
          </div>
          <h1 className="text-slate-800 font-bold text-base leading-tight">Baby Names</h1>
          <p className="text-slate-400 text-xs mt-0.5 font-medium tracking-wide">Dashboard</p>
        </div>
        <nav className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  active
                    ? 'bg-violet-50 text-violet-700 font-semibold'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700',
                ].join(' ')}
              >
                <span className={['text-sm', active ? 'text-violet-500' : 'text-slate-400'].join(' ')}>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto px-3 pt-6">
          <div className="text-xs text-slate-300 leading-relaxed">
            49 real responses<br />from friends &amp; family
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden bg-white border-b border-slate-100 px-4 py-3 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-2 mb-2.5">
          <div className="w-7 h-7 rounded-lg bg-violet-600 flex items-center justify-center text-white text-xs">✿</div>
          <span className="text-slate-800 font-bold text-sm">Baby Names</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto pb-0.5 scrollbar-hide">
          {NAV_ITEMS.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all shrink-0',
                  active
                    ? 'bg-violet-100 text-violet-700 font-semibold'
                    : 'text-slate-500 hover:bg-slate-50',
                ].join(' ')}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}
