import React from 'react';
import { Icon3D } from '../components/common/Icons3D';
import { NavTab } from '../types/health';
import { ArrowRight } from 'lucide-react';

interface FeaturesPageProps {
  onNavigate: (tab: NavTab) => void;
}

export const FeaturesPage: React.FC<FeaturesPageProps> = ({ onNavigate }) => {
  const features = [
    {
      title: 'Real-time Monitoring',
      desc: 'Live tracking of vital signs using rPPG',
      iconName: 'heart' as const,
      color: '#FF3366',
    },
    {
      title: 'AI-Powered Analysis',
      desc: 'Advanced AI models for accurate results',
      iconName: 'brain' as const,
      color: '#7C3AED',
    },
    {
      title: 'Multi-Parameter Tracking',
      desc: 'Monitor HR, RR, SpO2, Stress & more',
      iconName: 'lungs' as const,
      color: '#007AFF',
    },
    {
      title: 'History & Trends',
      desc: 'Detailed history and trend analysis',
      iconName: 'clipboard' as const,
      color: '#00D4FF',
    },
    {
      title: 'Smart Alerts',
      desc: 'Get notified for abnormal readings',
      iconName: 'bell' as const,
      color: '#007AFF',
    },
    {
      title: 'Privacy First',
      desc: 'Your data is secure and encrypted',
      iconName: 'shield' as const,
      color: '#10B981',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-12 text-center">
      {/* Page Title */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">
          Powerful Features for Better Health
        </h1>
        <p className="text-sm sm:text-base text-slate-500 font-medium max-w-xl mx-auto">
          Comprehensive physiological biomarker estimation designed for everyone
        </p>
      </div>

      {/* 6 Grid Cards matching screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
        {features.map((feat, idx) => (
          <div
            key={idx}
            className="soft-glass-card p-7 flex items-center gap-5 hover:-translate-y-1 transition-all cursor-pointer group"
            onClick={() => onNavigate('dashboard')}
          >
            {/* 3D Vector Motion Icon */}
            <Icon3D name={feat.iconName} size="md" className="flex-shrink-0" />

            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-bold text-[#111827] group-hover:text-[#007AFF] transition-colors truncate">
                {feat.title}
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                {feat.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Action Banner */}
      <div className="pt-6">
        <button
          onClick={() => onNavigate('dashboard')}
          className="btn-pill-dark px-8 py-3.5 text-sm inline-flex items-center gap-2 shadow-lg shadow-black/10"
        >
          <span>Open Health Dashboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
