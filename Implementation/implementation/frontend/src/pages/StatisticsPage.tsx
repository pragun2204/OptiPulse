import React, { useState } from 'react';
import { Download } from 'lucide-react';

export const StatisticsPage: React.FC = () => {
  const [activeRange, setActiveRange] = useState<'Day' | 'Week' | 'Month' | 'Year'>('Week');
  const [hoveredPoint, setHoveredPoint] = useState<{ date: string; hr: number } | null>({
    date: 'Apr 5, 2025',
    hr: 82
  });

  const ranges: ('Day' | 'Week' | 'Month' | 'Year')[] = ['Day', 'Week', 'Month', 'Year'];

  // Heart rate week data matching Apr 2 - Apr 8 screenshot
  const weekData = [
    { label: 'Apr 2', hr: 72, x: 50, y: 155 },
    { label: 'Apr 3', hr: 76, x: 140, y: 135 },
    { label: 'Apr 4', hr: 68, x: 230, y: 175 },
    { label: 'Apr 5', hr: 82, x: 320, y: 95 },
    { label: 'Apr 6', hr: 90, x: 410, y: 75 },
    { label: 'Apr 7', hr: 75, x: 500, y: 140 },
    { label: 'Apr 8', hr: 82, x: 590, y: 110 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Header & Filter Range Bar matching Screen 6 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            Health Statistics
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
            Track your health trends over time
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Day / Week / Month / Year Filter Pills */}
          <div className="flex items-center p-1 rounded-full bg-white border border-slate-200 shadow-xs">
            {ranges.map((r) => (
              <button
                key={r}
                onClick={() => setActiveRange(r)}
                className={`text-xs font-bold px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full transition-all ${
                  activeRange === r
                    ? 'bg-[#111827] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#111827]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Export Button */}
          <button 
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#111827] transition-colors shadow-xs"
            title="Export Report"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Trend Card: Left Heart Rate Graph, Right Averages */}
      <div className="soft-glass-card p-5 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          {/* Chart Area */}
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-500 mb-1">
                Heart Rate (BPM)
              </h2>
            </div>

            {/* Interactive SVG Line Graph matching Screen 6 */}
            <div className="w-full h-56 sm:h-72 relative mt-4">
              {/* Tooltip matching Apr 5 82 BPM */}
              {hoveredPoint && (
                <div 
                  className="absolute z-20 top-2 transform -translate-x-1/2 bg-white px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 shadow-md pointer-events-none text-center"
                  style={{ left: '50%' }}
                >
                  <p className="text-[9px] sm:text-[10px] font-semibold text-slate-400">{hoveredPoint.date}</p>
                  <p className="text-xs font-extrabold text-[#FF3366]">{hoveredPoint.hr} <span className="text-[9px] text-slate-500">BPM</span></p>
                </div>
              )}

              <svg className="w-full h-full overflow-visible" viewBox="0 0 640 240" preserveAspectRatio="none">
                {/* Horizontal Grid lines */}
                {[40, 90, 140, 190].map((y, idx) => (
                  <g key={idx}>
                    <line
                      x1="40"
                      y1={y}
                      x2="630"
                      y2={y}
                      stroke="#F1F5F9"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <text x="10" y={y + 4} fill="#94A3B8" fontSize="11" fontWeight="600">
                      {120 - idx * 20}
                    </text>
                  </g>
                ))}

                {/* Gradient area under curve */}
                <defs>
                  <linearGradient id="hr-area" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#FF3366" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#FF3366" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Area Fill */}
                <path
                  d="M50,155 Q95,145 140,135 T230,175 T320,95 T410,75 T500,140 T590,110 L590,210 L50,210 Z"
                  fill="url(#hr-area)"
                />

                {/* Curve Line */}
                <path
                  d="M50,155 Q95,145 140,135 T230,175 T320,95 T410,75 T500,140 T590,110"
                  fill="none"
                  stroke="#FF3366"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Data Points */}
                {weekData.map((d, i) => (
                  <g 
                    key={i} 
                    className="cursor-pointer group"
                    onMouseEnter={() => setHoveredPoint({ date: `${d.label}, 2025`, hr: d.hr })}
                  >
                    <circle
                      cx={d.x}
                      cy={d.y}
                      r="5"
                      fill="#FFFFFF"
                      stroke="#FF3366"
                      strokeWidth="2.5"
                      className="transition-transform group-hover:scale-150"
                    />
                    <text
                      x={d.x}
                      y="232"
                      textAnchor="middle"
                      fill="#94A3B8"
                      fontSize="11"
                      fontWeight="600"
                    >
                      {d.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          {/* Right / Under Summary Metrics (Row on mobile, Stack on desktop) */}
          <div className="lg:col-span-4 grid grid-cols-3 lg:grid-cols-1 gap-2.5 sm:gap-4 lg:border-l border-slate-100 lg:pl-8">
            <div className="p-3 sm:p-4 rounded-2xl bg-slate-50/80 border border-slate-100 text-center lg:text-left">
              <span className="text-[10px] sm:text-xs font-semibold text-slate-500 block truncate">Average Heart Rate</span>
              <div className="flex items-baseline justify-center lg:justify-start gap-1 mt-1">
                <span className="text-xl sm:text-3xl font-extrabold text-[#111827]">78</span>
                <span className="text-[10px] sm:text-xs font-bold text-slate-400">BPM</span>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-2xl bg-slate-50/80 border border-slate-100 text-center lg:text-left">
              <span className="text-[10px] sm:text-xs font-semibold text-slate-500 block truncate">Max Heart Rate</span>
              <div className="flex items-baseline justify-center lg:justify-start gap-1 mt-1">
                <span className="text-xl sm:text-3xl font-extrabold text-[#111827]">102</span>
                <span className="text-[10px] sm:text-xs font-bold text-slate-400">BPM</span>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-2xl bg-slate-50/80 border border-slate-100 text-center lg:text-left">
              <span className="text-[10px] sm:text-xs font-semibold text-slate-500 block truncate">Min Heart Rate</span>
              <div className="flex items-baseline justify-center lg:justify-start gap-1 mt-1">
                <span className="text-xl sm:text-3xl font-extrabold text-[#111827]">56</span>
                <span className="text-[10px] sm:text-xs font-bold text-slate-400">BPM</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Biometric Trends */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        <div className="soft-glass-card p-4 sm:p-6">
          <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Respiration Rate</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#111827]">14.8</span>
            <span className="text-xs font-semibold text-slate-400">RPM</span>
          </div>
        </div>

        <div className="soft-glass-card p-4 sm:p-6">
          <span className="text-[11px] sm:text-xs font-semibold text-slate-500">SpO2 Level</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#111827]">97</span>
            <span className="text-xs font-semibold text-slate-400">%</span>
          </div>
        </div>

        <div className="soft-glass-card p-4 sm:p-6">
          <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Stress Level</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#111827]">Low</span>
            <span className="text-xs font-semibold text-slate-400">22%</span>
          </div>
        </div>

        <div className="soft-glass-card p-4 sm:p-6">
          <span className="text-[11px] sm:text-xs font-semibold text-slate-500">Sleep Quality</span>
          <div className="flex items-baseline gap-1.5 mt-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#111827]">Good</span>
            <span className="text-xs font-semibold text-slate-400">85%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
