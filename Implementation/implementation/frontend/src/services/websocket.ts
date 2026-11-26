import { LiveTelemetry, CameraDevice } from '../types/health';
import { discoverApiBaseUrl, getApiBaseUrl, getWsBaseUrl, isNativeMobile } from './platform';

export class LiveMonitorService {
  private socket: WebSocket | null = null;
  private reconnectTimeout: number | null = null;
  private timerInterval: number | null = null;
  private frameInterval: number | null = null;
  private telemetryListeners: Array<(data: LiveTelemetry) => void> = [];
  private statusListeners: Array<(connected: boolean, simulated: boolean) => void> = [];
  private elapsedSeconds = 0;
  private isMonitoring = false;
  private currentWsUrl = `${getWsBaseUrl()}/ws/live-monitor`;
  private selectedCameraId: number | string = 0;
  private cameraStream: MediaStream | null = null;
  private cameraRequest: Promise<MediaStream> | null = null;
  private videoElement: HTMLVideoElement | null = null;
  private canvas: HTMLCanvasElement | null = null;

  async fetchAvailableCameras(): Promise<CameraDevice[]> {
    if (isNativeMobile()) {
      await this.ensureCameraStream();
      const devices = await navigator.mediaDevices.enumerateDevices();
      const activeDeviceId = this.cameraStream?.getVideoTracks()[0]?.getSettings().deviceId;
      const cameras = devices
        .filter((device) => device.kind === 'videoinput')
        .map((device, index): CameraDevice => {
          const facingMode: CameraDevice['facingMode'] =
            device.label.toLowerCase().includes('front') ? 'user' : 'environment';
          return {
            id: device.deviceId,
            deviceId: device.deviceId,
            facingMode,
            name: device.label || `Mobile Camera ${index + 1}`,
            isClientCamera: true,
          };
        });
      if (activeDeviceId) {
        cameras.sort((left, right) => Number(right.deviceId === activeDeviceId) - Number(left.deviceId === activeDeviceId));
      }
      return cameras;
    }

    try {
      const res = await fetch(`${getApiBaseUrl()}/api/cameras`);
      if (res.ok) {
        const data = await res.json();
        return data.cameras || [{ id: 0, name: 'Camera 0 (Default)' }];
      }
    } catch (error) {
      console.warn('Could not fetch cameras from backend:', error);
    }
    return [{ id: 0, name: 'Camera 0 (Default)' }];
  }

