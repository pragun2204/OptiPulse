import React, { useState, useEffect } from 'react';
import { FaceMeshOverlay } from '../components/live-monitor/FaceMeshOverlay';
import { LiveWaveform } from '../components/live-monitor/LiveWaveform';
import { liveMonitorService } from '../services/websocket';
import { healthApi } from '../services/api';
import { LiveTelemetry, NavTab, CameraDevice } from '../types/health';
import { Lightbulb, CheckCircle2, ArrowRight } from 'lucide-react';

interface LiveMonitorPageProps {
  onNavigate: (tab: NavTab) => void;
  onRefreshHistory: () => void;
}

export const LiveMonitorPage: React.FC<LiveMonitorPageProps> = ({
  onNavigate,
  onRefreshHistory,
}) => {
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<number>(0);
  const [telemetry, setTelemetry] = useState<LiveTelemetry>({
    heartRate: 0,
    respirationRate: 0,
    spo2: 0,
    bvpSignal: 0,
    signalPoint: 0,
    waveform: [],
    signalQuality: 0,
    faceDetected: false,
    recordingElapsed: '00:00:00',
    fps: 0,
  });

  const [sessionSavedModal, setSessionSavedModal] = useState<boolean>(false);

  useEffect(() => {
    liveMonitorService.fetchAvailableCameras().then((cams) => {
      setCameras(cams);
    });

    liveMonitorService.connect();

    const unsubscribe = liveMonitorService.onTelemetry((data) => {
      setTelemetry(data);
      if (data.cameraId !== undefined) {
        setSelectedCameraId(data.cameraId);
      }
    });

    return () => {
      unsubscribe();
      liveMonitorService.disconnect();
    };
  }, []);

  const handleSwitchCamera = (id: number) => {
    setSelectedCameraId(id);
    liveMonitorService.switchCamera(id);
  };

  const handleToggleMonitoring = async () => {
    if (isRunning) {
      setIsRunning(false);
      liveMonitorService.disconnect();

      if (telemetry.heartRate > 40) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const dateStr = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

        await healthApi.saveSession({
          date: dateStr,
          time: timeStr,
          heartRate: telemetry.heartRate,
          respirationRate: telemetry.respirationRate,
          spo2: telemetry.spo2,
          status: telemetry.heartRate > 95 ? 'Elevated' : 'Normal',
          durationSeconds: 60,
        });

        onRefreshHistory();
        setSessionSavedModal(true);
      }
    } else {
      setIsRunning(true);
      liveMonitorService.resetTimer();
      liveMonitorService.connect();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Top Header & Live Timer Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
            Live Monitor
          </h1>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Real-time contactless rPPG physiological vitals
          </p>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-xs">
          <span
            className={`w-2 h-2 rounded-full ${
              isRunning && telemetry.faceDetected ? 'bg-rose-500 animate-ping' : 'bg-slate-300'
            }`}
          />
          <span className="text-xs font-bold text-[#111827]">Live</span>
          <span className="text-xs font-mono font-semibold text-slate-500">
            {telemetry.recordingElapsed}
          </span>
        </div>
      </div>

      {/* Main Content Layout: Left Camera & Tips, Right Waveforms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Camera Viewport with ROI tracking, Tip Banner, and Stop Monitoring button */}
        <div className="lg:col-span-8 space-y-5">
          <FaceMeshOverlay
            isRunning={isRunning}
            image={telemetry.image}
            faceDetected={telemetry.faceDetected}
            cameras={cameras}
            selectedCameraId={selectedCameraId}
            onSelectCamera={handleSwitchCamera}
          />

          {/* Guidance tip banner */}
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-slate-100 shadow-xs text-xs text-slate-600">
            <div className="w-6 h-6 rounded-md bg-amber-50 text-amber-500 flex items-center justify-center flex-shrink-0">
              <Lightbulb className="w-3.5 h-3.5" />
            </div>
            <span>
              <strong className="text-slate-800">Tip:</strong> Ensure good, even lighting on your forehead and cheeks for optimal blood volume pulse signal extraction.
            </span>
          </div>

          {/* Action button */}
          <div className="flex justify-end pt-2">
            <button
              onClick={handleToggleMonitoring}
              className={`px-8 py-3 rounded-full font-bold text-sm transition-all shadow-md ${
                isRunning
                  ? 'bg-[#111827] text-white hover:bg-slate-800'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isRunning ? 'Stop Monitoring' : 'Start Monitoring'}
            </button>
          </div>
        </div>

        {/* Right Column: 3 Live Telemetry Waveforms */}
        <div className="lg:col-span-4 space-y-4">
          <LiveWaveform
            title="Heart Rate"
            value={telemetry.heartRate}
            unit="BPM"
            color="#FF3366"
            type="ecg"
            isRunning={isRunning}
            faceDetected={telemetry.faceDetected}
            signalPoint={telemetry.signalPoint}
            waveform={telemetry.waveform}
          />

          <LiveWaveform
            title="Respiration Rate"
            value={telemetry.respirationRate}
            unit="br/min"
            color="#007AFF"
            type="respiration"
            isRunning={isRunning}
            faceDetected={telemetry.faceDetected}
            signalPoint={telemetry.signalPoint}
            waveform={telemetry.waveform}
          />

          <LiveWaveform
            title="SpO2 Level"
            value={telemetry.spo2}
            unit="%"
            color="#10B981"
            type="spo2"
            isRunning={isRunning}
            faceDetected={telemetry.faceDetected}
            signalPoint={telemetry.signalPoint}
            waveform={telemetry.waveform}
          />
        </div>
      </div>

      {/* Session Saved Modal */}
      {sessionSavedModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-500 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-[#111827]">
              Vital Session Recorded
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Your biometric health session has been recorded. Heart Rate recorded at{' '}
              <strong>{telemetry.heartRate} BPM</strong>.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setSessionSavedModal(false)}
                className="btn-pill-light px-5 py-2 text-xs"
              >
                Continue Live
              </button>
              <button
                onClick={() => {
                  setSessionSavedModal(false);
                  onNavigate('history');
                }}
                className="btn-pill-dark px-5 py-2 text-xs flex items-center gap-1.5"
              >
                <span>View History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
