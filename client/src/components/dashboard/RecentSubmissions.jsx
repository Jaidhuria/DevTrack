import { formatISTRelative } from "../../utils/istDate";

const RecentSubmissions = ({ submissions = [] }) => {
  if (!submissions || submissions.length === 0) {
    return (
      <section className="recent-submissions-card" id="activity">
        <div className="section-heading">
          <div>
            <span className="section-kicker">Live Stream</span>
            <h2>Recent Solved Problems</h2>
          </div>
        </div>
        <div className="submissions-empty">
          <p>No recent submissions synced yet. Solve problems on connected platforms to see your live stream!</p>
        </div>
      </section>
    );
  }

  const platformBadgeClass = (platform) => {
    switch (platform?.toLowerCase()) {
      case "leetcode":
        return "badge-lc";
      case "codeforces":
        return "badge-cf";
      case "atcoder":
        return "badge-atc";
      default:
        return "badge-generic";
    }
  };

  return (
    <section className="recent-submissions-card" id="activity">
      <div className="section-heading">
        <div>
          <span className="section-kicker">Live Stream</span>
          <h2>Recent Solved Problems</h2>
          <p className="section-subtext">
            Timestamped in Indian Standard Time (IST).
          </p>
        </div>
        <span className="activity-count-badge">{submissions.length} Logged</span>
      </div>

      <div className="submissions-feed-list">
        {submissions.slice(0, 15).map((item) => (
          <article key={item.id} className="submission-feed-item">
            <div className="sub-feed-left">
              <span className={`platform-pill ${platformBadgeClass(item.platform)}`}>
                {item.platform}
              </span>
              <div className="sub-details">
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="problem-link"
                  >
                    <strong>{item.title}</strong>
                    <span className="ext-icon">↗</span>
                  </a>
                ) : (
                  <strong>{item.title}</strong>
                )}
                <div className="sub-meta-row">
                  {item.difficulty && (
                    <span className="difficulty-tag">{item.difficulty}</span>
                  )}
                  {item.tags && item.tags.length > 0 && (
                    <span className="tags-preview">
                      {item.tags.slice(0, 2).join(", ")}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="sub-feed-right">
              <span className="verdict-tag accepted">✓ Accepted</span>
              <time className="sub-time">{formatISTRelative(item.timestamp)}</time>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default RecentSubmissions;
