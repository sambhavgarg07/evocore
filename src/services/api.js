/**
 * EVOCORE API client. Every XP, level, reward and leaderboard value in the UI comes from here.
 * The session token is kept in memory only, matching the app's existing in-memory sign-in.
 */
let token = null;

export const setAuthToken = (value) => { token = value; };

export class ApiError extends Error {
  constructor(message, { status = 0, code = "NETWORK" } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

async function request(path, { method = "GET", body, signal } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("Can't reach the EVOCORE server. Make sure it's running and try again.");
  }

  let data = null;
  try { data = await response.json(); } catch { /* empty or non-JSON body */ }
  if (!response.ok) {
    throw new ApiError(data?.error?.message || "The server couldn't complete that request.", { status: response.status, code: data?.error?.code || "SERVER_ERROR" });
  }
  return data;
}

/** Minutes east of UTC, so the server can bucket "this week" and streaks by the student's own days. */
const tzOffset = () => -new Date().getTimezoneOffset();

export const startSession = (profile) => request("/session", { method: "POST", body: profile });
export const saveProfile = (profile) => request("/me/profile", { method: "PUT", body: profile });
export const getProgress = () => request(`/xp/me?tzOffset=${tzOffset()}`);
export const getHistory = (limit = 25) => request(`/xp/history?limit=${limit}`);
export const getActivities = () => request("/activities");
export const awardActivity = ({ activityId, answers, code }) => request(`/xp/award?tzOffset=${tzOffset()}`, { method: "POST", body: { activityId, answers, code } });
export const getRewards = () => request("/rewards");
export const redeemReward = (rewardId, requestId) => request(`/rewards/${encodeURIComponent(rewardId)}/redeem`, { method: "POST", body: { requestId } });
export const getLeaderboard = (scope, limit, signal) => request(`/leaderboard?scope=${scope}&limit=${limit}`, { signal });
