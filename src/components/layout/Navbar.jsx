import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useData } from '../../hooks/useData';
import { useScope } from '../../hooks/useScope';
import { useToast } from '../../hooks/useToast';
import { authService } from '../../services/authService';
import { isApiEnabled } from '../../services/api';
import { ROLE_LABELS } from '../../utils/constants';
import { Avatar } from '../common/Avatar';
import { StatusBadge } from '../common/Badges';
import { NotificationList } from '../common/NotificationList';
import { ConfirmDialog } from '../common/Modal';

function useClickOutside(ref, onOutside) {
  useEffect(() => {
    const fn = (e) => ref.current && !ref.current.contains(e.target) && onOutside();
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, [ref, onOutside]);
}

export function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { notifications, actions } = useData();
  const { tasks, myTasks, projects } = useScope();
  const toast = useToast();
  const navigate = useNavigate();
  const base = `/${user.role}`;

  const [q, setQ] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const userRef = useRef(null);
  useClickOutside(searchRef, () => setSearchOpen(false));
  useClickOutside(notifRef, () => setNotifOpen(false));
  useClickOutside(userRef, () => setUserOpen(false));

  const unread = notifications.filter((n) => !n.read).length;

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 2) return { tasks: [], projects: [] };
    const pool = user.role === 'student' ? [...new Map([...myTasks, ...tasks].map((t) => [t.id, t])).values()] : tasks;
    return {
      tasks: pool.filter((t) => t.title.toLowerCase().includes(term)).slice(0, 6),
      projects: projects.filter((p) => p.title.toLowerCase().includes(term)).slice(0, 4),
    };
  }, [q, tasks, myTasks, projects, user.role]);

  const go = (path) => {
    navigate(path);
    setQ('');
    setSearchOpen(false);
  };

  const onSearchKey = (e) => {
    if (e.key === 'Enter') {
      const first = results.tasks[0] ? `${base}/tasks/${results.tasks[0].id}` : results.projects[0] ? `${base}/projects/${results.projects[0].id}` : null;
      if (first) go(first);
    }
    if (e.key === 'Escape') setSearchOpen(false);
  };

  const resetDemo = () => {
    authService.resetDemoData();
    setConfirmReset(false);
    actions.refresh();
    toast.success('Demo data restored to the original sample set.');
  };

  return (
    <header className="tn-topbar">
      <button type="button" className="btn btn-ghost btn-icon" onClick={onToggleSidebar} aria-label="Toggle navigation">
        <i className="bi bi-list fs-5" />
      </button>

      <div className="tn-topbar-search" ref={searchRef}>
        <div className="tn-input-icon">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="search"
            className="form-control"
            placeholder="Search tasks and projects"
            aria-label="Search tasks and projects"
            value={q}
            onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={onSearchKey}
          />
        </div>
        {searchOpen && q.trim().length >= 2 && (
          <div className="tn-search-results">
            {results.tasks.length === 0 && results.projects.length === 0 && <div className="p-3 small tn-muted">No tasks or projects match “{q}”.</div>}
            {results.projects.length > 0 && <div className="small-xs tn-faint px-2 pt-1 pb-1 fw-semi">Projects</div>}
            {results.projects.map((p) => (
              <button type="button" key={p.id} className="tn-search-item" onClick={() => go(`${base}/projects/${p.id}`)}>
                <i className="bi bi-folder2 tn-muted" /> <span className="text-truncate">{p.title}</span>
              </button>
            ))}
            {results.tasks.length > 0 && <div className="small-xs tn-faint px-2 pt-2 pb-1 fw-semi">Tasks</div>}
            {results.tasks.map((t) => (
              <button type="button" key={t.id} className="tn-search-item" onClick={() => go(`${base}/tasks/${t.id}`)}>
                <i className="bi bi-check2-square tn-muted" /> <span className="text-truncate flex-grow-1">{t.title}</span>
                <StatusBadge status={t.effectiveStatus} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="tn-topbar-actions">
        <span className={`tn-badge ${isApiEnabled ? 'done' : 'accent'} d-none d-md-inline-flex`} title={isApiEnabled ? 'Connected to the configured API' : 'Running on local sample data'}>
          <i className={`bi ${isApiEnabled ? 'bi-cloud-check' : 'bi-hdd'}`} />
          {isApiEnabled ? 'Live API' : 'Demo data'}
        </span>

        <div className="tn-dropdown" ref={notifRef}>
          <button type="button" className="btn btn-ghost btn-icon position-relative" aria-label={`Notifications, ${unread} unread`} aria-expanded={notifOpen} onClick={() => setNotifOpen((o) => !o)}>
            <i className="bi bi-bell fs-5" />
            {unread > 0 && <span className="tn-dot" />}
          </button>
          {notifOpen && (
            <div className="tn-dropdown-menu wide">
              <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                <strong className="small">Notifications</strong>
                {unread > 0 && <button type="button" className="btn btn-link btn-sm p-0" onClick={() => actions.markAllNotificationsRead()}>Mark all as read</button>}
              </div>
              <div style={{ maxHeight: 360, overflowY: 'auto' }}>
                {notifications.length ? <NotificationList items={notifications.slice(0, 6)} compact onNavigate={() => setNotifOpen(false)} /> : <div className="p-4 text-center small tn-muted">You’re all caught up.</div>}
              </div>
              <Link to={`${base}/notifications`} className="d-block text-center small fw-semi py-2 border-top" onClick={() => setNotifOpen(false)}>View all notifications</Link>
            </div>
          )}
        </div>

        <div className="tn-dropdown" ref={userRef}>
          <button type="button" className="tn-user-chip" aria-expanded={userOpen} aria-label="Account menu" onClick={() => setUserOpen((o) => !o)}>
            <Avatar user={user} />
            <span className="d-none d-lg-block text-start">
              <span className="tn-person-name d-block">{user.name}</span>
              <span className="tn-person-meta d-block">{ROLE_LABELS[user.role]}</span>
            </span>
            <i className="bi bi-chevron-down small tn-muted d-none d-lg-inline" />
          </button>
          {userOpen && (
            <div className="tn-dropdown-menu">
              <div className="px-2 py-2 mb-1 border-bottom">
                <div className="fw-semi small">{user.name}</div>
                <div className="small-xs tn-muted text-truncate">{user.email}</div>
              </div>
              <Link to={`${base}/profile`} className="tn-dropdown-item" onClick={() => setUserOpen(false)}><i className="bi bi-person" /> Profile</Link>
              <Link to={`${base}/notifications`} className="tn-dropdown-item" onClick={() => setUserOpen(false)}><i className="bi bi-bell" /> Notifications</Link>
              {!isApiEnabled && (
                <button type="button" className="tn-dropdown-item" onClick={() => { setUserOpen(false); setConfirmReset(true); }}><i className="bi bi-arrow-counterclockwise" /> Reset demo data</button>
              )}
              <button type="button" className="tn-dropdown-item text-danger" onClick={() => { logout(); navigate('/login'); }}><i className="bi bi-box-arrow-right" /> Sign out</button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemo}
        title="Reset demo data?"
        message="This replaces every project, task, comment and notification in this browser with the original sample data. Accounts you registered will be removed."
        confirmLabel="Reset data"
      />
    </header>
  );
}
