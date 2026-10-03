import { useState } from "react";

const ProfileHeader = ({ user, metrics = {}, onEditProfile, onManagePlatforms }) => {
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  const initials = user.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "DT";

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="profile-hero-card">
      <div className="profile-hero-inner">
        {/* Left: Avatar & Identity */}
        <div className="profile-identity">
          <div className="profile-avatar-container">
            {user.avatar ? (
              <img src={user.avatar} alt={user.name} className="profile-avatar-img" />
            ) : (
              <div className="profile-avatar-fallback">{initials}</div>
            )}
            <span className="profile-online-dot" title="Active workspace" />
          </div>

          <div className="profile-meta-info">
            <div className="profile-name-badge-row">
              <h2>{user.name}</h2>
              <span className="pro-user-badge">Developer</span>
              {user.college && <span className="college-tag">🎓 {user.college}</span>}
              {user.location && <span className="location-tag">📍 {user.location}</span>}
            </div>

            <p className="profile-headline">
              {user.headline || "Competitive Programmer & Software Engineer"}
            </p>

            {user.bio && <p className="profile-bio">{user.bio}</p>}

            {/* Target Goal Pill */}
            {user.targetGoal ? (
              <div className="profile-goal-banner">
                <span className="goal-icon">🎯</span>
                <span className="goal-text">
                  Target Goal: <strong>{user.targetGoal}</strong>
                </span>
              </div>
            ) : (
              <button
                type="button"
                className="set-goal-hint-btn"
                onClick={onEditProfile}
              >
                ＋ Set a coding target goal
              </button>
            )}

            {/* Social Links */}
            {user.socialLinks && (
              <div className="profile-social-row">
                {user.socialLinks.github && (
                  <a
                    href={
                      user.socialLinks.github.startsWith("http")
                        ? user.socialLinks.github
                        : `https://github.com/${user.socialLinks.github}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                    title="GitHub Profile"
                  >
                    ◈ GitHub
                  </a>
                )}

                {user.socialLinks.linkedin && (
                  <a
                    href={
                      user.socialLinks.linkedin.startsWith("http")
                        ? user.socialLinks.linkedin
                        : `https://linkedin.com/in/${user.socialLinks.linkedin}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                    title="LinkedIn Profile"
                  >
                    in LinkedIn
                  </a>
                )}

                {user.socialLinks.twitter && (
                  <a
                    href={
                      user.socialLinks.twitter.startsWith("http")
                        ? user.socialLinks.twitter
                        : `https://twitter.com/${user.socialLinks.twitter}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                    title="Twitter / X"
                  >
                    𝕏 Twitter
                  </a>
                )}

                {user.socialLinks.portfolio && (
                  <a
                    href={
                      user.socialLinks.portfolio.startsWith("http")
                        ? user.socialLinks.portfolio
                        : `https://${user.socialLinks.portfolio}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-icon-btn"
                    title="Portfolio Website"
                  >
                    ↗ Portfolio
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Quick Action Buttons & Stats */}
        <div className="profile-hero-actions">
          <div className="hero-action-buttons">
            <button
              type="button"
              className="btn-edit-profile"
              onClick={onEditProfile}
            >
              ✎ Edit Profile
            </button>
            <button
              type="button"
              className="btn-link-sources"
              onClick={onManagePlatforms}
            >
              ＋ Link Platforms
            </button>
            <button
              type="button"
              className={`btn-share-profile ${copied ? "copied" : ""}`}
              onClick={handleShare}
            >
              {copied ? "✓ Copied!" : "⎘ Share"}
            </button>
          </div>

          <div className="profile-kpi-summary">
            <div className="hero-kpi-block">
              <strong>{metrics.totalSolved || 0}</strong>
              <span>Solved</span>
            </div>
            <div className="hero-kpi-divider" />
            <div className="hero-kpi-block">
              <strong>{metrics.currentStreak || 0}d</strong>
              <span>Streak</span>
            </div>
            <div className="hero-kpi-divider" />
            <div className="hero-kpi-block">
              <strong>{metrics.connectedPlatforms || 0}</strong>
              <span>Sources</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;
