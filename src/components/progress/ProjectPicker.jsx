/** Compact project selector used by progress and report pages. */
export function ProjectPicker({ projects, value, onChange, allowAll = false, label = 'Project' }) {
  return (
    <select className="form-select form-select-sm" style={{ minWidth: 220 }} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      {allowAll && <option value="All">All projects</option>}
      {projects.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
    </select>
  );
}
