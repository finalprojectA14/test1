import api, { request } from './api';
import { mockDb } from './mockDb';

export const notificationService = {
  list(userId) {
    return request({
      api: () => api.get('/notifications'),
      mock: () => mockDb.where('notifications', (n) => n.userId === userId),
    });
  },

  markRead(id) {
    return request({
      api: () => api.patch(`/notifications/${id}/read`),
      mock: () => mockDb.update('notifications', id, { read: true }),
    });
  },

  markAllRead(userId) {
    return request({
      api: () => api.post('/notifications/read-all'),
      mock: () => {
        mockDb.where('notifications', (n) => n.userId === userId && !n.read).forEach((n) => mockDb.update('notifications', n.id, { read: true }));
        return { ok: true };
      },
    });
  },

  remove(id) {
    return request({
      api: () => api.delete(`/notifications/${id}`),
      mock: () => {
        mockDb.remove('notifications', id);
        return { ok: true };
      },
    });
  },
};
