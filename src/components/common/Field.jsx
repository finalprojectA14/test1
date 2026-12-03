/** Label + control + validation message. Pass the control as children. */
export function Field({ label, htmlFor, error, hint, children, className = 'mb-3', optional = false }) {
  return (
    <div className={className}>
      {label && (
        <label className="form-label" htmlFor={htmlFor}>
          {label} {optional && <span className="tn-faint fw-normal">(optional)</span>}
        </label>
      )}
      {children}
      {error ? <div className="invalid-feedback d-block">{error}</div> : hint && <div className="form-text">{hint}</div>}
    </div>
  );
}
