import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { errMsg, jobService } from '../services/api.js';
import { normCandidate, normJob } from '../utils/formatters.js';

const Ctx = createContext(null);
export const useData = () => useContext(Ctx);

/** Loads jobs plus every job's candidates once. Dashboard, analytics and lookups share it. */
export function DataProvider({ children }) {
  const [state, setState] = useState({ jobs: [], candidates: [], loading: true, error: null });

  const reload = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const raw = await jobService.list();
      const jobs = (Array.isArray(raw) ? raw : []).map(normJob);
      const lists = await Promise.all(jobs.map((j) => jobService.candidates(j.id)));
      const candidates = lists.flatMap((l, i) => (Array.isArray(l) ? l : []).map((c) => normCandidate(c, jobs[i])));
      const counts = {};
      candidates.forEach((c) => { counts[c.jobId] = (counts[c.jobId] || 0) + 1; });
      setState({ jobs: jobs.map((j) => ({ ...j, candidateCount: counts[j.id] || 0 })), candidates, loading: false, error: null });
    } catch (e) {
      setState({ jobs: [], candidates: [], loading: false, error: errMsg(e) });
    }
  }, []);

  useEffect(() => { reload(); }, [reload]);
  const value = useMemo(() => ({ ...state, reload }), [state, reload]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
