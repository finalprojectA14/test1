import { useState } from 'react';
import { useElementWidth } from '../../hooks/useElementWidth';

/**
 * Single-series area/line chart with crosshair tooltip.
 * points: [{ label: '3 Dec', value: 4 }]
 */
export function LineChart({ points, height = 200, color = 'var(--tn-series-1)', unit = 'activities' }) {
  const [ref, width] = useElementWidth();
  const [hover, setHover] = useState(null);
  const pad = { top: 14, right: 12, bottom: 28, left: 30 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(4, ...points.map((p) => p.value));
  const step = innerW / Math.max(1, points.length - 1);
  const x = (i) => i * step;
  const y = (v) => innerH - (v / max) * innerH;
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(' ');
  const area = `${line} L${x(points.length - 1)},${innerH} L0,${innerH} Z`;
  const ticks = [0, Math.round(max / 2), max];
  const labelEvery = Math.ceil(points.length / Math.max(2, Math.floor(innerW / 64)));

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round((e.clientX - rect.left - pad.left) / step);
    setHover(Math.max(0, Math.min(points.length - 1, i)));
  };

  return (
    <div className="tn-chart" ref={ref}>
      <svg width={width} height={height} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Activity over time">
        <defs>
          <linearGradient id="tn-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <g transform={`translate(${pad.left},${pad.top})`}>
          <g className="grid axis">
            {ticks.map((t) => (
              <g key={t} transform={`translate(0,${y(t)})`}>
                <line x1={0} x2={innerW} />
                <text x={-8} dy="0.32em" textAnchor="end">{t}</text>
              </g>
            ))}
          </g>
          <path d={area} fill="url(#tn-area)" />
          <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
          <g className="axis">
            {points.map((p, i) => (i % labelEvery === 0 || i === points.length - 1) && (
              <text key={p.label} x={x(i)} y={innerH + 18} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}>{p.label}</text>
            ))}
          </g>
          {hover !== null && (
            <g>
              <line x1={x(hover)} x2={x(hover)} y1={0} y2={innerH} stroke="var(--tn-line-strong)" strokeDasharray="3 3" />
              <circle cx={x(hover)} cy={y(points[hover].value)} r={5} fill={color} stroke="#fff" strokeWidth={2} />
            </g>
          )}
        </g>
      </svg>
      {hover !== null && (
        <div className="tn-chart-tooltip" style={{ left: pad.left + x(hover), top: pad.top + y(points[hover].value) }}>
          <strong>{points[hover].value} {unit}</strong>
          {points[hover].label}
        </div>
      )}
    </div>
  );
}
