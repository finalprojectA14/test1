import api, { request } from './api';
import { mockDb } from './mockDb';
import { uid } from '../utils/helpers';

export const projectService = {
  list() {
    return request({ api: () => api.get('/projects'), mock: () => mockDb.all('projects') });
  },

  get(id) {
    return request({ api: () => api.get(`/projects/${id}`), mock: () => mockDb.find('projects', id) });
  },

  create(values, actorId) {
    return request({
      api: () => api.post('/projects', values),
      mock: () => {
        const project = mockDb.insert('projects', { id: uid('p'), ...values, createdBy: actorId, createdAt: new Date().toISOString() });
        mockDb.logActivity({ userId: actorId, projectId: project.id, type: 'project', message: `created project “${project.title}”` });
        const team = mockDb.find('teams', project.teamId);
        team?.members.filter((m) => m.userId !== actorId).forEach((m) =>
          mockDb.notify({ userId: m.userId, title: 'New project', message: `You were added to “${project.title}”.`, type: 'info', link: `projects/${project.id}` }),
        );
        if (team?.facultyId) mockDb.notify({ userId: team.facultyId, title: 'New project to guide', message: `${team.name} created “${project.title}”.`, type: 'info', link: `projects/${project.id}` });
        return project;
      },
    });
  },

  update(id, values, actorId) {
    return request({
      api: () => api.put(`/projects/${id}`, values),
      mock: () => {
        const before = mockDb.find('projects', id);
        const completing = values.status === 'Completed' && before.status !== 'Completed';
        const project = mockDb.update('projects', id, { ...values, ...(completing ? { completedAt: new Date().toISOString() } : {}) });
        mockDb.logActivity({ userId: actorId, projectId: id, type: completing ? 'complete' : 'project', message: completing ? `marked project “${project.title}” as completed` : `updated project “${project.title}”` });
        if (completing) {
          const team = mockDb.find('teams', project.teamId);
          mockDb.notify({ userId: team?.facultyId, title: 'Project completed', message: `${team?.name} completed “${project.title}”.`, type: 'complete', link: 'completion' });
        }
        return project;
      },
    });
  },

  remove(id, actorId) {
    return request({
      api: () => api.delete(`/projects/${id}`),
      mock: () => {
        const project = mockDb.find('projects', id);
        mockDb.remove('projects', id);
        mockDb.removeWhere('tasks', (t) => t.projectId === id);
        mockDb.logActivity({ userId: actorId, type: 'project', message: `deleted project “${project?.title}”` });
        return { ok: true };
      },
    });
  },
};
