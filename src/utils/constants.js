export const ROLES = {
  STUDENT: 'student',
  LEADER: 'leader',
  FACULTY: 'faculty',
};

export const ROLE_LABELS = {
  student: 'Student',
  leader: 'Team Leader',
  faculty: 'Faculty Guide',
};

export const TASK_STATUSES = ['To Do', 'In Progress', 'Completed', 'Overdue', 'Blocked'];

export const TASK_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const PROJECT_STATUSES = ['Planning', 'Active', 'On Hold', 'Completed'];

export const PROJECT_CATEGORIES = [
  'Web Application',
  'Mobile Application',
  'Machine Learning / AI',
  'Internet of Things',
  'Data Analytics',
  'Research',
  'Other',
];

export const MEMBER_ROLES = [
  'Team Leader',
  'Frontend Developer',
  'Backend Developer',
  'UI/UX Designer',
  'ML Engineer',
  'Tester / QA',
  'Documentation',
  'Hardware Engineer',
  'Researcher',
];

export const EVIDENCE_REVIEW = ['Pending', 'Approved', 'Needs Revision'];

// Status → visual tokens (used by StatusBadge, charts and legends)
export const STATUS_META = {
  'To Do': { cls: 'todo', icon: 'bi-circle', color: '#7A8599' },
  'In Progress': { cls: 'progress', icon: 'bi-arrow-repeat', color: '#257de0' },
  Completed: { cls: 'done', icon: 'bi-check-circle-fill', color: '#1E8A5A' },
  Overdue: { cls: 'overdue', icon: 'bi-exclamation-octagon-fill', color: '#D2423B' },
  Blocked: { cls: 'blocked', icon: 'bi-slash-circle', color: '#C27A0E' },
};

export const PRIORITY_META = {
  Low: { cls: 'low', icon: 'bi-chevron-down' },
  Medium: { cls: 'medium', icon: 'bi-dash-lg' },
  High: { cls: 'high', icon: 'bi-chevron-up' },
  Critical: { cls: 'critical', icon: 'bi-chevron-double-up' },
};

export const STORAGE_KEYS = {
  DB: 'tasknest.db.v1',
  SESSION: 'tasknest.session.v1',
  SIDEBAR: 'tasknest.sidebar.v1',
};

export const MAX_EVIDENCE_MB = 10;
