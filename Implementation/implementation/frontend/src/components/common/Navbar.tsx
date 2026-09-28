import React from 'react';
import { BrandLogo } from './Icons3D';
import { NavTab } from '../../types/health';
import { Bell, Video } from 'lucide-react';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onGetStarted: () => void;
  portalMode: boolean;
  onTogglePortalMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onGetStarted,
  portalMode,
}) => {
  // Public tabs as seen in screen 1, 7, 8
  const publicTabs: { id: NavTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'features', label: 'Features' },
    { id: 'how-it-works', label: 'How It Works' },
    { id: 'contact', label: 'Contact' },
  ];

  // Portal tabs as seen in screen 2, 3, 4, 5, 6, 9
  const portalTabs: { id: NavTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'live-monitor', label: 'Live Monitor' },
    { id: 'statistics', label: 'Statistics' },
    { id: 'history', label: 'History' },
    { id: 'settings', label: 'Settings' },
  ];

  const activeTabs = portalMode ? portalTabs : publicTabs;

  return (
    <header className="sticky top-0 z-50 w-full bg-[#F5F7FA]/80 backdrop-blur-md border-b border-slate-200/50 py-3.5 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <BrandLogo onClick={() => onSelectTab('home')} />

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-1.5 bg-white/70 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200/60 shadow-sm">
          {activeTabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`text-sm font-semibold transition-all duration-200 px-4 py-1.5 rounded-full ${
                  isActive
                    ? 'bg-[#111827] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#111827] hover:bg-slate-100/60'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {!portalMode ? (
            <>
              <button
                onClick={onGetStarted}
                className="btn-pill-dark px-5 py-2 text-sm shadow-sm"
              >
                Get Started
              </button>
            </>
          ) : (
            <>
              {/* Quick Launch Live Monitor Button */}
              <button
                onClick={() => onSelectTab('live-monitor')}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all ${
                  currentTab === 'live-monitor'
                    ? 'bg-rose-500 text-white shadow-sm animate-pulse-subtle'
                    : 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                }`}
                title="Start Live Monitoring"
              >
                <Video className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Live rPPG</span>
              </button>

              {/* Notification Bell */}
              <button 
                onClick={() => onSelectTab('settings')}
                className="w-9 h-9 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-[#111827] hover:bg-slate-50 transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>

              {/* User Profile Avatar */}
              <button 
                onClick={() => onSelectTab('profile')}
                className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-transform hover:scale-105 ${
                  currentTab === 'profile' ? 'border-[#111827] ring-2 ring-slate-300' : 'border-slate-200'
                }`}
                title="View Profile (John Doe)"
              >
                <img 
                  src="/assets/profile_user.png" 
                  alt="John Doe" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    // Fallback initials avatar if image not found
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mobile Nav strip */}
      <div className="flex md:hidden items-center justify-center gap-1 mt-2.5 overflow-x-auto py-1">
        {activeTabs.map((tab) => {
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap ${
                isActive
                  ? 'bg-[#111827] text-white'
                  : 'text-slate-600 bg-white/60'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </header>
  );
};
