import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { requestEmailOtp, verifyEmailOtp } from '../services/redisService';
import { extractApiErrorMessage } from '../utils/apiClient';
import { validateEmailAddress } from '../utils/validators';

/**
 * Two-step OTP request and verification page backed by Redis TTL storage.
 *
 * @author Deepanwitha
 */
export const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [recipientEmail, setRecipientEmail] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [formError, setFormError] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestOtp = async (submitEvent) => {
    submitEvent.preventDefault();
    const emailValidationError = validateEmailAddress(recipientEmail);
    if (emailValidationError) {
      setFormError(emailValidationError);
      return;
    }

    setIsSubmitting(true);
    setFormError('');
    setStatusNotice('');

    try {
      const otpResponse = await requestEmailOtp(recipientEmail.trim());
      if (otpResponse?.otp) {
        setDemoOtp(otpResponse.otp);
      }
      setStatusNotice(`An OTP has been generated for ${recipientEmail.trim()}.`);
      setCurrentStep(2);
    } catch (otpError) {
      setFormError(extractApiErrorMessage(otpError, 'Failed to generate OTP'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (submitEvent) => {
    submitEvent.preventDefault();
    if (!otpInput.trim()) {
      setFormError('Please enter the OTP code');
      return;
    }

    setIsSubmitting(true);
    setFormError('');
    setStatusNotice('');

    try {
      await verifyEmailOtp(recipientEmail.trim(), otpInput.trim());
      setStatusNotice('OTP verified successfully! You can now sign in.');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (verifyError) {
      setFormError(extractApiErrorMessage(verifyError, 'Invalid or expired OTP'));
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
          <h2>{currentStep === 1 ? 'Find your email' : 'Verify OTP'}</h2>
          <p className="auth-subtext">
            {currentStep === 1
              ? 'Enter your registered email to receive an OTP'
              : `Enter the 6-digit code sent to ${recipientEmail}`}
          </p>
        </div>

        {formError && <div className="alert-banner alert-error">{formError}</div>}
        {statusNotice && <div className="alert-banner alert-success">{statusNotice}</div>}

        {currentStep === 1 ? (
          <form onSubmit={handleRequestOtp} className="auth-form" noValidate>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                value={recipientEmail}
                onChange={(changeEvent) => {
                  setRecipientEmail(changeEvent.target.value);
                  setFormError('');
                }}
                placeholder="user@example.com"
                disabled={isSubmitting}
                autoFocus
              />
            </div>

            <div className="auth-actions">
              <Link to="/login" className="auth-link-secondary">
                Back to Sign in
              </Link>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send OTP'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="auth-form" noValidate>
            {demoOtp && (
              <div className="otp-demo-badge">
                <span className="otp-label">Development OTP:</span>
                <span className="otp-code">{demoOtp}</span>
              </div>
            )}

            <div className="form-group">
              <label htmlFor="otp">Enter 6-digit OTP</label>
              <input
                id="otp"
                type="text"
                value={otpInput}
                onChange={(changeEvent) => {
                  setOtpInput(changeEvent.target.value);
                  setFormError('');
                }}
                placeholder="e.g. 123456"
                maxLength={6}
                disabled={isSubmitting}
                autoFocus
              />
            </div>

            <div className="auth-actions">
              <button
                type="button"
                className="auth-link-secondary btn-link"
                onClick={() => {
                  setCurrentStep(1);
                  setFormError('');
                  setStatusNotice('');
                  setDemoOtp('');
                }}
                disabled={isSubmitting}
              >
                Resend OTP
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Verifying...' : 'Verify OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
