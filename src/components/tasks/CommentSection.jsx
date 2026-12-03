import { useState } from 'react';
import { useData } from '../../hooks/useData';
import { useAsyncAction } from '../../hooks/useAsyncAction';
import { timeAgo, formatDateTime } from '../../utils/helpers';
import { ROLE_LABELS } from '../../utils/constants';
import { Avatar } from '../common/Avatar';

export function CommentSection({ task, canComment = true }) {
  const { usersById, actions } = useData();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [add, pending] = useAsyncAction(actions.addComment, 'Comment posted');

  const submit = async (e) => {
    e.preventDefault();
    if (!text.trim()) { setError('Write a comment before posting.'); return; }
    setError('');
    const ok = await add(task.id, text);
    if (ok) setText('');
  };

  return (
    <div>
      {task.comments.length === 0 && <p className="small tn-muted">No comments yet. Start the discussion.</p>}
      {task.comments.map((c) => {
        const u = usersById[c.userId];
        return (
          <div key={c.id} className="tn-comment">
            <Avatar user={u} size="sm" />
            <div className="tn-comment-bubble">
              <div className="d-flex flex-wrap gap-2 align-items-baseline">
                <strong className="small">{u?.name}</strong>
                <span className="small-xs tn-muted">{ROLE_LABELS[u?.role]}</span>
                <time className="small-xs tn-faint ms-auto" title={formatDateTime(c.createdAt)}>{timeAgo(c.createdAt)}</time>
              </div>
              <p>{c.text}</p>
            </div>
          </div>
        );
      })}
      {canComment && (
        <form onSubmit={submit} noValidate>
          <textarea className={`form-control ${error ? 'is-invalid' : ''}`} rows={3} placeholder="Write a comment…" aria-label="Comment" value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} />
          {error && <div className="invalid-feedback d-block">{error}</div>}
          <div className="d-flex justify-content-between align-items-center mt-2">
            <span className="small-xs tn-faint">{text.length}/1000</span>
            <button type="submit" className="btn btn-primary btn-sm" disabled={pending}><i className="bi bi-send" /> Post comment</button>
          </div>
        </form>
      )}
    </div>
  );
}
