import { Plus, SearchX } from 'lucide-react';
import './EmptyState.css';

export default function EmptyState({ filtered, onAdd, onClear }) {
  return (
    <div className="ledger-empty">
      {filtered ? <span className="empty-search"><SearchX size={27} aria-hidden="true" /></span> :
        <svg viewBox="0 0 138 85" className="empty-illustration" aria-hidden="true" focusable="false">
          <ellipse cx="68" cy="75" rx="46" ry="4" fill="currentColor" opacity=".09"/>
          <path d="M26 50l6 2m-9 5l5-1m81-21l6-3m-6 10l5 1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".46"/>
          <g transform="rotate(-13 60 55)">
            <rect x="39" y="15" width="45" height="56" rx="6" fill="var(--accent-soft)" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M46 25h23m-23 7h26" stroke="currentColor" opacity=".3" strokeWidth="2" strokeLinecap="round"/>
          </g>
          <g transform="rotate(9 72 46)">
            <path d="M56 13h34a4 4 0 0 1 4 4v51l-5-3-5 3-6-3-6 3-5-3-5 3-6-3-5 3V18a5 5 0 0 1 5-5Z" fill="var(--surface)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
            <path d="M62 26h19m-19 9h21m-21 6h15m-15 8h9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity=".55"/>
          </g>
          <circle cx="93" cy="61" r="12" fill="#f3cc78" stroke="#a8782f" strokeWidth="1.5"/>
          <path d="M89 61h8m-4-4v8" stroke="#89652c" strokeWidth="2" strokeLinecap="round"/>
        </svg>}
      <h3>{filtered ? 'No matching expenses' : 'No expenses this month'}</h3>
      <p>{filtered ? 'Try a different search or adjust your filters.' : 'Add your first expense to start this month’s list.'}</p>
      {filtered ? <button type="button" className="btn" onClick={onClear}>Clear filters</button> :
        onAdd && <button type="button" className="btn empty-add" onClick={onAdd}><Plus size={15} /> Add expense</button>}
    </div>
  );
}
