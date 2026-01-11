import { useState, useEffect } from 'react';
import { AlertTriangle, Check, AlertCircle, X, Loader2, Shield } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { BackButton } from '../shared/BackButton';
import { supabase } from '../../lib/supabase';

const severityConfig = {
  safe: {
    color: 'green',
    icon: Check,
    label: 'Safe',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    textColor: 'text-green-700',
  },
  caution: {
    color: 'yellow',
    icon: AlertTriangle,
    label: 'Caution',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200',
    textColor: 'text-yellow-700',
  },
  avoid: {
    color: 'red',
    icon: AlertCircle,
    label: 'Avoid',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200',
    textColor: 'text-red-700',
  },
};

function PeptideSelector({ peptides, selectedPeptides, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {peptides.map((peptide) => {
        const isSelected = selectedPeptides.includes(peptide.name);
        return (
          <button
            key={peptide.id}
            onClick={() => onToggle(peptide.name)}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isSelected
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {peptide.name}
            {isSelected && <X className="inline w-4 h-4 ml-1" />}
          </button>
        );
      })}
    </div>
  );
}

function InteractionResult({ interaction }) {
  const config = severityConfig[interaction.severity] || severityConfig.caution;
  const Icon = config.icon;

  return (
    <div className={`p-4 rounded-lg border ${config.bgColor} ${config.borderColor}`}>
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-full ${config.bgColor}`}>
          <Icon className={`w-5 h-5 ${config.textColor}`} />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-semibold text-gray-900">
              {interaction.peptide_a} + {interaction.peptide_b}
            </span>
            <Badge variant={config.color}>{config.label}</Badge>
          </div>
          <p className={`text-sm ${config.textColor}`}>{interaction.description}</p>
          {interaction.mechanism && (
            <p className="text-xs text-gray-500 mt-1">{interaction.mechanism}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function InteractionCheckerScreen({ onBack }) {
  const [encyclopediaPeptides, setEncyclopediaPeptides] = useState([]);
  const [selectedPeptides, setSelectedPeptides] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [hasChecked, setHasChecked] = useState(false);
  const [error, setError] = useState(null);

  // Fetch encyclopedia peptides on mount
  useEffect(() => {
    async function fetchPeptides() {
      try {
        setLoading(true);
        const { data, error: fetchError } = await supabase
          .from('peptide_encyclopedia')
          .select('id, name')
          .order('name');

        if (fetchError) throw fetchError;
        setEncyclopediaPeptides(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchPeptides();
  }, []);

  const togglePeptide = (peptideName) => {
    setSelectedPeptides((prev) =>
      prev.includes(peptideName)
        ? prev.filter((p) => p !== peptideName)
        : [...prev, peptideName]
    );
    setHasChecked(false);
  };

  const checkInteractions = async () => {
    if (selectedPeptides.length < 2) return;

    setChecking(true);
    setInteractions([]);

    try {
      // Get all pairs of selected peptides
      const pairs = [];
      for (let i = 0; i < selectedPeptides.length; i++) {
        for (let j = i + 1; j < selectedPeptides.length; j++) {
          // Sort alphabetically to match database constraint
          const [a, b] = [selectedPeptides[i], selectedPeptides[j]].sort();
          pairs.push({ a, b });
        }
      }

      // Query interactions for all pairs
      const results = [];
      for (const pair of pairs) {
        const { data, error: queryError } = await supabase
          .from('peptide_interactions')
          .select('*')
          .or(`and(peptide_a.eq.${pair.a},peptide_b.eq.${pair.b}),and(peptide_a.eq.${pair.b},peptide_b.eq.${pair.a})`)
          .single();

        if (data && !queryError) {
          results.push(data);
        }
      }

      setInteractions(results);
      setHasChecked(true);
    } catch (err) {
      console.error('Error checking interactions:', err);
    } finally {
      setChecking(false);
    }
  };

  const clearSelection = () => {
    setSelectedPeptides([]);
    setInteractions([]);
    setHasChecked(false);
  };

  // Group interactions by severity
  const groupedInteractions = {
    avoid: interactions.filter((i) => i.severity === 'avoid'),
    caution: interactions.filter((i) => i.severity === 'caution'),
    safe: interactions.filter((i) => i.severity === 'safe'),
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <BackButton onClick={onBack} />

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-yellow-100 rounded-lg">
          <AlertTriangle className="w-6 h-6 text-yellow-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Interaction Checker</h2>
          <p className="text-sm text-gray-500">Check for peptide interactions</p>
        </div>
      </div>

      {error && (
        <Card className="mb-4 bg-red-50 border-red-200">
          <p className="text-red-700">{error}</p>
        </Card>
      )}

      {/* Peptide Selection */}
      <Card className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Select Peptides</h3>
        <p className="text-sm text-gray-500 mb-4">
          Choose 2 or more peptides to check for interactions
        </p>
        <PeptideSelector
          peptides={encyclopediaPeptides}
          selectedPeptides={selectedPeptides}
          onToggle={togglePeptide}
        />

        {selectedPeptides.length > 0 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t">
            <span className="text-sm text-gray-500">
              {selectedPeptides.length} peptide{selectedPeptides.length !== 1 ? 's' : ''} selected
            </span>
            <button
              onClick={clearSelection}
              className="text-sm text-red-600 hover:text-red-700"
            >
              Clear all
            </button>
          </div>
        )}
      </Card>

      {/* Check Button */}
      <Button
        variant="primary"
        onClick={checkInteractions}
        disabled={selectedPeptides.length < 2 || checking}
        className="w-full mb-6"
      >
        {checking ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            Checking...
          </>
        ) : (
          <>
            <Shield className="w-5 h-5 mr-2" />
            Check Interactions
          </>
        )}
      </Button>

      {/* Results */}
      {hasChecked && (
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Results</h3>

          {/* Avoid */}
          {groupedInteractions.avoid.length > 0 && (
            <div className="space-y-2">
              {groupedInteractions.avoid.map((interaction) => (
                <InteractionResult key={interaction.id} interaction={interaction} />
              ))}
            </div>
          )}

          {/* Caution */}
          {groupedInteractions.caution.length > 0 && (
            <div className="space-y-2">
              {groupedInteractions.caution.map((interaction) => (
                <InteractionResult key={interaction.id} interaction={interaction} />
              ))}
            </div>
          )}

          {/* Safe */}
          {groupedInteractions.safe.length > 0 && (
            <div className="space-y-2">
              {groupedInteractions.safe.map((interaction) => (
                <InteractionResult key={interaction.id} interaction={interaction} />
              ))}
            </div>
          )}

          {/* No interactions found */}
          {interactions.length === 0 && (
            <Card className="bg-gray-50 text-center py-8">
              <Check className="w-12 h-12 text-green-500 mx-auto mb-3" />
              <p className="font-medium text-gray-900">No known interactions</p>
              <p className="text-sm text-gray-500 mt-1">
                No interactions found between the selected peptides
              </p>
            </Card>
          )}
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          <strong>Disclaimer:</strong> This is not medical advice. Always consult with a qualified healthcare provider before starting any peptide protocol. Interaction data may not be comprehensive.
        </p>
      </div>
    </div>
  );
}
