
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/common/Navbar';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { LiveMonitorPage } from './pages/LiveMonitorPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { HistoryPage } from './pages/HistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { FeaturesPage } from './pages/FeaturesPage';
import { ProfilePage } from './pages/ProfilePage';
import { AuthPage } from './pages/AuthPage';

import {
  NavTab,
  VitalMeasurement,
  DoctorAppointment,
  HistoryRecord,
  UserProfile,
  MonitoringSettings
} from './types/health';

import {
  healthApi,
  INITIAL_VITALS,
  INITIAL_APPOINTMENTS,
  INITIAL_HISTORY,
  INITIAL_PROFILE,
  INITIAL_SETTINGS
} from './services/api';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [vitals, setVitals] = useState<VitalMeasurement>(INITIAL_VITALS);
  const [appointments, setAppointments] = useState<DoctorAppointment[]>(INITIAL_APPOINTMENTS);
  const [history, setHistory] = useState<HistoryRecord[]>(INITIAL_HISTORY);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [settings, setSettings] = useState<MonitoringSettings>(INITIAL_SETTINGS);
  const [authDestination, setAuthDestination] = useState<NavTab>('dashboard');

  const isPortalMode = [
    'dashboard',
    'live-monitor',
    'statistics',
    'history',
    'settings',
    'profile'
  ].includes(currentTab);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [v, a, h, p, s] = await Promise.all([
          healthApi.getVitals(),
          healthApi.getAppointments(),
          healthApi.getHistory(),
          healthApi.getProfile(),
          healthApi.getSettings()
        ]);

        setVitals(v);
        setAppointments(a);
        setHistory(h);
        setProfile(p);
        setSettings(s);
      } catch (e) {}
    };

    loadData();
  }, []);

  const refreshHistory = async () => {
    const updated = await healthApi.getHistory();
    setHistory(updated);
  };

  const handleHomeNavigation = (tab: NavTab) => {
    const publicTabs: NavTab[] = [
      'how-it-works',
      'features',
      'about',
      'contact'
    ];

    if (publicTabs.includes(tab)) {
      setCurrentTab(tab);
      return;
    }

    setAuthDestination(tab);
    setCurrentTab('auth');
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col font-sans selection:bg-[#007AFF]/15">
      <Navbar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onGetStarted={() => {
          setAuthDestination('dashboard');
          setCurrentTab('auth');
        }}
        portalMode={isPortalMode}
        onTogglePortalMode={() =>
          setCurrentTab(isPortalMode ? 'home' : 'dashboard')
        }
      />

      <main className="flex-1 w-full pb-16">
        {currentTab === 'home' && (
          <HomePage onNavigate={handleHomeNavigation} />
        )}

        {currentTab === 'auth' && (
          <AuthPage
            onNavigate={setCurrentTab}
            destination={authDestination}
          />
        )}

        {currentTab === 'dashboard' && (
          <DashboardPage
            vitals={vitals}
            appointments={appointments}
            onNavigate={setCurrentTab}
          />
        )}

        {currentTab === 'live-monitor' && (
          <LiveMonitorPage
            onNavigate={setCurrentTab}
            onRefreshHistory={refreshHistory}
          />
        )}

        {currentTab === 'statistics' && (
          <StatisticsPage />
        )}

        {currentTab === 'history' && (
          <HistoryPage history={history} />
        )}

        {currentTab === 'settings' && (
          <SettingsPage
            settings={settings}
            onUpdateSettings={setSettings}
            onNavigate={setCurrentTab}
          />
        )}

        {currentTab === 'how-it-works' && (
          <HowItWorksPage
            onNavigate={(tab) => {
              const publicTabs: NavTab[] = [
                'home',
                'how-it-works',
                'features',
                'about',
                'contact'
              ];

              if (publicTabs.includes(tab)) {
                setCurrentTab(tab);
              } else {
                setAuthDestination(tab);
                setCurrentTab('auth');
              }
            }}
          />
        )}

        {currentTab === 'features' && (
          <FeaturesPage onNavigate={handleHomeNavigation} />
        )}

        {currentTab === 'profile' && (
          <ProfilePage
            profile={profile}
            onUpdateProfile={setProfile}
          />
        )}

        {(currentTab === 'about' || currentTab === 'contact') && (
          <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
            <h2 className="text-2xl font-bold capitalize text-[#111827]">
              {currentTab} OptiPulse Healthtech
            </h2>

            <p className="text-sm text-slate-500 leading-relaxed max-w-lg mx-auto">
              {currentTab === 'about'
                ? 'OptiPulse combines next-generation remote photoplethysmography (rPPG) with state-of-the-art neural inference models like PhysNet to empower users to measure their heart rate, respiration rate, and oxygen saturation without wearable hardware.'
                : 'Need enterprise integration or research partnerships? Contact our medical AI team at contact@healthtech-optipulse.ai'}
            </p>

            <button
              onClick={() => setCurrentTab('home')}
              className="btn-pill-dark px-6 py-2.5 text-xs font-semibold mt-4"
            >
              Back to Home
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200/60 py-6 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            © 2025 Healthtech Inc. All rights reserved.
            Advanced AI Health Monitoring.
          </p>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-semibold text-slate-500">
              PhysNet rPPG AI Engine: Connected
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

