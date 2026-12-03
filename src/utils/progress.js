/**
 * Progress & contribution calculations (pure functions – no React).
 *
 * Project Progress  = completed tasks / total tasks × 100
 * Completion Rate   = member's completed tasks / member's assigned tasks × 100
 * Contribution %    = member's contribution score / sum of all members' scores × 100
 *   where score     = completed tasks × 10 + completed subtasks × 2 + evidence submitted × 3
 *                     + comments × 1   (weights live in CONTRIBUTION_WEIGHTS)
 */
import { daysUntil, pct, toISODate, startOfDay } from './helpers';

export const CONTRIBUTION_WEIGHTS = {
  completedTasks: 10,
  subtasksDone: 2,
  evidence: 3,
  comments: 1,
};

const indexById = (tasks) => (Array.isArray(tasks) ? Object.fromEntries(tasks.map((t) => [t.id, t])) : tasks || {});

/** Dependencies of a task that are not yet completed. */
export function unmetDependencies(task, allTasks) {
  const map = indexById(allTasks);
  return (task.dependencies || []).map((id) => map[id]).filter((d) => d && d.status !== 'Completed');
}

/**
 * The status shown in the UI. Stored status is what users set; the effective status
 * also accounts for missed deadlines (Overdue) and unfinished dependencies (Blocked).
 */
export function effectiveStatus(task, allTasks) {
  if (task.status === 'Completed') return 'Completed';
  if (task.status === 'Overdue' || (task.deadline && daysUntil(task.deadline) < 0)) return 'Overdue';
  if (task.status === 'Blocked') return 'Blocked';
  if (allTasks && unmetDependencies(task, allTasks).length) return 'Blocked';
  return task.status;
}

export function withEffectiveStatus(tasks, allTasks = tasks) {
  const map = indexById(allTasks);
  return tasks.map((t) => ({ ...t, effectiveStatus: effectiveStatus(t, map) }));
}

export function taskStats(tasks, allTasks = tasks) {
  const map = indexById(allTasks);
  const s = { total: tasks.length, completed: 0, inProgress: 0, todo: 0, overdue: 0, blocked: 0 };
  tasks.forEach((t) => {
    const st = effectiveStatus(t, map);
    if (st === 'Completed') s.completed += 1;
    else if (st === 'In Progress') s.inProgress += 1;
    else if (st === 'Overdue') s.overdue += 1;
    else if (st === 'Blocked') s.blocked += 1;
    else s.todo += 1;
  });
  s.pending = s.total - s.completed;
  s.progress = pct(s.completed, s.total);
  return s;
}

export function subtaskProgress(task) {
  const total = task.subtasks?.length || 0;
  const done = task.subtasks?.filter((s) => s.done).length || 0;
  return { total, done, percent: pct(done, total) };
}

/** Per-member metrics inside a set of tasks (usually one project or one team). */
export function memberMetrics(userId, tasks, activities = [], allTasks = tasks) {
  const assigned = tasks.filter((t) => t.assigneeId === userId);
  const stats = taskStats(assigned, allTasks);
  const taskIds = new Set(tasks.map((t) => t.id));
  let evidence = 0;
  let comments = 0;
  let subtasksDone = 0;
  tasks.forEach((t) => {
    evidence += (t.evidence || []).filter((e) => e.uploadedBy === userId).length;
    comments += (t.comments || []).filter((c) => c.userId === userId).length;
  });
  assigned.forEach((t) => {
    subtasksDone += (t.subtasks || []).filter((s) => s.done).length;
  });
  const activityCount = activities.filter(
    (a) => a.userId === userId && (!a.taskId || taskIds.has(a.taskId)),
  ).length;
  const score =
    stats.completed * CONTRIBUTION_WEIGHTS.completedTasks +
    subtasksDone * CONTRIBUTION_WEIGHTS.subtasksDone +
    evidence * CONTRIBUTION_WEIGHTS.evidence +
    comments * CONTRIBUTION_WEIGHTS.comments;
  return {
    userId,
    assigned: stats.total,
    completed: stats.completed,
    inProgress: stats.inProgress,
    pending: stats.pending,
    overdue: stats.overdue,
    blocked: stats.blocked,
    completionRate: stats.progress,
    evidence,
    comments,
    subtasksDone,
    activityCount,
    score,
  };
}

/** Metrics for all members, including contribution share (%) that sums to ~100. */
export function teamContribution(memberIds, tasks, activities = [], allTasks = tasks) {
  const rows = memberIds.map((id) => memberMetrics(id, tasks, activities, allTasks));
  const totalScore = rows.reduce((sum, r) => sum + r.score, 0);
  return rows
    .map((r) => ({ ...r, contribution: totalScore ? Math.round((r.score / totalScore) * 1000) / 10 : 0 }))
    .sort((a, b) => b.contribution - a.contribution);
}

/** Activity counts per day for the last `days` days (oldest first). */
export function activitySeries(activities, days = 14) {
  const today = startOfDay();
  const buckets = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    buckets.push({ date: toISODate(d), count: 0 });
  }
  const map = Object.fromEntries(buckets.map((b) => [b.date, b]));
  activities.forEach((a) => {
    const key = toISODate(a.createdAt);
    if (map[key]) map[key].count += 1;
  });
  return buckets;
}

export function upcomingDeadlines(tasks, limit = 5, allTasks = tasks) {
  return withEffectiveStatus(tasks, allTasks)
    .filter((t) => t.effectiveStatus !== 'Completed')
    .sort((a, b) => (a.deadline > b.deadline ? 1 : -1))
    .slice(0, limit);
}

export function projectHealth(project, stats) {
  if (project.status === 'Completed') return { label: 'Completed', tone: 'done' };
  const total = daysUntil(project.endDate) - daysUntil(project.startDate);
  const elapsed = -daysUntil(project.startDate);
  const expected = total > 0 ? Math.min(100, Math.max(0, Math.round((elapsed / total) * 100))) : 100;
  const gap = expected - stats.progress;
  if (stats.overdue >= 3 || gap > 25) return { label: 'At risk', tone: 'overdue', expected };
  if (stats.overdue > 0 || gap > 10) return { label: 'Needs attention', tone: 'blocked', expected };
  return { label: 'On track', tone: 'done', expected };
}
