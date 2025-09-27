import React, { useEffect, useState } from 'react';
import './App.css';
import { useDispatch, useSelector } from 'react-redux';
import {
  setIncome,
  addExpense,
  updateExpense,
  deleteExpense,
  setEditIndex,
  reset,
  setExpenses
} from './redux/expenseSlice.js';
import PieChartComponent from './PieChartComponent';

const App = () => {
  const dispatch = useDispatch();
  const { income, expenses, editIndex } = useSelector((state) => state.expense);
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');

  useEffect(() => {
    const savedIncome = localStorage.getItem('income');
    const savedExpenses = JSON.parse(localStorage.getItem('expenses')) || [];
    if (savedIncome !== null) dispatch(setIncome(Number(savedIncome)));
    if (savedExpenses.length) dispatch(setExpenses(savedExpenses));
  }, [dispatch]);

  const handleSaveIncome = () => {
    const n = Math.max(0, Number(income) || 0);
    dispatch(setIncome(n));
    localStorage.setItem('income', n.toString());
  };

  const handleAddOrUpdateExpense = () => {
    if (!category || amount === '') return;
    const amt = parseFloat(amount) || 0;
    if (editIndex !== null) {
      const updatedExpense = { category, amount: amt };
      dispatch(updateExpense(updatedExpense));
      const updatedExpenses = expenses.map((exp, index) =>
        index === editIndex ? updatedExpense : exp
      );
      localStorage.setItem('expenses', JSON.stringify(updatedExpenses));
      dispatch(setEditIndex(null));
    } else {
      const newExpense = { category, amount: amt };
      dispatch(addExpense(newExpense));
      localStorage.setItem('expenses', JSON.stringify([...expenses, newExpense]));
    }
    setCategory('');
    setAmount('');
  };

  const handleEditExpense = (index) => {
    const expense = expenses[index];
    setCategory(expense.category);
    setAmount(expense.amount);
    dispatch(setEditIndex(index));
  };

  const handleCancelEdit = () => {
    setCategory('');
    setAmount('');
    dispatch(setEditIndex(null));
  };

  const handleDeleteExpense = (index) => {
    dispatch(deleteExpense(index));
    const updatedExpenses = expenses.filter((_, i) => i !== index);
    localStorage.setItem('expenses', JSON.stringify(updatedExpenses));
    if (editIndex === index) handleCancelEdit();
  };

  const handleReset = () => {
    dispatch(reset());
    localStorage.removeItem('income');
    localStorage.removeItem('expenses');
  };

  const totalExpenses = expenses.reduce((total, expense) => total + (Number(expense.amount) || 0), 0);
  const savings = Number(income || 0) - totalExpenses;

  return (
    <div className="app">
      <h1>Expense Tracker</h1>
      <div className="container">
        <div className="details-section">
          <div className="income-section">
            <label>Income:</label>
            <input
              type="number"
              value={income !== '' ? income : ''}
              onChange={(e) => {
                const newIncome = e.target.value === '' ? '' : Math.max(0, Number(e.target.value));
                dispatch(setIncome(newIncome));
              }}
              placeholder="Enter your income"
            />
            <button onClick={handleSaveIncome}>Save Income</button>
          </div>
          <div className="expense-section">
            <h2>{editIndex !== null ? 'Edit Expense' : 'Add Expense'}</h2>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category"
            />
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount"
            />
            <button onClick={handleAddOrUpdateExpense}>
              {editIndex !== null ? 'Update Expense' : 'Add Expense'}
            </button>
            {editIndex !== null && (
              <button onClick={handleCancelEdit} className="cancel-btn">
                Cancel
              </button>
            )}
          </div>
          <div className="expense-list">
            <h2>Expenses</h2>
            <ul>
              {expenses.map((expense, index) => (
                <li key={index}>
                  <span>{`${expense.category}: $${Number(expense.amount).toFixed(2)}`}</span>
                  <div className="expense-buttons">
                    <button onClick={() => handleEditExpense(index)}>Edit</button>
                    <button onClick={() => handleDeleteExpense(index)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="summaryd">
            <h2>Summary</h2>
            <p>Total Income: ${income && !isNaN(income) ? Number(income).toFixed(2) : '0.00'}</p>
            <p>Total Expenses: ${totalExpenses.toFixed(2)}</p>
            <p>Savings: ${savings.toFixed(2)}</p>
          </div>
          <div className="reset-section">
            <button onClick={handleReset} className="reset-btn">
              Reset All
            </button>
          </div>
        </div>
        <div className="chart-section">
          <h2>Summary Chart</h2>
          <PieChartComponent income={income} expenses={totalExpenses} savings={savings} />
        </div>
      </div>
    </div>
  );
};

export default App;