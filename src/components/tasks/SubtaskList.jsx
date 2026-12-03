import { useState } from 'react';
import { useData } from '../../hooks/useData';
import { useAsyncAction } from '../../hooks/useAsyncAction';
import { subtaskProgress } from '../../utils/progress';
import { ProgressBar } from '../common/Progress';

export function SubtaskList({ task, canToggle, canManage }) {
  const { actions } = useData();
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [toggle] = useAsyncAction(actions.toggleSubtask);
  const [add, adding] = useAsyncAction(actions.addSubtask, 'Subtask added');
  const [remove] = useAsyncAction(actions.removeSubtask, 'Subtask removed');
  const sp = subtaskProgress(task);

  const submit = async (e) => {
    e.preventDefault();
    if (title.trim().length < 2) { setError('Enter a subtask title.'); return; }
    setError('');
    const ok = await add(task.id, title);
    if (ok) setTitle('');
  };

  return (
    <div>
      {sp.total > 0 && (
        <div className="mb-3">
          <div className="d-flex justify-content-between small mb-1"><span className="tn-muted">{sp.done} of {sp.total} completed</span><span className="fw-semi">{sp.percent}%</span></div>
          <ProgressBar value={sp.percent} size="sm" />
        </div>
      )}
      {task.subtasks.map((s) => (
        <div key={s.id} className={`tn-subtask ${s.done ? 'done' : ''}`}>
          <input type="checkbox" className="form-check-input" id={`sub-${s.id}`} checked={s.done} disabled={!canToggle} onChange={() => toggle(task.id, s.id)} />
          <label htmlFor={`sub-${s.id}`} className="tn-subtask-title flex-grow-1 small">{s.title}</label>
          {canManage && <button type="button" className="btn btn-ghost btn-icon btn-sm" aria-label={`Remove subtask ${s.title}`} onClick={() => remove(task.id, s.id)}><i className="bi bi-x-lg" /></button>}
        </div>
      ))}
      {task.subtasks.length === 0 && <p className="small tn-muted">No subtasks yet{canManage ? '. Break the work into smaller steps below.' : '.'}</p>}
      {canManage && (
        <form onSubmit={submit} className="mt-2" noValidate>
          <div className="input-group input-group-sm">
            <input className={`form-control ${error ? 'is-invalid' : ''}`} placeholder="Add a subtask" aria-label="New subtask title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
            <button className="btn btn-outline-primary" type="submit" disabled={adding}><i className="bi bi-plus-lg" /> Add</button>
          </div>
          {error && <div className="invalid-feedback d-block">{error}</div>}
        </form>
      )}
    </div>
  );
}
