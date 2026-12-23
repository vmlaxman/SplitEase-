
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Plus, FolderOpen, Pencil, Trash2 } from 'lucide-react';

import GroupCard from '../components/groups/GroupCard';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';

import {
  createGroup,
  joinGroup,
  editGroup,
  deleteGroup,
} from '../features/groups/groupSlice';

import { deleteExpensesByGroup } from '../features/expenses/expenseSlice';
import { deleteSettlementsByGroup } from '../features/settlements/settlementSlice';

function Groups() {
  const dispatch = useDispatch();

  const currentUser = useSelector(
    (state) => state.auth.currentUser
  );

  const groups = useSelector(
    (state) => state.groups.groups || []
  );

  const [showForm, setShowForm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [editingGroup, setEditingGroup] = useState(null);
  const [deletingGroup, setDeletingGroup] = useState(null);

  // Separate My Groups and Available Groups
  const myGroups = groups.filter((group) =>
    group.members?.some(
      (member) => String(member.id) === String(currentUser?.id)
    )
  );

  const availableGroups = groups.filter(
    (group) =>
      !group.members?.some(
        (member) => String(member.id) === String(currentUser?.id)
      )
  );

  // Create Group
  const handleCreateGroup = (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    if (!groupName.trim()) {
      setError('Please enter a group name.');
      return;
    }

    if (!currentUser) {
      setError('Please login to create a group.');
      return;
    }

    dispatch(
      createGroup({
        name: groupName.trim(),
        description: description.trim(),
        currentUser,
      })
    );

    setGroupName('');
    setDescription('');
    setShowForm(false);
    setMessage('Group created successfully!');
  };

  // Join Group
  const handleJoinGroup = (groupId) => {
    setError('');
    setMessage('');

    if (!currentUser) {
      setError('Please login to join a group.');
      return;
    }

    dispatch(joinGroup({ groupId, currentUser }));

    setMessage('You joined the group successfully!');
  };

  // Open Edit Modal
  const handleEditClick = (group) => {
    setEditingGroup({
      id: group.id,
      name: group.name,
      description: group.description || '',
    });

    setError('');
    setMessage('');
  };

  // Update Group
  const handleUpdateGroup = (e) => {
    e.preventDefault();

    if (!editingGroup.name.trim()) {
      setError('Please enter a group name.');
      return;
    }

    dispatch(
      editGroup({
        groupId: editingGroup.id,
        name: editingGroup.name.trim(),
        description: editingGroup.description.trim(),
      })
    );

    setEditingGroup(null);
    setError('');
    setMessage('Group updated successfully!');
  };

  // Delete Group and Related Data
  const handleDeleteGroup = () => {
    if (!deletingGroup) return;

    const groupId = deletingGroup.id;

    dispatch(deleteExpensesByGroup(groupId));
    dispatch(deleteSettlementsByGroup(groupId));
    dispatch(deleteGroup(groupId));

    setDeletingGroup(null);
    setMessage('Group and its related data deleted successfully!');
    setError('');
  };

  // Edit and Delete Buttons
  const renderGroupActions = (group) => {
    const isCreator =
      String(group.createdBy) === String(currentUser?.id);

    if (!isCreator) return null;

    return (
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          onClick={() => handleEditClick(group)}
          className="flex w-full items-center justify-center gap-2"
        >
          <Pencil size={16} />
          Edit
        </Button>

        <Button
          variant="danger"
          onClick={() => setDeletingGroup(group)}
          className="flex w-full items-center justify-center gap-2"
        >
          <Trash2 size={16} />
          Delete
        </Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">

          <Link
            to="/dashboard"
            className="text-xl font-bold text-emerald-600 sm:text-2xl"
          >
            SplitEase
          </Link>

          <Link
            to="/dashboard"
            className="text-sm font-medium text-gray-600 hover:text-emerald-600"
          >
            Dashboard
          </Link>

        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

        {/* Page Heading */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              My Groups
            </h1>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Create and manage your expense sharing groups.
            </p>
          </div>

          <Button
            onClick={() => {
              setShowForm(!showForm);
              setError('');
              setMessage('');
            }}
            className="flex w-full items-center justify-center gap-2 sm:w-auto"
          >
            <Plus size={18} />
            Create Group
          </Button>

        </div>

        {/* Success Message */}
        {message && (
          <p className="mb-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            {message}
          </p>
        )}

        {/* Error Message */}
        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {/* Create Group Form */}
        {showForm && (
          <div className="mb-8 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">

            <h2 className="mb-5 text-lg font-semibold text-gray-900">
              Create New Group
            </h2>

            <form
              onSubmit={handleCreateGroup}
              className="space-y-4"
            >

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Group Name
                </label>

                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Example: Friends Trip"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter group description"
                  rows="3"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="submit">
                  Create
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setShowForm(false);
                    setError('');
                  }}
                >
                  Cancel
                </Button>
              </div>

            </form>
          </div>
        )}

        {/* My Groups */}
        <section className="mb-16 pb-8">

          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            My Groups ({myGroups.length})
          </h2>

          {myGroups.length > 0 ? (

            <div className="grid grid-cols-1 items-stretch gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">

              {myGroups.map((group) => (
                <div
                  key={group.id}
                  className="flex min-w-0 flex-col"
                >
                  <div className="min-w-0 flex-1">
                    <GroupCard
                      group={group}
                      isMember
                    />
                  </div>

                  {renderGroupActions(group)}
                </div>
              ))}

            </div>

          ) : (

            <div className="rounded-xl border border-gray-100 bg-white p-8 text-center">

              <FolderOpen
                size={40}
                className="mx-auto text-gray-300"
              />

              <p className="mt-4 font-medium text-gray-600">
                You haven't joined any groups yet.
              </p>

            </div>

          )}

        </section>

        {/* Available Groups */}
        <section className="mt-8">

          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            Available Groups ({availableGroups.length})
          </h2>

          {availableGroups.length > 0 ? (

            <div className="grid grid-cols-1 items-stretch gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">

              {availableGroups.map((group) => (
                <div
                  key={group.id}
                  className="flex min-w-0 flex-col"
                >
                  <div className="min-w-0 flex-1">
                    <GroupCard
                      group={group}
                      isMember={false}
                      onJoin={handleJoinGroup}
                    />
                  </div>

                  {renderGroupActions(group)}
                </div>
              ))}

            </div>

          ) : (

            <div className="rounded-xl border border-gray-100 bg-white p-8 text-center">

              <p className="text-sm text-gray-500">
                No other groups available to join.
              </p>

            </div>

          )}

        </section>

      </main>

      {/* Edit Group Modal */}
      <Modal
        isOpen={!!editingGroup}
        onClose={() => {
          setEditingGroup(null);
          setError('');
        }}
        title="Edit Group"
      >

        {editingGroup && (
          <form
            onSubmit={handleUpdateGroup}
            className="space-y-4"
          >

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Group Name
              </label>

              <input
                type="text"
                value={editingGroup.name}
                onChange={(e) =>
                  setEditingGroup({
                    ...editingGroup,
                    name: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Description
              </label>

              <textarea
                rows="3"
                value={editingGroup.description}
                onChange={(e) =>
                  setEditingGroup({
                    ...editingGroup,
                    description: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <div className="flex flex-col justify-end gap-3 sm:flex-row">

              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingGroup(null);
                  setError('');
                }}
              >
                Cancel
              </Button>

              <Button type="submit">
                Save Changes
              </Button>

            </div>

          </form>
        )}

      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingGroup}
        onClose={() => setDeletingGroup(null)}
        title="Delete Group"
      >

        {deletingGroup && (
          <div>

            <p className="mb-6 text-sm leading-6 text-gray-600">
              Are you sure you want to delete{' '}
              <strong>{deletingGroup.name}</strong>?

              All related expenses and settlement history
              will also be deleted. This action cannot be undone.
            </p>

            <div className="flex flex-col justify-end gap-3 sm:flex-row">

              <Button
                variant="secondary"
                onClick={() => setDeletingGroup(null)}
              >
                Cancel
              </Button>

              <Button
                variant="danger"
                onClick={handleDeleteGroup}
              >
                Delete Group
              </Button>

            </div>

          </div>
        )}

      </Modal>

    </div>
  );
}

export default Groups;
