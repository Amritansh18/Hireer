import { Link } from 'react-router-dom';
import { ScoreCell } from './ui.jsx';

/** Rows are expected pre-sorted. showJob adds an opening column. */
export default function CandidateTable({ rows, showJob = false }) {
  return (
    <div className="overflow-x-auto border-y border-slate-200 bg-white">
      <table className="w-full min-w-[720px]">
        <thead className="border-b border-slate-200">
          <tr>
            <th className="th">Candidate</th>
            {showJob && <th className="th">Opening</th>}
            <th className="th">Email</th>
            <th className="th">Resume</th>
            <th className="th">Match score</th>
            <th className="th">Skill match</th>
            <th className="th" />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((c) => (
            <tr key={c.id} className="hover:bg-slate-50">
              <td className="td font-semibold">{c.name}</td>
              {showJob && <td className="td"><Link className="text-teal hover:underline" to={`/jobs/${c.jobId}`}>{c.jobTitle}</Link></td>}
              <td className="td text-slate-600">{c.email || '—'}</td>
              <td className="td max-w-[180px] truncate text-slate-600" title={c.filename || ''}>{c.filename || '—'}</td>
              <td className="td"><ScoreCell value={c.score} /></td>
              <td className="td text-slate-700">{c.requiredCount ? `${c.matchedCount} of ${c.requiredCount}` : '—'}</td>
              <td className="td text-right"><Link to={`/candidates/${c.id}`} className="btn btn-line !py-1.5">View analysis</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
