import { useState } from 'react';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { useTaskFilters } from '../../hooks/useTaskFilters';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { Segmented } from '../../components/common/Tabs';
import { EmptyState } from '../../components/common/EmptyState';
import { TaskTable } from '../../components/tasks/TaskTable';
import { TaskFilterBar } from '../../components/tasks/TaskFilterBar';
import { KanbanBoard } from '../../components/tasks/KanbanBoard';
import { taskStats } from '../../utils/progress';

export default function MyTasks() {
  const { tasks: allTasks } = useData();
  const { myTasks, projects } = useScope();
  const [view, setView] = useState('list');
  const f = useTaskFilters(myTasks);
  const s = taskStats(myTasks, allTasks);

  return (
    <>
      <PageHeader
        title="My Tasks"
        description="Everything assigned to you across your projects. Open a task to update its status, tick off subtasks, upload evidence or comment."
        actions={<Segmented label="View" value={view} onChange={setView} options={[{ value: 'list', label: 'List', icon: 'bi-list-ul' }, { value: 'board', label: 'Board', icon: 'bi-kanban' }]} />}
      />
      <div className="mb-3">
        <Segmented
          label="Quick filter"
          value={f.filters.status}
          onChange={(v) => f.set('status', v)}
          options={[
            { value: 'All', label: 'All', count: s.total },
            { value: 'Pending', label: 'Pending', count: s.pending },
            { value: 'In Progress', label: 'In progress', count: s.inProgress },
            { value: 'Completed', label: 'Completed', count: s.completed },
            { value: 'Overdue', label: 'Overdue', count: s.overdue },
            { value: 'Blocked', label: 'Blocked', count: s.blocked },
          ]}
        />
      </div>
      {view === 'list' ? (
        <Card flush>
          <TaskFilterBar {...f} projects={projects} />
          {f.filtered.length ? <TaskTable tasks={f.filtered} showAssignee={false} /> : (
            <EmptyState icon="bi-check2-all" title={myTasks.length ? 'No tasks match' : 'No tasks assigned yet'} message={myTasks.length ? 'Try a different filter.' : 'Your team leader will assign tasks to you here.'} action={f.active && <button type="button" className="btn btn-light btn-sm" onClick={f.reset}>Clear filters</button>} />
          )}
        </Card>
      ) : (
        <>
          <p className="small tn-muted">Drag a card to another column to change its status. Tasks with unfinished dependencies can’t move to In Progress or Completed.</p>
          <KanbanBoard tasks={f.filtered} canMove={() => true} />
        </>
      )}
    </>
  );
}
