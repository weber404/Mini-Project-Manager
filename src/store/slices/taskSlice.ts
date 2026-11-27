import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { ITask, TaskStatus, ApiResponse } from "@/types";
import { CreateTaskInput, UpdateTaskInput } from "@/schemas/task";

export interface TaskState {
  tasks: ITask[];
  currentTask: ITask | null;
  loading: boolean;
  actionLoading: boolean;
  error: string | null;
  filterStatus: TaskStatus | "all";
  filterProjectId: string | "all";
  sortBy: "dueDate-asc" | "dueDate-desc" | "created-desc";
}

const initialState: TaskState = {
  tasks: [],
  currentTask: null,
  loading: false,
  actionLoading: false,
  error: null,
  filterStatus: "all",
  filterProjectId: "all",
  sortBy: "dueDate-asc",
};

// Async Thunks
export const fetchTasks = createAsyncThunk<
  ITask[],
  { status?: string; projectId?: string; sortBy?: string } | void,
  { rejectValue: string }
>("tasks/fetchTasks", async (filterParams, { rejectWithValue }) => {
  try {
    const params = new URLSearchParams();
    if (filterParams) {
      if (filterParams.status && filterParams.status !== "all") {
        params.set("status", filterParams.status);
      }
      if (filterParams.projectId && filterParams.projectId !== "all") {
        params.set("projectId", filterParams.projectId);
      }
      if (filterParams.sortBy) {
        params.set("sortBy", filterParams.sortBy);
      }
    }

    const queryString = params.toString() ? `?${params.toString()}` : "";
    const res = await fetch(`/api/tasks${queryString}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const data: ApiResponse<ITask[]> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to fetch tasks");
    }

    return data.data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error fetching tasks");
  }
});

export const fetchTaskById = createAsyncThunk<
  ITask,
  string,
  { rejectValue: string }
>("tasks/fetchTaskById", async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const data: ApiResponse<ITask> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to fetch task");
    }

    return data.data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error fetching task");
  }
});

export const createTask = createAsyncThunk<
  ITask,
  CreateTaskInput,
  { rejectValue: string }
>("tasks/createTask", async (input, { rejectWithValue }) => {
  try {
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data: ApiResponse<ITask> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to create task");
    }

    return data.data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error creating task");
  }
});

export const updateTask = createAsyncThunk<
  ITask,
  { id: string; data: UpdateTaskInput },
  { rejectValue: string }
>("tasks/updateTask", async ({ id, data: updateData }, { rejectWithValue }) => {
  try {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updateData),
    });
    const data: ApiResponse<ITask> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to update task");
    }

    return data.data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error updating task");
  }
});

export const deleteTask = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("tasks/deleteTask", async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`/api/tasks/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    const data: ApiResponse = await res.json();

    if (!res.ok || !data.success) {
      return rejectWithValue(data.error || "Failed to delete task");
    }

    return id;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error deleting task");
  }
});

export const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setFilterStatus: (state, action: PayloadAction<TaskStatus | "all">) => {
      state.filterStatus = action.payload;
    },
    setFilterProjectId: (state, action: PayloadAction<string | "all">) => {
      state.filterProjectId = action.payload;
    },
    setSortBy: (
      state,
      action: PayloadAction<"dueDate-asc" | "dueDate-desc" | "created-desc">
    ) => {
      state.sortBy = action.payload;
    },
    setCurrentTask: (state, action: PayloadAction<ITask | null>) => {
      state.currentTask = action.payload;
    },
    clearTaskError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchTasks
    builder
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.tasks = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load tasks";
      });

    // fetchTaskById
    builder
      .addCase(fetchTaskById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        state.currentTask = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchTaskById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load task details";
      });

    // createTask
    builder
      .addCase(createTask.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createTask.fulfilled, (state, action) => {
        state.tasks.unshift(action.payload);
        state.actionLoading = false;
        state.error = null;
      })
      .addCase(createTask.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to create task";
      });

    // updateTask
    builder
      .addCase(updateTask.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.tasks.findIndex((t) => t._id === action.payload._id);
        if (index !== -1) {
          state.tasks[index] = action.payload;
        }
        if (state.currentTask && state.currentTask._id === action.payload._id) {
          state.currentTask = action.payload;
        }
        state.actionLoading = false;
        state.error = null;
      })
      .addCase(updateTask.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to update task";
      });

    // deleteTask
    builder
      .addCase(deleteTask.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.tasks = state.tasks.filter((t) => t._id !== action.payload);
        if (state.currentTask && state.currentTask._id === action.payload) {
          state.currentTask = null;
        }
        state.actionLoading = false;
        state.error = null;
      })
      .addCase(deleteTask.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to delete task";
      });
  },
});

export const {
  setFilterStatus,
  setFilterProjectId,
  setSortBy,
  setCurrentTask,
  clearTaskError,
} = taskSlice.actions;

export default taskSlice.reducer;
