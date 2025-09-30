import { useSelector } from 'react-redux';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useReducedMotion } from 'framer-motion';
import { ChartNoAxesColumnIncreasing } from 'lucide-react';
import { byMonth } from '../../redux/selectors';
import { formatCurrency } from '../../utils/formatCurrency';
import './Charts.css';

function monthLabel(month, year = false) {
  return new Date(month + '-01T12:00:00').toLocaleDateString(undefined, { month: 'short', ...(year ? { year: 'numeric' } : {}) });
}

function BalanceTooltip({ active, payload, label, currency }) {
  if (!active || !payload?.length) return null;
  return <div className="ledger-chart-tip"><strong>{monthLabel(label, true)}</strong>
    {payload.map(item => <span key={item.dataKey}><i className="chart-dot" style={{ background: item.fill }} />{item.name}
      <b>{formatCurrency(item.value, currency)}</b></span>)}
  </div>;
}

export default function MonthlyBarChart() {
  const data = useSelector(byMonth);
  const currency = useSelector(state => state.expense.currency);
  const reducedMotion = useReducedMotion();
  const anyAmount = data.some(row => row.income > 0 || row.expenses > 0);
  const compact = amount => formatCurrency(amount, currency, { notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 });
  return (
    <section className="panel ledger-chart monthly-chart">
      <h2><span className="chart-heading-icon"><ChartNoAxesColumnIncreasing size={18} aria-hidden="true" /></span>Monthly cash flow</h2>
      <div className="monthly-chart__legend" aria-hidden="true">
        <span><i className="chart-dot" style={{ background: 'var(--chart-income)' }} />Income</span>
        <span><i className="chart-dot" style={{ background: 'var(--chart-spent)' }} />Expenses</span>
      </div>
      <div className="monthly-chart__plot" role="img" aria-label="Income and expenses for the last six months">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={data} margin={{ top: 5, right: 7, left: 0, bottom: 0 }} barGap={3} barCategoryGap="24%">
            <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="3 4" />
            <XAxis dataKey="month" tickFormatter={value => monthLabel(value)} tickLine={false} axisLine={false}
              interval={0} tickMargin={8} tick={{ fontSize: 10, fill: 'var(--muted)' }} />
            <YAxis axisLine={false} tickLine={false} tickMargin={5} tickCount={4} width={52} tick={{ fontSize: 10, fill: 'var(--muted)' }}
              domain={anyAmount ? [0, 'auto'] : [0, 3]} ticks={anyAmount ? undefined : [0,1,2,3]} tickFormatter={compact} />
            <Tooltip cursor={{ fill: 'var(--surface-alt)', radius: 5 }} content={<BalanceTooltip currency={currency} />} isAnimationActive={!reducedMotion} />
            <Bar dataKey="income" name="Income" fill="var(--chart-income)" radius={[4,4,0,0]} maxBarSize={25}
              isAnimationActive={!reducedMotion} animationDuration={900} animationEasing="ease-out" />
            <Bar dataKey="expenses" name="Expenses" fill="var(--chart-spent)" radius={[4,4,0,0]} maxBarSize={25}
              isAnimationActive={!reducedMotion} animationDuration={900} animationEasing="ease-out" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="chart-sr-table"><caption>Monthly cash flow for the last six months</caption>
        <thead><tr><th>Month</th><th>Income</th><th>Expenses</th></tr></thead>
        <tbody>{data.map(row => <tr key={row.month}><th>{monthLabel(row.month,true)}</th><td>{formatCurrency(row.income,currency)}</td><td>{formatCurrency(row.expenses,currency)}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
