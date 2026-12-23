import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  Users,
  UserPlus,
  Wallet,
} from 'lucide-react';

import { addMember } from '../features/groups/groupSlice';
import MemberList from '../components/groups/MemberList';

function GroupDetails() {
  const { groupId } = useParams();
  const dispatch = useDispatch();

  // Redux data
  const currentUser = useSelector(
    (state) => state.auth.currentUser
  );

  const users = useSelector(
    (state) => state.auth.users || []
  );

  const groups = useSelector(
    (state) => state.groups.groups || []
  );

  const expenses = useSelector(
    (state) => state.expenses.expenses || []
  );

  // Find current group
  const group = groups.find(
    (item) => item.id === groupId
  );

  // Local states
  const [memberEmail, setMemberEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Group expenses
  const groupExpenses = group
    ? expenses.filter(
        (expense) => expense.groupId === group.id
      )
    : [];

  // Calculate total group expenses
  const totalExpenses = groupExpenses.reduce(
    (total, expense) =>
      total + Number(expense.amount || 0),
    0
  );

  // Currency formatter
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Check group
  if (!group) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
          <Users
            size={40}
            className="mx-auto mb-4 text-gray-400"
          />

          <h2 className="text-xl font-semibold text-gray-800">
            Group Not Found
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            This group may have been deleted or does not exist.
          </p>

          <Link
            to="/groups"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            <ArrowLeft size={17} />
            Back to Groups
          </Link>
        </div>
      </div>
    );
  }

  const members = group.members || [];

  const isCreator =
    group.createdBy === currentUser?.id;

  const creator = members.find(
    (member) => member.id === group.createdBy
  );

  // Add Member
  const handleAddMember = (e) => {
    e.preventDefault();

    setError('');
    setSuccess('');

    if (!memberEmail.trim()) {
      setError('Please enter an email address.');
      return;
    }

    const normalizedEmail = memberEmail
      .trim()
      .toLowerCase();

    // Find registered user
    const user = users.find(
      (item) =>
        item.email?.trim().toLowerCase() === normalizedEmail
    );

    if (!user) {
      setError('No registered user found with this email.');
      return;
    }

    // Check existing member
    const alreadyMember = members.some(
      (member) => member.id === user.id
    );

    if (alreadyMember) {
      setError('This user is already a group member.');
      return;
    }

    // Add member
    dispatch(
      addMember({
        groupId: group.id,
        member: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      })
    );

    setMemberEmail('');
    setSuccess('Member added successfully!');
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">

          <Link
            to="/dashboard"
            className="text-xl font-bold text-emerald-600 sm:text-2xl"
          >
            SplitEase
          </Link>

          <Link
            to="/groups"
            className="text-sm font-medium text-gray-600 transition-colors hover:text-emerald-600"
          >
            My Groups
          </Link>

        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">

        {/* Back Button */}
        <Link
          to="/groups"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-emerald-600"
        >
          <ArrowLeft size={18} />
          Back to Groups
        </Link>

        {/* Group Information */}
        <section className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-4 flex items-center gap-3">

            <div className="rounded-xl bg-emerald-100 p-3">
              <Users
                size={26}
                className="text-emerald-600"
              />
            </div>

            <div className="min-w-0 flex-1">
              <h1 className="break-words text-xl font-bold text-gray-900 sm:text-2xl">
                {group.name}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                {members.length}{' '}
                {members.length === 1 ? 'Member' : 'Members'}
              </p>
            </div>

          </div>

          <p className="mb-5 text-sm leading-6 text-gray-600">
            {group.description || 'No description available.'}
          </p>

          <div className="space-y-3 border-t border-gray-100 pt-4">

            <p className="text-sm text-gray-600">
              <span className="font-semibold text-gray-800">
                Created By:
              </span>{' '}
              {creator?.name || 'Unknown'}
            </p>

            <p className="text-sm text-gray-600">
              <span className="font-semibold text-gray-800">
                Created Date:
              </span>{' '}
              {group.createdAt
                ? new Date(group.createdAt).toLocaleDateString('en-IN')
                : 'Not available'}
            </p>

          </div>

        </section>

        {/* Expense Summary */}
        <section className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-emerald-100 p-3">
              <Wallet
                size={24}
                className="text-emerald-600"
              />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Total Group Expenses
              </p>

              <h2 className="mt-1 text-2xl font-bold text-gray-900">
                {formatCurrency(totalExpenses)}
              </h2>

              <p className="mt-1 text-xs text-gray-400">
                {groupExpenses.length}{' '}
                {groupExpenses.length === 1 ? 'Expense' : 'Expenses'}
              </p>
            </div>

          </div>

        </section>

        {/* Group Members */}
        <section className="mb-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

          <div className="mb-6 flex items-center justify-between gap-3">

            <h2 className="text-lg font-semibold text-gray-900">
              Group Members
            </h2>

            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              {members.length} Members
            </span>

          </div>

          <MemberList
            members={members}
            creatorId={group.createdBy}
          />

        </section>

        {/* Add Members */}
        {isCreator && (
          <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

            <div className="mb-4 flex items-center gap-3">

              <div className="rounded-lg bg-emerald-100 p-2">
                <UserPlus
                  size={22}
                  className="text-emerald-600"
                />
              </div>

              <h2 className="text-lg font-semibold text-gray-900">
                Add Members
              </h2>

            </div>

            <p className="mb-5 text-sm leading-6 text-gray-500">
              Enter the email address of an already registered user to add them to this group.
            </p>

            <form
              onSubmit={handleAddMember}
              className="space-y-4"
            >

              <div>
                <label
                  htmlFor="memberEmail"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Member Email
                </label>

                <input
                  id="memberEmail"
                  type="email"
                  value={memberEmail}
                  onChange={(e) => {
                    setMemberEmail(e.target.value);
                    setError('');
                    setSuccess('');
                  }}
                  placeholder="Enter registered email address"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
                >
                  {error}
                </p>
              )}

              {success && (
                <p
                  role="status"
                  className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700"
                >
                  {success}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 font-semibold text-white transition-colors hover:bg-emerald-700 sm:w-auto"
              >
                <UserPlus size={18} />
                Add Member
              </button>

            </form>

          </section>
        )}

      </main>
    </div>
  );
}

export default GroupDetails;