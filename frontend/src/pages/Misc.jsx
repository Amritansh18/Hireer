import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import { EmptyState, ErrorNote, Loader, PageHead } from '../components/ui.jsx';
import CandidateTable from '../components/CandidateTable.jsx';

export function AllCandidates() {
  const { jobs, candidates, loading, error, reload } = useData();
  const [jobId, setJobId] = useState('all');
  if (loading) return <Loader label="Loading candidates…" />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;
  const rows = candidates.filter((c) => jobId === 'all' || String(c.jobId) === jobId).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  return (
    <>
      <PageHead title="Candidates" sub="Every analysed resume, highest match first.">
        {!!jobs.length && (
          <select aria-label="Filter by opening" className="field !w-auto" value={jobId} onChange={(e) => setJobId(e.target.value)}>
            <option value="all">All openings</option>
            {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        )}
      </PageHead>
      {rows.length ? <CandidateTable rows={rows} showJob /> : <EmptyState title="No candidates yet" text="Upload a resume against a job opening to see it here." action={{ to: jobs.length ? '/analysis' : '/jobs/create', label: jobs.length ? 'Upload a resume' : 'Create a job opening' }} />}
    </>
  );
}

export function ResumeAnalysisHub() {
  const { jobs, loading, error, reload } = useData();
  if (loading) return <Loader />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;
  return (
    <>
      <PageHead title="Resume analysis" sub="Choose the opening a resume should be scored against, then upload it." />
      {!jobs.length ? (
        <EmptyState title="Create an opening first" text="Resumes are always scored against a specific job description." action={{ to: '/jobs/create', label: 'Create a job opening' }} />
      ) : (
        <ul className="divide-y divide-slate-200 border-y border-slate-300 bg-white">
          {jobs.map((j) => (
            <li key={j.id} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold">{j.title}</p>
                <p className="text-xs text-slate-500">{j.candidateCount} resumes so far</p>
              </div>
              <Link to={`/jobs/${j.id}/upload`} className="btn btn-line"><Upload className="h-4 w-4" /> Upload resume</Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
