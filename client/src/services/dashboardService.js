const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const demoDashboard = {
  progress: [
    { day: "Mar 04", solved: 12, applications: 1 },
    { day: "Mar 07", solved: 18, applications: 2 },
    { day: "Mar 10", solved: 24, applications: 2 },
    { day: "Mar 13", solved: 31, applications: 3 },
    { day: "Mar 16", solved: 38, applications: 5 },
    { day: "Mar 19", solved: 43, applications: 6 },
    { day: "Mar 22", solved: 51, applications: 8 },
  ],
  metrics: [
    { label: "Problems solved", value: "51", change: "+18 this month", positive: true },
    { label: "Applications", value: "08", change: "02 interviews" },
    { label: "Resume versions", value: "03", change: "Latest · 2d ago" },
    { label: "Focus streak", value: "12", suffix: " days", change: "Personal best", positive: true },
  ],
};

export const getDashboardData = async () => {
  try {
    const response = await fetch(`${API_URL}/dashboard`, { credentials: "include" });
    if (!response.ok) return demoDashboard;
    return { ...demoDashboard, ...(await response.json()) };
  } catch {
    return demoDashboard;
  }
};