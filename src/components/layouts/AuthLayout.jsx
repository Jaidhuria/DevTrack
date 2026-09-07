import AuthBranding from "../auth/AuthBranding";

const AuthLayout = ({ children }) => {
  return (
    <main className="auth-layout">
      <section className="auth-branding">
        <AuthBranding />
      </section>

      <section className="auth-content">
        <a className="mobile-branding-logo" href="/" aria-label="DevTrack home">
          <img src="/logo.svg" alt="DevTrack" />
        </a>
        <div className="auth-content-inner">
          {children}
        </div>
      </section>
    </main>
  );
};

export default AuthLayout;