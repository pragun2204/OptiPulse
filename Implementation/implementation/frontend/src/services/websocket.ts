import { LiveTelemetry, CameraDevice } from '../types/health';

export class LiveMonitorService {
  private socket: WebSocket | null = null;
  private reconnectTimeout: number | null = null;
  private timerInterval: number | null = null;
  private telemetryListeners: Array<(data: LiveTelemetry) => void> = [];
  private statusListeners: Array<(connected: boolean, simulated: boolean) => void> = [];
  private elapsedSeconds: number = 0;
  private isMonitoring: boolean = false;
  private currentWsUrl: string = 'ws://localhost:8000/ws/live-monitor';
  private selectedCameraId: number = 0;

  async fetchAvailableCameras(): Promise<CameraDevice[]> {
    try {
      const res = await fetch('http://localhost:8000/api/cameras');
      if (res.ok) {
        const data = await res.json();
        return data.cameras || [{ id: 0, name: 'Camera 0 (Default)' }];
      }
    } catch (e) {
      console.warn('Could not fetch cameras from backend:', e);
    }
    return [{ id: 0, name: 'Camera 0 (Default)' }];
  }

  switchCamera(cameraId: number) {
    this.selectedCameraId = cameraId;
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ action: 'switch_camera', camera_id: cameraId }));
    }
  }

  connect(wsUrl = 'ws://localhost:8000/ws/live-monitor') {
    this.currentWsUrl = wsUrl;
    this.isMonitoring = true;
    this.startTimer();
    this.initWebSocket();
  }

  private initWebSocket() {
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    try {
      this.socket = new WebSocket(this.currentWsUrl);

      this.socket.onopen = () => {
        this.notifyStatus(true, false);
      };

      this.socket.onmessage = (event) => {
        try {
          const raw = JSON.parse(event.data);

          const minutes = Math.floor(this.elapsedSeconds / 60).toString().padStart(2, '0');
          const seconds = (this.elapsedSeconds % 60).toString().padStart(2, '0');
          const hours = Math.floor(this.elapsedSeconds / 3600).toString().padStart(2, '0');
          const formattedElapsed = `${hours}:${minutes}:${seconds}`;

          const faceDetected = Boolean(raw.face_detected ?? raw.faceDetected ?? false);
          const bpm = Number(raw.bpm ?? raw.heartRate ?? 0);
          const respiration = Number(raw.respiration ?? raw.respirationRate ?? 0);
          const spo2 = Number(raw.spo2 ?? 0);
          const signalPoint = Number(raw.signal_point ?? raw.bvpSignal ?? 0);
          const waveform = Array.isArray(raw.waveform) ? raw.waveform : [];

          const telemetry: LiveTelemetry = {
            heartRate: faceDetected ? bpm : 0,
            respirationRate: faceDetected ? respiration : 0,
            spo2: faceDetected ? spo2 : 0,
            bvpSignal: faceDetected ? signalPoint : 0,
            signalPoint: faceDetected ? signalPoint : 0,
            waveform: faceDetected ? waveform : [],
            image: raw.image,
            signalQuality: faceDetected ? (bpm > 40 ? 95 : 50) : 0,
            faceDetected: faceDetected,
            recordingElapsed: formattedElapsed,
            fps: Number(raw.fps ?? 30)
          };

          this.notifyTelemetry(telemetry);
        } catch (e) {
          console.error("Error parsing telemetry message:", e);
        }
      };

      this.socket.onerror = () => {
        this.notifyStatus(false, false);
        this.emitUntrackedTelemetry();
      };

      this.socket.onclose = () => {
        this.notifyStatus(false, false);
        this.emitUntrackedTelemetry();
        if (this.isMonitoring) {
          // Attempt automatic reconnect after 1.5s
          this.scheduleReconnect();
        }
      };
    } catch (e) {
      this.notifyStatus(false, false);
      this.emitUntrackedTelemetry();
      if (this.isMonitoring) {
        this.scheduleReconnect();
      }
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.reconnectTimeout = window.setTimeout(() => {
      // Toggle between /ws/live-monitor and /ws/stream if needed
      const altUrl = this.currentWsUrl.includes('live-monitor')
        ? 'ws://localhost:8000/ws/stream'
        : 'ws://localhost:8000/ws/live-monitor';
      this.currentWsUrl = altUrl;
      this.initWebSocket();
    }, 1500);
  }

  private startTimer() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = window.setInterval(() => {
      if (this.isMonitoring) {
        this.elapsedSeconds += 1;
      }
    }, 1000);
  }

  private emitUntrackedTelemetry() {
    const minutes = Math.floor(this.elapsedSeconds / 60).toString().padStart(2, '0');
    const seconds = (this.elapsedSeconds % 60).toString().padStart(2, '0');
    const hours = Math.floor(this.elapsedSeconds / 3600).toString().padStart(2, '0');
    const formattedElapsed = `${hours}:${minutes}:${seconds}`;

    this.notifyTelemetry({
      heartRate: 0,
      respirationRate: 0,
      spo2: 0,
      bvpSignal: 0,
      signalPoint: 0,
      waveform: [],
      signalQuality: 0,
      faceDetected: false,
      recordingElapsed: formattedElapsed,
      fps: 0
    });
  }

  sendFrame(blob: Blob) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(blob);
    }
  }

  onTelemetry(listener: (data: LiveTelemetry) => void) {
    this.telemetryListeners.push(listener);
    return () => {
      this.telemetryListeners = this.telemetryListeners.filter(l => l !== listener);
    };
  }

  onStatusChange(listener: (connected: boolean, simulated: boolean) => void) {
    this.statusListeners.push(listener);
    return () => {
      this.statusListeners = this.statusListeners.filter(l => l !== listener);
    };
  }

  private notifyTelemetry(data: LiveTelemetry) {
    this.telemetryListeners.forEach(l => l(data));
  }

  private notifyStatus(connected: boolean, simulated: boolean) {
    this.statusListeners.forEach(l => l(connected, simulated));
  }

  disconnect() {
    this.isMonitoring = false;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.notifyStatus(false, false);
    this.emitUntrackedTelemetry();
  }

  resetTimer() {
    this.elapsedSeconds = 0;
  }
}

export const liveMonitorService = new LiveMonitorService();
