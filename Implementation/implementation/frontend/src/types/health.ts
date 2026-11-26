export interface VitalMeasurement {
  heartRate: number; // BPM (e.g. 82)
  respirationRate: number; // RPM (e.g. 16)
  spo2: number; // % (e.g. 98)
  bloodPressure: {
    systolic: number; // e.g. 120
    diastolic: number; // e.g. 80
  };
  stressLevel: 'Low' | 'Moderate' | 'High';
  stressPercentage?: number;
  bodyTemperature: number; // °C (e.g. 36.6)
  sleepQuality?: string; // e.g. 'Good 85%'
  timestamp: string;
}

export interface DoctorAppointment {
  id: string;
  doctorName: string; // e.g. 'Dr. Fatima Syed'
  specialty: string; // e.g. 'Orthopedic'
  date: string; // e.g. '2 April 2025'
  avatarUrl: string;
}

export interface HistoryRecord {
  id: string;
  date: string; // e.g. '8 April 2025'
  time: string; // e.g. '10:30 AM'
  heartRate: number; // BPM
  respirationRate: number; // RPM
  spo2: number; // %
  status: 'Normal' | 'Elevated' | 'Attention';
  durationSeconds?: number;
}

export interface UserProfile {
  fullName: string;
  email: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  height: string; // e.g. '175 cm'
  weight: string; // e.g. '70 kg'
  activityLevel: 'Sedentary' | 'Moderate' | 'Active' | 'Very Active';
  medicalConditions: string;
  avatarUrl: string;
}

export interface MonitoringSettings {
  heartRateMonitoring: boolean;
  respirationRateMonitoring: boolean;
  spo2Monitoring: boolean;
  stressLevelMonitoring: boolean;
  realTimeAlerts: boolean;
}

export interface CameraDevice {
  id: number | string;
  name: string;
  deviceId?: string;
  facingMode?: 'user' | 'environment';
  isClientCamera?: boolean;
}

export interface LiveTelemetry {
  heartRate: number;
  respirationRate: number;
  spo2: number;
  bvpSignal: number;
  signalPoint?: number;
  waveform?: number[];
  image?: string;
  cameraId?: number;
  signalQuality: number; // 0 - 100
  faceDetected: boolean;
  recordingElapsed: string;
  fps: number;
}

export interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  action?: 'start_exercise' | 'view_stats' | 'none';
  vitalsContext?: Partial<VitalMeasurement>;
}

export interface ServerSyncPayload {
  version: number;
  vitals: VitalMeasurement;
  profile: UserProfile;
  settings: MonitoringSettings;
  history: HistoryRecord[];
  appointments: DoctorAppointment[];
}

export type NavTab = 
  | 'home'
  | 'auth'
  | 'about' 
  | 'features' 
  | 'how-it-works' 
  | 'contact' 
  | 'dashboard' 
  | 'live-monitor' 
  | 'statistics' 
  | 'history' 
  | 'settings' 
  | 'monitoring-preferences'
  | 'assistant'
  | 'profile';
