import React from 'react';
import { HeroVideoShowcase } from '../components/home/HeroVideoShowcase';
import { NavTab } from '../types/health';
import { ArrowRight, ShieldCheck, Activity, Cpu } from 'lucide-react';

interface HomePageProps {
  onNavigate: (tab: NavTab) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-8 py-8 lg:py-16">
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Headline & Action Buttons */}
        <div className="lg:col-span-6 flex flex-col items-start space-y-6 lg:pr-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 border border-slate-200/70 shadow-xs text-xs font-semibold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Next-Gen Contactless rPPG AI Engine
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-display font-normal text-[#111827] tracking-wider leading-[1.05]">
            Smart Health Monitoring <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-[#111827] via-[#007AFF] to-[#00D4FF] bg-clip-text text-transparent">
              Powered by AI
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl font-normal leading-relaxed">
            Real-time vital signs tracking using advanced rPPG technology. Monitor your heart, breathe better, live healthier.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onNavigate('dashboard')}
              className="btn-pill-dark px-8 py-3.5 text-base flex items-center gap-2 shadow-lg shadow-black/10 group"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>

            <button
              onClick={() => onNavigate('how-it-works')}
              className="btn-pill-light px-8 py-3.5 text-base"
            >
              Learn More
            </button>
          </div>

          {/* Trust badges */}
          <div className="pt-8 border-t border-slate-200/60 w-full grid grid-cols-3 gap-4 text-left">
            <div>
              <div className="flex items-center gap-1.5 text-slate-900 font-bold text-lg">
                <Activity className="w-4 h-4 text-rose-500" />
                <span>99.2%</span>
              </div>
              <p className="text-xs text-slate-500">Signal Accuracy</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-slate-900 font-bold text-lg">
                <Cpu className="w-4 h-4 text-[#007AFF]" />
                <span>&lt; 30ms</span>
              </div>
              <p className="text-xs text-slate-500">Inference Latency</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-slate-900 font-bold text-lg">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>100%</span>
              </div>
              <p className="text-xs text-slate-500">Private & Secure</p>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Video from Animation directory */}
        <div className="lg:col-span-6 flex items-center justify-center lg:justify-end">
          <HeroVideoShowcase />
        </div>
      </div>
    </div>
  );
};
