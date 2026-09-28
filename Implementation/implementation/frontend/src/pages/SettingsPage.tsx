import React, { useState } from 'react';
import { ToggleSwitch } from '../components/common/ToggleSwitch';
import { MonitoringSettings, NavTab } from '../types/health';
import { healthApi } from '../services/api';
import { User, Activity, Bell, Lock, Shield, HelpCircle, Check } from 'lucide-react';

interface SettingsPageProps {
  settings: MonitoringSettings;
  onUpdateSettings: (newSettings: MonitoringSettings) => void;
  onNavigate: (tab: NavTab) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<string>('monitoring');
  const [savedToast, setSavedToast] = useState<boolean>(false);

  const handleToggle = async (key: keyof MonitoringSettings, val: boolean) => {
    const updated = { ...settings, [key]: val };
    onUpdateSettings(updated);
    await healthApi.updateSettings({ [key]: val });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const navItems = [
    { id: 'profile', label: 'Profile', icon: User, action: () => onNavigate('profile') },
    { id: 'monitoring', label: 'Monitoring', icon: Activity },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Lock },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
          Settings
        </h1>
        <p className="text-sm font-medium text-slate-500 mt-1">
          Customize your monitoring experience
        </p>
      </div>

      {/* Main Settings Card */}
      <div className="soft-glass-card p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Sidebar Menu matching screenshot */}
          <div className="md:col-span-4 lg:col-span-3 space-y-1.5 border-b md:border-b-0 md:border-r border-slate-100 pb-6 md:pb-0 md:pr-6">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.action) {
                      item.action();
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
                    isActive
                      ? 'bg-slate-100/90 text-[#111827] shadow-xs'
                      : 'text-slate-500 hover:text-[#111827] hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#111827]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Panel: Monitoring Preferences toggles */}
          <div className="md:col-span-8 lg:col-span-9 md:pl-4 space-y-8">
            <div>
              <h2 className="text-lg font-bold text-[#111827]">
                Monitoring Preferences
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Customize your monitoring experience
              </p>
            </div>

            {/* Toggles List matching screenshot */}
            <div className="space-y-6">
              {/* Item 1 */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <h3 className="text-xs font-bold text-[#111827]">
                    Heart Rate Monitoring
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Enable continuous heart rate tracking
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.heartRateMonitoring}
                  onChange={(val) => handleToggle('heartRateMonitoring', val)}
                />
              </div>

              {/* Item 2 */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <h3 className="text-xs font-bold text-[#111827]">
                    Respiration Rate Monitoring
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Enable breathing rate tracking
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.respirationRateMonitoring}
                  onChange={(val) => handleToggle('respirationRateMonitoring', val)}
                />
              </div>

              {/* Item 3 */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <h3 className="text-xs font-bold text-[#111827]">
                    SpO2 Monitoring
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Enable blood oxygen level tracking
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.spo2Monitoring}
                  onChange={(val) => handleToggle('spo2Monitoring', val)}
                />
              </div>

              {/* Item 4 */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <h3 className="text-xs font-bold text-[#111827]">
                    Stress Level Monitoring
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Enable stress level analysis
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.stressLevelMonitoring}
                  onChange={(val) => handleToggle('stressLevelMonitoring', val)}
                />
              </div>

              {/* Item 5 */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <h3 className="text-xs font-bold text-[#111827]">
                    Real-time Alerts
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Get notified for abnormal readings
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.realTimeAlerts}
                  onChange={(val) => handleToggle('realTimeAlerts', val)}
                />
              </div>
            </div>

            {/* Saved indicator */}
            {savedToast && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
                <Check className="w-3.5 h-3.5" />
                <span>Preferences updated</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
