import { useMemo, useState } from 'react';

const PRIORITY_RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 };

/** Search + filter + sort state for any task list. Tasks should carry effectiveStatus. */
export function useTaskFilters(tasks, initial = {}) {
  const [filters, setFilters] = useState({ q: '', status: 'All', priority: 'All', assignee: 'All', project: 'All', sort: 'deadline', ...initial });

  const set = (key, value) => setFilters((f) => ({ ...f, [key]: value }));
  const reset = () => setFilters({ q: '', status: 'All', priority: 'All', assignee: 'All', project: 'All', sort: 'deadline', ...initial });

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (q && !`${t.title} ${t.description}`.toLowerCase().includes(q)) return false;
      if (filters.status === 'Pending' && t.effectiveStatus === 'Completed') return false;
      if (!['All', 'Pending'].includes(filters.status) && t.effectiveStatus !== filters.status) return false;
      if (filters.priority !== 'All' && t.priority !== filters.priority) return false;
      if (filters.assignee !== 'All' && t.assigneeId !== filters.assignee) return false;
      if (filters.project !== 'All' && t.projectId !== filters.project) return false;
      return true;
    });
    const sorters = {
      deadline: (a, b) => (a.deadline > b.deadline ? 1 : -1),
      priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
      title: (a, b) => a.title.localeCompare(b.title),
      updated: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    };
    return [...list].sort(sorters[filters.sort] || sorters.deadline);
  }, [tasks, filters]);

  const active = filters.q || ['status', 'priority', 'assignee', 'project'].some((k) => filters[k] !== 'All');

  return { filters, set, reset, filtered, active };
}
