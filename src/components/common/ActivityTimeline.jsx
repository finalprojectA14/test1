import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useRoleBase } from '../../hooks/useRoleBase';
import { timeAgo, formatDateTime } from '../../utils/helpers';

export const ACTIVITY_META = {
  project: ['bi-folder2-open', 'tone-primary'],
  task: ['bi-plus-square', 'tone-progress'],
  status: ['bi-arrow-repeat', 'tone-progress'],
  complete: ['bi-check2-circle', 'tone-done'],
  subtask: ['bi-list-check', 'tone-todo'],
  evidence: ['bi-paperclip', 'tone-accent'],
  review: ['bi-patch-check', 'tone-done'],
  comment: ['bi-chat-left-text', 'tone-primary'],
  team: ['bi-people', 'tone-blocked'],
  assign: ['bi-person-check', 'tone-progress'],
};

export function ActivityTimeline({ items, limit, showProject = false }) {
  const { usersById, projectsById, tasksById } = useData();
  const base = useRoleBase();
  const list = limit ? items.slice(0, limit) : items;
  return (
    <ul className="tn-timeline">
      {list.map((a) => {
        const [icon, tone] = ACTIVITY_META[a.type] || ACTIVITY_META.task;
        const user = usersById[a.userId];
        const task = a.taskId && tasksById[a.taskId];
        return (
          <li key={a.id}>
            <span className={`tn-timeline-icon ${tone}`}><i className={`bi ${icon}`} aria-hidden="true" /></span>
            <div className="tn-timeline-body">
              <strong>{user?.name || 'Someone'}</strong> {a.message}
              <div className="tn-timeline-meta">
                <time dateTime={a.createdAt} title={formatDateTime(a.createdAt)}>{timeAgo(a.createdAt)}</time>
                {showProject && projectsById[a.projectId] && <> · {projectsById[a.projectId].title}</>}
                {task && <> · <Link to={`${base}/tasks/${task.id}`}>Open task</Link></>}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
