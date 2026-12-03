export function Card({ title, subtitle, actions, children, className = '', bodyClass = 'tn-card-body', flush = false }) {
  return (
    <section className={`tn-card ${flush ? 'tn-card-flush' : ''} ${className}`}>
      {(title || actions) && (
        <header className="tn-card-header">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {actions && <div className="d-flex gap-2 flex-wrap">{actions}</div>}
        </header>
      )}
      {flush ? children : <div className={bodyClass}>{children}</div>}
    </section>
  );
}
