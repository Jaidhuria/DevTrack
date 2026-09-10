import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../../services/authService";
import { validateEmail } from "../../schemas/authSchema";

const SignupForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name || !validateEmail(form.email) || !form.password) {
      setError("Enter your name, a valid email, and a password.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      await signupUser({ name: form.name, email: form.email, password: form.password });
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
        <span className="form-kicker">Get started</span>
        <h2>Create your account</h2>
        <p>Start building your developer career.</p>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" placeholder="Your name" autoComplete="name" value={form.name} onChange={handleChange} />
        </div>

        <div className="form-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" value={form.email} onChange={handleChange} />
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" placeholder="Create a password" autoComplete="new-password" value={form.password} onChange={handleChange} />
        </div>

        <div className="form-field">
          <label htmlFor="confirmPassword">Confirm password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" placeholder="Repeat your password" autoComplete="new-password" value={form.confirmPassword} onChange={handleChange} />
        </div>

        {error && <span className="form-error">{error}</span>}

        <button type="submit" className="primary-button" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="auth-footer">
        Already have an account?
        <Link to="/">Sign in</Link>
      </div>
    </div>
  );
};

export default SignupForm;
