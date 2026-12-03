import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/common/StatCard';
import { ProgressRing, ProgressBar } from '../../components/common/Progress';
import { PriorityBadge } from '../../components/common/Badges';
import { BarChart } from '../../components/charts/BarChart';
import { LineChart } from '../../components/charts/LineChart';
import { taskStats, activitySeries } from '../../utils/progress';
import { formatDate, pct } from '../../utils/helpers';
import { TASK_PRIORITIES } from '../../utils/constants';

export default function MyProgress() {
  const { tasks: allTasks, projectsById } = useData();
  const { user, myTasks, projects, activities } = useScope();
  const s = taskStats(myTasks, allTasks);
  const completed = myTasks.filter((t) => t.status === 'Completed');
  const onTime = completed.filter((t) => t.completedAt && t.completedAt.slice(0, 10) <= t.deadline).length;
  const subDone = myTasks.reduce((n, t) => n + t.subtasks.filter((x) => x.done).length, 0);
  const subTotal = myTasks.reduce((n, t) => n + t.subtasks.length, 0);
  const myActivities = activities.filter((a) => a.userId === user.id);
  const series = activitySeries(myActivities, 21).map((d) => ({ label: formatDate(d.date, { year: undefined }), value: d.count }));
  const perProject = projects.map((p) => {
    const ps = taskStats(myTasks.filter((t) => t.projectId === p.id), allTasks);
    return { label: p.title.split(' ').slice(0, 2).join(' '), completed: ps.completed, pending: ps.pending - ps.overdue, overdue: ps.overdue };
  }).filter((r) => r.completed + r.pending + r.overdue > 0);

  return (
    <>
      <PageHeader title="My Progress" description="How you’re tracking across all your assigned work." />
      <div className="row g-4 mb-4">
        <div className="col-lg-4">
          <Card className="h-100">
            <div className="text-center">
              <ProgressRing value={s.progress} size={150} sub="completion rate" color={s.progress === 100 ? 'var(--tn-done)' : 'var(--tn-primary)'} />
              <p className="small tn-muted mt-3 mb-0">{s.completed} of {s.total} assigned tasks completed. {completed.length ? `${pct(onTime, completed.length)}% delivered on or before the deadline.` : ''}</p>
            </div>
          </Card>
        </div>
        <div className="col-lg-8">
          <div className="row g-3 h-100">
            <div className="col-6 col-md-4"><StatCard label="Completed" value={s.completed} icon="bi-check2-circle" tone="done" /></div>
            <div className="col-6 col-md-4"><StatCard label="Pending" value={s.pending} icon="bi-hourglass-split" tone="progress" /></div>
            <div className="col-6 col-md-4"><StatCard label="Overdue" value={s.overdue} icon="bi-exclamation-octagon" tone="overdue" /></div>
            <div className="col-6 col-md-4"><StatCard label="On-time rate" value={`${pct(onTime, completed.length)}%`} icon="bi-stopwatch" tone="accent" sub={`${onTime}/${completed.length} on time`} /></div>
            <div className="col-6 col-md-4"><StatCard label="Subtasks done" value={`${subDone}/${subTotal}`} icon="bi-list-check" tone="todo" /></div>
            <div className="col-6 col-md-4"><StatCard label="Activities" value={myActivities.length} icon="bi-lightning" tone="primary" sub="all time" /></div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <Card title="Tasks by project" subtitle="Completed, pending and overdue">
            {perProject.length ? (
              <BarChart data={perProject} stacked series={[{ key: 'completed', label: 'Completed', color: 'var(--tn-done)' }, { key: 'pending', label: 'Pending', color: 'var(--tn-progress)' }, { key: 'overdue', label: 'Overdue', color: 'var(--tn-overdue)' }]} />
            ) : <p className="small tn-muted mb-0">No tasks yet.</p>}
          </Card>
        </div>
        <div className="col-lg-6">
          <Card title="My activity" subtitle="Status updates, subtasks, evidence and comments – last 21 days">
            <LineChart points={series} />
          </Card>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <Card title="Completion by priority">
            {TASK_PRIORITIES.map((p) => {
              const list = myTasks.filter((t) => t.priority === p);
              const ps = taskStats(list, allTasks);
              return (
                <div key={p} className="mb-3">
                  <div className="d-flex justify-content-between small mb-1"><PriorityBadge priority={p} /><span className="tn-muted">{ps.completed}/{ps.total}</span></div>
                  <ProgressBar value={ps.progress} size="sm" />
                </div>
              );
            })}
          </Card>
        </div>
        <div className="col-lg-7">
          <Card title="Recently completed" flush>
            <ul className="tn-list">
              {completed.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)).slice(0, 6).map((t) => (
                <li key={t.id}>
                  <Link to={`/student/tasks/${t.id}`} className="tn-list-item">
                    <span className="tn-stat-icon tone-done" style={{ width: 32, height: 32 }}><i className="bi bi-check2" /></span>
                    <span className="flex-grow-1 min-w-0"><span className="d-block fw-semi small text-truncate">{t.title}</span><span className="small-xs tn-muted">{projectsById[t.projectId]?.title}</span></span>
                    <span className="small-xs tn-muted text-end">{formatDate(t.completedAt)}<br />{t.completedAt.slice(0, 10) <= t.deadline ? <span className="text-success">On time</span> : <span className="text-danger">Late</span>}</span>
                  </Link>
                </li>
              ))}
              {completed.length === 0 && <li className="tn-list-item small tn-muted">No completed tasks yet.</li>}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
