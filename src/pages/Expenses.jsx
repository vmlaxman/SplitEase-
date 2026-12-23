import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Receipt } from 'lucide-react';
import ExpenseCard from '../components/expenses/ExpenseCard';
import SplitSelector from '../components/expenses/SplitSelector';
import ExpenseForm from '../components/expenses/ExpenseForm';

import {
  addExpense,
  updateExpense,
  deleteExpense,
} from '../features/expenses/expenseSlice';

function Expenses() {
  const dispatch = useDispatch();

  const groups = useSelector((state) => state.groups.groups);
  const expenses = useSelector((state) => state.expenses.expenses);
  const currentUser = useSelector((state) => state.auth.currentUser);

  const [showForm, setShowForm] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [groupId, setGroupId] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [participants, setParticipants] = useState([]);

  const [splitType, setSplitType] = useState('equal');
  const [exactAmounts, setExactAmounts] = useState({});
  const [percentages, setPercentages] = useState({});

  const [error, setError] = useState('');

  const selectedGroup = groups.find(
    (group) => group.id === groupId
  );

  const myGroups = groups.filter((group) =>
    group.members.some(
      (member) => member.id === currentUser?.id
    )
  );

  // Currency Formatter
  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value);

  // Equal Split
  const calculateEqualShares = () => {
    if (
      !amount ||
      Number(amount) <= 0 ||
      participants.length === 0
    ) {
      return [];
    }

    const totalPaise = Math.round(Number(amount) * 100);
    const baseShare = Math.floor(
      totalPaise / participants.length
    );
    const remainder = totalPaise % participants.length;

    return participants.map((memberId, index) => ({
      memberId,
      amount:
        (baseShare + (index < remainder ? 1 : 0)) / 100,
    }));
  };

  // Exact Split
  const calculateExactShares = () =>
    participants.map((memberId) => ({
      memberId,
      amount: Number(exactAmounts[memberId]) || 0,
    }));

  // Percentage Split
  const calculatePercentageShares = () => {
    if (
      !amount ||
      Number(amount) <= 0 ||
      participants.length === 0
    ) {
      return [];
    }

    const totalPaise = Math.round(Number(amount) * 100);

    const shares = participants.map((memberId) => {
      const percentage =
        Number(percentages[memberId]) || 0;

      const exactPaise =
        (totalPaise * percentage) / 100;

      const basePaise = Math.floor(exactPaise);

      return {
        memberId,
        amountPaise: basePaise,
        remainder: exactPaise - basePaise,
      };
    });

    const allocatedPaise = shares.reduce(
      (total, share) => total + share.amountPaise,
      0
    );

    let remainingPaise = totalPaise - allocatedPaise;

    const sortedShares = [...shares].sort(
      (a, b) => b.remainder - a.remainder
    );

    for (let i = 0; i < remainingPaise; i++) {
      sortedShares[i % sortedShares.length].amountPaise += 1;
    }

    return shares.map((share) => {
      const updatedShare = sortedShares.find(
        (item) => item.memberId === share.memberId
      );

      return {
        memberId: share.memberId,
        amount: updatedShare.amountPaise / 100,
      };
    });
  };

  // Calculate Split Details
  const splitDetails =
    splitType === 'equal'
      ? calculateEqualShares()
      : splitType === 'exact'
        ? calculateExactShares()
        : calculatePercentageShares();

  const totalSplitPaise = splitDetails.reduce(
    (total, item) =>
      total + Math.round(item.amount * 100),
    0
  );

  const expensePaise = Math.round(
    Number(amount || 0) * 100
  );

  // Percentage Validation
  const totalPercentage = participants.reduce(
    (total, memberId) =>
      total + (Number(percentages[memberId]) || 0),
    0
  );

  const isPercentageValid =
    participants.length > 0 &&
    participants.every((memberId) => {
      const value = percentages[memberId];

      return (
        value !== '' &&
        value !== undefined &&
        Number.isFinite(Number(value)) &&
        Number(value) >= 0 &&
        Number(value) <= 100
      );
    }) &&
    Math.round(totalPercentage * 100) === 10000;

  // Split Validation
  const isSplitValid =
    splitDetails.length > 0 &&
    splitDetails.every(
      (item) =>
        Number.isFinite(item.amount) &&
        item.amount >= 0
    ) &&
    totalSplitPaise === expensePaise &&
    (splitType !== 'percentage' || isPercentageValid);

  // Participant Selection
