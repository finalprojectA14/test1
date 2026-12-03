import { useState } from 'react';
import { useElementWidth } from '../../hooks/useElementWidth';

/** Integer tick step so four gridlines always land on whole numbers. */
const tickStep = (v) => {
  const raw = Math.max(1, Math.ceil(v / 4));
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 && pow >= 10 ? 2.5 : n <= 5 ? 5 : 10) * pow;
};

/**
 * Grouped or stacked vertical bar chart.
 * data:   [{ label: 'Aarav', completed: 3, pending: 2 }]
 * series: [{ key: 'completed', label: 'Completed', color: 'var(--tn-done)' }]
 */
export function BarChart({ data, series, height = 240, stacked = false, unit = '' }) {
  const [ref, width] = useElementWidth();
  const [hover, setHover] = useState(null);
  const pad = { top: 12, right: 8, bottom: 30, left: 32 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const totals = data.map((d) => (stacked ? series.reduce((s, x) => s + (d[x.key] || 0), 0) : Math.max(...series.map((x) => d[x.key] || 0))));
  const step = tickStep(Math.max(1, ...totals));
  const max = step * 4;
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);
  const band = innerW / Math.max(1, data.length);
  const groupW = Math.min(band * 0.62, stacked ? 44 : 22 * series.length + 4);
  const barW = stacked ? groupW : (groupW - (series.length - 1) * 2) / series.length;
  const y = (v) => innerH - (v / max) * innerH;

  const truncate = (s) => {
    const maxChars = Math.max(4, Math.floor(band / 7));
    return s.length > maxChars ? `${s.slice(0, maxChars - 1)}…` : s;
  };

  return (
    <div className="tn-chart" ref={ref}>
      <svg width={width} height={height} role="img" aria-label={`Bar chart: ${series.map((s) => s.label).join(', ')}`}>
        <g transform={`translate(${pad.left},${pad.top})`}>
          <g className="grid axis">
            {ticks.map((t) => (
              <g key={t} transform={`translate(0,${y(t)})`}>
                <line x1={0} x2={innerW} />
                <text x={-8} dy="0.32em" textAnchor="end">{t}</text>
              </g>
            ))}
          </g>
          {data.map((d, i) => {
            const x0 = i * band + (band - groupW) / 2;
            let acc = 0;
            return (
              <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                <rect x={i * band} y={0} width={band} height={innerH} fill={hover === i ? 'rgba(49,73,201,0.05)' : 'transparent'} />
                {series.map((s, si) => {
                  const v = d[s.key] || 0;
                  if (!v) return null;
                  const h = (v / max) * innerH;
                  let rx; let ry;
                  if (stacked) {
                    ry = y(acc + v);
                    rx = x0;
                    acc += v;
                  } else {
                    ry = y(v);
                    rx = x0 + si * (barW + 2);
                  }
                  const gap = stacked && acc - v > 0 ? 2 : 0;
                  return <rect key={s.key} x={rx} y={ry} width={barW} height={Math.max(0, h - gap)} rx={Math.min(4, barW / 2)} fill={s.color} />;
                })}
                <text className="axis" x={i * band + band / 2} y={innerH + 18} textAnchor="middle" style={{ fill: 'var(--tn-muted)', fontSize: 11 }}>{truncate(d.label)}</text>
              </g>
            );
          })}
        </g>
      </svg>
      {hover !== null && (
        <div className="tn-chart-tooltip" style={{ left: pad.left + hover * band + band / 2, top: pad.top + y(totals[hover]) }}>
          <strong>{data[hover].label}</strong>
          {series.map((s) => (
            <div key={s.key}><span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 2, background: s.color, marginRight: 6 }} />{s.label}: {data[hover][s.key] || 0}{unit}</div>
          ))}
        </div>
      )}
      {series.length > 1 && (
        <div className="tn-legend">
          {series.map((s) => <span key={s.key}><i style={{ background: s.color }} />{s.label}</span>)}
        </div>
      )}
    </div>
  );
}
