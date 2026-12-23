
import { createSlice } from '@reduxjs/toolkit';

// Read saved groups from Local Storage
const getSavedGroups = () => {
  try {
    const data = localStorage.getItem('groups');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const groupsSlice = createSlice({
  name: 'groups',

  initialState: {
    groups: getSavedGroups(),
  },

  reducers: {
    // Create a new group
    createGroup: (state, action) => {
      const { name, description, currentUser } = action.payload;

      const newGroup = {
        id: Date.now().toString(),
        name,
        description,
        createdBy: currentUser.id,
        members: [
          {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
          },
        ],
        createdAt: new Date().toISOString(),
      };

      state.groups.push(newGroup);

      localStorage.setItem('groups', JSON.stringify(state.groups));
    },

    // Edit an existing group
    editGroup: (state, action) => {
      const { groupId, name, description } = action.payload;

      const group = state.groups.find(
        (item) => item.id === groupId
      );

      if (!group) return;

      group.name = name;
      group.description = description;

      localStorage.setItem('groups', JSON.stringify(state.groups));
    },

    // Delete a group
    deleteGroup: (state, action) => {
      const groupId = action.payload;

      state.groups = state.groups.filter(
        (group) => group.id !== groupId
      );

      localStorage.setItem('groups', JSON.stringify(state.groups));
    },

    // Add a member
    addMember: (state, action) => {
      const { groupId, member } = action.payload;

      const group = state.groups.find(
        (item) => item.id === groupId
      );

      if (!group) return;

      const alreadyMember = group.members.some(
        (item) => item.id === member.id
      );

      if (!alreadyMember) {
        group.members.push(member);
      }

      localStorage.setItem('groups', JSON.stringify(state.groups));
    },

    // Join an existing group
    joinGroup: (state, action) => {
      const { groupId, currentUser } = action.payload;

      const group = state.groups.find(
        (item) => item.id === groupId
      );

      if (!group) return;

      const alreadyMember = group.members.some(
        (item) => item.id === currentUser.id
      );

      if (!alreadyMember) {
        group.members.push({
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
        });
      }

      localStorage.setItem('groups', JSON.stringify(state.groups));
    },
  },
});

export const {
  createGroup,
  editGroup,
  deleteGroup,
  addMember,
  joinGroup,
} = groupsSlice.actions;

export default groupsSlice.reducer;
