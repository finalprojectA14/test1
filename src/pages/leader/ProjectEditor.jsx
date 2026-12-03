import { Link, useNavigate, useParams } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { useAsyncAction } from '../../hooks/useAsyncAction';
import { PageHeader } from '../../components/common/PageHeader';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { ProjectForm } from '../../components/projects/ProjectForm';

/** Create Project (/leader/projects/new) and Edit Project (/leader/projects/:id/edit). */
export default function ProjectEditor() {
  const { projectId } = useParams();
  const { actions } = useData();
  const { teams, projects } = useScope();
  const navigate = useNavigate();
  const editing = projects.find((p) => p.id === projectId);
  const [create, creating] = useAsyncAction(actions.createProject, (p) => `Project “${p.title}” created`);
  const [update, updating] = useAsyncAction(actions.updateProject, 'Project saved');

  if (projectId && !editing) {
    return <Card><EmptyState icon="bi-folder-x" title="Project not found" message="You can only edit projects for teams you lead." action={<Link to="/leader/projects" className="btn btn-primary btn-sm">View projects</Link>} /></Card>;
  }

  if (!teams.length) {
    return (
      <>
        <PageHeader title="Create Project" crumbs={[{ label: 'Projects', to: '/leader/projects' }, { label: 'Create' }]} />
        <Card><EmptyState icon="bi-people" title="Create a team first" message="Every project belongs to a team with a faculty guide." action={<Link to="/leader/team" className="btn btn-primary btn-sm">Create a team</Link>} /></Card>
      </>
    );
  }

  const onSubmit = async (values) => {
    if (editing) {
      const ok = await update(editing.id, values);
      if (ok) navigate(`/leader/projects/${editing.id}`);
    } else {
      const p = await create(values);
      if (p) navigate(`/leader/projects/${p.id}`);
    }
  };

  return (
    <>
      <PageHeader
        title={editing ? 'Edit Project' : 'Create Project'}
        description={editing ? editing.title : 'Set up a new academic project for one of your teams.'}
        crumbs={[{ label: 'Projects', to: '/leader/projects' }, ...(editing ? [{ label: editing.title, to: `/leader/projects/${editing.id}` }] : []), { label: editing ? 'Edit' : 'Create' }]}
      />
      <Card>
        <ProjectForm
          initial={editing}
          teams={teams}
          onSubmit={onSubmit}
          onCancel={() => navigate(editing ? `/leader/projects/${editing.id}` : '/leader/projects')}
          submitLabel={editing ? 'Save changes' : 'Create project'}
          pending={creating || updating}
        />
      </Card>
    </>
  );
}
