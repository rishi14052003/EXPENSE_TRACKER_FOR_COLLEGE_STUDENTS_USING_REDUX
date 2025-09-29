import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CircleCheck, TriangleAlert, X } from 'lucide-react';
import './ToastContainer.css';

function Toast({ toast, onDismiss }) {
  const { id, message, actionLabel, onAction, duration = 5000, tone } = toast;
  const dismiss = useRef(onDismiss);
  const reduce = useReducedMotion();
  useEffect(() => { dismiss.current = onDismiss; }, [onDismiss]);
  useEffect(() => {
    const timer = setTimeout(() => dismiss.current(id), duration);
    return () => clearTimeout(timer);
  }, [duration, id]);
  const warning = tone === 'warning' || tone === 'error';
  const Icon = warning ? TriangleAlert : CircleCheck;

  return (
    <motion.div className={'expense-toast' + (warning ? ' toast-warning' : '')}
      initial={{ x: reduce ? 0 : 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
      exit={{ x: reduce ? 0 : 48, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.2 }}
      drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.55}
      onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 48) onDismiss(id); }}>
      <Icon className="toast-status-icon" size={18} aria-hidden="true" />
      <span className="toast-message" role="status">{message}</span>
      {actionLabel && onAction && <button type="button" className="toast-action" onClick={() => { onAction(); onDismiss(id); }}>{actionLabel}</button>}
      <button type="button" className="toast-dismiss icon-button" aria-label="Dismiss notification" onClick={() => onDismiss(id)}><X size={14} /></button>
      {!reduce && <span className="toast-progress" aria-hidden="true" style={{ animationDuration: duration + 'ms' }} />}
    </motion.div>
  );
}

export default function ToastContainer({ toasts = [], onDismiss }) {
  return createPortal(
    <div className="expense-toasts" aria-label="Notifications">
      <AnimatePresence>{toasts.map(toast => <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />)}</AnimatePresence>
    </div>, document.body
  );
}
