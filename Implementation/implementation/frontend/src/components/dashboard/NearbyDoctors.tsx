import React from 'react';
import { MapPin, Phone, Star } from 'lucide-react';

export const NearbyDoctors: React.FC = () => {
  const doctors = [
    {
      id: 1,
      name: 'Dr. Sarah Jenkins',
      specialty: 'Cardiologist',
      distance: '1.2 miles away',
      rating: 4.9,
      phone: '(555) 123-4567'
    },
    {
      id: 2,
      name: 'Dr. Michael Chen',
      specialty: 'Pulmonologist',
      distance: '2.5 miles away',
      rating: 4.8,
      phone: '(555) 987-6543'
    }
  ];

  return (
    <div className="soft-glass-card p-5 space-y-4 border-l-4 border-rose-500">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-[#111827]">Nearby Specialists</h3>
        <span className="text-[10px] font-bold px-2 py-1 bg-rose-100 text-rose-600 rounded-full">
          Vitals Alert
        </span>
      </div>
      <p className="text-xs text-slate-500">
        Your recent vitals suggest you might want to consult a specialist. Here are top-rated doctors nearby.
      </p>
      
      <div className="space-y-3 pt-2">
        {doctors.map(doc => (
          <div key={doc.id} className="flex flex-col gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-rose-200 transition-colors">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-bold text-slate-900">{doc.name}</p>
                <p className="text-[11px] font-medium text-slate-500">{doc.specialty}</p>
              </div>
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="w-3 h-3 fill-current" />
                <span className="text-[10px] font-bold">{doc.rating}</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500">
              <div className="flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                <span>{doc.distance}</span>
              </div>
              <div className="flex items-center gap-1">
                <Phone className="w-3 h-3" />
                <span>{doc.phone}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
