import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { Person } from '../../components/common/Avatar';
import { ActivityTimeline } from '../../components/common/ActivityTimeline';
import { BarChart } from '../../components/charts/BarChart';
import { DonutChart } from '../../components/charts/DonutChart';
import { ContributionTable } from '../../components/progress/ContributionTable';
import { ContributionFormula } from '../../components/progress/ContributionFormula';
import { ProjectPicker } from '../../components/progress/ProjectPicker';
import { teamContribution } from '../../utils/progress';

const SERIES = ['var(--tn-series-1)', 'var(--tn-series-2)', 'var(--tn-series-3)', 'var(--tn-series-4)', 'var(--tn-series-5)', '#008a17', '#6a4ce2', '#ec4647'];

/** Leader “Contribution Dashboard” and Faculty “Contribution Summary”. */
export default function ContributionReport() {
  const { user } = useAuth();
  const { usersById, teamsById, tasks: allTasks } = useData();
  const { projects, tasks, activities } = useScope();
  const [projectId, setProjectId] = useState(projects.find((p) => p.status !== 'Completed')?.id || projects[0]?.id);
  const [member, setMember] = useState('All');
  const project = projects.find((p) => p.id === projectId);
  const title = user.role === 'faculty' ? 'Contribution Summary' : 'Contribution Dashboard';

  if (!project) return <><PageHeader title={title} /><Card><EmptyState icon="bi-pie-chart" title="No projects yet" /></Card></>;

  const team = teamsById[project.teamId];
  const ptasks = tasks.filter((t) => t.projectId === project.id);
  const pacts = activities.filter((a) => a.projectId === project.id);
  const rows = teamContribution(team.members.map((m) => m.userId), ptasks, pacts, allTasks);
  const roleOf = (id) => team.members.find((m) => m.userId === id)?.role;
  const history = member === 'All' ? pacts : pacts.filter((a) => a.userId === member);
  // Colour follows the member (team order), not their rank.
  const colorOf = (id) => SERIES[team.members.findIndex((m) => m.userId === id) % SERIES.length];

  return (
    <>
      <PageHeader title={title} description={`Who contributed what to ${project.title}.`} actions={<ProjectPicker projects={projects} value={projectId} onChange={(id) => { setProjectId(id); setMember('All'); }} />} />
      <div className="mb-4"><ContributionFormula /></div>
      <div className="row g-4 mb-4">
        <div className="col-xl-5">
          <Card title="Contribution share" subtitle={team.name} className="h-100">
            <DonutChart segments={rows.map((r) => ({ label: usersById[r.userId]?.name, value: r.score, color: colorOf(r.userId) }))} centerSub="points" />
          </Card>
        </div>
        <div className="col-xl-7">
          <Card title="Evidence and activity per member" className="h-100">
            <BarChart
              data={rows.map((r) => ({ label: usersById[r.userId]?.name.split(' ')[0], completed: r.completed, evidence: r.evidence, comments: r.comments }))}
              series={[{ key: 'completed', label: 'Tasks completed', color: 'var(--tn-series-1)' }, { key: 'evidence', label: 'Evidence submitted', color: 'var(--tn-series-2)' }, { key: 'comments', label: 'Comments', color: 'var(--tn-series-3)' }]}
            />
          </Card>
        </div>
      </div>
      <Card title="Contribution breakdown" flush className="mb-4">
        <ContributionTable rows={rows} roleOf={roleOf} />
      </Card>
      <Card
        title="Contribution history"
        subtitle="Every recorded action in this project"
        actions={(
          <select className="form-select form-select-sm" aria-label="Member" value={member} onChange={(e) => setMember(e.target.value)}>
            <option value="All">All members</option>
            {team.members.map((m) => <option key={m.userId} value={m.userId}>{usersById[m.userId]?.name}</option>)}
          </select>
        )}
      >
        {member !== 'All' && <div className="mb-3"><Person user={usersById[member]} meta={`${roleOf(member)} · ${history.length} actions`} size="" /></div>}
        {history.length ? <ActivityTimeline items={history} limit={30} /> : <p className="small tn-muted mb-0">No activity recorded.</p>}
      </Card>
    </>
  );
}
