
import { useDispatch, useSelector } from 'react-redux';

import {
  calculateGroupBalances,
  applySettlements,
} from '../utils/balanceUtils';

import { simplifyDebts } from '../utils/simplifyDebts';

import {
  Wallet,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  CheckCircle,
} from 'lucide-react';

import { markSettlement } from '../features/settlements/settlementSlice';

function Balances() {
  const dispatch = useDispatch();

  const groups = useSelector((state) => state.groups.groups || []);
  const expenses = useSelector((state) => state.expenses.expenses || []);

  const settlements = useSelector(
    (state) => state.settlements.settlements || []
  );

  const currentUser = useSelector((state) => state.auth.currentUser);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Math.abs(value));

  // Calculate balances separately for each group
  const groupBalances = groups
    .filter((group) =>
      group.members.some((member) => member.id === currentUser?.id)
    )
    .map((group) => {
      const groupExpenses = expenses.filter(
        (expense) => expense.groupId === group.id
      );

      // Calculate balances using utility function
      const balances = calculateGroupBalances(group, expenses);

      // Get settlements belonging to this group
      const groupSettlements = settlements.filter(
        (item) => item.groupId === group.id
      );

      // Apply completed settlements
      const updatedBalances = applySettlements(
      balances,
      groupSettlements
);

      // Simplify debts using utility function
      const transactions = simplifyDebts(updatedBalances);

      return {
        ...group,
        balances: updatedBalances,
        transactions,
        groupSettlements,
      };
    });

  // Current user's balance (paise)
  const myBalance = groupBalances.reduce(
    (total, group) =>
      total + (group.balances[currentUser?.id] || 0),
    0
  );

  // You owe (paise)
  const totalOwe = groupBalances.reduce(
    (total, group) =>
      total +
      group.transactions
        .filter((item) => item.from === currentUser?.id)
        .reduce((sum, item) => sum + item.amount, 0),
    0
  );

  // You are owed (paise)
  const totalOwed = groupBalances.reduce(
    (total, group) =>
      total +
      group.transactions
        .filter((item) => item.to === currentUser?.id)
        .reduce((sum, item) => sum + item.amount, 0),
    0
  );

  // Mark payment as settled
  const handleMarkSettled = (groupId, transaction) => {
    const confirmed = window.confirm(
      `Confirm payment of ${formatCurrency(transaction.amount / 100)}?`
    );

    if (!confirmed) return;

    dispatch(
      markSettlement({
        groupId,
        from: transaction.from,
        to: transaction.to,
        amount: transaction.amount / 100,
      })
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Balances
          </h1>

          <p className="text-gray-500 mt-1">
            Track who owes whom and simplify your debts.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-gray-500 text-sm">
                Your Net Balance
              </p>
              <Wallet className="text-emerald-600" size={22} />
            </div>

            <h2
              className={`text-2xl font-bold mt-3 ${
                myBalance >= 0
                  ? 'text-emerald-600'
                  : 'text-red-600'
              }`}
            >
              {myBalance < 0 ? '-' : '+'}
              {formatCurrency(myBalance / 100)}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-gray-500 text-sm">You Owe</p>
              <TrendingDown className="text-red-500" size={22} />
            </div>

            <h2 className="text-2xl font-bold text-red-600 mt-3">
              {formatCurrency(totalOwe / 100)}
            </h2>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-gray-500 text-sm">You Are Owed</p>
              <TrendingUp className="text-emerald-600" size={22} />
            </div>

            <h2 className="text-2xl font-bold text-emerald-600 mt-3">
              {formatCurrency(totalOwed / 100)}
            </h2>
          </div>

        </div>

        {/* Group Balances */}
        <div className="space-y-6">

          {groupBalances.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center shadow-sm">
              <Wallet
                size={45}
                className="mx-auto text-gray-300 mb-4"
              />

              <h3 className="text-lg font-semibold text-gray-800">
                No Group Balances
              </h3>

              <p className="text-gray-500 mt-2">
                Create or join a group to start tracking balances.
              </p>
            </div>
          ) : (
            groupBalances.map((group) => {
              const memberBalances = group.members.map((member) => ({
                ...member,
                balance: group.balances[member.id] || 0,
              }));

              return (
                <div
                  key={group.id}
                  className="bg-white rounded-xl shadow-sm overflow-hidden"
                >

                  {/* Group Header */}
                  <div className="p-6 border-b border-gray-100">
                    <h2 className="text-xl font-semibold text-gray-900">
                      {group.name}
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                      {groupExpensesCount(group.id, expenses)} expenses
                    </p>
                  </div>

                  {/* Member Balances */}
                  <div className="p-6">
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Member Balances
                    </h3>

                    <div className="space-y-4">
                      {memberBalances.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between gap-4"
                        >
                          <div>
                            <p className="font-medium text-gray-800">
                              {member.name}

                              {member.id === currentUser?.id && (
                                <span className="text-xs text-emerald-600 ml-2">
                                  You
                                </span>
                              )}
                            </p>
                          </div>

                          <span
                            className={`font-semibold ${
                              member.balance > 0
                                ? 'text-emerald-600'
                                : member.balance < 0
                                  ? 'text-red-600'
                                  : 'text-gray-500'
                            }`}
                          >
                            {member.balance > 0
                              ? '+'
                              : member.balance < 0
                                ? '-'
                                : ''}
                            {formatCurrency(member.balance / 100)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Simplified Settlements */}
                  <div className="bg-gray-50 p-6 border-t border-gray-100">
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Pending Settlements
                    </h3>

                    {group.transactions.length === 0 ? (
                      <p className="text-sm text-emerald-600 flex items-center gap-2">
                        <CheckCircle size={18} />
                        All balances are settled. No payments needed.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {group.transactions.map((transaction, index) => {
                          const fromMember = group.members.find(
                            (member) => member.id === transaction.from
                          );

                          const toMember = group.members.find(
                            (member) => member.id === transaction.to
                          );

                          const currentUserMustPay =
                            transaction.from === currentUser?.id;

                          return (
                            <div
                              key={index}
                              className="bg-white rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3 flex-wrap">
                                <span className="font-medium text-red-600">
                                  {fromMember?.name}
                                </span>

                                <ArrowRight
                                  size={18}
                                  className="text-gray-400"
                                />

                                <span className="font-medium text-emerald-600">
                                  {toMember?.name}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-4">
                                <span className="font-bold text-gray-900">
                                  {formatCurrency(transaction.amount / 100)}
                                </span>

                                {currentUserMustPay && (
                                  <button
                                    onClick={() =>
                                      handleMarkSettled(
                                        group.id,
                                        transaction
                                      )
                                    }
                                    className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-emerald-700"
                                  >
                                    <CheckCircle size={16} />
                                    Mark as Settled
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Settlement History */}
                  <div className="p-6 border-t border-gray-100">
                    <h3 className="font-semibold text-gray-800 mb-4">
                      Settlement History
                    </h3>

                    {group.groupSettlements.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        No completed settlements yet.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {group.groupSettlements.map((settlement) => {
                          const fromMember = group.members.find(
                            (member) => member.id === settlement.from
                          );

                          const toMember = group.members.find(
                            (member) => member.id === settlement.to
                          );

                          return (
                            <div
                              key={settlement.id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-emerald-50 p-4 rounded-lg"
                            >
                              <div>
                                <p className="font-medium text-gray-800">
                                  {fromMember?.name} paid {toMember?.name}
                                </p>

                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(
                                    settlement.settledAt
                                  ).toLocaleString('en-IN')}
                                </p>
                              </div>

                              <div className="flex items-center gap-2">
                                <CheckCircle
                                  size={17}
                                  className="text-emerald-600"
                                />

                                <span className="font-bold text-emerald-600">
                                  {formatCurrency(settlement.amount)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                </div>
              );
            })
          )}

        </div>
      </div>
    </div>
  );
}

function groupExpensesCount(groupId, expenses) {
  return expenses.filter(
    (expense) => expense.groupId === groupId
  ).length;
}

export default Balances;
