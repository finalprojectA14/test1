import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { Segmented } from '../../components/common/Tabs';
import { Person } from '../../components/common/Avatar';
import { ReviewBadge } from '../../components/common/Badges';
import { EmptyState } from '../../components/common/EmptyState';
import { ReviewEvidenceModal } from '../../components/tasks/EvidenceSection';
import { formatDateTime, formatBytes } from '../../utils/helpers';

export default function EvidenceReview() {
  const { usersById, projectsById, teamsById } = useData();
  const { tasks, projects } = useScope();
  const [status, setStatus] = useState('Pending');
  const [project, setProject] = useState('All');
  const [reviewing, setReviewing] = useState(null);

  const items = useMemo(() => tasks.flatMap((t) => t.evidence.map((e) => ({ ...e, task: t }))).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)), [tasks]);
  const count = (s) => items.filter((e) => e.reviewStatus === s).length;
  const list = items.filter((e) => (status === 'All' || e.reviewStatus === status) && (project === 'All' || e.task.projectId === project));

  return (
    <>
      <PageHeader title="Evidence Review" description="Check the proof of work students submit for their tasks, and approve it or ask for changes." />
      <Card flush>
        <div className="tn-filterbar">
          <Segmented label="Review status" value={status} onChange={setStatus} options={[
            { value: 'Pending', label: 'Pending', count: count('Pending') },
            { value: 'Needs Revision', label: 'Needs revision', count: count('Needs Revision') },
            { value: 'Approved', label: 'Approved', count: count('Approved') },
            { value: 'All', label: 'All', count: items.length },
          ]} />
          <select className="form-select form-select-sm" aria-label="Project" value={project} onChange={(e) => setProject(e.target.value)}>
            <option value="All">All projects</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </div>
        {list.length ? (
          <div className="table-responsive">
            <table className="tn-table tn-table-stack">
              <thead><tr><th>Evidence</th><th>Submitted by</th><th>Task</th><th>Submitted</th><th>Status</th><th className="text-end">Action</th></tr></thead>
              <tbody>
                {list.map((e) => (
                  <tr key={e.id}>
                    <td style={{ maxWidth: 260 }}>
                      <div className="fw-semi small text-truncate">{e.name}</div>
                      <div className="small-xs tn-muted text-truncate">{e.note || (e.size ? formatBytes(e.size) : e.link)}</div>
                      {e.link && <a href={e.link} target="_blank" rel="noreferrer" className="small-xs">Open link</a>}
                    </td>
                    <td data-label="Submitted by"><Person user={usersById[e.uploadedBy]} meta={teamsById[projectsById[e.task.projectId]?.teamId]?.name} /></td>
                    <td data-label="Task" style={{ maxWidth: 240 }}><Link to={`/faculty/tasks/${e.task.id}`} className="small d-block text-truncate">{e.task.title}</Link><div className="small-xs tn-muted text-truncate">{projectsById[e.task.projectId]?.title}</div></td>
                    <td data-label="Submitted" className="small">{formatDateTime(e.uploadedAt)}</td>
                    <td data-label="Status"><ReviewBadge status={e.reviewStatus} /></td>
                    <td data-label="Action" className="text-end"><button type="button" className={`btn btn-sm ${e.reviewStatus === 'Pending' ? 'btn-primary' : 'btn-light'}`} onClick={() => setReviewing(e)}>{e.reviewStatus === 'Pending' ? 'Review' : 'Change review'}</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon="bi-patch-check" title={status === 'Pending' ? 'No evidence waiting for review' : 'No evidence here'} message="New submissions from your teams will appear here." />}
      </Card>
      <ReviewEvidenceModal key={reviewing?.id || 'none'} evidence={reviewing} task={reviewing?.task} onClose={() => setReviewing(null)} />
    </>
  );
}