  switchCamera(cameraId: number | string) {
    this.selectedCameraId = cameraId;
    if (isNativeMobile()) {
      this.stopCameraStream();
      if (this.isMonitoring) {
        void this.ensureCameraStream().then(() => this.startFrameCapture()).catch((error) => {
          console.error('Could not switch mobile camera:', error);
          this.emitUntrackedTelemetry();
        });
      }
      return;
    }

    const numericId = typeof cameraId === 'number' ? cameraId : parseInt(cameraId, 10);
    if (!isNaN(numericId) && this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ action: 'switch_camera', camera_id: numericId }));
    }
  }

  connect(wsUrl?: string) {
    this.currentWsUrl = wsUrl || `${getWsBaseUrl()}/ws/live-monitor`;
    this.isMonitoring = true;
    this.startTimer();
    void this.connectToBackend();
  }

  private async connectToBackend() {
    try {
      const apiBaseUrl = await discoverApiBaseUrl();
      if (!this.isMonitoring) return;
      const path = isNativeMobile() ? '/ws/mobile-live-monitor' : '/ws/live-monitor';
      this.currentWsUrl = `${apiBaseUrl.replace(/^http/, 'ws')}${path}`;
      this.initWebSocket();
    } catch (error) {
      console.error('Could not connect to the OptiPulse backend:', error);
      this.notifyStatus(false, false);
      this.emitUntrackedTelemetry();
      if (this.isMonitoring) this.scheduleReconnect();
    }
  }

  private initWebSocket() {
    if (this.socket && (
      this.socket.readyState === WebSocket.OPEN ||
      this.socket.readyState === WebSocket.CONNECTING
    )) {
      return;
    }

    try {
      this.socket = new WebSocket(this.currentWsUrl);
      this.socket.onopen = () => {
        this.notifyStatus(true, false);
        if (isNativeMobile()) {
          void this.ensureCameraStream().then(() => this.startFrameCapture()).catch((error) => {
            console.error('Could not start the mobile camera:', error);
            this.notifyStatus(false, false);
            this.emitUntrackedTelemetry();
          });
        }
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

          this.notifyTelemetry({
            heartRate: faceDetected ? bpm : 0,
            respirationRate: faceDetected ? respiration : 0,
            spo2: faceDetected ? spo2 : 0,
            bvpSignal: faceDetected ? signalPoint : 0,
            signalPoint: faceDetected ? signalPoint : 0,
            waveform: faceDetected ? waveform : [],
            image: raw.image,
            cameraId: raw.camera_id,
            signalQuality: faceDetected ? (bpm > 40 ? 95 : 50) : 0,
            faceDetected,
            recordingElapsed: formattedElapsed,
            fps: Number(raw.fps ?? 30),
          });
        } catch (error) {
          console.error('Error parsing telemetry message:', error);
        }
      };

      this.socket.onerror = () => {
        this.notifyStatus(false, false);
        this.emitUntrackedTelemetry();
      };

      this.socket.onclose = () => {
        this.stopFrameCapture();
        this.notifyStatus(false, false);
        this.emitUntrackedTelemetry();
        if (this.isMonitoring) this.scheduleReconnect();
      };
    } catch (error) {
      console.error('Could not open the backend WebSocket:', error);
      this.notifyStatus(false, false);
      this.emitUntrackedTelemetry();
      if (this.isMonitoring) this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.reconnectTimeout = window.setTimeout(() => {
      this.reconnectTimeout = null;
      if (this.isMonitoring) void this.connectToBackend();
    }, 1500);
  }

  private async ensureCameraStream(): Promise<MediaStream> {
    if (this.cameraStream?.active) return this.cameraStream;
    if (this.cameraRequest) return this.cameraRequest;
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera access is not available in this mobile WebView.');
    }

    const videoConstraints: MediaTrackConstraints = {
      width: { ideal: 640 },
      height: { ideal: 480 },
      frameRate: { ideal: 30, max: 30 },
    };
    if (typeof this.selectedCameraId === 'string' && this.selectedCameraId) {
      videoConstraints.deviceId = { exact: this.selectedCameraId };
    } else {
      videoConstraints.facingMode = { ideal: 'user' };
    }

    const request = navigator.mediaDevices.getUserMedia({
      audio: false,
      video: videoConstraints,
    });
    const pending = request.then((stream) => {
      if (!this.isMonitoring) {
        stream.getTracks().forEach((track) => track.stop());
        throw new Error('Live monitoring was stopped before camera access completed.');
      }
      this.cameraStream = stream;
      return this.cameraStream;
    }).finally(() => {
      this.cameraRequest = null;
    });
    this.cameraRequest = pending;
    return pending;
  }

  private async startFrameCapture() {
    const stream = await this.ensureCameraStream();
    if (!this.isMonitoring || this.frameInterval !== null) return;

    const video = this.videoElement || document.createElement('video');
    video.autoplay = true;
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;
    await video.play();

    const canvas = this.canvas || document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 480;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not initialize the mobile camera frame encoder.');
    this.videoElement = video;
    this.canvas = canvas;

    let encodingFrame = false;
    this.frameInterval = window.setInterval(() => {
      if (
        encodingFrame ||
        video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
        this.socket?.readyState !== WebSocket.OPEN
      ) {
        return;
      }

      encodingFrame = true;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        encodingFrame = false;
        if (blob && this.socket?.readyState === WebSocket.OPEN) {
          this.socket.send(blob);
        }
      }, 'image/jpeg', 0.75);
    }, 1000 / 30);
  }

  private stopFrameCapture() {
    if (this.frameInterval !== null) {
      clearInterval(this.frameInterval);
      this.frameInterval = null;
    }
  }

  private stopCameraStream() {
    this.stopFrameCapture();
    this.cameraStream?.getTracks().forEach((track) => track.stop());
    this.cameraStream = null;
    if (this.videoElement) this.videoElement.srcObject = null;
  }

  private startTimer() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = window.setInterval(() => {
      if (this.isMonitoring) this.elapsedSeconds += 1;
    }, 1000);
  }

  private emitUntrackedTelemetry() {
    const minutes = Math.floor(this.elapsedSeconds / 60).toString().padStart(2, '0');
    const seconds = (this.elapsedSeconds % 60).toString().padStart(2, '0');
    const hours = Math.floor(this.elapsedSeconds / 3600).toString().padStart(2, '0');
    this.notifyTelemetry({
      heartRate: 0,
      respirationRate: 0,
      spo2: 0,
      bvpSignal: 0,
      signalPoint: 0,
      waveform: [],
      signalQuality: 0,
      faceDetected: false,
      recordingElapsed: `${hours}:${minutes}:${seconds}`,
      fps: 0,
    });
  }

  onTelemetry(listener: (data: LiveTelemetry) => void) {
    this.telemetryListeners.push(listener);
    return () => {
      this.telemetryListeners = this.telemetryListeners.filter((registered) => registered !== listener);
    };
  }

  onStatusChange(listener: (connected: boolean, simulated: boolean) => void) {
    this.statusListeners.push(listener);
    return () => {
      this.statusListeners = this.statusListeners.filter((registered) => registered !== listener);
    };
  }

  private notifyTelemetry(data: LiveTelemetry) {
    this.telemetryListeners.forEach((listener) => listener(data));
  }

  private notifyStatus(connected: boolean, simulated: boolean) {
    this.statusListeners.forEach((listener) => listener(connected, simulated));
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
    this.stopCameraStream();
    if (this.socket) {
      this.socket.onclose = null;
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
