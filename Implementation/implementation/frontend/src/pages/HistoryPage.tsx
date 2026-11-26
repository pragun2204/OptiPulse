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
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Title & Filter/Calendar Actions matching Screen 7 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            History
          </h1>
          <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
            View your past health records
          </p>
        </div>

        {/* Controls matching screenshot */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 text-xs rounded-full bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#007AFF]/20 w-full sm:w-56"
            />
          </div>

          <button 
            onClick={() => setSelectedStatus(selectedStatus === 'all' ? 'Elevated' : 'all')}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center transition-colors shadow-xs ${
              selectedStatus !== 'all' ? 'bg-[#111827] text-white border-[#111827]' : 'bg-white text-slate-600 border-slate-200 hover:text-[#111827]'
            }`}
            title="Toggle Filter"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>

          <button 
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:text-[#111827] transition-colors shadow-xs"
            title="Pick Date Range"
          >
            <Calendar className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Table Card matching Screen 7 */}
      <div className="soft-glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 sm:py-4 px-4 sm:px-6">Date</th>
                <th className="py-3.5 sm:py-4 px-4 sm:px-6">Time</th>
                <th className="py-3.5 sm:py-4 px-4 sm:px-6">Heart Rate</th>
                <th className="py-3.5 sm:py-4 px-4 sm:px-6">Respiration Rate</th>
                <th className="py-3.5 sm:py-4 px-4 sm:px-6">SpO2 (%)</th>
                <th className="py-3.5 sm:py-4 px-4 sm:px-6 text-right">Status</th>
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
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6 font-bold text-[#111827] group-hover:text-[#007AFF] transition-colors">
                      {row.date}
                    </td>
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6 text-slate-500 font-medium">
                      {row.time}
                    </td>
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6 font-bold text-slate-900">
                      {row.heartRate}
                    </td>
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6 text-slate-700">
                      {row.respirationRate}
                    </td>
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6 text-slate-700">
                      {row.spo2}
                    </td>
                    <td className="py-3.5 sm:py-4 px-4 sm:px-6 text-right">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-bold ${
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
                  <p className="text-xs text-slate-400">
                    Recorded at {activeRecord.time}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveRecord(null)}
                className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-semibold block">Heart Rate</span>
                <span className="text-lg font-bold text-[#111827]">{activeRecord.heartRate} BPM</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-semibold block">Respiration</span>
                <span className="text-lg font-bold text-[#111827]">{activeRecord.respirationRate} RPM</span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 font-semibold block">SpO2</span>
                <span className="text-lg font-bold text-[#111827]">{activeRecord.spo2}%</span>
              </div>
            </div>

            <button
              onClick={() => setActiveRecord(null)}
              className="btn-pill-dark w-full py-2.5 text-xs font-bold"
            >
              Close Record
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
