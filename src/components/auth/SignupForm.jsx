import { Link } from "react-router-dom";

const SignupForm = () => {
  return (
    <div className="auth-form">
      <div className="auth-header">
        <span className="form-kicker">Get started</span>
        <h2>Create your account</h2>

        <p>
          Start building your developer career.
        </p>
      </div>

      <form className="form">
        <div className="form-field">
          <label htmlFor="name">Name</label>

          <input
            id="name"
            name="name"
            type="text"
            placeholder="Your name"
            autoComplete="name"
          />
        </div>

        <div className="form-field">
          <label htmlFor="email">Email</label>

          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">Password</label>

          <input
            id="password"
            name="password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
          />
        </div>

        <div className="form-field">
          <label htmlFor="confirmPassword">
            Confirm password
          </label>

          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Repeat your password"
            autoComplete="new-password"
          />
        </div>

        <button
          type="submit"
          className="primary-button"
        >
          Create account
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