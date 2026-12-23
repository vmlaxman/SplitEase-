import { configureStore } from '@reduxjs/toolkit';

import authReducer from '../features/auth/authSlice';
import groupsReducer from '../features/groups/groupSlice';
import expensesReducer from '../features/expenses/expenseSlice';
import settlementsReducer from '../features/settlements/settlementSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    groups: groupsReducer,
    expenses: expensesReducer,
    settlements: settlementsReducer,
  },
});