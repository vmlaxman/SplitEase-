// Simplify group debts using greedy matching
export const simplifyDebts = (balances) => {
  const creditors = [];
  const debtors = [];

  Object.entries(balances).forEach(([memberId, balance]) => {
    if (balance > 0) {
      creditors.push({
        memberId,
        amount: balance,
      });
    } else if (balance < 0) {
      debtors.push({
        memberId,
        amount: Math.abs(balance),
      });
    }
  });

  const transactions = [];

  let debtorIndex = 0;
  let creditorIndex = 0;

  while (
    debtorIndex < debtors.length &&
    creditorIndex < creditors.length
  ) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];

    const payment = Math.min(
      debtor.amount,
      creditor.amount
    );

    transactions.push({
      from: debtor.memberId,
      to: creditor.memberId,
      amount: payment,
    });

    debtor.amount -= payment;
    creditor.amount -= payment;

    if (debtor.amount === 0) debtorIndex++;
    if (creditor.amount === 0) creditorIndex++;
  }

  return transactions;
};