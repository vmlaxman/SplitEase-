
import { createSlice } from '@reduxjs/toolkit';

// Load settlements from Local Storage
const getSavedSettlements = () => {
  try {
    const saved = localStorage.getItem('settlements');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const settlementSlice = createSlice({
  name: 'settlements',

  initialState: {
    settlements: getSavedSettlements(),
  },

  reducers: {
    // Mark a payment as settled
    markSettlement: (state, action) => {
      const { groupId, from, to, amount } = action.payload;

      if (
        !groupId ||
        !from ||
        !to ||
        from === to ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        return;
      }

      const newSettlement = {
        id: `${groupId}-${from}-${to}-${Date.now()}`,
        groupId,
        from,
        to,
        amount: Number(amount),
        settledAt: new Date().toISOString(),
      };

      state.settlements.push(newSettlement);

      localStorage.setItem(
        'settlements',
        JSON.stringify(state.settlements)
      );
    },

    // Remove a specific settlement record
    removeSettlement: (state, action) => {
      state.settlements = state.settlements.filter(
        (settlement) => settlement.id !== action.payload
      );

      localStorage.setItem(
        'settlements',
        JSON.stringify(state.settlements)
      );
    },

    // Delete all settlements belonging to a group
    deleteSettlementsByGroup: (state, action) => {
      const groupId = action.payload;

      state.settlements = state.settlements.filter(
        (settlement) => settlement.groupId !== groupId
      );

      localStorage.setItem(
        'settlements',
        JSON.stringify(state.settlements)
      );
    },
  },
});

export const {
  markSettlement,
  removeSettlement,
  deleteSettlementsByGroup,
} = settlementSlice.actions;

export default settlementSlice.reducer;
