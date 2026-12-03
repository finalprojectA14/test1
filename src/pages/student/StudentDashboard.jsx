import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/common/StatCard';
import { ProgressRing, ProgressBar } from '../../components/common/Progress';
import { Person } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { DeadlineList } from '../../components/common/DeadlineList';
import { ActivityTimeline } from '../../components/common/ActivityTimeline';
import { NotificationList } from '../../components/common/NotificationList';
import { DonutChart } from '../../components/charts/DonutChart';
import { taskStats, upcomingDeadlines, teamContribution } from '../../utils/progress';
import { daysUntil } from '../../utils/helpers';
import { STATUS_META } from '../../utils/constants';
import { greeting } from '../../utils/greeting';

export default function StudentDashboard() {
  useDocumentTitle('Student dashboard');
  const { usersById, notifications, tasks: allTasks } = useData();
  const { user, projects, activeProjects, teams, tasks, myTasks, activities } = useScope();
  const stats = taskStats(myTasks, allTasks);
  const dueThisWeek = myTasks.filter((t) => t.effectiveStatus !== 'Completed' && daysUntil(t.deadline) >= 0 && daysUntil(t.deadline) <= 7).length;
  const deadlines = upcomingDeadlines(myTasks, 5, allTasks);
  const mainTeam = teams.find((t) => activeProjects.some((p) => p.teamId === t.id)) || teams[0];

  return (
    <>
      <section className="tn-hero mb-4">
        <ProgressRing value={stats.progress} size={124} stroke={11} sub="of my tasks done" color="var(--tn-accent)" track="rgba(255,255,255,0.12)" />
        <div className="flex-grow-1" style={{ position: 'relative', zIndex: 1 }}>
          <h1>{greeting()}, {user.name.split(' ')[0]}</h1>
          <p>
            {stats.overdue > 0 ? `${stats.overdue} of your tasks ${stats.overdue === 1 ? 'is' : 'are'} overdue. ` : ''}
            {dueThisWeek > 0 ? `${dueThisWeek} ${dueThisWeek === 1 ? 'task is' : 'tasks are'} due in the next 7 days.` : 'Nothing is due in the next 7 days.'}
          </p>
          <div className="tn-hero-meta">
            <div><strong>{stats.pending}</strong>open tasks</div>
            <div><strong>{activeProjects.length}</strong>active {activeProjects.length === 1 ? 'project' : 'projects'}</div>
            <div><strong>{myTasks.reduce((n, t) => n + t.evidence.filter((e) => e.uploadedBy === user.id).length, 0)}</strong>evidence submitted</div>
          </div>
          <div className="d-flex gap-2 mt-3 flex-wrap">
            <Link to="/student/tasks" className="btn btn-light btn-sm"><i className="bi bi-check2-square" /> Open my tasks</Link>
            <Link to="/student/progress" className="btn btn-light btn-sm"><i className="bi bi-graph-up-arrow" /> View my progress</Link>
          </div>
        </div>
      </section>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-xl"><StatCard label="Total projects" value={projects.length} icon="bi-folder2-open" to="/student/projects" /></div>
        <div className="col-6 col-md-4 col-xl"><StatCard label="Total tasks" value={stats.total} icon="bi-list-task" tone="todo" to="/student/tasks" /></div>
        <div className="col-6 col-md-4 col-xl"><StatCard label="Completed" value={stats.completed} icon="bi-check2-circle" tone="done" sub={`${stats.progress}% completion rate`} /></div>
        <div className="col-6 col-md-6 col-xl"><StatCard label="Pending" value={stats.pending} icon="bi-hourglass-split" tone="progress" sub={`${stats.inProgress} in progress`} /></div>
        <div className="col-12 col-md-6 col-xl"><StatCard label="Overdue" value={stats.overdue} icon="bi-exclamation-octagon" tone="overdue" sub={stats.overdue ? 'Needs your attention' : 'You’re on schedule'} /></div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-xl-7">
          <Card title="Upcoming deadlines" subtitle="Your open tasks, soonest first" flush actions={<Link to="/student/tasks" className="btn btn-light btn-sm">All tasks</Link>}>
            {deadlines.length ? <DeadlineList tasks={deadlines} /> : <EmptyState icon="bi-calendar-check" title="No open tasks" message="You’ve finished everything assigned to you." />}
          </Card>
        </div>
        <div className="col-xl-5">
          <Card title="My task status">
            <DonutChart segments={['Completed', 'In Progress', 'To Do', 'Blocked', 'Overdue'].map((s) => ({ label: s, value: myTasks.filter((t) => t.effectiveStatus === s).length, color: STATUS_META[s].color }))} centerSub="tasks" />
          </Card>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-xl-4">
          <Card title="Project progress" className="mb-4">
            {projects.length === 0 && <p className="small tn-muted mb-0">You’re not part of a project yet.</p>}
            {projects.map((p) => {
              const ps = taskStats(tasks.filter((t) => t.projectId === p.id), allTasks);
              const team = teams.find((t) => t.id === p.teamId);
              const mine = teamContribution(team.members.map((m) => m.userId), tasks.filter((t) => t.projectId === p.id), activities, allTasks).find((r) => r.userId === user.id);
              return (
                <Link key={p.id} to={`/student/projects/${p.id}`} className="d-block mb-3 text-reset text-decoration-none">
                  <div className="d-flex justify-content-between small mb-1"><span className="fw-semi text-truncate me-2">{p.title}</span><span className="fw-semi">{ps.progress}%</span></div>
                  <ProgressBar value={ps.progress} />
                  <div className="small-xs tn-muted mt-1">{ps.completed}/{ps.total} tasks · my contribution {mine?.contribution ?? 0}%</div>
                </Link>
              );
            })}
          </Card>
          {mainTeam && (
            <Card title="Team members" subtitle={mainTeam.name} flush>
              <ul className="tn-list">
                {mainTeam.members.map((m) => <li key={m.userId} className="tn-list-item"><Person user={usersById[m.userId]} meta={m.role} /></li>)}
              </ul>
            </Card>
          )}
        </div>
        <div className="col-xl-4">
          <Card title="Recent team activity" actions={<Link to="/student/activity" className="btn btn-light btn-sm">History</Link>}>
            <ActivityTimeline items={activities} limit={7} />
          </Card>
        </div>
        <div className="col-xl-4">
          <Card title="Notifications" flush actions={<Link to="/student/notifications" className="btn btn-light btn-sm">View all</Link>}>
            {notifications.length ? <NotificationList items={notifications.slice(0, 5)} compact /> : <EmptyState icon="bi-bell" title="No notifications" />}
          </Card>
        </div>
      </div>
    </>
  );
}
