import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { validateEmail } from "../../schemas/authSchema";
import { getGithubLoginUrl, loginUser, resendLoginOtp, verifyLoginOtp } from "../../services/authService";

const LoginForm = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [awaitingOtp, setAwaitingOtp] = useState(false);
  const [otp, setOtp] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    let isValid = true;

    // Email validation
    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address.");
      isValid = false;
    } else {
      setEmailError("");
    }

    // Password validation
    if (!password) {
      setPasswordError("Password is required.");
      isValid = false;
    } else {
      setPasswordError("");
    }

    if (!isValid) {
      return;
    }

    setIsSubmitting(true);
    setRequestError("");

    try {
      await loginUser({ email, password });
      setAwaitingOtp(true);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setRequestError("");

    try {
      await verifyLoginOtp({ email, otp });
      navigate("/home");
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setIsSubmitting(true);
    setRequestError("");

    try {
      await resendLoginOtp(email);
      setRequestError("A new code was sent to your email.");
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (awaitingOtp) {
    return (
      <div className="auth-form">
        <div className="auth-header">
          <span className="form-kicker">One more step</span>
          <h2>Check your email</h2>
          <p>Enter the six-digit code sent to {email}.</p>
        </div>

        <form className="form" onSubmit={handleOtpSubmit}>
          <div className="form-field">
            <label htmlFor="login-otp">Verification code</label>
            <input id="login-otp" name="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000" value={otp} onChange={(event) => { setOtp(event.target.value.replace(/\D/g, "")); setRequestError(""); }} />
          </div>
          {requestError && <span className="form-error">{requestError}</span>}
          <button type="submit" className="primary-button" disabled={isSubmitting || otp.length !== 6}>{isSubmitting ? "Verifying..." : "Verify and continue"}</button>
        </form>

        <button type="button" className="text-button otp-resend" onClick={handleResendOtp} disabled={isSubmitting}>Send a new code</button>
        <button type="button" className="text-button otp-back" onClick={() => { setAwaitingOtp(false); setOtp(""); setRequestError(""); }}>Use a different account</button>
      </div>
    );
  }

  return (
    <div className="auth-form">
      <div className="auth-header">
        <span className="form-kicker">Welcome back</span>

        <h2>Sign in to DevTrack</h2>

        <p>Enter your credentials to continue.</p>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        {/* Email */}
        <div className="form-field">
          <label htmlFor="login-email">Email</label>

          <input
            id="login-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setEmailError("");
            }}
          />

          {emailError && (
            <span className="form-error">
              {emailError}
            </span>
          )}
        </div>

        {/* Password */}
        <div className="form-field">
          <div className="field-label-row">
            <label htmlFor="login-password">
              Password
            </label>

            <button
              type="button"
              className="text-button"
              onClick={() => navigate("/forgot-password")}
            >
              Forgot password?
            </button>
          </div>

          <input
            id="login-password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setPasswordError("");
            }}
          />

          {passwordError && (
            <span className="form-error">
              {passwordError}
            </span>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="primary-button"
        >
          {isSubmitting ? "Signing in..." : "Sign in"} <span aria-hidden="true">&#8594;</span>
        </button>
      </form>

      {requestError && <span className="form-error">{requestError}</span>}

      {/* Separator */}
      <div
        className="separator"
        role="separator"
      >
        <span>or continue with</span>
      </div>

      {/* GitHub */}
      <button
        type="button"
        className="github-button"
        onClick={() => {
          window.location.assign(getGithubLoginUrl());
        }}
      >
        <svg
          className="github-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            fill="currentColor"
            d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.084-.729.084-.729 1.205.084 1.84 1.237 1.84 1.237 1.07 1.834 2.809 1.304 3.495.997.108-.776.417-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.931 0-1.31.469-2.381 1.236-3.221-.124-.303-.535-1.523.117-3.176 0 0 1.008-.322 3.301 1.23A11.5 11.5 0 0 1 12 6.844c1.02.005 2.045.138 3.003.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.873.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.61-2.806 5.628-5.475 5.922.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
          />
        </svg>

        Continue with GitHub
      </button>

      {/* Footer */}
      <p className="auth-footer">
        Don't have an account?

        <Link to="/signup">
          Create an account
        </Link>
      </p>
    </div>
  );
};

export default LoginForm;