import { useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { BackButton } from '../shared/BackButton';
import { Disclaimer } from '../shared/Disclaimer';
import { goalOptions } from '../../data/goals';
import { getRecommendations } from '../../utils/recommendations';

export function SurveyScreen({ onBack }) {
  const [step, setStep] = useState(0);
  const [surveyData, setSurveyData] = useState({
    age: '',
    weight: '',
    goals: [],
    experience: ''
  });

  const updateData = (key, value) => {
    setSurveyData(prev => ({ ...prev, [key]: value }));
  };

  const toggleGoal = (goal) => {
    setSurveyData(prev => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal]
    }));
  };

  const canProceedStep0 = surveyData.age && surveyData.weight && surveyData.experience;
  const canProceedStep1 = surveyData.goals.length > 0;

  const recommendations = getRecommendations(surveyData.goals);

  const resetSurvey = () => {
    setStep(0);
    setSurveyData({
      age: '',
      weight: '',
      goals: [],
      experience: ''
    });
  };

  return (
    <div>
      <BackButton onClick={onBack} />

      <h2 className="text-2xl font-bold text-gray-900 mb-2">Find Your Stack</h2>
      <p className="text-gray-600 mb-6">Answer a few questions to get personalized recommendations</p>

      {/* Progress indicator */}
      <div className="flex gap-2 mb-6">
        {[0, 1, 2].map((s) => (
          <div
            key={s}
            className={`h-2 flex-1 rounded-full ${s <= step ? 'bg-blue-600' : 'bg-gray-200'}`}
          />
        ))}
      </div>

      {/* Step 0: Basic Info */}
      {step === 0 && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">Basic Information</h3>

          <Input
            label="Age"
            type="number"
            value={surveyData.age}
            onChange={(v) => updateData('age', v)}
            placeholder="Enter your age"
          />

          <Input
            label="Weight (lbs)"
            type="number"
            value={surveyData.weight}
            onChange={(v) => updateData('weight', v)}
            placeholder="Enter your weight"
          />

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Experience Level
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['beginner', 'intermediate', 'advanced'].map((level) => (
                <button
                  key={level}
                  onClick={() => updateData('experience', level)}
                  className={`p-3 rounded-lg border text-sm font-medium capitalize transition-colors ${
                    surveyData.experience === level
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <Button
            onClick={() => setStep(1)}
            disabled={!canProceedStep0}
            className="w-full flex items-center justify-center gap-2"
          >
            Continue <ChevronRight size={18} />
          </Button>
        </Card>
      )}

      {/* Step 1: Goals */}
      {step === 1 && (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">What are your goals?</h3>
          <p className="text-sm text-gray-500 mb-4">Select all that apply</p>

          <div className="grid grid-cols-2 gap-3 mb-6">
            {goalOptions.map((goal) => (
              <button
                key={goal}
                onClick={() => toggleGoal(goal)}
                className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                  surveyData.goals.includes(goal)
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {goal}
              </button>
            ))}
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep(0)} className="flex-1">
              Back
            </Button>
            <Button
              onClick={() => setStep(2)}
              disabled={!canProceedStep1}
              className="flex-1 flex items-center justify-center gap-2"
            >
              See Results <ChevronRight size={18} />
            </Button>
          </div>
        </Card>
      )}

      {/* Step 2: Results */}
      {step === 2 && (
        <div>
          <Card className="mb-4">
            <h3 className="font-semibold text-gray-900 mb-4">Your Recommended Stack</h3>
            <p className="text-sm text-gray-500 mb-4">
              Based on your goals: {surveyData.goals.join(', ')}
            </p>

            <div className="space-y-4">
              {recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="p-4 bg-gray-50 rounded-lg border-l-4 border-l-blue-500"
                >
                  <h4 className="font-semibold text-gray-900">{rec.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{rec.reason}</p>
                  {rec.goals.length > 1 && (
                    <p className="text-xs text-blue-600 mt-2">
                      Supports: {rec.goals.join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Disclaimer />

          <Button
            onClick={resetSurvey}
            variant="secondary"
            className="w-full mt-4 flex items-center justify-center gap-2"
          >
            <RotateCcw size={18} /> Start Over
          </Button>
        </div>
      )}
    </div>
  );
}
