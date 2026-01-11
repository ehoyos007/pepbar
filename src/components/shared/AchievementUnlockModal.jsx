import { useEffect, useState } from 'react';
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
  X,
  Sparkles,
} from 'lucide-react';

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

// Confetti particle component
function ConfettiParticle({ delay, color, left }) {
  return (
    <div
      className="absolute w-3 h-3 rounded-full animate-confetti"
      style={{
        backgroundColor: color,
        left: `${left}%`,
        animationDelay: `${delay}ms`,
        top: '-10px',
      }}
    />
  );
}

// Sparkle component
function Sparkle({ style }) {
  return (
    <div
      className="absolute animate-sparkle"
      style={style}
    >
      <Sparkles className="w-6 h-6 text-yellow-400" />
    </div>
  );
}

export function AchievementUnlockModal({ achievement, onClose }) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = iconMap[achievement?.icon] || Trophy;

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 300);
  };

  if (!achievement) return null;

  // Generate confetti particles
  const confettiColors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
  const confettiParticles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    delay: Math.random() * 500,
    color: confettiColors[i % confettiColors.length],
    left: Math.random() * 100,
  }));

  // Generate sparkles
  const sparkles = [
    { top: '10%', left: '15%', animationDelay: '0ms' },
    { top: '20%', right: '20%', animationDelay: '200ms' },
    { top: '60%', left: '10%', animationDelay: '400ms' },
    { top: '70%', right: '15%', animationDelay: '600ms' },
    { bottom: '20%', left: '25%', animationDelay: '300ms' },
    { bottom: '30%', right: '25%', animationDelay: '500ms' },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Confetti container */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {confettiParticles.map((particle) => (
          <ConfettiParticle
            key={particle.id}
            delay={particle.delay}
            color={particle.color}
            left={particle.left}
          />
        ))}
      </div>

      {/* Modal content */}
      <div
        className={`relative bg-white rounded-2xl shadow-2xl p-8 mx-4 max-w-sm w-full transform transition-all duration-300 ${
          isVisible ? 'scale-100 translate-y-0' : 'scale-90 translate-y-4'
        }`}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Sparkles */}
        {sparkles.map((style, i) => (
          <Sparkle key={i} style={style} />
        ))}

        {/* Achievement content */}
        <div className="text-center">
          {/* Trophy animation */}
          <div className="relative inline-block mb-4">
            <div className="absolute inset-0 bg-yellow-400/30 rounded-full blur-xl animate-pulse" />
            <div className="relative p-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full animate-bounce-slow">
              <Icon className="w-12 h-12 text-white" />
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Achievement Unlocked!
          </h2>

          {/* Achievement name */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 mb-6">
            <h3 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-600 to-orange-600">
              {achievement.name}
            </h3>
            <p className="text-gray-600 text-sm mt-1">
              {achievement.description}
            </p>
          </div>

          {/* Dismiss button */}
          <button
            onClick={handleClose}
            className="w-full py-3 px-6 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all transform hover:scale-105 shadow-lg"
          >
            Awesome! 🎉
          </button>
        </div>
      </div>
    </div>
  );
}
