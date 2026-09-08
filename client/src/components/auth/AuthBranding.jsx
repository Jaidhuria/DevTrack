const AuthBranding = () => {
  return (
    <div className="branding">
      <a className="branding-logo" href="/" aria-label="DevTrack home">
        <img src="/logo.svg" alt="DevTrack" />
      </a>

      <div className="branding-text">
        <p className="branding-eyebrow">Developer career OS</p>

        <h1>Build a career<br />that compounds.</h1>

        <p>
          Keep your goals, projects, and progress moving in one focused place.
        </p>
      </div>

      <div className="branding-meta">
        <span className="status-dot" />
        <span>Private beta</span>
      </div>
    </div>
  );
};

export default AuthBranding;