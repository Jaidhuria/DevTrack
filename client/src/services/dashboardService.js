import { getISTLiveInfo } from "../utils/istDate";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const demoDashboard = {
  ist: getISTLiveInfo(),
  profiles: [
    {
      platform: "leetcode",
      handle: "demo_coder",
      status: "connected",
      stats: {
        handle: "demo_coder",
        solved: 486,
        easy: 142,
        medium: 268,
        hard: 76,
        ranking: 34120,
        contestRating: 1845,
        attendedContests: 18,
      },
    },
    {
      platform: "codeforces",
      handle: "demo_master",
      status: "connected",
      stats: {
        handle: "demo_master",
        rating: 1680,
        maxRating: 1745,
        rank: "expert",
        maxRank: "expert",
        solved: 312,
        contestsCount: 24,
        topTags: [
          { tag: "implementation", count: 86 },
          { tag: "math", count: 64 },
          { tag: "dp", count: 52 },
          { tag: "greedy", count: 43 },
          { tag: "graphs", count: 38 },
          { tag: "strings", count: 29 },
        ],
      },
    },
    {
      platform: "atcoder",
      handle: "demo_atc",
      status: "connected",
      stats: {
        handle: "demo_atc",
        rating: 1240,
        highestRating: 1310,
        contestsCount: 16,
        solved: 180,
      },
    },
  ],
  metrics: {
    totalSolved: 978,
    connectedPlatforms: 3,
    totalPlatforms: 3,
    currentStreak: 7,
    longestStreak: 21,
    totalActiveDays: 142,
    totalSubmissions: 1240,
    todaySubmissions: 4,
    thisMonthSubmissions: 38,
  },
  calendar: {},
  recentSubmissions: [
    {
      id: "demo-1",
      platform: "leetcode",
      title: "Course Schedule II",
      difficulty: "Medium",
      status: "Accepted",
      timestamp: Date.now() - 3600000 * 2,
      url: "https://leetcode.com",
    },
    {
      id: "demo-2",
      platform: "codeforces",
      title: "Array and Operations",
      difficulty: "Rating 1300",
      status: "Accepted",
      timestamp: Date.now() - 3600000 * 6,
      url: "https://codeforces.com",
    },
    {
      id: "demo-3",
      platform: "atcoder",
      title: "abc320_c",
      difficulty: "AC",
      status: "Accepted",
      timestamp: Date.now() - 3600000 * 28,
      url: "https://atcoder.jp",
    },
  ],
};

export const getDashboardData = async ({ forceSync = false } = {}) => {
  try {
    const url = forceSync ? `${API_URL}/dashboard?forceSync=true` : `${API_URL}/dashboard`;
    const response = await fetch(url, {
      credentials: "include",
    });
    if (!response.ok) return demoDashboard;
    const data = await response.json();
    return data;
  } catch {
    return demoDashboard;
  }
};

export const updateProfiles = async (profiles) => {
  const response = await fetch(`${API_URL}/dashboard/profiles`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ profiles }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.message || "Failed to update profiles");
  }

  return response.json();
};

export const verifyHandle = async (platform, handle) => {
  const response = await fetch(`${API_URL}/dashboard/verify-handle`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify({ platform, handle }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Could not verify profile");
  }

  return data;
};