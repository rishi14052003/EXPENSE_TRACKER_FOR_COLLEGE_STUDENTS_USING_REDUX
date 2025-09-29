import { useId, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowDownWideNarrow, ArrowUpWideNarrow, Search, SlidersHorizontal, X } from 'lucide-react';
import { setFilters } from '../../redux/expenseSlice';
import { CATEGORIES, categoryInfo } from '../../utils/constants';
import './FilterBar.css';

const defaultFilters = { search: '', category: '', min: '', max: '', sort: 'date', direction: 'desc' };

export default function FilterBar() {
  const dispatch = useDispatch();
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const { filters, expenses } = useSelector(state => state.expense);
  const categories = useMemo(() => [...new Set([...CATEGORIES, ...expenses.map(row => row.category)])], [expenses]);
  const count = ['category', 'min', 'max'].filter(key => filters[key] !== '').length;
  const changed = Object.keys(defaultFilters).some(key => filters[key] !== defaultFilters[key]);
  const set = (key, value) => dispatch(setFilters({ [key]: value }));
  const descending = filters.direction === 'desc';
  const Direction = descending ? ArrowDownWideNarrow : ArrowUpWideNarrow;
  const invalidRange = filters.min !== '' && filters.max !== '' && Number(filters.min) > Number(filters.max);
  return (
    <div className="expense-filter" role="search" aria-label="Filter expenses">
      <div className="filter-primary-row">
        <div className="filter-search">
          <Search size={16} aria-hidden="true" />
          <input type="search" name="search" aria-label="Search expenses" placeholder="Search expenses"
            value={filters.search} onChange={e => set('search', e.target.value)} />
        </div>
        <button type="button" className={'btn filter-toggle' + (count || expanded ? ' is-active' : '')}
          aria-expanded={expanded} aria-controls={id + '-options'} onClick={() => setExpanded(open => !open)}>
          <SlidersHorizontal size={15} aria-hidden="true" /> Filters {count > 0 && <span className="filter-count">{count}</span>}
        </button>
      </div>
      <div className="filter-options" id={id + '-options'} hidden={!expanded}>
        <label>Category
          <select aria-label="Filter by category" value={filters.category} onChange={e => set('category', e.target.value)}>
            <option value="">All categories</option>
            {categories.map(name => <option value={name} key={name}>{categoryInfo(name).icon} {name}</option>)}
          </select>
        </label>
        <label>Minimum amount
          <input type="number" min="0" step="0.01" inputMode="decimal" placeholder="0" value={filters.min} onChange={e => set('min', e.target.value)} />
        </label>
        <label>Maximum amount
          <input type="number" min="0" step="0.01" inputMode="decimal" placeholder="Any" value={filters.max}
            aria-invalid={invalidRange} aria-describedby={invalidRange ? id + '-range' : undefined} onChange={e => set('max', e.target.value)} />
        </label>
        <div className="filter-sort">
          <label>Sort by
            <select aria-label="Sort by" value={filters.sort} onChange={e => set('sort', e.target.value)}>
              <option value="date">Date</option><option value="amount">Amount</option><option value="category">Category</option>
            </select>
          </label>
          <button type="button" className="icon-button sort-direction" title={descending ? 'Descending' : 'Ascending'}
            aria-label={descending ? 'Descending order. Switch to ascending' : 'Ascending order. Switch to descending'}
            onClick={() => set('direction', descending ? 'asc' : 'desc')}><Direction size={16} /></button>
        </div>
        {invalidRange && <p className="filter-range-error" id={id + '-range'}>Maximum amount must be at least the minimum.</p>}
        {changed && <button type="button" className="filter-clear" onClick={() => dispatch(setFilters(defaultFilters))}><X size={13} /> Clear filters</button>}
      </div>
    </div>
  );
}
