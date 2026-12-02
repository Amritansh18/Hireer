import { useData } from '../context/DataContext.jsx';
import { EmptyState, ErrorNote, Loader, PageHead, ScoreCell } from '../components/ui.jsx';
import { ByJobChart, ScoreDistribution, TopSkills } from '../components/charts.jsx';
import { Figures } from './Dashboard.jsx';
import { avg, pct } from '../utils/formatters.js';

export default function Analytics() {
  const { jobs, candidates, loading, error, reload } = useData();
  if (loading) return <Loader label="Calculating analytics…" />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;
  if (!candidates.length) return (
    <>
      <PageHead title="Analytics" />
      <EmptyState title="Nothing to analyse yet" text="Analytics are calculated from your jobs and uploaded resumes." action={{ to: jobs.length ? '/analysis' : '/jobs/create', label: jobs.length ? 'Upload resumes' : 'Create a job opening' }} />
    </>
  );

  const scored = candidates.filter((c) => c.score != null);
  const byJob = jobs.filter((j) => j.candidateCount).map((j) => ({ ...j, mean: avg(scored.filter((c) => c.jobId === j.id).map((c) => c.score)) }));

  return (
    <>
      <PageHead title="Analytics" sub="Calculated in the browser from your jobs and candidates. The backend has no analytics endpoint." />
      <Figures items={[
        ['Job openings', jobs.length],
        ['Candidates', candidates.length],
        ['Average match', pct(avg(scored.map((c) => c.score)))],
        ['Average skill overlap', pct(avg(candidates.filter((c) => c.skillScore != null).map((c) => c.skillScore)))],
      ]} />
      <div className="grid gap-12 lg:grid-cols-2">
        <ScoreDistribution candidates={candidates} />
        <ByJobChart jobs={jobs} />
        <TopSkills candidates={candidates} />
        <section className="panel">
          <h2 className="text-sm font-bold">Average match by opening</h2>
          <p className="mb-2 text-xs text-slate-500">Only openings with resumes</p>
          <ul className="divide-y divide-slate-200">
            {byJob.map((j) => (
              <li key={j.id} className="flex items-center justify-between gap-4 py-3">
                <span className="min-w-0 truncate text-sm font-semibold">{j.title}<span className="ml-2 font-normal text-slate-500">{j.candidateCount}</span></span>
                <ScoreCell value={j.mean} width="w-44" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
