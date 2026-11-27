import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { IProject, ApiResponse } from "@/types";
import { CreateProjectInput, UpdateProjectInput } from "@/schemas/project";

export interface ProjectState {
  projects: IProject[];
  currentProject: IProject | null;
  loading: boolean;
  actionLoading: boolean; // For modal / button spinner during create, update, delete
  error: string | null;
}

const initialState: ProjectState = {
  projects: [],
  currentProject: null,
  loading: false,
  actionLoading: false,
  error: null,
};

// Async Thunks
export const fetchProjects = createAsyncThunk<
  IProject[],
  void,
  { rejectValue: string }
>("projects/fetchProjects", async (_, { rejectWithValue }) => {
  try {
    const res = await fetch("/api/projects", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const data: ApiResponse<IProject[]> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to fetch projects");
    }

    return data.data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error fetching projects");
  }
});

export const fetchProjectById = createAsyncThunk<
  IProject,
  string,
  { rejectValue: string }
>("projects/fetchProjectById", async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`/api/projects/${id}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const data: ApiResponse<IProject> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to fetch project");
    }

    return data.data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error fetching project");
  }
});

export const createProject = createAsyncThunk<
  IProject,
  CreateProjectInput,
  { rejectValue: string }
>("projects/createProject", async (input, { rejectWithValue }) => {
  try {
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data: ApiResponse<IProject> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to create project");
    }

    return data.data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error creating project");
  }
});

export const updateProject = createAsyncThunk<
  IProject,
  { id: string; data: UpdateProjectInput },
  { rejectValue: string }
>("projects/updateProject", async ({ id, data: updateData }, { rejectWithValue }) => {
  try {
    const res = await fetch(`/api/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updateData),
    });
    const data: ApiResponse<IProject> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to update project");
    }

    return data.data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error updating project");
  }
});

export const deleteProject = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("projects/deleteProject", async (id, { rejectWithValue }) => {
  try {
    const res = await fetch(`/api/projects/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
    });
    const data: ApiResponse = await res.json();

    if (!res.ok || !data.success) {
      return rejectWithValue(data.error || "Failed to delete project");
    }

    return id;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : "Network error deleting project");
  }
});

export const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    setProjects: (state, action: PayloadAction<IProject[]>) => {
      state.projects = action.payload;
      state.loading = false;
      state.error = null;
    },
    setCurrentProject: (state, action: PayloadAction<IProject | null>) => {
      state.currentProject = action.payload;
    },
    clearProjectError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchProjects
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.projects = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load projects";
      });

    // fetchProjectById
    builder
      .addCase(fetchProjectById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.currentProject = action.payload;
        state.loading = false;
        state.error = null;
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load project details";
      });

    // createProject
    builder
      .addCase(createProject.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.projects.unshift(action.payload);
        state.actionLoading = false;
        state.error = null;
      })
      .addCase(createProject.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to create project";
      });

    // updateProject
    builder
      .addCase(updateProject.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateProject.fulfilled, (state, action) => {
        const index = state.projects.findIndex((p) => p._id === action.payload._id);
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
        if (state.currentProject && state.currentProject._id === action.payload._id) {
          state.currentProject = action.payload;
        }
        state.actionLoading = false;
        state.error = null;
      })
      .addCase(updateProject.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to update project";
      });

    // deleteProject
    builder
      .addCase(deleteProject.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.projects = state.projects.filter((p) => p._id !== action.payload);
        if (state.currentProject && state.currentProject._id === action.payload) {
          state.currentProject = null;
        }
        state.actionLoading = false;
        state.error = null;
      })
      .addCase(deleteProject.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Failed to delete project";
      });
  },
});

export const { setProjects, setCurrentProject, clearProjectError } = projectSlice.actions;

export const selectAllProjects = (state: { projects: ProjectState }) => state.projects.projects;
export const selectCurrentProject = (state: { projects: ProjectState }) => state.projects.currentProject;
export const selectProjectsLoading = (state: { projects: ProjectState }) => state.projects.loading;
export const selectProjectsActionLoading = (state: { projects: ProjectState }) => state.projects.actionLoading;
export const selectProjectsError = (state: { projects: ProjectState }) => state.projects.error;

export default projectSlice.reducer;
