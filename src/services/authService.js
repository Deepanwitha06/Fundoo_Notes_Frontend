import apiClient from '../utils/apiClient';
import { storeAuthToken, clearAuthSession, storeUserProfile } from '../utils/token';

/**
 * Authentication API service handling registration, login, and logout.
 *
 * @author Deepanwitha
 */

export const registerAccount = async (registrationPayload) => {
  const httpResponse = await apiClient.post('/api/users/register', registrationPayload);
  return httpResponse.data;
};

export const authenticateAccount = async (loginCredentials) => {
  const httpResponse = await apiClient.post('/api/users/login', loginCredentials);
  const authPayload = httpResponse.data;

  if (authPayload && authPayload.token) {
    storeAuthToken(authPayload.token);
    storeUserProfile({ email: loginCredentials.email });
  }

  return authPayload;
};

export const signOutAccount = () => {
  clearAuthSession();
};
