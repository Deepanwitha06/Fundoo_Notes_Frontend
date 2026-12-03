import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerAccount } from '../services/authService';
import { extractApiErrorMessage } from '../utils/apiClient';
import {
  validateDisplayName,
  validateEmailAddress,
  validatePasswordStrength,
} from '../utils/validators';

/**
 * User account registration page with validation and password confirmation.
 *
 * @author Deepanwitha
 */
export const RegisterPage = () => {
  const navigate = useNavigate();
  const [registrationForm, setRegistrationForm] = useState({
    firstName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [registrationNotice, setRegistrationNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleFieldChange = (changeEvent) => {
    const { name, value } = changeEvent.target;
    setRegistrationForm((previousForm) => ({ ...previousForm, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((previousErrors) => ({ ...previousErrors, [name]: '' }));
    }
    setServerError('');
  };

  const handleRegistrationSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    const firstNameError = validateDisplayName(registrationForm.firstName, 'First Name');
    const emailError = validateEmailAddress(registrationForm.email);
    const passwordError = validatePasswordStrength(registrationForm.password);
    const confirmPasswordError =
      registrationForm.password !== registrationForm.confirmPassword
        ? 'Passwords do not match'
        : '';

    if (firstNameError || emailError || passwordError || confirmPasswordError) {
      setFieldErrors({
        firstName: firstNameError,
        email: emailError,
        password: passwordError,
        confirmPassword: confirmPasswordError,
      });
      return;
    }

    setIsSubmitting(true);
    setServerError('');

    try {
      await registerAccount({
        firstName: registrationForm.firstName.trim(),
        email: registrationForm.email.trim(),
        password: registrationForm.password,
      });
      setRegistrationNotice('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (registrationError) {
      setServerError(
        extractApiErrorMessage(registrationError, 'Registration failed. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="brand-title">
            <span className="brand-f">F</span>
            <span className="brand-u">u</span>
            <span className="brand-n">n</span>
            <span className="brand-d">d</span>
            <span className="brand-o">o</span>
            <span className="brand-o2">o</span>
            <span className="brand-sub"> Notes</span>
          </h1>
          <h2>Create your Account</h2>
          <p className="auth-subtext">to manage your personal Fundoo Notes</p>
        </div>

        {serverError && <div className="alert-banner alert-error">{serverError}</div>}
        {registrationNotice && (
          <div className="alert-banner alert-success">{registrationNotice}</div>
        )}

        <form onSubmit={handleRegistrationSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="firstName">First Name</label>
            <input
              id="firstName"
              type="text"
              name="firstName"
              value={registrationForm.firstName}
              onChange={handleFieldChange}
              placeholder="e.g. Deepanwitha"
              className={fieldErrors.firstName ? 'input-error' : ''}
              disabled={isSubmitting}
            />
            {fieldErrors.firstName && (
              <span className="field-error">{fieldErrors.firstName}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              value={registrationForm.email}
              onChange={handleFieldChange}
              placeholder="user@example.com"
              className={fieldErrors.email ? 'input-error' : ''}
              autoComplete="email"
              disabled={isSubmitting}
            />
            {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                id="password"
                type={isPasswordVisible ? 'text' : 'password'}
                name="password"
                value={registrationForm.password}
                onChange={handleFieldChange}
                placeholder="At least 6 characters"
                className={fieldErrors.password ? 'input-error' : ''}
                disabled={isSubmitting}
              />
              <button
                type="button"
                className="btn-toggle-password"
                onClick={() => setIsPasswordVisible((previous) => !previous)}
                tabIndex={-1}
              >
                {isPasswordVisible ? 'Hide' : 'Show'}
              </button>
            </div>
            {fieldErrors.password && (
              <span className="field-error">{fieldErrors.password}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type={isPasswordVisible ? 'text' : 'password'}
              name="confirmPassword"
              value={registrationForm.confirmPassword}
              onChange={handleFieldChange}
              placeholder="Confirm your password"
              className={fieldErrors.confirmPassword ? 'input-error' : ''}
              disabled={isSubmitting}
            />
            {fieldErrors.confirmPassword && (
              <span className="field-error">{fieldErrors.confirmPassword}</span>
            )}
          </div>

          <div className="auth-actions">
            <Link to="/login" className="auth-link-secondary">
              Sign in instead
            </Link>
            <button
              type="submit"
              className="btn btn-primary btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Creating...' : 'Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
