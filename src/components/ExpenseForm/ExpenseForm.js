import { useEffect, useId, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronDown, Plus, ReceiptText } from 'lucide-react';
import { addExpense, setEditId, setMonth, updateExpense } from '../../redux/expenseSlice';
import { CATEGORIES, categoryInfo, MAX_AMOUNT, today, validAmount, validCategory, validDate } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatCurrency';
import './ExpenseForm.css';

const custom = '__custom__';

function FieldError({ id, children }) {
  const reduce = useReducedMotion();
  if (!children) return null;
  return <motion.p id={id} role="alert" className="expense-field-error"
    initial={{ opacity: 0 }} animate={{ opacity: 1, x: reduce ? 0 : [0, -3, 3, -2, 0] }}
    transition={{ duration: reduce ? 0 : 0.24 }}>{children}</motion.p>;
}

function ExpenseFields({ expense, month, currency, onClose }) {
  const dispatch = useDispatch();
  const id = useId();
  const currentDay = today();
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '');
  const [category, setCategory] = useState(expense ? (CATEGORIES.includes(expense.category) ? expense.category : custom) : '');
  const [customName, setCustomName] = useState(expense && !CATEGORIES.includes(expense.category) ? expense.category : '');
  const [date, setDate] = useState(expense?.date || (month === currentDay.slice(0, 7) ? currentDay : month + '-01'));
  const [note, setNote] = useState(expense?.note || '');
  const [errors, setErrors] = useState({});
  const amountRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    if (expense) amountRef.current?.focus();
  }, [expense]);

  useEffect(() => {
    if (!expense) return undefined;
    function escape(event) {
      if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('[aria-modal="true"]')) {
        dispatch(setEditId(null));
        onClose?.();
      }
    }
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [dispatch, expense, onClose]);

  function clearError(field) {
    if (errors[field]) setErrors(previous => ({ ...previous, [field]: undefined }));
  }
  function validationProps(field) {
    return {
      'aria-invalid': Boolean(errors[field]),
      'aria-describedby': errors[field] ? id + '-' + field + '-error' : undefined
    };
  }
  function submit(event) {
    event.preventDefault();
    const name = (category === custom ? customName : category).trim();
    const invalid = {};
    if (!validAmount(amount)) invalid.amount = 'Enter an amount above zero, up to ' + formatCurrency(MAX_AMOUNT, currency) + ', with up to two decimals.';
    if (!validCategory(name)) {
      if (category === custom) invalid.customName = 'Enter a valid category name.';
      else invalid.category = 'Choose a category.';
    }
    if (!validDate(date)) invalid.date = 'Choose a valid date.';
    setErrors(invalid);
    if (Object.keys(invalid).length) {
      formRef.current.elements.namedItem(Object.keys(invalid)[0])?.focus();
      return;
    }
    const row = { category: name, amount: Number(amount), date, note: note.trim() };
    dispatch(expense ? updateExpense({ ...row, id: expense.id }) : addExpense(row));
    dispatch(setEditId(null));
    if (date.slice(0, 7) !== month) dispatch(setMonth(date.slice(0, 7)));
    setAmount('');
    setCategory('');
    setCustomName('');
    setNote('');
    setDate(month === currentDay.slice(0, 7) ? currentDay : month + '-01');
    onClose?.();
  }

  return (
    <section className="panel expense-entry" aria-labelledby={id + '-heading'}>
      <div className="expense-entry-heading">
        <span className="expense-entry-mark" aria-hidden="true"><ReceiptText size={19} /></span>
        <h2 id={id + '-heading'}>{expense ? 'Edit expense' : 'Add an expense'}</h2>
      </div>
      <form ref={formRef} noValidate onSubmit={submit} className="expense-fields">
        <div className="expense-field">
          <div className="float-control">
            <input ref={amountRef} id={id + '-amount'} type="text" inputMode="decimal" name="amount"
              value={amount} placeholder=" " onChange={e => { setAmount(e.target.value); clearError('amount'); }} {...validationProps('amount')} />
            <label htmlFor={id + '-amount'}>Amount ({currency})</label>
          </div>
          <FieldError id={id + '-amount-error'}>{errors.amount}</FieldError>
        </div>
        <div className="expense-field">
          <div className={'float-control select-control' + (category ? ' has-category' : '')}>
            {category && <span className="expense-category-swatch" aria-hidden="true"
              style={{ backgroundColor: categoryInfo(category === custom ? customName.trim() : category).color }} />}
            <select id={id + '-category'} name="category" value={category} onChange={e => {
              setCategory(e.target.value); clearError('category'); clearError('customName');
            }} {...validationProps('category')}>
              <option value="">Select category</option>
              {CATEGORIES.map(name => <option key={name} value={name}>{categoryInfo(name).icon} {name}</option>)}
              <option value={custom}>✎ Custom category</option>
            </select>
            <label htmlFor={id + '-category'}>Category</label>
            <ChevronDown className="expense-select-chevron" size={15} aria-hidden="true" />
          </div>
          <FieldError id={id + '-category-error'}>{errors.category}</FieldError>
        </div>
        {category === custom && <div className="expense-field">
          <div className="float-control">
            <input id={id + '-custom'} name="customName" placeholder=" " value={customName} onChange={e => { setCustomName(e.target.value); clearError('customName'); }} {...validationProps('customName')} />
            <label htmlFor={id + '-custom'}>Custom category name</label>
          </div>
          <FieldError id={id + '-customName-error'}>{errors.customName}</FieldError>
        </div>}
        <div className="expense-field">
          <div className="float-control">
            <input id={id + '-date'} type="date" name="date" value={date} onChange={e => { setDate(e.target.value); clearError('date'); }} {...validationProps('date')} />
            <label htmlFor={id + '-date'}>Date</label>
          </div>
          <FieldError id={id + '-date-error'}>{errors.date}</FieldError>
        </div>
        <div className="expense-field">
          <div className="float-control">
            <input id={id + '-note'} name="note" placeholder=" " value={note} onChange={e => setNote(e.target.value)} />
            <label htmlFor={id + '-note'}>Note <span>(optional)</span></label>
          </div>
        </div>
        <div className="expense-form-actions">
          {expense && <button type="button" className="btn" onClick={() => { dispatch(setEditId(null)); onClose?.(); }}>Cancel</button>}
          <button type="submit" className="btn btn-primary">{expense ? <Check size={16} /> : <Plus size={16} />} {expense ? 'Save changes' : 'Add expense'}</button>
        </div>
      </form>
    </section>
  );
}

export default function ExpenseForm({ onClose }) {
  const expense = useSelector(state => state.expense.expenses.find(row => row.id === state.expense.editId));
  const month = useSelector(state => state.expense.month);
  const currency = useSelector(state => state.expense.currency);
  return <ExpenseFields key={expense?.id || month} expense={expense} month={month} currency={currency} onClose={onClose} />;
}
