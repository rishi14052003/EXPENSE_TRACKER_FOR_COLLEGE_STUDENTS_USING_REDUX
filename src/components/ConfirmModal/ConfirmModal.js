import { useEffect, useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Trash2, X } from 'lucide-react';
import './ConfirmModal.css';

const interactive = 'button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

export function useDialogFocus(panelRef, onClose) {
  const closeRef = useRef(onClose);
  useLayoutEffect(() => { closeRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => Array.from(panel.querySelectorAll(interactive))
      .filter(element => !element.closest('[hidden]') && getComputedStyle(element).display !== 'none');
    (panel.querySelector('[data-initial-focus]') || focusable()[0] || panel).focus();

    function onKey(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current?.();
      }
      if (event.key !== 'Tab') return;
      const elements = focusable();
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!first) {
        event.preventDefault();
        panel.focus();
      } else if (event.shiftKey && (document.activeElement === first || !elements.includes(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !elements.includes(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected && previousFocus !== document.body) previousFocus.focus();
      else document.getElementById('expense-list-heading')?.focus();
    };
  }, [panelRef]);
}

export default function ConfirmModal({ title, description, confirmLabel, onConfirm, onClose }) {
  const panel = useRef(null);
  const id = useId();
  const reduce = useReducedMotion();
  useDialogFocus(panel, onClose);

  return createPortal(
    <motion.div className="confirm-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.18 }}
      onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section className="confirm-dialog" ref={panel} tabIndex={-1} role="alertdialog"
        aria-modal="true" aria-labelledby={id + '-title'} aria-describedby={id + '-description'}
        initial={{ scale: reduce ? 1 : 0.94, y: reduce ? 0 : 10 }} animate={{ scale: 1, y: 0 }}
        exit={{ scale: reduce ? 1 : 0.96, y: reduce ? 0 : 8 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 390, damping: 32 }}>
        <div className="confirm-symbol" aria-hidden="true"><Trash2 size={22} /></div>
        <button className="icon-button confirm-close" type="button" aria-label="Close dialog" onClick={onClose}><X size={17} /></button>
        <h2 id={id + '-title'}>{title}</h2>
        <p id={id + '-description'}>{description}</p>
        <div className="confirm-actions">
          <button type="button" className="btn" onClick={onClose} data-initial-focus>Cancel</button>
          <button type="button" className="btn confirm-destructive" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </motion.section>
    </motion.div>, document.body
  );
}
