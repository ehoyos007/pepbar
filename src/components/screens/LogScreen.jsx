import { useState } from 'react';
import { Plus, Clock, Syringe, Loader2, AlertCircle, X } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { usePeptides } from '../../hooks/usePeptides';
import { useDoses } from '../../hooks/useDoses';
import { useAchievements } from '../../contexts/AchievementContext';

function formatTimeAgo(date) {
  if (!date) return 'Never';
  const now = new Date();
  const past = new Date(date);
  const diffMs = now - past;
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

function AddPeptideModal({ isOpen, onClose, onAdd }) {
  const [name, setName] = useState('');
  const [amountMg, setAmountMg] = useState('');
  const [waterMl, setWaterMl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await onAdd({
        name,
        amount_mg: parseFloat(amountMg),
        water_ml: parseFloat(waterMl),
        reconstituted_date: new Date().toISOString(),
        remaining_doses: 30,
        status: 'active',
      });

      if (result.error) throw result.error;

      setName('');
      setAmountMg('');
      setWaterMl('');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b">
          <h3 className="text-lg font-semibold">Add Peptide</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Peptide Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., BPC-157"
              required
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount (mg)
              </label>
              <input
                type="number"
                step="0.1"
                value={amountMg}
                onChange={(e) => setAmountMg(e.target.value)}
                placeholder="5"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Water (mL)
              </label>
              <input
                type="number"
                step="0.1"
                value={waterMl}
                onChange={(e) => setWaterMl(e.target.value)}
                placeholder="2"
                required
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={loading} className="flex-1">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Add Peptide'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function LogScreen({ onBack }) {
  const { peptides, loading, error, addPeptide } = usePeptides();
  const { doses, logDose, refetch: refetchDoses } = useDoses();
  const { triggerAchievementCheck, addToast } = useAchievements();
  const [showAddModal, setShowAddModal] = useState(false);
  const [loggingDose, setLoggingDose] = useState(null);

  const handleLogDose = async (peptideId, peptideName) => {
    setLoggingDose(peptideId);
    try {
      const result = await logDose({
        peptide_id: peptideId,
        amount_mcg: 250, // Default dose, could be made configurable
        completed_at: new Date().toISOString(),
      });

      if (!result.error) {
        addToast('Dose logged successfully!', 'success');
        // Refetch doses and trigger achievement check
        await refetchDoses();
        // Small delay to ensure doses are updated
        setTimeout(async () => {
          await triggerAchievementCheck(doses);
        }, 100);
      }
    } catch (err) {
      console.error('Failed to log dose:', err);
      addToast('Failed to log dose', 'error');
    } finally {
      setLoggingDose(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {onBack && <BackButton onClick={onBack} />}
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-red-600 font-medium">Failed to load peptides</p>
          <p className="text-gray-500 text-sm mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {onBack && <BackButton onClick={onBack} />}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Peptide Log</h2>
        <Button
          variant="primary"
          className="flex items-center gap-2"
          onClick={() => setShowAddModal(true)}
        >
          <Plus size={18} />
          Add New
        </Button>
      </div>

      <div className="space-y-4">
        {peptides.map((peptide) => (
          <Card key={peptide.id} className="border-l-4 border-l-blue-500">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">{peptide.name}</h3>
                  <Badge
                    variant={peptide.status === 'active' ? 'success' : 'default'}
                  >
                    {peptide.status || 'Active'}
                  </Badge>
                </div>
                <p className="text-gray-600">
                  {peptide.amount_mg}mg / {peptide.water_ml}mL
                </p>
                <div className="flex items-center gap-1 text-sm text-gray-500 mt-2">
                  <Clock size={14} />
                  <span>
                    Remaining: {peptide.remaining_doses || 'Unknown'} doses
                  </span>
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => handleLogDose(peptide.id, peptide.name)}
                disabled={loggingDose === peptide.id}
              >
                {loggingDose === peptide.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  'Log Dose'
                )}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {peptides.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Syringe className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No active peptides yet.</p>
          <p className="text-sm">Add your first peptide to get started!</p>
        </div>
      )}

      <AddPeptideModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addPeptide}
      />
    </div>
  );
}
