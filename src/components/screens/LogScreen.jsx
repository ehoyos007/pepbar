import { Plus, Clock } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { samplePeptides } from '../../data/peptides';

function formatTimeAgo(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) {
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  }
  if (diffHours > 0) {
    return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  }
  return 'Less than an hour ago';
}

export function LogScreen({ onBack, onLogDose }) {
  return (
    <div>
      <BackButton onClick={onBack} />

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Peptide Log</h2>
        <Button variant="primary" className="flex items-center gap-2">
          <Plus size={18} />
          Add New
        </Button>
      </div>

      <div className="space-y-4">
        {samplePeptides.map((peptide) => (
          <Card key={peptide.id} className="border-l-4 border-l-blue-500">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">{peptide.name}</h3>
                  <Badge variant="success">Active</Badge>
                </div>
                <p className="text-gray-600">{peptide.dose} - {peptide.frequency}</p>
                <div className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                  <Clock size={14} />
                  <span>Last: {formatTimeAgo(peptide.lastTaken)}</span>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => onLogDose && onLogDose(peptide.id)}
              >
                Log Dose
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {samplePeptides.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Syringe className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No active peptides yet.</p>
          <p className="text-sm">Add your first peptide to get started!</p>
        </div>
      )}
    </div>
  );
}
