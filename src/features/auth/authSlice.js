
import { createSlice } from '@reduxjs/toolkit';

// Safely read Local Storage
const getStorageData = (key, fallback) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

const authSlice = createSlice({
  name: 'auth',

  initialState: {
    users: getStorageData('users', []),
    currentUser: getStorageData('currentUser', null),
    isAuthenticated: !!getStorageData('currentUser', null),
    error: null,
    success: false,
  },

  reducers: {
    registerUser: (state, action) => {
      const { name, email, password } = action.payload;

      const existingUser = state.users.find(
        (user) => user.email === email
      );

      if (existingUser) {
        state.error = 'Email already registered';
        state.success = false;
        return;
      }

      const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password,
      };

      state.users.push(newUser);

      localStorage.setItem('users', JSON.stringify(state.users));

      state.error = null;
      state.success = true;
    },

    loginUser: (state, action) => {
      const { email, password } = action.payload;

      const user = state.users.find(
        (user) =>
          user.email === email &&
          user.password === password
      );

      if (!user) {
        state.error = 'Invalid email or password';
        return;
      }

      state.currentUser = {
        id: user.id,
        name: user.name,
        email: user.email,
      };

      state.isAuthenticated = true;
      state.error = null;

      localStorage.setItem(
        'currentUser',
        JSON.stringify(state.currentUser)
      );
    },

    updateProfile: (state, action) => {
      const { name } = action.payload;

      if (!state.currentUser) return;

      const updatedName = name.trim();

      if (!updatedName) return;

      const user = state.users.find(
        (user) => user.id === state.currentUser.id
      );

      if (!user) return;

      user.name = updatedName;
      state.currentUser.name = updatedName;

      localStorage.setItem(
        'users',
        JSON.stringify(state.users)
      );

      localStorage.setItem(
        'currentUser',
        JSON.stringify(state.currentUser)
      );
    },

    logoutUser: (state) => {
      state.currentUser = null;
      state.isAuthenticated = false;

      localStorage.removeItem('currentUser');
    },

    clearAuthError: (state) => {
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  registerUser,
  loginUser,
  updateProfile,
  logoutUser,
  clearAuthError,
} = authSlice.actions;

export default authSlice.reducer;
