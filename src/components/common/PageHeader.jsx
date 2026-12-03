import { Link } from 'react-router-dom';
import { Fragment } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function PageHeader({ title, description, crumbs = [], actions, docTitle }) {
  useDocumentTitle(docTitle || title);
  return (
    <div className="tn-page-header">
      <div className="min-w-0">
        {crumbs.length > 0 && (
          <nav className="tn-breadcrumb" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <Fragment key={c.label}>
                {i > 0 && <i className="bi bi-chevron-right small-xs" aria-hidden="true" />}
                {c.to ? <Link to={c.to}>{c.label}</Link> : <span>{c.label}</span>}
              </Fragment>
            ))}
          </nav>
        )}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="d-flex gap-2 flex-wrap tn-no-print">{actions}</div>}
    </div>
  );
}
