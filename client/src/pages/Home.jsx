import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, logoutUser } from "../services/authService";
import { demoDashboard, getDashboardData } from "../services/dashboardService";

const projects = [
  { name: "DSA practice", type: "LeetCode", progress: 68, color: "violet", updated: "51 solved this month" },
  { name: "Applications", type: "Job search", progress: 42, color: "blue", updated: "8 active applications" },
  { name: "Portfolio resume", type: "Resume storage", progress: 86, color: "green", updated: "Last edited 2d ago" },
];

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState(demoDashboard);

  useEffect(() => {
    getCurrentUser()
      .then(({ user: currentUser }) => setUser(currentUser))
      .catch(() => navigate("/", { replace: true }));
  }, [navigate]);

  useEffect(() => {
    getDashboardData().then(setDashboard);
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    navigate("/", { replace: true });
  };

  if (!user) {
    return <div className="home-loading" aria-label="Loading workspace" />;
  }

  const firstName = user.name.split(" ")[0];
  const initials = user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <main className="home-shell">
      <aside className="home-sidebar">
        <a className="home-brand" href="/home" aria-label="DevTrack home"><span className="home-brand-mark">D</span><span>DevTrack</span></a>
        <nav className="home-nav" aria-label="Workspace navigation">
          <a className="home-nav-item active" href="#overview"><span className="nav-glyph">⌂</span>Overview</a>
          <a className="home-nav-item" href="#projects"><span className="nav-glyph">◈</span>Projects</a>
          <a className="home-nav-item" href="#goals"><span className="nav-glyph">◎</span>Goals</a>
          <a className="home-nav-item" href="#activity"><span className="nav-glyph">◷</span>Activity</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-beta"><span className="status-dot" />Private beta</div>
          <button type="button" className="sidebar-logout" onClick={handleLogout}>↪ <span>Log out</span></button>
        </div>
      </aside>

      <section className="home-main">
        <header className="home-topbar"><div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Overview</strong></div><div className="home-user-menu"><span className="home-user-email">{user.email}</span><button type="button" className="user-avatar" onClick={handleLogout} title="Log out">{initials}</button></div></header>
        <div className="home-content" id="overview">
          <section className="overview-hero reveal-one"><div className="overview-copy"><p className="home-eyebrow">Thursday, September 10, 2026 <span className="live-pulse" /> Live workspace</p><h1>Good morning, {firstName}<span className="accent-dot">.</span></h1><p className="home-intro-copy">Small reps become a body of work.</p></div><div className="career-signal"><div><span className="signal-label">Career signal</span><strong>7.8</strong><span className="signal-scale">/ 10</span></div><span className="signal-change">↗ 0.8 this month</span></div></section>
          <section className="career-pulse reveal-two" aria-label="Career pulse">
            <div className="pulse-score"><div className="pulse-ring"><div><strong>7.8</strong><span>career signal</span></div></div><p>Moving in the right direction.</p></div>
            <div className="pulse-runway"><div className="pulse-heading"><div><span className="section-kicker">Career pulse</span><h2>Small reps, visible progress.</h2><p>A quiet snapshot of the work logged across your connected sources.</p></div><span className="sync-status"><i /> Synced just now</span></div><div className="runway-list"><div className="runway-item"><span className="runway-icon violet">⌁</span><div><strong>DSA practice</strong><p>3 problems solved <span>·</span> Today</p></div><em>+3</em></div><div className="runway-item"><span className="runway-icon blue">↗</span><div><strong>Applications</strong><p>2 new applications <span>·</span> This week</p></div><em>+2</em></div><div className="runway-item"><span className="runway-icon green">↗</span><div><strong>Resume library</strong><p>Primary resume is ready to send</p></div><em>Ready</em></div></div></div>
          </section>
          <section className="metric-strip reveal-three" aria-label="Workspace metrics">{dashboard.metrics.map((metric) => <article key={metric.label}><span className="metric-label">{metric.label}</span><strong>{metric.value}<span>{metric.suffix}</span></strong><span className={`metric-change ${metric.positive ? "positive" : ""}`}>{metric.change}</span></article>)}</section>

          <div className="home-grid reveal-four">
            <section className="dashboard-section projects-section" id="projects"><div className="section-heading"><div><span className="section-kicker">Your sources</span><h2>Connected work</h2></div><button type="button" className="quiet-action">Manage <span>→</span></button></div><div className="project-list">{projects.map((project) => <article className="project-row" key={project.name}><div className={`project-mark ${project.color}`} /><div className="project-info"><h3>{project.name}</h3><p>{project.type} <span>·</span> {project.updated}</p></div><div className="project-progress"><div className="progress-line"><span className={project.color} style={{ width: `${project.progress}%` }} /></div><strong>{project.progress}%</strong></div><button type="button" className="row-more" aria-label={`More options for ${project.name}`}>•••</button></article>)}</div><button type="button" className="connect-source">＋ Connect a platform</button></section>
            <section className="dashboard-section goals-section" id="goals"><div className="section-heading"><div><span className="section-kicker">Next actions</span><h2>Today&apos;s focus</h2></div><span className="focus-count">2 / 4</span></div><div className="focus-list"><label className="focus-item complete"><input type="checkbox" defaultChecked /><span className="custom-check">✓</span><span>Outline case study</span></label><label className="focus-item"><input type="checkbox" /><span className="custom-check" /><span>Review system design notes</span></label><label className="focus-item"><input type="checkbox" /><span className="custom-check" /><span>Submit open source PR</span></label><label className="focus-item complete"><input type="checkbox" defaultChecked /><span className="custom-check">✓</span><span>30 min deep work</span></label></div><button type="button" className="add-focus">＋ Add a focus item</button></section>
          </div>

          <section className="dashboard-section activity-section reveal-four" id="activity"><div className="section-heading"><div><span className="section-kicker">Storage</span><h2>Resume library</h2></div><button type="button" className="quiet-action">Open library <span>→</span></button></div><div className="resume-row"><div className="resume-file-mark">PDF</div><div><strong>Jai_Dhuria_Product_Engineer.pdf</strong><p>Updated 2 days ago <span>·</span> 2.4 MB</p></div><span className="resume-status">Primary</span><button type="button" className="row-more" aria-label="More resume options">•••</button></div><div className="resume-row"><div className="resume-file-mark muted-file">PDF</div><div><strong>Jai_Dhuria_Frontend.pdf</strong><p>Updated 18 days ago <span>·</span> 2.1 MB</p></div><span className="resume-status archived">Archived</span><button type="button" className="row-more" aria-label="More resume options">•••</button></div><button type="button" className="add-focus">＋ Upload a resume</button></section>
        </div>
      </section>
    </main>
  );
};

export default Home;