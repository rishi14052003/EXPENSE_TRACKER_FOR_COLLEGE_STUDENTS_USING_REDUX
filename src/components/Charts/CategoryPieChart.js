import { useSelector } from 'react-redux';
import { Cell, Pie, PieChart, ResponsiveContainer, Sector, Tooltip } from 'recharts';
import { useReducedMotion } from 'framer-motion';
import { ChartPie } from 'lucide-react';
import { byCategory, totalExpenses } from '../../redux/selectors';
import { categoryInfo } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatCurrency';
import './Charts.css';

function ActiveSlice(props) {
  return <Sector {...props} outerRadius={props.outerRadius + 4} className="category-chart__active" />;
}

function CategoryTooltip({ active, payload, currency }) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;
  return <div className="ledger-chart-tip"><strong>{item.category}</strong><span>{formatCurrency(item.amount, currency)}</span></div>;
}

export default function CategoryPieChart() {
  const data = useSelector(byCategory);
  const total = useSelector(totalExpenses);
  const currency = useSelector(state => state.expense.currency);
  const reducedMotion = useReducedMotion();
  return (
    <section className="panel ledger-chart">
      <h2><span className="chart-heading-icon"><ChartPie size={18} aria-hidden="true" /></span>Spending by category</h2>
      <div className="category-chart">
        <div className="category-chart__donut">
          {total > 0 ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie data={data} dataKey="amount" nameKey="category" innerRadius="68%" outerRadius="89%"
                  paddingAngle={data.length > 1 ? 2 : 0} cornerRadius={4} startAngle={90} endAngle={-270} stroke="none"
                  activeShape={ActiveSlice} isAnimationActive={!reducedMotion} animationDuration={900} animationEasing="ease-out">
                  {data.map(item => <Cell key={item.category} fill={categoryInfo(item.category).color} />)}
                </Pie>
                <Tooltip content={<CategoryTooltip currency={currency} />} isAnimationActive={!reducedMotion} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <svg className="category-chart__empty-ring" aria-hidden="true" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="61" fill="none" strokeWidth="18" stroke="currentColor" />
            </svg>
          )}
          <div className="category-chart__center" aria-hidden="true"><small>Total</small>
            <strong title={formatCurrency(total, currency)}>{formatCurrency(total, currency, total >= 100000 ? { notation: 'compact', minimumFractionDigits: 0, maximumFractionDigits: 1 } : {})}</strong>
          </div>
        </div>
        {data.length > 0 ? <ul className="category-chart__legend" aria-label="Category totals">
          {data.map(item => <li key={item.category}>
            <span className="chart-dot" style={{ background: categoryInfo(item.category).color }} />
            <span className="category-chart__name">{item.category}</span>
            <strong>{formatCurrency(item.amount, currency)}</strong>
          </li>)}
        </ul> : <div className="category-chart__empty"><strong>No spending yet</strong><p>Add an expense to see how your spending breaks down.</p></div>}
      </div>
    </section>
  );
}
