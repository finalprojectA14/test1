import api, { request } from './api';
import { mockDb } from './mockDb';

export const activityService = {
  list() {
    return request({ api: () => api.get('/activities'), mock: () => mockDb.all('activities') });
  },
};
