import { Link } from 'react-router-dom';

export function StatCard({ label, value, icon, tone = 'primary', sub, to }) {
  const content = (
    <>
      <div className="tn-stat-top">
        <span className="tn-stat-label">{label}</span>
        <span className={`tn-stat-icon tone-${tone}`}><i className={`bi ${icon}`} aria-hidden="true" /></span>
      </div>
      <div className="tn-stat-value">{value}</div>
      {sub && <div className="tn-stat-sub">{sub}</div>}
    </>
  );
  return to ? (
    <Link to={to} className="tn-card tn-stat">{content}</Link>
  ) : (
    <div className="tn-card tn-stat">{content}</div>
  );
}
