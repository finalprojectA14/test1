import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { StatCard } from '../../components/common/StatCard';
import { ProgressRing } from '../../components/common/Progress';
import { ReviewBadge } from '../../components/common/Badges';
import { EmptyState } from '../../components/common/EmptyState';
import { BarChart } from '../../components/charts/BarChart';
import { ContributionFormula } from '../../components/progress/ContributionFormula';
import { ProjectPicker } from '../../components/progress/ProjectPicker';
import { teamContribution, CONTRIBUTION_WEIGHTS } from '../../utils/progress';
import { formatDate } from '../../utils/helpers';

export default function MyContribution() {
  const { usersById, teamsById, tasks: allTasks } = useData();
  const { user, projects, tasks, activities } = useScope();
  const [projectId, setProjectId] = useState(projects.find((p) => p.status !== 'Completed')?.id || projects[0]?.id);
  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return <><PageHeader title="My Contribution" /><Card><EmptyState icon="bi-pie-chart" title="No projects yet" message="Your contribution appears here once you’re part of a project." /></Card></>;
  }

  const team = teamsById[project.teamId];
  const ptasks = tasks.filter((t) => t.projectId === project.id);
  const rows = teamContribution(team.members.map((m) => m.userId), ptasks, activities.filter((a) => a.projectId === project.id), allTasks);
  const me = rows.find((r) => r.userId === user.id) || { contribution: 0, completed: 0, subtasksDone: 0, evidence: 0, comments: 0, score: 0, activityCount: 0 };
  const rank = rows.findIndex((r) => r.userId === user.id) + 1;
  const myEvidence = ptasks.flatMap((t) => t.evidence.filter((e) => e.uploadedBy === user.id).map((e) => ({ ...e, task: t })));

  return (
    <>
      <PageHeader title="My Contribution" description="Your share of the team’s work, backed by tasks, evidence and discussion." actions={<ProjectPicker projects={projects} value={projectId} onChange={setProjectId} />} />
      <div className="mb-4"><ContributionFormula /></div>
      <div className="row g-4 mb-4">
        <div className="col-lg-4">
          <Card className="h-100">
            <div className="text-center">
              <ProgressRing value={me.contribution} label={`${me.contribution}%`} size={150} sub="of team’s work" color="var(--tn-accent)" />
              <p className="small tn-muted mt-3 mb-0">Ranked #{rank} of {rows.length} in {team.name} with {me.score} points.</p>
            </div>
          </Card>
        </div>
        <div className="col-lg-8">
          <div className="row g-3">
            <div className="col-6 col-md-3"><StatCard label="Tasks completed" value={me.completed} icon="bi-check2-circle" tone="done" sub={`${me.completed * CONTRIBUTION_WEIGHTS.completedTasks} pts`} /></div>
            <div className="col-6 col-md-3"><StatCard label="Subtasks done" value={me.subtasksDone} icon="bi-list-check" tone="todo" sub={`${me.subtasksDone * CONTRIBUTION_WEIGHTS.subtasksDone} pts`} /></div>
            <div className="col-6 col-md-3"><StatCard label="Evidence" value={me.evidence} icon="bi-paperclip" tone="accent" sub={`${me.evidence * CONTRIBUTION_WEIGHTS.evidence} pts`} /></div>
            <div className="col-6 col-md-3"><StatCard label="Comments" value={me.comments} icon="bi-chat-left-text" tone="primary" sub={`${me.comments * CONTRIBUTION_WEIGHTS.comments} pts`} /></div>
          </div>
          <Card title="Team contribution" subtitle="Contribution % per member" className="mt-3">
            <BarChart data={rows.map((r) => ({ label: usersById[r.userId]?.name.split(' ')[0] + (r.userId === user.id ? ' (you)' : ''), contribution: r.contribution }))} series={[{ key: 'contribution', label: 'Contribution', color: 'var(--tn-series-1)' }]} unit="%" height={200} />
          </Card>
        </div>
      </div>
      <Card title="Evidence I submitted" subtitle={`${myEvidence.length} items for ${project.title}`} flush>
        {myEvidence.length ? (
          <ul className="tn-list">
            {myEvidence.map((e) => (
              <li key={e.id}>
                <Link to={`/student/tasks/${e.task.id}`} className="tn-list-item">
                  <span className="tn-file-icon"><i className="bi bi-paperclip" /></span>
                  <span className="flex-grow-1 min-w-0"><span className="d-block fw-semi small text-truncate">{e.name}</span><span className="small-xs tn-muted">{e.task.title} · {formatDate(e.uploadedAt)}</span></span>
                  <ReviewBadge status={e.reviewStatus} />
                </Link>
              </li>
            ))}
          </ul>
        ) : <EmptyState icon="bi-paperclip" title="No evidence yet" message="Upload evidence from a task page to show your work to your guide." />}
      </Card>
    </>
  );
}
