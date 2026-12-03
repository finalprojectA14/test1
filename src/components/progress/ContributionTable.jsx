import { useData } from '../../hooks/useData';
import { Person } from '../common/Avatar';
import { ProgressBar } from '../common/Progress';

/** Member contribution breakdown. rows come from utils/progress#teamContribution. */
export function ContributionTable({ rows, roleOf = () => '', highlightId }) {
  const { usersById } = useData();
  return (
    <div className="table-responsive">
      <table className="tn-table tn-table-stack">
        <thead>
          <tr>
            <th>Member</th>
            <th>Assigned</th>
            <th>Completed</th>
            <th>Pending</th>
            <th>Overdue</th>
            <th>Evidence</th>
            <th>Activity</th>
            <th style={{ minWidth: 150 }}>Completion rate</th>
            <th style={{ minWidth: 150 }}>Contribution</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.userId} style={r.userId === highlightId ? { background: 'var(--tn-primary-soft)' } : undefined}>
              <td><Person user={usersById[r.userId]} meta={roleOf(r.userId)} /></td>
              <td data-label="Assigned" className="tabular">{r.assigned}</td>
              <td data-label="Completed" className="tabular">{r.completed}</td>
              <td data-label="Pending" className="tabular">{r.pending}</td>
              <td data-label="Overdue" className={`tabular ${r.overdue ? 'text-danger fw-semi' : ''}`}>{r.overdue}</td>
              <td data-label="Evidence" className="tabular">{r.evidence}</td>
              <td data-label="Activity" className="tabular">{r.activityCount}</td>
              <td data-label="Completion rate"><div style={{ minWidth: 120 }}><ProgressBar value={r.completionRate} size="sm" showValue /></div></td>
              <td data-label="Contribution"><div style={{ minWidth: 120 }}><ProgressBar value={r.contribution} size="sm" tone="accent" showValue /></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
