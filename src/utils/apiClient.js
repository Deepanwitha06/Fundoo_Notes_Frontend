import axios from 'axios';
import { readAuthToken, clearAuthSession } from './token';

/**
 * Shared Axios HTTP client configured with Bearer token injection
 * and automatic session cleanup on 401 Unauthorized responses.
 *
 * @author Deepanwitha
 */
const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8082';

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (requestConfig) => {
    const jwtToken = readAuthToken();
    if (jwtToken) {
      requestConfig.headers.Authorization = `Bearer ${jwtToken}`;
    }
    return requestConfig;
  },
  (requestError) => Promise.reject(requestError)
);

apiClient.interceptors.response.use(
  (httpResponse) => httpResponse,
  (httpError) => {
    if (httpError.response && httpError.response.status === 401) {
      clearAuthSession();
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(httpError);
  }
);

/**
 * Extracts a human-readable error message from an Axios error payload.
 *
 * @param {unknown} apiError       caught Axios or runtime error
 * @param {string} fallbackMessage message returned if payload lacks text
 * @returns {string} normalized error message
 */
export const extractApiErrorMessage = (apiError, fallbackMessage) => {
  const payloadMessage =
    apiError?.response?.data?.message || apiError?.response?.data;
  return typeof payloadMessage === 'string' && payloadMessage.trim()
    ? payloadMessage
    : fallbackMessage;
};

export default apiClient;
