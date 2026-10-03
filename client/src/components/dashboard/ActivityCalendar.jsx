import { useState, useMemo } from "react";
import { formatReadableDateStr } from "../../utils/istDate";

const LEVEL_THRESHOLDS = [0, 1, 3, 5, 8];

const getLevel = (count) => {
  if (!count || count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 4) return 2;
  if (count <= 7) return 3;
  return 4;
};

const ActivityCalendar = ({ calendar = {}, metrics = {} }) => {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [hoveredDay, setHoveredDay] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  // Group calendar into weeks (52 weeks + remaining days)
  const weeks = useMemo(() => {
    const dates = Object.keys(calendar).sort();
    if (dates.length === 0) return [];

    // Organize into columns of 7 days (Sunday to Saturday)
    const weekList = [];
    let currentWeek = [];

    // Pad first week if first date is not Sunday
    const firstDateStr = dates[0];
    const [y, m, d] = firstDateStr.split("-").map(Number);
    const firstDayOfWeek = new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay();

    for (let i = 0; i < firstDayOfWeek; i++) {
      currentWeek.push(null);
    }

    for (const dateStr of dates) {
      const entry = calendar[dateStr] || { total: 0 };
      currentWeek.push({ date: dateStr, ...entry });

      if (currentWeek.length === 7) {
        weekList.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weekList.push(currentWeek);
    }

    return weekList;
  }, [calendar]);

  // Compute month headers
  const monthHeaders = useMemo(() => {
    const headers = [];
    let lastMonth = "";

    weeks.forEach((week, weekIdx) => {
      const validDay = week.find((day) => day && day.date);
      if (validDay) {
        const month = validDay.date.slice(5, 7);
        if (month !== lastMonth) {
          const monthName = new Date(
            2026,
            parseInt(month, 10) - 1,
            1
          ).toLocaleString("en-US", { month: "short" });
          headers.push({ weekIdx, name: monthName });
          lastMonth = month;
        }
      }
    });

    return headers;
  }, [weeks]);

  const getDayCount = (day) => {
    if (!day) return 0;
    if (selectedFilter === "leetcode") return day.leetcode || 0;
    if (selectedFilter === "codeforces") return day.codeforces || 0;
    if (selectedFilter === "atcoder") return day.atcoder || 0;
    return day.total || 0;
  };

  const activeDaysRate = metrics.totalActiveDays
    ? Math.round((metrics.totalActiveDays / 365) * 100)
    : 0;

  return (
    <section className="activity-calendar-card" id="calendar">
      <div className="calendar-header-strip">
        <div>
          <span className="section-kicker">Activity & Streak</span>
          <h2>Consistency Heatmap</h2>
          <p className="calendar-subtext">
            Day boundaries and streaks calculated strictly in Indian Standard Time (IST · UTC+5:30).
          </p>
        </div>

        <div className="calendar-filter-group">
          <button
            type="button"
            className={`filter-btn ${selectedFilter === "all" ? "active" : ""}`}
            onClick={() => setSelectedFilter("all")}
          >
            All Platforms
          </button>
          <button
            type="button"
            className={`filter-btn ${selectedFilter === "leetcode" ? "active" : ""}`}
            onClick={() => setSelectedFilter("leetcode")}
          >
            LeetCode
          </button>
          <button
            type="button"
            className={`filter-btn ${selectedFilter === "codeforces" ? "active" : ""}`}
            onClick={() => setSelectedFilter("codeforces")}
          >
            Codeforces
          </button>
          <button
            type="button"
            className={`filter-btn ${selectedFilter === "atcoder" ? "active" : ""}`}
            onClick={() => setSelectedFilter("atcoder")}
          >
            AtCoder
          </button>
        </div>
      </div>

      {/* Streak & Consistency Key Metrics */}
      <div className="calendar-kpi-row">
        <div className="calendar-kpi-pill">
          <span className="kpi-icon">🔥</span>
          <div>
            <strong>{metrics.currentStreak || 0} days</strong>
            <span>Current Streak (IST)</span>
          </div>
        </div>
        <div className="calendar-kpi-pill">
          <span className="kpi-icon">🏆</span>
          <div>
            <strong>{metrics.longestStreak || 0} days</strong>
            <span>Longest Streak</span>
          </div>
        </div>
        <div className="calendar-kpi-pill">
          <span className="kpi-icon">⚡</span>
          <div>
            <strong>{metrics.totalActiveDays || 0} days</strong>
            <span>Active Days ({activeDaysRate}% of year)</span>
          </div>
        </div>
        <div className="calendar-kpi-pill">
          <span className="kpi-icon">📅</span>
          <div>
            <strong>{metrics.thisMonthSubmissions || 0}</strong>
            <span>Solved This Month</span>
          </div>
        </div>
      </div>

      {/* The Heatmap Grid */}
      <div className="heatmap-container">
        <div className="heatmap-scroll-area">
          {/* Months header */}
          <div className="heatmap-month-row">
            <span className="weekday-spacer" />
            <div className="month-labels-container">
              {monthHeaders.map((m, idx) => (
                <span
                  key={idx}
                  className="month-label"
                  style={{ left: `${m.weekIdx * 15}px` }}
                >
                  {m.name}
                </span>
              ))}
            </div>
          </div>

          <div className="heatmap-body">
            {/* Weekday indicators */}
            <div className="heatmap-weekdays">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Weeks columns */}
            <div className="heatmap-weeks">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="heatmap-week-col">
                  {week.map((day, dIdx) => {
                    if (!day) {
                      return <div key={dIdx} className="heatmap-cell empty-slot" />;
                    }

                    const count = getDayCount(day);
                    const level = getLevel(count);
                    const isSelected = selectedDay?.date === day.date;

                    return (
                      <div
                        key={dIdx}
                        className={`heatmap-cell level-${level} ${isSelected ? "selected" : ""}`}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredDay({
                            ...day,
                            count,
                            x: rect.left + rect.width / 2,
                            y: rect.top - 8,
                          });
                        }}
                        onMouseLeave={() => setHoveredDay(null)}
                        onClick={() => setSelectedDay(day)}
                        role="button"
                        tabIndex={0}
                        aria-label={`${count} submissions on ${day.date}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="heatmap-footer">
          <span className="heatmap-timezone-badge">
            <i className="tz-dot" /> Timezone: IST (UTC+05:30)
          </span>

          <div className="heatmap-legend">
            <span>Less</span>
            <span className="legend-box level-0" />
            <span className="legend-box level-1" />
            <span className="legend-box level-2" />
            <span className="legend-box level-3" />
            <span className="legend-box level-4" />
            <span>More</span>
          </div>
        </div>
      </div>

      {/* Floating Hover Tooltip */}
      {hoveredDay && (
        <div
          className="heatmap-tooltip"
          style={{
            position: "fixed",
            left: `${hoveredDay.x}px`,
            top: `${hoveredDay.y}px`,
            transform: "translate(-50%, -100%)",
            pointerEvents: "none",
            zIndex: 100,
          }}
        >
          <strong>{formatReadableDateStr(hoveredDay.date)} (IST)</strong>
          <p>
            {hoveredDay.count === 1
              ? "1 problem solved"
              : `${hoveredDay.count || 0} problems solved`}
          </p>
          {(hoveredDay.leetcode > 0 ||
            hoveredDay.codeforces > 0 ||
            hoveredDay.atcoder > 0) && (
            <div className="tooltip-breakdown">
              {hoveredDay.leetcode > 0 && (
                <span className="pill-lc">LC: {hoveredDay.leetcode}</span>
              )}
              {hoveredDay.codeforces > 0 && (
                <span className="pill-cf">CF: {hoveredDay.codeforces}</span>
              )}
              {hoveredDay.atcoder > 0 && (
                <span className="pill-atc">AtCoder: {hoveredDay.atcoder}</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Selected Day Details drawer/card */}
      {selectedDay && (
        <div className="selected-day-banner">
          <div className="selected-day-content">
            <div className="day-title">
              <span className="calendar-glyph">📅</span>
              <strong>{formatReadableDateStr(selectedDay.date)} (IST)</strong>
              <em>
                {selectedDay.total === 1
                  ? "1 problem solved"
                  : `${selectedDay.total || 0} problems solved across platforms`}
              </em>
            </div>
            <div className="selected-day-tags">
              <span className="tag-pill lc">
                LeetCode: <strong>{selectedDay.leetcode || 0}</strong>
              </span>
              <span className="tag-pill cf">
                Codeforces: <strong>{selectedDay.codeforces || 0}</strong>
              </span>
              <span className="tag-pill atc">
                AtCoder: <strong>{selectedDay.atcoder || 0}</strong>
              </span>
            </div>
          </div>
          <button
            type="button"
            className="close-day-btn"
            onClick={() => setSelectedDay(null)}
          >
            ✕
          </button>
        </div>
      )}
    </section>
  );
};

export default ActivityCalendar;
