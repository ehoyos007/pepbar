import { useState } from 'react';
import { HomeScreen } from './screens/HomeScreen';
import { LogScreen } from './screens/LogScreen';
import { ReconScreen } from './screens/ReconScreen';
import { SurveyScreen } from './screens/SurveyScreen';
import { PlanScreen } from './screens/PlanScreen';
import { EncyclopediaScreen } from './screens/EncyclopediaScreen';
import { PeptideDetailScreen } from './screens/PeptideDetailScreen';
import { InteractionCheckerScreen } from './screens/InteractionCheckerScreen';
import { ProgressPhotosScreen } from './screens/ProgressPhotosScreen';
import { BloodWorkScreen } from './screens/BloodWorkScreen';
import { BiomarkerTrendScreen } from './screens/BiomarkerTrendScreen';
import { AnalyticsDashboardScreen } from './screens/AnalyticsDashboardScreen';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { TemplatesScreen } from './screens/TemplatesScreen';
import { TemplateDetailScreen } from './screens/TemplateDetailScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ResponsiveNav } from './shared/ResponsiveNav';
import { supabase } from '../lib/supabase';

export function Pepbar() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedPeptide, setSelectedPeptide] = useState(null);
  const [selectedBiomarker, setSelectedBiomarker] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [encyclopediaFilters, setEncyclopediaFilters] = useState({ search: '', category: 'All' });

  const navigateTo = (tab) => setActiveTab(tab);
  const goHome = () => {
    setActiveTab('home');
    setSelectedPeptide(null);
  };

  const handleSelectPeptide = (peptide) => {
    setSelectedPeptide(peptide);
    setActiveTab('peptide-detail');
  };

  const handleBackToEncyclopedia = () => {
    setActiveTab('encyclopedia');
    // selectedPeptide is preserved so user can go back to detail if needed
  };

  const handleNavigateToStack = async (peptideName) => {
    // Find the peptide by name in encyclopedia and navigate to it
    try {
      const { data, error } = await supabase
        .from('peptide_encyclopedia')
        .select('*')
        .ilike('name', peptideName)
        .single();

      if (data && !error) {
        setSelectedPeptide(data);
        setActiveTab('peptide-detail');
      }
    } catch (err) {
      console.error('Failed to find peptide:', err);
    }
  };

  const handleAddToLog = (peptide) => {
    // Store the peptide info and navigate to log screen
    // The log screen will handle the actual adding
    setSelectedPeptide(peptide);
    setActiveTab('log');
  };

  const handleViewBiomarkerTrend = (markerName) => {
    setSelectedBiomarker(markerName);
    setActiveTab('biomarker-trend');
  };

  const handleBackToBloodWork = () => {
    setActiveTab('bloodwork');
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
    setActiveTab('template-detail');
  };

  const handleBackToTemplates = () => {
    setActiveTab('templates');
  };

  // Primary tabs that use the responsive navigation
  const primaryTabs = ['home', 'log', 'encyclopedia', 'analytics', 'settings'];
  const isPrimaryTab = primaryTabs.includes(activeTab);

  const renderPrimaryScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen onNavigate={navigateTo} />;
      case 'log':
        // No onBack - navigation handled by ResponsiveNav
        return <LogScreen prefilledPeptide={selectedPeptide} />;
      case 'encyclopedia':
        return (
          <EncyclopediaScreen
            onSelectPeptide={handleSelectPeptide}
          />
        );
      case 'analytics':
        return <AnalyticsDashboardScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <HomeScreen onNavigate={navigateTo} />;
    }
  };

  const renderSecondaryScreen = () => {
    switch (activeTab) {
      case 'recon':
        return <ReconScreen onBack={goHome} />;
      case 'survey':
        return <SurveyScreen onBack={goHome} />;
      case 'plan':
        return <PlanScreen onBack={goHome} />;
      case 'interactions':
        return <InteractionCheckerScreen onBack={goHome} />;
      case 'photos':
        return <ProgressPhotosScreen onBack={goHome} />;
      case 'bloodwork':
        return (
          <BloodWorkScreen
            onBack={goHome}
            onViewTrend={handleViewBiomarkerTrend}
          />
        );
      case 'biomarker-trend':
        return (
          <BiomarkerTrendScreen
            markerName={selectedBiomarker}
            onBack={handleBackToBloodWork}
          />
        );
      case 'achievements':
        return <AchievementsScreen onBack={goHome} />;
      case 'templates':
        return (
          <TemplatesScreen
            onBack={goHome}
            onSelectTemplate={handleSelectTemplate}
          />
        );
      case 'template-detail':
        return (
          <TemplateDetailScreen
            template={selectedTemplate}
            onBack={handleBackToTemplates}
            onNavigateToPlan={() => setActiveTab('plan')}
          />
        );
      case 'peptide-detail':
        return (
          <PeptideDetailScreen
            peptide={selectedPeptide}
            onBack={handleBackToEncyclopedia}
            onNavigateToStack={handleNavigateToStack}
            onAddToLog={handleAddToLog}
          />
        );
      default:
        return null;
    }
  };

  // Primary screens use ResponsiveNav, secondary screens use standalone layout
  if (isPrimaryTab) {
    return (
      <ResponsiveNav activeTab={activeTab} onNavigate={navigateTo}>
        {renderPrimaryScreen()}
      </ResponsiveNav>
    );
  }

  // Secondary screens with their own back navigation
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto p-4 py-8">
        {renderSecondaryScreen()}
      </div>
    </div>
  );
}
