/**
 * Adherence Calculation Utilities
 * Functions for calculating dosing adherence metrics
 */

/**
 * Helper to normalize a date to start of day (midnight)
 * @param {Date|string} date - Date to normalize
 * @returns {Date} Date at midnight
 */
function normalizeToDay(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Helper to get all days between two dates
 * @param {Date} startDate
 * @param {Date} endDate
 * @returns {Date[]} Array of dates
 */
function getDaysBetween(startDate, endDate) {
  const days = [];
  const current = normalizeToDay(startDate);
  const end = normalizeToDay(endDate);

  while (current <= end) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  return days;
}

/**
 * Calculate adherence rate as percentage of completed vs scheduled doses
 * @param {Array} doses - Array of dose records with scheduled_at and completed_at
 * @param {Date|string} startDate - Start of period
 * @param {Date|string} endDate - End of period
 * @returns {number} Adherence rate as percentage (0-100)
 */
export function calculateAdherenceRate(doses, startDate, endDate) {
  if (!doses || doses.length === 0) return 0;

  const start = normalizeToDay(startDate);
  const end = normalizeToDay(endDate);
  const now = normalizeToDay(new Date());

  // Don't count future dates
  const effectiveEnd = end > now ? now : end;

  // Filter doses in the date range
  const dosesInRange = doses.filter((dose) => {
    const doseDate = normalizeToDay(dose.scheduled_at || dose.created_at);
    return doseDate >= start && doseDate <= effectiveEnd;
  });

  if (dosesInRange.length === 0) return 0;

  // Count completed doses (has completed_at)
  const completedDoses = dosesInRange.filter(
    (dose) => dose.completed_at !== null
  );

  return Math.round((completedDoses.length / dosesInRange.length) * 100);
}

/**
 * Calculate current consecutive day streak
 * @param {Array} doses - Array of dose records
 * @returns {number} Current streak in days
 */
export function calculateCurrentStreak(doses) {
  if (!doses || doses.length === 0) return 0;

  // Get only completed doses
  const completedDoses = doses.filter((dose) => dose.completed_at !== null);
  if (completedDoses.length === 0) return 0;

  // Group completed doses by day
  const dosesByDay = new Map();
  completedDoses.forEach((dose) => {
    const day = normalizeToDay(dose.completed_at).toISOString();
    if (!dosesByDay.has(day)) {
      dosesByDay.set(day, []);
    }
    dosesByDay.get(day).push(dose);
  });

  // Start from today and count backwards
  let streak = 0;
  const today = normalizeToDay(new Date());
  let currentDay = new Date(today);

  // Check today first
  if (!dosesByDay.has(currentDay.toISOString())) {
    // If no doses today, check if there were doses yesterday
    // (user might not have taken today's dose yet)
    currentDay.setDate(currentDay.getDate() - 1);
    if (!dosesByDay.has(currentDay.toISOString())) {
      return 0;
    }
  }

  // Count consecutive days with completed doses
  while (dosesByDay.has(currentDay.toISOString())) {
    streak++;
    currentDay.setDate(currentDay.getDate() - 1);
  }

  return streak;
}

/**
 * Calculate the longest streak in dose history
 * @param {Array} doses - Array of dose records
 * @returns {number} Longest streak in days
 */
export function calculateLongestStreak(doses) {
  if (!doses || doses.length === 0) return 0;

  // Get only completed doses
  const completedDoses = doses.filter((dose) => dose.completed_at !== null);
  if (completedDoses.length === 0) return 0;

  // Get unique days with doses
  const daysWithDoses = new Set(
    completedDoses.map((dose) =>
      normalizeToDay(dose.completed_at).toISOString()
    )
  );

  // Sort days chronologically
  const sortedDays = Array.from(daysWithDoses)
    .map((d) => new Date(d))
    .sort((a, b) => a - b);

  if (sortedDays.length === 0) return 0;
  if (sortedDays.length === 1) return 1;

  let longestStreak = 1;
  let currentStreak = 1;

  for (let i = 1; i < sortedDays.length; i++) {
    const prevDay = sortedDays[i - 1];
    const currDay = sortedDays[i];

    // Check if consecutive days (1 day difference)
    const diffDays = Math.round(
      (currDay - prevDay) / (1000 * 60 * 60 * 24)
    );

    if (diffDays === 1) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else {
      currentStreak = 1;
    }
  }

  return longestStreak;
}

/**
 * Get list of missed/incomplete doses in a date range
 * @param {Array} doses - Array of dose records
 * @param {Date|string} startDate - Start of period
 * @param {Date|string} endDate - End of period
 * @returns {Array} Array of missed dose records
 */
export function getMissedDoses(doses, startDate, endDate) {
  if (!doses || doses.length === 0) return [];

  const start = normalizeToDay(startDate);
  const end = normalizeToDay(endDate);
  const now = normalizeToDay(new Date());

  // Don't count future dates as missed
  const effectiveEnd = end > now ? now : end;

  // Filter doses in range that are not completed
  return doses.filter((dose) => {
    const doseDate = normalizeToDay(dose.scheduled_at || dose.created_at);
    const isInRange = doseDate >= start && doseDate <= effectiveEnd;
    const isMissed = dose.completed_at === null;

    return isInRange && isMissed;
  });
}

/**
 * Get total number of completed doses
 * @param {Array} doses - Array of dose records
 * @returns {number} Total completed doses
 */
export function getTotalCompletedDoses(doses) {
  if (!doses || doses.length === 0) return 0;
  return doses.filter((dose) => dose.completed_at !== null).length;
}

/**
 * Get adherence for the current week (last 7 days)
 * @param {Array} doses - Array of dose records
 * @returns {number} Adherence rate as percentage
 */
export function getWeeklyAdherence(doses) {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 6); // Last 7 days including today

  return calculateAdherenceRate(doses, startDate, endDate);
}

