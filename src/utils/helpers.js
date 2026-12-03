const DAY = 24 * 60 * 60 * 1000;

export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

export const startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

/** ISO date (yyyy-mm-dd) offset by n days from today – used to keep demo data fresh. */
export const daysFromNow = (n) => {
  const d = startOfDay();
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

/** ISO datetime offset by n days (and optional hours) from now. */
export const dateTimeFromNow = (days, hours = 0) =>
  new Date(Date.now() + days * DAY + hours * 3600 * 1000).toISOString();

export const toISODate = (d) => {
  const x = new Date(d);
  const m = String(x.getMonth() + 1).padStart(2, '0');
  const day = String(x.getDate()).padStart(2, '0');
  return `${x.getFullYear()}-${m}-${day}`;
};

export const formatDate = (value, opts = {}) => {
  if (!value) return '—';
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', ...opts });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

/** Whole days between today and a yyyy-mm-dd date (negative = past). */
export const daysUntil = (isoDate) => {
  if (!isoDate) return null;
  const target = startOfDay(new Date(`${isoDate}T00:00:00`));
  return Math.round((target - startOfDay()) / DAY);
};

export const relativeDue = (isoDate) => {
  const n = daysUntil(isoDate);
  if (n === null) return 'No deadline';
  if (n === 0) return 'Due today';
  if (n === 1) return 'Due tomorrow';
  if (n > 1) return `Due in ${n} days`;
  if (n === -1) return '1 day overdue';
  return `${Math.abs(n)} days overdue`;
};

export const timeAgo = (value) => {
  if (!value) return '';
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days} d ago`;
  return formatDate(value);
};

export const initials = (name = '') =>
  name
    .replace(/^(Dr|Prof)\.?\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

export const formatBytes = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const pct = (part, total) => (total ? Math.round((part / total) * 100) : 0);

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export const byDateDesc = (key) => (a, b) => new Date(b[key]) - new Date(a[key]);
export const byDateAsc = (key) => (a, b) => new Date(a[key]) - new Date(b[key]);

export const classNames = (...args) => args.filter(Boolean).join(' ');
