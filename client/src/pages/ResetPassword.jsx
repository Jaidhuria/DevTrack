import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/authService";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const token = searchParams.get("token");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!token) return setError("This reset link is invalid or has expired.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");

    setIsSubmitting(true);
    try {
      await resetPassword(token, password);
      navigate("/");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-form">
      <div className="auth-header">
        <span className="form-kicker">New password</span>
        <h2>Set a new password</h2>
        <p>Choose a strong password for your DevTrack account.</p>
      </div>
      <form className="form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="reset-password">New password</label>
          <input id="reset-password" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="reset-confirm-password">Confirm password</label>
          <input id="reset-confirm-password" type="password" autoComplete="new-password" placeholder="Repeat your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
        </div>
        {error && <span className="form-error">{error}</span>}
        <button type="submit" className="primary-button" disabled={isSubmitting}>{isSubmitting ? "Updating password..." : "Update password"}</button>
      </form>
      <p className="auth-footer"><Link to="/">Back to sign in</Link></p>
    </div>
  );
};

export default ResetPassword;