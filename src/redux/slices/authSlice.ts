import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

import { login, logout, signUp } from "../../services/authService";

import { AuthState, AuthUser } from "../../types/auth";

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  isLoading: false,
  error: null,
};

const setPendingState = (state: AuthState) => {
  state.isLoading = true;
  state.error = null;
};

const setRejectedState = (
  state: AuthState,
  action: PayloadAction<string | undefined>,
) => {
  state.isLoading = false;
  state.error = action.payload ?? "Something went wrong.";
};

export const signUpUser = createAsyncThunk<
  AuthUser,
  {
    fullName: string;
    email: string;
    password: string;
  },
  {
    rejectValue: string;
  }
>("auth/signUpUser", async (payload, { rejectWithValue }) => {
  try {
    const userCredential = await signUp(payload.email, payload.password);

    return {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: payload.fullName,
    };
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Unable to sign up.",
    );
  }
});

export const loginUser = createAsyncThunk<
  AuthUser,
  {
    email: string;
    password: string;
  },
  {
    rejectValue: string;
  }
>("auth/loginUser", async (payload, { rejectWithValue }) => {
  try {
    const userCredential = await login(payload.email, payload.password);

    return {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: userCredential.user.displayName,
    };
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Unable to log in.",
    );
  }
});

// --------------------
// Logout
// --------------------

export const logoutCurrentUser = createAsyncThunk<
  void,
  void,
  {
    rejectValue: string;
  }
>("auth/logoutCurrentUser", async (_, { rejectWithValue }) => {
  try {
    await logout();
  } catch (error) {
    return rejectWithValue(
      error instanceof Error ? error.message : "Unable to log out.",
    );
  }
});

// --------------------
// Slice
// --------------------

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    setUser: (state, action: PayloadAction<AuthUser | null>) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      state.isInitializing = false;
      state.error = null;
    },

    clearAuthError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Sign Up
      .addCase(signUpUser.pending, setPendingState)

      .addCase(signUpUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.error = null;
      })

      .addCase(signUpUser.rejected, setRejectedState)

      // Login
      .addCase(loginUser.pending, setPendingState)

      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
        state.error = null;
      })

      .addCase(loginUser.rejected, setRejectedState)

      // Logout
      .addCase(logoutCurrentUser.pending, setPendingState)

      .addCase(logoutCurrentUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        state.error = null;
      })

      .addCase(logoutCurrentUser.rejected, setRejectedState);
  },
});

export const { setUser, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
