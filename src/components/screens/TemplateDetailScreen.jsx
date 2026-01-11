import { useState } from 'react';
import {
  ClipboardList,
  Clock,
  Star,
  Users,
  Calendar,
  Syringe,
  Check,
  X,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { useTemplates } from '../../hooks/useTemplates';
import { usePeptides } from '../../hooks/usePeptides';
import { useDoses } from '../../hooks/useDoses';
import { useAuth } from '../../contexts/AuthContext';
import { useAchievements } from '../../contexts/AchievementContext';

const difficultyColors = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-yellow-100 text-yellow-700',
  advanced: 'bg-red-100 text-red-700',
};

function UseTemplateModal({ template, onConfirm, onClose, loading }) {
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  const handleConfirm = () => {
    onConfirm(new Date(startDate));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="text-lg font-semibold">Use This Template</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <p className="text-gray-700 mb-4">
              You're about to start the <strong>{template.name}</strong> protocol.
              This will:
            </p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>
                  Add {template.peptides_json?.length || 0} peptide(s) to your log
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>
                  Set up a {template.duration_weeks}-week dosing schedule
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                <span>Track your progress in the Schedule tab</span>
              </li>
            </ul>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full p-2 border rounded-lg"
            />
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleConfirm}
              disabled={loading}
              className="flex-1"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Setting up...
                </>
              ) : (
                'Start Protocol'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function PeptideList({ peptides }) {
  if (!peptides || peptides.length === 0) return null;

  return (
    <div className="space-y-3">
      {peptides.map((peptide, index) => (
        <Card key={index} className="border-l-4 border-l-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-semibold text-gray-900">{peptide.name}</h4>
              <p className="text-sm text-gray-600">
                {peptide.dose_mcg}mcg {peptide.frequency}
              </p>
              {peptide.timing && (
                <p className="text-xs text-gray-500 mt-1">
                  Timing: {peptide.timing}
                </p>
              )}
            </div>
            {peptide.notes && (
              <Badge variant="gray" className="text-xs">
                {peptide.notes.length > 30
                  ? peptide.notes.slice(0, 30) + '...'
                  : peptide.notes}
              </Badge>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}

function ScheduleSection({ schedule }) {
  if (!schedule || Object.keys(schedule).length === 0) return null;

  return (
    <div className="space-y-3">
      {Object.entries(schedule).map(([phase, description]) => (
        <div key={phase} className="flex gap-3">
          <div className="flex-shrink-0 w-24">
            <Badge variant="gray" className="text-xs font-medium">
              {phase.replace(/_/g, ' ')}
            </Badge>
          </div>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      ))}
    </div>
  );
}

export function TemplateDetailScreen({ template, onBack, onNavigateToPlan }) {
  const { user } = useAuth();
  const { addPeptide } = usePeptides();
  const { logDose } = useDoses();
  const { incrementUsageCount } = useTemplates();
  const { addToast } = useAchievements();
  const [showModal, setShowModal] = useState(false);
  const [importing, setImporting] = useState(false);

  if (!template) {
    return (
      <div>
        <BackButton onClick={onBack} />
        <Card className="text-center py-8">
          <p className="text-gray-500">Template not found</p>
        </Card>
      </div>
    );
  }

  const formatDifficulty = (diff) => {
    return diff?.charAt(0).toUpperCase() + diff?.slice(1);
  };

  const handleUseTemplate = async (startDate) => {
    if (!user) {
      addToast('Please log in to use templates', 'error');
      return;
    }

    setImporting(true);
    try {
      const peptides = template.peptides_json || [];

      // Add peptides to user's log
      for (const peptide of peptides) {
        await addPeptide({
          name: peptide.name,
          amount_mg: 5, // Default reconstitution values
          water_ml: 2,
          reconstituted_date: startDate.toISOString(),
          remaining_doses: template.duration_weeks * 7, // Estimate
          status: 'active',
        });
      }

      // Increment usage count
      await incrementUsageCount(template.id);

      addToast(`Started ${template.name} protocol!`, 'success');
      setShowModal(false);

      // Navigate to planner
      if (onNavigateToPlan) {
        onNavigateToPlan();
      }
    } catch (error) {
      console.error('Failed to use template:', error);
      addToast('Failed to set up protocol', 'error');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <BackButton onClick={onBack} />

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between mb-2">
          <h2 className="text-2xl font-bold text-gray-900">{template.name}</h2>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              difficultyColors[template.difficulty] || difficultyColors.beginner
            }`}
          >
            {formatDifficulty(template.difficulty)}
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {template.duration_weeks} weeks
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {template.usage_count || 0} users
          </span>
          <span className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            {template.rating_avg?.toFixed(1) || '0.0'}
          </span>
        </div>
      </div>

      {/* Description */}
      <Card className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-2">Overview</h3>
        <p className="text-gray-600">{template.description}</p>
        {template.goals && template.goals.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {template.goals.map((goal) => (
              <Badge key={goal} variant="success">
                {goal}
              </Badge>
            ))}
          </div>
        )}
      </Card>

      {/* Peptides */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <Syringe className="w-5 h-5 text-blue-600" />
          Peptides ({template.peptides_json?.length || 0})
        </h3>
        <PeptideList peptides={template.peptides_json} />
      </div>

      {/* Schedule */}
      {template.schedule_json && Object.keys(template.schedule_json).length > 0 && (
        <Card className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-purple-600" />
            Schedule
          </h3>
          <ScheduleSection schedule={template.schedule_json} />
        </Card>
      )}

      {/* Category */}
      <Card className="mb-6">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-500">Category</span>
          <Badge variant="gray">{template.category}</Badge>
        </div>
      </Card>

      {/* Use Template Button */}
      <Button
        variant="primary"
        onClick={() => setShowModal(true)}
        className="w-full"
      >
        <ClipboardList className="w-5 h-5 mr-2" />
        Use This Template
      </Button>

      {/* Use Template Modal */}
      {showModal && (
        <UseTemplateModal
          template={template}
          onConfirm={handleUseTemplate}
          onClose={() => setShowModal(false)}
          loading={importing}
        />
      )}
    </div>
  );
}
