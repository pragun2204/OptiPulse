import React from 'react';

interface VitalCardProps {
  title: string;
  value: string | number;
  unit?: string;
  sparklineColor: string;
  sparklineType: 'ecg' | 'wave' | 'smooth' | 'bar';
  onClick?: () => void;
}

export const VitalCard: React.FC<VitalCardProps> = ({
  title,
  value,
  unit,
  sparklineColor,
  sparklineType,
  onClick
}) => {
  return (
    <div 
      onClick={onClick}
      className="soft-glass-card vital-card-motion p-5 sm:p-6 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
    >
      <div>
        <h3 className="text-sm font-medium text-slate-500 mb-1">
          {title}
        </h3>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-extrabold text-[#111827] tracking-tight">
            {value}
          </span>
          {unit && (
            <span className="text-xs font-semibold text-slate-400">
              {unit}
            </span>
          )}
        </div>
      </div>

      {/* Sparkline Graph Area */}
      <div className="w-full h-14 mt-4 relative flex items-end">
        {sparklineType === 'ecg' && (
          <svg           className="w-full h-full overflow-visible vital-sparkline-motion" viewBox="0 0 100 40" preserveAspectRatio="none">
            <defs>
              <linearGradient id="grad-ecg" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={sparklineColor} stopOpacity="0.25" />
                <stop offset="100%" stopColor={sparklineColor} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M0,25 Q15,25 25,25 L35,25 L40,8 L45,35 L50,15 L55,25 L65,25 Q80,25 100,25"
              fill="none"
              stroke={sparklineColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M0,25 Q15,25 25,25 L35,25 L40,8 L45,35 L50,15 L55,25 L65,25 Q80,25 100,25 L100,40 L0,40 Z"
              fill="url(#grad-ecg)"
            />
          </svg>
        )}

        {sparklineType === 'wave' && (
          <svg className="w-full h-full overflow-visible vital-sparkline-motion" viewBox="0 0 100 40" preserveAspectRatio="none">
            <defs>
              <linearGradient id={`grad-${sparklineColor.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={sparklineColor} stopOpacity="0.22" />
                <stop offset="100%" stopColor={sparklineColor} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M0,28 C20,10 35,36 50,22 C65,12 80,32 100,20"
              fill="none"
              stroke={sparklineColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M0,28 C20,10 35,36 50,22 C65,12 80,32 100,20 L100,40 L0,40 Z"
              fill={`url(#grad-${sparklineColor.replace('#', '')})`}
            />
          </svg>
        )}

        {sparklineType === 'smooth' && (
          <svg className="w-full h-full overflow-visible vital-sparkline-motion" viewBox="0 0 100 40" preserveAspectRatio="none">
            <defs>
              <linearGradient id="grad-smooth" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={sparklineColor} stopOpacity="0.25" />
                <stop offset="100%" stopColor={sparklineColor} stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path
              d="M0,30 C25,32 30,12 55,18 C75,22 85,10 100,16"
              fill="none"
              stroke={sparklineColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M0,30 C25,32 30,12 55,18 C75,22 85,10 100,16 L100,40 L0,40 Z"
              fill="url(#grad-smooth)"
            />
          </svg>
        )}

        {sparklineType === 'bar' && (
          <div className="w-full flex items-center gap-1.5 h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500" 
              style={{ width: '28%' }} 
            />
          </div>
        )}
      </div>
    </div>
  );
};
