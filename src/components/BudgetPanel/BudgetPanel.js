import { useId, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, useReducedMotion } from 'framer-motion';
import { Gauge, Pencil, Plus, SlidersHorizontal } from 'lucide-react';
import { setBudget } from '../../redux/expenseSlice';
import { byCategory } from '../../redux/selectors';
import { CATEGORIES, MAX_AMOUNT, categoryInfo, validAmount, validCategory } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatCurrency';
import './BudgetPanel.css';

function LimitEditor({ category: initialCategory, initialLimit, choices, currency, onFinish }) {
  const dispatch = useDispatch();
  const id = useId();
  const [category, setCategory] = useState(initialCategory ? 'name:' + initialCategory : '');
  const [custom, setCustom] = useState('');
  const [limit, setLimit] = useState(initialLimit ? String(initialLimit) : '');
  const [errors, setErrors] = useState({});
  const selected = (category === 'custom' ? custom : category.slice(5)).trim();
  function submit(event) {
    event.preventDefault();
    const amount = Number(limit);
    const nextErrors = {};
    if (!validCategory(selected)) nextErrors.category = 'Choose a category or enter a custom name.';
    if (!validAmount(limit)) {
      nextErrors.limit = 'Enter a positive amount up to ' + formatCurrency(MAX_AMOUNT, currency) + ' with up to two decimal places.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    dispatch(setBudget({ category: selected, amount }));
    onFinish();
  }
  return (
    <form className="budget-editor" onSubmit={submit} noValidate onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); onFinish(); }
    }}>
      <div><label htmlFor={id + '-category'}>Category</label>
        <select id={id + '-category'} autoFocus={!initialCategory} disabled={Boolean(initialCategory)} value={category}
          aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? id + '-category-error' : undefined}
          onChange={event => { setCategory(event.target.value); setErrors({}); }}>
          <option value="">Choose category</option>
          {choices.map(name => <option key={name} value={'name:' + name}>{categoryInfo(name).icon} {name}</option>)}
          <option value="custom">Custom category</option>
        </select>
        {category === 'custom' && <input aria-label="Custom budget category" maxLength={60} value={custom}
          placeholder="Category name" onChange={event => { setCustom(event.target.value); setErrors({}); }} />}
        {errors.category && <p id={id + '-category-error'} role="alert">{errors.category}</p>}
      </div>
      <div><label htmlFor={id + '-limit'}>Monthly limit ({currency})</label>
        <input id={id + '-limit'} autoFocus={Boolean(initialCategory)} inputMode="decimal" placeholder="0.00" value={limit} maxLength={18}
          aria-invalid={Boolean(errors.limit)} aria-describedby={errors.limit ? id + '-limit-error' : undefined}
          onChange={event => { setLimit(event.target.value); setErrors({}); }} />
        {errors.limit && <p id={id + '-limit-error'} role="alert">{errors.limit}</p>}
      </div>
      <div className="budget-editor__buttons"><button type="submit" className="btn btn-primary">Save limit</button>
        <button type="button" className="btn" onClick={onFinish}>Cancel</button>
        {initialCategory && <button type="button" className="budget-remove" onClick={() => {
          dispatch(setBudget({ category: initialCategory, amount: 0 })); onFinish();
        }}>Remove limit</button>}
      </div>
    </form>
  );
}

function BudgetRow({ category, limit, spent, currency, onEdit }) {
  const reducedMotion = useReducedMotion();
  const fraction = spent / limit;
  const over = fraction > 1;
  const percent = Math.round(fraction * 100);
  const info = categoryInfo(category);
  return (
    <li className={'budget-row' + (over ? ' budget-row--over' : fraction >= .7 ? ' budget-row--near' : '')}>
      <div className="budget-row__title"><span aria-hidden="true" className="budget-row__icon">{info.icon}</span>
        <strong>{category}</strong><button type="button" className="budget-edit" aria-label={'Edit ' + category + ' limit'} onClick={() => onEdit(category)}><Pencil size={13} /></button></div>
      <div className="budget-row__amount"><span><b>{formatCurrency(spent, currency)}</b> of {formatCurrency(limit, currency)}</span><b>{percent}%</b></div>
      <motion.div className="budget-track" animate={!reducedMotion && over ? { x: [0,-2,2,-1,1,0] } : { x: 0 }}
        role="progressbar" aria-label={category + ' budget used'} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, percent)} aria-valuetext={percent + '% used'}>
        <motion.span initial={reducedMotion ? false : { scaleX: 0 }} animate={{ scaleX: Math.min(1, fraction) }}
          transition={{ duration: reducedMotion ? 0 : .7, ease: 'easeOut' }} />
      </motion.div>
    </li>
  );
}

const NO_LIMITS = {};
function MonthBudgets({ month }) {
  const limits = useSelector(state => state.expense.budgets[month] || NO_LIMITS);
  const currency = useSelector(state => state.expense.currency);
  const totals = useSelector(byCategory);
  const choices = useMemo(() => [...new Set([...CATEGORIES, ...Object.keys(limits), ...totals.map(row => row.category)])], [limits, totals]);
  const spentByCategory = useMemo(() => new Map(totals.map(row => [row.category, row.amount])), [totals]);
  const [editor, setEditor] = useState(null);
  const addButton = useRef(null);
  function closeEditor() {
    setEditor(null);
    requestAnimationFrame(() => addButton.current?.focus());
  }
  return (
    <section className="panel budget-panel">
      <div className="budget-panel__header"><h2><span className="budget-heading-icon"><SlidersHorizontal size={18} aria-hidden="true" /></span>Category budgets</h2>
        {editor === null && <button type="button" ref={addButton} className="budget-add" onClick={() => setEditor('')}><Plus size={14} />Add limit</button>}
      </div>
      {editor !== null && <LimitEditor key={editor} category={editor} initialLimit={limits[editor]} choices={choices} currency={currency} onFinish={closeEditor} />}
      {Object.keys(limits).length > 0 ? <ul className="budget-rows">{Object.entries(limits).map(([category, limit]) =>
        <BudgetRow key={category} category={category} limit={limit} spent={spentByCategory.get(category) || 0} currency={currency} onEdit={setEditor} />
      )}</ul> : editor === null && <div className="budget-panel__empty"><div><Gauge size={21} aria-hidden="true" /></div><p><strong>No limits set</strong><span>Add a monthly limit to track a category.</span></p></div>}
    </section>
  );
}

export default function BudgetPanel() {
  const month = useSelector(state => state.expense.month);
  return <MonthBudgets key={month} month={month} />;
}
