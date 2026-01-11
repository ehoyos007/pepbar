import { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Syringe,
  Beaker,
  AlertTriangle,
  Link as LinkIcon,
  ChevronDown,
  ChevronUp,
  Plus,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

const categoryColors = {
  'Healing': 'green',
  'GH Secretagogue': 'blue',
  'Fat Loss': 'orange',
  'Anti-Aging': 'purple',
  'Sleep': 'indigo',
  'Cognitive': 'cyan',
  'Sexual Health': 'pink',
  'Tanning': 'yellow',
};

function Section({ title, icon: Icon, children, defaultOpen = true }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <Card className="overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50"
      >
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-5 h-5 text-gray-500" />}
          <span className="font-semibold text-gray-900">{title}</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-400" />
        )}
      </button>
      {isOpen && <div className="px-4 pb-4 border-t border-gray-100 pt-3">{children}</div>}
    </Card>
  );
}

export function PeptideDetailScreen({ peptide, onBack, onNavigateToStack, onAddToLog }) {
  const [showEli5, setShowEli5] = useState(false);
  const colorClass = categoryColors[peptide?.category] || 'gray';

  if (!peptide) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Peptide not found</p>
        <button onClick={onBack} className="text-blue-600 mt-4">
          Go back
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Encyclopedia</span>
      </button>

      {/* Title Section */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-gray-900">{peptide.name}</h1>
          <Badge variant={colorClass}>{peptide.category}</Badge>
        </div>
        <p className="text-gray-600">{peptide.description}</p>
      </div>

      {/* Add to Log Button */}
      {onAddToLog && (
        <Button
          variant="primary"
          onClick={() => onAddToLog(peptide)}
          className="w-full mb-6 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add to My Log
        </Button>
      )}

      <div className="space-y-4">
        {/* Overview */}
        <Section title="Overview" defaultOpen={true}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Half-Life</p>
              <p className="font-medium">
                {peptide.half_life_hours ? `${peptide.half_life_hours} hours` : 'Unknown'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Administration</p>
              <p className="font-medium">{peptide.administration_route || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Frequency</p>
              <p className="font-medium">{peptide.frequency || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Category</p>
              <p className="font-medium">{peptide.category}</p>
            </div>
          </div>
        </Section>

        {/* Mechanism */}
        <Section title="Mechanism of Action" icon={Beaker}>
          <div className="mb-3">
            <button
              onClick={() => setShowEli5(!showEli5)}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              {showEli5 ? 'Show Technical Explanation' : 'Show Simple Explanation (ELI5)'}
            </button>
          </div>
          <p className="text-gray-700 leading-relaxed">
            {showEli5 ? peptide.mechanism_eli5 : peptide.mechanism}
          </p>
        </Section>

        {/* Dosing */}
        <Section title="Typical Dosing" icon={Syringe}>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Dose Range:</span>
              <span className="font-medium">
                {peptide.typical_dose_min_mcg && peptide.typical_dose_max_mcg
                  ? `${peptide.typical_dose_min_mcg} - ${peptide.typical_dose_max_mcg} mcg`
                  : 'Not specified'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Frequency:</span>
              <span className="font-medium">{peptide.frequency || 'Not specified'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Administration:</span>
              <span className="font-medium">{peptide.administration_route || 'Not specified'}</span>
            </div>
          </div>
        </Section>

        {/* Half-Life */}
        <Section title="Half-Life" icon={Clock}>
          <p className="text-gray-700">
            {peptide.half_life_hours
              ? `${peptide.name} has a half-life of approximately ${peptide.half_life_hours} hours. This means the concentration in your body will be reduced by half after this time.`
              : 'Half-life information not available for this peptide.'}
          </p>
        </Section>

        {/* Common Stacks */}
        {peptide.common_stacks && peptide.common_stacks.length > 0 && (
          <Section title="Common Stacks">
            <p className="text-sm text-gray-500 mb-3">
              {peptide.name} is often combined with:
            </p>
            <div className="flex flex-wrap gap-2">
              {peptide.common_stacks.map((stack) => (
                <button
                  key={stack}
                  onClick={() => onNavigateToStack && onNavigateToStack(stack)}
                  className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium hover:bg-blue-100 transition-colors"
                >
                  {stack}
                </button>
              ))}
            </div>
          </Section>
        )}

        {/* Contraindications */}
        {peptide.contraindications && peptide.contraindications.length > 0 && (
          <Section title="Contraindications" icon={AlertTriangle} defaultOpen={true}>
            <div className="bg-red-50 border border-red-100 rounded-lg p-3 mb-3">
              <p className="text-sm text-red-700 font-medium">
                Do not use if any of the following apply:
              </p>
            </div>
            <ul className="space-y-2">
              {peptide.contraindications.map((item, index) => (
                <li key={index} className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* Research Links */}
        {peptide.research_links && peptide.research_links.length > 0 && (
          <Section title="Research & Resources" icon={LinkIcon} defaultOpen={false}>
            <ul className="space-y-2">
              {peptide.research_links.map((link, index) => (
                <li key={index}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                  >
                    <LinkIcon className="w-4 h-4" />
                    <span>{link.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>

      {/* Disclaimer */}
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          <strong>Disclaimer:</strong> This information is for educational purposes only. Always consult with a qualified healthcare provider before starting any peptide protocol.
        </p>
      </div>
    </div>
  );
}
