
 // Calculate balances for a group using its expenses
export const calculateGroupBalances = (group, expenses) => {
  const balances = {};

  // Initialize every member balance to zero
  group.members.forEach((member) => {
    balances[member.id] = 0;
  });

  // Get expenses belonging to this group
  const groupExpenses = expenses.filter(
    (expense) => expense.groupId === group.id
  );

  // Calculate each expense
  groupExpenses.forEach((expense) => {
    if (balances[expense.paidBy] === undefined) return;

    // Credit the payer
    const totalPaise = Math.round(
      Number(expense.amount) * 100
    );

    balances[expense.paidBy] += totalPaise;

    let splitDetails = expense.splitDetails;

    // Fallback for older expenses
    if (!splitDetails || splitDetails.length === 0) {
      const participants = expense.participants || [];

      if (participants.length === 0) return;

      const baseShare = Math.floor(
        totalPaise / participants.length
      );

      const remainder = totalPaise % participants.length;

      splitDetails = participants.map((memberId, index) => ({
        memberId,
        amount:
          (baseShare + (index < remainder ? 1 : 0)) / 100,
      }));
    }

    // Deduct each member's share
    splitDetails.forEach((share) => {
      if (balances[share.memberId] !== undefined) {
        balances[share.memberId] -= Math.round(
          Number(share.amount) * 100
        );
      }
    });
  });

  return balances;
};

// Apply completed settlements to group balances
export const applySettlements = (balances, settlements) => {
  const updatedBalances = { ...balances };

  settlements.forEach((settlement) => {
    const { from, to, amount } = settlement;

    if (
      updatedBalances[from] === undefined ||
      updatedBalances[to] === undefined
    ) {
      return;
    }

    const amountPaise = Math.round(
      Number(amount) * 100
    );

    updatedBalances[from] += amountPaise;
    updatedBalances[to] -= amountPaise;
  });

  return updatedBalances;
};
