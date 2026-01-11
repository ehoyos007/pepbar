/**
 * Achievement Checker Utilities
 * Functions for checking and unlocking achievements
 */

import { supabase } from '../lib/supabase';
import { calculateCurrentStreak, getTotalCompletedDoses } from './adherenceCalculations';

/**
 * Fetch all achievement definitions
 * @returns {Promise<Array>} Array of achievement definitions
 */
export async function getAchievementDefinitions() {
  const { data, error } = await supabase
    .from('achievement_definitions')
    .select('*')
    .order('category')
    .order('criteria_value');

  if (error) {
    console.error('Error fetching achievement definitions:', error);
    return [];
  }
  return data || [];
}

/**
 * Fetch user's unlocked achievements
 * @param {string} userId - User ID
 * @returns {Promise<Array>} Array of unlocked achievements
 */
export async function getUnlockedAchievements(userId) {
  if (!userId) return [];

  const { data, error } = await supabase
    .from('user_achievements')
    .select('*, achievement_definitions(*)')
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: false });

  if (error) {
    console.error('Error fetching user achievements:', error);
    return [];
  }
  return data || [];
}

/**
 * Unlock an achievement for a user
 * @param {string} userId - User ID
 * @param {string} achievementId - Achievement definition ID
 * @returns {Promise<Object|null>} The unlocked achievement or null
 */
export async function unlockAchievement(userId, achievementId) {
  if (!userId || !achievementId) return null;

  // Check if already unlocked
  const { data: existing } = await supabase
    .from('user_achievements')
    .select('id')
    .eq('user_id', userId)
    .eq('achievement_id', achievementId)
    .single();

  if (existing) return null; // Already unlocked

  // Insert new unlock
  const { data, error } = await supabase
    .from('user_achievements')
    .insert({
      user_id: userId,
      achievement_id: achievementId,
      unlocked_at: new Date().toISOString(),
    })
    .select('*, achievement_definitions(*)')
    .single();

  if (error) {
    console.error('Error unlocking achievement:', error);
    return null;
  }

  return data;
}

/**
 * Get progress toward a specific achievement
 * @param {string} achievementId - Achievement ID
 * @param {Object} stats - User stats { streak, totalDoses, photos, bloodPanels }
 * @returns {Object} { current, target, percentage }
 */
export function getAchievementProgress(achievementId, stats) {
  const progressMap = {
    // Streak achievements
    week_warrior: { current: stats.streak || 0, target: 7 },
    month_master: { current: stats.streak || 0, target: 30 },
    century_club: { current: stats.streak || 0, target: 100 },

    // Dose achievements
    first_dose: { current: stats.totalDoses || 0, target: 1 },
    dedicated: { current: stats.totalDoses || 0, target: 50 },
    committed: { current: stats.totalDoses || 0, target: 100 },
    veteran: { current: stats.totalDoses || 0, target: 500 },

    // Tracking achievements
    documenter: { current: stats.photos || 0, target: 10 },
    lab_rat: { current: stats.bloodPanels || 0, target: 5 },

    // Exploration achievements
    scholar: { current: stats.encyclopediaViews || 0, target: 10 },
    safety_first: { current: stats.interactionChecks || 0, target: 5 },
  };

  const progress = progressMap[achievementId] || { current: 0, target: 1 };
  return {
    ...progress,
    percentage: Math.min(100, Math.round((progress.current / progress.target) * 100)),
  };
}

/**
 * Check and unlock achievements based on current user stats
 * @param {string} userId - User ID
 * @param {Array} doses - User's dose records
 * @param {Object} extraStats - Additional stats { photos, bloodPanels, etc. }
 * @returns {Promise<Array>} Array of newly unlocked achievements
 */
export async function checkAchievements(userId, doses = [], extraStats = {}) {
  if (!userId) return [];

  // Calculate stats from doses
  const streak = calculateCurrentStreak(doses);
  const totalDoses = getTotalCompletedDoses(doses);

  const stats = {
    streak,
    totalDoses,
    photos: extraStats.photos || 0,
    bloodPanels: extraStats.bloodPanels || 0,
    encyclopediaViews: extraStats.encyclopediaViews || 0,
    interactionChecks: extraStats.interactionChecks || 0,
  };

  // Get all definitions and already unlocked achievements
  const [definitions, unlocked] = await Promise.all([
    getAchievementDefinitions(),
    getUnlockedAchievements(userId),
  ]);

  const unlockedIds = new Set(unlocked.map((a) => a.achievement_id));
  const newlyUnlocked = [];

  // Check each achievement
  for (const def of definitions) {
    if (unlockedIds.has(def.id)) continue; // Already unlocked

    const progress = getAchievementProgress(def.id, stats);

    if (progress.current >= progress.target) {
      // Unlock this achievement
      const result = await unlockAchievement(userId, def.id);
      if (result) {
        newlyUnlocked.push(result);
      }
    }
  }

  return newlyUnlocked;
}

/**
 * Get all achievements with their unlock status and progress
 * @param {string} userId - User ID
 * @param {Object} stats - User stats
 * @returns {Promise<Array>} Array of achievements with status
 */
export async function getAllAchievementsWithStatus(userId, stats) {
  const [definitions, unlocked] = await Promise.all([
    getAchievementDefinitions(),
    userId ? getUnlockedAchievements(userId) : [],
  ]);

  const unlockedMap = new Map(
    unlocked.map((a) => [a.achievement_id, a])
  );

  return definitions.map((def) => {
    const userAchievement = unlockedMap.get(def.id);
    const progress = getAchievementProgress(def.id, stats);

    return {
      ...def,
      isUnlocked: !!userAchievement,
      unlockedAt: userAchievement?.unlocked_at || null,
      progress,
    };
  });
}
