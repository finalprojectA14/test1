import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useRoleBase } from '../../hooks/useRoleBase';
import { daysUntil, relativeDue } from '../../utils/helpers';
import { StatusBadge } from './Badges';
import { Avatar } from './Avatar';

export function DeadlineList({ tasks, showAssignee = false }) {
  const { usersById, projectsById } = useData();
  const base = useRoleBase();
  return (
    <ul className="tn-list">
      {tasks.map((t) => {
        const n = daysUntil(t.deadline);
        const d = new Date(`${t.deadline}T00:00:00`);
        const tone = n < 0 ? 'overdue' : n <= 3 ? 'soon' : '';
        return (
          <li key={t.id}>
            <Link to={`${base}/tasks/${t.id}`} className="tn-list-item">
              <div className={`tn-date-tile ${tone}`}>
                <div className="d">{d.getDate()}</div>
                <div className="m">{d.toLocaleString('en-GB', { month: 'short' })}</div>
              </div>
              <div className="flex-grow-1 min-w-0">
                <div className="fw-semi text-truncate">{t.title}</div>
                <div className="small-xs tn-muted text-truncate">
                  {relativeDue(t.deadline)} · {projectsById[t.projectId]?.title}
                </div>
              </div>
              {showAssignee && <Avatar user={usersById[t.assigneeId]} size="sm" />}
              <span className="d-none d-sm-inline"><StatusBadge status={t.effectiveStatus} /></span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
