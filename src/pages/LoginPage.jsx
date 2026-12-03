import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authenticateAccount } from '../services/authService';
import { extractApiErrorMessage } from '../utils/apiClient';
import { validateEmailAddress, validatePasswordStrength } from '../utils/validators';

/**
 * User sign-in page with client-side field validation and JWT session creation.
 *
 * @author Deepanwitha
 */
export const LoginPage = () => {
  const navigate = useNavigate();
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleFieldChange = (changeEvent) => {
    const { name, value } = changeEvent.target;
    setLoginForm((previousForm) => ({ ...previousForm, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((previousErrors) => ({ ...previousErrors, [name]: '' }));
    }
    setServerError('');
  };

  const handleLoginSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    const emailValidationError = validateEmailAddress(loginForm.email);
    const passwordValidationError = validatePasswordStrength(loginForm.password);

    if (emailValidationError || passwordValidationError) {
      setFieldErrors({
        email: emailValidationError,
        password: passwordValidationError,
      });
      return;
    }

    setIsSubmitting(true);
    setServerError('');

    try {
      await authenticateAccount({
        email: loginForm.email.trim(),
        password: loginForm.password,
      });
      navigate('/dashboard');
    } catch (loginError) {
      setServerError(
        extractApiErrorMessage(loginError, 'Failed to log in. Please check your credentials.')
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
          <h2>Sign in</h2>
          <p className="auth-subtext">to continue to Fundoo Notes</p>
        </div>

        {serverError && <div className="alert-banner alert-error">{serverError}</div>}

        <form onSubmit={handleLoginSubmit} className="auth-form" noValidate>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              name="email"
              value={loginForm.email}
              onChange={handleFieldChange}
              placeholder="Enter your email"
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
                value={loginForm.password}
                onChange={handleFieldChange}
                placeholder="Enter your password"
                className={fieldErrors.password ? 'input-error' : ''}
                autoComplete="current-password"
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

          <div className="auth-links-row">
            <Link to="/forgot-password" className="auth-link">
              Forgot password?
            </Link>
          </div>

          <div className="auth-actions">
            <Link to="/register" className="auth-link-secondary">
              Create account
            </Link>
            <button
              type="submit"
              className="btn btn-primary btn-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
