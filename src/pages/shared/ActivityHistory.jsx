import { useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { Segmented } from '../../components/common/Tabs';
import { EmptyState } from '../../components/common/EmptyState';
import { ActivityTimeline, ACTIVITY_META } from '../../components/common/ActivityTimeline';
import { LineChart } from '../../components/charts/LineChart';
import { activitySeries } from '../../utils/progress';
import { formatDate } from '../../utils/helpers';

const TYPE_LABELS = { task: 'Tasks created', status: 'Status changes', complete: 'Completions', subtask: 'Subtasks', evidence: 'Evidence', review: 'Reviews', comment: 'Comments', team: 'Team changes', project: 'Projects', assign: 'Assignments' };
const PAGE = 25;

export default function ActivityHistory() {
  const { user } = useAuth();
  const { usersById } = useData();
  const { activities, projects, memberIds } = useScope();
  const [scope, setScope] = useState(user.role === 'student' ? 'mine' : 'all');
  const [type, setType] = useState('All');
  const [project, setProject] = useState('All');
  const [member, setMember] = useState('All');
  const [range, setRange] = useState('30');
  const [shown, setShown] = useState(PAGE);

  const list = useMemo(() => {
    const since = range === 'all' ? 0 : Date.now() - Number(range) * 86400000;
    return activities
      .filter((a) => (scope === 'mine' ? a.userId === user.id : true))
      .filter((a) => type === 'All' || a.type === type)
      .filter((a) => project === 'All' || a.projectId === project)
      .filter((a) => member === 'All' || a.userId === member)
      .filter((a) => new Date(a.createdAt).getTime() >= since)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [activities, scope, type, project, member, range, user.id]);

  const series = activitySeries(list, 14).map((d) => ({ label: formatDate(d.date, { year: undefined }), value: d.count }));
  const grouped = useMemo(() => {
    const g = [];
    list.slice(0, shown).forEach((a) => {
      const key = formatDate(a.createdAt, { weekday: 'long' });
      if (!g.length || g[g.length - 1].key !== key) g.push({ key, items: [] });
      g[g.length - 1].items.push(a);
    });
    return g;
  }, [list, shown]);

  return (
    <>
      <PageHeader title="Activity History" description="A complete record of who did what, and when, across your projects." />
      <Card title="Activity over the last 14 days" subtitle={`${list.length} matching events in the selected range`} className="mb-4">
        <LineChart points={series} height={180} />
      </Card>
      <Card flush>
        <div className="tn-filterbar">
          {user.role === 'student' && (
            <Segmented label="Whose activity" value={scope} onChange={(v) => { setScope(v); setShown(PAGE); }} options={[{ value: 'mine', label: 'My activity' }, { value: 'all', label: 'Team activity' }]} />
          )}
          <select className="form-select form-select-sm" aria-label="Activity type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="All">All activity types</option>
            {Object.keys(ACTIVITY_META).map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
          </select>
          {projects.length > 1 && (
            <select className="form-select form-select-sm" aria-label="Project" value={project} onChange={(e) => setProject(e.target.value)}>
              <option value="All">All projects</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          )}
          {(user.role !== 'student' || scope === 'all') && (
            <select className="form-select form-select-sm" aria-label="Member" value={member} onChange={(e) => setMember(e.target.value)}>
              <option value="All">All members</option>
              {memberIds.map((id) => <option key={id} value={id}>{usersById[id]?.name}</option>)}
            </select>
          )}
          <select className="form-select form-select-sm" aria-label="Date range" value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="all">All time</option>
          </select>
        </div>
        <div className="tn-card-body">
          {grouped.length === 0 && <EmptyState icon="bi-clock-history" title="No activity in this range" message="Widen the date range or clear a filter." />}
          {grouped.map((g) => (
            <div key={g.key} className="mb-3">
              <h3 className="small fw-semi tn-muted mb-3">{g.key}</h3>
              <ActivityTimeline items={g.items} showProject />
            </div>
          ))}
          {shown < list.length && (
            <div className="text-center"><button type="button" className="btn btn-light btn-sm" onClick={() => setShown((s) => s + PAGE)}>Show more ({list.length - shown} remaining)</button></div>
          )}
        </div>
      </Card>
    </>
  );
}
