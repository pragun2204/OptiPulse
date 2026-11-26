import React, { useState, useEffect } from 'react';
import { FaceMeshOverlay } from '../components/live-monitor/FaceMeshOverlay';
import { LiveWaveform } from '../components/live-monitor/LiveWaveform';
import { liveMonitorService } from '../services/websocket';
import { healthApi } from '../services/api';
import { LiveTelemetry, NavTab, CameraDevice } from '../types/health';
import { Lightbulb, CheckCircle2, ArrowRight, Video, Camera, ArrowLeft } from 'lucide-react';
import { CameraSelectMenu } from '../components/common/CameraSelectMenu';
import { isNativeMobile } from '../services/platform';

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
  const [selectedCameraId, setSelectedCameraId] = useState<number | string>(0);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [backendConnected, setBackendConnected] = useState(false);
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
    let active = true;
    liveMonitorService.connect();
    liveMonitorService.fetchAvailableCameras().then((cams) => {
      if (!active) return;
      setCameras(cams);
      if (cams[0]?.isClientCamera && selectedCameraId === 0) {
        setSelectedCameraId(cams[0].id);
      }
    }).catch((error: unknown) => {
      if (!active) return;
      const message = error instanceof Error ? error.message : 'Camera access failed.';
      setCameraError(message);
      console.error('Could not initialize the live-monitor camera:', error);
    });

    const unsubscribe = liveMonitorService.onTelemetry((data) => {
      setTelemetry(data);
      if (data.cameraId !== undefined) {
        setSelectedCameraId(data.cameraId);
      }
    });
    const unsubscribeStatus = liveMonitorService.onStatusChange((connected) => {
      setBackendConnected(connected);
    });

    return () => {
      active = false;
      unsubscribe();
      unsubscribeStatus();
      liveMonitorService.disconnect();
    };
  }, []);

  const handleSwitchCamera = (id: number | string) => {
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
      setCameraError(null);
      liveMonitorService.resetTimer();
      liveMonitorService.connect();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      {/* Top Header & Live Timer Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="md:hidden w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#111827] tracking-tight">
              Live Monitor
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500 mt-0.5">
              Real-time contactless rPPG physiological vitals
            </p>
          </div>
        </div>

        {/* Controls Bar: Camera Select Menu + Live indicator */}
        <div className="flex items-center gap-3">
          {/* Always accessible Camera Selection Menu */}
          {!isNativeMobile() && (
            <CameraSelectMenu
              cameras={cameras}
              selectedCameraId={selectedCameraId}
              onSelectCamera={handleSwitchCamera}
              isStreaming={isRunning}
            />
          )}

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
      </div>

      {/* Main Content Layout: Left Camera & Tips, Right Waveforms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Column: Camera Viewport with ROI tracking, Tip Banner, and Stop Monitoring button */}
        <div className="lg:col-span-8 space-y-4 sm:space-y-5">
          <FaceMeshOverlay
            isRunning={isRunning}
            image={telemetry.image}
            faceDetected={telemetry.faceDetected}
            cameras={cameras}
            selectedCameraId={selectedCameraId}
            onSelectCamera={handleSwitchCamera}
          />

          {cameraError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              Could not start the mobile camera: {cameraError}
            </div>
          )}
          {isRunning && !backendConnected && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
              Connecting to the backend automatically. Keep it running on port 8000 and reachable from this device.
            </div>
          )}

          {/* Action button matching Screen 4 ("Stop Monitoring" / "Start Monitoring") */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>FaceMesh 468 landmarks tracking ROI active</span>
            </div>

            <button
              onClick={handleToggleMonitoring}
              className={`w-full sm:w-auto px-8 py-3 rounded-full font-bold text-sm transition-all shadow-md ${
                isRunning
                  ? 'bg-[#111827] text-white hover:bg-slate-800'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isRunning ? 'Stop Monitoring' : 'Start Monitoring'}
            </button>
          </div>

          {/* Guidance tip banner */}
          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-slate-100 shadow-xs text-xs text-slate-600">
            <div className="w-6 h-6 rounded-md bg-amber-50 text-amber-500 flex items-center justify-center flex-shrink-0">
              <Lightbulb className="w-3.5 h-3.5" />
            </div>
            <span>
              <strong className="text-slate-800">Tip:</strong> Ensure good, even lighting on your forehead and cheeks for optimal blood volume pulse signal extraction.
            </span>
          </div>
        </div>

        {/* Right Column: 3 Live Telemetry Waveforms / Cards matching Screen 4 */}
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
                className="btn-pill-light px-5 py-2 text-xs font-semibold"
              >
                Continue Live
              </button>
              <button
                onClick={() => {
                  setSessionSavedModal(false);
                  onNavigate('history');
                }}
                className="btn-pill-dark px-5 py-2 text-xs flex items-center gap-1.5 font-semibold"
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
