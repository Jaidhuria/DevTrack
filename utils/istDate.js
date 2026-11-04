const IST_TIMEZONE = "Asia/Kolkata";

/**
 * Normalizes input (Date, ISO string, or Unix timestamp in seconds or ms) into a valid Date object.
 */
function normalizeDate(input) {
  if (!input) return new Date();
  if (input instanceof Date) return input;
  if (typeof input === "number") {
    // Check if timestamp is in seconds (e.g. < 10000000000)
    return input < 10000000000 ? new Date(input * 1000) : new Date(input);
  }
  const parsed = new Date(input);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Returns date string in YYYY-MM-DD in IST.
 */
function toISTDateString(input) {
  const date = normalizeDate(input);
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date); // outputs "YYYY-MM-DD"
}

/**
 * Returns details about current IST time, formatted date, and greeting.
 */
function getISTNow() {
  const now = new Date();
  const dateStr = toISTDateString(now);

  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const timeStr = timeFormatter.format(now);

  const longDateFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIMEZONE,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const formattedLong = longDateFormatter.format(now);

  const hourFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIMEZONE,
    hour: "numeric",
    hourCycle: "h23",
  });
  const hour = parseInt(hourFormatter.format(now), 10);

  let greeting = "Working late";
  if (hour >= 5 && hour < 12) {
    greeting = "Good morning";
  } else if (hour >= 12 && hour < 17) {
    greeting = "Good afternoon";
  } else if (hour >= 17 && hour < 22) {
    greeting = "Good evening";
  }

  return {
    iso: now.toISOString(),
    dateStr,
    timeStr,
    formattedLong,
    hour,
    greeting,
    timeZone: IST_TIMEZONE,
  };
}

/**
 * Helper to add or subtract days in YYYY-MM-DD format.
 */
function shiftDateStr(dateStr, offsetDays) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const d = new Date(Date.UTC(year, month - 1, day));
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

/**
 * Calculates current streak, longest streak, active days, and counts based on IST calendar map.
 * @param {Record<string, number>} activityMap - Map of YYYY-MM-DD -> total count
 * @param {string} [customTodayStr] - Optional YYYY-MM-DD for today in IST
 */
function calculateStreaks(activityMap = {}, customTodayStr) {
  const todayStr = customTodayStr || toISTDateString(new Date());
  const yesterdayStr = shiftDateStr(todayStr, -1);

  // 1. Current Streak calculation
  let currentStreak = 0;
  let checkDate = null;

  if ((activityMap[todayStr] || 0) > 0) {
    currentStreak = 1;
    checkDate = shiftDateStr(todayStr, -1);
  } else if ((activityMap[yesterdayStr] || 0) > 0) {
    // Today hasn't had submissions yet, but streak is preserved from yesterday!
    currentStreak = 1;
    checkDate = shiftDateStr(yesterdayStr, -1);
  }

  while (checkDate && (activityMap[checkDate] || 0) > 0) {
    currentStreak++;
    checkDate = shiftDateStr(checkDate, -1);
  }

  // 2. Longest Streak calculation & Totals over the past 365 days
  let longestStreak = 0;
  let tempStreak = 0;
  let totalActiveDays = 0;
  let totalSubmissions = 0;
  let thisMonthSubmissions = 0;
  const currentMonthPrefix = todayStr.slice(0, 7); // "YYYY-MM"

  // Check 365 days up to today
  for (let i = 364; i >= 0; i--) {
    const dStr = shiftDateStr(todayStr, -i);
    const count = activityMap[dStr] || 0;

    if (count > 0) {
      totalActiveDays++;
      totalSubmissions += count;
      tempStreak++;
      if (tempStreak > longestStreak) {
        longestStreak = tempStreak;
      }
    } else {
      tempStreak = 0;
    }

    if (dStr.startsWith(currentMonthPrefix)) {
      thisMonthSubmissions += count;
    }
  }

  return {
    currentStreak,
    longestStreak: Math.max(longestStreak, currentStreak),
    totalActiveDays,
    totalSubmissions,
    todaySubmissions: activityMap[todayStr] || 0,
    thisMonthSubmissions,
    todayStr,
  };
}

module.exports = {
  IST_TIMEZONE,
  toISTDateString,
  getISTNow,
  shiftDateStr,
  calculateStreaks,
};
