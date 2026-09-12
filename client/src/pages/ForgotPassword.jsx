import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../services/authService";
import { validateEmail } from "../schemas/authSchema";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!validateEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await requestPasswordReset(email);
      setMessage(response.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-form forgot-password-page">
      <div className="auth-header">
        <span className="form-kicker">Account recovery</span>
        <h2>Forgot your password?</h2>
        <p>Enter your email and we&apos;ll send you a secure reset link.</p>
      </div>
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="forgot-email">Email</label>
          <input id="forgot-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        {error && <span className="form-error">{error}</span>}
        {message && <span className="form-success">{message}</span>}
        <button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? "Sending link..." : "Send reset link"}</button>
      </form>
      <p className="auth-footer"><Link to="/">Back to sign in</Link></p>
    </div>
  );
};

export default ForgotPassword;