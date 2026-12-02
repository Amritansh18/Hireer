const num = (v) => (v === undefined || v === null || v === '' || Number.isNaN(Number(v)) ? null : Number(v));

export const pct = (v) => (num(v) === null ? '—' : `${num(v).toFixed(1)}%`);
export const formatSize = (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`);
export const skillList = (s) => (Array.isArray(s) ? s : typeof s === 'string' ? s.split(',') : []).map((x) => String(x).trim()).filter(Boolean);
export const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

// Backend (JobOut) returns required_skills as a comma-separated string and no created_at.
export const normJob = (j) => ({ id: j.id, title: j.title, description: j.description || '', skills: skillList(j.required_skills) });

// Backend (CandidateOut): id, name, email, filename, extracted_skills (string), job_id, match_score, skill_score.
export const normCandidate = (c, job) => {
  const skills = skillList(c.extracted_skills);
  const required = (job?.skills || []).map((s) => s.toLowerCase());
  const have = new Set(skills.map((s) => s.toLowerCase()));
  return {
    id: c.id,
    name: c.name,
    email: c.email || null,
    filename: c.filename || null,
    skills,
    score: num(c.match_score),
    skillScore: num(c.skill_score),
    jobId: c.job_id,
    jobTitle: job?.title,
    requiredCount: required.length,
    matchedCount: required.filter((s) => have.has(s)).length,
  };
};

export const tone = (s) => (s === null || s === undefined ? 'none' : s >= 70 ? 'high' : s >= 40 ? 'mid' : 'low');
export const REVIEW_BELOW = 40; // "needs review" = overall match under this value
