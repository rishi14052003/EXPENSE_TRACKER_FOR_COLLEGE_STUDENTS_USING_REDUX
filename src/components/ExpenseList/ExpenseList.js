import { useDispatch, useSelector } from 'react-redux';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { filteredExpenses } from '../../redux/selectors';
import { setFilters } from '../../redux/expenseSlice';
import EmptyState from '../EmptyState/EmptyState';
import FilterBar from '../Filters/FilterBar';
import ExpenseItem from '../ExpenseItem/ExpenseItem';
import './ExpenseList.css';

const dateLabel = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

export default function ExpenseList({ onEdit, onDelete, onAdd }) {
  const dispatch = useDispatch();
  const rows = useSelector(filteredExpenses);
  const { month, expenses, currency, filters } = useSelector(state => state.expense);
  const reduce = useReducedMotion();
  const hasMonthExpenses = expenses.some(row => row.date.startsWith(month + '-'));
  const groupByDate = filters.sort === 'date';

  return (
    <section className="panel ledger-panel" aria-labelledby="expense-list-heading">
      <div className="ledger-heading">
        <h2 id="expense-list-heading" tabIndex={-1}>Transactions</h2>
        <span className="ledger-count">{rows.length} {rows.length === 1 ? 'expense' : 'expenses'}</span>
      </div>
      <FilterBar />
      <ul className="ledger-list" aria-label="Expense transactions">
        <AnimatePresence initial={false}>
          {rows.flatMap((row, index) => {
            const item = <ExpenseItem key={'row-' + row.id} row={row} currency={currency} showDate={!groupByDate} onEdit={onEdit} onDelete={onDelete} />;
            if (!groupByDate || rows[index - 1]?.date === row.date) return [item];
            return [
              <motion.li key={'day-' + row.date} className="ledger-date" layout={!reduce} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                exit={{ opacity: 0, height: 0 }} transition={{ duration: reduce ? 0 : 0.18 }}>
                <time dateTime={row.date}>{dateLabel.format(new Date(row.date + 'T12:00:00'))}</time>
              </motion.li>, item
            ];
          })}
        </AnimatePresence>
      </ul>
      {rows.length === 0 && <EmptyState filtered={hasMonthExpenses} onAdd={onAdd}
        onClear={() => dispatch(setFilters({ search: '', category: '', min: '', max: '' }))} />}
    </section>
  );
}
