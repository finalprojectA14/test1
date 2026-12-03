import { Outlet, Link } from 'react-router-dom';
import logo from '../assets/logo.svg';

export default function AuthLayout() {
  return (
    <div className="tn-auth">
      <div className="tn-auth-art">
        <div className="tn-auth-nest" aria-hidden="true" />
        <Link to="/login" className="tn-brand text-decoration-none"><img src={logo} alt="" width={38} height={38} /> TaskNest</Link>
        <h2>Every team project, from first task to final review.</h2>
        <p>Plan work with your team, show your contribution with evidence, and keep your guide in the loop without chasing updates.</p>
        <div className="tn-auth-flow">
          <div><i className="bi bi-kanban" /><b>Plan</b>Leaders create projects and assign tasks with deadlines.</div>
          <div><i className="bi bi-paperclip" /><b>Deliver</b>Members update status and upload evidence.</div>
          <div><i className="bi bi-mortarboard" /><b>Review</b>Guides track progress and contribution.</div>
        </div>
      </div>
      <div className="tn-auth-form">
        <div className="tn-auth-card">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
