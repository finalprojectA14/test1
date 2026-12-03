import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { useTaskFilters } from '../../hooks/useTaskFilters';
import { useAsyncAction } from '../../hooks/useAsyncAction';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { Segmented } from '../../components/common/Tabs';
import { EmptyState } from '../../components/common/EmptyState';
import { ConfirmDialog } from '../../components/common/Modal';
import { TaskTable } from '../../components/tasks/TaskTable';
import { TaskFilterBar } from '../../components/tasks/TaskFilterBar';
import { KanbanBoard } from '../../components/tasks/KanbanBoard';
import { taskStats } from '../../utils/progress';

export default function TaskList() {
  const { actions, tasks: allTasks } = useData();
  const { tasks, projects, activeProjects, memberIds } = useScope();
  const navigate = useNavigate();
  const [view, setView] = useState('list');
  const [toDelete, setToDelete] = useState(null);
  const [deleteTask, deleting] = useAsyncAction(actions.deleteTask, 'Task deleted');
  const f = useTaskFilters(tasks, activeProjects[0] && projects.length > 1 ? { project: activeProjects[0].id } : {});
  const scoped = f.filters.project === 'All' ? tasks : tasks.filter((t) => t.projectId === f.filters.project);
  const s = taskStats(scoped, allTasks);

  return (
    <>
      <PageHeader
        title="Task List"
        description="Create, assign and track every task in your projects."
        actions={(
          <>
            <Segmented label="View" value={view} onChange={setView} options={[{ value: 'list', label: 'List', icon: 'bi-list-ul' }, { value: 'board', label: 'Board', icon: 'bi-kanban' }]} />
            <Link to="/leader/tasks/new" className="btn btn-primary"><i className="bi bi-plus-lg" /> Create task</Link>
          </>
        )}
      />
      <div className="mb-3">
        <Segmented
          label="Quick filter"
          value={f.filters.status}
          onChange={(v) => f.set('status', v)}
          options={[
            { value: 'All', label: 'All', count: s.total },
            { value: 'To Do', label: 'To do', count: s.todo },
            { value: 'In Progress', label: 'In progress', count: s.inProgress },
            { value: 'Completed', label: 'Completed', count: s.completed },
            { value: 'Overdue', label: 'Overdue', count: s.overdue },
            { value: 'Blocked', label: 'Blocked', count: s.blocked },
          ]}
        />
      </div>
      {view === 'list' ? (
        <Card flush>
          <TaskFilterBar {...f} assigneeIds={memberIds} projects={projects} />
          {f.filtered.length ? (
            <TaskTable tasks={f.filtered} onEdit={(t) => navigate(`/leader/tasks/${t.id}/edit`)} onDelete={setToDelete} />
          ) : (
            <EmptyState icon="bi-list-task" title={tasks.length ? 'No tasks match these filters' : 'No tasks yet'} message={tasks.length ? 'Try a different filter.' : 'Create a task and assign it to a team member.'} action={f.active ? <button type="button" className="btn btn-light btn-sm" onClick={f.reset}>Clear filters</button> : <Link to="/leader/tasks/new" className="btn btn-primary btn-sm">Create task</Link>} />
          )}
        </Card>
      ) : (
        <>
          <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
            {projects.length > 1 && (
              <select className="form-select form-select-sm w-auto" aria-label="Project" value={f.filters.project} onChange={(e) => f.set('project', e.target.value)}>
                <option value="All">All projects</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            )}
            <span className="small tn-muted">Drag cards between columns to change status.</span>
          </div>
          <KanbanBoard tasks={f.filtered} canMove={() => true} />
        </>
      )}
      <ConfirmDialog open={Boolean(toDelete)} onClose={() => setToDelete(null)} pending={deleting} onConfirm={async () => { await deleteTask(toDelete.id); setToDelete(null); }} title="Delete this task?" message={`“${toDelete?.title}” and its subtasks, evidence and comments will be permanently removed.`} confirmLabel="Delete task" />
    </>
  );
}
