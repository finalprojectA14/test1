import { Link, useParams } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/common/StatCard';
import { Person } from '../../components/common/Avatar';
import { EmptyState } from '../../components/common/EmptyState';
import { ActivityTimeline } from '../../components/common/ActivityTimeline';
import { ProjectCard } from '../../components/projects/ProjectCard';
import { ContributionTable } from '../../components/progress/ContributionTable';
import { BarChart } from '../../components/charts/BarChart';
import { taskStats, teamContribution } from '../../utils/progress';
import { formatDate } from '../../utils/helpers';

export default function TeamDetails() {
  const { teamId } = useParams();
  const { usersById, tasks: allTasks } = useData();
  const { teams, projects, tasks, activities } = useScope();
  const team = teams.find((t) => t.id === teamId);
  if (!team) return <Card><EmptyState icon="bi-people" title="Team not found" message="This team isn’t assigned to you." action={<Link to="/faculty/teams" className="btn btn-primary btn-sm">All teams</Link>} /></Card>;

  const tp = projects.filter((p) => p.teamId === team.id);
  const ttasks = tasks.filter((t) => tp.some((p) => p.id === t.projectId));
  const tacts = activities.filter((a) => tp.some((p) => p.id === a.projectId));
  const s = taskStats(ttasks, allTasks);
  const rows = teamContribution(team.members.map((m) => m.userId), ttasks, tacts, allTasks);
  const roleOf = (id) => team.members.find((m) => m.userId === id)?.role;
  const evidence = ttasks.reduce((n, t) => n + t.evidence.length, 0);

  return (
    <>
      <PageHeader title={team.name} description={team.description} crumbs={[{ label: 'Teams', to: '/faculty/teams' }, { label: team.name }]} actions={<Link to="/faculty/members" className="btn btn-outline-primary"><i className="bi bi-person-lines-fill" /> Member progress</Link>} />
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3"><StatCard label="Members" value={team.members.length} icon="bi-people" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Tasks completed" value={`${s.completed}/${s.total}`} icon="bi-check2-circle" tone="done" sub={`${s.progress}% overall`} /></div>
        <div className="col-6 col-lg-3"><StatCard label="Overdue" value={s.overdue} icon="bi-exclamation-octagon" tone="overdue" /></div>
        <div className="col-6 col-lg-3"><StatCard label="Evidence submitted" value={evidence} icon="bi-paperclip" tone="accent" /></div>
      </div>
      <div className="row g-4 mb-4">
        <div className="col-xl-4">
          <Card title="Team" className="mb-4">
            <dl className="tn-dl mb-3">
              <dt>Leader</dt><dd>{usersById[team.leaderId]?.name}</dd>
              <dt>Formed</dt><dd>{formatDate(team.createdAt)}</dd>
              <dt>Projects</dt><dd>{tp.length}</dd>
            </dl>
            <ul className="tn-list border-top">
              {team.members.map((m) => <li key={m.userId} className="tn-list-item px-0"><Person user={usersById[m.userId]} meta={`${m.role} · ${usersById[m.userId]?.rollNo || ''}`} /></li>)}
            </ul>
          </Card>
        </div>
        <div className="col-xl-8">
          <Card title="Member progress" subtitle="Tasks across all of this team’s projects" className="mb-4">
            <BarChart
              data={rows.map((r) => ({ label: usersById[r.userId]?.name.split(' ')[0], completed: r.completed, pending: r.pending - r.overdue, overdue: r.overdue }))}
              stacked
              series={[{ key: 'completed', label: 'Completed', color: 'var(--tn-done)' }, { key: 'pending', label: 'Pending', color: 'var(--tn-progress)' }, { key: 'overdue', label: 'Overdue', color: 'var(--tn-overdue)' }]}
            />
          </Card>
          <div className="row g-3">
            {tp.map((p) => <div className="col-md-6" key={p.id}><ProjectCard project={p} /></div>)}
          </div>
        </div>
      </div>
      <Card title="Member contributions" flush className="mb-4"><ContributionTable rows={rows} roleOf={roleOf} /></Card>
      <Card title="Team activity">{tacts.length ? <ActivityTimeline items={tacts} limit={15} showProject /> : <p className="small tn-muted mb-0">No activity yet.</p>}</Card>
    </>
  );
}
