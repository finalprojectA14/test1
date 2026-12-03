import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useRoleBase } from '../../hooks/useRoleBase';
import { taskStats, projectHealth } from '../../utils/progress';
import { formatDate, daysUntil } from '../../utils/helpers';
import { ProjectStatusBadge } from '../common/Badges';
import { ProgressBar } from '../common/Progress';
import { AvatarStack } from '../common/Avatar';

export function ProjectCard({ project }) {
  const { teamsById, usersById, tasks } = useData();
  const base = useRoleBase();
  const team = teamsById[project.teamId];
  const ptasks = tasks.filter((t) => t.projectId === project.id);
  const stats = taskStats(ptasks, tasks);
  const health = projectHealth(project, stats);
  const left = daysUntil(project.endDate);

  return (
    <Link to={`${base}/projects/${project.id}`} className="tn-card tn-card-body tn-project-card">
      <div className="d-flex justify-content-between align-items-center gap-2">
        <span className="tn-chip"><i className="bi bi-tag" />{project.category}</span>
        <ProjectStatusBadge status={project.status} />
      </div>
      <h3>{project.title}</h3>
      <p className="mb-3">{project.description}</p>
      <div className="mt-auto">
        <div className="d-flex justify-content-between small mb-1">
          <span className="tn-muted">{stats.completed} of {stats.total} tasks done</span>
          <span className="fw-semi">{stats.progress}%</span>
        </div>
        <ProgressBar value={stats.progress} />
        <div className="d-flex justify-content-between align-items-center mt-3">
          <AvatarStack users={(team?.members || []).map((m) => usersById[m.userId])} />
          <div className="text-end">
            <span className={`tn-badge ${health.tone}`}>{health.label}</span>
            <div className="small-xs tn-muted mt-1">
              {project.status === 'Completed' ? `Completed ${formatDate(project.completedAt || project.endDate)}` : left >= 0 ? `${left} days left` : `Ended ${formatDate(project.endDate)}`}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
