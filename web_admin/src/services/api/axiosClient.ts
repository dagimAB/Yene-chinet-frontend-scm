import axios from 'axios';
import { CONFIG } from '../../utils/config';

export const axiosClient = axios.create({
  baseURL: CONFIG.API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach Authorization header
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle responses and refresh tokens
axiosClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Avoid retry loop on login endpoint or if already retried
    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes('/auth/login')
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('admin_refresh_token');
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const { data } = await axios.post(`${CONFIG.API_BASE_URL}/auth/refresh-tokens`, {
          refreshToken,
        });

        const newAccessToken = data?.data?.tokens?.access?.token || data?.accessToken;
        const newRefreshToken = data?.data?.tokens?.refresh?.token;
        if (newAccessToken) {
          localStorage.setItem('admin_access_token', newAccessToken);
          if (newRefreshToken) {
            // The backend rotates the refresh token on every refresh — persist
            // the new one or the next 401 cycle will present a revoked token.
            localStorage.setItem('admin_refresh_token', newRefreshToken);
          }
          axiosClient.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
          return axiosClient(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('admin_access_token');
        localStorage.removeItem('admin_refresh_token');
        localStorage.removeItem('admin_user');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
