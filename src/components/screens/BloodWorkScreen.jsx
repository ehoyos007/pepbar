import { useState, useMemo } from 'react';
import { Droplet, Plus, X, Check, Loader2, Trash2, ChevronDown, AlertCircle } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { useBiomarkers } from '../../hooks/useBiomarkers';
import { useAchievements } from '../../contexts/AchievementContext';
import { useDoses } from '../../hooks/useDoses';

function MarkerEntry({ marker, definitions, onChange, onRemove, canRemove }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const filteredDefinitions = useMemo(() => {
    if (!searchQuery) return definitions;
    return definitions.filter(
      (def) =>
        def.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        def.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [definitions, searchQuery]);

  const selectedDef = definitions.find((d) => d.name === marker.name);

  const handleSelectMarker = (def) => {
    onChange({ ...marker, name: def.name, unit: def.unit });
    setSearchQuery('');
    setShowDropdown(false);
  };

  const isOutOfRange =
    marker.value &&
    selectedDef &&
    ((selectedDef.reference_min && marker.value < selectedDef.reference_min) ||
      (selectedDef.reference_max && marker.value > selectedDef.reference_max));

  return (
    <div className="p-4 bg-gray-50 rounded-lg mb-3">
      <div className="flex items-start gap-3">
        <div className="flex-1 space-y-3">
          {/* Marker Selection */}
          <div className="relative">
            <label className="block text-xs text-gray-500 mb-1">Biomarker</label>
            <div className="relative">
              <input
                type="text"
                value={marker.name || searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  onChange({ ...marker, name: '' });
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Search biomarkers..."
                className="w-full p-2 border rounded-lg pr-8"
              />
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            </div>

            {showDropdown && (
              <div className="absolute z-10 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-48 overflow-auto">
                {filteredDefinitions.length === 0 ? (
                  <div className="p-2 text-sm text-gray-500">No markers found</div>
                ) : (
                  filteredDefinitions.map((def) => (
                    <button
                      key={def.name}
                      onClick={() => handleSelectMarker(def)}
                      className="w-full text-left px-3 py-2 hover:bg-gray-50 flex justify-between items-center"
                    >
                      <span className="text-sm font-medium">{def.name}</span>
                      <span className="text-xs text-gray-500">{def.category}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Value and Unit */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">Value</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={marker.value}
                onChange={(e) => onChange({ ...marker, value: e.target.value })}
                placeholder="Enter value"
                className={`w-full p-2 border rounded-lg ${
                  isOutOfRange ? 'border-red-300 bg-red-50' : ''
                }`}
              />
            </div>
            <div className="w-24">
              <label className="block text-xs text-gray-500 mb-1">Unit</label>
              <input
                type="text"
                value={marker.unit || selectedDef?.unit || ''}
                readOnly
                className="w-full p-2 border rounded-lg bg-gray-100"
              />
            </div>
          </div>

          {/* Reference Range Info */}
          {selectedDef && (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500">
                Reference: {selectedDef.reference_min} - {selectedDef.reference_max} {selectedDef.unit}
              </span>
              {isOutOfRange && (
                <span className="flex items-center text-red-600">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Out of range
                </span>
              )}
            </div>
          )}
        </div>

        {/* Remove Button */}
        {canRemove && (
          <button
            onClick={onRemove}
            className="p-2 text-gray-400 hover:text-red-500"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

function AddResultsForm({ definitions, onSave, onCancel, saving }) {
  const [labName, setLabName] = useState('');
  const [recordedAt, setRecordedAt] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [markers, setMarkers] = useState([{ name: '', value: '', unit: '' }]);
  const [errors, setErrors] = useState([]);

  const addMarker = () => {
    setMarkers([...markers, { name: '', value: '', unit: '' }]);
  };

  const removeMarker = (index) => {
    setMarkers(markers.filter((_, i) => i !== index));
  };

  const updateMarker = (index, newData) => {
    setMarkers(markers.map((m, i) => (i === index ? newData : m)));
  };

  const validate = () => {
    const newErrors = [];
    markers.forEach((marker, index) => {
      if (!marker.name) {
        newErrors.push(`Marker ${index + 1}: Please select a biomarker`);
      }
      if (!marker.value || parseFloat(marker.value) <= 0) {
        newErrors.push(`Marker ${index + 1}: Please enter a valid positive value`);
      }
    });
    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const validMarkers = markers
      .filter((m) => m.name && m.value)
      .map((m) => ({
        name: m.name,
        value: parseFloat(m.value),
        unit: m.unit,
      }));

    onSave(validMarkers, labName, new Date(recordedAt).toISOString());
  };

  return (
    <Card className="mb-6">
      <h3 className="font-semibold text-gray-900 mb-4">Add Blood Work Results</h3>

      {/* Date and Lab Name */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date
          </label>
          <input
            type="date"
            value={recordedAt}
            onChange={(e) => setRecordedAt(e.target.value)}
            className="w-full p-2 border rounded-lg"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Lab Name (optional)
          </label>
          <input
            type="text"
            value={labName}
            onChange={(e) => setLabName(e.target.value)}
            placeholder="e.g., Quest Diagnostics"
            className="w-full p-2 border rounded-lg"
          />
        </div>
      </div>

      {/* Marker Entries */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Results
        </label>
        {markers.map((marker, index) => (
          <MarkerEntry
            key={index}
            marker={marker}
            definitions={definitions}
            onChange={(newData) => updateMarker(index, newData)}
            onRemove={() => removeMarker(index)}
            canRemove={markers.length > 1}
          />
        ))}

        <button
          onClick={addMarker}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Add Another Marker
        </button>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          {errors.map((error, index) => (
            <p key={index} className="text-sm text-red-600">
              {error}
            </p>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <Button variant="secondary" onClick={onCancel} className="flex-1">
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={saving}
          className="flex-1"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Check className="w-4 h-4 mr-2" />
              Save Results
            </>
          )}
        </Button>
      </div>
    </Card>
  );
}

function MarkerCard({ marker, onView }) {
  const isOutOfRange =
    (marker.referenceMin && marker.latestValue < marker.referenceMin) ||
    (marker.referenceMax && marker.latestValue > marker.referenceMax);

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
      onClick={() => onView(marker.name)}
      className="hover:bg-gray-50 cursor-pointer"
    >
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-medium text-gray-900">{marker.name}</h4>
          <p className="text-xs text-gray-500">{marker.category}</p>
        </div>
        <div className="text-right">
          <p
            className={`font-semibold ${
              isOutOfRange ? 'text-red-600' : 'text-gray-900'
            }`}
          >
            {marker.latestValue} {marker.unit}
          </p>
          <p className="text-xs text-gray-500">{formatDate(marker.latestDate)}</p>
        </div>
      </div>
      {isOutOfRange && (
        <div className="mt-2 flex items-center text-xs text-red-600">
          <AlertCircle className="w-3 h-3 mr-1" />
          Outside reference range ({marker.referenceMin}-{marker.referenceMax})
        </div>
      )}
    </Card>
  );
}

function TrackedMarkersList({ markers, onViewMarker }) {
  // Group markers by category
  const groupedMarkers = markers.reduce((acc, marker) => {
    const cat = marker.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(marker);
    return acc;
  }, {});

  if (markers.length === 0) {
    return (
      <Card className="text-center py-8">
        <Droplet className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="font-medium text-gray-900">No blood work logged</p>
        <p className="text-sm text-gray-500 mt-1">
          Add your first results to start tracking
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedMarkers).map(([category, catMarkers]) => (
        <div key={category}>
          <h4 className="font-medium text-gray-700 mb-3">{category}</h4>
          <div className="space-y-3">
            {catMarkers.map((marker) => (
              <MarkerCard
                key={marker.name}
                marker={marker}
                onView={onViewMarker}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BloodWorkScreen({ onBack, onViewTrend }) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const {
    definitions,
    biomarkers,
    loading,
    error,
    addBiomarkers,
    getTrackedMarkers,
  } = useBiomarkers();

  const { doses } = useDoses();
  const { triggerAchievementCheck, addToast } = useAchievements();

  const trackedMarkers = getTrackedMarkers();

  // Count unique blood panels (by recorded_at date)
  const bloodPanelCount = useMemo(() => {
    if (!biomarkers || biomarkers.length === 0) return 0;
    const uniqueDates = new Set(biomarkers.map((b) => b.recorded_at?.split('T')[0]));
    return uniqueDates.size;
  }, [biomarkers]);

  const handleSave = async (markers, labName, recordedAt) => {
    setSaving(true);
    const result = await addBiomarkers(markers, labName, recordedAt);
    setSaving(false);

    if (result) {
      setShowAddForm(false);
      setSuccessMessage('Blood work results saved successfully!');
      addToast('Blood work saved successfully!', 'success');
      setTimeout(() => setSuccessMessage(''), 3000);

      // Trigger achievement check with blood panel count
      await triggerAchievementCheck(doses, { bloodPanels: bloodPanelCount + 1 });
    }
  };

  const handleViewMarker = (markerName) => {
    if (onViewTrend) {
      onViewTrend(markerName);
    }
  };

  return (
    <div>
      <BackButton onClick={onBack} />

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-red-100 rounded-lg">
          <Droplet className="w-6 h-6 text-red-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Blood Work</h2>
          <p className="text-sm text-gray-500">Track your biomarkers</p>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 text-sm flex items-center">
            <Check className="w-4 h-4 mr-2" />
            {successMessage}
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <Card className="mb-4 bg-red-50 border-red-200">
          <p className="text-red-700">{error}</p>
        </Card>
      )}

      {/* Add Form or Add Button */}
      {showAddForm ? (
        <AddResultsForm
          definitions={definitions}
          onSave={handleSave}
          onCancel={() => setShowAddForm(false)}
          saving={saving}
        />
      ) : (
        <Card className="mb-6">
          <Button
            variant="primary"
            onClick={() => setShowAddForm(true)}
            className="w-full"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Results
          </Button>
        </Card>
      )}

      {/* Tracked Markers List */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-4">Your Biomarkers</h3>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-20 bg-gray-200 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : (
          <TrackedMarkersList
            markers={trackedMarkers}
            onViewMarker={handleViewMarker}
          />
        )}
      </div>
    </div>
  );
}