/**
 * Get adherence data for last N weeks
 * @param {Array} doses - Array of dose records
 * @param {number} weeks - Number of weeks to include
 * @returns {Array} Array of { weekStart, weekEnd, adherence }
 */
export function getWeeklyAdherenceTrend(doses, weeks = 12) {
  const trend = [];
  const today = normalizeToDay(new Date());

  for (let i = weeks - 1; i >= 0; i--) {
    const weekEnd = new Date(today);
    weekEnd.setDate(weekEnd.getDate() - i * 7);

    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 6);

    trend.push({
      weekStart: weekStart.toISOString(),
      weekEnd: weekEnd.toISOString(),
      weekLabel: weekStart.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      adherence: calculateAdherenceRate(doses, weekStart, weekEnd),
    });
  }

  return trend;
}

/**
 * Get daily adherence data for last N days (for heatmap)
 * @param {Array} doses - Array of dose records
 * @param {number} days - Number of days to include
 * @returns {Array} Array of { date, hasCompletedDose, completedCount, scheduledCount }
 */
export function getDailyAdherenceHeatmap(doses, days = 90) {
  const heatmap = [];
  const today = normalizeToDay(new Date());

  // Create a map of completed doses by day
  const completedByDay = new Map();
  const scheduledByDay = new Map();

  doses.forEach((dose) => {
    const scheduled = dose.scheduled_at || dose.created_at;
    const scheduledDay = normalizeToDay(scheduled).toISOString();

    if (!scheduledByDay.has(scheduledDay)) {
      scheduledByDay.set(scheduledDay, 0);
    }
    scheduledByDay.set(scheduledDay, scheduledByDay.get(scheduledDay) + 1);

    if (dose.completed_at) {
      const completedDay = normalizeToDay(dose.completed_at).toISOString();
      if (!completedByDay.has(completedDay)) {
        completedByDay.set(completedDay, 0);
      }
      completedByDay.set(completedDay, completedByDay.get(completedDay) + 1);
    }
  });

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateKey = date.toISOString();

    const completed = completedByDay.get(dateKey) || 0;
    const scheduled = scheduledByDay.get(dateKey) || 0;

    heatmap.push({
      date: dateKey,
      dateFormatted: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      }),
      dayOfWeek: date.getDay(),
      completedCount: completed,
      scheduledCount: scheduled,
      adherence: scheduled > 0 ? Math.round((completed / scheduled) * 100) : null,
    });
  }

  return heatmap;
}
