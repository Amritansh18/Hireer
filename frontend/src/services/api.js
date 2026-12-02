import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
const api = axios.create({ baseURL: API_BASE_URL, timeout: 120000 });

/** Turn any Axios error into a readable message. */
export function errMsg(e) {
  if (e?.response) {
    const d = e.response.data?.detail;
    if (typeof d === 'string') return d;
    if (Array.isArray(d)) return d.map((x) => `${(x.loc || []).slice(1).join('.')}: ${x.msg}`).join('; ');
    if (e.response.status === 502 || e.response.status === 504) return "The backend isn't responding. Start FastAPI on port 8000 and try again.";
    return `The server returned an error (${e.response.status}).`;
  }
  if (e?.request) return "Can't reach the backend. Start FastAPI on port 8000 and try again.";
  return e?.message || 'Something went wrong.';
}

const data = (p) => p.then((r) => r.data);

export const jobService = {
  list: () => data(api.get('/jobs')),
  get: (id) => data(api.get(`/jobs/${id}`)),
  create: (payload) => data(api.post('/jobs', payload)),
  candidates: (id) => data(api.get(`/jobs/${id}/candidates`)),
};

export const candidateService = {
  // multipart/form-data: axios sets the Content-Type and boundary from FormData itself.
  upload: (jobId, { name, file }, onProgress) => {
    const fd = new FormData();
    fd.append('candidate_name', name || '');
    fd.append('file', file);
    return data(
      api.post(`/jobs/${jobId}/candidates`, fd, {
        onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
      })
    );
  },
  analysis: (id) => data(api.get(`/candidates/${id}/analysis`)),
  insight: (id) => data(api.post(`/candidates/${id}/insight`)),
};
