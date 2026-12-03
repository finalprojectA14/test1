import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

/** Accessible React-managed modal (Esc / backdrop to close, focus moved inside). */
export function Modal({ open, onClose, title, children, footer, size = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    const first = ref.current?.querySelector('input, select, textarea, button:not(.btn-close)');
    first?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="tn-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`tn-modal ${size}`} role="dialog" aria-modal="true" aria-labelledby="tn-modal-title" ref={ref}>
        <div className="tn-modal-header">
          <h2 id="tn-modal-title">{title}</h2>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </div>
        <div className="tn-modal-body">{children}</div>
        {footer && <div className="tn-modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete', tone = 'danger', pending = false }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={(
        <>
          <button type="button" className="btn btn-light" onClick={onClose}>Cancel</button>
          <button type="button" className={`btn btn-${tone}`} onClick={onConfirm} disabled={pending}>
            {pending && <span className="spinner-border spinner-border-sm" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </>
      )}
    >
      <p className="mb-0">{message}</p>
    </Modal>
  );
}
