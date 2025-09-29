import { useSelector } from 'react-redux';
import { ArrowDownLeft, ArrowUpRight, PiggyBank } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { income, totalExpenses, savings } from '../../redux/selectors';
import { formatCurrency } from '../../utils/formatCurrency';
import useCountUp from '../../hooks/useCountUp';
import './SummaryCards.css';

function Metric({ label, value, currency, type, icon: Icon }) {
  const counter = useCountUp(value);
  const reducedMotion = useReducedMotion();
  const negative = type === 'savings' && value < 0;

  return (
    <motion.article className={'ledger-metric ledger-metric--' + (negative ? 'negative' : type)}
      whileHover={reducedMotion ? undefined : { y: -3 }} transition={{ duration: .2 }}>
      <div className="ledger-metric__head">
        <span className="ledger-metric__icon"><Icon size={19} aria-hidden="true" /></span>
        <h2>{label}</h2>
      </div>
      <motion.div key={value} initial={reducedMotion ? false : { opacity: .75 }}
        animate={reducedMotion ? undefined : { opacity: 1, x: negative ? [0,-3,3,-2,2,0] : 0 }}
        transition={{ duration: .45 }} className="ledger-metric__value">
        <span aria-hidden="true">{formatCurrency(counter, currency)}</span>
        <span className="metric-sr-only">{formatCurrency(value, currency)}</span>
      </motion.div>
      {!reducedMotion && <span key={'pulse-' + value} className="ledger-metric__pulse" aria-hidden="true" />}
    </motion.article>
  );
}

export default function SummaryCards() {
  const currency = useSelector(state => state.expense.currency);
  const earned = useSelector(income);
  const spent = useSelector(totalExpenses);
  const saved = useSelector(savings);
  return (
    <div className="ledger-metrics" role="group" aria-label="Monthly summary">
      <Metric type="income" icon={ArrowDownLeft} label="Total income" value={earned} currency={currency} />
      <Metric type="spent" icon={ArrowUpRight} label="Total expenses" value={spent} currency={currency} />
      <Metric type="savings" icon={PiggyBank} label="Savings" value={saved} currency={currency} />
    </div>
  );
}
