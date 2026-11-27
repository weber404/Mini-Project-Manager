import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { DashboardStats, DashboardActivityItem, ApiResponse } from "@/types";
import { RootState } from "../index";

interface DashboardState {
  stats: DashboardStats | null;
  activities: DashboardActivityItem[];
  statsLoading: boolean;
  activitiesLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

const initialState: DashboardState = {
  stats: null,
  activities: [],
  statsLoading: false,
  activitiesLoading: false,
  error: null,
  lastUpdated: null,
};

export const fetchDashboardStats = createAsyncThunk<
  DashboardStats,
  void,
  { rejectValue: string }
>("dashboard/fetchStats", async (_, { rejectWithValue }) => {
  try {
    const res = await fetch("/api/dashboard/stats", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    const data: ApiResponse<DashboardStats> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to fetch dashboard statistics");
    }

    return data.data;
  } catch {
    return rejectWithValue("Network error fetching dashboard statistics");
  }
});

export const fetchDashboardActivity = createAsyncThunk<
  DashboardActivityItem[],
  void,
  { rejectValue: string }
>("dashboard/fetchActivity", async (_, { rejectWithValue }) => {
  try {
    const res = await fetch("/api/dashboard/activity", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    const data: ApiResponse<DashboardActivityItem[]> = await res.json();

    if (!res.ok || !data.success || !data.data) {
      return rejectWithValue(data.error || "Failed to fetch dashboard activity");
    }

    return data.data;
  } catch {
    return rejectWithValue("Network error fetching dashboard activity");
  }
});

export const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    clearDashboardError: (state) => {
      state.error = null;
    },
    resetDashboardState: () => initialState,
  },
  extraReducers: (builder) => {
    // Stats
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.statsLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action: PayloadAction<DashboardStats>) => {
        state.statsLoading = false;
        state.stats = action.payload;
        state.lastUpdated = new Date().toISOString();
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.statsLoading = false;
        state.error = action.payload || "Failed to load dashboard statistics";
      });

    // Activities
    builder
      .addCase(fetchDashboardActivity.pending, (state) => {
        state.activitiesLoading = true;
      })
      .addCase(
        fetchDashboardActivity.fulfilled,
        (state, action: PayloadAction<DashboardActivityItem[]>) => {
          state.activitiesLoading = false;
          state.activities = action.payload;
        }
      )
      .addCase(fetchDashboardActivity.rejected, (state, action) => {
        state.activitiesLoading = false;
        // Don't override stats error if stats is fine
        if (!state.stats) {
          state.error = action.payload || "Failed to load dashboard activities";
        }
      });
  },
});

export const { clearDashboardError, resetDashboardState } = dashboardSlice.actions;

// Selectors
export const selectDashboardStats = (state: RootState) => state.dashboard.stats;
export const selectDashboardActivities = (state: RootState) => state.dashboard.activities;
export const selectDashboardStatsLoading = (state: RootState) => state.dashboard.statsLoading;
export const selectDashboardActivitiesLoading = (state: RootState) => state.dashboard.activitiesLoading;
export const selectDashboardLoading = (state: RootState) =>
  state.dashboard.statsLoading || state.dashboard.activitiesLoading;
export const selectDashboardError = (state: RootState) => state.dashboard.error;
export const selectDashboardLastUpdated = (state: RootState) => state.dashboard.lastUpdated;

export default dashboardSlice.reducer;
