import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, FileText, Loader2, UploadCloud, XCircle } from 'lucide-react';
import { useApi } from '../hooks/useApi.js';
import { candidateService, errMsg, jobService } from '../services/api.js';
import { formatSize, pct } from '../utils/formatters.js';
import { ErrorNote, Loader, PageHead, ScoreTrack, toneText, useToast } from '../components/ui.jsx';
import { useData } from '../context/DataContext.jsx';

const OK_EXT = ['pdf', 'docx', 'txt'];
const ext = (n) => n.split('.').pop().toLowerCase();
const keyOf = (f) => `${f.name}|${f.size}|${f.lastModified}`;

export default function ResumeUpload() {
  const { jobId } = useParams();
  const toast = useToast();
  const { reload } = useData();
  const { data: job, loading, error, reload: retry } = useApi(() => jobService.get(jobId), [jobId]);
  // item: { key, file, status: queued | uploading | done | error, progress, result, error }
  const [items, setItems] = useState([]);
  const [over, setOver] = useState(false);
  const [running, setRunning] = useState(false);
  const input = useRef(null);

  const patch = (key, p) => setItems((cur) => cur.map((i) => (i.key === key ? { ...i, ...p } : i)));

  const add = (list) => {
    const files = Array.from(list || []);
    const bad = files.filter((f) => !OK_EXT.includes(ext(f.name)));
    if (bad.length) toast(`Skipped ${bad.length} unsupported ${bad.length === 1 ? 'file' : 'files'}. Use PDF, DOCX or TXT.`, 'err');
    const good = files.filter((f) => OK_EXT.includes(ext(f.name)));
    setItems((cur) => {
      const seen = new Set(cur.map((i) => i.key));
      const fresh = good.filter((f) => !seen.has(keyOf(f))).map((f) => ({ key: keyOf(f), file: f, status: 'queued', progress: 0 }));
      return [...cur, ...fresh];
    });
  };

  // Sequential: one request at a time, because the backend accepts one file per request.
  const run = async () => {
    const queue = items.filter((i) => i.status === 'queued' || i.status === 'error');
    if (!queue.length) return;
    setRunning(true);
    let ok = 0;
    for (const it of queue) {
      patch(it.key, { status: 'uploading', progress: 0, error: null });
      try {
        // Blank name: the backend detects the name from the resume.
        const result = await candidateService.upload(jobId, { name: '', file: it.file }, (p) => patch(it.key, { progress: p }));
        patch(it.key, { status: 'done', result });
        ok += 1;
      } catch (e) {
        patch(it.key, { status: 'error', error: errMsg(e) });
      }
    }
    setRunning(false);
    await reload();
    const failed = queue.length - ok;
    toast(`Analysed ${ok} of ${queue.length} ${queue.length === 1 ? 'resume' : 'resumes'}${failed ? `. ${failed} failed.` : '.'}`, failed ? 'err' : 'ok');
  };

  if (loading) return <Loader />;
  if (error) return <ErrorNote message={error} onRetry={retry} />;

  const pending = items.filter((i) => i.status === 'queued' || i.status === 'error').length;
  const done = items.filter((i) => i.status === 'done').length;

  return (
    <div className="max-w-3xl">
      <Link to={`/jobs/${jobId}`} className="mb-4 inline-block text-sm text-slate-600 hover:text-ink">{job.title}</Link>
      <PageHead title="Upload resumes" sub="Add as many resumes as you like. They are analysed one after another, and each name is detected from the resume itself." />

      <div className="space-y-6">
        <div
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          className={`flex flex-col items-center gap-3 rounded-md border-2 border-dashed px-6 py-12 text-center ${over ? 'border-teal bg-teal-soft' : 'border-slate-300 bg-white'}`}
        >
          <UploadCloud className="h-7 w-7 text-slate-400" />
          <p className="text-sm font-semibold">Drop resumes here</p>
          <p className="text-xs text-slate-500">PDF, DOCX or TXT. Select several at once.</p>
          <button type="button" className="btn btn-line" onClick={() => input.current?.click()} disabled={running}>Browse files</button>
          <input ref={input} type="file" multiple hidden accept=".pdf,.docx,.txt" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
        </div>

        {items.length > 0 && (
          <ul className="divide-y divide-slate-200 border-y border-slate-300 bg-white">
            {items.map((i) => (
              <li key={i.key} className="flex items-center gap-3 px-4 py-3">
                {i.status === 'done' ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  : i.status === 'error' ? <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  : i.status === 'uploading' ? <Loader2 className="h-5 w-5 shrink-0 animate-spin text-teal" />
                  : <FileText className="h-5 w-5 shrink-0 text-slate-400" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{i.status === 'done' ? i.result.name : i.file.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {i.status === 'done' && `${i.file.name} · `}
                    {ext(i.file.name).toUpperCase()} · {formatSize(i.file.size)}
                    {i.status === 'uploading' && (i.progress < 100 ? ` · Uploading ${i.progress}%` : ' · Analysing…')}
                    {i.status === 'queued' && ' · Waiting'}
                  </p>
                  {i.status === 'error' && <p className="text-xs text-rose-700">{i.error}</p>}
                  {i.status === 'uploading' && <ScoreTrack value={i.progress} className="mt-1.5" />}
                </div>
                {i.status === 'done' && (
                  <div className="flex items-center gap-4">
                    <div className="w-28 text-right">
                      <span className={`text-sm font-semibold ${toneText(i.result.match_score)}`}>{pct(i.result.match_score)}</span>
                      <ScoreTrack value={i.result.match_score} className="mt-1" />
                    </div>
                    <Link to={`/candidates/${i.result.id}`} className="btn btn-line !py-1.5">View analysis</Link>
                  </div>
                )}
                {(i.status === 'queued' || i.status === 'error') && !running && (
                  <button className="text-sm text-slate-600 underline" onClick={() => setItems((cur) => cur.filter((x) => x.key !== i.key))}>Remove</button>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button className="btn btn-accent" disabled={!pending || running} onClick={run}>
            {running && <Loader2 className="h-4 w-4 animate-spin" />}
            {running ? 'Analysing…' : pending ? `Upload and analyse ${pending} ${pending === 1 ? 'resume' : 'resumes'}` : 'Upload and analyse'}
          </button>
          {done > 0 && !running && <Link to={`/jobs/${jobId}`} className="btn btn-line">View ranked candidates</Link>}
          {done > 0 && !running && !pending && <button className="btn btn-line" onClick={() => setItems([])}>Clear list</button>}
        </div>
      </div>
    </div>
  );
}
