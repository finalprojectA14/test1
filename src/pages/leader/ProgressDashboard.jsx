import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { useRoleBase } from '../../hooks/useRoleBase';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/common/StatCard';
import { ProgressRing } from '../../components/common/Progress';
import { EmptyState } from '../../components/common/EmptyState';
import { BarChart } from '../../components/charts/BarChart';
import { DonutChart } from '../../components/charts/DonutChart';
import { LineChart } from '../../components/charts/LineChart';
import { TaskTable } from '../../components/tasks/TaskTable';
import { ContributionTable } from '../../components/progress/ContributionTable';
import { ProjectPicker } from '../../components/progress/ProjectPicker';
import { taskStats, teamContribution, activitySeries, projectHealth } from '../../utils/progress';
import { formatDate } from '../../utils/helpers';
import { STATUS_META } from '../../utils/constants';

export default function ProgressDashboard() {
  const { usersById, teamsById, tasks: allTasks } = useData();
  const { projects, tasks, activities } = useScope();
  const base = useRoleBase();
  const [projectId, setProjectId] = useState(projects.find((p) => p.status !== 'Completed')?.id || projects[0]?.id);
  const project = projects.find((p) => p.id === projectId);

  const data = useMemo(() => {
    if (!project) return null;
    const team = teamsById[project.teamId];
    const ptasks = tasks.filter((t) => t.projectId === project.id);
    const pacts = activities.filter((a) => a.projectId === project.id);
    const stats = taskStats(ptasks, allTasks);
    const rows = teamContribution(team.members.map((m) => m.userId), ptasks, pacts, allTasks);
    const completions = activitySeries(pacts.filter((a) => a.type === 'complete'), 30);
    let running = ptasks.filter((t) => t.completedAt && new Date(t.completedAt) < new Date(`${completions[0].date}T00:00:00`)).length;
    const cumulative = completions.map((d) => { running += d.count; return { label: formatDate(d.date, { year: undefined }), value: running }; });
    return { team, ptasks, stats, rows, cumulative, health: projectHealth(project, stats) };
  }, [project, teamsById, tasks, activities, allTasks]);

  if (!project) return <><PageHeader title="Progress Dashboard" /><Card><EmptyState icon="bi-graph-up" title="No projects yet" action={<Link to={`${base}/projects/new`} className="btn btn-primary btn-sm">Create project</Link>} /></Card></>;

  const { team, ptasks, stats, rows, cumulative, health } = data;
  const attention = ptasks.filter((t) => ['Overdue', 'Blocked'].includes(t.effectiveStatus));

  return (
    <>
      <PageHeader title="Progress Dashboard" description="Track overall and member-wise progress for a project." actions={<ProjectPicker projects={projects} value={projectId} onChange={setProjectId} />} />
      <div className="row g-4 mb-4">
        <div className="col-lg-4">
          <Card className="h-100">
            <div className="text-center">
              <ProgressRing value={stats.progress} size={150} sub="project progress" color={stats.progress === 100 ? 'var(--tn-done)' : 'var(--tn-primary)'} />
              <div className="mt-3"><span className={`tn-badge ${health.tone}`}>{health.label}</span></div>
              <p className="small tn-muted mt-2 mb-0">{stats.completed} of {stats.total} tasks completed{health.expected !== undefined && project.status !== 'Completed' ? ` · about ${health.expected}% of the timeline has passed` : ''}.</p>
            </div>
          </Card>
        </div>
        <div className="col-lg-8">
          <div className="row g-3 mb-3">
            <div className="col-6 col-md-3"><StatCard label="Completed" value={stats.completed} icon="bi-check2-circle" tone="done" /></div>
            <div className="col-6 col-md-3"><StatCard label="In progress" value={stats.inProgress} icon="bi-arrow-repeat" tone="progress" /></div>
            <div className="col-6 col-md-3"><StatCard label="Overdue" value={stats.overdue} icon="bi-exclamation-octagon" tone="overdue" /></div>
            <div className="col-6 col-md-3"><StatCard label="Blocked" value={stats.blocked} icon="bi-slash-circle" tone="blocked" /></div>
          </div>
          <Card title="Completed tasks over time" subtitle="Cumulative, last 30 days">
            <LineChart points={cumulative} height={170} color="var(--tn-done)" unit="tasks completed" />
          </Card>
        </div>
      </div>
      <div className="row g-4 mb-4">
        <div className="col-xl-7">
          <Card title="Member-wise progress" subtitle={team.name}>
            <BarChart
              data={rows.map((r) => ({ label: usersById[r.userId]?.name.split(' ')[0], completed: r.completed, pending: r.pending - r.overdue, overdue: r.overdue }))}
              stacked
              series={[{ key: 'completed', label: 'Completed', color: 'var(--tn-done)' }, { key: 'pending', label: 'Pending', color: 'var(--tn-progress)' }, { key: 'overdue', label: 'Overdue', color: 'var(--tn-overdue)' }]}
            />
          </Card>
        </div>
        <div className="col-xl-5">
          <Card title="Status breakdown" className="h-100">
            <DonutChart segments={['Completed', 'In Progress', 'To Do', 'Blocked', 'Overdue'].map((s) => ({ label: s, value: ptasks.filter((t) => t.effectiveStatus === s).length, color: STATUS_META[s].color }))} centerSub="tasks" />
          </Card>
        </div>
      </div>
      <Card title="Member progress details" flush className="mb-4">
        <ContributionTable rows={rows} roleOf={(id) => team.members.find((m) => m.userId === id)?.role} />
      </Card>
      <Card title="Needs attention" subtitle="Overdue and blocked tasks" flush>
        {attention.length ? <TaskTable tasks={attention} showProject={false} /> : <EmptyState icon="bi-emoji-smile" title="Nothing overdue or blocked" message="Every open task is on schedule." />}
      </Card>
    </>
  );
}
