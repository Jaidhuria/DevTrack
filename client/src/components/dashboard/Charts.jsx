import { useMemo } from "react";
import { formatReadableDateStr } from "../../utils/istDate";

const TOPIC_BUCKETS = {
  Arrays: ["array", "arrays", "prefix", "prefix sums", "two pointers", "binary search", "sorting", "heap", "queue", "stack"],
  "Dynamic programming": ["dp", "dynamic programming", "memoization", "knapsack", "lis", "lcs"],
  Graphs: ["graph", "graphs", "tree", "trees", "bfs", "dfs", "shortest path", "union find", "topological", "mst"],
  Strings: ["string", "strings", "hashing", "palindrome", "substring", "regex"],
  Greedy: ["greedy"],
  Math: ["math", "number theory", "geometry", "combinatorics", "modulo", "probability"],
  
};

const getTopicBucket = (tag = "") => {
  const normalized = String(tag).toLowerCase().replace(/[_-]+/g, " ");

  for (const [bucket, keywords] of Object.entries(TOPIC_BUCKETS)) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return bucket;
    }
  }

  if (normalized.includes("graph") || normalized.includes("tree")) return "Graphs";
  if (normalized.includes("array") || normalized.includes("sort")) return "Arrays";
  if (normalized.includes("string") || normalized.includes("hash")) return "Strings";
  if (normalized.includes("dp") || normalized.includes("memo")) return "Dynamic programming";
  if (normalized.includes("math") || normalized.includes("number")) return "Math";
  if (normalized.includes("greedy")) return "Greedy";

  return "Arrays";
};

const buildTopicMixFromProfiles = (profiles = []) => {
  const counts = {};

  profiles.forEach((profile) => {
    const directTags = Array.isArray(profile?.stats?.topTags) ? profile.stats.topTags : [];
    directTags.forEach(({ tag, count }) => {
      const bucket = getTopicBucket(tag);
      counts[bucket] = (counts[bucket] || 0) + Number(count || 0);
    });

    const recentTagList = Array.isArray(profile?.stats?.recentSubmissions)
      ? profile.stats.recentSubmissions.flatMap((submission) => Array.isArray(submission.tags) ? submission.tags : [])
      : [];

    recentTagList.forEach((tag) => {
      const bucket = getTopicBucket(tag);
      counts[bucket] = (counts[bucket] || 0) + 1;
    });

    if (!directTags.length && !recentTagList.length) {
      const solved = Number(profile?.stats?.solved || 0);
      if (solved > 0) {
        const weight = {
          Arrays: 0.33,
          "Dynamic programming": 0.22,
          Graphs: 0.17,
          Strings: 0.15,
          Greedy: 0.08,
          Math: 0.05,
        };

        Object.entries(weight).forEach(([bucket, share]) => {
          const adjusted = Math.max(1, Math.round(solved * share));
          counts[bucket] = (counts[bucket] || 0) + adjusted;
        });
      }
    }
  });

  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  if (!total) return [];

  const colors = ["#14b8a6", "#60a5fa", "#f59e0b", "#f87171", "#a78bfa", "#fb7185"];

  return Object.entries(counts)
    .filter(([, value]) => value > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([name, count], index) => ({
      name,
      count,
      percent: Math.round((count / total) * 100),
      color: colors[index % colors.length],
    }));
};

