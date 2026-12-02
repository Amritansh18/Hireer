import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, X } from 'lucide-react';
import { PageHead, useToast } from '../components/ui.jsx';
import { errMsg, jobService } from '../services/api.js';
import { useData } from '../context/DataContext.jsx';

export default function CreateJob() {
  const nav = useNavigate();
  const toast = useToast();
  const { reload } = useData();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skills, setSkills] = useState([]);
  const [draft, setDraft] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const addSkills = (raw) => {
    const incoming = raw.split(',').map((s) => s.trim()).filter(Boolean);
    setSkills((cur) => [...cur, ...incoming.filter((s) => !cur.some((c) => c.toLowerCase() === s.toLowerCase()))]);
    setDraft('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const final = draft.trim() ? [...skills, ...draft.split(',').map((s) => s.trim()).filter(Boolean)] : skills;
    const errs = {};
    if (title.trim().length < 2) errs.title = 'Enter a job title of at least 2 characters.';
    if (description.trim().length < 20) errs.description = 'Describe the role in at least 20 characters.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const job = await jobService.create({ title: title.trim(), description: description.trim(), required_skills: [...new Set(final)] });
      toast(`Created “${job.title}”.`);
      await reload();
      nav(`/jobs/${job.id}`);
    } catch (err) {
      toast(errMsg(err), 'err');
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="max-w-2xl">
      <PageHead title="Create job opening" sub="The description and required skills drive every match score for this role." />
      <div className="space-y-6">
        <div>
          <label className="label" htmlFor="t">Job title</label>
          <input id="t" className="field" placeholder="AI Development Intern" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!errors.title} />
          {errors.title && <p className="mt-1 text-xs text-rose-700">{errors.title}</p>}
        </div>
        <div>
          <label className="label" htmlFor="d">Job description</label>
          <textarea id="d" rows={7} className="field" placeholder="What will this person do, and what experience matters?" value={description} onChange={(e) => setDescription(e.target.value)} aria-invalid={!!errors.description} />
          {errors.description && <p className="mt-1 text-xs text-rose-700">{errors.description}</p>}
        </div>
        <div>
          <label className="label" htmlFor="s">Required skills</label>
          <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-slate-300 bg-white p-2 focus-within:border-teal focus-within:ring-2 focus-within:ring-teal/20">
            {skills.map((s) => (
              <span key={s} className="inline-flex items-center gap-1 rounded bg-teal-soft px-2 py-0.5 text-xs font-medium text-teal-dark">
                {s}
                <button type="button" aria-label={`Remove ${s}`} onClick={() => setSkills(skills.filter((x) => x !== s))}><X className="h-3 w-3" /></button>
              </span>
            ))}
            <input
              id="s"
              className="min-w-[10rem] flex-1 border-0 bg-transparent px-1 py-1 text-sm focus:outline-none"
              placeholder={skills.length ? 'Add another' : 'Python, SQL, APIs'}
              value={draft}
              onChange={(e) => (e.target.value.includes(',') ? addSkills(e.target.value) : setDraft(e.target.value))}
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); if (draft.trim()) addSkills(draft); }
                if (e.key === 'Backspace' && !draft && skills.length) setSkills(skills.slice(0, -1));
              }}
              onBlur={() => draft.trim() && addSkills(draft)}
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">Separate with commas or press Enter. Skills are matched against resume text.</p>
        </div>
        <button className="btn btn-accent" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Create job opening
        </button>
      </div>
    </form>
  );
}
