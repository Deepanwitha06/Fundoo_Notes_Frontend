/**
 * Client-side form field validation utilities for authentication workflows.
 *
 * @author Deepanwitha
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;
const MIN_NAME_LENGTH = 2;

export const validateEmailAddress = (emailInput) => {
  if (!emailInput || !emailInput.trim()) {
    return 'Email is required';
  }
  if (!EMAIL_PATTERN.test(emailInput.trim())) {
    return 'Please enter a valid email address';
  }
  return '';
};

export const validatePasswordStrength = (passwordInput) => {
  if (!passwordInput) {
    return 'Password is required';
  }
  if (passwordInput.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`;
  }
  return '';
};

export const validateDisplayName = (nameInput, fieldLabel = 'Name') => {
  if (!nameInput || !nameInput.trim()) {
    return `${fieldLabel} is required`;
  }
  if (nameInput.trim().length < MIN_NAME_LENGTH) {
    return `${fieldLabel} must be at least ${MIN_NAME_LENGTH} characters long`;
  }
  return '';
};