const handleParticipantChange = (memberId) => {
  setParticipants((previous) => {
    if (previous.includes(memberId)) {
      // Remove participant's exact amount
      setExactAmounts((amounts) => {
        const updated = { ...amounts };
        delete updated[memberId];
        return updated;
      });

      // Remove participant's percentage
      setPercentages((values) => {
        const updated = { ...values };
        delete updated[memberId];
        return updated;
      });

      return previous.filter((id) => id !== memberId);
    }

    // Add new participant
    setExactAmounts((amounts) => ({
      ...amounts,
      [memberId]: '',
    }));

    setPercentages((values) => ({
      ...values,
      [memberId]: '',
    }));

    return [...previous, memberId];
  });

  setError('');
};

  // Exact Amount Input
  const handleExactAmountChange = (memberId, value) => {
    setExactAmounts((previous) => ({
      ...previous,
      [memberId]: value,
    }));

    setError('');
  };

  // Percentage Input
  const handlePercentageChange = (memberId, value) => {
    setPercentages((previous) => ({
      ...previous,
      [memberId]: value,
    }));

    setError('');
  };

  // Edit Expense
  const handleEditExpense = (expense) => {
    setEditingExpenseId(expense.id);

    setDescription(expense.description);
    setAmount(String(expense.amount));
    setGroupId(expense.groupId);
    setPaidBy(expense.paidBy);
    setParticipants(expense.participants || []);
    setSplitType(expense.splitType || 'equal');

    // Restore exact amounts
    const savedAmounts = {};

    (expense.splitDetails || []).forEach((share) => {
      savedAmounts[share.memberId] = String(
        share.amount
      );
    });

    setExactAmounts(
      expense.splitType === 'exact'
        ? savedAmounts
        : {}
    );

    // Restore percentages
    if (expense.splitType === 'percentage') {
      const savedPercentages = {};

      if (expense.percentages) {
        Object.assign(
          savedPercentages,
          expense.percentages
        );
      } else {
        (expense.splitDetails || []).forEach((share) => {
          savedPercentages[share.memberId] = String(
            (share.amount / expense.amount) * 100
          );
        });
      }

      setPercentages(savedPercentages);
    } else {
      setPercentages({});
    }

    setError('');
    setShowForm(true);
  };

  // Reset Form
  const resetForm = () => {
    setDescription('');
    setAmount('');
    setGroupId('');
    setPaidBy('');
    setParticipants([]);
    setSplitType('equal');
    setExactAmounts({});
    setPercentages({});
    setEditingExpenseId(null);
    setError('');
    setShowForm(false);
  };

  // Add / Update Expense
  const handleAddExpense = (e) => {
    e.preventDefault();
    setError('');

    if (
      !description.trim() ||
      !amount ||
      !groupId ||
      !paidBy
    ) {
      setError('Please fill in all fields.');
      return;
    }

    if (
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      setError('Please enter a valid amount.');
      return;
    }

    if (
      !selectedGroup?.members.some(
        (member) => member.id === paidBy
      )
    ) {
      setError('Please select a valid payer.');
      return;
    }

    if (participants.length === 0) {
      setError('Please select at least one participant.');
      return;
    }

    // Exact Split Validation
    if (splitType === 'exact') {
      const hasEmptyAmount = participants.some(
        (memberId) =>
          exactAmounts[memberId] === '' ||
          exactAmounts[memberId] === undefined
      );

      if (hasEmptyAmount) {
        setError(
          'Please enter the amount for every participant.'
        );
        return;
      }

      const hasInvalidAmount = participants.some(
        (memberId) => {
          const value = Number(exactAmounts[memberId]);

          return (
            !Number.isFinite(value) ||
            value < 0
          );
        }
      );

      if (hasInvalidAmount) {
        setError('Please enter valid amounts.');
        return;
      }
    }

    // Percentage Split Validation
    if (splitType === 'percentage') {
      const hasEmptyPercentage = participants.some(
        (memberId) =>
          percentages[memberId] === '' ||
          percentages[memberId] === undefined
      );

      if (hasEmptyPercentage) {
        setError(
          'Please enter percentage for every participant.'
        );
        return;
      }

      const hasInvalidPercentage = participants.some(
        (memberId) => {
          const value = Number(percentages[memberId]);

          return (
            !Number.isFinite(value) ||
            value < 0 ||
            value > 100
          );
        }
      );

      if (hasInvalidPercentage) {
        setError(
          'Percentage must be between 0 and 100.'
        );
        return;
      }

      if (
        Math.round(totalPercentage * 100) !== 10000
      ) {
        setError(
          `Total percentage must equal 100%. Current total: ${totalPercentage}%`
        );
        return;
      }
    }

    // Calculate Shares
    const calculatedShares =
      splitType === 'equal'
        ? calculateEqualShares()
        : splitType === 'exact'
          ? calculateExactShares()
          : calculatePercentageShares();

    const calculatedTotalPaise =
      calculatedShares.reduce(
        (total, item) =>
          total + Math.round(item.amount * 100),
        0
      );

    if (calculatedTotalPaise !== expensePaise) {
      setError(
        `Split total must equal ${formatCurrency(
          Number(amount)
        )}.`
      );
      return;
    }

    // Expense Data
    const expenseData = {
      description: description.trim(),
      amount: Number(amount),
      groupId,
      paidBy,
      participants,
      splitType,
      splitDetails: calculatedShares,
      percentages:
        splitType === 'percentage'
          ? percentages
          : {},
    };

    // Update or Add
    if (editingExpenseId) {
      dispatch(
        updateExpense({
          id: editingExpenseId,
          updatedData: expenseData,
        })
      );
    } else {
      dispatch(
        addExpense({
          ...expenseData,
          createdBy: currentUser.id,
        })
      );
    }

    resetForm();
  };

 // Delete Expense
