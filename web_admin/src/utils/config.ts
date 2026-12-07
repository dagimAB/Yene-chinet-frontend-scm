export const APP_CONFIG = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  WS_BASE_URL: import.meta.env.VITE_WS_BASE_URL || 'http://localhost:5000',
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  DEFAULT_PAGE_SIZE: 10,
  DEFAULT_PAGE: 1,
};

export const CONFIG = APP_CONFIG;
