import { createContext, useCallback, useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Inbox, Loader2, X } from 'lucide-react';
import { pct, tone } from '../utils/formatters.js';

const BAR = { high: 'bg-emerald-600', mid: 'bg-amber-500', low: 'bg-rose-600', none: 'bg-slate-300' };
const TXT = { high: 'text-emerald-700', mid: 'text-amber-700', low: 'text-rose-700', none: 'text-slate-400' };
export const toneText = (v) => TXT[tone(v)];

/** Horizontal score track: the product's signature visual. */
export function ScoreTrack({ value, thick = false, className = '' }) {
  const v = value == null ? 0 : Math.max(0, Math.min(100, value));
  return (
    <div role="img" aria-label={`Score ${pct(value)}`} className={`relative w-full overflow-hidden rounded-full bg-slate-200 ${thick ? 'h-3' : 'h-1.5'} ${className}`}>
      <div className={`absolute inset-y-0 left-0 rounded-full ${BAR[tone(value)]}`} style={{ width: `${v}%` }} />
    </div>
  );
}

/** Compact score cell: number then track. */
export const ScoreCell = ({ value, width = 'w-36' }) => (
  <div className={`flex items-center gap-3 ${width}`}>
    <span className={`w-14 shrink-0 text-sm font-semibold ${toneText(value)}`}>{pct(value)}</span>
    <ScoreTrack value={value} />
  </div>
);

const CHIP = {
  match: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  missing: 'border-amber-300 bg-amber-50 text-amber-900',
  plain: 'border-slate-200 bg-white text-slate-700',
};
export const Chip = ({ tone: t = 'plain', children }) => (
  <span className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${CHIP[t]}`}>{children}</span>
);
export const Chips = ({ items, tone: t, max }) => (
  <div className="flex flex-wrap gap-1.5">
    {(max ? items.slice(0, max) : items).map((s) => <Chip key={s} tone={t}>{s}</Chip>)}
    {max && items.length > max && <span className="self-center text-xs text-slate-500">+{items.length - max} more</span>}
  </div>
);

export const Loader = ({ label = 'Loading…' }) => (
  <div className="flex items-center gap-2 py-16 text-sm text-slate-500" role="status">
    <Loader2 className="h-4 w-4 animate-spin" /> {label}
  </div>
);

export function ErrorNote({ message, onRetry }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">{message}</div>
      {onRetry && <button onClick={onRetry} className="font-semibold underline">Retry</button>}
    </div>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="flex flex-col items-start gap-2 border-y border-slate-200 py-12">
      <Inbox className="h-5 w-5 text-slate-400" />
      <h3 className="text-base font-semibold">{title}</h3>
      {text && <p className="max-w-md text-sm text-slate-600">{text}</p>}
      {action && <Link to={action.to} className="btn btn-primary mt-2">{action.label}</Link>}
    </div>
  );
}

export const PageHead = ({ title, sub, children }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      {sub && <p className="mt-1 max-w-xl text-sm text-slate-600">{sub}</p>}
    </div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, kind = 'ok') => {
    const id = Math.random();
    setItems((x) => [...x, { id, message, kind }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 5000);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" role="status">
        {items.map((t) => (
          <div key={t.id} className={`flex items-start gap-2 rounded-md px-4 py-3 text-sm text-white shadow-lg ${t.kind === 'err' ? 'bg-rose-700' : 'bg-ink'}`}>
            {t.kind === 'err' ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
            <span className="flex-1">{t.message}</span>
            <button aria-label="Dismiss" onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))}><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
