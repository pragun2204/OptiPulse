import React, { useState, useEffect } from 'react';
import { ToggleSwitch } from '../components/common/ToggleSwitch';
import { MonitoringSettings, NavTab } from '../types/health';
import { healthApi } from '../services/api';
import { discoverApiBaseUrl, getApiBaseUrl, setApiBaseUrl } from '../services/platform';
import { 
  User, 
  Activity, 
  Server, 
  Bell, 
  Lock, 
  Shield, 
  HelpCircle, 
  Check, 
  ArrowLeft, 
  ChevronRight, 
  Wifi, 
  Smartphone, 
  RefreshCw,
  AlertCircle
} from 'lucide-react';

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
  const [mobileSubpage, setMobileSubpage] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<boolean>(false);

  // Server connection config state
  const [serverUrl, setServerUrlState] = useState<string>(getApiBaseUrl());
  const [pingStatus, setPingStatus] = useState<'idle' | 'testing' | 'connected' | 'error'>('idle');
  const [pingMessage, setPingMessage] = useState<string>('');

  useEffect(() => {
    let active = true;
    discoverApiBaseUrl().then((url) => {
      if (!active) return;
      setServerUrlState(url);
      setPingStatus('connected');
      setPingMessage(`Connected automatically to ${url}`);
    }).catch((error: unknown) => {
      if (!active) return;
      setPingStatus('error');
      setPingMessage(error instanceof Error ? error.message : 'Could not find the OptiPulse backend.');
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggle = async (key: keyof MonitoringSettings, val: boolean) => {
    const updated = { ...settings, [key]: val };
    onUpdateSettings(updated);
    await healthApi.updateSettings({ [key]: val });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleTestConnection = async (urlToTest?: string) => {
    const targetUrl = (urlToTest || serverUrl).trim().replace(/\/+$/, '');
    setPingStatus('testing');
    setPingMessage('Testing connection to backend...');

    try {
      const res = await fetch(`${targetUrl}/health`, { 
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: AbortSignal.timeout(4000)
      });
      if (res.ok) {
        const data = await res.json();
        setPingStatus('connected');
        setPingMessage(`Connected! Engine: ${data.engine || 'rPPG POS'}`);
      } else {
        setPingStatus('error');
        setPingMessage(`Server responded with HTTP ${res.status}`);
      }
    } catch (e: any) {
      setPingStatus('error');
      setPingMessage('Could not reach backend. Verify host & Wi-Fi.');
    }
  };

  const handleSaveServerUrl = () => {
    setApiBaseUrl(serverUrl);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
    handleTestConnection();
  };

  const navItems = [
    { id: 'profile', label: 'Profile', icon: User, action: () => onNavigate('profile') },
    { id: 'monitoring', label: 'Monitoring Preferences', icon: Activity, opensSubpage: true },
    { id: 'server', label: 'Backend Server Connection', icon: Server, opensSubpage: true },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Lock },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'help', label: 'Help & Support', icon: HelpCircle },
  ];

  // Mobile Subpage view: Backend Server Connection
  if (mobileSubpage === 'server') {
    return (
      <div className="max-w-md mx-auto px-4 py-4 space-y-6">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
          <button
            onClick={() => setMobileSubpage(null)}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-extrabold text-[#111827] tracking-tight">
              Backend Server
            </h1>
            <p className="text-xs font-medium text-slate-500">
              The app searches for the Python rPPG backend automatically. Use a URL only to override discovery.
            </p>
          </div>
        </div>

        <div className="soft-glass-card p-5 space-y-5">
          {/* Server URL Input */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Backend Endpoint URL
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={serverUrl}
                onChange={(e) => setServerUrlState(e.target.value)}
                placeholder="http://192.168.31.199:8000"
                className="flex-1 px-4 py-2.5 rounded-2xl bg-[#F5F7FA] border border-slate-200 text-xs text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
              />
              <button
                onClick={() => handleTestConnection()}
                disabled={pingStatus === 'testing'}
                className="btn-pill-dark px-4 py-2.5 text-xs font-bold"
              >
                {pingStatus === 'testing' ? 'Testing...' : 'Test'}
              </button>
            </div>
          </div>

          {/* Quick Select Presets */}
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Quick Connect Presets
            </span>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setServerUrlState('http://192.168.31.199:8000');
                  handleTestConnection('http://192.168.31.199:8000');
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#007AFF] transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Wifi className="w-4 h-4 text-[#007AFF]" />
                  <span>Wi-Fi LAN IP (Physical Mobile Phone)</span>
                </div>
                <span className="text-[11px] text-slate-400">192.168.31.199:8000</span>
              </button>

              <button
                onClick={() => {
                  setServerUrlState('http://10.0.2.2:8000');
                  handleTestConnection('http://10.0.2.2:8000');
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#007AFF] transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-emerald-500" />
                  <span>Android Emulator Default</span>
                </div>
                <span className="text-[11px] text-slate-400">10.0.2.2:8000</span>
              </button>

              <button
                onClick={() => {
                  setServerUrlState('http://localhost:8000');
                  handleTestConnection('http://localhost:8000');
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-[#007AFF] transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-purple-500" />
                  <span>USB ADB Reverse / Localhost</span>
                </div>
                <span className="text-[11px] text-slate-400">localhost:8000</span>
              </button>
            </div>
          </div>

          {/* Status Message */}
          {pingStatus !== 'idle' && (
            <div
              className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                pingStatus === 'connected'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : pingStatus === 'testing'
                  ? 'bg-blue-50 text-[#007AFF] border border-blue-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {pingStatus === 'connected' && <Check className="w-4 h-4 flex-shrink-0" />}
              {pingStatus === 'testing' && <RefreshCw className="w-4 h-4 animate-spin flex-shrink-0" />}
              {pingStatus === 'error' && <AlertCircle className="w-4 h-4 flex-shrink-0" />}
              <span>{pingMessage}</span>
            </div>
          )}

          <button
            onClick={handleSaveServerUrl}
            className="w-full py-3 rounded-2xl bg-[#007AFF] hover:bg-blue-600 text-white font-bold text-xs shadow-md shadow-[#007AFF]/25 transition-all"
          >
            Save & Connect
          </button>
        </div>

        {/* Instructions Card */}
        <div className="p-4 rounded-2xl bg-white border border-slate-100 text-xs text-slate-600 space-y-2">
          <p className="font-bold text-[#111827]">Connecting from Mobile:</p>
          <ol className="list-decimal list-inside space-y-1 text-[11px] text-slate-500">
            <li>Ensure backend runs: <code className="text-[#007AFF]">uvicorn backend.api:app --reload --host 0.0.0.0</code></li>
            <li>Connect phone and PC to the same Wi-Fi.</li>
            <li>Use IP <code className="text-[#007AFF]">192.168.31.199:8000</code>.</li>
            <li>If using USB cable, run: <code className="text-[#007AFF]">adb reverse tcp:8000 tcp:8000</code>.</li>
          </ol>
        </div>
      </div>
    );
  }

  // Mobile Subpage view: Monitoring Preferences (Screen 9)
  if (mobileSubpage === 'monitoring') {
    return (
      <div className="max-w-md mx-auto px-4 py-4 space-y-6">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
          <button
            onClick={() => setMobileSubpage(null)}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-extrabold text-[#111827] tracking-tight">
              Monitoring Preferences
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Customize your monitoring experience
            </p>
          </div>
        </div>

        <div className="soft-glass-card p-5 space-y-5">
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

        {savedToast && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
            <Check className="w-3.5 h-3.5" />
            <span>Preferences updated</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
          Settings
        </h1>
        <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
          Customize your monitoring experience
        </p>
      </div>

      {/* Mobile Menu List View matching Screen 8 */}
      <div className="md:hidden space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.action) {
                  item.action();
                } else if (item.id === 'server') {
                  setMobileSubpage('server');
                } else if (item.opensSubpage) {
                  setMobileSubpage('monitoring');
                } else {
                  setActiveTab(item.id);
                }
              }}
              className="w-full flex items-center justify-between p-4 rounded-2xl bg-white border border-slate-100 shadow-xs text-xs font-bold text-slate-700 hover:text-[#111827] transition-all"
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4 text-slate-500" />
                <span>{item.label}</span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </button>
          );
        })}
      </div>

      {/* Desktop Main Settings Card */}
      <div className="hidden md:block soft-glass-card p-6 sm:p-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Left Sidebar Menu */}
          <div className="md:col-span-4 lg:col-span-3 space-y-1.5 border-r border-slate-100 pr-6">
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

          {/* Right Panel: Active Setting */}
          <div className="md:col-span-8 lg:col-span-9 pl-4 space-y-8">
            {activeTab === 'server' ? (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold text-[#111827]">
                    Backend Server Connection
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Configure connection between this client and the Python rPPG backend server
                  </p>
                </div>

                <div className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Server API Endpoint
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={serverUrl}
                        onChange={(e) => setServerUrlState(e.target.value)}
                        placeholder="http://192.168.31.199:8000"
                        className="flex-1 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-[#111827] font-semibold focus:outline-none focus:ring-2 focus:ring-[#007AFF]/30"
                      />
                      <button
                        onClick={() => handleTestConnection()}
                        disabled={pingStatus === 'testing'}
                        className="btn-pill-dark px-4 py-2.5 text-xs font-bold"
                      >
                        {pingStatus === 'testing' ? 'Testing...' : 'Test'}
                      </button>
                    </div>
                  </div>

                  {pingStatus !== 'idle' && (
                    <div
                      className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                        pingStatus === 'connected'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : pingStatus === 'testing'
                          ? 'bg-blue-50 text-[#007AFF] border border-blue-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {pingStatus === 'connected' && <Check className="w-4 h-4 flex-shrink-0" />}
                      {pingStatus === 'testing' && <RefreshCw className="w-4 h-4 animate-spin flex-shrink-0" />}
                      {pingStatus === 'error' && <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                      <span>{pingMessage}</span>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setServerUrlState('http://192.168.31.199:8000');
                        handleTestConnection('http://192.168.31.199:8000');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700"
                    >
                      Wi-Fi IP (192.168.31.199:8000)
                    </button>
                    <button
                      onClick={() => {
                        setServerUrlState('http://localhost:8000');
                        handleTestConnection('http://localhost:8000');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[11px] font-semibold text-slate-700"
                    >
                      Localhost (8000)
                    </button>
                  </div>

                  <button
                    onClick={handleSaveServerUrl}
                    className="btn-pill-dark px-6 py-2.5 text-xs font-bold"
                  >
                    Save & Apply
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div>
                  <h2 className="text-lg font-bold text-[#111827]">
                    Monitoring Preferences
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Customize your monitoring experience
                  </p>
                </div>

                {/* Toggles List */}
                <div className="space-y-6 mt-6">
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
              </div>
            )}

            {savedToast && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
                <Check className="w-3.5 h-3.5" />
                <span>Settings updated</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
