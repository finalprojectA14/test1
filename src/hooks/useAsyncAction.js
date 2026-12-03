import { useCallback, useState } from 'react';
import { useToast } from './useToast';

/**
 * Wrap an async action with a pending flag, a success toast and error toasts.
 *   const [save, saving] = useAsyncAction(actions.updateTask, 'Task saved');
 */
export function useAsyncAction(fn, successMessage) {
  const toast = useToast();
  const [pending, setPending] = useState(false);
  const run = useCallback(async (...args) => {
    setPending(true);
    try {
      const result = await fn(...args);
      const msg = typeof successMessage === 'function' ? successMessage(result, ...args) : successMessage;
      if (msg) toast.success(msg);
      return result;
    } catch (err) {
      toast.error(err?.message || 'Something went wrong. Try again.');
      return undefined;
    } finally {
      setPending(false);
    }
  }, [fn, successMessage, toast]);
  return [run, pending];
}
