import reducer, {
  addExpense, deleteExpense, importExpenses, reset, setBudget, setEditId, setGoal,
  setIncome, setMonth, updateExpense,
} from './expenseSlice';
import { createAppStore } from './store';
import { STORAGE_KEY } from './localStorageMiddleware';
import { today } from '../utils/constants';

const lunch = { date: '2026-09-03', category: ' Food  ', amount: '12.50', note: '  Lunch ' };
const books = { date: '2026-09-04', category: 'Books', amount: 32, note: '' };

test('adds normalized expenses with stable, unique IDs and rejects invalid values', () => {
  const state = reducer(reducer(undefined, addExpense(lunch)), addExpense(lunch));
  const [first, second] = state.expenses;
  expect(first).toMatchObject({ category: 'Food', amount: 12.5, note: 'Lunch', date: lunch.date });
  expect(first.id).toBeTruthy();
  expect(second.id).not.toBe(first.id);
  for (const invalid of [{ amount: 0 }, { amount: NaN }, { amount: 1e12 }, { date: '2026-02-30' }, { category: '  ' }]) {
    expect(reducer(state, addExpense({ ...lunch, ...invalid }))).toBe(state);
  }
});

test('updates and deletes the requested ID after other rows have moved', () => {
  let state = reducer(undefined, importExpenses([lunch, books]));
  const [a, b] = state.expenses;
  state = reducer(state, setEditId(b.id));
  state = reducer(state, deleteExpense(a.id));
  expect(state.editId).toBe(b.id);
  state = reducer(state, updateExpense({ ...b, amount: 40 }));
  expect(state.expenses).toEqual([{ ...b, amount: 40 }]);
  expect(state.editId).toBeNull();
  state = reducer(state, setEditId(b.id));
  state = reducer(state, deleteExpense(b.id));
  expect(state.editId).toBeNull();
  expect(state.expenses).toEqual([]);
  expect(reducer(state, addExpense(a)).expenses).toEqual([a]);
});

test('reset clears all months, limits and goals', () => {
  const actions = [setMonth('2026-09'), setIncome(1000), addExpense(lunch),
    setBudget({ category: 'Food', amount: 40 }), setMonth('2026-10'), setGoal(300)];
  const state = actions.reduce(reducer, undefined);
  expect(reducer(state, reset())).toEqual(reducer(undefined, { type: '@@init' }));
});

describe('local persistence', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => { jest.useRealTimers(); localStorage.clear(); });

  test('migrates the old income and undated ledger once and preserves IDs on reload', () => {
    localStorage.setItem('expenses', JSON.stringify([{ category: ' Food ', amount: '4.50' }]));
    localStorage.setItem('income', '500');
    const first = createAppStore().getState().expense;
    expect(first.incomes[today().slice(0, 7)]).toBe(500);
    expect(first.expenses[0]).toMatchObject({ date: today(), amount: 4.5, category: 'Food' });
    expect(createAppStore().getState().expense).toEqual(first);
    expect(localStorage.getItem('expenses')).toBeNull();
  });

  test('recovers from malformed saved JSON and flushes the latest debounced income on navigation', () => {
    localStorage.setItem(STORAGE_KEY, '{');
    const store = createAppStore();
    store.dispatch(setMonth('2026-09'));
    jest.useFakeTimers();
    store.dispatch(setIncome(100));
    store.dispatch(setIncome(130.55));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).incomes).toEqual({});
    window.dispatchEvent(new Event('pagehide'));
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).incomes).toEqual({ '2026-09': 130.55 });
    store.dispatch(reset());
    jest.runOnlyPendingTimers();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).incomes).toEqual({});
  });

  test('keeps the original storage when a malformed legacy expense cannot be migrated', () => {
    const legacy = JSON.stringify([{ category: 'Food', amount: 4 }, { category: 'Food', amount: -1 }]);
    localStorage.setItem('expenses', legacy);
    const store = createAppStore();
    expect(store.getState().expense.expenses).toHaveLength(1);
    expect(localStorage.getItem('expenses')).toBe(legacy);
    store.dispatch(reset());
    expect(localStorage.getItem('expenses')).toBeNull();
  });
});
