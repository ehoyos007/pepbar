import { createContext, useContext, useState, useCallback } from 'react';
import { AchievementUnlockModal } from '../components/shared/AchievementUnlockModal';
import { ToastContainer } from '../components/shared/Toast';
import { checkAchievements } from '../utils/achievementChecker';
import { useAuth } from './AuthContext';

const AchievementContext = createContext(null);

export function AchievementProvider({ children }) {
  const { user } = useAuth();
  const [unlockedAchievement, setUnlockedAchievement] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [pendingAchievements, setPendingAchievements] = useState([]);

  // Add a toast notification
  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, duration }]);
    return id;
  }, []);

  // Remove a toast notification
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Show achievement unlock modal
  const showAchievementUnlock = useCallback((achievement) => {
    // If already showing an achievement, queue this one
    if (unlockedAchievement) {
      setPendingAchievements((prev) => [...prev, achievement]);
    } else {
      setUnlockedAchievement(achievement);
      // Also show a toast
      addToast(`🏆 Achievement Unlocked: ${achievement.name}`, 'success', 5000);
    }
  }, [unlockedAchievement, addToast]);

  // Handle closing the modal
  const handleCloseModal = useCallback(() => {
    setUnlockedAchievement(null);

    // Show next pending achievement if any
    if (pendingAchievements.length > 0) {
      const [next, ...rest] = pendingAchievements;
      setPendingAchievements(rest);
      setTimeout(() => {
        setUnlockedAchievement(next);
        addToast(`🏆 Achievement Unlocked: ${next.name}`, 'success', 5000);
      }, 500);
    }
  }, [pendingAchievements, addToast]);

  // Check and unlock achievements
  const triggerAchievementCheck = useCallback(async (doses = [], extraStats = {}) => {
    if (!user?.id) return;

    try {
      const newlyUnlocked = await checkAchievements(user.id, doses, extraStats);

      // Show celebration for each unlocked achievement
      if (newlyUnlocked && newlyUnlocked.length > 0) {
        for (const unlock of newlyUnlocked) {
          const achievement = unlock.achievement_definitions || unlock;
          showAchievementUnlock({
            id: achievement.id,
            name: achievement.name,
            description: achievement.description,
            icon: achievement.icon,
          });
        }
      }

      return newlyUnlocked;
    } catch (error) {
      console.error('Error checking achievements:', error);
      return [];
    }
  }, [user?.id, showAchievementUnlock]);

  const value = {
    addToast,
    removeToast,
    showAchievementUnlock,
    triggerAchievementCheck,
  };

  return (
    <AchievementContext.Provider value={value}>
      {children}

      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      {/* Achievement unlock modal */}
      {unlockedAchievement && (
        <AchievementUnlockModal
          achievement={unlockedAchievement}
          onClose={handleCloseModal}
        />
      )}
    </AchievementContext.Provider>
  );
}

export function useAchievements() {
  const context = useContext(AchievementContext);
  if (!context) {
    throw new Error('useAchievements must be used within an AchievementProvider');
  }
  return context;
}

// Hook for toast notifications only (doesn't require full achievement context)
export function useToast() {
  const context = useContext(AchievementContext);
  if (!context) {
    // Return a no-op if not in provider (for flexibility)
    return {
      addToast: () => {},
      removeToast: () => {},
    };
  }
  return {
    addToast: context.addToast,
    removeToast: context.removeToast,
  };
}
