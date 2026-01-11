import { useState, useEffect } from 'react';
import {
  Settings,
  User,
  Mail,
  LogOut,
  Bell,
  Info,
  ExternalLink,
  ChevronRight,
  Save,
  Loader2,
  Check,
  RefreshCw,
} from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { BackButton } from '../shared/BackButton';
import { useAuth } from '../../contexts/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import { useAchievements } from '../../contexts/AchievementContext';

const experienceLevels = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

function ProfileSection({ profile, onChange, saving }) {
  return (
    <Card className="mb-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-blue-100 rounded-lg">
          <User className="w-5 h-5 text-blue-600" />
        </div>
        <h3 className="font-semibold text-gray-900">Profile</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Display Name
          </label>
          <input
            type="text"
            value={profile.display_name || ''}
            onChange={(e) => onChange({ ...profile, display_name: e.target.value })}
            placeholder="Your name"
            className="w-full p-2 border rounded-lg"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Age
            </label>
            <input
              type="number"
              value={profile.age || ''}
              onChange={(e) => onChange({ ...profile, age: parseInt(e.target.value) || null })}
              placeholder="Age"
              min="18"
              max="120"
              className="w-full p-2 border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Weight (lbs)
            </label>
            <input
              type="number"
              value={profile.weight_lbs || ''}
              onChange={(e) => onChange({ ...profile, weight_lbs: parseInt(e.target.value) || null })}
              placeholder="Weight"
              min="50"
              max="500"
              className="w-full p-2 border rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Experience Level
          </label>
          <select
            value={profile.experience_level || 'beginner'}
            onChange={(e) => onChange({ ...profile, experience_level: e.target.value })}
            className="w-full p-2 border rounded-lg"
          >
            {experienceLevels.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </Card>
  );
}

function AccountSection({ email, onSignOut, signingOut }) {
  return (
    <Card className="mb-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-purple-100 rounded-lg">
          <Mail className="w-5 h-5 text-purple-600" />
        </div>
        <h3 className="font-semibold text-gray-900">Account</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-500 mb-1">Email</label>
          <div className="p-2 bg-gray-50 rounded-lg text-gray-700">{email || 'Not set'}</div>
        </div>

        <Button
          variant="secondary"
          onClick={onSignOut}
          disabled={signingOut}
          className="w-full"
        >
          {signingOut ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <LogOut className="w-4 h-4 mr-2" />
          )}
          Sign Out
        </Button>
      </div>
    </Card>
  );
}

function NotificationsSection() {
  const [enabled, setEnabled] = useState(false);

  return (
    <Card className="mb-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-yellow-100 rounded-lg">
          <Bell className="w-5 h-5 text-yellow-600" />
        </div>
        <h3 className="font-semibold text-gray-900">Notifications</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-gray-900">Dose Reminders</p>
            <p className="text-sm text-gray-500">Get reminded when doses are due</p>
          </div>
          <button
            onClick={() => setEnabled(!enabled)}
            className={`w-12 h-6 rounded-full transition-colors ${
              enabled ? 'bg-blue-600' : 'bg-gray-300'
            }`}
          >
            <div
              className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500">
            Notification configuration coming soon. Will integrate with n8n webhooks.
          </p>
        </div>
      </div>
    </Card>
  );
}

function AboutSection({ onReplayOnboarding }) {
  return (
    <Card className="mb-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 bg-gray-100 rounded-lg">
          <Info className="w-5 h-5 text-gray-600" />
        </div>
        <h3 className="font-semibold text-gray-900">About</h3>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between py-2">
          <span className="text-gray-600">Version</span>
          <Badge variant="gray">2.0.0</Badge>
        </div>

        <button
          onClick={onReplayOnboarding}
          className="w-full flex items-center justify-between py-2 text-left hover:bg-gray-50 rounded"
        >
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-gray-500" />
            <span className="text-gray-700">Replay Onboarding</span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400" />
        </button>

        <a
          href="https://example.com/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-between py-2 text-left hover:bg-gray-50 rounded"
        >
          <span className="text-gray-700">Privacy Policy</span>
          <ExternalLink className="w-4 h-4 text-gray-400" />
        </a>

        <a
          href="https://example.com/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-between py-2 text-left hover:bg-gray-50 rounded"
        >
          <span className="text-gray-700">Terms of Service</span>
          <ExternalLink className="w-4 h-4 text-gray-400" />
        </a>

        <div className="pt-3 border-t">
          <p className="text-xs text-gray-500 text-center">
            This app is for educational and tracking purposes only. Always consult
            with a qualified healthcare provider before starting any peptide protocol.
          </p>
        </div>
      </div>
    </Card>
  );
}

export function SettingsScreen({ onBack, onReplayOnboarding }) {
  const { user, signOut } = useAuth();
  const { profile, loading, updateProfile } = useProfile();
  const { addToast } = useAchievements();
  const [localProfile, setLocalProfile] = useState({});
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize local profile from loaded profile
  useEffect(() => {
    if (profile) {
      setLocalProfile({
        display_name: profile.display_name || '',
        age: profile.age || '',
        weight_lbs: profile.weight_lbs || '',
        experience_level: profile.experience_level || 'beginner',
      });
    }
  }, [profile]);

  const handleProfileChange = (newProfile) => {
    setLocalProfile(newProfile);
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(localProfile);
      addToast('Profile saved successfully!', 'success');
      setHasChanges(false);
    } catch (error) {
      addToast('Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      addToast('Failed to sign out', 'error');
      setSigningOut(false);
    }
  };

  const handleReplayOnboarding = () => {
    if (onReplayOnboarding) {
      onReplayOnboarding();
    } else {
      addToast('Onboarding replay coming soon!', 'info');
    }
  };

  if (loading) {
    return (
      <div>
        {onBack && <BackButton onClick={onBack} />}
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 rounded animate-pulse w-48" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 bg-gray-200 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {onBack && <BackButton onClick={onBack} />}

      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gray-100 rounded-lg">
          <Settings className="w-6 h-6 text-gray-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
          <p className="text-sm text-gray-500">Manage your account</p>
        </div>
      </div>

      <ProfileSection
        profile={localProfile}
        onChange={handleProfileChange}
        saving={saving}
      />

      {/* Save Button - Only show if there are changes */}
      {hasChanges && (
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={saving}
          className="w-full mb-4"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </>
          )}
        </Button>
      )}

      <AccountSection
        email={user?.email}
        onSignOut={handleSignOut}
        signingOut={signingOut}
      />

      <NotificationsSection />

      <AboutSection onReplayOnboarding={handleReplayOnboarding} />
    </div>
  );
}
