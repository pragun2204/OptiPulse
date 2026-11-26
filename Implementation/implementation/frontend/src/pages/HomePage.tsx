import React from 'react';
import { HeroVideoShowcase } from '../components/home/HeroVideoShowcase';
import { NavTab } from '../types/health';
import { ArrowRight, ShieldCheck, Activity, Cpu } from 'lucide-react';
import { BlueHeartLogo } from '../components/common/Icons3D';

interface HomePageProps {
  onNavigate: (tab: NavTab) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-8 py-6 lg:py-16">
      {/* Mobile Top Brand Bar matching Screen 1 */}
      <div className="flex md:hidden items-center gap-2.5 pb-4">
        <BlueHeartLogo size="sm" />
        <span className="font-extrabold text-lg text-[#111827] tracking-tight">
          OptiPulse
        </span>
      </div>

      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Headline & Action Buttons */}
        <div className="lg:col-span-6 flex flex-col items-start space-y-5 lg:space-y-6 lg:pr-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200/70 shadow-xs text-xs font-semibold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            ✦ Next-Gen Contactless rPPG AI Engine
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-7xl font-extrabold text-[#111827] tracking-tight leading-[1.1] uppercase">
            SMART HEALTH MONITORING <br className="hidden sm:inline" />
            <span className="text-[#007AFF]">
              POWERED BY AI
            </span>
          </h1>

          <p className="text-sm sm:text-base lg:text-lg text-slate-600 max-w-xl font-normal leading-relaxed">
            Real-time vital vitals tracking using advanced rPPG technology. Monitor your heart, breathe better, live healthier.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto pt-2">
            <button
              onClick={() => onNavigate('dashboard')}
              className="btn-pill-dark px-8 py-3.5 text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-black/10 group"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => onNavigate('how-it-works')}
              className="btn-pill-light px-8 py-3.5 text-sm sm:text-base text-center"
            >
              Learn More
            </button>
          </div>

          {/* Trust badges footer matching Screen 1 */}
          <div className="pt-6 sm:pt-8 border-t border-slate-200/60 w-full grid grid-cols-3 gap-2 sm:gap-4 text-left">
            <div>
              <div className="flex items-center gap-1.5 text-slate-900 font-extrabold text-sm sm:text-lg">
                <Activity className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span>99.2%</span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500">Signal Accuracy</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-slate-900 font-extrabold text-sm sm:text-lg">
                <Cpu className="w-4 h-4 text-[#007AFF] flex-shrink-0" />
                <span>30ms</span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500">Latency</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-slate-900 font-extrabold text-sm sm:text-lg">
                <ShieldCheck className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>100%</span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500">Secure</p>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Video / Graphic Showcase */}
        <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
          <HeroVideoShowcase />
        </div>
      </div>
    </div>
  );
};
