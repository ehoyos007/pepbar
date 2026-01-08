import { useState } from 'react';
import { HomeScreen } from './screens/HomeScreen';
import { LogScreen } from './screens/LogScreen';
import { ReconScreen } from './screens/ReconScreen';
import { SurveyScreen } from './screens/SurveyScreen';
import { PlanScreen } from './screens/PlanScreen';

export function Pepbar() {
  const [activeTab, setActiveTab] = useState('home');

  const navigateTo = (tab) => setActiveTab(tab);
  const goHome = () => setActiveTab('home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'home':
        return <HomeScreen onNavigate={navigateTo} />;
      case 'log':
        return <LogScreen onBack={goHome} />;
      case 'recon':
        return <ReconScreen onBack={goHome} />;
      case 'survey':
        return <SurveyScreen onBack={goHome} />;
      case 'plan':
        return <PlanScreen onBack={goHome} />;
      default:
        return <HomeScreen onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto p-4 py-8">
        {renderScreen()}
      </div>
    </div>
  );
}
