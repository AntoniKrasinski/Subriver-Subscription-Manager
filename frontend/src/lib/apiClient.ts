import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND,
  withCredentials: true,
});

// Shared by every request that fails with 401 at the same time, so the
// refresh token is rotated only once instead of once per request.
let refreshPromise: Promise<void> | null = null;

// RefreshToken creates new jwt when req fails
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const status = error.response?.status;
    const isRefreshCall = error.config?.url?.includes("auth/refresh");

    if (status !== 401 || error.config._retry || isRefreshCall) {
      return Promise.reject(error);
    }
    try {
      error.config._retry = true;
      refreshPromise ??= api
        .post("/auth/refresh")
        .then(() => undefined)
        .finally(() => {
          refreshPromise = null;
        });
      await refreshPromise;
    } catch (error) {
      return Promise.reject(error);
    }
    console.log("jwt refreshed!!!!");
    return api.request(error.config);
  },
);
