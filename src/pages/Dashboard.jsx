
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

import {
  Users,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Plus,
  Receipt,
  ArrowRight,
} from 'lucide-react';

import {
  calculateGroupBalances,
  applySettlements,
} from '../utils/balanceUtils';

import { simplifyDebts } from '../utils/simplifyDebts';

function Dashboard() {
  const currentUser = useSelector(
    (state) => state.auth.currentUser
  );

  const allGroups = useSelector(
    (state) => state.groups.groups || []
  );

  const allExpenses = useSelector(
    (state) => state.expenses.expenses || []
  );

  const allSettlements = useSelector(
    (state) => state.settlements?.settlements || []
  );

  // Groups joined by current user
  const myGroups = allGroups.filter((group) =>
    group.members?.some(
      (member) => member.id === currentUser?.id
    )
  );

  const myGroupIds = myGroups.map((group) => group.id);

  // Expenses belonging to user's groups
  const myExpenses = allExpenses.filter((expense) =>
    myGroupIds.includes(expense.groupId)
  );

  // Currency formatter
  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(Math.abs(value));

  // Calculate balances for each group
  const groupBalances = myGroups.map((group) => {
    const balances = calculateGroupBalances(
      group,
      myExpenses
    );

    const groupSettlements = allSettlements.filter(
      (settlement) => settlement.groupId === group.id
    );

    const updatedBalances = applySettlements(
      balances,
      groupSettlements
    );

    const transactions = simplifyDebts(updatedBalances);

    return {
      ...group,
      balances: updatedBalances,
      transactions,
    };
  });

  // Total amount current user needs to pay
  const totalOwe = groupBalances.reduce(
    (total, group) =>
      total +
      group.transactions
        .filter(
          (transaction) =>
            transaction.from === currentUser?.id
        )
        .reduce(
          (sum, transaction) => sum + transaction.amount,
          0
        ),
    0
  );

  // Total amount current user needs to receive
  const totalOwed = groupBalances.reduce(
    (total, group) =>
      total +
      group.transactions
        .filter(
          (transaction) =>
            transaction.to === currentUser?.id
        )
        .reduce(
          (sum, transaction) => sum + transaction.amount,
          0
        ),
    0
  );

  // Total expense amount
  const totalExpenses = myExpenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  // Dashboard summary cards
  const summaryCards = [
    {
      title: 'Total Groups',
      value: myGroups.length,
      icon: Users,
    },
    {
      title: 'Total Expenses',
      value: formatCurrency(totalExpenses),
      icon: Wallet,
    },
    {
      title: 'You Owe',
      value: formatCurrency(totalOwe / 100),
      icon: ArrowUpRight,
    },
    {
      title: 'You Are Owed',
      value: formatCurrency(totalOwed / 100),
      icon: ArrowDownLeft,
    },
  ];

  // Latest 5 expenses
  const recentExpenses = [...myExpenses]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50">

      <Navbar />


      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            Dashboard
          </h2>

          <p className="text-gray-500 mt-2">
            Track your groups and shared expenses in one place.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
              >
                <div className="flex justify-between items-center">

                  <p className="text-gray-500 text-sm">
                    {card.title}
                  </p>

                  <div className="bg-emerald-100 p-2 rounded-lg">
                    <Icon
                      className="text-emerald-600"
                      size={20}
                    />
                  </div>

                </div>

                <h3 className="text-2xl font-bold text-gray-900 mt-4">
                  {card.value}
                </h3>
              </div>
            );
          })}

        </div>

        {/* Groups and Expenses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* My Groups */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">

            <div className="flex justify-between items-center mb-6">

              <h3 className="text-lg font-semibold text-gray-900">
                My Groups
              </h3>

              <Link
                to="/groups"
                className="text-emerald-600 text-sm font-semibold hover:underline"
              >
                View All
              </Link>

            </div>

            {myGroups.length === 0 ? (
              <div className="text-center py-10">

                <Users
                  size={40}
                  className="mx-auto text-gray-300"
                />

                <p className="text-gray-600 font-medium mt-4">
                  No Groups Yet
                </p>

                <p className="text-gray-400 text-sm mt-2">
                  Create a group to start sharing expenses.
                </p>

                <Link
                  to="/groups"
                  className="inline-block mt-5 bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700"
                >
                  Create Group
                </Link>

              </div>
            ) : (
              <div className="space-y-3">

                {myGroups.slice(0, 5).map((group) => (
                  <Link
                    key={group.id}
                    to={`/groups/${group.id}`}
                    className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:bg-gray-50 transition"
                  >
                    <div>
                      <h4 className="font-semibold text-gray-800">
                        {group.name}
                      </h4>

                      <p className="text-sm text-gray-500 mt-1">
                        {group.members.length} members
                      </p>
                    </div>

                    <ArrowRight
                      size={18}
                      className="text-emerald-600"
                    />
                  </Link>
                ))}

              </div>
            )}

          </div>

          {/* Recent Expenses */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">

            <div className="flex justify-between items-center mb-6">

              <h3 className="text-lg font-semibold text-gray-900">
                Recent Expenses
              </h3>

              <Link
                to="/expenses"
                className="text-emerald-600 text-sm font-semibold hover:underline"
              >
                View All
              </Link>

            </div>

            {recentExpenses.length === 0 ? (
              <div className="text-center py-10">

                <Receipt
                  size={40}
                  className="mx-auto text-gray-300"
                />

                <p className="text-gray-600 font-medium mt-4">
                  No Expenses Yet
                </p>

                <p className="text-gray-400 text-sm mt-2">
                  Your recent expenses will appear here.
                </p>

                <Link
                  to="/expenses"
                  className="inline-flex items-center gap-2 mt-5 bg-emerald-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700"
                >
                  <Plus size={16} />
                  Add Expense
                </Link>

              </div>
            ) : (
              <div className="space-y-3">

                {recentExpenses.map((expense) => {
                  const group = myGroups.find(
                    (item) => item.id === expense.groupId
                  );

                  const payer = group?.members.find(
                    (member) => member.id === expense.paidBy
                  );

                  return (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between gap-3 p-4 border border-gray-100 rounded-lg"
                    >
                      <div>
                        <h4 className="font-semibold text-gray-800">
                          {expense.description}
                        </h4>

                        <p className="text-sm text-gray-500 mt-1">
                          {group?.name} · Paid by {payer?.name || 'Unknown'}
                        </p>
                      </div>

                      <span className="font-bold text-emerald-600 whitespace-nowrap">
                        {formatCurrency(expense.amount)}
                      </span>
                    </div>
                  );
                })}

              </div>
            )}

          </div>

        </div>

        {/* Recent Balances */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mt-6">

          <div className="flex justify-between items-center mb-6">

            <h3 className="text-lg font-semibold text-gray-900">
              Your Balances
            </h3>

            <Link
              to="/balances"
              className="text-emerald-600 text-sm font-semibold hover:underline"
            >
              View All
            </Link>

          </div>

          {groupBalances.every(
            (group) => group.transactions.length === 0
          ) ? (
            <p className="text-gray-500 text-sm text-center py-6">
              No pending balances. You're all settled!
            </p>
          ) : (
            <div className="space-y-3">

              {groupBalances.flatMap((group) =>
                group.transactions
                  .filter(
                    (transaction) =>
                      transaction.from === currentUser?.id ||
                      transaction.to === currentUser?.id
                  )
                  .map((transaction, index) => {
                    const fromMember = group.members.find(
                      (member) => member.id === transaction.from
                    );

                    const toMember = group.members.find(
                      (member) => member.id === transaction.to
                    );

                    const userOwes =
                      transaction.from === currentUser?.id;

                    return (
                      <div
                        key={`${group.id}-${index}`}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-gray-100 rounded-lg"
                      >
                        <div>
                          <p className="font-semibold text-gray-800">
                            {userOwes
                              ? `You owe ${toMember?.name}`
                              : `${fromMember?.name} owes you`}
                          </p>

                          <p className="text-sm text-gray-500 mt-1">
                            {group.name}
                          </p>
                        </div>

                        <span
                          className={`font-bold ${
                            userOwes
                              ? 'text-red-600'
                              : 'text-emerald-600'
                          }`}
                        >
                          {formatCurrency(transaction.amount / 100)}
                        </span>
                      </div>
                    );
                  })
              )}

            </div>
          )}

        </div>

      </main>

    </div>
  );
}

export default Dashboard;