const handleDeleteExpense = (expenseId) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this expense?'
  );

  if (confirmDelete) {
    dispatch(deleteExpense(expenseId));
  }
};

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Expenses
            </h1>

            <p className="text-gray-500 mt-1">
              Track and manage your group expenses.
            </p>
          </div>

          <button
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
            className="flex items-center justify-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-lg hover:bg-emerald-700"
          >
            <Plus size={20} />
            Add Expense
          </button>
        </div>

        {/* Add / Edit Expense Form */}
        {showForm && (
          <ExpenseForm
            title={editingExpenseId ? 'Edit Expense' : 'Add New Expense'}
            onSubmit={handleAddExpense}
          >

              {/* Description */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Expense Description
                </label>

                <input
                  type="text"
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                  placeholder="Example: Dinner, Movie, Shopping"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Amount (₹)
                </label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value)
                  }
                  placeholder="Enter amount"
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Group */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Select Group
                </label>

                <select
                  value={groupId}
                  onChange={(e) => {
                    setGroupId(e.target.value);
                    setPaidBy('');
                    setParticipants([]);
                    setExactAmounts({});
                    setPercentages({});
                    setError('');
                  }}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">
                    Choose a group
                  </option>

                  {myGroups.map((group) => (
                    <option
                      key={group.id}
                      value={group.id}
                    >
                      {group.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedGroup && (
                <>
                  {/* Paid By */}
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Paid By
                    </label>

                    <select
                      value={paidBy}
                      onChange={(e) =>
                        setPaidBy(e.target.value)
                      }
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">
                        Who paid?
                      </option>

                      {selectedGroup.members.map(
                        (member) => (
                          <option
                            key={member.id}
                            value={member.id}
                          >
                            {member.name}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {/* Participants */}
                  <div>
                    <label className="block text-sm font-medium mb-3">
                      Select Participants
                    </label>

                    <div className="space-y-3 border border-gray-200 rounded-lg p-4">
                      {selectedGroup.members.map(
                        (member) => (
                          <label
                            key={member.id}
                            className="flex items-center gap-3 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={participants.includes(
                                member.id
                              )}
                              onChange={() =>
                                handleParticipantChange(
                                  member.id
                                )
                              }
                              className="w-4 h-4 accent-emerald-600"
                            />

                            <span className="text-gray-700">
                              {member.name}
                            </span>
                          </label>
                        )
                      )}
                    </div>
                  </div>

                  {/* Split Type */}
                  <SplitSelector
                    value={splitType}
                    onChange={(value) => {
                      setSplitType(value);
                      setError('');
                    }}
                  />

                  {/* Equal Split Information */}
                  {splitType === 'equal' && (
                    <div className="border border-emerald-200 bg-emerald-50 rounded-lg px-4 py-3">
                      <p className="font-semibold text-emerald-700">
                        Equal Split
                      </p>

                      <p className="text-sm text-gray-600 mt-1">
                        Expense will be divided equally among selected participants.
                      </p>
                    </div>
                  )}

                  {/* Exact Split Inputs */}
                  {splitType === 'exact' &&
                    participants.length > 0 && (
                      <div className="border border-gray-200 rounded-lg p-4">

                        <h3 className="font-semibold text-gray-800 mb-4">
                          Enter Exact Amounts
                        </h3>

                        <div className="space-y-4">
                          {participants.map((memberId) => {
                            const member =
                              selectedGroup.members.find(
                                (item) =>
                                  item.id === memberId
                              );

                            return (
                              <div
                                key={memberId}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <label
                                  htmlFor={`amount-${memberId}`}
                                  className="text-sm font-medium text-gray-700"
                                >
                                  {member?.name}
                                </label>

                                <div className="sm:w-48">
                                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                    <span className="bg-gray-50 px-3 py-3 text-gray-500">
                                      ₹
                                    </span>

                                    <input
                                      id={`amount-${memberId}`}
                                      type="number"
                                      min="0"
                                      step="0.01"
                                      value={
                                        exactAmounts[
                                          memberId
                                        ] ?? ''
                                      }
                                      onChange={(e) =>
                                        handleExactAmountChange(
                                          memberId,
                                          e.target.value
                                        )
                                      }
                                      placeholder="Enter amount"
                                      className="w-full px-3 py-3 outline-none"
                                    />
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {/* Percentage Split Inputs */}
                  {splitType === 'percentage' &&
                    participants.length > 0 && (
                      <div className="border border-gray-200 rounded-lg p-4">

                        <h3 className="font-semibold text-gray-800 mb-2">
                          Enter Percentages
                        </h3>

                        <p className="text-sm text-gray-500 mb-4">
                          Divide the expense percentage among participants.
                          Total must equal 100%.
                        </p>

                        <div className="space-y-4">
                          {participants.map((memberId) => {
                            const member =
                              selectedGroup.members.find(
                                (item) =>
                                  item.id === memberId
                              );

                            return (
                              <div
                                key={memberId}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                              >
                                <label
                                  htmlFor={`percentage-${memberId}`}
                                  className="text-sm font-medium text-gray-700"
                                >
                                  {member?.name}
                                </label>

                                <div className="sm:w-48">
                                  <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">

                                    <input
                                      id={`percentage-${memberId}`}
                                      type="number"
                                      min="0"
                                      max="100"
                                      step="0.01"
                                      value={
                                        percentages[
                                          memberId
                                        ] ?? ''
                                      }
                                      onChange={(e) =>
                                        handlePercentageChange(
                                          memberId,
                                          e.target.value
                                        )
                                      }
                                      placeholder="Enter percentage"
                                      className="w-full px-3 py-3 outline-none"
                                    />

                                    <span className="bg-gray-50 px-3 py-3 text-gray-500">
                                      %
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Total Percentage */}
                        <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between items-center">
                          <span className="font-semibold text-gray-700">
                            Total Percentage
                          </span>

                          <span
                            className={`font-bold ${
                              isPercentageValid
                                ? 'text-emerald-600'
                                : 'text-red-600'
                            }`}
                          >
                            {totalPercentage.toFixed(2)}%
                          </span>
                        </div>

                        <p
                          className={`text-sm mt-2 ${
                            isPercentageValid
                              ? 'text-emerald-600'
                              : 'text-red-600'
                          }`}
                        >
                          {isPercentageValid
                            ? 'Percentage total is correct.'
                            : 'Percentage total must equal 100%.'}
                        </p>
                      </div>
                    )}

                  {/* Split Summary */}
                  {splitDetails.length > 0 && (
                    <div className="border border-gray-200 rounded-lg p-4">

                      <h3 className="font-semibold text-gray-800 mb-3">
                        Split Summary
                      </h3>

                      <div className="space-y-3">
                        {splitDetails.map((share) => {
                          const member =
                            selectedGroup.members.find(
                              (item) =>
                                item.id === share.memberId
                            );

                          return (
                            <div
                              key={share.memberId}
                              className="flex justify-between items-center text-sm"
                            >
                              <span className="text-gray-600">
                                {member?.name}
                              </span>

                              <span className="font-semibold text-gray-900">
                                {formatCurrency(share.amount)}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="border-t border-gray-200 mt-4 pt-3 flex justify-between font-semibold">
                        <span>Total</span>

                        <span
                          className={
                            isSplitValid
                              ? 'text-emerald-600'
                              : 'text-red-600'
                          }
                        >
                          {formatCurrency(
                            totalSplitPaise / 100
                          )}
                        </span>
                      </div>

                      {(splitType === 'exact' ||
                        splitType === 'percentage') && (
                        <p
                          className={`text-sm mt-3 ${
                            isSplitValid
                              ? 'text-emerald-600'
                              : 'text-red-600'
                          }`}
                        >
                          {isSplitValid
                            ? 'Split amounts match the expense total.'
                            : `Remaining amount: ${formatCurrency(
                                (expensePaise -
                                  totalSplitPaise) /
                                  100
                              )}`}
                        </p>
                      )}
                    </div>
                  )}
                </>
              )}

              {/* Error */}
              {error && (
                <p className="text-red-600 text-sm">
                  {error}
                </p>
              )}

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="bg-emerald-600 text-white px-6 py-3 rounded-lg hover:bg-emerald-700"
                >
                  {editingExpenseId
                    ? 'Update Expense'
                    : 'Save Expense'}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="border border-gray-300 px-6 py-3 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
          </ExpenseForm>
        )}

        {/* Expense List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">

          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold">
              All Expenses
            </h2>
          </div>

          {expenses.length === 0 ? (
            <div className="text-center py-16">

              <Receipt
                size={45}
                className="mx-auto text-gray-300 mb-4"
              />

              <h3 className="text-lg font-semibold text-gray-800">
                No expenses yet
              </h3>

              <p className="text-gray-500 mt-2">
                Add your first group expense.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">

              {expenses.map((expense) => {
                const group = groups.find(
                  (item) =>
                    item.id === expense.groupId
                );

                return (
                  <ExpenseCard
                    key={expense.id}
                    expense={expense}
                    group={group}
                    currentUser={currentUser}
                    formatCurrency={formatCurrency}
                    onEdit={handleEditExpense}
                    onDelete={handleDeleteExpense}
                  />
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default Expenses;