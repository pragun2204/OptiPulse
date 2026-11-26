import React from 'react';
import { VitalCard } from '../components/dashboard/VitalCard';
import { NearbyDoctors } from '../components/dashboard/NearbyDoctors';
import { MiniCalendar } from '../components/dashboard/MiniCalendar';
import { VitalMeasurement, DoctorAppointment, NavTab } from '../types/health';
import { SlidersHorizontal, Mic, Video, Sparkles, Bell } from 'lucide-react';
import { BlueHeartLogo } from '../components/common/Icons3D';

interface DashboardPageProps {
  vitals: VitalMeasurement;
  appointments: DoctorAppointment[];
  onNavigate: (tab: NavTab) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  vitals,
  appointments,
  onNavigate,
}) => {
  const areVitalsBad = 
    vitals.heartRate > 100 || 
    vitals.heartRate < 50 || 
    vitals.spo2 < 95 || 
    vitals.stressLevel === 'High';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Mobile Top App Bar matching Screen 3 */}
      <div className="mobile-safe-top flex md:hidden items-center justify-between pb-2">
        <div className="flex items-center gap-2.5">
          <BlueHeartLogo size="sm" onClick={() => onNavigate('dashboard')} />
          <h1 className="text-xl font-extrabold text-[#111827] tracking-tight">
            Overview
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('assistant')}
            className="w-8 h-8 rounded-full bg-[#111827] text-white flex items-center justify-center shadow-xs"
            title="AI Health Assistant"
          >
            <Mic className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onNavigate('settings')}
            className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-xs relative"
            title="Notifications"
          >
            <Bell className="w-3.5 h-3.5" />
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500" />
          </button>
          <button
            onClick={() => onNavigate('profile')}
            className="w-8 h-8 rounded-full overflow-hidden border border-slate-200"
            title="Profile"
          >
            <img
              src="/assets/profile_user.png"
              alt="Profile"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </button>
        </div>
      </div>

      {/* Desktop / Tablet Header section */}
      <div className="hidden md:flex flex-row items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            General Overview Of Your Health
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1 flex items-center gap-2">
            <button 
              onClick={() => onNavigate('live-monitor')} 
              className="text-[#007AFF] hover:underline font-semibold flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" /> Start new rPPG scan
            </button>
          </p>
        </div>

        {/* Action buttons matching screenshot */}
        <div className="flex items-center gap-2.5">
          <button 
            className="w-10 h-10 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-600 hover:text-[#111827] hover:bg-slate-50 transition-colors shadow-xs"
            title="Filter vitals"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          
          {/* Mic Button: Clicking leads to the Assistant */}
          <button 
            onClick={() => onNavigate('assistant')}
            className="w-10 h-10 rounded-full bg-[#111827] text-white flex items-center justify-center hover:bg-slate-800 transition-colors shadow-xs"
            title="AI Health Assistant"
          >
            <Mic className="w-4 h-4" />
          </button>

          <button
            onClick={() => onNavigate('live-monitor')}
            className="btn-pill-dark px-4 py-2 text-xs flex items-center gap-1.5 shadow-sm"
          >
            <Video className="w-3.5 h-3.5" />
            <span>Monitor Live</span>
          </button>
        </div>
      </div>

      {/* Prominent "+ Start new rPPG scan" pill button matching Screen 3 */}
      <div className="flex md:hidden items-center justify-start">
        <button
          onClick={() => onNavigate('live-monitor')}
          className="btn-pill-dark px-5 py-2 text-xs font-bold flex items-center gap-2 shadow-md shadow-black/10"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Start new rPPG scan</span>
        </button>
      </div>

      {/* Main Grid: Left 6 Vitals Cards, Right Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8">
        {/* 6 Vitals Cards (2 columns on mobile/tablet matching Screen 3, 3 columns on desktop) */}
        <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-3.5 sm:gap-5">
          {/* Card 1: Heart Rate */}
          <VitalCard
            title="Heart Rate"
            value={vitals.heartRate}
            unit="BPM"
            sparklineColor="#FF3366"
            sparklineType="ecg"
            onClick={() => onNavigate('statistics')}
          />

          {/* Card 2: Respiration Rate */}
          <VitalCard
            title="Respiration Rate"
            value={vitals.respirationRate}
            unit="BPM"
            sparklineColor="#007AFF"
            sparklineType="wave"
            onClick={() => onNavigate('statistics')}
          />

          {/* Card 3: SpO2 Level */}
          <VitalCard
            title="SpO2 Level"
            value={vitals.spo2}
            unit="%"
            sparklineColor="#00D4FF"
            sparklineType="wave"
            onClick={() => onNavigate('statistics')}
          />

          {/* Card 4: Blood Pressure */}
          <VitalCard
            title="Blood Pressure"
            value={`${vitals.bloodPressure.systolic} / ${vitals.bloodPressure.diastolic}`}
            unit="mmHg"
            sparklineColor="#7C3AED"
            sparklineType="wave"
            onClick={() => onNavigate('statistics')}
          />

          {/* Card 5: Stress Level */}
          <VitalCard
            title="Stress Level"
            value={vitals.stressLevel}
            unit={vitals.stressPercentage ? `${vitals.stressPercentage}%` : undefined}
            sparklineColor="#10B981"
            sparklineType="bar"
            onClick={() => onNavigate('statistics')}
          />

          {/* Card 6: Body Temperature */}
          <VitalCard
            title="Body Temperature"
            value={vitals.bodyTemperature}
            unit="°C"
            sparklineColor="#F59E0B"
            sparklineType="smooth"
            onClick={() => onNavigate('statistics')}
          />
        </div>

        {/* Right Column: Mini Calendar & Conditional Nearby Doctors */}
        <div className="lg:col-span-4 space-y-6">
          {areVitalsBad && <NearbyDoctors />}
          <MiniCalendar />
        </div>
      </div>
    </div>
  );
};
