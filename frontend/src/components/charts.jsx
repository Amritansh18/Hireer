import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { EmptyState } from './ui.jsx';

const AX = { fontSize: 12, fill: '#64748b' };
const TIP = { contentStyle: { borderRadius: 6, border: '1px solid #e2e8f0', fontSize: 12 }, cursor: { fill: '#f1f5f9' } };

export const distribution = (candidates) => {
  const b = ['0–19', '20–39', '40–59', '60–79', '80–100'].map((range) => ({ range, count: 0 }));
  candidates.forEach((c) => { if (c.score != null) b[Math.min(4, Math.floor(c.score / 20))].count += 1; });
  return b;
};

function Frame({ title, note, children, empty, height = 240 }) {
  return (
    <section className="panel">
      <h2 className="text-sm font-bold">{title}</h2>
      {note && <p className="mb-3 text-xs text-slate-500">{note}</p>}
      <div style={{ height }} className="mt-3">
        {empty ? <EmptyState title="No data yet" text="This fills in once resumes are uploaded." /> : children}
      </div>
    </section>
  );
}

export const ScoreDistribution = ({ candidates }) => (
  <Frame title="Match score distribution" note="Candidates per 20-point band of overall match" empty={!candidates.length}>
    <ResponsiveContainer>
      <BarChart data={distribution(candidates)} margin={{ left: -20, top: 4 }}>
        <CartesianGrid vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="range" tick={AX} tickLine={false} axisLine={false} />
        <YAxis allowDecimals={false} tick={AX} tickLine={false} axisLine={false} />
        <Tooltip {...TIP} />
        <Bar dataKey="count" name="Candidates" fill="#0b7a75" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  </Frame>
);

export const ByJobChart = ({ jobs }) => (
  <Frame title="Candidates per opening" empty={!jobs.length || jobs.every((j) => !j.candidateCount)} height={Math.max(200, jobs.length * 38 + 30)}>
    <ResponsiveContainer>
      <BarChart data={jobs.map((j) => ({ name: j.title, count: j.candidateCount }))} layout="vertical" margin={{ left: 8, right: 16 }}>
        <CartesianGrid horizontal={false} stroke="#e2e8f0" />
        <XAxis type="number" allowDecimals={false} tick={AX} tickLine={false} axisLine={false} />
        <YAxis type="category" dataKey="name" width={130} tick={AX} tickLine={false} axisLine={false} />
        <Tooltip {...TIP} />
        <Bar dataKey="count" name="Candidates" fill="#14181f" radius={[0, 3, 3, 0]} barSize={16} />
      </BarChart>
    </ResponsiveContainer>
  </Frame>
);

export const TopSkills = ({ candidates }) => {
  const m = {};
  candidates.forEach((c) => c.skills.forEach((s) => { const k = s.toLowerCase(); m[k] = (m[k] || 0) + 1; }));
  const data = Object.entries(m).map(([skill, count]) => ({ skill, count })).sort((a, b) => b.count - a.count).slice(0, 10);
  return (
    <Frame title="Most frequently detected skills" note="Across all uploaded resumes" empty={!data.length} height={Math.max(200, data.length * 32 + 30)}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
          <CartesianGrid horizontal={false} stroke="#e2e8f0" />
          <XAxis type="number" allowDecimals={false} tick={AX} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="skill" width={110} tick={AX} tickLine={false} axisLine={false} />
          <Tooltip {...TIP} />
          <Bar dataKey="count" name="Resumes" fill="#0b7a75" radius={[0, 3, 3, 0]} barSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </Frame>
  );
};
