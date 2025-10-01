import reducer, { importExpenses, setFilters, setIncome, setMonth } from './expenseSlice';
import { byCategory, byMonth, filteredExpenses, savings, totalExpenses } from './selectors';

function september() {
  return [
    setMonth('2026-08'), setIncome(500),
    setMonth('2026-09'), setIncome(20),
    importExpenses([
      { category: 'Food', amount: 12.1, date: '2026-09-01', note: 'Lunch' },
      { category: 'Books', amount: 14, date: '2026-09-07', note: 'Novel' },
      { category: 'Food', amount: 9.2, date: '2026-09-03', note: 'Dinner' },
      { category: 'Rent', amount: 200, date: '2026-08-01' },
    ]),
  ].reduce(reducer, undefined);
}

test('computes signed savings, exact cent totals and per-category spending for the selected month', () => {
  const state = { expense: september() };
  expect(totalExpenses(state)).toBe(35.3);
  expect(savings(state)).toBe(-15.3);
  expect(byCategory(state)).toEqual([
    { category: 'Food', amount: 21.3 },
    { category: 'Books', amount: 14 },
  ]);
  const series = byMonth(state);
  expect(series).toHaveLength(6);
  expect(series[0]).toEqual({ month: '2026-04', income: 0, expenses: 0 });
  expect(series.slice(-2)).toEqual([
    { month: '2026-08', income: 500, expenses: 200 },
    { month: '2026-09', income: 20, expenses: 35.3 },
  ]);
});

test('combines search, category, inclusive amount range and sort without changing actual totals', () => {
  const expense = reducer(september(), setFilters({
    search: 'N', category: 'Food', min: '9.2', max: '12.10', sort: 'amount', direction: 'asc',
  }));
  expect(filteredExpenses({ expense }).map(row => row.note)).toEqual(['Dinner', 'Lunch']);
  expect(totalExpenses({ expense })).toBe(35.3);
});
