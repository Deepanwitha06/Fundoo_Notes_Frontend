/**
 * Client-side authentication token and user profile persistence helpers.
 *
 * @author Deepanwitha
 */

const AUTH_TOKEN_STORAGE_KEY = 'fundoo_token';
const USER_PROFILE_STORAGE_KEY = 'fundoo_user';

export const readAuthToken = () => {
  return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || '';
};

export const storeAuthToken = (jwtToken) => {
  if (jwtToken) {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, jwtToken);
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_PROFILE_STORAGE_KEY);
};

export const hasActiveSession = () => {
  const jwtToken = readAuthToken();
  return Boolean(jwtToken && jwtToken.trim().length > 0);
};

export const readStoredUser = () => {
  try {
    const serializedUser = localStorage.getItem(USER_PROFILE_STORAGE_KEY);
    return serializedUser ? JSON.parse(serializedUser) : null;
  } catch (parseError) {
    console.error('Failed to parse user profile from localStorage', parseError);
    return null;
  }
};

export const storeUserProfile = (userProfile) => {
  if (userProfile) {
    localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(userProfile));
  }
};
