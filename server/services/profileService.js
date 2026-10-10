const { toISTDateString, getISTNow, calculateStreaks, shiftDateStr } = require("../utils/istDate");

const platformUrls = {
  codeforces: (handle) => `https://codeforces.com/profile/${encodeURIComponent(handle)}`,
  leetcode: (handle) => `https://leetcode.com/u/${encodeURIComponent(handle)}/`,
  atcoder: (handle) => `https://atcoder.jp/users/${encodeURIComponent(handle)}`,
  geeksforgeeks: (handle) => `https://www.geeksforgeeks.org/user/${encodeURIComponent(handle)}/`,
  takeuforward: (handle) => `https://takeuforward.org/profile/${encodeURIComponent(handle)}`,
  tuf: (handle) => `https://takeuforward.org/profile/${encodeURIComponent(handle)}`,
  codechef: (handle) => `https://www.codechef.com/users/${encodeURIComponent(handle)}`,
  github: (handle) => `https://github.com/${encodeURIComponent(handle)}`,
  hackerrank: (handle) => `https://www.hackerrank.com/profile/${encodeURIComponent(handle)}`,
  codingninjas: (handle) => `https://www.naukri.com/code360/profile/${encodeURIComponent(handle)}`,
  interviewbit: (handle) => `https://www.interviewbit.com/profile/${encodeURIComponent(handle)}`,
  kaggle: (handle) => `https://www.kaggle.com/${encodeURIComponent(handle)}`,
};

const fetchJson = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      "User-Agent": "DevTrack-Dashboard/1.0",
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(9000),
  });

  if (!response.ok) {
    const responseBody = await response.text();
    let upstreamMessage;

    try {
      const errorData = JSON.parse(responseBody);
      upstreamMessage = errorData.errors
        ?.map((error) => error.message)
        .filter(Boolean)
        .join("; ");
    } catch {
      // Non-JSON upstream responses are reported by status below.
    }

    throw new Error(
      upstreamMessage
        ? `Upstream returned ${response.status}: ${upstreamMessage}`
        : `Upstream returned ${response.status}`
    );
  }

  return response.json();
};

/**
 * Codeforces API Loader
 */
const fetchCodeforces = async (handle) => {
  const [userInfoData, userStatusData, userRatingData] = await Promise.allSettled([
    fetchJson(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`),
    fetchJson(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=1000`),
    fetchJson(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`),
  ]);

  if (userInfoData.status !== "fulfilled" || userInfoData.value.status !== "OK") {
    throw new Error("Codeforces handle not found");
  }

  const user = userInfoData.value.result?.[0];
  if (!user) throw new Error("Codeforces handle not found");

  const submissions = userStatusData.status === "fulfilled" && userStatusData.value.status === "OK"
    ? userStatusData.value.result || []
    : [];

  // Unique problems solved
  const uniqueSolvedSet = new Set();
  const activityMap = {}; // YYYY-MM-DD (IST) -> count
  const recentSubmissions = [];
  const ratingDistribution = { "800-1100": 0, "1200-1400": 0, "1500-1800": 0, "1900+": 0 };
  const tagsCount = {};

  for (const sub of submissions) {
    const isAccepted = sub.verdict === "OK";
    const istDate = toISTDateString(sub.creationTimeSeconds);

    if (isAccepted) {
      const problemKey = sub.problem
        ? `${sub.problem.contestId || ""}_${sub.problem.index || ""}_${sub.problem.name || ""}`
        : null;

      if (problemKey && !uniqueSolvedSet.has(problemKey)) {
        uniqueSolvedSet.add(problemKey);

        const r = sub.problem.rating;
        if (r) {
          if (r <= 1100) ratingDistribution["800-1100"]++;
          else if (r <= 1400) ratingDistribution["1200-1400"]++;
          else if (r <= 1800) ratingDistribution["1500-1800"]++;
          else ratingDistribution["1900+"]++;
        }

        if (Array.isArray(sub.problem.tags)) {
          for (const t of sub.problem.tags.slice(0, 3)) {
            tagsCount[t] = (tagsCount[t] || 0) + 1;
          }
        }
      }

      // Group into IST calendar
      activityMap[istDate] = (activityMap[istDate] || 0) + 1;

      if (recentSubmissions.length < 12) {
        recentSubmissions.push({
          id: `cf-${sub.id}`,
          platform: "codeforces",
          title: sub.problem ? sub.problem.name : "Problem",
          difficulty: sub.problem?.rating ? `Rating ${sub.problem.rating}` : "Unrated",
          tags: sub.problem?.tags || [],
          status: "Accepted",
          timestamp: sub.creationTimeSeconds * 1000,
          istDate,
          url: sub.problem?.contestId && sub.problem?.index
            ? `https://codeforces.com/contest/${sub.problem.contestId}/problem/${sub.problem.index}`
            : `https://codeforces.com/profile/${encodeURIComponent(handle)}`,
        });
      }
    }
  }

  const contestHistory = userRatingData.status === "fulfilled" && userRatingData.value.status === "OK"
    ? userRatingData.value.result || []
    : [];

  return {
    handle: user.handle,
    rating: user.rating ?? null,
    maxRating: user.maxRating ?? null,
    rank: user.rank ?? "unrated",
    maxRank: user.maxRank ?? "unrated",
    avatar: user.titlePhoto || user.avatar || null,
    contribution: user.contribution ?? 0,
    solved: uniqueSolvedSet.size,
    contestsCount: contestHistory.length,
    activityMap,
    recentSubmissions,
    ratingDistribution,
    topTags: Object.entries(tagsCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag, count]) => ({ tag, count })),
  };
};

