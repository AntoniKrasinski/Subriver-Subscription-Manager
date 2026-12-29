import axios from "axios";
export const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND,
  withCredentials: true,
});

// Shared by every request that fails with 401 at the same time, so the
// refresh token is rotated only once instead of once per request.
let refreshPromise: Promise<void> | null = null;

// A 401 from these means wrong credentials or no session, not an expired jwt.
const noRefreshURLs = ["auth/login", "auth/register", "auth/refresh"];

// RefreshToken creates new jwt when req fails
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const status = error.response?.status;
    const skipRefresh = noRefreshURLs.some((url) =>
      error.config?.url?.includes(url),
    );

    if (status !== 401 || error.config._retry || skipRefresh) {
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
    return api.request(error.config);
  },
);
