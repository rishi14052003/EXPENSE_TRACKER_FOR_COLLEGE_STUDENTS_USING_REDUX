import { createSelector } from '@reduxjs/toolkit';
import { shiftMonth } from '../utils/constants';

const allExpenses = state => state.expense.expenses;
const selectedMonth = state => state.expense.month;
const monthlyIncomes = state => state.expense.incomes;
const filters = state => state.expense.filters;
const inCents = value => Math.round(value * 100);

export const monthExpenses = createSelector([allExpenses, selectedMonth], (expenses, month) =>
  expenses.filter(expense => expense.date.slice(0, 7) === month));

export const income = createSelector([monthlyIncomes, selectedMonth], (incomes, month) =>
  incomes[month] ?? 0);

export const totalExpenses = createSelector([monthExpenses], expenses =>
  expenses.reduce((sum, expense) => sum + inCents(expense.amount), 0) / 100);

export const savings = createSelector([income, totalExpenses], (earned, spent) =>
  (inCents(earned) - inCents(spent)) / 100);

export const byCategory = createSelector([monthExpenses], expenses => {
  const totals = new Map();
  for (const { category, amount } of expenses) {
    totals.set(category, (totals.get(category) ?? 0) + inCents(amount));
  }
  return Array.from(totals, ([category, cents]) => ({ category, amount: cents / 100 }))
    .sort((a, b) => b.amount - a.amount || a.category.localeCompare(b.category));
});

export const byMonth = createSelector([allExpenses, monthlyIncomes, selectedMonth], (expenses, incomes, month) => {
  const months = [...new Set(Array.from({ length: 6 }, (_, i) => shiftMonth(month, i - 5)))];
  const totals = new Map(months.map(key => [key, 0]));
  for (const expense of expenses) {
    const key = expense.date.slice(0, 7);
    if (totals.has(key)) totals.set(key, totals.get(key) + inCents(expense.amount));
  }
  return months.map(key => ({ month: key, income: incomes[key] ?? 0, expenses: totals.get(key) / 100 }));
});

export const filteredExpenses = createSelector([monthExpenses, filters], (expenses, filter) => {
  const search = filter.search.trim().toLocaleLowerCase();
  const visible = expenses.filter(row =>
    (!filter.category || row.category === filter.category) &&
    (!search || [row.category, row.note, row.date].some(value => value.toLocaleLowerCase().includes(search))) &&
    (filter.min === '' || row.amount >= Number(filter.min)) &&
    (filter.max === '' || row.amount <= Number(filter.max)));

  return visible.sort((a, b) => {
    const order = filter.sort === 'amount'
      ? a.amount - b.amount
      : a[filter.sort].localeCompare(b[filter.sort]);
    return (filter.direction === 'desc' ? -order : order) || b.date.localeCompare(a.date);
  });
});
