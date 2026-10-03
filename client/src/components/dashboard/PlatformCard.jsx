const getCFRankColor = (rank = "") => {
  const r = rank.toLowerCase();
  if (r.includes("grandmaster") || r.includes("legendary")) return "#ef4444";
  if (r.includes("master")) return "#f97316";
  if (r.includes("candidate master")) return "#a855f7";
  if (r.includes("expert")) return "#3b82f6";
  if (r.includes("specialist")) return "#06b6d4";
  if (r.includes("pupil")) return "#22c55e";
  return "#9ca3af";
};

const getAtCoderColor = (rating) => {
  if (!rating || rating < 400) return "#9ca3af"; // Gray
  if (rating < 800) return "#8b5a2b"; // Brown
  if (rating < 1200) return "#22c55e"; // Green
  if (rating < 1600) return "#06b6d4"; // Cyan
  if (rating < 2000) return "#3b82f6"; // Blue
  if (rating < 2400) return "#eab308"; // Yellow
  if (rating < 2800) return "#f97316"; // Orange
  return "#ef4444"; // Red
};

const PlatformCard = ({ profile, onManage }) => {
  const { platform, handle, url, status, stats } = profile;
  const isConnected = status === "connected" && stats;

  const platformMeta = {
    leetcode: {
      name: "LeetCode",
      logo: "leetcode",
      badgeColor: "#ffa116",
      tagline: "Algorithmic Interview Practice",
    },
    codeforces: {
      name: "Codeforces",
      logo: "codeforces",
      badgeColor: "#3b82f6",
      tagline: "Competitive Programming",
    },
    atcoder: {
      name: "AtCoder",
      logo: "atcoder",
      badgeColor: "#06b6d4",
      tagline: "Japanese Competitive Contests",
    },
    geeksforgeeks: {
      name: "GeeksforGeeks",
      logo: "geeksforgeeks",
      badgeColor: "#22c55e",
      tagline: "DSA & Computer Science",
    },
    takeuforward: {
      name: "takeUforward",
      logo: null,
      badgeColor: "#ec4899",
      tagline: "Striver's DSA Sheets & SDE Prep",
    },
    tuf: {
      name: "takeUforward",
      logo: null,
      badgeColor: "#ec4899",
      tagline: "Striver's DSA Sheets & SDE Prep",
    },
    github: {
      name: "GitHub",
      logo: "github",
      badgeColor: "#ffffff",
      tagline: "Open Source & Commits",
    },
  };

  const meta = platformMeta[platform] || {
    name: platform.toUpperCase(),
    logo: null,
    badgeColor: "#8b5cf6",
    tagline: "Coding Platform",
  };

  return (
    <article className={`platform-card ${platform}`}>
      {/* Header */}
      <div className="platform-card-header">
        <div className="platform-title-group">
          <span
            className="platform-brand-icon"
            style={{ borderColor: meta.badgeColor, color: meta.badgeColor }}
          >
            {meta.logo ? (
              <img src={`https://cdn.simpleicons.org/${meta.logo}`} alt="" />
            ) : (
              <span className="platform-logo-fallback">T</span>
            )}
          </span>
          <div>
            <div className="platform-name-row">
              <h3>{meta.name}</h3>
              {isConnected && <span className="status-pill connected">Connected</span>}
              {status === "error" && <span className="status-pill error">Error</span>}
            </div>
            <p className="platform-tagline">{meta.tagline}</p>
          </div>
        </div>

        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="platform-external-link"
            title={`View ${handle} on ${meta.name}`}
          >
            ↗
          </a>
        ) : (
          <button
            type="button"
            className="quiet-action"
            onClick={onManage}
          >
            Edit
          </button>
        )}
      </div>

      {/* Handle */}
      <div className="platform-handle-bar">
        <span className="handle-label">Handle:</span>
        <strong className="handle-value">@{handle}</strong>
      </div>

      {/* Content based on platform */}
      {isConnected ? (
        <div className="platform-card-body">
          {/* LEETCODE */}
          {platform === "leetcode" && (
            <div className="leetcode-stats">
              <div className="stat-summary-row">
                <div>
                  <span className="stat-label">Total Solved</span>
                  <strong className="stat-value">{stats.solved || 0}</strong>
                </div>
                {stats.contestRating && (
                  <div>
                    <span className="stat-label">Contest Rating</span>
                    <strong className="stat-value highlight-rating">
                      {stats.contestRating}
                    </strong>
                  </div>
                )}
                {stats.ranking && (
                  <div>
                    <span className="stat-label">Global Rank</span>
                    <strong className="stat-value">
                      #{stats.ranking.toLocaleString()}
                    </strong>
                  </div>
                )}
              </div>

              {/* Progress Bar (Easy / Med / Hard) */}
              <div className="lc-difficulty-bar">
                <div
                  className="lc-bar-segment easy"
                  style={{
                    width: `${stats.solved ? ((stats.easy || 0) / stats.solved) * 100 : 0}%`,
                  }}
                  title={`Easy: ${stats.easy || 0}`}
                />
                <div
                  className="lc-bar-segment medium"
                  style={{
                    width: `${stats.solved ? ((stats.medium || 0) / stats.solved) * 100 : 0}%`,
                  }}
                  title={`Medium: ${stats.medium || 0}`}
                />
                <div
                  className="lc-bar-segment hard"
                  style={{
                    width: `${stats.solved ? ((stats.hard || 0) / stats.solved) * 100 : 0}%`,
                  }}
                  title={`Hard: ${stats.hard || 0}`}
                />
              </div>

              <div className="lc-difficulty-legend">
                <span className="legend-easy">
                  Easy <strong>{stats.easy || 0}</strong>
                </span>
                <span className="legend-med">
                  Med <strong>{stats.medium || 0}</strong>
                </span>
                <span className="legend-hard">
                  Hard <strong>{stats.hard || 0}</strong>
                </span>
              </div>
            </div>
          )}

          {/* CODEFORCES */}
          {platform === "codeforces" && (
            <div className="codeforces-stats">
              <div className="stat-summary-row">
                <div>
                  <span className="stat-label">Rating</span>
                  <strong
                    className="stat-value"
                    style={{ color: getCFRankColor(stats.rank) }}
                  >
                    {stats.rating ?? "Unrated"}
                  </strong>
                </div>
                <div>
                  <span className="stat-label">Max Rating</span>
                  <strong
                    className="stat-value"
                    style={{ color: getCFRankColor(stats.maxRank) }}
                  >
                    {stats.maxRating ?? "-"}
                  </strong>
                </div>
                <div>
                  <span className="stat-label">Unique Solved</span>
                  <strong className="stat-value">{stats.solved || 0}</strong>
                </div>
              </div>

              <div className="cf-rank-badge-row">
                <span
                  className="cf-rank-badge"
                  style={{
                    borderColor: getCFRankColor(stats.rank),
                    color: getCFRankColor(stats.rank),
                  }}
                >
                  {stats.rank?.toUpperCase() || "UNRATED"}
                </span>
                {stats.contestsCount > 0 && (
                  <span className="cf-contests-count">
                    {stats.contestsCount} Rated Contests
                  </span>
                )}
              </div>
            </div>
          )}

          {/* ATCODER */}
          {platform === "atcoder" && (
            <div className="atcoder-stats">
              <div className="stat-summary-row">
                <div>
                  <span className="stat-label">Current Rating</span>
                  <strong
                    className="stat-value"
                    style={{ color: getAtCoderColor(stats.rating) }}
                  >
                    {stats.rating ?? "Unrated"}
                  </strong>
                </div>
                <div>
                  <span className="stat-label">Highest Rating</span>
                  <strong
                    className="stat-value"
                    style={{ color: getAtCoderColor(stats.highestRating) }}
                  >
                    {stats.highestRating ?? "-"}
                  </strong>
                </div>
                <div>
                  <span className="stat-label">Problems Solved</span>
                  <strong className="stat-value">{stats.solved || 0}</strong>
                </div>
              </div>

              <div className="atc-badge-row">
                <span
                  className="atc-color-dot"
                  style={{ background: getAtCoderColor(stats.rating) }}
                />
                <span className="atc-contests">
                  {stats.contestsCount || 0} Contests Attended
                </span>
              </div>
            </div>
          )}

          {/* GEEKSFORGEEKS */}
          {platform === "geeksforgeeks" && (
            <div className="gfg-stats">
              <p className="generic-connected-msg">
                ✓ Public profile connected and linked.
              </p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="quiet-action-link"
              >
                View GeeksforGeeks Profile <span>→</span>
              </a>
            </div>
          )}

          {/* TAKEUFORWARD */}
          {(platform === "takeuforward" || platform === "tuf") && (
            <div className="tuf-stats">
              <p className="generic-connected-msg">
                ✓ Verified takeUforward sheet profile.
              </p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="quiet-action-link"
              >
                View TUF Profile & Sheet Progress <span>→</span>
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="platform-card-body not-connected">
          <p className="error-text">
            {profile.message || "Account not synced or handle could not be loaded."}
          </p>
          <button type="button" className="retry-btn" onClick={onManage}>
            Configure Profile
          </button>
        </div>
      )}
    </article>
  );
};

export default PlatformCard;
