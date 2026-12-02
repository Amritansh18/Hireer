import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { Chips, EmptyState, ErrorNote, Loader, PageHead } from '../components/ui.jsx';

export default function Jobs() {
  const { jobs, loading, error, reload } = useData();
  const [q, setQ] = useState('');
  if (loading) return <Loader label="Loading job openings…" />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;

  const term = q.trim().toLowerCase();
  const shown = jobs.filter((j) => !term || j.title.toLowerCase().includes(term) || j.skills.some((s) => s.toLowerCase().includes(term)));

  return (
    <>
      <PageHead title="Job openings" sub="Each opening holds its own description, required skills and ranked candidates.">
        <Link to="/jobs/create" className="btn btn-accent"><Plus className="h-4 w-4" /> Create new job</Link>
      </PageHead>
      {!jobs.length ? (
        <EmptyState title="No job openings yet" text="Add the role, its description and the skills you need. Then upload resumes against it." action={{ to: '/jobs/create', label: 'Create a job opening' }} />
      ) : (
        <>
          <label className="relative mb-6 block max-w-sm">
            <span className="sr-only">Filter openings</span>
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input className="field pl-9" placeholder="Filter by title or skill" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {!shown.length ? (
            <p className="py-8 text-sm text-slate-600">No openings match “{q}”.</p>
          ) : (
            <ul className="divide-y divide-slate-200 border-y border-slate-300 bg-white">
              {shown.map((j) => (
                <li key={j.id}>
                  <Link to={`/jobs/${j.id}`} className="grid gap-3 px-5 py-5 hover:bg-slate-50 md:grid-cols-[1fr_auto] md:items-center">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-3">
                        <h2 className="truncate text-base font-bold">{j.title}</h2>
                        <span className="text-xs text-slate-500">Job #{j.id}</span>
                      </div>
                      <div className="mt-2">{j.skills.length ? <Chips items={j.skills} max={8} /> : <span className="text-xs text-slate-500">No required skills listed</span>}</div>
                    </div>
                    <div className="text-sm md:text-right"><span className="text-2xl font-bold">{j.candidateCount}</span> <span className="text-slate-500">{j.candidateCount === 1 ? 'candidate' : 'candidates'}</span></div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
