export const IST_TIMEZONE = "Asia/Kolkata";

/**
 * Normalize timestamp/date to Date instance.
 */
export function normalizeDate(input) {
  if (!input) return new Date();
  if (input instanceof Date) return input;
  if (typeof input === "number") {
    return input < 10000000000 ? new Date(input * 1000) : new Date(input);
  }
  const parsed = new Date(input);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Returns YYYY-MM-DD in IST.
 */
export function toISTDateString(input) {
  const date = normalizeDate(input);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Returns formatted IST live info.
 */
export function getISTLiveInfo() {
  const now = new Date();
  const dateStr = toISTDateString(now);

  const timeStr = new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(now);

  const shortTimeStr = new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(now);

  const formattedLong = new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIMEZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(now);

  const hour = parseInt(
    new Intl.DateTimeFormat("en-US", {
      timeZone: IST_TIMEZONE,
      hour: "numeric",
      hourCycle: "h23",
    }).format(now),
    10
  );

  let greeting = "Working late";
  if (hour >= 5 && hour < 12) {
    greeting = "Good morning";
  } else if (hour >= 12 && hour < 17) {
    greeting = "Good afternoon";
  } else if (hour >= 17 && hour < 22) {
    greeting = "Good evening";
  }

  return {
    dateStr,
    timeStr,
    shortTimeStr,
    formattedLong,
    hour,
    greeting,
    timeZone: IST_TIMEZONE,
  };
}

/**
 * Format a timestamp into relative or readable IST date.
 */
export function formatISTRelative(timestamp) {
  if (!timestamp) return "Unknown";
  const date = normalizeDate(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);

  if (diffSec < 60) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHours < 24) {
    const todayIST = toISTDateString(now);
    const itemIST = toISTDateString(date);
    const timeStr = new Intl.DateTimeFormat("en-US", {
      timeZone: IST_TIMEZONE,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(date);

    if (todayIST === itemIST) {
      return `Today at ${timeStr} IST`;
    }
    return `Yesterday at ${timeStr} IST`;
  }

  const days = Math.floor(diffHours / 24);
  if (days < 7) return `${days}d ago`;

  return new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIMEZONE,
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  }).format(date);
}

/**
 * Formats a YYYY-MM-DD string into a nice readable format e.g. "Mon, 14 Sep 2026".
 */
export function formatReadableDateStr(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
