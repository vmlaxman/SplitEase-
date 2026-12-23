
import { createSlice } from '@reduxjs/toolkit';

const getSavedExpenses = () => {
  try {
    return JSON.parse(localStorage.getItem('expenses')) || [];
  } catch {
    return [];
  }
};

const initialState = {
  expenses: getSavedExpenses(),
};

const expenseSlice = createSlice({
  name: 'expenses',
  initialState,

  reducers: {
    addExpense: (state, action) => {
      state.expenses.push({
        id: Date.now().toString(),
        ...action.payload,
        createdAt: new Date().toISOString(),
      });

      localStorage.setItem(
        'expenses',
        JSON.stringify(state.expenses)
      );
    },

    updateExpense: (state, action) => {
      const { id, updatedData } = action.payload;

      const expense = state.expenses.find(
        (item) => item.id === id
      );

      if (expense) {
        Object.assign(expense, updatedData);

        localStorage.setItem(
          'expenses',
          JSON.stringify(state.expenses)
        );
      }
    },

    deleteExpense: (state, action) => {
      state.expenses = state.expenses.filter(
        (expense) => expense.id !== action.payload
      );

      localStorage.setItem(
        'expenses',
        JSON.stringify(state.expenses)
      );
    },

    // Delete all expenses belonging to a group
    deleteExpensesByGroup: (state, action) => {
      const groupId = action.payload;

      state.expenses = state.expenses.filter(
        (expense) => expense.groupId !== groupId
      );

      localStorage.setItem(
        'expenses',
        JSON.stringify(state.expenses)
      );
    },
  },
});

export const {
  addExpense,
  updateExpense,
  deleteExpense,
  deleteExpensesByGroup,
} = expenseSlice.actions;

export default expenseSlice.reducer;
