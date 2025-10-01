import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from './App';
import { createAppStore } from './redux/store';
import { addExpense } from './redux/expenseSlice';

test('renders the monthly dashboard and changes months with the Redux provider', async () => {
  const store = createAppStore(undefined, null);
  const firstMonth = store.getState().expense.month;
  render(<Provider store={store}><App /></Provider>);
  expect(await screen.findByRole('heading', { name: 'Monthly overview' })).toBeInTheDocument();
  expect(screen.getByRole('combobox', { name: 'Currency' })).toHaveValue('INR');
  userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
  expect(store.getState().expense.month).not.toBe(firstMonth);
  userEvent.click(screen.getByRole('button', { name: 'Next month' }));
  expect(store.getState().expense.month).toBe(firstMonth);
});

test('reset requires confirmation and preserves data when cancelled', async () => {
  const store = createAppStore(undefined, null);
  store.dispatch(addExpense({ category: 'Books', amount: 24, note: 'Lab manual' }));
  render(<Provider store={store}><App /></Provider>);
  const resetButton = await screen.findByRole('button', { name: /reset all/i });
  userEvent.click(resetButton);
  let dialog = screen.getByRole('alertdialog');
  expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
  userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
  expect(store.getState().expense.expenses).toHaveLength(1);
  userEvent.click(resetButton);
  dialog = screen.getByRole('alertdialog');
  userEvent.click(within(dialog).getByRole('button', { name: 'Reset all data' }));
  expect(store.getState().expense.expenses).toHaveLength(0);
});
