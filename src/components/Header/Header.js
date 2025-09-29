import { useDispatch, useSelector } from 'react-redux';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Wallet } from 'lucide-react';
import { setCurrency, setMonth } from '../../redux/expenseSlice';
import { totalExpenses } from '../../redux/selectors';
import { CURRENCIES, shiftMonth, validMonth } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatCurrency';
import useCountUp from '../../hooks/useCountUp';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import './Header.css';

export function MonthNavigator() {
  const dispatch = useDispatch();
  const month = useSelector(state => state.expense.month);
  const label = new Date(month + '-01T12:00:00').toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  return (
    <div className="month-nav" role="group" aria-label="Month navigation">
      <button type="button" aria-label="Previous month" disabled={month <= '0001-01'} onClick={() => dispatch(setMonth(shiftMonth(month, -1)))}>
        <ChevronLeft size={16} />
      </button>
      <label className="month-nav__picker">
        <CalendarDays size={16} aria-hidden="true" />
        <span>{label}</span>
        <input type="month" aria-label="Select month" min="0001-01" max="9999-12" value={month}
          onChange={event => {
            if (event.target.validity.valid && validMonth(event.target.value)) {
              dispatch(setMonth(event.target.value));
            }
          }}
          onClick={event => {
            try { event.currentTarget.showPicker?.(); } catch { /* The native field still accepts keyboard input. */ }
          }}
        />
      </label>
      <button type="button" aria-label="Next month" disabled={month >= '9999-12'} onClick={() => dispatch(setMonth(shiftMonth(month, 1)))}>
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

export default function Header() {
  const dispatch = useDispatch();
  const currency = useSelector(state => state.expense.currency);
  const spent = useSelector(totalExpenses);
  const ticker = useCountUp(spent);

  return (
    <header className="ledger-header">
      <div className="ledger-header__inner">
        <div className="ledger-brand"><span className="ledger-brand__mark"><Wallet size={23} strokeWidth={2} /></span><span>Pocket Ledger</span></div>
        <div className="ledger-header__tools">
          <div className="ledger-header__spent"><span>Total spent this month</span>
            <strong aria-label={formatCurrency(spent, currency)}><span aria-hidden="true">{formatCurrency(ticker, currency)}</span></strong>
          </div>
          <label className="ledger-currency">
            <select aria-label="Currency" value={currency} onChange={event => dispatch(setCurrency(event.target.value))}>
              {CURRENCIES.map(code => <option key={code} value={code}>{code}</option>)}
            </select>
            <ChevronDown size={13} aria-hidden="true" />
          </label>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
