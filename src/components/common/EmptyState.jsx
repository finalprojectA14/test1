export function EmptyState({ icon = 'bi-inbox', title, message, action }) {
  return (
    <div className="tn-empty">
      <div className="tn-empty-icon"><i className={`bi ${icon}`} aria-hidden="true" /></div>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}
