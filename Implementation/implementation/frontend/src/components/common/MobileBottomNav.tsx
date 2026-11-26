import React from 'react';
import { LayoutGrid, Plus, BarChart2, User, Sparkles } from 'lucide-react';
import { NavTab } from '../../types/health';

interface MobileBottomNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({ currentTab, onSelectTab }) => {
  const isAssistantActive = currentTab === 'assistant';
  const isDashboardActive = currentTab === 'dashboard';
  const isLiveActive = currentTab === 'live-monitor';
  const isStatsActive = currentTab === 'statistics';
  const isProfileActive = currentTab === 'profile' || currentTab === 'settings' || currentTab === 'monitoring-preferences';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200/80 pl-[calc(1rem+var(--sal))] pr-[calc(1rem+var(--sar))] pt-2 pb-[calc(0.6rem+var(--sab))] shadow-[0_-4px_20px_rgba(0,0,0,0.06)] md:hidden">
      <div className="max-w-md mx-auto flex items-center justify-between relative">
        {/* 1. Assistant */}
        <button
          onClick={() => onSelectTab('assistant')}
          aria-label="Assistant"
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            isAssistantActive ? 'text-[#007AFF] font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <Sparkles className={`w-5 h-5 ${isAssistantActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[11px] mt-1 font-medium">Assistant</span>
        </button>

        {/* 2. Dashboard */}
        <button
          onClick={() => onSelectTab('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            isDashboardActive ? 'text-[#007AFF] font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <LayoutGrid className={`w-5 h-5 ${isDashboardActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[11px] mt-1 font-medium">Dashboard</span>
        </button>

        {/* 3. Center Floating Live Button (+) */}
        <div className="flex flex-col items-center justify-center flex-1 -mt-7">
          <button
            onClick={() => onSelectTab('live-monitor')}
            className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95 ${
              isLiveActive
                ? 'bg-gradient-to-tr from-[#0052CC] to-[#00D4FF] text-white ring-4 ring-white shadow-[#007AFF]/40'
                : 'bg-gradient-to-tr from-[#0052CC] via-[#007AFF] to-[#00D4FF] text-white ring-4 ring-white shadow-[#007AFF]/30'
            }`}
            title="Start Live rPPG Scan"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
          <span className={`text-[11px] mt-1 ${isLiveActive ? 'text-[#007AFF] font-bold' : 'text-slate-500 font-medium'}`}>
            Live
          </span>
        </div>

        {/* 4. Stats */}
        <button
          onClick={() => onSelectTab('statistics')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            isStatsActive ? 'text-[#007AFF] font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <div className="relative">
            <BarChart2 className={`w-5 h-5 ${isStatsActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
            <span className="absolute -top-1 -right-1 text-[8px] text-amber-500">★</span>
          </div>
          <span className="text-[11px] mt-1 font-medium">Stats</span>
        </button>

        {/* 5. Profile */}
        <button
          onClick={() => onSelectTab('profile')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            isProfileActive ? 'text-[#007AFF] font-bold' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          <User className={`w-5 h-5 ${isProfileActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span className="text-[11px] mt-1 font-medium">Profile</span>
        </button>
      </div>
    </div>
  );
};
