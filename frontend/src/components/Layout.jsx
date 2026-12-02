import { NavLink, Outlet } from 'react-router-dom';

const LINKS = [
  ['/dashboard', 'Overview'],
  ['/jobs', 'Job openings'],
  ['/candidates', 'Candidates'],
  ['/analysis', 'Resume analysis'],
  ['/analytics', 'Analytics'],
];

function Lens() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="8" stroke="#14181f" strokeWidth="2" />
      <circle cx="11" cy="11" r="3.5" fill="#0b7a75" />
      <path d="M17 17l4.5 4.5" stroke="#14181f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function Layout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-8 px-5">
          <NavLink to="/dashboard" className="flex items-center gap-2 py-4 text-lg font-bold tracking-tight">
            <Lens /> Hireer
          </NavLink>
          <nav className="-mb-px flex flex-1 gap-1 overflow-x-auto" aria-label="Main">
            {LINKS.map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `whitespace-nowrap border-b-2 px-3 py-4 text-sm font-medium ${isActive ? 'border-teal text-ink' : 'border-transparent text-slate-500 hover:text-ink'}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10">
        <Outlet />
      </main>
      <footer className="mx-auto max-w-6xl px-5 pb-10 text-xs text-slate-500">
        Scores are advisory screening aids. A person reviews every resume and makes every hiring decision.
      </footer>
    </div>
  );
}
