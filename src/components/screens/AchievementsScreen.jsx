import { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Flame,
  Crown,
  Target,
  Award,
  Medal,
  Camera,
  Droplet,
  BookOpen,
  Shield,
  Syringe,
  Lock,
  Check,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { useAuth } from '../../contexts/AuthContext';
import { useDoses } from '../../hooks/useDoses';
import { getAllAchievementsWithStatus } from '../../utils/achievementChecker';
import { calculateCurrentStreak, getTotalCompletedDoses } from '../../utils/adherenceCalculations';

// Map icon names to components
const iconMap = {
  Trophy,
  Flame,
  Crown,
  Target,
  Award,
  Medal,
  Camera,
  Droplet,
  BookOpen,
  Shield,
  Syringe,
};

const categoryFilters = ['All', 'Streaks', 'Tracking', 'Milestones'];

function AchievementCard({ achievement }) {
  const Icon = iconMap[achievement.icon] || Trophy;
  const { isUnlocked, progress, name, description, unlockedAt } = achievement;

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <Card
      className={`transition-all ${
        isUnlocked
          ? 'border-yellow-400 bg-gradient-to-r from-yellow-50 to-orange-50'
          : 'opacity-60'
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`p-3 rounded-full ${
            isUnlocked
              ? 'bg-gradient-to-br from-yellow-400 to-orange-500'
              : 'bg-gray-200'
          }`}
        >
          {isUnlocked ? (
            <Icon className="w-6 h-6 text-white" />
          ) : (
            <Lock className="w-6 h-6 text-gray-400" />
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-gray-900">{name}</h4>
            {isUnlocked && <Check className="w-4 h-4 text-green-500" />}
          </div>
          <p className="text-sm text-gray-600 mb-2">{description}</p>

          {isUnlocked ? (
            <p className="text-xs text-gray-500">
              Unlocked {formatDate(unlockedAt)}
            </p>
          ) : (
            <div>
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                <span>Progress</span>
                <span>
                  {progress.current}/{progress.target}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export function AchievementsScreen({ onBack }) {
  const { user } = useAuth();
  const { doses } = useDoses();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Calculate user stats
  const stats = useMemo(() => {
    return {
      streak: calculateCurrentStreak(doses || []),
      totalDoses: getTotalCompletedDoses(doses || []),
      photos: 0, // Would need to count from progress_photos
      bloodPanels: 0, // Would need to count from biomarkers
      encyclopediaViews: 0,
      interactionChecks: 0,
    };
  }, [doses]);

  // Fetch achievements with status
  useEffect(() => {
    async function fetchAchievements() {
      setLoading(true);
      const data = await getAllAchievementsWithStatus(user?.id, stats);
      setAchievements(data);
      setLoading(false);
    }

    fetchAchievements();
  }, [user?.id, stats]);

  // Filter achievements
  const filteredAchievements = useMemo(() => {
    if (categoryFilter === 'All') return achievements;
    return achievements.filter((a) => a.category === categoryFilter);
  }, [achievements, categoryFilter]);

  // Count stats
  const unlockedCount = achievements.filter((a) => a.isUnlocked).length;
  const totalCount = achievements.length;

  if (loading) {
    return (
      <div>
        <BackButton onClick={onBack} />
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-48" />
          <div className="grid gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <BackButton onClick={onBack} />

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-yellow-100 rounded-lg">
          <Trophy className="w-6 h-6 text-yellow-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Achievements</h2>
          <p className="text-sm text-gray-500">
            {unlockedCount} of {totalCount} unlocked
          </p>
        </div>
      </div>

      {/* Progress Overview */}
      <Card className="mb-6 bg-gradient-to-r from-yellow-50 to-orange-50">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Your Progress</p>
            <p className="text-3xl font-bold text-gray-900">
              {Math.round((unlockedCount / totalCount) * 100)}%
            </p>
          </div>
          <div className="text-4xl">
            {unlockedCount >= totalCount
              ? '🏆'
              : unlockedCount >= totalCount / 2
              ? '⭐'
              : '🔒'}
          </div>
        </div>
        <div className="mt-3 w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all"
            style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
          />
        </div>
      </Card>

      {/* Category Filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {categoryFilters.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              categoryFilter === cat
                ? 'bg-yellow-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Achievements Grid */}
      <div className="space-y-4">
        {filteredAchievements.length === 0 ? (
          <Card className="text-center py-8">
            <p className="text-gray-500">No achievements in this category</p>
          </Card>
        ) : (
          filteredAchievements.map((achievement) => (
            <AchievementCard key={achievement.id} achievement={achievement} />
          ))
        )}
      </div>
    </div>
  );
}
