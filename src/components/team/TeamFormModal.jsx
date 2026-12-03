import { useState } from 'react';
import { Modal } from '../common/Modal';
import { Field } from '../common/Field';
import { validateTeam } from '../../utils/validation';
import { useData } from '../../hooks/useData';

export function TeamFormModal({ open, onClose, onSubmit, initial, pending }) {
  const { users } = useData();
  const faculty = users.filter((u) => u.role === 'faculty');
  const [v, setV] = useState({ name: '', description: '', facultyId: '', ...initial });
  const [errors, setErrors] = useState({});

  const submit = async (e) => {
    e.preventDefault();
    const errs = validateTeam(v);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const ok = await onSubmit(v);
    if (ok) { setV({ name: '', description: '', facultyId: '' }); onClose(); }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial?.id ? 'Edit team' : 'Create team'}
      footer={(
        <>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="submit" form="team-form" className="btn btn-primary" disabled={pending}>{initial?.id ? 'Save changes' : 'Create team'}</button>
        </>
      )}
    >
      <form id="team-form" onSubmit={submit} noValidate>
        <Field label="Team name" htmlFor="team-name" error={errors.name}>
          <input id="team-name" className={`form-control ${errors.name ? 'is-invalid' : ''}`} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} maxLength={60} placeholder="e.g. Team Orion" />
        </Field>
        <Field label="Faculty guide" htmlFor="team-faculty" error={errors.facultyId}>
          <select id="team-faculty" className={`form-select ${errors.facultyId ? 'is-invalid' : ''}`} value={v.facultyId} onChange={(e) => setV({ ...v, facultyId: e.target.value })}>
            <option value="">Choose a guide</option>
            {faculty.map((f) => <option key={f.id} value={f.id}>{f.name} – {f.department}</option>)}
          </select>
        </Field>
        <Field label="Description" htmlFor="team-desc" optional className="mb-0">
          <textarea id="team-desc" className="form-control" rows={2} value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} maxLength={200} />
        </Field>
      </form>
    </Modal>
  );
}
