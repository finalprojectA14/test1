import { clamp } from '../../utils/helpers';

const toneFor = (value) => (value >= 100 ? 'done' : '');

export function ProgressBar({ value = 0, size = '', tone, showValue = false, label }) {
  const v = clamp(Math.round(value), 0, 100);
  const bar = (
    <div className={`tn-progress ${size}`} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label || 'Progress'}>
      <div className={`tn-progress-bar ${tone ?? toneFor(v)}`} style={{ width: `${v}%` }} />
    </div>
  );
  if (!showValue) return bar;
  return (
    <div className="tn-progress-row">
      {bar}
      <span className="tn-progress-value">{v}%</span>
    </div>
  );
}

/** Circular progress – the "nest ring" used as the headline on dashboards. */
export function ProgressRing({ value = 0, size = 120, stroke = 12, label, sub, color = 'var(--tn-primary)', track = '#e9ecf3' }) {
  const v = clamp(Math.round(value), 0, 100);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="tn-ring" style={{ width: size, height: size }} role="img" aria-label={`${label ?? `${v}%`} ${sub ?? ''}`}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (v / 100) * c} />
      </svg>
      <div className="tn-ring-center">
        <div className="tn-ring-label" style={{ fontSize: size / 4.6 }}>{label ?? `${v}%`}</div>
        {sub && <div className="tn-ring-sub">{sub}</div>}
      </div>
    </div>
  );
}
