import { initials } from '../../utils/helpers';

const PALETTE = ['#3149c9', '#1e8a5a', '#b4580c', '#7a3fc2', '#0f7f8c', '#c23a6b', '#4d5b7c', '#8a6d0b'];

const colorFor = (seed = '') => {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
};

export function Avatar({ user, size = '', title }) {
  if (!user) return <span className={`tn-avatar ${size}`} style={{ background: '#a7afc2' }} aria-hidden="true">?</span>;
  return (
    <span className={`tn-avatar ${size}`} style={{ background: colorFor(user.id) }} title={title ?? user.name} aria-hidden="true">
      {initials(user.name)}
    </span>
  );
}

export function Person({ user, meta, size = 'sm' }) {
  return (
    <span className="tn-person">
      <Avatar user={user} size={size} />
      <span className="text-truncate">
        <span className="tn-person-name d-block text-truncate">{user?.name || 'Unassigned'}</span>
        {meta && <span className="tn-person-meta d-block text-truncate">{meta}</span>}
      </span>
    </span>
  );
}

export function AvatarStack({ users = [], max = 4 }) {
  const shown = users.slice(0, max);
  const extra = users.length - shown.length;
  return (
    <span className="tn-avatar-stack" aria-label={users.map((u) => u?.name).join(', ')}>
      {shown.map((u) => <Avatar key={u?.id} user={u} size="sm" />)}
      {extra > 0 && <span className="tn-avatar sm" style={{ background: '#8a94a8' }}>+{extra}</span>}
    </span>
  );
}
