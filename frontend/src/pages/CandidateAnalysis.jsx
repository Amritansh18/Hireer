import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Loader2, Sparkles } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { candidateService, errMsg } from '../services/api.js';
import { useData } from '../context/DataContext.jsx';
import { pct } from '../utils/formatters.js';
import { Chips, ErrorNote, Loader, ScoreTrack, toneText } from '../components/ui.jsx';

// llm.py returns failures as normal 200 text, so detect them by prefix.
const LLM_FAILED = /^LLM (is not configured|request failed)/;

/** Minimal renderer for LLM text: headings, bullets, numbered lines, **bold**. */
function InsightText({ text }) {
  const bold = (s) => s.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p));
  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-800">
      {text.split('\n').map((raw, i) => {
        const l = raw.trim();
        if (!l) return null;
        if (/^#{1,4}\s/.test(l)) return <h3 key={i} className="pt-3 text-sm font-bold">{bold(l.replace(/^#+\s/, ''))}</h3>;
        if (/^\d+[.)]\s/.test(l)) return <p key={i} className="pt-3 font-semibold">{bold(l)}</p>;
        if (/^[-*•]\s/.test(l)) return <p key={i} className="pl-4 -indent-3">– {bold(l.replace(/^[-*•]\s/, ''))}</p>;
        return <p key={i}>{bold(l)}</p>;
      })}
    </div>
  );
}

function Insights({ id }) {
  const [state, setState] = useState({ status: 'idle' });
  const run = async () => {
    setState({ status: 'loading' });
    try {
      const r = await candidateService.insight(id);
      const text = String(r?.insight || '').trim();
      if (!text) setState({ status: 'error', message: 'The backend returned an empty insight.' });
      else if (LLM_FAILED.test(text)) setState({ status: 'unavailable', message: text });
      else setState({ status: 'done', text });
    } catch (e) {
      setState({ status: 'error', message: errMsg(e) });
    }
  };
  return (
    <section className="panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold">AI insights</h2>
          <p className="text-xs text-slate-500">Strengths, areas to verify, interview questions and an uncertainty note, drawn only from the resume and job text.</p>
        </div>
        <button className="btn btn-primary" onClick={run} disabled={state.status === 'loading'}>
          {state.status === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          {state.status === 'done' ? 'Regenerate insights' : 'Generate AI insights'}
        </button>
      </div>
      <div className="mt-5">
        {state.status === 'loading' && <p className="text-sm text-slate-500" role="status">Generating insights. This can take up to a minute with a local model.</p>}
        {state.status === 'error' && <ErrorNote message={state.message} />}
        {state.status === 'unavailable' && (
          <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
            <p className="font-semibold">Insights aren't available right now</p>
            <p className="mt-1">{state.message}</p>
            <p className="mt-2 text-xs">The LLM is set up in the backend's .env file (LLM_API_KEY, LLM_BASE_URL, LLM_MODEL), not in this app.</p>
          </div>
        )}
        {state.status === 'done' && (
          <div className="rounded-md border border-slate-200 bg-white p-5">
            <InsightText text={state.text} />
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">AI-generated and can be wrong. Check claims against the original resume.</p>
          </div>
        )}
      </div>
    </section>
  );
}

const Fact = ({ label, value }) => (
  <div><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-0.5 break-words text-sm font-semibold">{value || '—'}</dd></div>
);

const Row = ({ label, value }) => (
  <div>
    <div className="mb-1 flex justify-between text-sm"><span className="text-slate-600">{label}</span><span className="font-semibold">{pct(value)}</span></div>
    <ScoreTrack value={value} />
  </div>
);

export default function CandidateAnalysis() {
  const { candidateId } = useParams();
  const { candidates, loading: listLoading } = useData();
  const { data, loading, error, reload } = useApi(() => candidateService.analysis(candidateId), [candidateId]);

  if (loading || listLoading) return <Loader label="Analysing…" />;
  if (error) return <ErrorNote message={error} onRetry={reload} />;

  const { candidate, match, note } = data;
  // /analysis only returns id and name; email, filename and opening come from the job's candidate list.
  const record = candidates.find((c) => String(c.id) === String(candidate.id));
  const detected = match.resume_skills || [];

  return (
    <>
      <Link to={record ? `/jobs/${record.jobId}` : '/candidates'} className="mb-4 inline-block text-sm text-slate-600 hover:text-ink">
        {record ? record.jobTitle : 'Candidates'}
      </Link>
      <h1 className="text-2xl font-bold tracking-tight">{candidate.name}</h1>

      <dl className="mb-10 mt-5 grid grid-cols-2 gap-x-8 gap-y-4 border-y border-slate-300 bg-white px-5 py-4 md:grid-cols-4">
        <Fact label="Email" value={record?.email} />
        <Fact label="Resume file" value={record?.filename} />
        <Fact label="Candidate ID" value={`#${candidate.id}`} />
        <Fact label="Applying for" value={record?.jobTitle} />
      </dl>

      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <section className="panel">
          <h2 className="text-sm font-bold">Overall match</h2>
          <div className={`my-3 text-6xl font-bold tracking-tight ${toneText(match.match_score)}`}>{pct(match.match_score)}</div>
          <ScoreTrack value={match.match_score} thick />
          <div className="mt-8 space-y-5">
            <Row label="Text similarity (TF-IDF)" value={match.semantic_score} />
            <Row label="Skill overlap" value={match.skill_score} />
          </div>
          <p className="mt-5 text-xs leading-relaxed text-slate-500">Overall is 60% text similarity and 40% skill overlap. {note}</p>
        </section>

        <section className="panel space-y-7">
          <div>
            <h2 className="mb-2 text-sm font-bold">Matched skills <span className="font-normal text-slate-500">({match.matched_skills.length})</span></h2>
            {match.matched_skills.length ? <Chips items={match.matched_skills} tone="match" /> : <p className="text-sm text-slate-500">No required skills were detected in this resume.</p>}
          </div>
          <div>
            <h2 className="mb-2 text-sm font-bold">Not detected <span className="font-normal text-slate-500">({match.missing_skills.length})</span></h2>
            {match.missing_skills.length ? <Chips items={match.missing_skills} tone="missing" /> : <p className="text-sm text-slate-500">Every required skill was detected.</p>}
            <p className="mt-2 text-xs text-slate-500">Detection is keyword-based. A skill listed here may still be on the resume under another name, so verify with the candidate.</p>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-bold">All detected skills <span className="font-normal text-slate-500">({detected.length})</span></h2>
            {detected.length ? <Chips items={detected} /> : <p className="text-sm text-slate-500">No known skills detected.</p>}
          </div>
        </section>
      </div>

      <div className="mt-12"><Insights id={candidate.id} /></div>
    </>
  );
}
