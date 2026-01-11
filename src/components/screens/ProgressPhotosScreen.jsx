import { useState, useRef, useMemo } from 'react';
import { Camera, X, Check, Loader2, Image, Trash2, Maximize2, GitCompare, Filter } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { useProgressPhotos } from '../../hooks/useProgressPhotos';
import { useAchievements } from '../../contexts/AchievementContext';
import { useDoses } from '../../hooks/useDoses';

const poseOptions = [
  { value: 'front', label: 'Front' },
  { value: 'side', label: 'Side' },
  { value: 'back', label: 'Back' },
];

const poseFilterOptions = [
  { value: 'all', label: 'All Poses' },
  ...poseOptions,
];

function PhotoPreview({ file, onSave, onCancel, uploading, uploadProgress }) {
  const [pose, setPose] = useState('front');
  const [notes, setNotes] = useState('');
  const previewUrl = file ? URL.createObjectURL(file) : null;

  const handleSave = () => {
    onSave(pose, notes);
  };

  return (
    <Card className="mb-6">
      <h3 className="font-semibold text-gray-900 mb-4">New Photo</h3>

      {previewUrl && (
        <div className="mb-4 relative">
          <img
            src={previewUrl}
            alt="Preview"
            className="w-full rounded-lg object-cover max-h-64"
          />
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pose
          </label>
          <div className="flex gap-2">
            {poseOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setPose(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pose === option.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any notes about this photo..."
            className="w-full p-3 border rounded-lg resize-none"
            rows={2}
          />
        </div>

        {uploading && (
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={onCancel}
            disabled={uploading}
            className="flex-1"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={uploading}
            className="flex-1"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Save
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}

function FullSizePhotoModal({ photo, onClose, onDelete }) {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-full text-white"
      >
        <X className="w-6 h-6" />
      </button>

      <div className="max-w-3xl w-full">
        <img
          src={photo.imageUrl}
          alt={`Progress photo - ${photo.pose}`}
          className="w-full rounded-lg object-contain max-h-[70vh]"
        />
        <div className="mt-4 text-center">
          <Badge variant="gray" className="text-white bg-white/20">
            {photo.pose}
          </Badge>
          <p className="text-white mt-2">{formatDate(photo.taken_at)}</p>
          {photo.notes && (
            <p className="text-gray-300 text-sm mt-1">{photo.notes}</p>
          )}
          <button
            onClick={() => {
              onDelete(photo.id, photo.image_path);
              onClose();
            }}
            className="mt-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm"
          >
            <Trash2 className="w-4 h-4 inline mr-2" />
            Delete Photo
          </button>
        </div>
      </div>
    </div>
  );
}

function ComparisonView({ photos, onClose }) {
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 flex flex-col p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-white font-semibold">Compare Photos</h3>
        <button
          onClick={onClose}
          className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 flex gap-4 items-center justify-center">
        {photos.map((photo, index) => (
          <div key={photo.id} className="flex-1 max-w-md text-center">
            <div className="aspect-square bg-gray-800 rounded-lg overflow-hidden">
              <img
                src={photo.imageUrl}
                alt={`Comparison ${index + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-3">
              <Badge variant="gray" className="text-white bg-white/20">
                {photo.pose}
              </Badge>
              <p className="text-white text-sm mt-2">{formatDate(photo.taken_at)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhotoCard({ photo, onDelete, onClick, compareMode, isSelected, onToggleSelect }) {
  const [showDelete, setShowDelete] = useState(false);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleClick = () => {
    if (compareMode) {
      onToggleSelect(photo);
    } else {
      onClick(photo);
    }
  };

  return (
    <div className="relative group">
      <div
        onClick={handleClick}
        className={`aspect-square rounded-lg overflow-hidden bg-gray-100 cursor-pointer transition-all ${
          compareMode && isSelected ? 'ring-4 ring-blue-500' : ''
        }`}
      >
        {photo.imageUrl ? (
          <img
            src={photo.imageUrl}
            alt={`Progress photo - ${photo.pose}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Image className="w-8 h-8 text-gray-400" />
          </div>
        )}

        {compareMode && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <div
              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
                isSelected ? 'bg-blue-500 border-blue-500' : 'border-white'
              }`}
            >
              {isSelected && <Check className="w-5 h-5 text-white" />}
            </div>
          </div>
        )}
      </div>

      <div className="mt-2">
        <div className="flex items-center justify-between">
          <Badge variant="gray">{photo.pose}</Badge>
          <span className="text-xs text-gray-500">{formatDate(photo.taken_at)}</span>
        </div>
        {photo.notes && (
          <p className="text-xs text-gray-600 mt-1 truncate">{photo.notes}</p>
        )}
      </div>

      {/* Delete button on hover (only in normal mode) */}
      {!compareMode && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowDelete(true);
          }}
          className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      )}

      {/* Delete confirmation */}
      {showDelete && (
        <div className="absolute inset-0 bg-black/70 rounded-lg flex items-center justify-center">
          <div className="text-center p-4">
            <p className="text-white text-sm mb-3">Delete this photo?</p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDelete(false)}
                className="px-3 py-1 bg-gray-500 text-white rounded text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDelete(photo.id, photo.image_path);
                  setShowDelete(false);
                }}
                className="px-3 py-1 bg-red-500 text-white rounded text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PhotoFilters({ poseFilter, setPoseFilter, dateRange, setDateRange }) {
  return (
    <Card className="mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Filter className="w-4 h-4 text-gray-500" />
        <span className="text-sm font-medium text-gray-700">Filters</span>
      </div>
      <div className="flex flex-wrap gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Pose</label>
          <select
            value={poseFilter}
            onChange={(e) => setPoseFilter(e.target.value)}
            className="px-3 py-1.5 border rounded-lg text-sm"
          >
            {poseFilterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">From</label>
          <input
            type="date"
            value={dateRange.from}
            onChange={(e) => setDateRange((prev) => ({ ...prev, from: e.target.value }))}
            className="px-3 py-1.5 border rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">To</label>
          <input
            type="date"
            value={dateRange.to}
            onChange={(e) => setDateRange((prev) => ({ ...prev, to: e.target.value }))}
            className="px-3 py-1.5 border rounded-lg text-sm"
          />
        </div>
      </div>
    </Card>
  );
}

function PhotoGallery({
  photos,
  onDelete,
  loading,
  compareMode,
  selectedForCompare,
  onToggleSelect,
  onPhotoClick,
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-square rounded-lg bg-gray-200 animate-pulse" />
        ))}
      </div>
    );
  }

  if (photos.length === 0) {
    return (
      <Card className="text-center py-8">
        <Image className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="font-medium text-gray-900">No photos yet</p>
        <p className="text-sm text-gray-500 mt-1">
          Take your first progress photo to start tracking
        </p>
      </Card>
    );
  }

  // Group photos by month
  const groupedPhotos = photos.reduce((acc, photo) => {
    const date = new Date(photo.taken_at);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthLabel = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    if (!acc[monthKey]) {
      acc[monthKey] = { label: monthLabel, photos: [] };
    }
    acc[monthKey].photos.push(photo);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.entries(groupedPhotos)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([monthKey, { label, photos: monthPhotos }]) => (
          <div key={monthKey}>
            <h4 className="font-medium text-gray-700 mb-3">{label}</h4>
            <div className="grid grid-cols-2 gap-4">
              {monthPhotos.map((photo) => (
                <PhotoCard
                  key={photo.id}
                  photo={photo}
                  onDelete={onDelete}
                  onClick={onPhotoClick}
                  compareMode={compareMode}
                  isSelected={selectedForCompare.some((p) => p.id === photo.id)}
                  onToggleSelect={onToggleSelect}
                />
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}

export function ProgressPhotosScreen({ onBack }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [fullSizePhoto, setFullSizePhoto] = useState(null);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState([]);
  const [showComparison, setShowComparison] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [poseFilter, setPoseFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ from: '', to: '' });

  const {
    photos,
    loading,
    uploading,
    uploadProgress,
    error,
    uploadPhoto,
    deletePhoto,
  } = useProgressPhotos();

  const { doses } = useDoses();
  const { triggerAchievementCheck, addToast } = useAchievements();

  // Filter photos
  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      // Pose filter
      if (poseFilter !== 'all' && photo.pose !== poseFilter) {
        return false;
      }

      // Date range filter
      if (dateRange.from) {
        const photoDate = new Date(photo.taken_at);
        const fromDate = new Date(dateRange.from);
        if (photoDate < fromDate) return false;
      }

      if (dateRange.to) {
        const photoDate = new Date(photo.taken_at);
        const toDate = new Date(dateRange.to);
        toDate.setHours(23, 59, 59, 999);
        if (photoDate > toDate) return false;
      }

      return true;
    });
  }, [photos, poseFilter, dateRange]);

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
    event.target.value = '';
  };

  const handleSave = async (pose, notes) => {
    if (!selectedFile) return;

    const result = await uploadPhoto(selectedFile, pose, notes);
    if (result) {
      setSelectedFile(null);
      setSuccessMessage('Photo saved successfully!');
      addToast('Photo uploaded successfully!', 'success');
      setTimeout(() => setSuccessMessage(''), 3000);

      // Trigger achievement check with photo count
      await triggerAchievementCheck(doses, { photos: photos.length + 1 });
    }
  };

  const handleCancel = () => {
    setSelectedFile(null);
  };

  const handleDelete = async (photoId, imagePath) => {
    await deletePhoto(photoId, imagePath);
  };

  const handleToggleCompare = (photo) => {
    setSelectedForCompare((prev) => {
      const isSelected = prev.some((p) => p.id === photo.id);
      if (isSelected) {
        return prev.filter((p) => p.id !== photo.id);
      }
      if (prev.length >= 2) {
        return [prev[1], photo];
      }
      return [...prev, photo];
    });
  };

  const handleCompare = () => {
    if (selectedForCompare.length === 2) {
      setShowComparison(true);
    }
  };

  const exitCompareMode = () => {
    setCompareMode(false);
    setSelectedForCompare([]);
  };

  return (
    <div>
      <BackButton onClick={onBack} />

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Camera className="w-6 h-6 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Progress Photos</h2>
          <p className="text-sm text-gray-500">Track your visual progress</p>
        </div>
      </div>

      {/* Success message */}
      {successMessage && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 text-sm flex items-center">
            <Check className="w-4 h-4 mr-2" />
            {successMessage}
          </p>
        </div>
      )}

      {/* Error message */}
      {error && (
        <Card className="mb-4 bg-red-50 border-red-200">
          <p className="text-red-700">{error}</p>
        </Card>
      )}

      {/* Photo preview/upload form */}
      {selectedFile ? (
        <PhotoPreview
          file={selectedFile}
          onSave={handleSave}
          onCancel={handleCancel}
          uploading={uploading}
          uploadProgress={uploadProgress}
        />
      ) : (
        <Card className="mb-6">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept="image/*"
            capture="environment"
            className="hidden"
          />
          <Button
            variant="primary"
            onClick={() => fileInputRef.current?.click()}
            className="w-full"
          >
            <Camera className="w-5 h-5 mr-2" />
            Take Photo
          </Button>
          <p className="text-xs text-gray-500 text-center mt-2">
            Opens camera on mobile devices
          </p>
        </Card>
      )}

      {/* Gallery Controls */}
      {photos.length > 0 && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Your Photos</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-lg text-sm ${
                showFilters ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
              }`}
            >
              <Filter className="w-4 h-4" />
            </button>
            <button
              onClick={() => (compareMode ? exitCompareMode() : setCompareMode(true))}
              className={`px-3 py-2 rounded-lg text-sm font-medium ${
                compareMode
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <GitCompare className="w-4 h-4 inline mr-1" />
              {compareMode ? 'Exit Compare' : 'Compare'}
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      {showFilters && (
        <PhotoFilters
          poseFilter={poseFilter}
          setPoseFilter={setPoseFilter}
          dateRange={dateRange}
          setDateRange={setDateRange}
        />
      )}

      {/* Compare Mode Bar */}
      {compareMode && (
        <Card className="mb-4 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <p className="text-sm text-blue-700">
              Select 2 photos to compare ({selectedForCompare.length}/2 selected)
            </p>
            <Button
              variant="primary"
              onClick={handleCompare}
              disabled={selectedForCompare.length !== 2}
              className="text-sm"
            >
              <Maximize2 className="w-4 h-4 mr-1" />
              Compare
            </Button>
          </div>
        </Card>
      )}

      {/* Photo Gallery */}
      <div className="mb-6">
        <PhotoGallery
          photos={filteredPhotos}
          onDelete={handleDelete}
          loading={loading}
          compareMode={compareMode}
          selectedForCompare={selectedForCompare}
          onToggleSelect={handleToggleCompare}
          onPhotoClick={setFullSizePhoto}
        />
      </div>

      {/* Full Size Photo Modal */}
      {fullSizePhoto && (
        <FullSizePhotoModal
          photo={fullSizePhoto}
          onClose={() => setFullSizePhoto(null)}
          onDelete={handleDelete}
        />
      )}

      {/* Comparison View */}
      {showComparison && selectedForCompare.length === 2 && (
        <ComparisonView
          photos={selectedForCompare}
          onClose={() => setShowComparison(false)}
        />
      )}
    </div>
  );
}
