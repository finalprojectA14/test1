import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../hooks/useData';
import { useRoleBase } from '../../hooks/useRoleBase';
import { useToast } from '../../hooks/useToast';
import { STATUS_META, TASK_STATUSES } from '../../utils/constants';
import { relativeDue } from '../../utils/helpers';
import { subtaskProgress } from '../../utils/progress';
import { PriorityBadge } from '../common/Badges';
import { Avatar } from '../common/Avatar';

/** Status board. Cards can be dragged between columns when `canMove(task)` allows it. */
export function KanbanBoard({ tasks, canMove = () => false }) {
  const { usersById, actions } = useData();
  const base = useRoleBase();
  const toast = useToast();
  const [over, setOver] = useState(null);

  const onDrop = async (e, status) => {
    e.preventDefault();
    setOver(null);
    const id = e.dataTransfer.getData('text/plain');
    const task = tasks.find((t) => t.id === id);
    if (!task || task.effectiveStatus === status) return;
    if (status === 'Overdue') {
      toast.info('Overdue is applied automatically when a deadline passes. Update the deadline or status instead.');
      return;
    }
    try {
      await actions.changeTaskStatus(id, status);
      toast.success(`Moved “${task.title}” to ${status}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="tn-kanban">
      {TASK_STATUSES.map((status) => {
        const col = tasks.filter((t) => t.effectiveStatus === status);
        return (
          <div
            key={status}
            className={`tn-kanban-col ${over === status ? 'drop-target' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setOver(status); }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => onDrop(e, status)}
          >
            <h3><i className={`bi ${STATUS_META[status].icon}`} style={{ color: STATUS_META[status].color }} aria-hidden="true" />{status}<span className="tn-badge neutral ms-auto py-0">{col.length}</span></h3>
            {col.map((t) => {
              const sp = subtaskProgress(t);
              const movable = canMove(t);
              return (
                <Link
                  key={t.id}
                  to={`${base}/tasks/${t.id}`}
                  className="tn-kcard"
                  draggable={movable}
                  style={{ cursor: movable ? 'grab' : 'pointer' }}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
                >
                  <div className="tn-kcard-title">{t.title}</div>
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <PriorityBadge priority={t.priority} />
                    <Avatar user={usersById[t.assigneeId]} size="sm" />
                  </div>
                  <div className="d-flex justify-content-between small-xs tn-muted mt-2">
                    <span><i className="bi bi-calendar3 me-1" />{t.effectiveStatus === 'Completed' ? 'Done' : relativeDue(t.deadline)}</span>
                    {sp.total > 0 && <span><i className="bi bi-list-check me-1" />{sp.done}/{sp.total}</span>}
                  </div>
                </Link>
              );
            })}
            {col.length === 0 && <div className="small-xs tn-faint text-center py-3">No tasks</div>}
          </div>
        );
      })}
    </div>
  );
}
