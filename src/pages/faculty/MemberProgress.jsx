import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { Person } from '../../components/common/Avatar';
import { ProgressBar, ProgressRing } from '../../components/common/Progress';
import { EmptyState } from '../../components/common/EmptyState';
import { StatCard } from '../../components/common/StatCard';
import { TaskTable } from '../../components/tasks/TaskTable';
import { LineChart } from '../../components/charts/LineChart';
import { memberMetrics, activitySeries } from '../../utils/progress';
import { formatDate } from '../../utils/helpers';

export default function MemberProgress() {
  const { usersById, tasks: allTasks } = useData();
  const { teams, tasks, activities } = useScope();
  const [teamFilter, setTeamFilter] = useState('All');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('completionRate');
  const [selected, setSelected] = useState(null);

  const rows = useMemo(() => teams.flatMap((team) => team.members.map((m) => {
    const ttasks = tasks.filter((t) => t.assigneeId === m.userId);
    return { team, role: m.role, user: usersById[m.userId], ...memberMetrics(m.userId, tasks, activities, allTasks), tasks: ttasks };
  })), [teams, tasks, activities, usersById, allTasks]);

  const list = rows
    .filter((r) => teamFilter === 'All' || r.team.id === teamFilter)
    .filter((r) => !q.trim() || r.user?.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (sort === 'name' ? a.user.name.localeCompare(b.user.name) : b[sort] - a[sort]));

  const sel = selected && rows.find((r) => r.userId === selected.userId && r.team.id === selected.teamId);

  return (
    <>
      <PageHeader title="Member Progress" description="Individual progress for every student in the teams you guide. Select a student to see their tasks." />
      <div className="row g-4">
        <div className={sel ? 'col-xl-7' : 'col-12'}>
          <Card flush>
            <div className="tn-filterbar">
              <div className="tn-input-icon">
                <i className="bi bi-search" aria-hidden="true" />
                <input type="search" className="form-control form-control-sm" placeholder="Search students" aria-label="Search students" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <select className="form-select form-select-sm" aria-label="Team" value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)}>
                <option value="All">All teams</option>
                {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <select className="form-select form-select-sm" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="completionRate">Sort: Completion rate</option>
                <option value="overdue">Sort: Most overdue</option>
                <option value="completed">Sort: Most completed</option>
                <option value="activityCount">Sort: Most active</option>
                <option value="name">Sort: Name</option>
              </select>
            </div>
            {list.length ? (
              <div className="table-responsive">
                <table className="tn-table tn-table-stack">
                  <thead><tr><th>Student</th><th>Team</th><th>Done</th><th>Pending</th><th>Overdue</th><th style={{ minWidth: 140 }}>Completion</th></tr></thead>
                  <tbody>
                    {list.map((r) => (
                      <tr key={`${r.team.id}-${r.userId}`} className="is-clickable" onClick={() => setSelected({ userId: r.userId, teamId: r.team.id })} style={sel?.userId === r.userId && sel?.team.id === r.team.id ? { background: 'var(--tn-primary-soft)' } : undefined}>
                        <td><button type="button" className="bg-transparent border-0 p-0 text-start" onClick={() => setSelected({ userId: r.userId, teamId: r.team.id })}><Person user={r.user} meta={r.role} /></button></td>
                        <td data-label="Team" className="small">{r.team.name}</td>
                        <td data-label="Done" className="tabular">{r.completed}/{r.assigned}</td>
                        <td data-label="Pending" className="tabular">{r.pending}</td>
                        <td data-label="Overdue" className={`tabular ${r.overdue ? 'text-danger fw-semi' : ''}`}>{r.overdue}</td>
                        <td data-label="Completion"><div style={{ minWidth: 120 }}><ProgressBar value={r.completionRate} size="sm" showValue /></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <EmptyState icon="bi-person" title="No students found" />}
          </Card>
        </div>
        {sel && (
          <div className="col-xl-5">
            <Card title="Student details" actions={<button type="button" className="btn-close" aria-label="Close details" onClick={() => setSelected(null)} />}>
              <div className="d-flex align-items-center gap-3 mb-3">
                <ProgressRing value={sel.completionRate} size={88} stroke={9} />
                <div>
                  <Person user={sel.user} meta={`${sel.role} · ${sel.team.name}`} size="lg" />
                  <div className="small-xs tn-muted mt-1">{sel.user.rollNo} · {sel.user.email}</div>
                </div>
              </div>
              <div className="row g-2 mb-3">
                <div className="col-4"><StatCard label="Evidence" value={sel.evidence} icon="bi-paperclip" tone="accent" /></div>
                <div className="col-4"><StatCard label="Comments" value={sel.comments} icon="bi-chat-left" tone="primary" /></div>
                <div className="col-4"><StatCard label="Actions" value={sel.activityCount} icon="bi-lightning" tone="todo" /></div>
              </div>
              <h3 className="h6">Activity, last 14 days</h3>
              <LineChart points={activitySeries(activities.filter((a) => a.userId === sel.userId), 14).map((d) => ({ label: formatDate(d.date, { year: undefined }), value: d.count }))} height={140} />
            </Card>
            <Card title={`Assigned tasks · ${sel.tasks.length}`} flush className="mt-4">
              {sel.tasks.length ? <TaskTable tasks={sel.tasks} showAssignee={false} /> : <p className="small tn-muted m-3">No tasks assigned.</p>}
            </Card>
            <div className="text-end mt-2"><Link to={`/faculty/teams/${sel.team.id}`} className="small">View {sel.team.name}</Link></div>
          </div>
        )}
      </div>
    </>
  );
}
