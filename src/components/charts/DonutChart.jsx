import { useState } from 'react';

/**
 * Donut chart with a centred headline and a value legend.
 * segments: [{ label: 'Completed', value: 6, color: 'var(--tn-done)' }]
 */
export function DonutChart({ segments, size = 170, thickness = 22, centerLabel, centerSub }) {
  const [hover, setHover] = useState(null);
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const gap = total && segments.filter((s) => s.value).length > 1 ? 3 : 0;
  let offset = 0;
  const active = hover !== null ? segments[hover] : null;

  return (
    <div className="d-flex flex-wrap align-items-center gap-4">
      <div className="tn-ring" style={{ width: size, height: size }}>
        <svg width={size} height={size} role="img" aria-label={segments.map((s) => `${s.label} ${s.value}`).join(', ')}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef0f5" strokeWidth={thickness} />
          {total > 0 && segments.map((s, i) => {
            if (!s.value) return null;
            const len = (s.value / total) * c;
            const el = (
              <circle
                key={s.label}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={hover === i ? thickness + 4 : thickness}
                strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
                strokeDashoffset={-offset}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                style={{ transition: 'stroke-width .15s' }}
              />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="tn-ring-center">
          <div className="tn-ring-label" style={{ fontSize: size / 5.5 }}>{active ? active.value : centerLabel ?? total}</div>
          <div className="tn-ring-sub">{active ? active.label : centerSub}</div>
        </div>
      </div>
      <div className="tn-legend vertical flex-grow-1" style={{ minWidth: 150 }}>
        {segments.map((s, i) => (
          <span key={s.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <span className="d-inline-flex align-items-center gap-2"><i style={{ background: s.color }} />{s.label}</span>
            <b>{s.value}{total ? <span className="tn-faint fw-normal"> · {Math.round((s.value / total) * 100)}%</span> : null}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
