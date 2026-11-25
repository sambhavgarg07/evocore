import { configureStore, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../services/api";

/** Turns an ApiError into a plain, serialisable payload for rejected thunks. */
const failure = (error, { rejectWithValue }) => rejectWithValue({ message: error.message, code: error.code, status: error.status });

export const startSession = createAsyncThunk("progress/startSession", async (profile, thunk) => {
  try {
    const { token, user } = await api.startSession(profile);
    api.setAuthToken(token);
    return user;
  } catch (error) { return failure(error, thunk); }
});
export const saveProfile = createAsyncThunk("progress/saveProfile", async (profile, thunk) => {
  try { return await api.saveProfile(profile); } catch (error) { return failure(error, thunk); }
});
export const fetchProgress = createAsyncThunk("progress/fetchProgress", async (_arg, thunk) => {
  try { return await api.getProgress(); } catch (error) { return failure(error, thunk); }
});
export const fetchActivities = createAsyncThunk("progress/fetchActivities", async (_arg, thunk) => {
  try { return (await api.getActivities()).items; } catch (error) { return failure(error, thunk); }
});
/** The server grades the attempt, decides the reward and refuses repeats; the UI only reports what it returns. */
export const submitActivity = createAsyncThunk("progress/submitActivity", async (attempt, thunk) => {
  try { return await api.awardActivity(attempt); } catch (error) { return failure(error, thunk); }
});
export const fetchRewards = createAsyncThunk("progress/fetchRewards", async (_arg, thunk) => {
  try { return await api.getRewards(); } catch (error) { return failure(error, thunk); }
});
export const redeemReward = createAsyncThunk("progress/redeemReward", async ({ rewardId, requestId }, thunk) => {
  try { return await api.redeemReward(rewardId, requestId); } catch (error) { return failure(error, thunk); }
});

const initialProgress = {
  data: null, status: "idle", error: null,               // GET /api/xp/me
  activities: [], activitiesStatus: "idle", activitiesError: null, // GET /api/activities
  rewards: { items: [], status: "idle", error: null },    // GET /api/rewards
};

const errorOf = (action) => action.payload || { message: action.error?.message || "Something went wrong.", code: "UNKNOWN" };

const progressSlice = createSlice({
  name: "progress",
  initialState: initialProgress,
  reducers: {
    /** Clears everything tied to the signed-in student (used on log out). */
    resetProgress: () => initialProgress,
  },
  extraReducers: (builder) => {
    builder
      .addCase(startSession.fulfilled, () => initialProgress) // a new sign-in never inherits the previous student's data
      .addCase(fetchProgress.pending, (state) => { state.status = "loading"; state.error = null; })
      .addCase(fetchProgress.fulfilled, (state, action) => { state.status = "succeeded"; state.data = action.payload; })
      .addCase(fetchProgress.rejected, (state, action) => { state.status = "failed"; state.error = errorOf(action); })
      .addCase(fetchActivities.pending, (state) => { state.activitiesStatus = "loading"; state.activitiesError = null; })
      .addCase(fetchActivities.fulfilled, (state, action) => { state.activitiesStatus = "succeeded"; state.activities = action.payload; })
      .addCase(fetchActivities.rejected, (state, action) => { state.activitiesStatus = "failed"; state.activitiesError = errorOf(action); })
      .addCase(submitActivity.fulfilled, (state, action) => {
        state.data = action.payload.progress;
        if (action.payload.awarded) {
          const activity = state.activities.find((item) => item.id === action.meta.arg.activityId);
          if (activity) activity.completed = true;
        }
      })
      .addCase(fetchRewards.pending, (state) => { state.rewards.status = "loading"; state.rewards.error = null; })
      .addCase(fetchRewards.fulfilled, (state, action) => { state.rewards.status = "succeeded"; state.rewards.items = action.payload.items; if (state.data) state.data.coins = action.payload.coins; })
      .addCase(fetchRewards.rejected, (state, action) => { state.rewards.status = "failed"; state.rewards.error = errorOf(action); })
      .addCase(redeemReward.fulfilled, (state, action) => { state.rewards.items = action.payload.items; if (state.data) state.data.coins = action.payload.coins; });
  },
});

function loadNotes() {
  try {
    const savedNotes = localStorage.getItem("evocore-notes");
    return savedNotes ? JSON.parse(savedNotes) : [];
  } catch {
    return [];
  }
}

const notesSlice = createSlice({
  name: "notes",
  initialState: loadNotes(),
  reducers: {
    noteAdded: {
      reducer(state, action) { state.unshift(action.payload); },
      prepare({ title = "Untitled note", body = "" }) {
        return { payload: { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, body, updatedAt: Date.now() } };
      },
    },
    noteUpdated(state, action) {
      const note = state.find((item) => item.id === action.payload.id);
      if (note) Object.assign(note, action.payload, { updatedAt: Date.now() });
    },
    noteDeleted(state, action) {
      return state.filter((note) => note.id !== action.payload);
    },
  },
});

export const { resetProgress } = progressSlice.actions;
export const { noteAdded, noteUpdated, noteDeleted } = notesSlice.actions;

export const store = configureStore({
  reducer: {
    progress: progressSlice.reducer,
    notes: notesSlice.reducer,
  },
});
