import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { useTaskFilters } from '../../hooks/useTaskFilters';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { Tabs } from '../../components/common/Tabs';
import { ProgressBar } from '../../components/common/Progress';
import { ProjectStatusBadge } from '../../components/common/Badges';
import { EmptyState } from '../../components/common/EmptyState';
import { TaskTable } from '../../components/tasks/TaskTable';
import { TaskFilterBar } from '../../components/tasks/TaskFilterBar';
import { taskStats, projectHealth } from '../../utils/progress';
import { formatDate, daysUntil } from '../../utils/helpers';

export default function ProjectMonitoring() {
  const { teamsById, usersById, tasks: allTasks } = useData();
  const { projects, tasks, memberIds } = useScope();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'projects';
  const pending = useMemo(() => tasks.filter((t) => t.effectiveStatus !== 'Completed'), [tasks]);
  const f = useTaskFilters(pending, { status: 'Overdue' });

  const rows = projects.map((p) => {
    const s = taskStats(tasks.filter((t) => t.projectId === p.id), allTasks);
    return { p, s, h: projectHealth(p, s), team: teamsById[p.teamId] };
  });

  return (
    <>
      <PageHeader title="Project Monitoring" description="Live progress, health and open work for every project you guide." />
      <Tabs
        value={tab}
        onChange={(v) => setParams(v === 'projects' ? {} : { tab: v })}
        tabs={[
          { value: 'projects', label: 'Projects', icon: 'bi-folder2-open', count: projects.length },
          { value: 'attention', label: 'Pending & overdue tasks', icon: 'bi-exclamation-triangle', count: pending.length },
        ]}
      />
      {tab === 'projects' ? (
        <Card flush>
          {rows.length ? (
            <div className="table-responsive">
              <table className="tn-table tn-table-stack">
                <thead><tr><th>Project</th><th>Team</th><th style={{ minWidth: 160 }}>Progress</th><th>Tasks</th><th>Overdue</th><th>Health</th><th>Submission</th><th /></tr></thead>
                <tbody>
                  {rows.map(({ p, s, h, team }) => (
                    <tr key={p.id}>
                      <td style={{ maxWidth: 280 }}>
                        <Link to={`/faculty/projects/${p.id}`} className="tn-task-title d-block text-truncate">{p.title}</Link>
                        <div className="small-xs tn-muted">{p.category}</div>
                      </td>
                      <td data-label="Team"><div className="fw-semi small">{team?.name}</div><div className="small-xs tn-muted">{usersById[team?.leaderId]?.name}</div></td>
                      <td data-label="Progress"><div style={{ minWidth: 130 }}><ProgressBar value={s.progress} size="sm" showValue /></div></td>
                      <td data-label="Tasks" className="tabular">{s.completed}/{s.total}</td>
                      <td data-label="Overdue" className={`tabular ${s.overdue ? 'text-danger fw-semi' : ''}`}>{s.overdue}</td>
                      <td data-label="Health"><span className={`tn-badge ${h.tone}`}>{h.label}</span></td>
                      <td data-label="Submission">
                        <div className="small">{formatDate(p.endDate)}</div>
                        <div className="small-xs tn-muted">{p.status === 'Completed' ? <ProjectStatusBadge status="Completed" /> : daysUntil(p.endDate) >= 0 ? `${daysUntil(p.endDate)} days left` : 'Past due'}</div>
                      </td>
                      <td className="text-end"><Link to={`/faculty/projects/${p.id}`} className="btn btn-light btn-sm">Open</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <EmptyState icon="bi-folder2" title="No projects yet" message="Projects created by your teams will appear here." />}
        </Card>
      ) : (
        <Card flush>
          <TaskFilterBar {...f} assigneeIds={memberIds} projects={projects} />
          {f.filtered.length ? <TaskTable tasks={f.filtered} /> : <EmptyState icon="bi-emoji-smile" title="Nothing here" message="No open tasks match these filters." action={f.active && <button type="button" className="btn btn-light btn-sm" onClick={f.reset}>Clear filters</button>} />}
        </Card>
      )}
    </>
  );
}
