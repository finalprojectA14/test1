import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Person, AvatarStack } from '../../components/common/Avatar';
import { ProgressBar } from '../../components/common/Progress';
import { EmptyState } from '../../components/common/EmptyState';
import { taskStats, projectHealth } from '../../utils/progress';

export default function TeamsList() {
  const { usersById, tasks: allTasks } = useData();
  const { teams, projects, tasks } = useScope();
  const [q, setQ] = useState('');
  const list = teams.filter((t) => !q.trim() || `${t.name} ${t.members.map((m) => usersById[m.userId]?.name).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <>
      <PageHeader title="Teams" description="All student teams you guide." actions={(
        <div className="tn-input-icon" style={{ minWidth: 260 }}>
          <i className="bi bi-search" aria-hidden="true" />
          <input type="search" className="form-control" placeholder="Search teams or students" aria-label="Search teams" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      )} />
      {list.length === 0 && <div className="tn-card"><EmptyState icon="bi-people" title={teams.length ? 'No teams match' : 'No teams assigned yet'} message={teams.length ? 'Try another search.' : 'Teams appear here when a team leader chooses you as their guide.'} /></div>}
      <div className="row g-3">
        {list.map((t) => {
          const tp = projects.filter((p) => p.teamId === t.id);
          const current = tp.find((p) => p.status !== 'Completed') || tp[0];
          const s = taskStats(tasks.filter((k) => k.projectId === current?.id), allTasks);
          const h = current ? projectHealth(current, s) : null;
          return (
            <div className="col-md-6 col-xxl-4" key={t.id}>
              <Link to={`/faculty/teams/${t.id}`} className="tn-card tn-card-body tn-project-card">
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div><h3 className="mt-0">{t.name}</h3><div className="small tn-muted">{t.members.length} members · {tp.length} {tp.length === 1 ? 'project' : 'projects'}</div></div>
                  {h && <span className={`tn-badge ${h.tone}`}>{h.label}</span>}
                </div>
                <div className="my-3"><Person user={usersById[t.leaderId]} meta="Team leader" /></div>
                <div className="mt-auto">
                  <div className="small fw-semi text-truncate mb-1">{current?.title || 'No project yet'}</div>
                  <ProgressBar value={s.progress} showValue />
                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <AvatarStack users={t.members.map((m) => usersById[m.userId])} />
                    <span className="small-xs tn-muted">{s.overdue} overdue · {s.completed}/{s.total} done</span>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </>
  );
}
