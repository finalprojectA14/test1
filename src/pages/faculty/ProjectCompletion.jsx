import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/common/StatCard';
import { ProgressRing } from '../../components/common/Progress';
import { ProjectStatusBadge } from '../../components/common/Badges';
import { EmptyState } from '../../components/common/EmptyState';
import { taskStats } from '../../utils/progress';
import { formatDate, daysUntil, pct } from '../../utils/helpers';

export default function ProjectCompletion() {
  const { teamsById, tasks: allTasks } = useData();
  const { projects, tasks } = useScope();
  const rows = projects.map((p) => {
    const ptasks = tasks.filter((t) => t.projectId === p.id);
    const s = taskStats(ptasks, allTasks);
    const done = ptasks.filter((t) => t.completedAt);
    const onTime = done.filter((t) => t.completedAt.slice(0, 10) <= t.deadline).length;
    return { p, s, onTimeRate: pct(onTime, done.length), team: teamsById[p.teamId] };
  });
  const completed = rows.filter((r) => r.p.status === 'Completed');
  const avg = rows.length ? Math.round(rows.reduce((n, r) => n + r.s.progress, 0) / rows.length) : 0;
  const ready = rows.filter((r) => r.p.status !== 'Completed' && r.s.progress === 100);

  return (
    <>
      <PageHeader title="Project Completion" description="Completion status of every project you guide, and final summaries for finished work." />
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><StatCard label="Projects" value={projects.length} icon="bi-folder2-open" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Completed" value={completed.length} icon="bi-flag" tone="done" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Average completion" value={`${avg}%`} icon="bi-percent" tone="progress" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Ready to close" value={ready.length} icon="bi-check2-all" tone="accent" sub="all tasks done, not marked complete" /></div>
      </div>
      {rows.length === 0 ? <Card><EmptyState icon="bi-flag" title="No projects yet" /></Card> : (
        <div className="row g-3">
          {rows.map(({ p, s, onTimeRate, team }) => (
            <div className="col-md-6 col-xxl-4" key={p.id}>
              <div className="tn-card tn-card-body h-100 d-flex flex-column">
                <div className="d-flex gap-3 align-items-center mb-3">
                  <ProgressRing value={s.progress} size={84} stroke={9} color={p.status === 'Completed' ? 'var(--tn-done)' : 'var(--tn-primary)'} />
                  <div className="min-w-0">
                    <ProjectStatusBadge status={p.status} />
                    <h3 className="h6 mt-2 mb-0">{p.title}</h3>
                    <div className="small-xs tn-muted">{team?.name}</div>
                  </div>
                </div>
                <dl className="tn-dl mb-3">
                  <dt>Tasks done</dt><dd>{s.completed} of {s.total}</dd>
                  <dt>Open / overdue</dt><dd>{s.pending} / <span className={s.overdue ? 'text-danger' : ''}>{s.overdue}</span></dd>
                  <dt>On-time delivery</dt><dd>{onTimeRate}% of completed tasks</dd>
                  <dt>{p.status === 'Completed' ? 'Completed on' : 'Submission'}</dt>
                  <dd>{p.status === 'Completed' ? formatDate(p.completedAt || p.endDate) : `${formatDate(p.endDate)} (${daysUntil(p.endDate) >= 0 ? `${daysUntil(p.endDate)} days left` : 'past due'})`}</dd>
                </dl>
                <div className="mt-auto d-flex gap-2">
                  <Link to={`/faculty/final-summary/${p.id}`} className="btn btn-primary btn-sm flex-grow-1"><i className="bi bi-file-earmark-text" /> Final summary</Link>
                  <Link to={`/faculty/projects/${p.id}`} className="btn btn-light btn-sm">Details</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
