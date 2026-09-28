import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export const MiniCalendar: React.FC = () => {
  const [selectedDay, setSelectedDay] = useState<number>(8);

  const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  
  // April 2025 starts on Tuesday (offset 2)
  const offset = 2;
  const daysInMonth = 30;
  const calendarCells = Array.from({ length: 35 }, (_, i) => {
    const dayNum = i - offset + 1;
    return dayNum > 0 && dayNum <= daysInMonth ? dayNum : null;
  });

  return (
    <div className="soft-glass-card p-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold text-[#111827]">
          April 2025
        </span>
        <div className="flex items-center gap-1 text-slate-400">
          <button className="p-1 hover:text-[#111827] rounded-md transition-colors" aria-label="Previous month">
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button className="p-1 hover:text-[#111827] rounded-md transition-colors" aria-label="Next month">
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Days of week */}
      <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 mb-2">
        {daysOfWeek.map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>

      {/* Calendar Day Grid */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {calendarCells.map((day, idx) => {
          if (!day) return <div key={idx} className="h-7 w-7" />;
          const isSelected = day === selectedDay;
          const isAppointmentDay = day === 2 || day === 5 || day === 8;

          return (
            <button
              key={idx}
              onClick={() => setSelectedDay(day)}
              className={`h-7 w-7 mx-auto rounded-full flex items-center justify-center text-xs font-semibold transition-all relative ${
                isSelected
                  ? 'bg-[#111827] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              {day}
              {isAppointmentDay && !isSelected && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#007AFF]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
