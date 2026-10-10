const User = require("../models/User");
const { getProfiles, fetchProfile, platformUrls } = require("../services/profileService");
const { getISTNow } = require("../utils/istDate");

const supportedPlatforms = Object.keys(platformUrls);
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes cache TTL
const UPSTREAM_RETRY_TTL_MS = 60 * 1000;

const getDashboard = async (req, res) => {
  const forceSync = req.query.forceSync === "true";
  const user = await User.findById(req.userId)
    .select("codingProfiles cachedDashboard lastSyncedAt")
    .lean();

  if (!user) return res.status(401).json({ message: "User no longer exists" });

  const profiles = user.codingProfiles || [];
  if (profiles.length === 0) {
    const defaultData = await getProfiles([]);
    return res.json({ ...defaultData, isCached: false });
  }

  // Cloud cache check: If cache exists, not expired, and not forced, return in < 20ms!
  const hasCachedUpstreamFailure = user.cachedDashboard?.profiles?.some(
    (profile) =>
      profile.status === "error" &&
      /^Upstream returned \d{3}/i.test(profile.message || "")
  );
  const cacheTtl = hasCachedUpstreamFailure ? UPSTREAM_RETRY_TTL_MS : CACHE_TTL_MS;
  const isCacheFresh =
    user.cachedDashboard &&
    user.lastSyncedAt &&
    Date.now() - new Date(user.lastSyncedAt).getTime() < cacheTtl;

  if (isCacheFresh && !forceSync) {
    // Refresh live IST clock in cached response
    return res.json({
      ...user.cachedDashboard,
      ist: getISTNow(),
      isCached: true,
      lastSyncedAt: user.lastSyncedAt,
    });
  }

  // Otherwise, perform cloud fetch across public APIs
  try {
    const dashboardData = await getProfiles(profiles);
    const now = new Date();

    // Cache the fresh response on the user document
    await User.findByIdAndUpdate(req.userId, {
      cachedDashboard: dashboardData,
      lastSyncedAt: now,
    });

    return res.json({
      ...dashboardData,
      isCached: false,
      lastSyncedAt: now,
    });
  } catch (error) {
    // If upstream fetch failed but we have previous cached data, return fallback cache
    if (user.cachedDashboard) {
      return res.json({
        ...user.cachedDashboard,
        ist: getISTNow(),
        isCached: true,
        lastSyncedAt: user.lastSyncedAt,
        syncWarning: "Upstream sync failed; showing cached data",
      });
    }
    throw error;
  }
};

const updateProfiles = async (req, res) => {
  const profiles = req.body.profiles;
  if (!Array.isArray(profiles)) {
    return res.status(400).json({ message: "profiles must be an array" });
  }

  const normalized = profiles.map((profile) => ({
    platform: String(profile.platform || "").toLowerCase().trim(),
    handle: String(profile.handle || "").trim(),
    url: String(profile.url || "").trim(),
    enabled: profile.enabled !== false,
  }));

  if (
    normalized.some(
      (profile) =>
        !supportedPlatforms.includes(profile.platform) ||
        !profile.handle ||
        profile.handle.length > 100
    )
  ) {
    return res.status(400).json({ message: "Each profile needs a supported platform and a valid handle" });
  }

  const uniquePlatforms = new Set(normalized.map((profile) => profile.platform));
  if (uniquePlatforms.size !== normalized.length) {
    return res.status(400).json({ message: "Only one profile per platform is supported" });
  }

  // Fetch fresh data for newly configured profiles
  const dashboardData = await getProfiles(normalized);
  const now = new Date();

  const user = await User.findByIdAndUpdate(
    req.userId,
    {
      codingProfiles: normalized,
      cachedDashboard: dashboardData,
      lastSyncedAt: now,
    },
    { new: true, runValidators: true }
  )
    .select("codingProfiles")
    .lean();

  if (!user) return res.status(401).json({ message: "User no longer exists" });

  return res.json({
    ...dashboardData,
    isCached: false,
    lastSyncedAt: now,
  });
};

const verifyHandle = async (req, res) => {
  const { platform, handle } = req.body;
  if (!platform || !handle) {
    return res.status(400).json({ message: "Platform and handle are required" });
  }

  const platformKey = String(platform).toLowerCase().trim();
  if (!supportedPlatforms.includes(platformKey)) {
    return res.status(400).json({ message: `Unsupported platform: ${platform}` });
  }

  try {
    const profile = await fetchProfile({ platform: platformKey, handle: String(handle).trim() });
    if (profile.status === "connected") {
      return res.json({ valid: true, profile });
    } else {
      return res.status(404).json({ valid: false, message: profile.message || "Profile not found" });
    }
  } catch (error) {
    return res.status(404).json({ valid: false, message: error.message || "Could not verify handle" });
  }
};

module.exports = { getDashboard, updateProfiles, verifyHandle };