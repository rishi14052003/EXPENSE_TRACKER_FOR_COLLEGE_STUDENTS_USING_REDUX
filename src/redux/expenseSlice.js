import { createSlice } from '@reduxjs/toolkit';
import {
  createExpenseId, CURRENCIES, normalizeExpense, today, validAmount, validCategory, validMonth,
} from '../utils/constants';

export function createInitialState() {
  return {
    expenses: [],
    incomes: {},
    budgets: {},
    goals: {},
    celebrated: {},
    month: today().slice(0, 7),
    editId: null,
    currency: 'INR',
    theme: 'system',
    filters: { search: '', category: '', min: '', max: '', sort: 'date', direction: 'desc' },
  };
}

export function applyFilters(filters, changes = {}) {
  for (const field of ['search', 'category']) {
    if (typeof changes[field] === 'string') filters[field] = changes[field];
  }
  for (const field of ['min', 'max']) {
    const value = changes[field];
    if (value === '' || validAmount(value, true)) filters[field] = String(value);
  }
  if (['date', 'amount', 'category'].includes(changes.sort)) filters.sort = changes.sort;
  if (['asc', 'desc'].includes(changes.direction)) filters.direction = changes.direction;
}

function prepareExpense(value) {
  const expense = normalizeExpense({ ...value, date: value?.date ?? today() });
  if (!expense) return null;
  return { ...expense, id: typeof value.id === 'string' && value.id ? value.id : createExpenseId() };
}

const expenseSlice = createSlice({
  name: 'expense',
  initialState: createInitialState,
  reducers: {
    addExpense: {
      prepare: row => ({ payload: prepareExpense(row) }),
      reducer(state, { payload }) {
        if (payload && !state.expenses.some(row => row.id === payload.id)) state.expenses.push(payload);
      },
    },
    importExpenses: {
      prepare: rows => ({ payload: rows.map(row => prepareExpense({ ...row, id: null })).filter(Boolean) }),
      reducer(state, { payload }) {
        for (const expense of payload) state.expenses.push(expense);
      },
    },
    updateExpense(state, { payload }) {
      const existing = state.expenses.find(row => row.id === payload?.id);
      if (!existing) return;
      const normalized = normalizeExpense({ ...existing, ...payload });
      if (normalized) {
        Object.assign(existing, normalized);
        if (state.editId === existing.id) state.editId = null;
      }
    },
    deleteExpense(state, { payload: id }) {
      state.expenses = state.expenses.filter(row => row.id !== id);
      if (state.editId === id) state.editId = null;
    },
    setEditId(state, { payload: id }) {
      state.editId = state.expenses.some(row => row.id === id) ? id : null;
    },
    setIncome(state, { payload: amount }) {
      if (validAmount(amount, true)) state.incomes[state.month] = Number(amount);
    },
    setBudget(state, { payload: { category, amount } }) {
      if (!validCategory(category) || !validAmount(amount, true)) return;
      const key = category.trim();
      if (Number(amount) > 0) {
        if (!state.budgets[state.month]) state.budgets[state.month] = {};
        state.budgets[state.month][key] = Number(amount);
      } else if (state.budgets[state.month]) {
        delete state.budgets[state.month][key];
      }
    },
    setGoal(state, { payload: amount }) {
      if (validAmount(amount, true) && Number(amount) !== state.goals[state.month]) {
        state.goals[state.month] = Number(amount);
        delete state.celebrated[state.month];
      }
    },
    markCelebrated(state) {
      const goal = state.goals[state.month];
      if (goal > 0) state.celebrated[state.month] = goal;
    },
    setMonth(state, { payload }) {
      if (validMonth(payload) && payload !== state.month) {
        state.month = payload;
        state.editId = null;
      }
    },
    setCurrency(state, { payload }) {
      if (CURRENCIES.includes(payload)) state.currency = payload;
    },
    setTheme(state, { payload }) {
      if (['system', 'light', 'dark'].includes(payload)) state.theme = payload;
    },
    setFilters(state, { payload }) {
      applyFilters(state.filters, payload);
    },
    reset: () => createInitialState(),
  },
});

export const {
  addExpense, updateExpense, deleteExpense, setEditId, importExpenses, setIncome, setBudget,
  setGoal, markCelebrated, setMonth, setCurrency, setTheme, setFilters, reset,
} = expenseSlice.actions;
export const expenseReducer = expenseSlice.reducer;
export default expenseReducer;