/**
 * LeetCode GraphQL API Loader
 */
const fetchLeetCode = async (handle) => {
  const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        profile {
          ranking
          userAvatar
          realName
          countryName
        }
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
        }
        submissionCalendar
      }
      userContestRanking(username: $username) {
        rating
        globalRanking
        attendedContestsCount
        topPercentage
        badge {
          name
        }
      }
      recentAcSubmissionList(username: $username, limit: 12) {
        id
        title
        titleSlug
        timestamp
      }
    }
  `;

  const data = await fetchJson("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://leetcode.com",
      Referer: "https://leetcode.com",
    },
    body: JSON.stringify({
      query,
      variables: { username: handle },
    }),
  });

  if (Array.isArray(data.errors) && data.errors.length > 0) {
    const messages = data.errors
      .map((error) => error.message)
      .filter(Boolean)
      .join("; ");
    throw new Error(messages || "LeetCode returned a GraphQL error");
  }

  const matched = data.data?.matchedUser;
  if (!matched) {
    throw new Error("LeetCode handle not found");
  }

  const acStats = matched.submitStatsGlobal?.acSubmissionNum || [];
  const getCount = (diff) => acStats.find((item) => item.difficulty === diff)?.count ?? 0;
  const getSubmissions = (diff) => acStats.find((item) => item.difficulty === diff)?.submissions ?? 0;

  const solved = getCount("All");
  const easy = getCount("Easy");
  const medium = getCount("Medium");
  const hard = getCount("Hard");

  // Parse submission calendar and convert keys to IST
  const activityMap = {};
  if (matched.submissionCalendar) {
    try {
      const rawCalendar = JSON.parse(matched.submissionCalendar);
      for (const [timestampSec, count] of Object.entries(rawCalendar)) {
        const istDate = toISTDateString(Number(timestampSec));
        activityMap[istDate] = (activityMap[istDate] || 0) + Number(count);
      }
    } catch {
      // calendar parsing fallback
    }
  }

  const contest = data.data?.userContestRanking;
  const recentSubmissions = (data.data?.recentAcSubmissionList || []).map((sub) => {
    const ts = Number(sub.timestamp) * 1000;
    return {
      id: `lc-${sub.id}`,
      platform: "leetcode",
      title: sub.title,
      difficulty: "Solved",
      status: "Accepted",
      timestamp: ts,
      istDate: toISTDateString(ts),
      url: `https://leetcode.com/problems/${sub.titleSlug}/`,
    };
  });

  return {
    handle: matched.username,
    solved,
    easy,
    medium,
    hard,
    totalSubmissions: getSubmissions("All"),
    ranking: matched.profile?.ranking ?? null,
    avatar: matched.profile?.userAvatar ?? null,
    contestRating: contest?.rating ? Math.round(contest.rating) : null,
    contestRanking: contest?.globalRanking ?? null,
    attendedContests: contest?.attendedContestsCount ?? 0,
    topPercentage: contest?.topPercentage ? Number(contest.topPercentage.toFixed(1)) : null,
    activityMap,
    recentSubmissions,
  };
};

