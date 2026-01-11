import { useState } from 'react';
import {
  Syringe,
  Calculator,
  BookOpen,
  Shield,
  ChevronRight,
  ChevronLeft,
  X,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useProfile } from '../../hooks/useProfile';

const slides = [
  {
    id: 'welcome',
    icon: Sparkles,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    title: 'Welcome to Pepbar',
    subtitle: 'Your Peptide Management Companion',
    description:
      'Track your protocols, calculate doses, and learn everything you need to know about peptides in one place.',
    image: null,
  },
  {
    id: 'tracking',
    icon: Syringe,
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    title: 'Track Your Protocols',
    subtitle: 'Peptide Log & Reconstitution',
    description:
      'Log your peptides, track dosing history, and use our reconstitution calculator to always get the perfect dose.',
    features: ['Add and manage peptides', 'Log doses with timestamps', 'Calculate injection volumes'],
  },
  {
    id: 'knowledge',
    icon: BookOpen,
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    title: 'Learn & Discover',
    subtitle: 'Encyclopedia & Recommendations',
    description:
      'Explore our comprehensive peptide encyclopedia and get personalized stack recommendations based on your goals.',
    features: ['Detailed peptide information', 'ELI5 explanations', 'Research references'],
  },
  {
    id: 'safety',
    icon: Shield,
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
    title: 'Stay Safe',
    subtitle: 'Interaction Checker & Tracking',
    description:
      'Check for peptide interactions, track your bloodwork, and monitor your progress photos all in one place.',
    features: ['Interaction warnings', 'Blood work tracking', 'Progress photos'],
  },
];

function SlideContent({ slide, isActive }) {
  const Icon = slide.icon;

  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center p-8 transition-all duration-500 ${
        isActive ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
      }`}
    >
      <div className={`p-6 ${slide.iconBg} rounded-full mb-6`}>
        <Icon className={`w-12 h-12 ${slide.iconColor}`} />
      </div>

      <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
        {slide.title}
      </h2>

      <p className="text-blue-600 font-medium text-center mb-4">
        {slide.subtitle}
      </p>

      <p className="text-gray-600 text-center mb-6 max-w-sm">
        {slide.description}
      </p>

      {slide.features && (
        <div className="space-y-2 w-full max-w-sm">
          {slide.features.map((feature, index) => (
            <div
              key={index}
              className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg"
            >
              <div className="w-2 h-2 bg-blue-500 rounded-full" />
              <span className="text-sm text-gray-700">{feature}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ProgressDots({ total, current }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, index) => (
        <div
          key={index}
          className={`w-2 h-2 rounded-full transition-all ${
            index === current
              ? 'w-6 bg-blue-600'
              : index < current
              ? 'bg-blue-400'
              : 'bg-gray-300'
          }`}
        />
      ))}
    </div>
  );
}

export function OnboardingScreen({ onComplete, onSkip }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { updateProfile } = useProfile();

  const isFirstSlide = currentSlide === 0;
  const isLastSlide = currentSlide === slides.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      handleComplete();
    } else {
      setCurrentSlide((prev) => Math.min(prev + 1, slides.length - 1));
    }
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => Math.max(prev - 1, 0));
  };

  const handleComplete = async () => {
    // Mark onboarding as seen
    try {
      await updateProfile({ has_seen_onboarding: true });
    } catch (error) {
      console.error('Failed to update onboarding status:', error);
    }
    onComplete?.();
  };

  const handleSkip = async () => {
    // Mark onboarding as seen even when skipped
    try {
      await updateProfile({ has_seen_onboarding: true });
    } catch (error) {
      console.error('Failed to update onboarding status:', error);
    }
    onSkip?.();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col">
      {/* Skip button */}
      <div className="p-4 flex justify-end">
        <button
          onClick={handleSkip}
          className="flex items-center gap-1 text-gray-500 hover:text-gray-700 text-sm"
        >
          Skip
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Slides container */}
      <div className="flex-1 relative overflow-hidden">
        {slides.map((slide, index) => (
          <SlideContent
            key={slide.id}
            slide={slide}
            isActive={index === currentSlide}
          />
        ))}
      </div>

      {/* Navigation */}
      <div className="p-6 space-y-4">
        {/* Progress dots */}
        <div className="flex justify-center">
          <ProgressDots total={slides.length} current={currentSlide} />
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-3">
          {!isFirstSlide && (
            <Button
              variant="secondary"
              onClick={handlePrev}
              className="flex-1"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          )}

          <Button
            variant="primary"
            onClick={handleNext}
            className={isFirstSlide ? 'w-full' : 'flex-1'}
          >
            {isLastSlide ? (
              'Complete Survey'
            ) : (
              <>
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
