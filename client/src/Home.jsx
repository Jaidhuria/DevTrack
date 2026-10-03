import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "./services/authService";
import {
  demoDashboard,
  getDashboardData,
  updateProfiles,
} from "./services/dashboardService";
import { getISTLiveInfo, formatISTRelative } from "./utils/istDate";
import {
  CategoryDonutChart,
  DifficultyDonutChart,
  MomentumBarChart,
  PlatformShareBar,
  TopicTrendChart,
} from "./components/dashboard/Charts";
import ActivityCalendar from "./components/dashboard/ActivityCalendar";
import PlatformCard from "./components/dashboard/PlatformCard";
import ManageProfilesModal from "./components/dashboard/ManageProfilesModal";
import RecentSubmissions from "./components/dashboard/RecentSubmissions";
import ApplicationsPanel from "./components/dashboard/ApplicationsPanel";

const TAB_LABELS = {
  overview: "Overview",
  calendar: "Heatmap & Streaks",
  platforms: "Coding Profiles",
  activity: "Recent Solved",
  applications: "Applied Jobs",
};

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState(demoDashboard);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [liveIST, setLiveIST] = useState(getISTLiveInfo());

  // Real-time IST clock ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveIST(getISTLiveInfo());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch dashboard data
  const loadData = useCallback(async (options = {}) => {
    setIsSyncing(true);
    try {
      const data = await getDashboardData(options);
      setDashboard(data);
    } catch {
      // fallback to cached
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    getCurrentUser()
      .then(({ user: currentUser }) => {
        setUser(currentUser);
        loadData();
      })
      .catch(() => navigate("/", { replace: true }));
  }, [navigate, loadData]);

  const handleLogout = async () => {
    await logoutUser();
    navigate("/", { replace: true });
  };

  const handleSaveProfiles = async (newProfiles) => {
    const updated = await updateProfiles(newProfiles);
    setDashboard(updated);
  };

  if (!user) {
    return <div className="home-loading" aria-label="Loading workspace" />;
  }

  const metrics = dashboard.metrics || demoDashboard.metrics;
  const profiles = dashboard.profiles || [];
  const calendar = dashboard.calendar || {};
  const recentSubmissions = dashboard.recentSubmissions || [];

  const userInitials = user.name
    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "DT";

  return (
    <main className="home-shell">
      {/* ── Sidebar ── */}
      <aside className="home-sidebar">
        <a className="home-brand" href="/home" aria-label="DevTrack home">
          <img src="/logo.svg" alt="DevTrack" className="home-brand-logo" />
        </a>

        <nav className="home-nav" aria-label="Workspace navigation">
          {Object.entries(TAB_LABELS).map(([key, label], i) => (
            <button
              key={key}
              type="button"
              className={`home-nav-item${activeTab === key ? " active" : ""}`}
              onClick={() => setActiveTab(key)}
            >
              <span className="nav-index">0{i + 1}</span>
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-connect-btn"
            onClick={() => setIsManageModalOpen(true)}
          >
            + Manage Platforms
          </button>
          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <section className="home-main">
        {/* Topbar */}
        <header className="home-topbar">
          <div className="topbar-left">
            <span className="topbar-section">Workspace</span>
            <span className="topbar-sep">/</span>
            <span className="topbar-page">{TAB_LABELS[activeTab]}</span>
          </div>

          <div className="topbar-right">
            <div className="ist-ticker" title="Day transitions at 12:00 AM IST">
              <span className="live-dot" />
              <span className="ist-text">
                IST&nbsp;<strong>{liveIST.timeStr}</strong>&ensp;<em>{liveIST.dateStr}</em>
              </span>
            </div>

            {dashboard.lastSyncedAt && (
              <span
                className="cache-pill"
                title={`Last synced: ${formatISTRelative(dashboard.lastSyncedAt)}`}
              >
                {dashboard.isCached ? "Cached" : "Live"}
              </span>
            )}

            <button
              type="button"
              className={`sync-btn${isSyncing ? " syncing" : ""}`}
              onClick={() => loadData({ forceSync: true })}
              disabled={isSyncing}
              title="Force sync from LeetCode, Codeforces, AtCoder"
            >
              <span className="sync-spinner" aria-hidden="true" />
              {isSyncing ? "Syncing…" : "Sync"}
            </button>

            <div className="topbar-avatar" title={user.email}>
              {user.avatar ? (
                <img src={user.avatar} alt={user.name} />
              ) : (
                userInitials
              )}
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="home-content">

          {/* Overview */}
          {activeTab === "overview" && (
            <div className="tab-pane reveal">
              <section className="metric-strip" aria-label="Coding metrics">
                <article>
                  <span className="metric-label">Total Solved</span>
                  <strong className="metric-val">
                    {metrics.totalSolved || 0}
                    <span className="metric-unit">problems</span>
                  </strong>
                  <span className="metric-sub">
                    Across {metrics.connectedPlatforms || 0} sources
                  </span>
                </article>
                <article>
                  <span className="metric-label">Current Streak</span>
                  <strong className="metric-val">
                    {metrics.currentStreak || 0}
                    <span className="metric-unit">days</span>
                  </strong>
                  <span className="metric-sub positive">Tracked in IST</span>
                </article>
                <article>
                  <span className="metric-label">Longest Streak</span>
                  <strong className="metric-val">
                    {metrics.longestStreak || 0}
                    <span className="metric-unit">days</span>
                  </strong>
                  <span className="metric-sub">Personal record</span>
                </article>
                <article>
                  <span className="metric-label">Active Days</span>
                  <strong className="metric-val">
                    {metrics.totalActiveDays || 0}
                    <span className="metric-unit">/ 365</span>
                  </strong>
                  <span className="metric-sub positive">
                    {metrics.thisMonthSubmissions || 0} this month
                  </span>
                </article>
              </section>

              <div className="charts-row">
                <DifficultyDonutChart profiles={profiles} totalSolved={metrics.totalSolved || 0} />
                <MomentumBarChart calendar={calendar} />
              </div>
              <div className="charts-row">
                <CategoryDonutChart profiles={profiles} />
                <TopicTrendChart profiles={profiles} />
              </div>

              <PlatformShareBar profiles={profiles} />

              <div className="section-gap">
                <ActivityCalendar calendar={calendar} metrics={metrics} />
              </div>

              <section className="platforms-section">
                <div className="section-head">
                  <div>
                    <p className="section-eyebrow">Sources</p>
                    <h2 className="section-title">Connected Platforms</h2>
                    <p className="section-desc">Real-time ratings, solve counts, contest ranks.</p>
                  </div>
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => setIsManageModalOpen(true)}
                  >
                    + Manage
                  </button>
                </div>
                {profiles.length > 0 ? (
                  <div className="platforms-grid">
                    {profiles.map((profile) => (
                      <PlatformCard
                        key={profile.platform}
                        profile={profile}
                        onManage={() => setIsManageModalOpen(true)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <p>No platforms connected yet.</p>
                    <button
                      type="button"
                      className="empty-cta"
                      onClick={() => setIsManageModalOpen(true)}
                    >
                      + Connect Your First Platform
                    </button>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Calendar */}
          {activeTab === "calendar" && (
            <div className="tab-pane reveal">
              <ActivityCalendar calendar={calendar} metrics={metrics} />
              <div className="section-gap">
                <MomentumBarChart calendar={calendar} />
              </div>
            </div>
          )}

          {/* Platforms */}
          {activeTab === "platforms" && (
            <div className="tab-pane reveal">
              <section className="platforms-section">
                <div className="section-head">
                  <div>
                    <p className="section-eyebrow">All Accounts</p>
                    <h2 className="section-title">Your Connected Profiles</h2>
                    <p className="section-desc">Synced via public APIs with cloud caching.</p>
                  </div>
                  <button
                    type="button"
                    className="action-btn"
                    onClick={() => setIsManageModalOpen(true)}
                  >
                    + Link Platforms
                  </button>
                </div>
                {profiles.length > 0 ? (
                  <div className="platforms-grid">
                    {profiles.map((profile) => (
                      <PlatformCard
                        key={profile.platform}
                        profile={profile}
                        onManage={() => setIsManageModalOpen(true)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <p>No platforms connected yet.</p>
                    <button
                      type="button"
                      className="empty-cta"
                      onClick={() => setIsManageModalOpen(true)}
                    >
                      + Link Platforms
                    </button>
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Activity */}
          {activeTab === "activity" && (
            <div className="tab-pane reveal">
              <RecentSubmissions submissions={recentSubmissions} />
            </div>
          )}

          {/* Applications */}
          {activeTab === "applications" && (
            <div className="tab-pane reveal">
              <ApplicationsPanel />
            </div>
          )}
        </div>
      </section>

      <ManageProfilesModal
        isOpen={isManageModalOpen}
        onClose={() => setIsManageModalOpen(false)}
        currentProfiles={profiles}
        onSave={handleSaveProfiles}
      />
    </main>
  );
};

export default Home;