/**
 * AtCoder API Loader (official history + Kenkoooo submissions)
 */
const fetchAtCoder = async (handle) => {
  const oneYearAgoSec = Math.floor(Date.now() / 1000) - 365 * 86400;

  const [historyResult, kenkooooSubResult] = await Promise.allSettled([
    fetchJson(`https://atcoder.jp/users/${encodeURIComponent(handle)}/history/json`),
    fetchJson(`https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions?user=${encodeURIComponent(handle)}&from_second=${oneYearAgoSec}`),
  ]);

  let ratings = [];
  let contestCount = 0;
  if (historyResult.status === "fulfilled" && Array.isArray(historyResult.value)) {
    ratings = historyResult.value.map((c) => c.NewRating).filter((r) => Number.isFinite(r));
    contestCount = historyResult.value.length;
  }

  const submissions = kenkooooSubResult.status === "fulfilled" && Array.isArray(kenkooooSubResult.value)
    ? kenkooooSubResult.value
    : [];

  const activityMap = {};
  const uniqueAC = new Set();
  const recentSubmissions = [];

  for (const sub of submissions) {
    if (sub.result === "AC") {
      uniqueAC.add(sub.problem_id);
      const istDate = toISTDateString(sub.epoch_second);
      activityMap[istDate] = (activityMap[istDate] || 0) + 1;

      if (recentSubmissions.length < 10) {
        recentSubmissions.push({
          id: `atc-${sub.id}`,
          platform: "atcoder",
          title: sub.problem_id,
          difficulty: "AC",
          status: "Accepted",
          timestamp: sub.epoch_second * 1000,
          istDate,
          url: `https://atcoder.jp/contests/${sub.contest_id}/tasks/${sub.problem_id}`,
        });
      }
    }
  }

  // If no history found and no submissions, user doesn't exist
  if (ratings.length === 0 && submissions.length === 0) {
    // Check if user page exists
    const checkRes = await fetch(`https://atcoder.jp/users/${encodeURIComponent(handle)}`, { method: "HEAD" });
    if (!checkRes.ok) throw new Error("AtCoder handle not found");
  }

  const currentRating = ratings.at(-1) ?? null;
  const highestRating = ratings.length ? Math.max(...ratings) : null;

  return {
    handle,
    rating: currentRating,
    highestRating,
    contestsCount: contestCount,
    solved: uniqueAC.size,
    activityMap,
    recentSubmissions,
  };
};

/**
 * GeeksforGeeks Profile Loader
 */
const fetchGeeksforGeeks = async (handle) => {
  const url = `https://www.geeksforgeeks.org/user/${encodeURIComponent(handle)}/`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    signal: AbortSignal.timeout(6000),
  });

  if (!res.ok) {
    throw new Error(`GeeksforGeeks returned ${res.status}`);
  }

  return {
    handle,
    profileUrl: url,
    verified: true,
    activityMap: {},
    recentSubmissions: [],
  };
};

/**
 * TakeUForward (TUF) Profile Loader
 */
const fetchTakeUForward = async (handle) => {
  const url = `https://takeuforward.org/profile/${encodeURIComponent(handle)}`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
    signal: AbortSignal.timeout(6000),
  });

  if (!res.ok) {
    throw new Error(`TakeUForward profile returned ${res.status}`);
  }

  const html = await res.text();
  const nameMatch = html.match(/"name":\s*"([^"]+)"/);
  const imgMatch = html.match(/"contentUrl":\s*"([^"]+)"/);

  return {
    handle,
    name: nameMatch ? nameMatch[1] : handle,
    avatar: imgMatch ? imgMatch[1] : null,
    profileUrl: url,
    verified: true,
    activityMap: {},
    recentSubmissions: [],
  };
};

/**
 * Generic Loader for supported platforms
 */
