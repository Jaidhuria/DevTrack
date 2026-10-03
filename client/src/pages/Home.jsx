import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../services/authService";
import {
  demoDashboard,
  getDashboardData,
  updateProfiles,
} from "../services/dashboardService";
import { getISTLiveInfo, formatISTRelative } from "../utils/istDate";
import ProfileHeader from "../components/dashboard/ProfileHeader";
import { DifficultyDonutChart, MomentumBarChart, PlatformShareBar } from "../components/dashboard/Charts";
import ActivityCalendar from "../components/dashboard/ActivityCalendar";
import PlatformCard from "../components/dashboard/PlatformCard";
import ManageProfilesModal from "../components/dashboard/ManageProfilesModal";
import EditProfileModal from "../components/dashboard/EditProfileModal";
import RecentSubmissions from "../components/dashboard/RecentSubmissions";

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState(demoDashboard);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [liveIST, setLiveIST] = useState(getISTLiveInfo());

  // Real-time IST clock ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveIST(getISTLiveInfo());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch dashboard data (instant cached or cloud sync)
  const loadData = useCallback(async (options = {}) => {
    setIsSyncing(true);
    try {
      const data = await getDashboardData(options);
      setDashboard(data);
    } catch {
      // fallback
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

  const handleProfileUpdated = (updatedUser) => {
    setUser(updatedUser);
  };

  if (!user) {
    return <div className="home-loading" aria-label="Loading workspace" />;
  }

  const metrics = dashboard.metrics || demoDashboard.metrics;
  const profiles = dashboard.profiles || [];
  const calendar = dashboard.calendar || {};
  const recentSubmissions = dashboard.recentSubmissions || [];

  return (
    <main className="home-shell">
      {/* Left Sidebar */}
      <aside className="home-sidebar">
        <a className="home-brand" href="/home" aria-label="DevTrack home">
          <span className="home-brand-mark">D</span>
          <div className="brand-text-col">
            <span className="brand-name">DevTrack</span>
            <span className="brand-sub">Portfolio & Tracker</span>
          </div>
        </a>

        <nav className="home-nav" aria-label="Workspace navigation">
          <button
            type="button"
            className={`home-nav-item ${activeTab === "overview" ? "active" : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <span className="nav-glyph">⌂</span>
            Overview
          </button>
          <button
            type="button"
            className={`home-nav-item ${activeTab === "calendar" ? "active" : ""}`}
            onClick={() => setActiveTab("calendar")}
          >
            <span className="nav-glyph">▦</span>
            Progress Calendar
          </button>
          <button
            type="button"
            className={`home-nav-item ${activeTab === "platforms" ? "active" : ""}`}
            onClick={() => setActiveTab("platforms")}
          >
            <span className="nav-glyph">◈</span>
            Coding Profiles
          </button>
          <button
            type="button"
            className={`home-nav-item ${activeTab === "activity" ? "active" : ""}`}
            onClick={() => setActiveTab("activity")}
          >
            <span className="nav-glyph">◷</span>
            Recent Solved
          </button>
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-action-btn"
            onClick={() => setIsManageModalOpen(true)}
          >
            ＋ Link Platforms
          </button>

          <div className="sidebar-beta">
            <span className="status-dot" />
            IST Standard Active
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            ↪ <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <section className="home-main">
        {/* Topbar */}
        <header className="home-topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="breadcrumb-slash">/</span>
            <strong>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</strong>
          </div>

          <div className="topbar-right-controls">
            {/* Live IST clock ticker */}
            <div className="ist-live-ticker" title="All day transitions occur at 12:00 AM IST">
              <span className="live-pulse" />
              <span className="ist-clock-text">
                IST: <strong>{liveIST.timeStr}</strong> · {liveIST.dateStr}
              </span>
            </div>

            {/* Cloud Cache Status Badge */}
            {dashboard.lastSyncedAt && (
              <span
                className="cache-status-pill"
                title={`Last cloud synced: ${formatISTRelative(dashboard.lastSyncedAt)}`}
              >
                {dashboard.isCached ? "⚡ Instant Cache" : "☁ Fresh Sync"}
              </span>
            )}

            {/* Sync Now button */}
            <button
              type="button"
              className={`sync-refresh-btn ${isSyncing ? "syncing" : ""}`}
              onClick={() => loadData({ forceSync: true })}
              disabled={isSyncing}
              title="Force cloud re-sync from LeetCode, Codeforces, AtCoder APIs"
            >
              <span className="sync-icon">⟳</span>
              <span className="sync-text">{isSyncing ? "Syncing..." : "Sync Now"}</span>
            </button>

            <div className="home-user-menu">
              <span className="home-user-email">{user.email}</span>
              <button
                type="button"
                className="user-avatar"
                onClick={() => setIsEditProfileOpen(true)}
                title="Edit profile"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="topbar-avatar-img" />
                ) : user.name ? (
                  user.name.slice(0, 2).toUpperCase()
                ) : (
                  "DT"
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Home Content */}
        <div className="home-content">
          {/* 1. Hero Profile Card */}
          <ProfileHeader
            user={user}
            metrics={metrics}
            onEditProfile={() => setIsEditProfileOpen(true)}
            onManagePlatforms={() => setIsManageModalOpen(true)}
          />

          {/* 2. Shadcn-style Tabs Strip */}
          <div className="shadcn-tabs-bar">
            <button
              type="button"
              className={`shadcn-tab-btn ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              Overview & Analytics
            </button>
            <button
              type="button"
              className={`shadcn-tab-btn ${activeTab === "calendar" ? "active" : ""}`}
              onClick={() => setActiveTab("calendar")}
            >
              Heatmap & Streaks
            </button>
            <button
              type="button"
              className={`shadcn-tab-btn ${activeTab === "platforms" ? "active" : ""}`}
              onClick={() => setActiveTab("platforms")}
            >
              Coding Profiles ({profiles.length})
            </button>
            <button
              type="button"
              className={`shadcn-tab-btn ${activeTab === "activity" ? "active" : ""}`}
              onClick={() => setActiveTab("activity")}
            >
              Live Stream
            </button>
          </div>

          {/* 3. Tab Content */}
          {activeTab === "overview" && (
            <div className="tab-pane reveal-one">
              {/* Metric Strip */}
              <section className="metric-strip" aria-label="Coding metrics">
                <article>
                  <span className="metric-label">Total Solved</span>
                  <strong>
                    {metrics.totalSolved || 0}
                    <span> problems</span>
                  </strong>
                  <span className="metric-change positive">
                    Across {metrics.connectedPlatforms || 0} sources
                  </span>
                </article>

                <article>
                  <span className="metric-label">Current Streak</span>
                  <strong>
                    {metrics.currentStreak || 0}
                    <span> days</span>
                  </strong>
                  <span className="metric-change positive">
                    Tracked in IST (UTC+5:30)
                  </span>
                </article>

                <article>
                  <span className="metric-label">Longest Streak</span>
                  <strong>
                    {metrics.longestStreak || 0}
                    <span> days</span>
                  </strong>
                  <span className="metric-change">Personal record</span>
                </article>

                <article>
                  <span className="metric-label">Active Days</span>
                  <strong>
                    {metrics.totalActiveDays || 0}
                    <span> / 365</span>
                  </strong>
                  <span className="metric-change positive">
                    {metrics.thisMonthSubmissions || 0} this month
                  </span>
                </article>
              </section>

              {/* Visual Charts & Graphs Section */}
              <div className="charts-grid-row">
                <DifficultyDonutChart profiles={profiles} totalSolved={metrics.totalSolved || 0} />
                <MomentumBarChart calendar={calendar} />
              </div>

              {/* Platform Share Bar */}
              <PlatformShareBar profiles={profiles} />

              {/* Mini Heatmap Preview */}
              <div className="section-spacer">
                <ActivityCalendar calendar={calendar} metrics={metrics} />
              </div>

              {/* Platform Cards Preview */}
              <section className="dashboard-section platforms-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">Sources</span>
                    <h2>Connected Coding Platforms</h2>
                    <p className="section-subtext">
                      Real-time ratings, solve counts, and contest ranks.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="connect-source-btn"
                    onClick={() => setIsManageModalOpen(true)}
                  >
                    ＋ Manage Platforms
                  </button>
                </div>

                {profiles.length > 0 ? (
                  <div className="platforms-cards-grid">
                    {profiles.map((profile) => (
                      <PlatformCard
                        key={profile.platform}
                        profile={profile}
                        onManage={() => setIsManageModalOpen(true)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="no-platforms-banner">
                    <p>No platforms connected yet. Link your LeetCode, Codeforces, or AtCoder accounts to aggregate your stats!</p>
                    <button
                      type="button"
                      className="connect-first-btn"
                      onClick={() => setIsManageModalOpen(true)}
                    >
                      ＋ Connect Your First Platform
                    </button>
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "calendar" && (
            <div className="tab-pane reveal-one">
              <ActivityCalendar calendar={calendar} metrics={metrics} />
              <div className="mt-6">
                <MomentumBarChart calendar={calendar} />
              </div>
            </div>
          )}

          {activeTab === "platforms" && (
            <div className="tab-pane reveal-one">
              <section className="dashboard-section platforms-section">
                <div className="section-heading">
                  <div>
                    <span className="section-kicker">All Accounts</span>
                    <h2>Your Connected Profiles</h2>
                    <p className="section-subtext">
                      Synced via public APIs with cloud caching for instantaneous responses.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="connect-source-btn"
                    onClick={() => setIsManageModalOpen(true)}
                  >
                    ＋ Link More Platforms
                  </button>
                </div>

                {profiles.length > 0 ? (
                  <div className="platforms-cards-grid">
                    {profiles.map((profile) => (
                      <PlatformCard
                        key={profile.platform}
                        profile={profile}
                        onManage={() => setIsManageModalOpen(true)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="no-platforms-banner">
                    <p>No platforms connected yet.</p>
                    <button
                      type="button"
                      className="connect-first-btn"
                      onClick={() => setIsManageModalOpen(true)}
                    >
                      ＋ Link Platforms
                    </button>
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === "activity" && (
            <div className="tab-pane reveal-one">
              <RecentSubmissions submissions={recentSubmissions} />
            </div>
          )}
        </div>
      </section>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        user={user}
        onProfileUpdated={handleProfileUpdated}
      />

      {/* Manage Platforms Modal */}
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