/**
 * Mock persistence engine used while no backend is configured.
 * Data lives in localStorage under STORAGE_KEYS.DB and is seeded from data/mockData.js.
 * A real backend replaces this module entirely – nothing in the UI imports it directly.
 */
import { buildSeed } from '../data/mockData';
import { storage } from '../utils/storage';
import { STORAGE_KEYS } from '../utils/constants';
import { uid } from '../utils/helpers';

let db = storage.get(STORAGE_KEYS.DB);
if (!db || !db.version) {
  db = buildSeed();
  storage.set(STORAGE_KEYS.DB, db);
}

const persist = () => storage.set(STORAGE_KEYS.DB, db);

export const mockDb = {
  all: (collection) => db[collection],
  find: (collection, id) => db[collection].find((x) => x.id === id),
  where: (collection, fn) => db[collection].filter(fn),
  insert(collection, item) {
    db[collection].unshift(item);
    persist();
    return item;
  },
  update(collection, id, patch) {
    const item = db[collection].find((x) => x.id === id);
    if (!item) return null;
    Object.assign(item, typeof patch === 'function' ? patch(item) : patch);
    persist();
    return item;
  },
  /** Mutate an item in place with a callback, then persist. */
  mutate(collection, id, fn) {
    const item = db[collection].find((x) => x.id === id);
    if (!item) return null;
    fn(item);
    persist();
    return item;
  },
  remove(collection, id) {
    db[collection] = db[collection].filter((x) => x.id !== id);
    persist();
  },
  removeWhere(collection, fn) {
    db[collection] = db[collection].filter((x) => !fn(x));
    persist();
  },
  /** Server-side side effects the backend would normally own. */
  logActivity({ userId, projectId, taskId, type, message }) {
    db.activities.unshift({ id: uid('a'), userId, projectId, taskId, type, message, createdAt: new Date().toISOString() });
    persist();
  },
  notify({ userId, title, message, type = 'info', link = '' }) {
    if (!userId) return;
    db.notifications.unshift({ id: uid('n'), userId, title, message, type, link, read: false, createdAt: new Date().toISOString() });
    persist();
  },
  reset() {
    db = buildSeed();
    persist();
  },
};
