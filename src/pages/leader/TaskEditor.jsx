import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { useAsyncAction } from '../../hooks/useAsyncAction';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { TaskForm } from '../../components/tasks/TaskForm';

/** Create Task (/leader/tasks/new) and Edit Task (/leader/tasks/:taskId/edit). */
export default function TaskEditor() {
  const { taskId } = useParams();
  const [params] = useSearchParams();
  const { actions, tasksById } = useData();
  const { activeProjects, projects } = useScope();
  const navigate = useNavigate();
  const task = taskId ? tasksById[taskId] : null;
  const editable = task && projects.some((p) => p.id === task.projectId);
  const [create, creating] = useAsyncAction(actions.createTask, (t) => `Task “${t.title}” created and assigned`);
  const [update, updating] = useAsyncAction(actions.updateTask, 'Task saved');

  if (taskId && !editable) {
    return <Card><EmptyState icon="bi-search" title="Task not found" message="You can only edit tasks in projects you lead." action={<Link to="/leader/tasks" className="btn btn-primary btn-sm">Back to tasks</Link>} /></Card>;
  }
  const choices = task ? projects : activeProjects;
  if (!choices.length) {
    return (
      <>
        <PageHeader title="Create Task" crumbs={[{ label: 'Task List', to: '/leader/tasks' }, { label: 'Create' }]} />
        <Card><EmptyState icon="bi-folder-plus" title="Create a project first" message="Tasks belong to an active project." action={<Link to="/leader/projects/new" className="btn btn-primary btn-sm">Create project</Link>} /></Card>
      </>
    );
  }

  const preselect = params.get('project');
  const initial = task || (preselect && choices.some((p) => p.id === preselect) ? { projectId: preselect } : undefined);

  const onSubmit = async (values) => {
    if (task) {
      const ok = await update(task.id, values);
      if (ok) navigate(`/leader/tasks/${task.id}`);
    } else {
      const t = await create(values);
      if (t) navigate(`/leader/tasks/${t.id}`);
    }
  };

  return (
    <>
      <PageHeader
        title={task ? 'Edit Task' : 'Create Task'}
        description={task ? task.title : 'Define the work, assign an owner and set a deadline.'}
        crumbs={[{ label: 'Task List', to: '/leader/tasks' }, ...(task ? [{ label: task.title, to: `/leader/tasks/${task.id}` }] : []), { label: task ? 'Edit' : 'Create' }]}
      />
      <Card>
        <TaskForm
          initial={initial}
          projects={choices}
          onSubmit={onSubmit}
          onCancel={() => navigate(task ? `/leader/tasks/${task.id}` : '/leader/tasks')}
          submitLabel={task ? 'Save changes' : 'Create task'}
          pending={creating || updating}
        />
      </Card>
    </>
  );
}
