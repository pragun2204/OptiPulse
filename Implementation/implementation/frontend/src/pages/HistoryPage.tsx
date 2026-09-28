import React, { useState } from 'react';
import { HistoryRecord } from '../types/health';
import { Calendar, SlidersHorizontal, Search, FileText, X } from 'lucide-react';

interface HistoryPageProps {
  history: HistoryRecord[];
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ history }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [activeRecord, setActiveRecord] = useState<HistoryRecord | null>(null);

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.date.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.time.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || item.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Title & Filter/Calendar Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            History
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            View your past health records
          </p>
        </div>

        {/* Controls matching screenshot */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs rounded-full bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#007AFF]/20 w-40 sm:w-56"
            />
          </div>

          <button 
            onClick={() => setSelectedStatus(selectedStatus === 'all' ? 'Elevated' : 'all')}
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors shadow-xs ${
              selectedStatus !== 'all' ? 'bg-[#111827] text-white border-[#111827]' : 'bg-white text-slate-600 border-slate-200 hover:text-[#111827]'
            }`}
            title="Toggle Filter"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>

          <button 
            className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#111827] transition-colors shadow-xs"
            title="Pick Date Range"
          >
            <Calendar className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="soft-glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Time</th>
                <th className="py-4 px-6">Heart Rate (BPM)</th>
                <th className="py-4 px-6">Respiration Rate (RPM)</th>
                <th className="py-4 px-6">SpO2 (%)</th>
                <th className="py-4 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
              {filteredHistory.map((row) => {
                const isElevated = row.status === 'Elevated';
                return (
                  <tr 
                    key={row.id}
                    onClick={() => setActiveRecord(row)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                  >
                    <td className="py-4 px-6 font-bold text-[#111827] group-hover:text-[#007AFF] transition-colors">
                      {row.date}
                    </td>
                    <td className="py-4 px-6 text-slate-500 font-medium">
                      {row.time}
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">
                      {row.heartRate}
                    </td>
                    <td className="py-4 px-6 text-slate-700">
                      {row.respirationRate}
                    </td>
                    <td className="py-4 px-6 text-slate-700">
                      {row.spo2}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold ${
                        isElevated 
                          ? 'bg-amber-50 text-amber-600 border border-amber-200/60'
                          : 'bg-emerald-50 text-emerald-600 border border-emerald-200/60'
                      }`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Session Details Modal */}
      {activeRecord && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-md bg-[#007AFF]/10 text-[#007AFF] flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#111827]">
                    Session Report ({activeRecord.date})
                  </h3>
                  <p className="text-xs text-slate-400">Captured at {activeRecord.time}</p>
                </div>
              </div>
              <button 
                onClick={() => setActiveRecord(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">Heart Rate</p>
                <p className="text-2xl font-extrabold text-[#FF3366] mt-1">{activeRecord.heartRate} <span className="text-xs font-normal">BPM</span></p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">Respiration</p>
                <p className="text-2xl font-extrabold text-[#007AFF] mt-1">{activeRecord.respirationRate} <span className="text-xs font-normal">RPM</span></p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-50 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">SpO2</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">{activeRecord.spo2}%</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-2 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Signal Quality:</span>
                <span className="font-bold text-emerald-600">98% (Optimal)</span>
              </div>
              <div className="flex justify-between">
                <span>rPPG AI Model:</span>
                <span className="font-bold text-slate-800">PhysNet v2 (ONNX)</span>
              </div>
              <div className="flex justify-between">
                <span>Clinical Classification:</span>
                <span className="font-bold text-slate-800">{activeRecord.status} Sinus Rhythm</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveRecord(null)}
                className="btn-pill-dark px-6 py-2.5 text-xs"
              >
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
