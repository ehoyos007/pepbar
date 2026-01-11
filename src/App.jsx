import { useState, useEffect } from 'react'
import { Pepbar } from './components/Pepbar'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { AchievementProvider } from './contexts/AchievementContext'
import ErrorBoundary from './components/ErrorBoundary'
import AuthScreen from './components/screens/AuthScreen'
import { OnboardingScreen } from './components/screens/OnboardingScreen'
import { useProfile } from './hooks/useProfile'
import { Loader2 } from 'lucide-react'

function AuthenticatedApp() {
  const { profile, loading: profileLoading } = useProfile()
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [onboardingChecked, setOnboardingChecked] = useState(false)

  useEffect(() => {
    if (!profileLoading) {
      // Show onboarding for users who haven't seen it (including new users with no profile)
      const shouldShowOnboarding = !profile || profile.has_seen_onboarding !== true
      setShowOnboarding(shouldShowOnboarding)
      setOnboardingChecked(true)
    }
  }, [profile, profileLoading])

  if (profileLoading || !onboardingChecked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    )
  }

  if (showOnboarding) {
    return (
      <OnboardingScreen
        onComplete={() => setShowOnboarding(false)}
        onSkip={() => setShowOnboarding(false)}
      />
    )
  }

  return (
    <AchievementProvider>
      <Pepbar />
    </AchievementProvider>
  )
}

function AppContent() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    )
  }

  if (!user) {
    return <AuthScreen />
  }

  return <AuthenticatedApp />
}

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  )
}

export default App
