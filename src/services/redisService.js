import apiClient from '../utils/apiClient';

/**
 * Redis key-value and email OTP verification API service.
 *
 * @author Deepanwitha
 */

export const requestEmailOtp = async (recipientEmail) => {
  const httpResponse = await apiClient.post(
    `/api/redis/otp/generate?email=${encodeURIComponent(recipientEmail)}`
  );
  return httpResponse.data;
};

export const verifyEmailOtp = async (recipientEmail, submittedOtp) => {
  const httpResponse = await apiClient.post(
    `/api/redis/otp/verify?email=${encodeURIComponent(recipientEmail)}&otp=${encodeURIComponent(submittedOtp)}`
  );
  return httpResponse.data;
};

export const storeCacheValue = async (cacheKey, cacheValue) => {
  const httpResponse = await apiClient.post(
    `/api/redis/save?key=${encodeURIComponent(cacheKey)}&value=${encodeURIComponent(cacheValue)}`
  );
  return httpResponse.data;
};

export const fetchCacheValue = async (cacheKey) => {
  const httpResponse = await apiClient.get(`/api/redis/get/${encodeURIComponent(cacheKey)}`);
  return httpResponse.data;
};

export const removeCacheValue = async (cacheKey) => {
  const httpResponse = await apiClient.delete(`/api/redis/delete/${encodeURIComponent(cacheKey)}`);
  return httpResponse.data;
};
