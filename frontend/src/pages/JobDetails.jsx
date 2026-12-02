import { Link, useParams } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { jobService } from '../services/api.js';
import { normCandidate, normJob } from '../utils/formatters.js';
import { Chips, EmptyState, ErrorNote, Loader, PageHead } from '../components/ui.jsx';
import CandidateTable from '../components/CandidateTable.jsx';

export default function JobDetails() {
  const { jobId } = useParams();
  const { data, loading, error, reload } = useApi(async () => {
    const [j, list] = await Promise.all([jobService.get(jobId), jobService.candidates(jobId)]);
    const job = normJob(j);
    const rows = (Array.isArray(list) ? list : []).map((c) => normCandidate(c, job)).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
    return { job, rows };
  }, [jobId]);

  if (loading) return <Loader label="Loading job…" />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;
  const { job, rows } = data;

  return (
    <>
      <Link to="/jobs" className="mb-4 inline-block text-sm text-slate-600 hover:text-ink">Job openings</Link>
      <PageHead title={job.title} sub={`Job #${job.id} · ${rows.length} ${rows.length === 1 ? 'candidate' : 'candidates'}`}>
        <Link to={`/jobs/${job.id}/upload`} className="btn btn-accent"><Upload className="h-4 w-4" /> Upload resume</Link>
      </PageHead>

      <div className="mb-12 grid gap-10 md:grid-cols-[2fr_1fr]">
        <section className="panel">
          <h2 className="mb-2 text-sm font-bold">Description</h2>
          <p className="max-w-prose whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{job.description}</p>
        </section>
        <section className="panel">
          <h2 className="mb-2 text-sm font-bold">Required skills</h2>
          {job.skills.length ? <Chips items={job.skills} /> : <p className="text-sm text-slate-500">None listed.</p>}
        </section>
      </div>

      <h2 className="mb-3 text-sm font-bold">Candidates, highest match first</h2>
      {rows.length ? (
        <CandidateTable rows={rows} />
      ) : (
        <EmptyState title="No resumes for this opening yet" text="Upload a PDF, DOCX or TXT resume to get a match score and skill comparison." action={{ to: `/jobs/${job.id}/upload`, label: 'Upload a resume' }} />
      )}
    </>
  );
}
