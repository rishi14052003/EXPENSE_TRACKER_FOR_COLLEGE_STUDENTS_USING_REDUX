import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  income: 0,
  expenses: [],
  editIndex: null
};

const expenseSlice = createSlice({
  name: 'expense',
  initialState,
  reducers: {
    setIncome: (state, action) => {
      state.income = action.payload;
    },
    addExpense: (state, action) => {
      state.expenses.push(action.payload);
    },
    setExpenses: (state, action) => {
      state.expenses = action.payload;
    },
    updateExpense: (state, action) => {
      state.expenses[state.editIndex] = action.payload;
    },
    deleteExpense: (state, action) => {
      state.expenses = state.expenses.filter((_, index) => index !== action.payload);
    },
    setEditIndex: (state, action) => {
      state.editIndex = action.payload;
    },
    reset: () => initialState
  }
});

export const {
  setIncome,
  addExpense,
  updateExpense,
  deleteExpense,
  setEditIndex,
  reset,
  setExpenses
} = expenseSlice.actions;

export const expenseReducer = expenseSlice.reducer;