import { configureStore } from '@reduxjs/toolkit';
import { applyFilters, createInitialState, expenseReducer } from './expenseSlice';
import { createLocalStorageMiddleware, getBrowserStorage, STORAGE_KEY } from './localStorageMiddleware';
import {
  createExpenseId, CURRENCIES, normalizeExpense, today, validAmount, validCategory, validMonth,
} from '../utils/constants';

function entries(value) {
  return value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value) : [];
}

function monthlyAmounts(value) {
  return Object.fromEntries(entries(value)
    .filter(([month, amount]) => validMonth(month) && validAmount(amount, true))
    .map(([month, amount]) => [month, Number(amount)]));
}

function restore(saved) {
  const state = createInitialState();
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return state;

  if (validMonth(saved.month)) state.month = saved.month;
  if (CURRENCIES.includes(saved.currency)) state.currency = saved.currency;
  if (['system', 'light', 'dark'].includes(saved.theme)) state.theme = saved.theme;
  if (saved.filters && typeof saved.filters === 'object') applyFilters(state.filters, saved.filters);
  state.incomes = monthlyAmounts(saved.incomes);
  state.goals = monthlyAmounts(saved.goals);
  state.celebrated = monthlyAmounts(saved.celebrated);
  if (validAmount(saved.income, true) && state.incomes[state.month] === undefined) {
    state.incomes[state.month] = Number(saved.income);
  }
  for (const [month, limits] of entries(saved.budgets)) {
    if (!validMonth(month)) continue;
    state.budgets[month] = Object.fromEntries(entries(limits)
      .filter(([name, limit]) => validCategory(name) && validAmount(limit))
      .map(([name, limit]) => [name.trim(), Number(limit)]));
  }

  const ids = new Set();
  const fallbackDate = today();
  for (const row of Array.isArray(saved.expenses) ? saved.expenses : []) {
    const normalized = normalizeExpense({ ...row, date: row?.date ?? fallbackDate });
    if (!normalized) continue;
    const existingId = row.id == null ? '' : String(row.id);
    const id = existingId && !ids.has(existingId) ? existingId : createExpenseId();
    ids.add(id);
    state.expenses.push({ ...normalized, id });
  }
  if (ids.has(saved.editId)) state.editId = saved.editId;
  return state;
}

function loadSaved(storage) {
  if (!storage) return {};
  try {
    const current = storage.getItem(STORAGE_KEY);
    if (current !== null) return { preloaded: { expense: restore(JSON.parse(current)) } };
    const legacyIncome = storage.getItem('income');
    const legacyExpenses = storage.getItem('expenses');
    if (legacyIncome === null && legacyExpenses === null) return {};
    let expenses = [];
    let canRemoveLegacy = true;
    try {
      if (legacyExpenses !== null) expenses = JSON.parse(legacyExpenses);
    } catch {
      canRemoveLegacy = false;
    }
    const expense = restore({ income: legacyIncome, expenses });
    // Keep the original records available if a damaged row could not be migrated.
    canRemoveLegacy = canRemoveLegacy && Array.isArray(expenses) &&
      expense.expenses.length === expenses.length && (legacyIncome === null || validAmount(legacyIncome, true));
    return { preloaded: { expense }, migrate: true, canRemoveLegacy };
  } catch {
    return {};
  }
}

export function createAppStore(preloadedState, storage = getBrowserStorage()) {
  const saved = preloadedState ? { preloaded: preloadedState } : loadSaved(storage);
  const appStore = configureStore({
    reducer: { expense: expenseReducer },
    preloadedState: saved.preloaded,
    middleware: defaults => defaults().concat(createLocalStorageMiddleware(storage, saved.canRemoveLegacy)),
  });
  if (saved.migrate) appStore.dispatch({ type: 'expense/migrated' });
  return appStore;
}

export const store = createAppStore();
