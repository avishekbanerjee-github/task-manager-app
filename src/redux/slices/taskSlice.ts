import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  createTaskForUser,
  deleteTaskForUser,
  loadTasksForUser,
  syncAndFetchTasks,
  toggleTaskForUser,
  updateTaskForUser,
} from "../../services/taskService";
import { logoutCurrentUser } from "./authSlice";
import { Task, TaskFormValues } from "../../types/task";

type TaskState = {
  tasks: Task[];
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  lastSyncedAt: string | null;
};

const initialState: TaskState = {
  tasks: [],
  isLoading: false,
  isSyncing: false,
  error: null,
  lastSyncedAt: null,
};

export const loadTasks = createAsyncThunk(
  "tasks/loadTasks",
  async (userId: string, { rejectWithValue }) => {
    try {
      return await loadTasksForUser(userId);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Unable to load tasks."
      );
    }
  }
);

export const createTaskThunk = createAsyncThunk(
  "tasks/createTask",
  async (
    payload: { userId: string; values: TaskFormValues },
    { rejectWithValue }
  ) => {
    try {
      return await createTaskForUser(payload.userId, payload.values);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Unable to create task."
      );
    }
  }
);

export const updateTaskThunk = createAsyncThunk(
  "tasks/updateTask",
  async (
    payload: { userId: string; taskId: string; values: TaskFormValues },
    { rejectWithValue }
  ) => {
    try {
      return await updateTaskForUser(
        payload.userId,
        payload.taskId,
        payload.values
      );
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Unable to update task."
      );
    }
  }
);

export const toggleTaskThunk = createAsyncThunk(
  "tasks/toggleTask",
  async (
    payload: { userId: string; taskId: string; isCompleted: boolean },
    { rejectWithValue }
  ) => {
    try {
      return await toggleTaskForUser(
        payload.userId,
        payload.taskId,
        payload.isCompleted
      );
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Unable to update task."
      );
    }
  }
);

export const deleteTaskThunk = createAsyncThunk(
  "tasks/deleteTask",
  async (
    payload: { userId: string; taskId: string },
    { rejectWithValue }
  ) => {
    try {
      return await deleteTaskForUser(payload.userId, payload.taskId);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Unable to delete task."
      );
    }
  }
);

export const syncTasksThunk = createAsyncThunk(
  "tasks/syncTasks",
  async (userId: string, { rejectWithValue }) => {
    try {
      return await syncAndFetchTasks(userId);
    } catch (error) {
      return rejectWithValue(
        error instanceof Error ? error.message : "Unable to sync tasks."
      );
    }
  }
);

const setTasksState = (state: TaskState, tasks: Task[]) => {
  state.tasks = tasks;
  state.isLoading = false;
  state.error = null;
};

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTasks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadTasks.fulfilled, (state, action) => {
        setTasksState(state, action.payload);
      })
      .addCase(loadTasks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Unable to load tasks.";
      })
      .addCase(createTaskThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createTaskThunk.fulfilled, (state, action) => {
        setTasksState(state, action.payload);
      })
      .addCase(createTaskThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Unable to create task.";
      })
      .addCase(updateTaskThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateTaskThunk.fulfilled, (state, action) => {
        setTasksState(state, action.payload);
      })
      .addCase(updateTaskThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = (action.payload as string) ?? "Unable to update task.";
      })
      .addCase(toggleTaskThunk.fulfilled, (state, action) => {
        setTasksState(state, action.payload);
      })
      .addCase(toggleTaskThunk.rejected, (state, action) => {
        state.error = (action.payload as string) ?? "Unable to update task.";
      })
      .addCase(deleteTaskThunk.fulfilled, (state, action) => {
        setTasksState(state, action.payload);
      })
      .addCase(deleteTaskThunk.rejected, (state, action) => {
        state.error = (action.payload as string) ?? "Unable to delete task.";
      })
      .addCase(syncTasksThunk.pending, (state) => {
        state.isSyncing = true;
        state.error = null;
      })
      .addCase(syncTasksThunk.fulfilled, (state, action) => {
        state.tasks = action.payload;
        state.isSyncing = false;
        state.lastSyncedAt = new Date().toISOString();
      })
      .addCase(syncTasksThunk.rejected, (state, action) => {
        state.isSyncing = false;
        state.error = (action.payload as string) ?? "Unable to sync tasks.";
      })
      .addCase(logoutCurrentUser.fulfilled, () => initialState);
  },
});

export default taskSlice.reducer;
