import { TASK_PRIORITIES, TASK_STATUSES } from '../../utils/constants';
import { useData } from '../../hooks/useData';

export function TaskFilterBar({ filters, set, reset, active, assigneeIds, projects, extra }) {
  const { usersById } = useData();
  return (
    <div className="tn-filterbar">
      <div className="tn-input-icon">
        <i className="bi bi-search" aria-hidden="true" />
        <input type="search" className="form-control form-control-sm" placeholder="Search by title or description" aria-label="Search tasks" value={filters.q} onChange={(e) => set('q', e.target.value)} />
      </div>
      <select className="form-select form-select-sm" aria-label="Filter by status" value={filters.status} onChange={(e) => set('status', e.target.value)}>
        <option value="All">All statuses</option>
        <option value="Pending">Pending (not completed)</option>
        {TASK_STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select className="form-select form-select-sm" aria-label="Filter by priority" value={filters.priority} onChange={(e) => set('priority', e.target.value)}>
        <option value="All">All priorities</option>
        {TASK_PRIORITIES.map((p) => <option key={p}>{p}</option>)}
      </select>
      {assigneeIds && (
        <select className="form-select form-select-sm" aria-label="Filter by member" value={filters.assignee} onChange={(e) => set('assignee', e.target.value)}>
          <option value="All">All members</option>
          {assigneeIds.map((id) => <option key={id} value={id}>{usersById[id]?.name}</option>)}
        </select>
      )}
      {projects && projects.length > 1 && (
        <select className="form-select form-select-sm" aria-label="Filter by project" value={filters.project} onChange={(e) => set('project', e.target.value)}>
          <option value="All">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select>
      )}
      <select className="form-select form-select-sm" aria-label="Sort tasks" value={filters.sort} onChange={(e) => set('sort', e.target.value)}>
        <option value="deadline">Sort: Deadline</option>
        <option value="priority">Sort: Priority</option>
        <option value="updated">Sort: Recently updated</option>
        <option value="title">Sort: Title A–Z</option>
      </select>
      {active && <button type="button" className="btn btn-link btn-sm" onClick={reset}>Clear filters</button>}
      {extra && <div className="ms-auto d-flex gap-2">{extra}</div>}
    </div>
  );
}
