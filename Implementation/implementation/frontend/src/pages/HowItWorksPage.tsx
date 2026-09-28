import React from 'react';
import { Icon3D } from '../components/common/Icons3D';
import { NavTab } from '../types/health';
import { ArrowRight, Sparkles } from 'lucide-react';

interface HowItWorksPageProps {
  onNavigate: (tab: NavTab) => void;
}

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({ onNavigate }) => {
  const steps = [
    {
      step: '1. Capture',
      desc: 'Camera captures facial video',
      iconName: 'capture' as const,
      detail: 'Standard RGB webcam or phone camera streams high-frame rate facial frames without contact.'
    },
    {
      step: '2. Process',
      desc: 'AI analyzes subtle color changes',
      iconName: 'process' as const,
      detail: 'MediaPipe detects landmarks while deep networks isolate micro-flushes in the dermis layer.'
    },
    {
      step: '3. Extract',
      desc: 'rPPG signal is extracted',
      iconName: 'extract' as const,
      detail: 'PhysNet neural network filters noise and reconstructs the blood volume pulse (BVP) waveform.'
    },
    {
      step: '4. Monitor',
      desc: 'Vital signs are calculated in real-time',
      iconName: 'monitor' as const,
      detail: 'DSP algorithms compute Heart Rate, HRV, Respiration Rate, SpO2, and stress indexes instantly.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-12 text-center">
      {/* Page Title & Subtitle matching screenshot */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight">
          How It Works
        </h1>
        <p className="text-sm sm:text-base text-slate-500 font-medium max-w-xl mx-auto">
          Advanced rPPG technology in 4 simple steps
        </p>
      </div>

      {/* 4 Cards Grid matching screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center">
        {steps.map((item, idx) => (
          <div
            key={idx}
            className="soft-glass-card p-8 flex flex-col items-center justify-between space-y-6 group hover:-translate-y-1.5 transition-all"
          >
            {/* 3D Vector Motion Icon */}
            <Icon3D name={item.iconName} size="lg" />

            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#111827]">
                {item.step}
              </h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Button matching screenshot */}
      <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          onClick={() => onNavigate('dashboard')}
          className="btn-pill-dark px-8 py-3 text-sm flex items-center gap-2 shadow-md"
        >
          <span>Get Started</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          onClick={() => onNavigate('live-monitor')}
          className="btn-pill-light px-8 py-3 text-sm flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-[#007AFF]" />
          <span>Try Live Camera Demo</span>
        </button>
      </div>
    </div>
  );
};