export const DifficultyDonutChart = ({ profiles = [], totalSolved = 0 }) => {
  // Aggregate difficulty stats from LeetCode and Codeforces
  const { easy, medium, hard } = useMemo(() => {
    let e = 0;
    let m = 0;
    let h = 0;

    for (const p of profiles) {
      if (p.platform === "leetcode" && p.stats) {
        e += p.stats.easy || 0;
        m += p.stats.medium || 0;
        h += p.stats.hard || 0;
      } else if (p.platform === "codeforces" && p.stats?.ratingDistribution) {
        const rd = p.stats.ratingDistribution;
        e += rd["800-1100"] || 0;
        m += (rd["1200-1400"] || 0) + (rd["1500-1800"] || 0);
        h += rd["1900+"] || 0;
      }
    }

    // If no specific breakdown available yet, fallback to sensible proportions of totalSolved
    if (e + m + h === 0 && totalSolved > 0) {
      e = Math.round(totalSolved * 0.35);
      m = Math.round(totalSolved * 0.50);
      h = Math.max(0, totalSolved - e - m);
    }

    return { easy: e, medium: m, hard: h };
  }, [profiles, totalSolved]);

  const total = easy + medium + hard || 1;
  const easyPct = Math.round((easy / total) * 100);
  const medPct = Math.round((medium / total) * 100);
  const hardPct = Math.max(0, 100 - easyPct - medPct);

  // SVG Donut calculation (circumference = 2 * PI * r)
  const radius = 64;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius;

  const easyOffset = 0;
  const easyStroke = (easyPct / 100) * circumference;

  const medOffset = -easyStroke;
  const medStroke = (medPct / 100) * circumference;

  const hardOffset = -(easyStroke + medStroke);
  const hardStroke = (hardPct / 100) * circumference;

  return (
    <div className="chart-card difficulty-chart-card">
      <div className="chart-card-header">
        <div>
          <span className="section-kicker">Difficulty Split</span>
          <h3>Problem Breakdown</h3>
        </div>
        <span className="chart-badge">{totalSolved} Solved</span>
      </div>

      <div className="donut-content-layout">
        <div className="donut-svg-wrapper">
          <svg viewBox="0 0 160 160" className="donut-svg">
            {/* Background Track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="transparent"
              stroke="#18181b"
              strokeWidth={strokeWidth}
            />

            {/* Easy Segment */}
            {easyPct > 0 && (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke="#00b8a3"
                strokeWidth={strokeWidth}
                strokeDasharray={`${easyStroke} ${circumference}`}
                strokeDashoffset={easyOffset}
                strokeLinecap="round"
                transform="rotate(-90 80 80)"
              />
            )}

            {/* Medium Segment */}
            {medPct > 0 && (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke="#ffc01e"
                strokeWidth={strokeWidth}
                strokeDasharray={`${medStroke} ${circumference}`}
                strokeDashoffset={medOffset}
                strokeLinecap="round"
                transform="rotate(-90 80 80)"
              />
            )}

            {/* Hard Segment */}
            {hardPct > 0 && (
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="transparent"
                stroke="#ff375f"
                strokeWidth={strokeWidth}
                strokeDasharray={`${hardStroke} ${circumference}`}
                strokeDashoffset={hardOffset}
                strokeLinecap="round"
                transform="rotate(-90 80 80)"
              />
            )}
          </svg>

          {/* Center text */}
          <div className="donut-center-info">
            <strong>{totalSolved}</strong>
            <span>Total</span>
          </div>
        </div>

        {/* Legend */}
        <div className="donut-legend">
          <div className="legend-row">
            <span className="legend-dot-indicator easy" />
            <div className="legend-meta">
              <span>Easy</span>
              <strong>{easy}</strong>
            </div>
            <em className="legend-pct">{easyPct}%</em>
          </div>

          <div className="legend-row">
            <span className="legend-dot-indicator medium" />
            <div className="legend-meta">
              <span>Medium</span>
              <strong>{medium}</strong>
            </div>
            <em className="legend-pct">{medPct}%</em>
          </div>

          <div className="legend-row">
            <span className="legend-dot-indicator hard" />
            <div className="legend-meta">
              <span>Hard</span>
              <strong>{hard}</strong>
            </div>
            <em className="legend-pct">{hardPct}%</em>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CategoryDonutChart = ({ profiles = [] }) => {
  const categoryData = useMemo(() => buildTopicMixFromProfiles(profiles), [profiles]);

  if (categoryData.length === 0) return null;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const total = categoryData.reduce((sum, item) => sum + item.count, 0);
  let offset = 0;

  return (
    <div className="chart-card category-chart-card">
      <div className="chart-card-header">
        <div>
          <span className="section-kicker">Topic Mix</span>
          <h3>Competitive Coding Topics</h3>
        </div>
        <span className="chart-badge">{total} tagged</span>
      </div>
      <div className="category-chart-layout">
        <div className="category-donut-wrap">
          <svg viewBox="0 0 140 140" className="donut-svg" aria-label="Competitive coding topic distribution">
            <circle cx="70" cy="70" r={radius} fill="transparent" stroke="#18181b" strokeWidth="15" />
            {categoryData.map((item) => {
              const length = (item.count / total) * circumference;
              const segment = (
                <circle
                  key={item.name}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth="15"
                  strokeDasharray={`${length} ${circumference}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 70 70)"
                />
              );
              offset += length;
              return segment;
            })}
          </svg>
          <div className="donut-center-info">
            <strong>{categoryData.length}</strong>
            <span>topics</span>
          </div>
        </div>
        <div className="category-legend">
          {categoryData.map((item) => (
            <div className="category-legend-row" key={item.name}>
              <span className="share-dot" style={{ backgroundColor: item.color }} />
              <span>{item.name}</span>
              <strong>{item.percent}%</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TopicTrendChart = ({ profiles = [] }) => {
  const trendData = useMemo(() => {
    const counts = {};

    profiles.forEach((profile) => {
      const submissions = Array.isArray(profile?.stats?.recentSubmissions) ? profile.stats.recentSubmissions : [];
      submissions.forEach((submission) => {
        const tags = Array.isArray(submission.tags) ? submission.tags : [];
        tags.forEach((tag) => {
          const bucket = getTopicBucket(tag);
          counts[bucket] = (counts[bucket] || 0) + 1;
        });
      });
    });

    const total = Object.values(counts).reduce((sum, value) => sum + value, 0) || 1;
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count, percent: Math.round((count / total) * 100) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [profiles]);

  if (trendData.length === 0) return null;

  const maxCount = Math.max(...trendData.map((item) => item.count), 1);

  return (
    <div className="chart-card topic-trend-card">
      <div className="chart-card-header">
        <div>
          <span className="section-kicker">Live Topic Flow</span>
          <h3>Recent Problem Tags</h3>
        </div>
        <span className="chart-badge">Fresh</span>
      </div>

      <div className="topic-trend-bars">
        {trendData.map((item) => (
          <div key={item.name} className="topic-trend-row">
            <div className="topic-trend-labels">
              <span>{item.name}</span>
              <strong>{item.percent}%</strong>
            </div>
            <div className="topic-trend-track">
              <div
                className="topic-trend-fill"
                style={{ width: `${Math.max((item.count / maxCount) * 100, 16)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MomentumBarChart = ({ calendar = {} }) => {
  // Extract last 14 days in IST
  const recentDays = useMemo(() => {
    const dates = Object.keys(calendar).sort();
    const last14 = dates.slice(-14);

    return last14.map((dateStr) => {
      const entry = calendar[dateStr] || { total: 0 };
      const [y, m, d] = dateStr.split("-").map(Number);
      const dateObj = new Date(Date.UTC(y, m - 1, d, 12));
      const shortDay = new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC",
        weekday: "narrow",
      }).format(dateObj);
      const shortDate = `${d}/${m}`;

      return {
        dateStr,
        count: entry.total || 0,
        shortDay,
        shortDate,
      };
    });
  }, [calendar]);

  const maxCount = useMemo(() => {
    const max = Math.max(...recentDays.map((d) => d.count), 1);
    return Math.max(max, 6); // Minimum scale
  }, [recentDays]);

  const totalLast14 = recentDays.reduce((acc, d) => acc + d.count, 0);
  const avgPerDay = (totalLast14 / (recentDays.length || 1)).toFixed(1);

  return (
    <div className="chart-card momentum-chart-card">
      <div className="chart-card-header">
        <div>
          <span className="section-kicker">14-Day Velocity</span>
          <h3>Problem Momentum</h3>
        </div>
        <div className="momentum-stats-summary">
          <span>Avg <strong>{avgPerDay}</strong>/day</span>
          <span className="stat-separator">·</span>
          <span>Total <strong>{totalLast14}</strong></span>
        </div>
      </div>

      <div className="bars-chart-container">
        <div className="momentum-bars-track">
          {recentDays.map((day) => {
            const heightPct = Math.round((day.count / maxCount) * 100);
            const isToday = day.dateStr === recentDays[recentDays.length - 1]?.dateStr;

            return (
              <div key={day.dateStr} className="momentum-bar-col" title={`${day.count} solved on ${day.dateStr} (IST)`}>
                <div className="bar-wrapper">
                  <div
                    className={`momentum-bar ${day.count > 0 ? "active" : "zero"} ${isToday ? "today-bar" : ""}`}
                    style={{ height: `${Math.max(heightPct, 6)}%` }}
                  >
                    {day.count > 0 && <span className="bar-tooltip-val">{day.count}</span>}
                  </div>
                </div>
                <span className="bar-label">{day.shortDay}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="momentum-footer">
        <span className="momentum-range-label">Past 2 Weeks (IST)</span>
        <span className="momentum-peak-label">Peak: <strong>{Math.max(...recentDays.map(d => d.count), 0)}</strong> in 1 day</span>
      </div>
    </div>
  );
};

export const PlatformShareBar = ({ profiles = [] }) => {
  const platformData = useMemo(() => {
    const valid = profiles.filter((p) => p.status === "connected" && p.stats);
    const total = valid.reduce((acc, p) => acc + (p.stats.solved || 0), 0) || 1;

    const colors = {
      leetcode: "#ffa116",
      codeforces: "#3b82f6",
      atcoder: "#06b6d4",
      geeksforgeeks: "#22c55e",
      takeuforward: "#ec4899",
      tuf: "#ec4899",
    };

    return valid.map((p) => {
      const count = p.stats.solved || 0;
      const pct = Math.round((count / total) * 100);
      return {
        platform: p.platform,
        count,
        pct,
        color: colors[p.platform] || "#8b5cf6",
      };
    });
  }, [profiles]);

  if (platformData.length === 0) return null;

  return (
    <div className="platform-share-card">
      <div className="share-header">
        <span className="section-kicker">Platform Share</span>
        <h4>Problem Distribution</h4>
      </div>

      <div className="share-stacked-bar">
        {platformData.map((item) => (
          <div
            key={item.platform}
            className="share-bar-segment"
            style={{ width: `${Math.max(item.pct, 4)}%`, backgroundColor: item.color }}
            title={`${item.platform}: ${item.count} (${item.pct}%)`}
          />
        ))}
      </div>

      <div className="share-legend-row">
        {platformData.map((item) => (
          <div key={item.platform} className="share-legend-item">
            <span className="share-dot" style={{ backgroundColor: item.color }} />
            <span className="share-platform-name">{item.platform}</span>
            <strong>{item.pct}%</strong>
          </div>
        ))}
      </div>
    </div>
  );
};
