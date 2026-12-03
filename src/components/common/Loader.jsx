export function Loader({ label = 'Loading…' }) {
  return (
    <div className="tn-loading">
      <div className="text-center">
        <div className="spinner-border text-primary mb-2" role="status" aria-hidden="true" />
        <div>{label}</div>
      </div>
    </div>
  );
}