const fetchProfile = async (profile) => {
  const loaders = {
    codeforces: fetchCodeforces,
    leetcode: fetchLeetCode,
    atcoder: fetchAtCoder,
    geeksforgeeks: fetchGeeksforGeeks,
    takeuforward: fetchTakeUForward,
    tuf: fetchTakeUForward,
  };

  const platformKey = (profile.platform || "").toLowerCase();
  const url = profile.url || platformUrls[platformKey]?.(profile.handle) || null;
  const loader = loaders[platformKey];

  if (!loader) {
    return {
      ...profile,
      platform: platformKey,
      url,
      status: "connected",
      stats: { handle: profile.handle },
    };
  }

  try {
    const stats = await loader(profile.handle);
    return {
      ...profile,
      platform: platformKey,
      url,
      status: "connected",
      stats,
    };
  } catch (error) {
    return {
      ...profile,
      platform: platformKey,
      url,
      status: "error",
      stats: null,
      message: error.message,
    };
  }
};

/**
 * Builds aggregated dashboard data across all connected profiles in IST.
 */
const buildAggregatedDashboard = (profiles = []) => {
  const connected = profiles.filter((p) => p.status === "connected" && p.stats);

  // Total Solved Count
  let totalSolved = 0;
  for (const p of connected) {
    if (typeof p.stats.solved === "number") {
      totalSolved += p.stats.solved;
    }
  }

  // Combined Activity Map: YYYY-MM-DD (IST) -> { total, leetcode, codeforces, atcoder, other }
  const combinedMap = {};
  const totalCountByDate = {}; // YYYY-MM-DD -> total number

  // Generate 365 days window in IST
  const istInfo = getISTNow();
  const todayIST = istInfo.dateStr;

  for (let i = 364; i >= 0; i--) {
    const dateStr = shiftDateStr(todayIST, -i);
    combinedMap[dateStr] = {
      date: dateStr,
      total: 0,
      leetcode: 0,
      codeforces: 0,
      atcoder: 0,
      other: 0,
    };
    totalCountByDate[dateStr] = 0;
  }

  // Merge activity maps from connected profiles
  for (const p of connected) {
    const actMap = p.stats.activityMap || {};
    const platformKey = p.platform;

    for (const [dateStr, count] of Object.entries(actMap)) {
      if (!combinedMap[dateStr]) {
        combinedMap[dateStr] = {
          date: dateStr,
          total: 0,
          leetcode: 0,
          codeforces: 0,
          atcoder: 0,
          other: 0,
        };
      }

      const num = Number(count) || 0;
      combinedMap[dateStr].total += num;
      totalCountByDate[dateStr] = (totalCountByDate[dateStr] || 0) + num;

      if (platformKey === "leetcode") combinedMap[dateStr].leetcode += num;
      else if (platformKey === "codeforces") combinedMap[dateStr].codeforces += num;
      else if (platformKey === "atcoder") combinedMap[dateStr].atcoder += num;
      else combinedMap[dateStr].other += num;
    }
  }

  // Calculate streaks in IST
  const streakStats = calculateStreaks(totalCountByDate, todayIST);

  // Merge recent submissions across all platforms
  const allRecentSubmissions = [];
  for (const p of connected) {
    if (Array.isArray(p.stats.recentSubmissions)) {
      allRecentSubmissions.push(...p.stats.recentSubmissions);
    }
  }
  allRecentSubmissions.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  return {
    ist: istInfo,
    profiles,
    metrics: {
      totalSolved,
      connectedPlatforms: connected.length,
      totalPlatforms: profiles.length,
      currentStreak: streakStats.currentStreak,
      longestStreak: streakStats.longestStreak,
      totalActiveDays: streakStats.totalActiveDays,
      totalSubmissions: streakStats.totalSubmissions,
      todaySubmissions: streakStats.todaySubmissions,
      thisMonthSubmissions: streakStats.thisMonthSubmissions,
    },
    calendar: combinedMap,
    recentSubmissions: allRecentSubmissions.slice(0, 20),
  };
};

const getProfiles = async (profiles = []) => {
  const resolved = await Promise.all(
    profiles.filter((profile) => profile.enabled !== false).map(fetchProfile)
  );
  return buildAggregatedDashboard(resolved);
};

module.exports = {
  getProfiles,
  fetchProfile,
  platformUrls,
  buildAggregatedDashboard,
};