import React from 'react';
import { DoctorAppointment } from '../../types/health';

interface UpcomingAppointmentsProps {
  appointments: DoctorAppointment[];
}

export const UpcomingAppointments: React.FC<UpcomingAppointmentsProps> = ({ appointments }) => {
  return (
    <div className="soft-glass-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-[#111827]">
          Upcoming Appointments
        </h3>
        <span className="text-xs font-semibold text-slate-400">
          3 Scheduled
        </span>
      </div>

      <div className="space-y-4">
        {appointments.map((apt) => (
          <div 
            key={apt.id}
            className="flex items-center gap-3 p-2 rounded-2xl hover:bg-slate-50/80 transition-colors cursor-pointer group"
          >
            {/* Avatar photo with fallback */}
            <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 bg-slate-100 flex-shrink-0 shadow-xs">
              <img 
                src={apt.avatarUrl} 
                alt={apt.doctorName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>

            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-[#111827] truncate group-hover:text-[#007AFF] transition-colors">
                {apt.doctorName}
              </h4>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                {apt.specialty} • <span className="text-slate-400">{apt.date}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
