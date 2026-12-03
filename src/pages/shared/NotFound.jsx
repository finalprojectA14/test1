import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  const { user } = useAuth();
  return (
    <div className="tn-loading">
      <div className="text-center px-3">
        <div className="tn-head" style={{ fontSize: '4rem', color: 'var(--tn-line-strong)' }}>404</div>
        <h1 className="h3">This page doesn’t exist</h1>
        <p className="tn-muted">The link may be broken, or the page may have moved.</p>
        <Link to={user ? `/${user.role}/dashboard` : '/login'} className="btn btn-primary">{user ? 'Go to dashboard' : 'Go to sign in'}</Link>
      </div>
    </div>
  );
}
