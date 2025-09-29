import { motion, useReducedMotion } from 'framer-motion';
import { Pencil, Trash2 } from 'lucide-react';
import { categoryInfo } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatCurrency';
import './ExpenseItem.css';

const shortDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });

export default function ExpenseItem({ row, currency, showDate, onEdit, onDelete }) {
  const reduce = useReducedMotion();
  const { category, amount, date, note } = row;
  const { color, icon } = categoryInfo(category);
  const details = [note, showDate && shortDate.format(new Date(date + 'T12:00:00'))].filter(Boolean).join(' · ');
  return (
    <motion.li className="ledger-item" layout={reduce ? false : 'position'}
      initial={{ opacity: 0, x: reduce ? 0 : -14, height: reduce ? 'auto' : 0 }}
      animate={{ opacity: 1, x: 0, height: 'auto' }} exit={{ opacity: 0, x: reduce ? 0 : 14, height: 0 }}
      transition={reduce ? { duration: 0 } : { x: { type: 'spring', stiffness: 390, damping: 31 }, layout: { type: 'spring', stiffness: 370, damping: 32 }, duration: 0.22 }}>
      <div className="ledger-item-inner">
        <motion.span className="ledger-category-icon" style={{ '--category-color': color }} aria-hidden="true"
          initial={reduce ? false : { scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 490, damping: 13 }}>{icon}</motion.span>
        <div className="ledger-item-text">
          <span className="ledger-category">{category}</span>
          {details && <span className="ledger-note">{details}</span>}
        </div>
        <span className="ledger-amount">{formatCurrency(amount, currency)}</span>
        <div className="ledger-row-actions">
          <button type="button" className="icon-button" title="Edit expense" aria-label={'Edit ' + category + ' expense'} onClick={() => onEdit(row)}><Pencil size={14} /></button>
          <button type="button" className="icon-button delete-expense" title="Delete expense" aria-label={'Delete ' + category + ' expense'} onClick={() => onDelete(row)}><Trash2 size={14} /></button>
        </div>
      </div>
    </motion.li>
  );
}
