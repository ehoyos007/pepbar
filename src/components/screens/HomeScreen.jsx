import { useMemo } from 'react';
import { Syringe, Calculator, ClipboardList, UserCircle, BookOpen, AlertTriangle, Camera, Droplet, BarChart3, Flame, Trophy, Layers, Settings } from 'lucide-react';
import { Card } from '../ui/Card';
import { Disclaimer } from '../shared/Disclaimer';
import { useDoses } from '../../hooks/useDoses';
import { calculateCurrentStreak } from '../../utils/adherenceCalculations';

const navigationCards = [
  {
    id: 'log',
    title: 'Peptide Log',
    description: 'Track active protocols',
    icon: Syringe,
    color: 'blue'
  },
  {
    id: 'recon',
    title: 'Reconstitution',
    description: 'Calculate dosing',
    icon: Calculator,
    color: 'green'
  },
  {
    id: 'encyclopedia',
    title: 'Encyclopedia',
    description: 'Learn about peptides',
    icon: BookOpen,
    color: 'indigo'
  },
  {
    id: 'interactions',
    title: 'Interactions',
    description: 'Check compatibility',
    icon: AlertTriangle,
    color: 'yellow'
  },
  {
    id: 'photos',
    title: 'Progress Photos',
    description: 'Track your progress',
    icon: Camera,
    color: 'purple'
  },
  {
    id: 'bloodwork',
    title: 'Blood Work',
    description: 'Track biomarkers',
    icon: Droplet,
    color: 'red'
  },
  {
    id: 'analytics',
    title: 'Analytics',
    description: 'View your stats',
    icon: BarChart3,
    color: 'blue'
  },
  {
    id: 'achievements',
    title: 'Achievements',
    description: 'Track your badges',
    icon: Trophy,
    color: 'yellow'
  },
  {
    id: 'templates',
    title: 'Templates',
    description: 'Browse protocols',
    icon: Layers,
    color: 'teal'
  },
  {
    id: 'plan',
    title: 'Schedule',
    description: "Today's doses",
    icon: ClipboardList,
    color: 'purple'
  },
  {
    id: 'survey',
    title: 'Find Stack',
    description: 'Get recommendations',
    icon: UserCircle,
    color: 'orange'
  },
  {
    id: 'settings',
    title: 'Settings',
    description: 'Manage your account',
    icon: Settings,
    color: 'gray'
  }
];

function StreakCard({ streak, onNavigate }) {
  const hasStreak = streak > 0;
  const isHighStreak = streak >= 7;

  return (
    <Card
      onClick={() => onNavigate('analytics')}
      className={`mb-6 cursor-pointer hover:opacity-90 transition-opacity ${
        isHighStreak
          ? 'border-2 border-yellow-400 bg-gradient-to-r from-orange-50 to-yellow-50'
          : hasStreak
          ? 'bg-gradient-to-r from-orange-50 to-red-50'
          : 'bg-gray-50'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div
            className={`p-3 rounded-full ${
              isHighStreak
                ? 'bg-gradient-to-br from-yellow-400 to-orange-500'
                : hasStreak
                ? 'bg-orange-100'
                : 'bg-gray-200'
            }`}
          >
            <Flame
              className={`w-6 h-6 ${
                isHighStreak ? 'text-white' : hasStreak ? 'text-orange-600' : 'text-gray-400'
              }`}
            />
          </div>
          <div>
            {hasStreak ? (
              <>
                <p className="text-2xl font-bold text-gray-900">
                  {streak} day{streak !== 1 ? 's' : ''}
                </p>
                <p className="text-sm text-gray-600">
                  {isHighStreak ? "You're on fire! Keep going!" : 'Current streak'}
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold text-gray-900">Start your streak today!</p>
                <p className="text-sm text-gray-500">Log your first dose to begin</p>
              </>
            )}
          </div>
        </div>
        {isHighStreak && (
          <div className="text-2xl">🔥</div>
        )}
      </div>
    </Card>
  );
}

export function HomeScreen({ onNavigate }) {
  const { doses, loading } = useDoses();

  const currentStreak = useMemo(() => {
    if (!doses || doses.length === 0) return 0;
    return calculateCurrentStreak(doses);
  }, [doses]);

  return (
    <div>
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Pepbar</h1>
        <p className="text-gray-600">Your Peptide Management Companion</p>
      </div>

      {/* Streak Card */}
      {!loading && <StreakCard streak={currentStreak} onNavigate={onNavigate} />}

      <div className="grid grid-cols-2 gap-4">
        {navigationCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.id}
              onClick={() => onNavigate(card.id)}
              className="hover:bg-gray-50"
            >
              <div className="flex flex-col items-center text-center p-2">
                <div className={`p-3 rounded-full bg-${card.color}-100 mb-3`}>
                  <Icon className={`w-6 h-6 text-${card.color}-600`} />
                </div>
                <h3 className="font-semibold text-gray-900">{card.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{card.description}</p>
              </div>
            </Card>
          );
        })}
      </div>

      <Disclaimer />
    </div>
  );
}
