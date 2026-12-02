import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { EmptyState, ErrorNote, Loader, PageHead, ScoreCell } from '../components/ui.jsx';
import { ByJobChart, ScoreDistribution } from '../components/charts.jsx';
import { avg, pct, REVIEW_BELOW } from '../utils/formatters.js';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export const Figures = ({ items }) => (
  <dl className="mb-10 grid grid-cols-2 border-y border-slate-300 bg-white lg:grid-cols-4">
    {items.map(([label, value, hint], i) => (
      <div key={label} className={`px-5 py-5 ${i ? 'lg:border-l lg:border-slate-200' : ''} ${i % 2 ? 'border-l border-slate-200' : ''}`}>
        <dt className="text-xs font-medium text-slate-500">{label}</dt>
        <dd className="mt-1 text-3xl font-bold">{value}</dd>
        {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      </div>
    ))}
  </dl>
);

export default function Dashboard() {
  const { jobs, candidates, loading, error, reload } = useData();
  if (loading) return <Loader label="Loading your workspace…" />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;

  const scored = candidates.filter((c) => c.score != null);
  const mean = avg(scored.map((c) => c.score));
  const review = scored.filter((c) => c.score < REVIEW_BELOW).length;
  const top = [...scored].sort((a, b) => b.score - a.score).slice(0, 8);

  return (
    <>
      <PageHead title={`${greeting()}.`} sub="Here is where your screening stands. Scores help you prioritise reading; they never decide for you.">
        <Link to="/jobs/create" className="btn btn-accent"><Plus className="h-4 w-4" /> New job opening</Link>
      </PageHead>

      <Figures items={[
        ['Job openings', jobs.length],
        ['Candidates analysed', candidates.length],
        ['Average match score', pct(mean)],
        ['Needs a closer look', review, `Overall match under ${REVIEW_BELOW}%`],
      ]} />

      {!jobs.length ? (
        <EmptyState title="No job openings yet" text="Create an opening, then upload resumes to see ranked matches here." action={{ to: '/jobs/create', label: 'Create a job opening' }} />
      ) : (
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <section className="panel">
            <h2 className="text-sm font-bold">Strongest matches</h2>
            <p className="mb-2 text-xs text-slate-500">Across all openings, highest overall match first</p>
            {!top.length ? (
              <p className="py-8 text-sm text-slate-600">No resumes uploaded yet. Open a job and upload resumes to see rankings.</p>
            ) : (
              <ol className="divide-y divide-slate-200">
                {top.map((c, i) => (
                  <li key={c.id}>
                    <Link to={`/candidates/${c.id}`} className="flex items-center gap-4 py-3 hover:bg-white">
                      <span className="w-5 text-sm text-slate-400">{i + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{c.name}</span>
                        <span className="block truncate text-xs text-slate-500">{c.jobTitle}</span>
                      </span>
                      <ScoreCell value={c.score} width="w-44" />
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="panel">
            <h2 className="text-sm font-bold">Recent openings</h2>
            <p className="mb-2 text-xs text-slate-500">Newest first</p>
            <ul className="divide-y divide-slate-200">
              {jobs.slice(0, 6).map((j) => (
                <li key={j.id}>
                  <Link to={`/jobs/${j.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-white">
                    <span className="truncate text-sm font-semibold">{j.title}</span>
                    <span className="shrink-0 text-xs text-slate-500">{j.candidateCount} {j.candidateCount === 1 ? 'resume' : 'resumes'}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/jobs" className="mt-3 inline-block text-sm font-semibold text-teal hover:underline">All openings</Link>
          </section>

          <ScoreDistribution candidates={candidates} />
          <ByJobChart jobs={jobs} />
        </div>
      )}
    </>
  );
}
